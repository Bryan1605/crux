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
import ConcilioWitnessChamber from '../components/ConcilioWitnessChamber/ConcilioWitnessChamber';
import '../components/WitnessQuoteCard.css';
import {
  resolveTwoAgesPhase,
  TurrettiniSyllogismTree,
  TwoAgesMap
} from '../components/StudyVisualMaps/StudyVisualMaps';
import { LeyDeCristoAnalogias } from '../components/TratadoMotionAids/TratadoMotionAids';
import BibleCta from '../components/BibleCta';
import { witnessesForIds } from '../data/conciliosWitnesses';
import { studyBySlug, STUDIES, STUDY_CATEGORIES } from '../data/estudios';
import { enhanceAuthorQuotes } from '../lib/witnessQuotes';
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
  Salvación: '/img/estudios/fundamentos/sub-la-escritura.webp',
  Santificación: '/img/estudios/fundamentos/sub-espiritu-santo.webp',
  'Identidad y servicio': '/img/estudios/fundamentos/sub-soberania-mision.webp',
  'La Escritura': '/img/estudios/fundamentos/sub-la-escritura.webp',
  Cristo: '/img/estudios/fundamentos/sub-cristo.webp',
  'Dios y la Trinidad': '/img/estudios/fundamentos/sub-dios-trinidad.webp',
  'Espíritu Santo': '/img/estudios/fundamentos/sub-espiritu-santo.webp',
  'El ser humano': '/img/estudios/fundamentos/sub-ser-humano.webp',
  'La Iglesia': '/img/estudios/fundamentos/sub-la-iglesia.webp',
  'Últimos tiempos': '/img/estudios/fundamentos/sub-ultimos-tiempos.webp',
  'Vida cristiana': '/img/estudios/fundamentos/sub-espiritu-santo.webp',
  'Mundo espiritual': '/img/estudios/fundamentos/sub-mundo-espiritual.webp',
  'Soberanía y misión': '/img/estudios/fundamentos/sub-soberania-mision.webp',
  'Refutaciones bíblicas': '/img/estudios/fundamentos/sub-cristo.webp'
};

const CATEGORY_BANNER_MAP = {
  '04-doctrinas': '/img/estudios/categorias/doctrinas-banner.webp',
  '10-apocalipsis': '/img/estudios/categorias/apocalipsis-banner.webp',
  '09-parabolas': '/img/estudios/categorias/parabolas-banner.webp',
  '07-herramientas': '/img/estudios/categorias/herramientas-banner.webp'
};

const STUDY_COVER_MAP = {
  '04-doctrinas--la-ley-de-cristo': '/img/tratados/ley-de-cristo.webp',
  '06-apologetica--judaizantes': '/img/apologetica/judaizantes.webp',
  '06-apologetica--shincheonji': '/img/apologetica/shincheonji.webp',
  '06-apologetica--resumen-disputacion-septima-turrettini': '/img/estudios/categorias/turrettini-resumen-banner.webp'
};

const SECTION_KIND_LABELS = {
  memorize: 'Para memorizar',
  conclusion: 'Conclusión',
  method: 'Cómo llegamos',
  views: 'Lecturas comparadas'
};

const pad2 = n => String(n).padStart(2, '0');

function extractStudyNumeral(study) {
  if (!study?.slug) return '01';
  const tailNum = /--(\d{1,2})-[^/]+$/.exec(study.slug);
  if (tailNum) return tailNum[1].padStart(2, '0');
  const catNum = /^(\d{2})-/.exec(study.category || '');
  return catNum ? catNum[1] : '01';
}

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
  if (STUDY_COVER_MAP[study.slug]) return assetUrl(STUDY_COVER_MAP[study.slug]);
  if (CATEGORY_BANNER_MAP[study.category]) {
    return assetUrl(CATEGORY_BANNER_MAP[study.category]);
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
    return { introHtml: rawHtml || '', sections: [], toc: [] };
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

    const norm = _normHeading(label);
    let kind = '';
    if (norm.includes('para memorizar')) kind = 'memorize';
    else if (norm.includes('conclusión en una frase')) kind = 'conclusion';
    else if (norm.includes('cómo llegamos')) kind = 'method';
    else if (norm.includes('otras lecturas')) kind = 'views';
    if (kind) h2.dataset.sectionKind = kind;
    toc.push({ id, num: toc.length + 1, text: label, kind });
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

  enhanceAuthorQuotes(doc.body);

  for (const table of [...doc.body.querySelectorAll('table')]) {
    const headerCells = [...table.querySelectorAll('thead th')];
    const headers = headerCells.length
      ? headerCells.map(th => th.textContent.replace(/\s+/g, ' ').trim())
      : [...(table.querySelector('tr')?.querySelectorAll('th') || [])].map(th =>
          th.textContent.replace(/\s+/g, ' ').trim()
        );

    if (headers.length >= 2) {
      table.dataset.responsiveCards = 'true';
      for (const row of table.querySelectorAll('tbody tr')) {
        const cells = [...row.children].filter(el => el.tagName === 'TD');
        cells.forEach((td, idx) => {
          if (headers[idx]) td.dataset.label = headers[idx];
        });
      }
    }

    if (!table.parentElement?.classList.contains('study-table-wrap')) {
      const wrap = doc.createElement('div');
      wrap.className = 'study-table-wrap';
      wrap.setAttribute('role', 'region');
      wrap.setAttribute('aria-label', 'Tabla comparativa');
      wrap.tabIndex = 0;
      table.parentNode.insertBefore(wrap, table);
      wrap.appendChild(table);
    }
  }

  // Dividir en bloque introductorio + tarjetas editoriales por cada <h2>
  const introBox = doc.createElement('div');
  const sections = [];
  let current = null;

  for (const child of [...doc.body.childNodes]) {
    if (child.nodeType === 1 && child.tagName === 'H2') {
      const label = child.textContent.replace(/\s+/g, ' ').trim();
      const box = doc.createElement('div');
      current = {
        id: child.id || slugifyHeading(label),
        num: sections.length + 1,
        title: label,
        kind: child.dataset.sectionKind || '',
        box
      };
      sections.push(current);
    } else if (current) {
      current.box.appendChild(child);
    } else {
      introBox.appendChild(child);
    }
  }

  return {
    introHtml: introBox.innerHTML.trim(),
    sections: sections.map(({ box, ...rest }) => ({ ...rest, html: box.innerHTML.trim() })),
    toc
  };
}

export default function EstudioDetalle() {
  const { slug } = useParams();
  const site = useSite();
  const study = studyBySlug(slug);
  const [doc, setDoc] = useState({ status: 'idle', introHtml: '', sections: [], toc: [] });
  const [activeSection, setActiveSection] = useState('');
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
    setActiveSection('');
    if (!study) return undefined;
    markStudyRead(study.slug);
    if (slug === FUNDAMENTOS_SLUG) {
      setDoc({ status: 'idle', introHtml: '', sections: [], toc: [] });
      return undefined;
    }
    let alive = true;
    setDoc({ status: 'loading', introHtml: '', sections: [], toc: [] });
    const load = contentModules[`../../content/estudios/${slug}.md`];
    if (!load) {
      setDoc({ status: 'missing', introHtml: '', sections: [], toc: [] });
      return undefined;
    }
    load()
      .then(raw => {
        if (!alive) return;
        const { body } = parseFrontmatter(raw);
        const processed = processStudyHtml(renderProse(body), study);
        setDoc({
          status: 'ok',
          introHtml: processed.introHtml,
          sections: processed.sections,
          toc: processed.toc
        });
        if (processed.toc[0]?.id) setActiveSection(processed.toc[0].id);
      })
      .catch(() => {
        if (alive) setDoc({ status: 'missing', introHtml: '', sections: [], toc: [] });
      });
    return () => {
      alive = false;
    };
  }, [slug, study]);

  useEffect(() => {
    if (slug === FUNDAMENTOS_SLUG || doc.status !== 'ok' || doc.sections.length === 0) return undefined;
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const nodes = [...document.querySelectorAll('[data-section-anchor]')];
    if (!nodes.length) return undefined;
    const obs = new IntersectionObserver(
      entries => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-18% 0px -65% 0px', threshold: 0 }
    );
    nodes.forEach(n => obs.observe(n));
    return () => obs.disconnect();
  }, [slug, doc.status, doc.sections.length]);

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
  const showToc = doc.status === 'ok' && doc.toc.length >= 2;
  const studyNumeral = extractStudyNumeral(study);

  const jumpToSection = id => event => {
    event.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    setActiveSection(id);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    target.focus?.({ preventScroll: true });
  };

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
          <div className={`study-layout${showToc ? '' : ' study-layout--single'}`}>
            {showToc && (
              <aside className="study-side" aria-label="Índice del estudio">
                <div className="study-side__inner">
                  <p className="study-side__heading">Índice del estudio</p>
                  <div className="study-side__group">
                    <div className="study-side__act">
                      <span>{study.subcategory || study.categoryLabel}</span>
                      <span className="study-side__count">{doc.toc.length}</span>
                    </div>
                    <ul className="study-side__list">
                      {doc.toc.map(item => (
                        <li key={item.id}>
                          <a
                            href={`#${item.id}`}
                            className="study-side__item"
                            aria-current={activeSection === item.id ? 'true' : undefined}
                            onClick={jumpToSection(item.id)}
                          >
                            <span className="study-side__num">{pad2(item.num)}</span>
                            <span className="study-side__label">{item.text}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <a className="study-side__note-link" href="#nota-metodo" onClick={jumpToSection('nota-metodo')}>
                    <span>Nota y método</span>
                    <span aria-hidden="true">↓</span>
                  </a>
                </div>
              </aside>
            )}

            <div className="study-stream">
              <header className="study-head">
                <div className="study-head__title-row">
                  <span className="study-head__roman" aria-hidden="true">
                    {studyNumeral}
                  </span>
                  <div className="study-head__titles">
                    <p className="study-head__eyebrow">
                      {study.subcategory
                        ? `${study.categoryLabel} · ${study.subcategory}`
                        : study.categoryLabel}
                    </p>
                    <h1>{study.h1Busqueda || study.title}</h1>
                  </div>
                </div>
                {study.h1Busqueda && <p className="study-detail__subtitle">{study.title}</p>}
                <p className="study-head__summary">{study.description}</p>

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

                <div className="study-head__byline-row">
                  <AuthorByline published={study.published} updated={study.updated} />
                  <ShareButton
                    path={`/estudio/${study.slug}/`}
                    title={study.h1Busqueda || study.title}
                    label="Compartir estudio"
                  />
                </div>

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

                {heroImage && (
                  <figure className="study-art">
                    <img src={heroImage} alt={`Ilustración de ${study.h1Busqueda || study.title}`.slice(0, 125)} />
                  </figure>
                )}
              </header>

              {isTurrettiniSummary && <TurrettiniSyllogismTree />}
              {slug === '04-doctrinas--la-ley-de-cristo' && <LeyDeCristoAnalogias />}
              {isEschatologyStudy && !isTurrettiniSummary && (
                <TwoAgesMap activePhase={twoAgesPhase} compact />
              )}

              {showToc && (
                <details className="study-toc-mobile">
                  <summary>Índice del estudio ({doc.toc.length} secciones)</summary>
                  <ul className="study-side__list">
                    {doc.toc.map(item => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className="study-side__item"
                          onClick={jumpToSection(item.id)}
                        >
                          <span className="study-side__num">{pad2(item.num)}</span>
                          <span className="study-side__label">{item.text}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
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
                <div className="study-cards">
                  {doc.introHtml && (
                    <section className="study-card-section" aria-label="Introducción">
                      <div
                        className="study-prose"
                        onClick={onProseClick}
                        dangerouslySetInnerHTML={{ __html: doc.introHtml }}
                      />
                    </section>
                  )}

                  {doc.sections.map(sec => {
                    const isAccent = sec.kind === 'conclusion' || sec.kind === 'memorize';
                    return (
                      <section
                        key={sec.id}
                        id={sec.id}
                        data-section-anchor={sec.id}
                        tabIndex={-1}
                        className={`study-card-section${isAccent ? ' study-card-section--accent' : ''}`}
                        aria-labelledby={`${sec.id}-title`}
                      >
                        <div className="study-card-section__top">
                          <span className="study-card-section__num">{pad2(sec.num)}</span>
                          <span className="study-card-section__tag">
                            {SECTION_KIND_LABELS[sec.kind] || study.subcategory || study.categoryLabel}
                          </span>
                        </div>
                        <h2 id={`${sec.id}-title`} className="study-card-section__title">
                          {sec.title}
                        </h2>
                        {sec.html && (
                          <div
                            className="study-prose"
                            onClick={onProseClick}
                            dangerouslySetInnerHTML={{ __html: sec.html }}
                          />
                        )}
                      </section>
                    );
                  })}

                  <details id="nota-metodo" className="study-method" tabIndex={-1}>
                    <summary>Nota editorial y método de Crux</summary>
                    <p>
                      Todas las citas bíblicas en español siguen la Nueva Traducción Viviente (NTV),
                      contrastada mediante análisis histórico-gramatical con los manuscritos originales
                      (hebreo masorético / griego del <em>Codex Sinaiticus</em>) y testigos tempranos
                      de la Biblia Patrística. Crux expone sus conclusiones desde una teología evangélica
                      reformada y resume abiertamente las posturas históricas en debate cuando existen.
                    </p>
                  </details>

                  {slug === '06-apologetica--judaizantes' && (
                    <ConcilioWitnessChamber
                      witnesses={witnessesForIds([
                        'josefo',
                        'filon',
                        'didaje',
                        'ignacio',
                        'bernabe',
                        'diogneto',
                        'justino',
                        'ireneo',
                        'tertuliano',
                        'crisostomo',
                        'agustin',
                        'turrettini'
                      ])}
                      title="Testigos históricos, patrísticos y reformados"
                      subtitle="Recorre en orden cronológico las voces judías del siglo I, los Padres de la Iglesia y la ortodoxia reformada que respaldan la libertad gentil frente al judaísmo legalista."
                    />
                  )}
                </div>
              )}
            </div>
          </div>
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
