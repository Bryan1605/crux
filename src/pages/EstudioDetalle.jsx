import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';

import autor from '../../content/autor.json';
import { assetUrl } from '../lib/assets';
import { findPlainBibleRefs } from '../lib/bibleRefs';
import { parseFrontmatter } from '../lib/frontmatter';
import { renderProse } from '../lib/markdown';
import AuthorByline from '../components/AuthorByline';
import Breadcrumb from '../components/Breadcrumb';
import JsonLd from '../components/JsonLd';
import ScrapbookGallery from '../components/ScrapbookGallery/ScrapbookGallery';
import ScriptureDrawer from '../components/ScriptureDrawer';
import ShareButton from '../components/ShareButton';
import {
  resolveTwoAgesPhase,
  TurrettiniSyllogismTree,
  TwoAgesMap
} from '../components/StudyVisualMaps/StudyVisualMaps';
import BibleCta from '../components/BibleCta';
import { studyBySlug, STUDIES, STUDY_CATEGORIES } from '../data/estudios';
import { seriesForStudy } from '../data/series';
import { FUNDAMENTOS_SLUG } from '../data/fundamentosDoctrina';
import { PERSONAJES } from '../data/personajes';
import { ogImageForRoute } from '../lib/og';
import { markStudyRead } from '../lib/readingProgress';
import { AUTHOR_ID, articleSchema, breadcrumbSchema, pageGraphSchema } from '../lib/schema';
import { SITE_URL, useSite, useSeo } from '../lib/site';

import './Estudio.css';

const FundamentosShowcase = lazy(() => import('../components/FundamentosShowcase/FundamentosShowcase'));

const contentModules = import.meta.glob('../../content/estudios/*.md', {
  query: '?raw',
  import: 'default'
});

const SUBCATEGORY_COVER_MAP = {
  Salvación: '/img/estudios/fundamentos/bloque-1-posicion.webp',
  Santificación: '/img/estudios/fundamentos/bloque-3-crecimiento.webp',
  'Identidad y servicio': '/img/estudios/fundamentos/bloque-4-vocacion.webp',
  'La Escritura': '/img/estudios/fundamentos/bloque-2-gracia.webp',
  Cristo: '/img/estudios/fundamentos/bloque-1-posicion.webp',
  'Dios y la Trinidad': '/img/estudios/fundamentos/bloque-1-posicion.webp',
  'Espíritu Santo': '/img/estudios/fundamentos/bloque-2-gracia.webp',
  'El ser humano': '/img/estudios/fundamentos/bloque-3-crecimiento.webp',
  'La Iglesia': '/img/estudios/fundamentos/bloque-4-vocacion.webp',
  'Últimos tiempos': '/img/estudios/fundamentos/bloque-4-vocacion.webp',
  'Vida cristiana': '/img/estudios/fundamentos/bloque-3-crecimiento.webp',
  'Mundo espiritual': '/img/estudios/fundamentos/bloque-2-gracia.webp',
  'Soberanía y misión': '/img/estudios/fundamentos/bloque-4-vocacion.webp',
  'Refutaciones bíblicas': '/img/estudios/fundamentos/bloque-2-gracia.webp'
};

const TAG_LABELS = {
  fundamento: 'Fundamentos',
  'doctrina/soteriologia': 'Soteriología',
  'doctrina/cristologia': 'Cristología',
  'doctrina/trinidad': 'Trinidad',
  'doctrina/neumatologia': 'Neumatología',
  'doctrina/antropologia': 'Antropología',
  'doctrina/santificacion': 'Santificación',
  'doctrina/general': 'Doctrina general',
  'vida-cristiana': 'Vida cristiana',
  eclesiologia: 'Eclesiología',
  escatologia: 'Escatología',
  angelologia: 'Angelología',
  apologetica: 'Apologética',
  hermeneutica: 'Hermenéutica',
  discipulado: 'Discipulado',
  evangelismo: 'Evangelismo',
  estudio: 'Estudio bíblico',
  otros: 'General'
};

function formatTag(raw) {
  const key = String(raw || '').trim().toLowerCase();
  if (TAG_LABELS[key]) return TAG_LABELS[key];
  const tail = key.includes('/') ? key.split('/').pop() : key;
  const spaced = tail.replace(/[-_]+/g, ' ').trim();
  return spaced ? spaced.charAt(0).toUpperCase() + spaced.slice(1) : raw;
}

function slugifyHeading(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'seccion';
}

function resolveHeroImage(study) {
  if (!study) return null;
  if (study.portada) return assetUrl(study.portada);
  if (study.category === '10-apocalipsis') {
    return assetUrl('/img/teologia/tomo-2-apocalipsis.webp');
  }
  if (study.category === '01-fundamentos' || study.slug?.startsWith('01-fundamentos--')) {
    return assetUrl(SUBCATEGORY_COVER_MAP[study.subcategory] || '/img/estudios/fundamentos/portada.webp');
  }
  return null;
}

const _normHeading = t =>
  String(t || '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

function processStudyHtml(rawHtml, study) {
  if (!rawHtml || !study || typeof DOMParser === 'undefined') {
    return { html: rawHtml || '', toc: [] };
  }
  const doc = new DOMParser().parseFromString(rawHtml, 'text/html');
  const firstH2 = doc.body.firstElementChild;
  if (firstH2 && firstH2.tagName === 'H2') {
    const txt = _normHeading(firstH2.textContent);
    if (txt === _normHeading(study.title) || (study.h1Busqueda && txt === _normHeading(study.h1Busqueda))) {
      firstH2.remove();
    }
  }

  const toc = [];
  const usedIds = new Set();
  for (const h2 of doc.body.querySelectorAll('h2')) {
    const label = h2.textContent.replace(/\s+/g, ' ').trim();
    if (!label) continue;
    let id = h2.id || slugifyHeading(label);
    let n = 2;
    while (usedIds.has(id)) {
      id = `${slugifyHeading(label)}-${n++}`;
    }
    usedIds.add(id);
    h2.id = id;
    toc.push({ id, text: label });

    const norm = _normHeading(label);
    if (norm.includes('para memorizar')) h2.dataset.sectionKind = 'memorize';
    else if (norm.includes('conclusión en una frase')) h2.dataset.sectionKind = 'conclusion';
    else if (norm.includes('cómo llegamos')) h2.dataset.sectionKind = 'method';
    else if (norm.includes('otras lecturas')) h2.dataset.sectionKind = 'views';
  }

  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  let node;
  while ((node = walker.nextNode())) {
    if (!node.nodeValue || !/\d/.test(node.nodeValue)) continue;
    const parent = node.parentElement;
    if (!parent || parent.closest('a, button, code, pre, h1, h2, h3, h4, h5, h6')) continue;
    if (!parent.closest('p, li, blockquote, td, dd, div')) continue;
    textNodes.push(node);
  }

  for (const textNode of textNodes) {
    const text = textNode.nodeValue;
    const hits = findPlainBibleRefs(text, { allowCommaChapterVerse: true });
    if (!hits.length) continue;

    const frag = doc.createDocumentFragment();
    let cursor = 0;
    for (const hit of hits) {
      if (hit.start > cursor) {
        frag.appendChild(doc.createTextNode(text.slice(cursor, hit.start)));
      }
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'study-bref';
      btn.textContent = hit.text;
      btn.dataset.bref = JSON.stringify(hit.ref);
      btn.title = `Abrir ${hit.ref.bookName} ${hit.ref.chapter} en NTV y texto original`;
      frag.appendChild(btn);
      cursor = hit.end;
    }
    if (cursor < text.length) {
      frag.appendChild(doc.createTextNode(text.slice(cursor)));
    }
    textNode.replaceWith(frag);
  }

  return { html: doc.body.innerHTML, toc };
}

export default function EstudioDetalle() {
  const { slug } = useParams();
  const site = useSite();
  const study = studyBySlug(slug);
  const [doc, setDoc] = useState({ status: 'idle', html: '', toc: [] });
  const [activeRef, setActiveRef] = useState(null);
  const [readProgress, setReadProgress] = useState(0);
  const articleRef = useRef(null);

  const studyTitle = study ? study.seoTitle || `${study.title} — ${site.marca.nombre}` : `${site.marca.nombre} — Estudio`;
  const studyDesc = study ? study.description : site.seo.description;
  const studyImage = study ? ogImageForRoute(`/estudio/${study.slug}`) : site.seo.ogImage;

  useSeo({
    title: studyTitle,
    description: studyDesc,
    ogImage: studyImage,
    type: 'article'
  });

  const crumbs = useMemo(
    () =>
      study
        ? [
            { label: 'Inicio', to: '/' },
            { label: 'Estudio', to: '/estudio/' },
            { label: study.categoryLabel, to: `/estudio/?cat=${study.category}` }
          ]
        : [],
    [study]
  );

  const jsonLd = useMemo(() => {
    if (!study) return null;
    const url = `${SITE_URL}/estudio/${study.slug}/`;
    return pageGraphSchema({
      site,
      autor,
      extra: [
        articleSchema({
          titulo: studyTitle,
          descripcion: studyDesc,
          url,
          imagen: studyImage,
          publicado: study.published || study.updated,
          actualizado: study.updated || study.published,
          autorId: AUTHOR_ID
        }),
        breadcrumbSchema(crumbs, url)
      ]
    });
  }, [site, study, studyTitle, studyDesc, studyImage, crumbs]);

  useEffect(() => {
    setActiveRef(null);
    if (!study) return undefined;
    markStudyRead(study.slug);
    if (slug === FUNDAMENTOS_SLUG) {
      setDoc({ status: 'idle', html: '', toc: [] });
      return undefined;
    }
    let alive = true;
    setDoc({ status: 'loading', html: '', toc: [] });
    const load = contentModules[`../../content/estudios/${slug}.md`];
    if (!load) {
      setDoc({ status: 'missing', html: '', toc: [] });
      return undefined;
    }
    load()
      .then(raw => {
        if (!alive) return;
        const { body } = parseFrontmatter(raw);
        const processed = processStudyHtml(renderProse(body), study);
        setDoc({ status: 'ok', html: processed.html, toc: processed.toc });
      })
      .catch(() => {
        if (alive) setDoc({ status: 'missing', html: '', toc: [] });
      });
    return () => {
      alive = false;
    };
  }, [slug, study]);

  useEffect(() => {
    if (slug === FUNDAMENTOS_SLUG) return undefined;
    const onScroll = () => {
      const el = articleRef.current;
      if (!el) return;
      const top = el.offsetTop;
      const max = Math.max(1, el.offsetHeight - window.innerHeight * 0.65);
      const pct = Math.min(1, Math.max(0, (window.scrollY - top) / max));
      setReadProgress(Math.round(pct * 100));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [slug, doc.status]);

  if (!study) {
    return (
      <main id="main" className="study-detail">
        <div className="container">
          <div className="empty-state">
            <h1 className="study-detail__missing">Estudio no encontrado</h1>
            <p>La ficha que buscas no existe o cambió de nombre.</p>
            <p>
              <Link className="btn btn--primary" to="/estudio">
                Volver al índice
              </Link>
            </p>
          </div>
        </div>
      </main>
    );
  }

  const coveredBy = PERSONAJES.find(p => p.estudio === slug);
  if (coveredBy) {
    return <Navigate to={`/estudio/personajes/${coveredBy.slug}`} replace />;
  }

  const category = STUDY_CATEGORIES.find(c => c.id === study.category);
  const related = STUDIES.filter(s => s.category === study.category && s.slug !== slug).slice(0, 6);
  const memberSeries = seriesForStudy(slug);
  const isFundamentosShowcase = slug === FUNDAMENTOS_SLUG;
  const heroImage = resolveHeroImage(study);
  const twoAgesPhase = resolveTwoAgesPhase(study);
  const isEschatologyStudy = study.category === '10-apocalipsis' || study.subcategory === 'Últimos tiempos';
  const isTurrettiniSummary = slug === '06-apologetica--resumen-disputacion-septima-turrettini';
  const siblingRoute = useMemo(() => {
    if (!study || memberSeries.length > 0) return null;
    const pool = STUDIES.filter(
      s => s.category === study.category && (study.subcategory ? s.subcategory === study.subcategory : true)
    );
    if (pool.length < 2) return null;
    const idx = pool.findIndex(s => s.slug === slug);
    if (idx === -1) return null;
    return {
      groupLabel: study.subcategory || study.categoryLabel,
      index: idx,
      total: pool.length,
      prev: idx > 0 ? pool[idx - 1] : null,
      next: idx + 1 < pool.length ? pool[idx + 1] : null
    };
  }, [study, slug, memberSeries.length]);
  const passageRef = useMemo(
    () => (study.passage ? findPlainBibleRefs(study.passage, { allowCommaChapterVerse: true })[0]?.ref || null : null),
    [study.passage]
  );
  const showToc = doc.status === 'ok' && doc.toc.length >= 4;

  const onProseClick = event => {
    const btn = event.target.closest('.study-bref');
    if (!btn) return;
    try {
      setActiveRef(JSON.parse(btn.dataset.bref));
    } catch {
      /* ignore malformed dataset */
    }
  };

  return (
    <main id="main" className="study-detail">
      {!isFundamentosShowcase && (
        <div className="study-progress" aria-hidden="true">
          <div className="study-progress__fill" style={{ width: `${readProgress}%` }} />
        </div>
      )}
      <JsonLd data={jsonLd} />
      <article className="container" ref={articleRef}>
        <Breadcrumb items={crumbs} />

        {isFundamentosShowcase ? (
          <Suspense
            fallback={
              <div className="study-detail__loading">
                <div className="loader-pulse" role="status" aria-label="Cargando">
                  <span />
                  <span />
                  <span />
                </div>
                <p className="muted">Preparando el recorrido doctrinal…</p>
              </div>
            }
          >
            <FundamentosShowcase study={study} />
          </Suspense>
        ) : (
          <>
            {heroImage && (
              <figure className="study-detail__hero">
                <img src={heroImage} alt={`Ilustración de ${study.title}`.slice(0, 125)} />
              </figure>
            )}

            <header className="study-detail__head">
              <p className="eyebrow">
                {study.subcategory ? `${study.categoryLabel} · ${study.subcategory}` : study.categoryLabel}
              </p>
              <h1>{study.h1Busqueda || study.title}</h1>
              {study.h1Busqueda && (
                <p className="study-detail__subtitle">{study.title}</p>
              )}
              <p className="lead">{study.description}</p>

              <div className="study-detail__facts">
                {study.passage &&
                  (passageRef ? (
                    <button
                      type="button"
                      className="fact fact--btn"
                      onClick={() => setActiveRef(passageRef)}
                      title={`Abrir ${study.passage} en NTV y texto original`}
                    >
                      Pasaje clave <strong>{study.passage}</strong>
                      <span className="fact__hint" aria-hidden="true">
                        ↗
                      </span>
                    </button>
                  ) : (
                    <span className="fact">
                      Pasaje clave <strong>{study.passage}</strong>
                    </span>
                  ))}
                <span className="fact">
                  Categoría <strong>{category?.label || study.categoryLabel}</strong>
                </span>
                <span className="fact">
                  Actualizado <strong>{study.updated || '—'}</strong>
                </span>
              </div>
              <AuthorByline published={study.published} updated={study.updated} />
              <ShareButton
                path={`/estudio/${study.slug}/`}
                title={study.h1Busqueda || study.title}
                label="Compartir estudio"
              />
            </header>

            {(study.aliases.length > 0 || study.tags.length > 0) && (
              <div className="study-detail__meta">
                {study.aliases.length > 0 && (
                  <div className="study-detail__meta-group">
                    <h2>También conocido como</h2>
                    <ul className="tag-list">
                      {study.aliases.map(a => (
                        <li key={a}>
                          <span className="tag">{a}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {study.tags.length > 0 && (
                  <div className="study-detail__meta-group">
                    <h2>Etiquetas</h2>
                    <ul className="tag-list">
                      {study.tags.map(t => (
                        <li key={t}>
                          <span className="tag">{formatTag(t)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {isTurrettiniSummary && <TurrettiniSyllogismTree />}
            {isEschatologyStudy && !isTurrettiniSummary && (
              <TwoAgesMap activePhase={twoAgesPhase} compact />
            )}

            <div className={`study-detail__body${showToc ? ' study-detail__body--with-toc' : ''}`}>
              <div className="study-detail__main">
                {showToc && (
                  <details className="study-toc-mobile">
                    <summary>Contenido de este estudio ({doc.toc.length} secciones)</summary>
                    <ol className="study-toc__list">
                      {doc.toc.map(item => (
                        <li key={item.id}>
                          <a href={`#${item.id}`}>{item.text}</a>
                        </li>
                      ))}
                    </ol>
                  </details>
                )}

                {doc.status === 'loading' && (
                  <div className="study-detail__loading">
                    <div className="loader-pulse" role="status" aria-label="Cargando">
                      <span />
                      <span />
                      <span />
                    </div>
                    <p className="muted">Cargando el contenido del estudio…</p>
                  </div>
                )}

                {doc.status === 'missing' && (
                  <div className="empty-state">
                    <h2>Este estudio aún no tiene contenido</h2>
                    <p className="muted">
                      La ficha existe, pero falta el archivo Markdown. Añádelo en el panel de edición o vuelve
                      a sincronizar desde el wiki.
                    </p>
                  </div>
                )}

                {doc.status === 'ok' && (
                  <>
                    <div
                      className="study-prose"
                      onClick={onProseClick}
                      dangerouslySetInnerHTML={{ __html: doc.html }}
                    />
                    <details className="study-method">
                      <summary>Nota editorial y método de Crux</summary>
                      <p>
                        Todas las citas bíblicas en español siguen la Nueva Traducción Viviente (NTV),
                        contrastada mediante análisis histórico-gramatical con los manuscritos originales
                        (hebreo masorético / griego del <em>Codex Sinaiticus</em>) y testigos tempranos
                        de la Biblia Patrística. Crux expone sus conclusiones desde una teología evangélica
                        reformada y resume abiertamente las posturas históricas en debate cuando existen.
                      </p>
                    </details>
                  </>
                )}
              </div>

              {showToc && (
                <aside className="study-toc" aria-label="Índice del estudio">
                  <p className="study-toc__title">En esta ficha</p>
                  <ol className="study-toc__list">
                    {doc.toc.map(item => (
                      <li key={item.id}>
                        <a href={`#${item.id}`}>{item.text}</a>
                      </li>
                    ))}
                  </ol>
                  <p className="study-toc__hint">
                    Pulsa cualquier cita bíblica del texto para abrirla en NTV y original.
                  </p>
                </aside>
              )}
            </div>
          </>
        )}

        {memberSeries.map(({ serie, index, total, prev, next }) => (
          <aside className="study-series" key={serie.slug} aria-label={`Serie ${serie.title}`}>
            <div className="study-series__head">
              <div>
                <p className="eyebrow">
                  Serie · Parte {index + 1} de {total}
                </p>
                <h2>
                  <Link to={`/series/${serie.slug}/`}>{serie.title}</Link>
                </h2>
              </div>
              <Link className="study-series__all" to={`/series/${serie.slug}/`}>
                Ver serie completa →
              </Link>
            </div>
            {(prev || next) && (
              <nav className="study-series__nav" aria-label={`Anterior y siguiente en ${serie.title}`}>
                {prev ? (
                  <Link className="study-series__step" to={`/estudio/${prev.slug}/`}>
                    <span>← Anterior</span>
                    <strong>{prev.h1Busqueda || prev.title}</strong>
                  </Link>
                ) : (
                  <span />
                )}
                {next && (
                  <Link className="study-series__step study-series__step--next" to={`/estudio/${next.slug}/`}>
                    <span>Siguiente →</span>
                    <strong>{next.h1Busqueda || next.title}</strong>
                  </Link>
                )}
              </nav>
            )}
          </aside>
        ))}

        {siblingRoute && (siblingRoute.prev || siblingRoute.next) && (
          <aside className="study-series" aria-label={`Ruta en ${siblingRoute.groupLabel}`}>
            <div className="study-series__head">
              <div>
                <p className="eyebrow">
                  Ruta del tema · Ficha {siblingRoute.index + 1} de {siblingRoute.total}
                </p>
                <h2>
                  <Link to={`/estudio/?cat=${study.category}`}>{siblingRoute.groupLabel}</Link>
                </h2>
              </div>
              <Link className="study-series__all" to={`/estudio/?cat=${study.category}`}>
                Ver índice de {study.categoryLabel} →
              </Link>
            </div>
            <nav className="study-series__nav" aria-label={`Anterior y siguiente en ${siblingRoute.groupLabel}`}>
              {siblingRoute.prev ? (
                <Link className="study-series__step" to={`/estudio/${siblingRoute.prev.slug}/`}>
                  <span>← Anterior</span>
                  <strong>{siblingRoute.prev.h1Busqueda || siblingRoute.prev.title}</strong>
                </Link>
              ) : (
                <span />
              )}
              {siblingRoute.next && (
                <Link className="study-series__step study-series__step--next" to={`/estudio/${siblingRoute.next.slug}/`}>
                  <span>Siguiente →</span>
                  <strong>{siblingRoute.next.h1Busqueda || siblingRoute.next.title}</strong>
                </Link>
              )}
            </nav>
          </aside>
        )}

        <BibleCta
          passage={study.passage}
          title={study.passage ? `Leer ${study.passage} en su contexto` : 'Leer la Escritura en su contexto'}
        />

        <ScrapbookGallery
          items={related.map(s => ({
            to: `/estudio/${s.slug}/`,
            title: s.title,
            caption: `${s.categoryLabel} · ${s.passage || 'Estudio'}`
          }))}
          footer={
            <Link className="btn btn--ghost" to={`/estudio/?cat=${study.category}`}>
              Ver {study.categoryLabel}
            </Link>
          }
        />
      </article>
      <ScriptureDrawer passageRef={activeRef} onClose={() => setActiveRef(null)} />
    </main>
  );
}
