import { useMemo } from 'react';
import autor from '../../content/autor.json';
import Breadcrumb from '../components/Breadcrumb';
import JsonLd from '../components/JsonLd';
import { assetUrl } from '../lib/assets';
import { autorSeo } from '../lib/autorSeo';
import { ogImageForRoute } from '../lib/og';
import { AUTHOR_ID, WEBSITE_ID, breadcrumbSchema, pageGraphSchema } from '../lib/schema';
import { SITE_URL, useSeo, useSite } from '../lib/site';

import './Autor.css';

function initialsFromName(name) {
  return String(name || 'CR')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() || '')
    .join('');
}

function instagramInfo(sameAs = []) {
  for (const url of sameAs) {
    try {
      const u = new URL(url);
      if (u.hostname.replace(/^www\./, '') === 'instagram.com') {
        const handle = u.pathname.replace(/^\/+|\/+$/g, '');
        return { url, handle: handle ? `@${handle}` : '' };
      }
    } catch {
      /* ignorar URL inválida */
    }
  }
  return null;
}

function socialLabel(url) {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, '');
    const handle = u.pathname.replace(/^\/+|\/+$/g, '');
    if (host === 'instagram.com' && handle) return `Instagram (@${handle})`;
    if (host === 'youtube.com' && handle) return `YouTube (${handle})`;
    if (host === 'x.com' && handle) return `X (@${handle})`;
    return host;
  } catch {
    return url;
  }
}

export default function Autor() {
  const site = useSite();
  const seo = autorSeo(autor, site.marca.nombre);

  useSeo({ ...seo, ogImage: ogImageForRoute('/autor'), type: 'website' });

  const pageUrl = `${SITE_URL}/autor/`;
  const crumbs = useMemo(
    () => [
      { label: 'Inicio', to: '/' },
      { label: 'Autor', to: '/autor/', current: true }
    ],
    []
  );
  const jsonLd = useMemo(
    () =>
      pageGraphSchema({
        site,
        autor,
        extra: [
          {
            '@type': 'ProfilePage',
            '@id': `${pageUrl}#profilepage`,
            name: seo.title,
            description: seo.description,
            url: pageUrl,
            inLanguage: 'es',
            mainEntity: { '@id': AUTHOR_ID },
            isPartOf: { '@id': WEBSITE_ID }
          },
          breadcrumbSchema(crumbs, pageUrl)
        ]
      }),
    [site, pageUrl, seo.title, seo.description, crumbs]
  );

  const initials = initialsFromName(autor.nombre);
  const ig = useMemo(() => instagramInfo(autor.sameAs), [autor.sameAs]);
  const extraLinks = useMemo(
    () => (autor.sameAs || []).filter(url => url !== ig?.url),
    [ig]
  );

  return (
    <main id="main" className="autor-page">
      <JsonLd data={jsonLd} />

      <div className="container autor-shell">
        <div className="autor-crumb">
          <Breadcrumb items={crumbs} />
        </div>

        <header className="autor-profile">
          <div className="autor-banner" aria-hidden="true">
            <span className="autor-banner__mark">CRUX</span>
          </div>

          <div className="autor-profile__inner">
            <div className="autor-bar">
              {autor.foto ? (
                <figure className="autor-avatar">
                  <img
                    src={assetUrl(autor.foto)}
                    alt={autor.fotoAlt || `Retrato de ${autor.nombre}`}
                  />
                </figure>
              ) : (
                <div className="autor-avatar autor-avatar--mono" aria-hidden="true">
                  <span>{initials}</span>
                </div>
              )}

              <div className="autor-actions">
                {ig && (
                  <a
                    className="btn autor-btn autor-btn--primary"
                    href={ig.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Seguir en Instagram
                  </a>
                )}
                {autor.email && (
                  <a className="btn btn--ghost autor-btn" href={`mailto:${autor.email}`}>
                    Escribir correo
                  </a>
                )}
                {extraLinks.map(url => (
                  <a
                    key={url}
                    className="btn btn--ghost autor-btn"
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {socialLabel(url)}
                  </a>
                ))}
              </div>
            </div>

            <div className="autor-identity">
              <h1>{autor.nombre}</h1>
              <p className="autor-handle">
                {ig?.handle ? `${ig.handle} · ` : ''}
                {autor.rol}
              </p>
              <p className="autor-bio">
                Investigador independiente, traductor y editor bíblico. Compilando fuentes primarias, patrística y exégesis histórico-gramatical en español (1 Pedro 3:15).
              </p>
            </div>
          </div>
        </header>

        <div className="autor-body">
          <blockquote className="autor-quote">
            «Las herramientas de análisis bíblico serio deben estar al alcance de cualquier creyente de habla hispana, sin barreras técnicas ni costos prohibitivos.»
          </blockquote>

          <section className="autor-section" aria-labelledby="autor-bio">
            <h2 id="autor-bio">Biografía</h2>
            {autor.biografia.map((par, i) => (
              <p key={i}>{par}</p>
            ))}
          </section>

          <section className="autor-section" aria-labelledby="autor-motivo">
            <h2 id="autor-motivo">Por qué existe Crux</h2>
            {String(autor.motivo || '')
              .split(/\n{2,}/)
              .filter(Boolean)
              .map((par, i) => (
                <p key={i}>{par}</p>
              ))}
          </section>

          <section className="autor-section" aria-labelledby="autor-formacion">
            <h2 id="autor-formacion">Enfoque y preparación</h2>
            {String(autor.formacion || '')
              .split(/\n{2,}/)
              .filter(Boolean)
              .map((par, i) => (
                <p key={i}>{par}</p>
              ))}
          </section>
        </div>
      </div>
    </main>
  );
}
