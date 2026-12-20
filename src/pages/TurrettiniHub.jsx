import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import Breadcrumb from '../components/Breadcrumb';
import JsonLd from '../components/JsonLd';
import LibraryBookshelf from '../components/LibraryBookshelf/LibraryBookshelf';
import { assetUrl } from '../lib/assets';
import { ogImageForRoute } from '../lib/og';
import { breadcrumbSchema, pageGraphSchema } from '../lib/schema';
import { SITE_URL, useSeo, useSite } from '../lib/site';
import { turrettiniHubSeo } from '../lib/turrettiniSeo';

import './TurrettiniHub.css';

let cachedIndex = null;

function formatWorkMeta(work) {
  const parts = [];
  if (work.questionsCount > 0) {
    parts.push(`${work.questionsCount} cuestiones`);
  }
  if (work.sectionsCount > 0) {
    parts.push(`${work.sectionsCount} secciones`);
  } else if (work.sectionRange) {
    parts.push(work.sectionRange);
  }
  if (work.footnotesCount > 0) {
    parts.push(`${work.footnotesCount} notas críticas`);
  }
  if (work.minutes > 0) {
    parts.push(`${work.minutes} min`);
  }
  return parts.join(' · ');
}

function buildCoverAlt(work) {
  const full = `Portada de ${work.title} de ${work.author || 'Francisco Turretini'}`;
  return full.length > 125 ? `${full.slice(0, 122).trimEnd()}` : full;
}

export default function TurrettiniHub() {
  const site = useSite();
  const [data, setData] = useState(cachedIndex);
  const [status, setStatus] = useState(cachedIndex ? 'ok' : 'loading');
  const [activeSeries, setActiveSeries] = useState('all');

  const seo = useMemo(() => turrettiniHubSeo(site.marca.nombre), [site.marca.nombre]);
  const ogImg = ogImageForRoute('/biblioteca/turrettini');

  useSeo({
    ...seo,
    type: 'website',
    ogImage: ogImg
  });

  const crumbs = useMemo(
    () => [
      { label: 'Inicio', to: '/' },
      { label: 'Biblioteca', to: '/#biblia-title' },
      { label: 'Francisco Turrettini', to: '/biblioteca/turrettini/', current: true }
    ],
    []
  );

  const jsonLd = useMemo(() => {
    const pageUrl = `${SITE_URL}/biblioteca/turrettini/`;
    return pageGraphSchema({
      site,
      extra: [breadcrumbSchema(crumbs, pageUrl)]
    });
  }, [site, crumbs]);

  useEffect(() => {
    if (cachedIndex) return undefined;
    let alive = true;
    fetch(assetUrl('/textos/biblioteca/turrettini/index.json'))
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(json => {
        if (!alive) return;
        cachedIndex = json;
        setData(json);
        setStatus('ok');
      })
      .catch(() => {
        if (alive) setStatus('error');
      });
    return () => {
      alive = false;
    };
  }, []);

  const seriesList = useMemo(() => data?.series || [], [data]);
  const works = useMemo(() => data?.works || [], [data]);
  const seriesById = useMemo(
    () => new Map(seriesList.map(s => [s.id, s])),
    [seriesList]
  );

  const filteredWorks = useMemo(() => {
    if (activeSeries === 'all') return works;
    return works.filter(w => w.series === activeSeries);
  }, [works, activeSeries]);

  const shelfBooks = useMemo(
    () =>
      filteredWorks.map(w => ({
        id: w.slug,
        to: `/biblioteca/turrettini/${w.slug}/`,
        title: w.title,
        subtitle: w.subtitle || '',
        spineTitle: w.spine?.title || w.shortTitle || w.title,
        spineTop: w.spine?.top || 'TURRETTINI',
        author: w.author || 'Francisco Turretini',
        meta: formatWorkMeta(w),
        desc: w.contraportada?.hook || w.seoDescription || '',
        cta: 'Leer obra',
        badge: w.slug === 'disputatio-septima' ? 'Obra clásica' : seriesById.get(w.series)?.shortLabel,
        coverImage: w.cover,
        coverAlt: buildCoverAlt(w),
        spineBg: w.spine?.bg || '#17171a',
        spineAccent: w.spine?.accent || '#d6bc8b',
        spineText: w.spine?.text || '#f5f3ee',
        heightEm: w.spine?.heightEm || 29.5,
        spineEm: w.spine?.spineEm || 5.0,
        coverEm: w.spine?.coverEm || 23.6
      })),
    [filteredWorks, seriesById]
  );

  const defaultShelfId = useMemo(() => {
    if (shelfBooks.some(b => b.id === 'disputatio-septima')) return 'disputatio-septima';
    return shelfBooks[0]?.id || '';
  }, [shelfBooks]);

  const totals = data?.totals || {};
  const activeSeriesObj = activeSeries === 'all' ? null : seriesById.get(activeSeries);

  return (
    <main id="main" className="turhub-page">
      <JsonLd data={jsonLd} />

      <header className="turhub-hero">
        <div className="container turhub-hero__wrap">
          <div className="turhub-hero__top">
            <Breadcrumb items={crumbs} />
            <Link className="turhub-back" to="/#biblia-title">
              ← Volver a la Biblioteca Crux
            </Link>
          </div>

          <div className="turhub-hero__head">
            <p className="turhub-eyebrow">
              Francisci Turrettini Opera · Academia de Ginebra (1623–1687)
            </p>
            <h1 className="turhub-title">
              Biblioteca Francisco Turrettini
              <span className="turhub-title__sub">
                Disputaciones académicas, Institutio Theologiae Elencticae y biografía
              </span>
            </h1>
            <p className="turhub-lead">
              Edición académica bilingüe traducida íntegramente del latín escolástico original al
              español desde las ediciones de <em>Francisci Turrettini Opera</em> (1847–1848). Cada
              obra incluye resumen histórico-teológico, citas clave con su latín literal, citas
              bíblicas verificables en el texto original y aparato completo de notas críticas.
            </p>

            {status === 'ok' && (
              <dl className="turhub-stats" aria-label="Totales de la colección">
                <div className="turhub-stat">
                  <dt>Obras traducidas</dt>
                  <dd>{totals.works || works.length}</dd>
                </div>
                <div className="turhub-stat">
                  <dt>Secciones (§)</dt>
                  <dd>{(totals.sections || 0).toLocaleString('es-ES')}</dd>
                </div>
                <div className="turhub-stat">
                  <dt>Cuestiones (Institutio)</dt>
                  <dd>{totals.questions || 0}</dd>
                </div>
                <div className="turhub-stat">
                  <dt>Notas críticas</dt>
                  <dd>{(totals.footnotes || 0).toLocaleString('es-ES')}</dd>
                </div>
              </dl>
            )}
          </div>
        </div>
      </header>

      <section className="section turhub-shelf-sec" aria-labelledby="turhub-shelf-title">
        <div className="container">
          <div className="turhub-sec-head">
            <div>
              <p className="turhub-eyebrow">Estantería 3D interactiva</p>
              <h2 id="turhub-shelf-title" className="turhub-h2">
                Explora los tomos de la colección
              </h2>
            </div>

            {seriesList.length > 1 && (
              <div className="turhub-filters" role="group" aria-label="Filtrar obras por serie">
                <button
                  type="button"
                  className={`turhub-filter${activeSeries === 'all' ? ' is-active' : ''}`}
                  aria-pressed={activeSeries === 'all'}
                  onClick={() => setActiveSeries('all')}
                >
                  Todas ({works.length})
                </button>
                {seriesList.map(s => {
                  const count = works.filter(w => w.series === s.id).length;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      className={`turhub-filter${activeSeries === s.id ? ' is-active' : ''}`}
                      aria-pressed={activeSeries === s.id}
                      onClick={() => setActiveSeries(s.id)}
                    >
                      {s.shortLabel || s.label} ({count})
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {activeSeriesObj && (
            <p className="turhub-series-desc">{activeSeriesObj.description}</p>
          )}

          {status === 'loading' && (
            <div className="turhub-state" role="status">
              Cargando catálogo de la Biblioteca Turrettini…
            </div>
          )}

          {status === 'error' && (
            <div className="turhub-state turhub-state--err" role="alert">
              No se pudo cargar el índice de obras. Recarga la página para intentarlo de nuevo.
            </div>
          )}

          {status === 'ok' && shelfBooks.length > 0 && (
            <LibraryBookshelf
              books={shelfBooks}
              defaultOpenId={defaultShelfId}
              maxPerRowDesktop={6}
              maxPerRowMobile={4}
              ariaLabel="Estantería interactiva de las obras de Francisco Turrettini"
            />
          )}
        </div>
      </section>

      {status === 'ok' && filteredWorks.length > 0 && (
        <section className="section section--alt turhub-grid-sec" aria-labelledby="turhub-grid-title">
          <div className="container">
            <div className="turhub-sec-head">
              <div>
                <p className="turhub-eyebrow">Catálogo editorial</p>
                <h2 id="turhub-grid-title" className="turhub-h2">
                  {activeSeriesObj ? activeSeriesObj.label : 'Todas las obras publicadas'}
                </h2>
              </div>
              <p className="turhub-count">
                {filteredWorks.length} {filteredWorks.length === 1 ? 'obra' : 'obras'}
              </p>
            </div>

            <div className="turhub-grid">
              {filteredWorks.map(work => {
                const ser = seriesById.get(work.series);
                const workHref = `/biblioteca/turrettini/${work.slug}/`;
                return (
                  <article key={work.slug} className="turhub-card">
                    <Link
                      to={workHref}
                      className="turhub-card__cover-link"
                      aria-label={`Leer ${work.title}${work.subtitle ? `: ${work.subtitle}` : ''}`}
                    >
                      <div className="tur-cover-book turhub-card__book">
                        <img
                          src={assetUrl(work.coverSm || work.cover)}
                          srcSet={`${assetUrl(work.coverSm || work.cover)} 420w, ${assetUrl(work.cover)} 819w`}
                          sizes="(max-width: 767px) 46vw, 220px"
                          alt={buildCoverAlt(work)}
                          width={work.coverWidth || 819}
                          height={work.coverHeight || 1024}
                          loading="lazy"
                          decoding="async"
                        />
                        <span className="tur-cover-book__hinge" aria-hidden="true" />
                      </div>
                    </Link>

                    <div className="turhub-card__body">
                      <div className="turhub-card__top">
                        {ser && <span className="turhub-badge">{ser.shortLabel || ser.label}</span>}
                        <span className="turhub-card__author">{work.author}</span>
                      </div>

                      <h3 className="turhub-card__title">
                        <Link to={workHref}>
                          {work.title}
                          {work.subtitle ? (
                            <span className="turhub-card__sub"> · {work.subtitle}</span>
                          ) : null}
                        </Link>
                      </h3>

                      {work.latinTitle && (
                        <p className="turhub-card__latin" lang="la">
                          {work.latinTitle}
                        </p>
                      )}

                      {work.contraportada?.hook && (
                        <p className="turhub-card__hook">{work.contraportada.hook}</p>
                      )}

                      <p className="turhub-card__meta">{formatWorkMeta(work)}</p>

                      <div className="turhub-card__foot">
                        <Link className="btn btn--primary turhub-card__btn" to={workHref}>
                          Leer obra →
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
