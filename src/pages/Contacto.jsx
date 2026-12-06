import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import autor from '../../content/autor.json';
import Breadcrumb from '../components/Breadcrumb';
import JsonLd from '../components/JsonLd';
import { CONTACTO_DATES, contactoSeo } from '../lib/contactoSeo';
import { ogImageForRoute } from '../lib/og';
import { AUTHOR_ID, WEBSITE_ID, breadcrumbSchema, pageGraphSchema } from '../lib/schema';
import { SITE_URL, useSeo, useSite } from '../lib/site';

import './Contacto.css';

function instagramHandle(url) {
  try {
    const u = new URL(url);
    if (u.hostname.replace(/^www\./, '') !== 'instagram.com') return '';
    const handle = u.pathname.replace(/^\/+|\/+$/g, '');
    return handle ? `@${handle}` : '';
  } catch {
    return '';
  }
}

export default function Contacto() {
  const site = useSite();
  const brand = site.marca.nombre;
  const seo = contactoSeo(brand);
  const email = autor.email || site.contacto?.email || 'bryandacolsan@gmail.com';
  const igUrl =
    (Array.isArray(autor.sameAs) && autor.sameAs.find(u => u.includes('instagram.com'))) ||
    (Array.isArray(site.redes) && site.redes.find(r => r?.url?.includes('instagram.com'))?.url) ||
    'https://www.instagram.com/cruxbiblico/';
  const igHandle = instagramHandle(igUrl) || '@cruxbiblico';

  useSeo({
    ...seo,
    ogImage: ogImageForRoute('/contacto'),
    type: 'website'
  });

  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => () => clearTimeout(copyTimerRef.current), []);

  async function handleCopy() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        const input = document.createElement('input');
        input.value = email;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  }

  const pageUrl = `${SITE_URL}/contacto/`;
  const crumbs = useMemo(
    () => [
      { label: 'Inicio', to: '/' },
      { label: 'Contacto', to: '/contacto/', current: true }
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
            '@type': 'ContactPage',
            '@id': `${pageUrl}#contactpage`,
            name: seo.title,
            description: seo.description,
            url: pageUrl,
            inLanguage: 'es',
            datePublished: CONTACTO_DATES.published,
            dateModified: CONTACTO_DATES.updated,
            mainEntity: { '@id': AUTHOR_ID },
            isPartOf: { '@id': WEBSITE_ID }
          },
          breadcrumbSchema(crumbs, pageUrl)
        ]
      }),
    [site, pageUrl, seo.title, seo.description, crumbs]
  );

  return (
    <main id="main" className="contacto-page">
      <JsonLd data={jsonLd} />

      <div className="container contacto-shell">
        <div className="contacto-crumb">
          <Breadcrumb items={crumbs} />
        </div>

        <header className="contacto-hero">
          <p className="contacto-kicker">Canal directo</p>
          <h1>Contacto</h1>
          <p className="contacto-lead">
            Si encuentras una errata textual, quieres contrastar una cita patrística o necesitas ayuda
            con algún estudio, puedes escribir directamente al editor.
          </p>
        </header>

        <section className="contacto-cards" aria-label="Canales de contacto">
          <article className="contacto-card">
            <h2>Correo electrónico</h2>
            <p className="contacto-card__value">
              <a href={`mailto:${email}`}>{email}</a>
            </p>
            <p className="contacto-card__hint">
              Canal principal para consultas largas, observaciones sobre manuscritos, citas griegas o
              hebreas y reportes de errores.
            </p>
            <div className="contacto-card__actions">
              <a className="contacto-btn contacto-btn--primary" href={`mailto:${email}`}>
                Escribir correo
              </a>
              <button
                type="button"
                className="contacto-btn contacto-btn--ghost"
                onClick={handleCopy}
              >
                {copied ? 'Correo copiado' : 'Copiar correo'}
              </button>
              <span className="sr-only" aria-live="polite">
                {copied ? `Dirección ${email} copiada al portapapeles.` : ''}
              </span>
            </div>
          </article>

          <article className="contacto-card">
            <h2>Instagram</h2>
            <p className="contacto-card__value">
              <a href={igUrl} target="_blank" rel="noopener noreferrer">
                {igHandle}
              </a>
            </p>
            <p className="contacto-card__hint">
              Publicaciones cortas, avisos de nuevos fascículos y mensajes directos para dudas breves
              sobre las fichas o la biblioteca.
            </p>
            <div className="contacto-card__actions">
              <a
                className="contacto-btn contacto-btn--ghost"
                href={igUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Abrir {igHandle}
              </a>
            </div>
          </article>
        </section>

        <section className="contacto-topics" aria-labelledby="contacto-motivos">
          <h2 id="contacto-motivos">Qué mensajes se responden</h2>
          <ul className="contacto-list">
            <li>
              <strong>Correcciones textuales y exegéticas:</strong> erratas en español, griego o
              hebreo, versículos mal enlazados o matices léxicos revisables.
            </li>
            <li>
              <strong>Fuentes primarias y bibliografía:</strong> verificación de citas patrísticas,
              concilios, o pasajes de las obras traducidas en la biblioteca.
            </li>
            <li>
              <strong>Dudas sobre estudios publicados:</strong> preguntas de lectura sobre cualquier
              ficha, la <em>Teología Sistemática</em> o los fascículos apologéticos.
            </li>
            <li>
              <strong>Fallos técnicos del sitio:</strong> enlaces rotos, problemas de visualización o
              carga en el lector bíblico.
            </li>
          </ul>
        </section>

        <footer className="contacto-footer-nav">
          <p>
            ¿Quieres conocer el trasfondo editorial y el método detrás de estas notas?{' '}
            <Link to="/autor/">Lee la página del autor</Link> o{' '}
            <Link to="/estudio/">explora las fichas de estudio</Link>.
          </p>
        </footer>
      </div>
    </main>
  );
}
