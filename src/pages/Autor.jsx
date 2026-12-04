import { useMemo } from 'react';
import autor from '../../content/autor.json';
import Breadcrumb from '../components/Breadcrumb';
import JsonLd from '../components/JsonLd';
import { assetUrl } from '../lib/assets';
import { autorSeo } from '../lib/autorSeo';
import { ogImageForRoute } from '../lib/og';
import { AUTHOR_ID, WEBSITE_ID, breadcrumbSchema, pageGraphSchema } from '../lib/schema';
import { SITE_URL, useSeo, useSite } from '../lib/site';

import './Estudio.css';
import './Autor.css';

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

  return (
    <main id="main" className="autor-page">
      <JsonLd data={jsonLd} />
      <header className="page-head">
        <div className="container">
          <Breadcrumb items={crumbs} />

          <div className="autor-head">
            {autor.foto && (
              <figure className="autor-head__photo">
                <img src={assetUrl(autor.foto)} alt={autor.fotoAlt || `Retrato de ${autor.nombre}`} />
              </figure>
            )}
            <div className="autor-head__info">
              <p className="eyebrow">{autor.rol}</p>
              <h1>{autor.nombre}</h1>
              <p className="lead">{seo.description}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container autor-body">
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

        <section className="autor-section autor-section--contact" aria-labelledby="autor-contacto">
          <h2 id="autor-contacto">Contacto y perfiles</h2>
          <ul className="autor-links">
            {autor.email && (
              <li>
                <a className="btn btn--ghost" href={`mailto:${autor.email}`}>
                  {autor.email}
                </a>
              </li>
            )}
            {(autor.sameAs || []).map(url => (
              <li key={url}>
                <a className="btn btn--ghost" href={url} target="_blank" rel="noopener noreferrer">
                  {socialLabel(url)}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
