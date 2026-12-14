/**
 * Prerender por ruta.
 *
 * GitHub Pages sirve `404.html` para cualquier ruta profunda de la SPA: la
 * respuesta llegaba con **404** y con `noindex`, así que Google solo podía
 * indexar la portada y las redes sociales (que no ejecutan JavaScript) no veían
 * ni el título ni la imagen al compartir un enlace.
 *
 * Este plugin escribe `dist/<ruta>/index.html` para cada ruta pública, con el
 * título, la descripción, el `canonical` y los `og:*`/`twitter:*` de esa ruta ya
 * en el HTML. El HTML es el mismo armazón de siempre (la app arranca con su
 * JavaScript como hasta ahora), pero los rastreadores ya leen lo que necesitan.
 *
 * El `404.html` se mantiene para las rutas que no existen y para los enlaces con
 * parámetros que no tienen página propia.
 */
import fs from 'node:fs';
import path from 'node:path';

import { marked } from 'marked';

import { OG_IMAGE, autorData, escapeHtml, siteConfig, siteRoutes } from '../scripts/routes-lib.mjs';
import {
  articleSchema,
  breadcrumbSchema,
  faqPageSchema,
  pageGraphSchema,
  videoObjectSchema
} from '../src/lib/schema.js';
import { SITE_URL } from '../src/lib/siteUrl.js';

/** Escapa lo que entra dentro de un `<script type="application/ld+json">`. */
const escapeJson = value => JSON.stringify(value).replace(/</g, '\\u003c');

/**
 * Metas que dependen de la ruta: se insertan antes de `</head>` del armazón que
 * genera Vite.
 */
function headFor(route, { origin }) {
  // Forma canónica: la del índice de directorio (`/estudio/`), que es la que
  // GitHub Pages sirve sin redirección intermedia.
  const url = `${origin}${route.path === '/' ? '/' : `${route.path}/`}`;
  const image = `${origin}${route.ogImage || OG_IMAGE}`;
  const lang = route.lang || 'es';
  const isMirror = Boolean(process.env.BASE_PATH && process.env.BASE_PATH !== '/');
  const robots = !isMirror && route.indexable ? 'index, follow' : 'noindex, follow';
  const basePrefix = (process.env.BASE_PATH || '/').replace(/\/$/, '');
  const tags = [
    ...(route.path === '/'
      ? [
          `<link rel="preload" as="image" href="${escapeHtml(
            `${basePrefix}/img/banners/herobanner4-nicodemo.webp`
          )}" fetchpriority="high" />`
        ]
      : []),
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
    ...(route.alternates || []).map(a => {
      const href = `${origin}${a.path === '/' ? '/' : `${a.path}/`}`;
      return `<link rel="alternate" hreflang="${escapeHtml(a.hreflang)}" href="${escapeHtml(href)}" />`;
    }),
    `<meta name="robots" content="${robots}" />`,
    `<meta property="og:type" content="${escapeHtml(route.type || 'website')}" />`,
    `<meta property="og:site_name" content="${escapeHtml(siteConfig().marca?.nombre || 'Crux')}" />`,
    `<meta property="og:locale" content="${lang === 'en' ? 'en_US' : 'es_ES'}" />`,
    `<meta property="og:url" content="${escapeHtml(url)}" />`,
    `<meta property="og:title" content="${escapeHtml(route.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(route.description)}" />`,
    `<meta property="og:image" content="${escapeHtml(image)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${escapeHtml(route.title)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(route.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(route.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(image)}" />`
  ];

  const site = siteConfig();
  const autor = autorData();
  const authorId = `${origin.replace(/\/$/, '')}/autor/#person`;
  const websiteId = `${origin.replace(/\/$/, '')}/#website`;

  const pageNode =
    route.path === '/'
      ? null
      : route.path === '/autor'
        ? {
            '@type': 'ProfilePage',
            '@id': `${url}#profilepage`,
            name: route.title,
            description: route.description,
            url,
            inLanguage: lang,
            mainEntity: { '@id': authorId },
            isPartOf: { '@id': websiteId }
          }
        : route.type === 'article'
          ? articleSchema({
              titulo: route.title,
              descripcion: route.description,
              url,
              imagen: image,
              publicado: route.published || route.lastmod,
              actualizado: route.lastmod || route.published,
              autorId: authorId,
              inLanguage: lang,
              origin
            })
          : {
              '@type': 'WebPage',
              '@id': `${url}#webpage`,
              name: route.title,
              description: route.description,
              url,
              inLanguage: lang,
              isPartOf: { '@id': websiteId }
            };

  const crumbNode = route.breadcrumbs?.length
    ? breadcrumbSchema(route.breadcrumbs, url, { origin })
    : null;
  const faqNode = route.faqItems?.length
    ? faqPageSchema(route.faqItems, url, { inLanguage: lang, origin })
    : null;
  const baseOrigin = origin.replace(/\/$/, '');
  const itemListNode = route.seriesItems?.length
    ? {
        '@type': 'ItemList',
        '@id': `${url}#itemlist`,
        name: route.breadcrumbs?.[route.breadcrumbs.length - 1]?.label || route.title,
        numberOfItems: route.seriesItems.length,
        itemListElement: route.seriesItems.map((item, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: `${baseOrigin}/estudio/${item.slug}/`,
          name: item.h1Busqueda || item.title
        }))
      }
    : null;

  const videoNodes = Array.isArray(route.videos)
    ? route.videos.map(v => videoObjectSchema(v, url, { inLanguage: lang, origin })).filter(Boolean)
    : [];

  const jsonld = pageGraphSchema({
    site,
    autor,
    lang,
    extra: [pageNode, crumbNode, faqNode, itemListNode, ...videoNodes],
    origin
  });

  tags.push(`<script type="application/ld+json">${escapeJson(jsonld)}</script>`);
  return tags.join('\n    ');
}

function rootHtmlFor(route) {
  if (route.prerenderHtml) return route.prerenderHtml;
  if (typeof route.prerenderFn === 'function') return route.prerenderFn();
  if (route.prerenderFile) {
    const file = path.join(process.cwd(), 'public', route.prerenderFile.replace(/^\//, ''));
    if (fs.existsSync(file)) {
      const md = fs.readFileSync(file, 'utf8');
      const body = marked.parse(md);
      const heading = route.prerenderTitle || route.title;
      return `<main id="main" class="teo-reader"><article class="container teo-folio"><header class="teo-folio__head"><h1>${escapeHtml(heading)}</h1></header><div class="teo-prose">${body}</div></article></main>`;
    }
  }
  return '';
}

/** Sustituye el idioma, título y descripción del armazón por los de la ruta. */
function htmlFor(shell, route, options) {
  const withLang = shell.replace(/<html\s+lang="[^"]*"/, `<html lang="${escapeHtml(route.lang || 'es')}"`);
  const withTitle = withLang.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(route.title)}</title>`);
  const withDescription = withTitle.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapeHtml(route.description)}" />`
  );
  const withHead = withDescription.replace('</head>', `  ${headFor(route, options)}\n  </head>`);
  const withBodyClass =
    route.lang === 'en' ? withHead : withHead.replace('<body>', '<body class="has-marquee">');
  const body = rootHtmlFor(route);
  return body ? withBodyClass.replace('<div id="root"></div>', `<div id="root">${body}</div>`) : withBodyClass;
}

export default function prerender({ origin = SITE_URL } = {}) {
  return {
    name: 'crux-prerender',
    apply: 'build',
    closeBundle() {
      const dist = path.join(process.cwd(), 'dist');
      const shellFile = path.join(dist, 'index.html');
      if (!fs.existsSync(shellFile)) {
        this.error('No existe dist/index.html: el prerender necesita el armazón ya compilado.');
      }

      const shell = fs.readFileSync(shellFile, 'utf8');
      let files = 0;
      let withBody = 0;

      for (const route of siteRoutes()) {
        const html = htmlFor(shell, route, { origin });
        const dir = route.path === '/' ? dist : path.join(dist, route.path);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, 'index.html'), html);
        files += 1;
        if (!html.includes('<div id="root"></div>')) withBody += 1;
      }

      // eslint-disable-next-line no-console
      console.log(`\n  prerender: ${files} rutas con su propio HTML (${withBody} con contenido semántico)\n`);
    }
  };
}
