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
  fasciculoDoctrinaCapSeo,
  fasciculoDoctrinaSeo,
  fasciculoTratadoCapSeo,
  fasciculoTratadoSeo,
  shincheonjiGuideEnSeo
} from '../src/lib/apologeticaSeo.js';
import { APOLOGETICA_EXAMS } from '../src/data/apologetica.js';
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
import {
  TEOLOGIA_DEFAULT_DATES,
  TEOLOGIA_EN_DEFAULT_DATES,
  teologiaCapituloSeo,
  teologiaCapituloSeoEn,
  teologiaSeo,
  teologiaSeoEn
} from '../src/lib/teologiaSeo.js';
import {
  TRATADOS_DEFAULT_DATES,
  tratadoCapituloSeo,
  tratadoMonografiaSeo
} from '../src/lib/tratadosSeo.js';
import { TURRETTINI_DATES, turrettiniHubSeo, turrettiniWorkSeo } from '../src/lib/turrettiniSeo.js';
import { WEB_BIBLE_DATES, webBibleSeo } from '../src/lib/webBibleSeo.js';
import {
  renderFasciculoBloquePrerender,
  renderFasciculoDoctrinaMonografiaIndexPrerender,
  renderFasciculoDoctrinaPrerender,
  renderFasciculoHubPrerender,
  renderHomePrerender,
  renderIndexPrerender,
  renderLibroPrerender,
  renderPersonajePrerender,
  renderStudyPrerender
} from './prerender-html-lib.mjs';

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

/** Catálogo de Teología Sistemática en inglés (`public/textos/teologia-en/index.json`). */
export function teologiaEnIndex() {
  try {
    return JSON.parse(fs.readFileSync(path.join(PUBLIC, 'textos', 'teologia-en', 'index.json'), 'utf8'));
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

/** Catálogo de Tratados Exegéticos (`public/textos/tratados/index.json`). */
export function tratadosIndex() {
  try {
    return JSON.parse(fs.readFileSync(path.join(PUBLIC, 'textos', 'tratados', 'index.json'), 'utf8'));
  } catch {
    return { treatises: [] };
  }
}

/** Catálogo de la Biblioteca Francisco Turrettini (`public/textos/biblioteca/turrettini/index.json`). */
export function turrettiniIndex() {
  try {
    return JSON.parse(
      fs.readFileSync(path.join(PUBLIC, 'textos', 'biblioteca', 'turrettini', 'index.json'), 'utf8')
    );
  } catch {
    return { series: [], works: [] };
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
  const teoIdx = teologiaIndex();
  const teoEnIdx = teologiaEnIndex();
  const teoEnMap = new Map();
  for (const vol of teoEnIdx.tomos || []) {
    for (const cap of vol.chapters || []) {
      if (vol.esId && cap.esUrlSlug) {
        teoEnMap.set(`${vol.esId}/${cap.esUrlSlug}`, `/en/theology/${vol.id}/${cap.urlSlug}`);
      }
    }
  }
  const conciliosMon = conciliosMonografiasIndex();
  const tratadosIdx = tratadosIndex();
  const turIdx = turrettiniIndex();
  const autor = autorData();
  const libros = librosFichas();

  const homePrerenderFn = () =>
    renderHomePrerender({
      site,
      destacado,
      teoIdx,
      apologetica: APOLOGETICA_EXAMS,
      tratados: tratadosIdx.treatises || [],
      concilios: concilios
    });

  /** @type {ReturnType<typeof siteRoutes>} */
  const routes = [
    {
      path: '/',
      title: seo.title || brand,
      description: seo.description || '',
      type: 'website',
      lastmod: latestStudyDate,
      prerenderFn: homePrerenderFn,
      indexable: true
    },
    {
      path: '/estudio',
      title: `${brand} — Estudio`,
      description: `${studies.length} fichas en ${categories.length} categorías: ${etiquetas}.`,
      type: 'website',
      lastmod: latestStudyDate,
      prerenderFn: () =>
        renderIndexPrerender({
          heading: 'Estudio bíblico — Todas las fichas por categoría',
          description: `${studies.length} fichas en ${categories.length} categorías: ${etiquetas}.`,
          sections: categories.map(cat => ({
            title: `${cat.label} — ${cat.short || ''}`,
            links: studies
              .filter(s => s.category === cat.id)
              .map(s => ({ to: `/estudio/${s.slug}/`, label: s.h1Busqueda || s.title }))
          }))
        }),
      indexable: true
    },
    {
      path: '/teologia',
      ...teologiaSeo(brand),
      type: 'website',
      lastmod: TEOLOGIA_DEFAULT_DATES.updated,
      ogImage: OG_IMAGE,
      ...(teoEnIdx.tomos?.length
        ? {
            alternates: [
              { hreflang: 'es', path: '/teologia' },
              { hreflang: 'en', path: '/en/theology' },
              { hreflang: 'x-default', path: '/teologia' }
            ]
          }
        : {}),
      breadcrumbs: [
        { label: 'Inicio', to: '/' },
        { label: 'Teología Sistemática', to: '/teologia/' }
      ],
      prerenderFn: () =>
        renderIndexPrerender({
          heading: 'Teología Sistemática del Preterismo Parcial',
          description: teologiaSeo(brand).description,
          sections: (teoIdx.tomos || []).map(tomo => ({
            title: `${tomo.shortLabel || tomo.title} (${tomo.chapterCount} capítulos)`,
            links: (tomo.chapters || []).map(c => ({
              to: `/teologia/${tomo.id}/${c.urlSlug}/`,
              label: c.title
            }))
          }))
        }),
      indexable: true
    },
    ...(teoEnIdx.tomos?.length
      ? [
          {
            path: '/en/theology',
            ...teologiaSeoEn(brand),
            lang: 'en',
            type: 'website',
            lastmod: TEOLOGIA_EN_DEFAULT_DATES.updated,
            ogImage: OG_IMAGE,
            alternates: [
              { hreflang: 'es', path: '/teologia' },
              { hreflang: 'en', path: '/en/theology' },
              { hreflang: 'x-default', path: '/teologia' }
            ],
            breadcrumbs: [
              { label: 'Home', to: '/en/apologetics/shincheonji/' },
              { label: 'Systematic Theology', to: '/en/theology/' }
            ],
            prerenderFn: () =>
              renderIndexPrerender({
                heading: 'Systematic Theology of Partial Preterism',
                description: teologiaSeoEn(brand).description,
                sections: (teoEnIdx.tomos || []).map(vol => ({
                  title: `${vol.shortLabel || vol.title} (${vol.chapterCount} chapters)`,
                  links: (vol.chapters || []).map(c => ({
                    to: `/en/theology/${vol.id}/${c.urlSlug}/`,
                    label: c.title
                  }))
                }))
              }),
            indexable: true
          }
        ]
      : []),
    {
      path: '/biblia',
      title: `Biblia Patrística — ${brand}`,
      description:
        'Biblia Patrística completa en español: cartas, homilías y tratados de los Padres de la Iglesia desde el siglo I al VIII con citas bíblicas verificadas.',
      type: 'website',
      lastmod: '2026-11-15',
      prerenderFn: () =>
        renderIndexPrerender({
          heading: 'Biblia Patrística — Padres de la Iglesia (siglos I–VIII)',
          description:
            'Biblia Patrística completa en español: cartas, homilías y tratados de los Padres de la Iglesia desde el siglo I al VIII con citas bíblicas verificadas.',
          sections: [
            {
              title: 'Lectores bíblicos y exegéticos en Crux',
              links: [
                { to: '/biblia/ntv/', label: 'Biblia NTV completa (66 libros)' },
                { to: '/biblia/hebreo/', label: 'Biblia Hebrea (WLC / OSHB)' },
                { to: '/exegesis/', label: 'Lectura paralela: Codex Sinaiticus y NTV' },
                { to: '/biblia/libros/', label: 'Fichas introductorias de los 73 libros bíblicos' }
              ]
            }
          ]
        }),
      indexable: true
    },
    {
      path: '/biblia/ntv',
      title: 'Biblia NTV',
      description:
        'La Nueva Traducción Viviente completa, versículo a versículo: 39 libros del Antiguo Testamento y 27 del Nuevo, en rejilla o en pliego de dos páginas, con sus notas del traductor y un buscador por palabras.',
      type: 'website',
      lastmod: '2026-11-29',
      alternates: [
        { hreflang: 'es', path: '/biblia/ntv' },
        { hreflang: 'en', path: '/en/bible' },
        { hreflang: 'x-default', path: '/biblia/ntv' }
      ],
      prerenderFn: () =>
        renderIndexPrerender({
          heading: 'Biblia NTV completa — Antiguo y Nuevo Testamento',
          description:
            'La Nueva Traducción Viviente completa, versículo a versículo: 39 libros del Antiguo Testamento y 27 del Nuevo.',
          sections: [
            {
              title: 'Fichas históricas de cada libro',
              links: libros.map(l => ({ to: `/biblia/libros/${l.id}/`, label: `${l.title} (${l.abbr})` }))
            }
          ]
        }),
      indexable: true
    },
    {
      path: '/biblia/hebreo',
      ...hebreoSeo(brand),
      type: 'website',
      lastmod: '2026-11-20',
      ogImage: OG_IMAGE,
      prerenderFn: () =>
        renderIndexPrerender({
          heading: 'Biblia Hebrea y Aramea — WLC / OSHB',
          description: hebreoSeo(brand).description,
          sections: [
            {
              title: 'Explorar el texto bíblico en Crux',
              links: [
                { to: '/biblia/ntv/', label: 'Biblia NTV en español' },
                { to: '/exegesis/', label: 'Lectura paralela: Codex Sinaiticus y NTV' },
                { to: '/biblia/libros/', label: 'Los 73 libros de la Biblia y fuentes' }
              ]
            }
          ]
        }),
      indexable: true
    },
    {
      path: '/exegesis',
      title: 'Lectura Paralela: Sinaiticus y NTV',
      description:
        'Lectura paralela de la Biblia, versículo a versículo: la transcripción del Codex Sinaiticus con su aparato crítico frente a la Nueva Traducción Viviente.',
      type: 'website',
      lastmod: '2026-12-05',
      prerenderFn: () =>
        renderIndexPrerender({
          heading: 'Lectura Paralela: Codex Sinaiticus y NTV',
          description:
            'Lectura paralela de la Biblia, versículo a versículo: la transcripción del Codex Sinaiticus con su aparato crítico frente a la Nueva Traducción Viviente.',
          sections: [
            {
              title: 'Guía y herramientas asociadas',
              links: [
                { to: '/exegesis/guia/', label: 'Guía de lectura para griego y hebreo' },
                { to: '/apologetica/shincheonji/', label: '100 preguntas a Shincheonji con el Codex Sinaiticus' },
                { to: '/biblia/libros/', label: 'Fichas históricas y textuales de los 73 libros' }
              ]
            }
          ]
        }),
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
      prerenderFn: () =>
        renderIndexPrerender({
          heading: 'Guía de lectura del griego del Codex Sinaiticus y del hebreo',
          description: guiaLecturaSeo(brand).description,
          sections: [
            {
              title: 'Accesos directos',
              links: [
                { to: '/exegesis/', label: 'Abrir Lectura Paralela: Sinaiticus y NTV' },
                { to: '/biblia/hebreo/', label: 'Abrir Biblia Hebrea WLC / OSHB' }
              ]
            }
          ]
        }),
      indexable: true
    },
    {
      path: '/biblioteca/turrettini',
      ...turrettiniHubSeo(brand),
      type: 'website',
      ogImage: OG_IMAGE,
      lastmod: turIdx.updated || TURRETTINI_DATES.updated,
      breadcrumbs: [
        { label: 'Inicio', to: '/' },
        { label: 'Biblioteca', to: '/#biblia-title' },
        { label: 'Francisco Turrettini', to: '/biblioteca/turrettini/' }
      ],
      prerenderFn: () =>
        renderIndexPrerender({
          heading: 'Biblioteca Francisco Turrettini — Obras Selectas y Teología Elénctica',
          description: turrettiniHubSeo(brand).description,
          sections: (turIdx.series || []).map(ser => ({
            title: ser.label,
            links: (turIdx.works || [])
              .filter(w => w.series === ser.id)
              .map(w => ({
                to: `/biblioteca/turrettini/${w.slug}/`,
                label: w.subtitle ? `${w.title}: ${w.subtitle}` : w.title,
                desc: w.seoDescription
              }))
          }))
        }),
      indexable: true
    },
    {
      path: '/en/bible',
      ...webBibleSeo(brand),
      lang: 'en',
      type: 'website',
      ogImage: OG_IMAGE,
      lastmod: WEB_BIBLE_DATES.updated,
      alternates: [
        { hreflang: 'es', path: '/biblia/ntv' },
        { hreflang: 'en', path: '/en/bible' },
        { hreflang: 'x-default', path: '/biblia/ntv' }
      ],
      breadcrumbs: [
        { label: 'Home', to: '/en/apologetics/shincheonji/' },
        { label: 'World English Bible', to: '/en/bible/' }
      ],
      prerenderFn: () =>
        renderIndexPrerender({
          heading: 'World English Bible (WEB) — Full 66 Books',
          description: webBibleSeo(brand).description,
          lang: 'en',
          sections: [
            {
              title: 'Related English resources on Crux',
              links: [
                { to: '/en/apologetics/shincheonji/', label: '100 Questions for Shincheonji Answered Only with the Bible' },
                { to: '/en/apologetics/shincheonji/doctrine/', label: 'What Does Shincheonji Believe? (63 Lee Man-hee quotes)' }
              ]
            }
          ]
        }),
      indexable: true
    },
    {
      path: '/concilios',
      title: `${brand} — Concilios y herejías`,
      description: `${nConcilios} concilios ecuménicos y ${nHerejias} herejías de la historia de la Iglesia (siglos I–VIII): fechas, decisiones, doctrinas condenadas y monografías en español.`,
      type: 'website',
      lastmod: '2026-11-01',
      prerenderFn: () =>
        renderIndexPrerender({
          heading: 'Concilios ecuménicos y herejías de la historia de la Iglesia',
          description: `${nConcilios} concilios ecuménicos y ${nHerejias} herejías de la historia de la Iglesia (siglos I–VIII): fechas, decisiones, doctrinas condenadas y monografías en español.`,
          sections: [
            {
              title: 'Monografías disponibles',
              links: (conciliosMon.monographs || []).map(m => ({
                to: `/concilios/${m.id}/`,
                label: m.nombre,
                desc: m.summary
              }))
            },
            {
              title: 'Cronología histórica',
              links: concilios.map(c => ({
                to: '/concilios/',
                label: `${c.nombre} (${c.anio_label || c.anio || ''})`,
                desc: c.resumen
              }))
            }
          ]
        }),
      indexable: true
    },
    {
      path: '/temas',
      title: `${brand} — Temas`,
      description: 'Todas las categorías y las etiquetas del estudio bíblico, para entrar por donde prefieras.',
      type: 'website',
      lastmod: latestStudyDate,
      prerenderFn: () =>
        renderIndexPrerender({
          heading: 'Temas y categorías del estudio bíblico',
          description: 'Todas las categorías y las etiquetas del estudio bíblico, para entrar por donde prefieras.',
          sections: [
            {
              title: 'Categorías principales',
              links: categories.map(c => ({ to: `/estudio/?cat=${c.id}`, label: `${c.label} (${c.count})`, desc: c.short }))
            }
          ]
        }),
      indexable: true
    },
    {
      path: '/autor',
      ...autorSeo(autor, brand),
      type: 'website',
      lastmod: '2026-12-05',
      ogImage: OG_IMAGE,
      breadcrumbs: [
        { label: 'Inicio', to: '/' },
        { label: 'Autor', to: '/autor/' }
      ],
      prerenderFn: () =>
        renderIndexPrerender({
          heading: `${autor.nombre || 'Bryan Colmenares'} — ${autor.rol || 'Autor y editor de Crux'}`,
          description: autorSeo(autor, brand).description,
          paragraphs: [...(autor.biografia || []), autor.formacion || '', autor.motivo || ''].filter(Boolean),
          sections: [
            {
              title: 'Obras principales en Crux',
              links: [
                { to: '/teologia/', label: 'Teología Sistemática del Preterismo Parcial' },
                { to: '/tratados/ley-de-cristo/', label: 'Tratado Exegético: La Ley de Cristo' },
                { to: '/concilios/jerusalen/', label: 'Monografía del Concilio de Jerusalén' },
                { to: '/apologetica/shincheonji/', label: '100 preguntas a Shincheonji respondidas solo con la Biblia' }
              ]
            }
          ]
        }),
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
      prerenderFn: () =>
        renderIndexPrerender({
          heading: 'Contacto — Crux Estudios',
          description: contactoSeo(brand).description,
          sections: [
            {
              title: 'Sobre el proyecto',
              links: [
                { to: '/autor/', label: 'Sobre Bryan Colmenares y el método histórico-gramatical' },
                { to: '/estudio/', label: 'Explorar fichas de estudio bíblico' }
              ]
            }
          ]
        }),
      indexable: true
    },
    {
      path: '/videos',
      title: `${brand} — Videos`,
      description:
        'Vídeos de estudio bíblico, apologética y análisis del Codex Sinaiticus en español, organizados por temas y libros para acompañar cada ficha de Crux.',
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
      ...(s.slug === '06-apologetica--shincheonji'
        ? {
            alternates: [
              { hreflang: 'es', path: `/estudio/${s.slug}` },
              { hreflang: 'en', path: '/en/apologetics/shincheonji/guide' },
              { hreflang: 'x-default', path: `/estudio/${s.slug}` }
            ]
          }
        : {}),
      prerenderFn: () => renderStudyPrerender(s, CONTENT),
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
      prerenderFn: () => renderFasciculoHubPrerender(f, fData, hubSeo),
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
        const bloqueSeo = fasciculoBloqueSeo(f, b);
        routes.push({
          path: bPath,
          ...bloqueSeo,
          lang: f.lang || 'es',
          type: 'article',
          published: f.published,
          lastmod,
          breadcrumbs: [...rootCrumbs, { label: `${b.id}. ${b.titulo}`, to: `${bPath}/` }],
          ...(blockAlternates ? { alternates: blockAlternates } : {}),
          faqItems: b.preguntas || [],
          prerenderFn: () => renderFasciculoBloquePrerender(f, fData, b, bloqueSeo),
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
        const docSeo = fasciculoDoctrinaSeo(f);
        routes.push({
          path: docPath,
          ...docSeo,
          lang: f.lang || 'es',
          type: 'article',
          published: f.published,
          lastmod,
          breadcrumbs: [...rootCrumbs, { label: f.doctrinaTitle, to: `${docPath}/` }],
          ...(docAlternates ? { alternates: docAlternates } : {}),
          prerenderFn: () => {
            const docData = readJson(`apologetica/${f.doctrinaFile}`, { partes: [] });
            return renderFasciculoDoctrinaPrerender(f, docData, docSeo);
          },
          indexable: true
        });
      }

      if (f.doctrinaMonografiaDir) {
        const monIdxPath = path.join(PUBLIC, f.doctrinaMonografiaDir, 'index.json');
        if (fs.existsSync(monIdxPath)) {
          const monJson = JSON.parse(fs.readFileSync(monIdxPath, 'utf8'));
          const monograph = monJson?.monograph || null;
          if (monograph) {
            const docPath = `${f.path}/${f.doctrineSegment}`;
            const docSeo = fasciculoDoctrinaSeo(f);
            routes.push({
              path: docPath,
              ...docSeo,
              lang: f.lang || 'es',
              type: 'article',
              published: monograph.published || f.published,
              lastmod: monograph.updated || lastmod,
              breadcrumbs: [...rootCrumbs, { label: f.doctrinaTitle, to: `${docPath}/` }],
              prerenderFn: () => renderFasciculoDoctrinaMonografiaIndexPrerender(f, monograph, docSeo),
              indexable: true
            });

            for (const cap of monograph.chapters || []) {
              const capPath = `${docPath}/${cap.urlSlug}`;
              const capSeo = fasciculoDoctrinaCapSeo(f, cap, brand);
              routes.push({
                path: capPath,
                title: capSeo.title,
                description: capSeo.description,
                lang: f.lang || 'es',
                type: 'article',
                published: cap.published || monograph.published || f.published,
                lastmod: cap.updated || monograph.updated || lastmod,
                breadcrumbs: [
                  ...rootCrumbs,
                  { label: f.doctrinaTitle, to: `${docPath}/` },
                  { label: cap.shortTitle || cap.title, to: `${capPath}/` }
                ],
                prerenderFile: cap.file,
                prerenderTitle: cap.title,
                indexable: true
              });
            }
          }
        }
      }

      if (f.tratadoMonografiaDir) {
        const tratIdxPath = path.join(PUBLIC, f.tratadoMonografiaDir, 'index.json');
        if (fs.existsSync(tratIdxPath)) {
          const tratJson = JSON.parse(fs.readFileSync(tratIdxPath, 'utf8'));
          const monograph = tratJson?.monograph || null;
          if (monograph) {
            const tratSeg = f.tratadoSegment || 'tratado';
            const tratPath = `${f.path}/${tratSeg}`;
            const tratSeo = fasciculoTratadoSeo(f);
            const tratLabel = isEn ? 'Apologetic Treatise' : 'Tratado apologético';
            const altTratIdxPath = alt?.tratadoMonografiaDir
              ? path.join(PUBLIC, alt.tratadoMonografiaDir, 'index.json')
              : '';
            const altTratJson =
              altTratIdxPath && fs.existsSync(altTratIdxPath)
                ? JSON.parse(fs.readFileSync(altTratIdxPath, 'utf8'))
                : null;
            const altChapters = altTratJson?.monograph?.chapters || [];
            const tratAlternates = alt?.tratadoMonografiaDir
              ? pairAlternates(f, fasc => `/${fasc.tratadoSegment || 'tratado'}`)
              : undefined;
            routes.push({
              path: tratPath,
              ...tratSeo,
              lang: f.lang || 'es',
              type: 'article',
              published: monograph.published || f.published,
              lastmod: monograph.updated || lastmod,
              breadcrumbs: [...rootCrumbs, { label: tratLabel, to: `${tratPath}/` }],
              ...(tratAlternates ? { alternates: tratAlternates } : {}),
              prerenderFn: () => renderFasciculoDoctrinaMonografiaIndexPrerender(f, monograph, tratSeo, tratSeg),
              indexable: true
            });

            for (const cap of monograph.chapters || []) {
              const capPath = `${tratPath}/${cap.urlSlug}`;
              const capSeo = fasciculoTratadoCapSeo(f, cap, brand);
              const matchAltCap = altChapters.length
                ? isEn
                  ? altChapters.find(ac => ac.urlSlug === cap.esSlug)
                  : altChapters.find(ac => ac.esSlug === cap.urlSlug)
                : null;
              const capAlternates = matchAltCap
                ? (() => {
                    const esFasc = isEn ? alt : f;
                    const enFasc = isEn ? f : alt;
                    const esCapPath = `${esFasc.path}/${esFasc.tratadoSegment || 'tratado'}/${
                      isEn ? matchAltCap.urlSlug : cap.urlSlug
                    }`;
                    const enCapPath = `${enFasc.path}/${enFasc.tratadoSegment || 'tratado'}/${
                      isEn ? cap.urlSlug : matchAltCap.urlSlug
                    }`;
                    return [
                      { hreflang: 'es', path: esCapPath },
                      { hreflang: 'en', path: enCapPath },
                      { hreflang: 'x-default', path: esCapPath }
                    ];
                  })()
                : undefined;
              routes.push({
                path: capPath,
                title: capSeo.title,
                description: capSeo.description,
                lang: f.lang || 'es',
                type: 'article',
                published: cap.published || monograph.published || f.published,
                lastmod: cap.updated || monograph.updated || lastmod,
                breadcrumbs: [
                  ...rootCrumbs,
                  { label: tratLabel, to: `${tratPath}/` },
                  { label: cap.shortTitle || cap.title, to: `${capPath}/` }
                ],
                ...(capAlternates ? { alternates: capAlternates } : {}),
                prerenderFile: cap.file,
                prerenderTitle: cap.title,
                indexable: true
              });
            }
          }
        }
      }

      if (f.guideSegment) {
        const guideSeo = shincheonjiGuideEnSeo();
        const guidePath = `${f.path}/${f.guideSegment}`;
        routes.push({
          path: guidePath,
          title: guideSeo.title,
          description: guideSeo.description,
          lang: f.lang || 'en',
          type: 'article',
          published: '2026-12-14',
          lastmod: '2026-12-14',
          alternates: [
            { hreflang: 'es', path: '/estudio/06-apologetica--shincheonji' },
            { hreflang: 'en', path: guidePath },
            { hreflang: 'x-default', path: '/estudio/06-apologetica--shincheonji' }
          ],
          breadcrumbs: [...rootCrumbs, { label: 'Plain-Language Guide', to: `${guidePath}/` }],
          prerenderFile: '/textos/apologetica/shincheonji-en/guide.md',
          prerenderTitle: 'What Is Shincheonji, How It Recruits, and How to Answer With an Open Bible',
          indexable: true
        });
      }
    }
  }

  // Índice de libros y una ruta por ficha que exista (no se publican fichas vacías).
  routes.push({
    path: '/biblia/libros',
    ...librosIndexSeo(brand),
    type: 'website',
    prerenderFn: () =>
      renderIndexPrerender({
        heading: 'Los 73 libros de la Biblia — Contexto, historia y fuentes',
        description: librosIndexSeo(brand).description,
        sections: [
          {
            title: 'Fichas de libros publicadas',
            links: libros.map(l => ({ to: `/biblia/libros/${l.id}/`, label: `${l.title} (${l.abbr})`, desc: l.summary }))
          }
        ]
      }),
    indexable: true
  });
  for (const l of libros) {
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
      prerenderFn: () => renderLibroPrerender(l),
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
      prerenderFn: () => renderPersonajePrerender(p),
      indexable: true
    });
  }

  for (const tomo of teoIdx.tomos || []) {
    for (const cap of tomo.chapters || []) {
      const capPath = `/teologia/${tomo.id}/${cap.urlSlug}`;
      const enCounterpart = teoEnMap.get(`${tomo.id}/${cap.urlSlug}`);
      routes.push({
        path: capPath,
        ...teologiaCapituloSeo(tomo, cap, brand),
        type: 'article',
        published: cap.published || TEOLOGIA_DEFAULT_DATES.published,
        lastmod: cap.updated || TEOLOGIA_DEFAULT_DATES.updated,
        ...(enCounterpart
          ? {
              alternates: [
                { hreflang: 'es', path: capPath },
                { hreflang: 'en', path: enCounterpart },
                { hreflang: 'x-default', path: capPath }
              ]
            }
          : {}),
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

  for (const vol of teoEnIdx.tomos || []) {
    for (const cap of vol.chapters || []) {
      const capPath = `/en/theology/${vol.id}/${cap.urlSlug}`;
      const esPath = vol.esId && cap.esUrlSlug ? `/teologia/${vol.esId}/${cap.esUrlSlug}` : '';
      routes.push({
        path: capPath,
        ...teologiaCapituloSeoEn(vol, cap, brand),
        lang: 'en',
        type: 'article',
        published: cap.published || TEOLOGIA_EN_DEFAULT_DATES.published,
        lastmod: cap.updated || TEOLOGIA_EN_DEFAULT_DATES.updated,
        ...(esPath
          ? {
              alternates: [
                { hreflang: 'es', path: esPath },
                { hreflang: 'en', path: capPath },
                { hreflang: 'x-default', path: esPath }
              ]
            }
          : {}),
        breadcrumbs: [
          { label: 'Home', to: '/en/apologetics/shincheonji/' },
          { label: 'Systematic Theology', to: '/en/theology/' },
          { label: vol.shortLabel || `Volume ${vol.num}`, to: `/en/theology/?tomo=${vol.id}` },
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

  for (const tratado of tratadosIndex().treatises || []) {
    const basePath = `/tratados/${tratado.id}`;
    const listItems = (tratado.chapters || [])
      .map(
        cap =>
          `<li><a href="${basePath}/${escapeHtml(cap.urlSlug)}/">${escapeHtml(cap.code)} — ${escapeHtml(cap.shortTitle || cap.title)}</a></li>`
      )
      .join('');
    routes.push({
      path: basePath,
      ...tratadoMonografiaSeo(tratado, brand),
      type: 'article',
      published: tratado.published || TRATADOS_DEFAULT_DATES.published,
      lastmod: tratado.updated || TRATADOS_DEFAULT_DATES.updated,
      breadcrumbs: [
        { label: 'Inicio', to: '/' },
        { label: 'Estudio', to: '/estudio/' },
        { label: tratado.nombre, to: `${basePath}/` }
      ],
      prerenderHtml: `<main id="main" class="tr-reader"><article class="container tr-folio"><header class="tr-folio__head"><h1>${escapeHtml(tratado.nombre)}</h1><p>${escapeHtml(tratado.summary || '')}</p></header><nav aria-label="Capítulos del tratado"><ul>${listItems}</ul></nav></article></main>`,
      indexable: true
    });

    for (const cap of tratado.chapters || []) {
      const capPath = `${basePath}/${cap.urlSlug}`;
      routes.push({
        path: capPath,
        ...tratadoCapituloSeo(tratado, cap, brand),
        type: 'article',
        published: cap.published || TRATADOS_DEFAULT_DATES.published,
        lastmod: cap.updated || TRATADOS_DEFAULT_DATES.updated,
        breadcrumbs: [
          { label: 'Inicio', to: '/' },
          { label: 'Estudio', to: '/estudio/' },
          { label: tratado.nombre, to: `${basePath}/` },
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
      prerenderFn: () =>
        renderIndexPrerender({
          heading: sr.title,
          description: sr.intro || sr.description || '',
          sections: [
            {
              title: 'Estudios de la serie',
              links: items.map(s => ({
                to: `/estudio/${s.slug}/`,
                label: s.h1Busqueda || s.title,
                desc: s.description
              }))
            }
          ]
        }),
      indexable: true
    });
  }

  for (const w of turIdx.works || []) {
    const workPath = `/biblioteca/turrettini/${w.slug}`;
    routes.push({
      path: workPath,
      ...turrettiniWorkSeo(w, brand),
      type: 'article',
      ogImage: OG_IMAGE,
      published: w.dates?.published || TURRETTINI_DATES.published,
      lastmod: w.dates?.updated || TURRETTINI_DATES.updated,
      breadcrumbs: [
        { label: 'Inicio', to: '/' },
        { label: 'Biblioteca', to: '/#biblia-title' },
        { label: 'Francisco Turrettini', to: '/biblioteca/turrettini/' },
        { label: w.shortTitle || w.title, to: `${workPath}/` }
      ],
      prerenderFile: w.file,
      prerenderTitle: w.subtitle ? `${w.title}: ${w.subtitle}` : w.title,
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
