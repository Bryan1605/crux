/**
 * Rutas públicas del sitio con sus metadatos SEO.
 *
 * Fuente única para tres cosas que antes podían divergir:
 *
 *   - el `sitemap.xml` y el `robots.txt` del build,
 *   - el prerender de HTML (`plugins/prerender.mjs`): cada ruta se publica como
 *     `dist/<ruta>/index.html` con su título, su descripción y su `og:image`,
 *   - las comprobaciones de QA (`qa:prod`, `qa:enlaces`).
 *
 * Los títulos y las descripciones repiten literalmente los que usa `useSeo()` en
 * cada página: el HTML del build y la web en el navegador no pueden divergir.
 *
 * No hay rutas legales ni de privacidad: el sitio no recoge datos, no usa
 * cookies ni analítica (verificado en el código: cero `document.cookie`).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ALL_APOLOGETICA_FASCICULOS,
  FASCICULO_BY_SLUG,
  fasciculoBloqueSeo,
  fasciculoDoctrinaSeo
} from '../src/lib/apologeticaSeo.js';
import { autorSeo } from '../src/lib/autorSeo.js';
import {
  CONCILIOS_DEFAULT_DATES,
  concilioCapituloSeo,
  concilioMonografiaSeo
} from '../src/lib/conciliosSeo.js';
import { CONTACTO_DATES, contactoSeo } from '../src/lib/contactoSeo.js';
import { GUIA_DATES, guiaLecturaSeo } from '../src/lib/guiaSeo.js';
import { hebreoSeo } from '../src/lib/hebreoSeo.js';
import { libroSeo, librosIndexSeo } from '../src/lib/librosSeo.js';
import { ogImageForRoute } from '../src/lib/og.js';
import { seriesSeo } from '../src/lib/seriesSeo.js';
import { TEOLOGIA_DEFAULT_DATES, teologiaCapituloSeo, teologiaSeo } from '../src/lib/teologiaSeo.js';
import { TURRETTINI_DATES, turrettiniSeo } from '../src/lib/turrettiniSeo.js';
import { WEB_BIBLE_DATES, webBibleSeo } from '../src/lib/webBibleSeo.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = path.join(ROOT, 'content');
const PUBLIC = path.join(ROOT, 'public');

/** JSON de `content/`, o `fallback` si no existe o está mal formado. */
function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(path.join(CONTENT, file), 'utf8'));
  } catch {
    return fallback;
  }
}

/** Configuración del sitio (marca, copy y SEO por defecto). */
export function siteConfig() {
  return readJson('site.json', { marca: { nombre: 'Crux' }, seo: {} });
}

/** Datos del autor (`content/autor.json`). */
export function autorData() {
  return readJson('autor.json', { nombre: 'Crux', sameAs: [] });
}

/** Índice de estudios: `{ studies, categories }`. */
export function estudiosIndex() {
  return readJson('estudios.json', { studies: [], categories: [] });
}

/** Fichas de personajes, ordenadas por nombre. */
export function personajesFichas() {
  const dir = path.join(CONTENT, 'personajes');
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter(f => f.endsWith('.json'))
    .map(f => readJson(`personajes/${f}`, null))
    .filter(Boolean)
    .sort((a, b) => String(a.nombre).localeCompare(String(b.nombre), 'es'));
}

/** Fichas de libros publicadas (sin el registro de fuentes), en orden canónico. */
export function librosFichas() {
  const dir = path.join(CONTENT, 'libros');
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter(f => f.endsWith('.json') && f !== 'fuentes.json')
    .map(f => readJson(`libros/${f}`, null))
    .filter(Boolean)
    .sort((a, b) => a.order - b.order);
}

/** Concilios y herejías. */
export function conciliosLista() {
  return readJson('concilios.json', []);
}

/** Parrilla de videos (vacía mientras no haya parrilla publicada). */
export function videosLista() {
  return readJson('videos.json', []);
}

/** Catálogo de Teología Sistemática (`public/textos/teologia/index.json`). */
export function teologiaIndex() {
  try {
    return JSON.parse(fs.readFileSync(path.join(PUBLIC, 'textos', 'teologia', 'index.json'), 'utf8'));
  } catch {
    return { tomos: [] };
  }
}

/** Catálogo de Monografías de Concilios (`public/textos/concilios/index.json`). */
export function conciliosMonografiasIndex() {
  try {
    return JSON.parse(fs.readFileSync(path.join(PUBLIC, 'textos', 'concilios', 'index.json'), 'utf8'));
  } catch {
    return { monographs: [] };
  }
}

/**
 * Imagen de previsualización al compartir (1200×630, JPEG).
 * Se genera con `npm run og` y se publica desde `public/`.
 */
export const OG_IMAGE = '/img/og/crux.jpg';

/** Escapa el texto que entra en un atributo o en un nodo de HTML. */
export const escapeHtml = value =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/**
 * Todas las rutas públicas en orden, con su SEO.
 *
 *   indexable: false → página de servicio (buscador, parrilla vacía): se
 *   prerenderiza para que exista, pero no entra en el sitemap y lleva `noindex`.
 *
 * @returns {{ path: string, title: string, description: string, type: string,
 *             ogImage?: string, lastmod?: string, indexable: boolean }[]}
 */
export function siteRoutes() {
  const site = siteConfig();
  const brand = site.marca?.nombre || 'Crux';
  const seo = site.seo || {};
  const { studies = [], categories = [] } = estudiosIndex();
  const fichas = personajesFichas();
  const concilios = conciliosLista();
  const videos = videosLista();

  const nConcilios = concilios.filter(c => c.tipo === 'concilio').length;
  const nHerejias = concilios.filter(c => c.tipo === 'herejia').length;
  const etiquetas = categories.map(c => c.label).join(', ');
  const latestStudyDate =
    studies.reduce((max, s) => {
      const d = s.updated || s.published || '';
      return d > max ? d : max;
    }, '2026-12-06') || '2026-12-06';
  const destacado = studies.find(s => s.destacado) || null;
  const origen = site.home?.origen || null;
  const homeBlocks = [];
  if (origen) {
    const oriP = (origen.parrafos || []).map(p => `<p>${escapeHtml(p)}</p>`).join('');
    homeBlocks.push(
      `<section class="section section--alt home-origen" aria-labelledby="origen-title"><div class="container home-origen__inner"><div class="home-origen__head"><p class="eyebrow home-kicker">${escapeHtml(origen.eyebrow || '')}</p><h2 id="origen-title">${escapeHtml(origen.titulo || '')}</h2></div><div class="home-origen__body">${oriP}<a class="home-link" href="/autor/">Sobre el autor y el método</a></div></div></section>`
    );
  }
  if (destacado) {
    const tituloDest = destacado.h1Busqueda || destacado.title;
    homeBlocks.push(
      `<section class="section section--alt home-destacado" aria-labelledby="destacado-title"><div class="container home-destacado__inner"><div class="home-destacado__copy"><p class="eyebrow home-kicker">Lectura destacada de la semana</p><h2 id="destacado-title">${escapeHtml(tituloDest)}</h2><p class="lead">${escapeHtml(destacado.description || '')}</p></div><a class="btn btn--ghost home-destacado__cta" href="/estudio/${escapeHtml(destacado.slug)}/">Leer estudio: ${escapeHtml(tituloDest)}</a></div></section>`
    );
  }
  const teoIdx = teologiaIndex();
  if (teoIdx.tomos?.length) {
    const tomoLinks = teoIdx.tomos
      .map(t => `<a href="/teologia/?tomo=${escapeHtml(t.id)}">${escapeHtml(t.shortLabel || t.title)} (${t.chapterCount} capítulos)</a>`)
      .join(' · ');
    homeBlocks.push(
      `<section class="section teo-home" aria-labelledby="teologia-home-title"><div class="container"><div><h2 id="teologia-home-title">Teología Sistemática del Preterismo Parcial</h2><p class="lead">${teoIdx.totals?.volumes || 4} tomos y ${teoIdx.totals?.chapters || 47} capítulos de exégesis pactual.</p></div><p>${tomoLinks}</p><a class="btn btn--ghost" href="/teologia/">Explorar los 4 tomos de Teología Sistemática</a></div></section>`
    );
  }
  const homePrerenderHtml = homeBlocks.length
    ? `<main id="main" class="home">${homeBlocks.join('')}</main>`
    : '';

  /** @type {ReturnType<typeof siteRoutes>} */
  const routes = [
    {
      path: '/',
      title: seo.title || brand,
      description: seo.description || '',
      type: 'website',
      lastmod: latestStudyDate,
      ...(homePrerenderHtml ? { prerenderHtml: homePrerenderHtml } : {}),
      indexable: true
    },
    {
      path: '/estudio',
      title: `${brand} — Estudio`,
      description: `${studies.length} fichas en ${categories.length} categorías: ${etiquetas}.`,
      type: 'website',
      lastmod: latestStudyDate,
      indexable: true
    },
    {
      path: '/teologia',
      ...teologiaSeo(brand),
      type: 'website',
      lastmod: TEOLOGIA_DEFAULT_DATES.updated,
      ogImage: OG_IMAGE,
      breadcrumbs: [
        { label: 'Inicio', to: '/' },
        { label: 'Teología Sistemática', to: '/teologia/' }
      ],
      indexable: true
    },
    {
      path: '/biblia',
      title: `Biblia Patrística — ${brand}`,
      description: 'Los Padres de la Iglesia: sus cartas, homilías y tratados, del siglo I al VIII.',
      type: 'website',
      lastmod: '2026-11-15',
      indexable: true
    },
    {
      path: '/biblia/ntv',
      title: 'Biblia NTV',
      description:
        'La Nueva Traducción Viviente completa, versículo a versículo: 39 libros del Antiguo Testamento y 27 del Nuevo, en rejilla o en pliego de dos páginas, con sus notas del traductor y un buscador por palabras.',
      type: 'website',
      lastmod: '2026-11-29',
      indexable: true
    },
    {
      path: '/biblia/hebreo',
      ...hebreoSeo(brand),
      type: 'website',
      lastmod: '2026-11-20',
      ogImage: OG_IMAGE,
      indexable: true
    },
    {
      path: '/exegesis',
      title: 'Lectura Paralela: Sinaiticus y NTV',
      description:
        'Lectura paralela de la Biblia, versículo a versículo: la transcripción del Codex Sinaiticus con su aparato crítico frente a la Nueva Traducción Viviente.',
      type: 'website',
      lastmod: '2026-12-05',
      indexable: true
    },
    {
      path: '/exegesis/guia',
      ...guiaLecturaSeo(brand),
      type: 'article',
      ogImage: OG_IMAGE,
      published: GUIA_DATES.published,
      lastmod: GUIA_DATES.updated,
      breadcrumbs: [
        { label: 'Inicio', to: '/' },
        { label: 'Biblia', to: '/biblia/' },
        { label: 'Lectura Paralela: Sinaiticus y NTV', to: '/exegesis/' },
        { label: 'Guía de lectura', to: '/exegesis/guia/' }
      ],
      indexable: true
    },
    {
      path: '/biblioteca/turrettini',
      ...turrettiniSeo(brand),
      type: 'article',
      ogImage: OG_IMAGE,
      published: TURRETTINI_DATES.published,
      lastmod: TURRETTINI_DATES.updated,
      breadcrumbs: [
        { label: 'Inicio', to: '/' },
        { label: 'Biblioteca', to: '/#biblia-title' },
        { label: 'Disputatio Septima', to: '/biblioteca/turrettini/' }
      ],
      indexable: true
    },
    {
      path: '/en/bible',
      ...webBibleSeo(brand),
      lang: 'en',
      type: 'website',
      ogImage: OG_IMAGE,
      lastmod: WEB_BIBLE_DATES.updated,
      breadcrumbs: [
        { label: 'Home', to: '/en/apologetics/shincheonji/' },
        { label: 'World English Bible', to: '/en/bible/' }
      ],
      indexable: true
    },
    {
      path: '/concilios',
      title: `${brand} — Concilios y herejías`,
      description: `${nConcilios} concilios y ${nHerejias} herejías de la historia de la Iglesia: año, decisiones y a quién condenaron.`,
      type: 'website',
      lastmod: '2026-11-01',
      indexable: true
    },
    {
      path: '/temas',
      title: `${brand} — Temas`,
      description: 'Todas las categorías y las etiquetas del estudio bíblico, para entrar por donde prefieras.',
      type: 'website',
      lastmod: latestStudyDate,
      indexable: true
    },
    {
      path: '/autor',
      ...autorSeo(autorData(), brand),
      type: 'website',
      lastmod: '2026-12-05',
      ogImage: OG_IMAGE,
      breadcrumbs: [
        { label: 'Inicio', to: '/' },
        { label: 'Autor', to: '/autor/' }
      ],
      indexable: true
    },
    {
      path: '/contacto',
      ...contactoSeo(brand),
      type: 'website',
      lastmod: CONTACTO_DATES.updated,
      ogImage: OG_IMAGE,
      breadcrumbs: [
        { label: 'Inicio', to: '/' },
        { label: 'Contacto', to: '/contacto/' }
      ],
      indexable: true
    },
    {
      path: '/videos',
      title: `${brand} — Videos`,
      description: seo.description || '',
      type: 'website',
      videos,
      indexable: false
    },
    {
      path: '/buscar',
      title: `${brand} — Buscar`,
      description: 'Busca a la vez en los estudios, los libros de la Biblia, la apologética, los personajes, los concilios y los vídeos del sitio.',
      type: 'website',
      indexable: false
    }
  ];

  for (const s of studies) {
    routes.push({
      path: `/estudio/${s.slug}`,
      title: s.seoTitle || `${s.title} — ${brand}`,
      description: s.description || seo.description || '',
      type: 'article',
      ogImage: OG_IMAGE,
      published: s.published || s.updated,
      lastmod: s.updated,
      breadcrumbs: [
        { label: 'Inicio', to: '/' },
        { label: 'Estudio', to: '/estudio/' },
        { label: s.categoryLabel, to: `/estudio/?cat=${s.category}` }
      ],
      indexable: true
    });
  }

  // Apologética: fascículos publicados («Preguntas con la Biblia») en español e inglés.
  const pairAlternates = (f, suffixFor = () => '') => {
    const alt = f.alternateSlug ? FASCICULO_BY_SLUG.get(f.alternateSlug) : null;
    if (!alt || !fs.existsSync(path.join(CONTENT, 'apologetica', alt.preguntasFile))) return undefined;
    const esFasc = f.lang === 'en' ? alt : f;
    const enFasc = f.lang === 'en' ? f : alt;
    const esPath = `${esFasc.path}${suffixFor(esFasc)}`;
    const enPath = `${enFasc.path}${suffixFor(enFasc)}`;
    return [
      { hreflang: 'es', path: esPath },
      { hreflang: 'en', path: enPath },
      { hreflang: 'x-default', path: esPath }
    ];
  };

  for (const f of ALL_APOLOGETICA_FASCICULOS) {
    const pFile = path.join(CONTENT, 'apologetica', f.preguntasFile);
    if (!fs.existsSync(pFile)) continue;

    const fData = readJson(`apologetica/${f.preguntasFile}`, { bloques: [] });
    const isEn = f.lang === 'en';
    const rootCrumbs = [
      { label: isEn ? 'Home' : 'Inicio', to: isEn ? '/en/apologetics/shincheonji/' : '/' },
      { label: isEn ? 'Apologetics' : 'Apologética', to: '/estudio/?cat=06-apologetica' },
      { label: f.movementName, to: `${f.path}/` }
    ];
    const hubAlternates = pairAlternates(f);
    const hubSeo = f.seo(brand);
    const lastmod = fData.fuente?.actualizado || f.updated;

    const hubBlocksHtml = (fData.bloques || [])
      .map(b => {
        const bSlug = String(b.id || '').toLowerCase();
        const bPath = `${f.path}/${f.questionsSegment}/${bSlug}/`;
        const hook = b.preguntas?.[0]?.texto ? `<p>${escapeHtml(b.preguntas[0].texto)}</p>` : '';
        return `<li><a href="${escapeHtml(bPath)}"><strong>${escapeHtml(b.id)}. ${escapeHtml(b.titulo)}</strong> (${escapeHtml(b.desde)}–${escapeHtml(b.hasta)})</a>${hook}</li>`;
      })
      .join('');
    const specimenQ = fData.bloques?.[0]?.preguntas?.[0];
    const specimenHtml = specimenQ
      ? `<aside class="scj-specimen"><h2>${escapeHtml(specimenQ.texto)}</h2><p>${escapeHtml(specimenQ.clave || '')}</p></aside>`
      : '';
    const hasDocRoute = Boolean(f.doctrinaFile && fs.existsSync(path.join(CONTENT, 'apologetica', f.doctrinaFile)));
    const docLinkHtml = hasDocRoute
      ? `<p><a href="${escapeHtml(`${f.path}/${f.doctrineSegment}/`)}">${escapeHtml(f.doctrinaTitle)}</a></p>`
      : '';
    const hubPrerenderHtml = `<main id="main" class="scj-page scj-page--folio" lang="${escapeHtml(f.lang || 'es')}"><header class="scj-head scj-head--hub"><div class="container"><h1>${escapeHtml(hubSeo.title.replace(/\s+[—-]\s+Crux$/i, ''))}</h1><p class="lead">${escapeHtml(hubSeo.description)}</p>${docLinkHtml}</div></header><div class="container">${specimenHtml}<section aria-labelledby="scj-index-t"><h2 id="scj-index-t">${isEn ? 'Question Blocks' : 'Bloques de preguntas'}</h2><ol>${hubBlocksHtml}</ol></section></div></main>`;

    routes.push({
      path: f.path,
      ...hubSeo,
      lang: f.lang || 'es',
      type: 'article',
      ogImage: f.ogImage || hubSeo.ogImage || OG_IMAGE,
      published: f.published,
      lastmod,
      breadcrumbs: rootCrumbs,
      ...(hubAlternates ? { alternates: hubAlternates } : {}),
      prerenderHtml: hubPrerenderHtml,
      indexable: true
    });

    if (f.splitMode) {
      const alt = f.alternateSlug ? FASCICULO_BY_SLUG.get(f.alternateSlug) : null;
      const altData =
        alt && fs.existsSync(path.join(CONTENT, 'apologetica', alt.preguntasFile))
          ? readJson(`apologetica/${alt.preguntasFile}`, { bloques: [] })
          : null;

      for (const b of fData.bloques || []) {
        const bSlug = String(b.id || '').toLowerCase();
        const bPath = `${f.path}/${f.questionsSegment}/${bSlug}`;
        const hasAltBlock = Boolean(
          altData?.bloques?.some(ab => String(ab.id || '').toLowerCase() === bSlug)
        );
        const blockAlternates = hasAltBlock
          ? pairAlternates(f, fasc => `/${fasc.questionsSegment}/${bSlug}`)
          : undefined;
        routes.push({
          path: bPath,
          ...fasciculoBloqueSeo(f, b),
          lang: f.lang || 'es',
          type: 'article',
          published: f.published,
          lastmod,
          breadcrumbs: [...rootCrumbs, { label: `${b.id}. ${b.titulo}`, to: `${bPath}/` }],
          ...(blockAlternates ? { alternates: blockAlternates } : {}),
          faqItems: b.preguntas || [],
          indexable: true
        });
      }

      if (f.doctrinaFile && fs.existsSync(path.join(CONTENT, 'apologetica', f.doctrinaFile))) {
        const docPath = `${f.path}/${f.doctrineSegment}`;
        const hasAltDoc = Boolean(
          alt?.doctrinaFile && fs.existsSync(path.join(CONTENT, 'apologetica', alt.doctrinaFile))
        );
        const docAlternates = hasAltDoc
          ? pairAlternates(f, fasc => `/${fasc.doctrineSegment}`)
          : undefined;
        routes.push({
          path: docPath,
          ...fasciculoDoctrinaSeo(f),
          lang: f.lang || 'es',
          type: 'article',
          published: f.published,
          lastmod,
          breadcrumbs: [...rootCrumbs, { label: f.doctrinaTitle, to: `${docPath}/` }],
          ...(docAlternates ? { alternates: docAlternates } : {}),
          indexable: true
        });
      }
    }
  }

  // Índice de libros y una ruta por ficha que exista (no se publican fichas vacías).
  routes.push({ path: '/biblia/libros', ...librosIndexSeo(brand), type: 'website', indexable: true });
  for (const l of librosFichas()) {
    routes.push({
      path: `/biblia/libros/${l.id}`,
      ...libroSeo(l, brand),
      type: 'article',
      ogImage: OG_IMAGE,
      published: l.published || l.updated,
      lastmod: l.updated,
      breadcrumbs: [
        { label: 'Inicio', to: '/' },
        { label: 'Libros', to: '/biblia/libros/' },
        { label: l.title, to: `/biblia/libros/${l.id}/` }
      ],
      indexable: true
    });
  }

  const personajesCat = site.personajesCategoryId || '03-personajes';
  for (const p of fichas) {
    routes.push({
      path: `/estudio/personajes/${p.slug}`,
      title: `${p.nombre} — ${brand}`,
      description: p.resumen || seo.description || '',
      type: 'article',
      ogImage: OG_IMAGE,
      published: p.published || p.updated,
      lastmod: p.updated,
      breadcrumbs: [
        { label: 'Inicio', to: '/' },
        { label: 'Estudio', to: '/estudio/' },
        { label: 'Personajes', to: `/estudio/?cat=${personajesCat}` },
        { label: p.nombre, to: `/estudio/personajes/${p.slug}/` }
      ],
      indexable: true
    });
  }

  for (const tomo of teologiaIndex().tomos || []) {
    for (const cap of tomo.chapters || []) {
      const capPath = `/teologia/${tomo.id}/${cap.urlSlug}`;
      routes.push({
        path: capPath,
        ...teologiaCapituloSeo(tomo, cap, brand),
        type: 'article',
        published: cap.published || TEOLOGIA_DEFAULT_DATES.published,
        lastmod: cap.updated || TEOLOGIA_DEFAULT_DATES.updated,
        breadcrumbs: [
          { label: 'Inicio', to: '/' },
          { label: 'Teología Sistemática', to: '/teologia/' },
          { label: tomo.shortLabel || `Tomo ${tomo.num}`, to: `/teologia/?tomo=${tomo.id}` },
          { label: cap.title, to: `${capPath}/` }
        ],
        prerenderFile: cap.file,
        prerenderTitle: cap.title,
        indexable: true
      });
    }
  }

  for (const concilio of conciliosMonografiasIndex().monographs || []) {
    const basePath = `/concilios/${concilio.id}`;
    const listItems = (concilio.chapters || [])
      .map(
        cap =>
          `<li><a href="${basePath}/${escapeHtml(cap.urlSlug)}/">${escapeHtml(cap.label)} — ${escapeHtml(cap.shortTitle || cap.title)}</a></li>`
      )
      .join('');
    routes.push({
      path: basePath,
      ...concilioMonografiaSeo(concilio, brand),
      type: 'article',
      published: concilio.published || CONCILIOS_DEFAULT_DATES.published,
      lastmod: concilio.updated || CONCILIOS_DEFAULT_DATES.updated,
      breadcrumbs: [
        { label: 'Inicio', to: '/' },
        { label: 'Concilios', to: '/concilios/' },
        { label: concilio.nombre, to: `${basePath}/` }
      ],
      prerenderHtml: `<main id="main" class="conc-reader"><article class="container conc-folio"><header class="conc-folio__head"><h1>${escapeHtml(concilio.nombre)}</h1><p>${escapeHtml(concilio.summary || '')}</p></header><nav aria-label="Capítulos de la monografía"><ul>${listItems}</ul></nav></article></main>`,
      indexable: true
    });

    for (const cap of concilio.chapters || []) {
      const capPath = `${basePath}/${cap.urlSlug}`;
      routes.push({
        path: capPath,
        ...concilioCapituloSeo(concilio, cap, brand),
        type: 'article',
        published: cap.published || CONCILIOS_DEFAULT_DATES.published,
        lastmod: cap.updated || CONCILIOS_DEFAULT_DATES.updated,
        breadcrumbs: [
          { label: 'Inicio', to: '/' },
          { label: 'Concilios', to: '/concilios/' },
          { label: concilio.nombre, to: `${basePath}/` },
          { label: cap.shortTitle || cap.title, to: `${capPath}/` }
        ],
        prerenderFile: cap.file,
        prerenderTitle: cap.title,
        indexable: true
      });
    }
  }

  const studyMap = new Map(studies.map(s => [s.slug, s]));
  for (const sr of readJson('series.json', [])) {
    if (!sr?.slug) continue;
    const items = (sr.estudios || []).map(slug => studyMap.get(slug)).filter(Boolean);
    routes.push({
      path: `/series/${sr.slug}`,
      ...seriesSeo(sr, brand),
      type: 'article',
      published: sr.published,
      lastmod: sr.updated || sr.published,
      breadcrumbs: [
        { label: 'Inicio', to: '/' },
        { label: 'Temas', to: '/temas/' },
        { label: sr.title, to: `/series/${sr.slug}/` }
      ],
      seriesItems: items,
      indexable: true
    });
  }

  return routes.map(r => ({
    ...r,
    ogImage: r.ogImage && r.ogImage !== OG_IMAGE ? r.ogImage : ogImageForRoute(r.path)
  }));
}

/** Rutas que deben responder 200 con HTML propio en producción. */
export function prerenderedPaths() {
  return siteRoutes().map(r => r.path);
}
