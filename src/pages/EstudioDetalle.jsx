import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';

import autor from '../../content/autor.json';
import { parseFrontmatter } from '../lib/frontmatter';
import { renderProse } from '../lib/markdown';
import AuthorByline from '../components/AuthorByline';
import Breadcrumb from '../components/Breadcrumb';
import JsonLd from '../components/JsonLd';
import ScrapbookGallery from '../components/ScrapbookGallery/ScrapbookGallery';
import ShareButton from '../components/ShareButton';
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

const _normHeading = t =>
  String(t || '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

function stripDuplicateInitialHeading(html, study) {
  if (!html || !study || typeof DOMParser === 'undefined') return html;
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const firstH2 = doc.body.firstElementChild;
  if (firstH2 && firstH2.tagName === 'H2') {
    const txt = _normHeading(firstH2.textContent);
    if (txt === _normHeading(study.title) || (study.h1Busqueda && txt === _normHeading(study.h1Busqueda))) {
      firstH2.remove();
      return doc.body.innerHTML;
    }
  }
  return html;
}

export default function EstudioDetalle() {
  const { slug } = useParams();
  const site = useSite();
  const study = studyBySlug(slug);
  const [doc, setDoc] = useState({ status: 'idle', html: '' });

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
    if (!study) return undefined;
    markStudyRead(study.slug);
    if (slug === FUNDAMENTOS_SLUG) {
      setDoc({ status: 'idle', html: '' });
      return undefined;
    }
    let alive = true;
    setDoc({ status: 'loading', html: '' });
    const load = contentModules[`../../content/estudios/${slug}.md`];
    if (!load) {
      setDoc({ status: 'missing', html: '' });
      return undefined;
    }
    load()
      .then(raw => {
        if (!alive) return;
        const { body } = parseFrontmatter(raw);
        setDoc({ status: 'ok', html: stripDuplicateInitialHeading(renderProse(body), study) });
      })
      .catch(() => {
        if (alive) setDoc({ status: 'missing', html: '' });
      });
    return () => {
      alive = false;
    };
  }, [slug, study]);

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

  return (
    <main id="main" className="study-detail">
      <JsonLd data={jsonLd} />
      <article className="container">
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
            {study.portada && (
              <figure className="study-detail__hero">
                <img src={study.portada} alt={`Ilustración de ${study.title}`.slice(0, 125)} />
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
                {study.passage && (
                  <span className="fact">
                    Pasaje clave <strong>{study.passage}</strong>
                  </span>
                )}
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
                    <div className="tag-list">
                      {study.aliases.map(a => (
                        <span className="tag" key={a}>
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {study.tags.length > 0 && (
                  <div className="study-detail__meta-group">
                    <h2>Etiquetas</h2>
                    <div className="tag-list">
                      {study.tags.map(t => (
                        <span className="tag" key={t}>
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="study-detail__body">
              <div className="study-detail__main">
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

                {doc.status === 'ok' && <div className="study-prose" dangerouslySetInnerHTML={{ __html: doc.html }} />}
              </div>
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

        <BibleCta
          passage={study.passage}
          title={study.passage ? `Leer ${study.passage} en su contexto` : 'Leer la Escritura en su contexto'}
        />

        <ScrapbookGallery
          items={related.map(s => ({
            to: `/estudio/${s.slug}`,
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
    </main>
  );
}
