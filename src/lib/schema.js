/**
 * Constructores de datos estructurados JSON-LD (Schema.org) sobre @id estables.
 * Módulo puro: lo comparten React (`<JsonLd />`) y Node (`plugins/prerender.mjs`).
 */
import { SITE_URL } from './siteUrl.js';

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const AUTHOR_ID = `${SITE_URL}/autor/#person`;

/** Convierte una ruta relativa o URL en URL absoluta sobre el host canónico. */
export function absoluteUrl(value, origin = SITE_URL) {
  const base = String(origin || SITE_URL).replace(/\/$/, '');
  const s = String(value || '').trim();
  if (!s) return `${base}/`;
  if (/^https?:\/\//i.test(s)) return s;
  return `${base}${s.startsWith('/') ? s : `/${s}`}`;
}

/** Normaliza una ruta o URL de página con barra final (conservando query si existe). */
export function canonicalPageUrl(pathOrUrl, origin = SITE_URL) {
  const abs = absoluteUrl(pathOrUrl, origin);
  const [withoutHash] = abs.split('#');
  const qIdx = withoutHash.indexOf('?');
  const pathPart = qIdx >= 0 ? withoutHash.slice(0, qIdx) : withoutHash;
  const queryPart = qIdx >= 0 ? withoutHash.slice(qIdx) : '';
  const withSlash = pathPart.endsWith('/') ? pathPart : `${pathPart}/`;
  return `${withSlash}${queryPart}`;
}

/** Nodo Organization estable para todo el sitio. */
export function organizationSchema(site = {}, { origin = SITE_URL } = {}) {
  const base = origin.replace(/\/$/, '');
  const name = site?.marca?.nombre || 'Crux';
  const sameAs = Array.isArray(site?.redes) ? site.redes.map(r => r?.url).filter(Boolean) : [];
  const email = site?.contacto?.email || '';

  return {
    '@type': 'Organization',
    '@id': `${base}/#organization`,
    name,
    url: `${base}/`,
    logo: {
      '@type': 'ImageObject',
      url: absoluteUrl(site?.marca?.logo || '/img/cruxlogoBlanco.png', base)
    },
    ...(email ? { email } : {}),
    ...(sameAs.length ? { sameAs } : {})
  };
}

/** Nodo WebSite enlazado al Organization editor. */
export function websiteSchema(site = {}, inLanguage = 'es', { origin = SITE_URL } = {}) {
  const base = origin.replace(/\/$/, '');
  return {
    '@type': 'WebSite',
    '@id': `${base}/#website`,
    name: site?.marca?.nombre || 'Crux',
    url: `${base}/`,
    inLanguage,
    publisher: { '@id': `${base}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: `${base}/buscar?q={search_term_string}`,
      'query-input': 'required name=search_term_string'
    }
  };
}

/** Nodo Person estable para el autor principal del proyecto. */
export function personSchema(autor = {}, { origin = SITE_URL } = {}) {
  const base = origin.replace(/\/$/, '');
  const sameAs = Array.isArray(autor?.sameAs) ? autor.sameAs.filter(Boolean) : [];

  return {
    '@type': 'Person',
    '@id': `${base}/autor/#person`,
    name: autor?.nombre || 'Crux',
    url: `${base}/autor/`,
    ...(autor?.rol ? { jobTitle: autor.rol } : {}),
    ...(autor?.email ? { email: autor.email } : {}),
    ...(autor?.foto ? { image: absoluteUrl(autor.foto, base) } : {}),
    worksFor: { '@id': `${base}/#organization` },
    ...(sameAs.length ? { sameAs } : {})
  };
}

/** Nodo Article completo para fichas, estudios, libros, personajes y guía. */
export function articleSchema({
  titulo,
  descripcion,
  url,
  imagen,
  publicado,
  actualizado,
  autorId,
  inLanguage = 'es',
  origin = SITE_URL
}) {
  const base = origin.replace(/\/$/, '');
  const pageUrl = canonicalPageUrl(url, base);
  const authorRef = autorId || `${base}/autor/#person`;
  const modified = actualizado || publicado || '';
  const published = publicado || modified || '';

  return {
    '@type': 'Article',
    '@id': `${pageUrl}#article`,
    headline: titulo,
    description: descripcion,
    image: absoluteUrl(imagen || '/img/og/crux.jpg', base),
    ...(published ? { datePublished: published } : {}),
    ...(modified ? { dateModified: modified } : {}),
    author: { '@id': authorRef },
    publisher: { '@id': `${base}/#organization` },
    mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
    isPartOf: { '@id': `${base}/#website` },
    inLanguage
  };
}

/** Nodo BreadcrumbList generado a partir de las mismas migas visibles. */
export function breadcrumbSchema(items = [], pageUrl, { origin = SITE_URL } = {}) {
  if (!Array.isArray(items) || !items.length) return null;
  const base = origin.replace(/\/$/, '');
  const resolvedPage = canonicalPageUrl(pageUrl || '/', base);

  return {
    '@type': 'BreadcrumbList',
    '@id': `${resolvedPage}#breadcrumb`,
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.label || item.name,
      item: canonicalPageUrl(item.to || item.item || '/', base)
    }))
  };
}

/** Nodo FAQPage para bloques de preguntas con respuesta literal. */
export function faqPageSchema(preguntas = [], pageUrl, { inLanguage = 'es', origin = SITE_URL } = {}) {
  if (!Array.isArray(preguntas) || !preguntas.length) return null;
  const resolved = canonicalPageUrl(pageUrl || '/', origin);
  return {
    '@type': 'FAQPage',
    '@id': `${resolved}#faq`,
    url: resolved,
    inLanguage,
    mainEntity: preguntas.map(p => {
      const refs = Array.isArray(p.refs) ? p.refs.map(r => r.label).filter(Boolean).join(', ') : '';
      const label = inLanguage === 'en' ? 'Passages' : 'Textos';
      const answerText = refs ? `${p.clave} (${label}: ${refs}).` : String(p.clave || '');
      return {
        '@type': 'Question',
        name: String(p.texto || ''),
        acceptedAnswer: {
          '@type': 'Answer',
          text: answerText
        }
      };
    })
  };
}

/** Nodo VideoObject para vídeos alojados e incrustados en /videos/. */
export function videoObjectSchema(video, pageUrl, { inLanguage = 'es', origin = SITE_URL } = {}) {
  if (!video?.id) return null;
  const base = origin.replace(/\/$/, '');
  const resolvedPage = canonicalPageUrl(pageUrl || '/videos/', base);
  return {
    '@type': 'VideoObject',
    '@id': `${resolvedPage}#video-${video.id}`,
    name: String(video.title || ''),
    description: String(video.description || ''),
    thumbnailUrl: [absoluteUrl(video.thumbnail || `/img/videos/${video.id}.webp`, base)],
    uploadDate: String(video.date || ''),
    embedUrl: `https://www.youtube-nocookie.com/embed/${video.id}`,
    contentUrl: `https://www.youtube.com/watch?v=${video.id}`,
    ...(video.duration ? { duration: video.duration } : {}),
    ...(video.transcript ? { transcript: video.transcript } : {}),
    publisher: { '@id': `${base}/#organization` },
    inLanguage
  };
}

/** Empaqueta varios nodos en un único grafo JSON-LD Schema.org. */
export function graphSchema(nodes = []) {
  return {
    '@context': 'https://schema.org',
    '@graph': nodes.filter(Boolean)
  };
}

/** Construye el grafo completo de página compartiendo Organization, WebSite y Person. */
export function pageGraphSchema({ site = {}, autor = {}, lang = 'es', extra = [], origin = SITE_URL }) {
  return graphSchema([
    organizationSchema(site, { origin }),
    websiteSchema(site, lang, { origin }),
    personSchema(autor, { origin }),
    ...extra
  ]);
}

