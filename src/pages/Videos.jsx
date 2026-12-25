import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import autor from '../../content/autor.json';
import JsonLd from '../components/JsonLd';
import { VIDEOS } from '../data/videos';
import { STUDIES } from '../data/estudios';
import { BIBLE_BOOKS, NT_BOOKS, OT_BOOKS } from '../data/exegesis';
import { assetUrl } from '../lib/assets';
import { pageGraphSchema, videoObjectSchema } from '../lib/schema';
import { SITE_URL, useSite, useSeo } from '../lib/site';

import './Videos.css';

const embed = id => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;

export default function Videos() {
  const site = useSite();
  const [active, setActive] = useState(null);
  const dialogRef = useRef(null);

  useSeo({
    title: `${site.marca.nombre} — Videos`,
    description:
      'Vídeos de estudio bíblico, apologética y análisis del Codex Sinaiticus en español, organizados por temas y libros para acompañar cada ficha de Crux.',
    noIndex: true
  });
  const jsonLd = useMemo(
    () =>
      pageGraphSchema({
        site,
        autor,
        extra: VIDEOS.map(v => videoObjectSchema(v, `${SITE_URL}/videos/`))
      }),
    [site]
  );

  useEffect(() => {
    if (!active) return undefined;
    const onKey = e => {
      if (e.key === 'Escape') setActive(null);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [active]);

  return (
    <main id="main" className="videos-page">
      <JsonLd data={jsonLd} />
      <header className="page-head">
        <div className="container">
          <p className="eyebrow">Clases en video</p>
          <h1>Videos</h1>
          <p className="lead">
            Las clases y explicaciones del estudio, ordenadas en una sola parrilla. Pasa el cursor sobre
            una tarjeta y ábrela para verla.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          {VIDEOS.length === 0 ? (
            <div className="empty-state">
              <h2>Todavía no hay videos publicados</h2>
              <p>
                Las clases en video llegarán aquí. Mientras tanto, el estudio y la Biblia están
                abiertos: {STUDIES.length} fichas y {BIBLE_BOOKS.length} libros de la Biblia
                ({OT_BOOKS.length} del Antiguo Testamento y {NT_BOOKS.length} del Nuevo)
                esperando.
              </p>
              <p className="empty-state__actions">
                <Link className="btn btn--primary" to="/estudio">
                  Explorar el estudio
                </Link>
                <Link className="btn btn--ghost" to="/biblia">
                  Abrir la Biblia
                </Link>
              </p>
              {import.meta.env.DEV && (
                <p className="muted">
                  En desarrollo: añade el primero en <code>content/videos.json</code> (o desde{' '}
                  <code>/admin</code>) con su id de YouTube.
                </p>
              )}
            </div>
          ) : (
            <div className="grid grid--3">
              {VIDEOS.map(v => (
                <article key={v.id} id={v.id} className="card video-card">
                  <div className="video-card__thumb">
                    <img
                      src={assetUrl(v.thumbnail || `/img/videos/${v.id}.webp`)}
                      alt={`Miniatura de ${v.title}`.slice(0, 125)}
                      loading="lazy"
                    />
                    <span className="video-card__play" aria-hidden="true">
                      ▶
                    </span>
                  </div>
                  <div className="card__meta">{v.date}</div>
                  <h2 className="card__title">
                    <button type="button" className="video-card__btn" onClick={() => setActive(v)}>
                      {v.title}
                    </button>
                  </h2>
                  {v.description && <p className="card__desc">{v.description}</p>}
                  {v.transcript && (
                    <details className="video-card__transcript">
                      <summary>Transcripción</summary>
                      <p>{v.transcript}</p>
                    </details>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {active && (
        <div
          className="video-modal"
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          tabIndex={-1}
          ref={dialogRef}
          onClick={e => {
            if (e.target === e.currentTarget) setActive(null);
          }}
        >
          <div className="video-modal__panel">
            <div className="video-modal__bar">
              <span>{active.title}</span>
              <button
                type="button"
                className="video-modal__close"
                onClick={() => setActive(null)}
                aria-label="Cerrar video"
              >
                ✕
              </button>
            </div>
            <div className="video-modal__frame">
              <iframe
                src={embed(active.id)}
                title={active.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
