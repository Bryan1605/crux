/**
 * Índice de contenidos: lee content/estudios/*.md y genera content/estudios.json.
 * Lo usan el script de migración y el plugin de Vite (admin).
 * Las categorías se leen de content/categorias.json (editable en /admin).
 */
import fs from 'node:fs';
import path from 'node:path';

import { ALL_BOOKS } from '../src/data/exegesis.js';
import { APOLOGETICA_FASCICULOS } from '../src/lib/apologeticaSeo.js';
import { parseFrontmatter } from '../src/lib/frontmatter.js';
import { fold } from '../src/lib/fold.js';

/* --- cifras de cada ficha (card común) ----------------------------------- */

// Nombres y abreviaturas de libro sin el ordinal («1 Juan» → «Juan»), más las
// abreviaturas que usan las fichas y no están en la tabla canónica.
const BOOK_NAMES = new Set(['Salmo', 'Ro', 'He', 'Lc', 'Mt', 'Mc', 'Jn', 'Ef', 'Gá', 'Fil', 'Col', 'Ts', 'Ti', 'Tit',
  'Stg', 'Sant', 'Ap', 'Hch', 'Co', 'Cor', 'Pe', 'Is', 'Jer', 'Ez', 'Dn', 'Sal', 'Pr', 'Prov', 'Ecl', 'Gén', 'Éx', 'Ex',
  'Jue', 'Rt', 'Sam', 'Re', 'Cr', 'Esd', 'Neh', 'Os', 'Jl', 'Am', 'Abd', 'Jon', 'Mi', 'Nah', 'Hab', 'Sof', 'Hag', 'Zac',
  'Mal', 'Flm', 'Jud']);
for (const b of ALL_BOOKS) {
  BOOK_NAMES.add(b.name.replace(/^[1-4]\s+/, ''));
  BOOK_NAMES.add(b.abbr.replace(/^[1-4]\s*/, ''));
}
const CITA = new RegExp(
  `(?<!\\p{L})(?:[1-4]\\s?)?(?:${[...BOOK_NAMES]
    .sort((a, b) => b.length - a.length)
    .map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|')})\\.?\\s+\\d+:\\d+`,
  'gu'
);

/** Lectura (min, a 200 palabras/min), citas bíblicas `Libro c:v`, secciones `## ` y Nº del slug. */
export function studyStats(slug, body) {
  const words = body.trim() ? body.trim().split(/\s+/).length : 0;
  const nums = [...slug.matchAll(/--(\d+)-/g)];
  return {
    minutes: Math.max(1, Math.round(words / 200)),
    citations: (body.match(CITA) || []).length,
    sections: (body.match(/^## /gm) || []).length,
    number: nums.length ? nums[nums.length - 1][1] : ''
  };
}

function loadCategorias(contentDir) {
  const file = path.join(contentDir, 'categorias.json');
  if (fs.existsSync(file)) {
    try {
      const raw = fs.readFileSync(file, 'utf8');
      const data = JSON.parse(raw);
      if (Array.isArray(data)) return data.sort((a, b) => a.orden - b.orden);
    } catch {
      // fallback silencioso
    }
  }
  // fallback hardcoded (compatibilidad)
  return [
    { id: '01-fundamentos', label: 'Fundamentos', short: 'Doctrina fundamental desde la NTV', orden: 1 },
    { id: '02-libros-biblicos', label: 'Libros bíblicos', short: 'Un estudio por cada libro', orden: 2 },
    { id: '03-personajes', label: 'Personajes', short: 'Vidas de la Biblia con contexto', orden: 3 },
    { id: '04-doctrinas', label: 'Doctrinas', short: 'Sistematización bíblica', orden: 4 },
    { id: '05-estudios', label: 'Estudios temáticos', short: 'Planes de estudio prácticos', orden: 5 },
    { id: '06-apologetica', label: 'Apologética', short: 'Defensa de la fe y sectas', orden: 6 },
    { id: '07-herramientas', label: 'Herramientas', short: 'Métodos y guías de estudio', orden: 7 },
    { id: '08-recursos', label: 'Recursos', short: 'Bibliotecas y materiales', orden: 8 },
    { id: '09-parabolas', label: 'Parábolas', short: 'Las parábolas de Jesús, una a una', orden: 9 },
    { id: '10-apocalipsis', label: 'Apocalipsis', short: 'El último libro, sección por sección', orden: 10 }
  ];
}

export function buildIndex(contentDir) {
  const CATEGORIES = loadCategorias(contentDir);
  const studiesDir = path.join(contentDir, 'estudios');
  const studies = [];
  if (fs.existsSync(studiesDir)) {
    for (const name of fs.readdirSync(studiesDir).sort()) {
      if (!name.endsWith('.md')) continue;
      const raw = fs.readFileSync(path.join(studiesDir, name), 'utf8');
      const { data, body } = parseFrontmatter(raw);
      const slug = name.replace(/\.md$/, '');
      const cat = CATEGORIES.find(c => c.id === data.category);
      studies.push({
        slug,
        title: data.title || slug,
        h1Busqueda: data.h1Busqueda || '',
        seoTitle: data.seoTitle || '',
        category: data.category || 'sin-categoria',
        categoryLabel: cat ? cat.label : data.category || 'Sin categoría',
        categoryShort: cat ? cat.short : '',
        subcategory: data.subcategory || '',
        description: data.description || '',
        portada: data.portada || '',
        passage: data.passage || '',
        tags: Array.isArray(data.tags) ? data.tags : [],
        aliases: Array.isArray(data.aliases) ? data.aliases : [],
        published: data.published || data.updated || '',
        updated: data.updated || '',
        ...(data.destacado === true ? { destacado: true } : {}),
        ...studyStats(slug, body)
      });
    }
  }

  studies.sort((a, b) => {
    if (a.category !== b.category) return a.category.localeCompare(b.category);
    return a.slug.localeCompare(b.slug, 'es', { numeric: true });
  });

  const counts = {};
  for (const s of studies) counts[s.category] = (counts[s.category] || 0) + 1;
  const categories = CATEGORIES.filter(c => counts[c.id] > 0).map(c => ({ ...c, count: counts[c.id] }));

  return { categories, studies };
}

export function writeIndex(contentDir) {
  const index = buildIndex(contentDir);
  const out = path.join(contentDir, 'estudios.json');
  fs.writeFileSync(out, `${JSON.stringify(index, null, 2)}\n`, 'utf8');
  return index;
}

/* -------------------------------------------------------------------------- */
/* Índice de búsqueda (content/busquedas.json)                                */
/* -------------------------------------------------------------------------- */

// Cada entrada guarda un haystack ya plegado (`fold`) para que la búsqueda del
// navegador sea un `includes` sin recalcular acentos. Lo comparten los
// estudios, las fichas de libros, la apologética, los personajes, los
// concilios/herejías y los videos.

/** Pliega varios textos en un único haystack sin acentos ni mayúsculas. */
const haystack = parts => fold(parts.filter(Boolean).join(' '));

/** Lee un JSON de content/ si existe; si no (o está mal), devuelve el valor por defecto. */
function readJson(contentDir, name, def) {
  const file = path.join(contentDir, `${name}.json`);
  if (!fs.existsSync(file)) return def;
  try {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    return Array.isArray(data) ? data : def;
  } catch {
    return def;
  }
}

export function buildSearchIndex(contentDir, index = buildIndex(contentDir)) {
  const items = [];

  // 1 · Estudios (el grueso del sitio).
  for (const s of index.studies) {
    items.push({
      tipo: 'estudio',
      id: s.slug,
      href: `/estudio/${s.slug}`,
      title: s.title,
      sub: [s.categoryLabel, s.passage].filter(Boolean).join(' · '),
      desc: s.description,
      tags: s.tags,
      fold: haystack([s.title, s.categoryLabel, s.subcategory, s.passage, s.description, ...s.tags, ...s.aliases])
    });
  }

  // 2 · Personajes (ficha propia o el estudio que los cubre).
  const personajesDir = path.join(contentDir, 'personajes');
  if (fs.existsSync(personajesDir)) {
    for (const name of fs.readdirSync(personajesDir).sort()) {
      if (!name.endsWith('.json')) continue;
      let p;
      try {
        p = JSON.parse(fs.readFileSync(path.join(personajesDir, name), 'utf8'));
      } catch {
        continue;
      }
      if (!p || !p.slug) continue;
      items.push({
        tipo: 'personaje',
        id: p.slug,
        href: p.estudio ? `/estudio/${p.estudio}` : `/estudio/personajes/${p.slug}`,
        title: p.nombre || p.slug,
        sub: [p.rol, p.epoca].filter(Boolean).join(' · '),
        desc: p.resumen || '',
        tags: Array.isArray(p.tags) ? p.tags : [],
        fold: haystack([p.nombre, p.rol, p.epoca, p.resumen, ...(p.tags || []), ...(p.bio || [])])
      });
    }
  }

  // 3 · Concilios y herejías (enlazan a su ancla en /concilios).
  for (const c of readJson(contentDir, 'concilios', [])) {
    if (!c || !c.id) continue;
    const esConcilio = c.tipo === 'concilio';
    items.push({
      tipo: esConcilio ? 'concilio' : 'herejia',
      id: c.id,
      href: `/concilios#${c.id}`,
      title: c.nombre || c.id,
      sub: esConcilio ? c.anio_label || '' : c.contexto || '',
      desc: c.resumen || '',
      tags: esConcilio && Array.isArray(c.decisiones) ? c.decisiones : [],
      fold: haystack([c.nombre, c.anio_label, c.convocante, c.contexto, c.resumen, ...(c.decisiones || [])])
    });
  }

  // 4 · Videos (content/videos.json).
  for (const v of readJson(contentDir, 'videos', [])) {
    if (!v || !v.id) continue;
    items.push({
      tipo: 'video',
      id: v.id,
      href: `/videos#${v.id}`,
      title: v.title || v.id,
      sub: v.date || '',
      desc: v.description || '',
      tags: [],
      fold: haystack([v.title, v.description, v.date])
    });
  }

  // 5 · Fichas de libros de la Biblia (content/libros/*.json, sin fuentes.json).
  const librosDir = path.join(contentDir, 'libros');
  if (fs.existsSync(librosDir)) {
    for (const name of fs.readdirSync(librosDir).sort()) {
      if (!name.endsWith('.json') || name === 'fuentes.json') continue;
      let l;
      try {
        l = JSON.parse(fs.readFileSync(path.join(librosDir, name), 'utf8'));
      } catch {
        continue;
      }
      if (!l || !l.id) continue;
      const testamentoLabel = l.testament === 'AT' ? 'Antiguo Testamento' : 'Nuevo Testamento';
      items.push({
        tipo: 'libro',
        id: l.id,
        href: `/biblia/libros/${l.id}`,
        title: l.title || l.id,
        sub: [testamentoLabel, l.abbr].filter(Boolean).join(' · '),
        desc: l.summary || '',
        tags: Array.isArray(l.genre) ? l.genre : [],
        fold: haystack([
          l.title,
          l.abbr,
          l.testament,
          testamentoLabel,
          l.summary,
          l.language,
          l.date?.narrative,
          l.date?.composition,
          l.notice,
          ...(l.genre || []),
          ...Object.values(l.canon || {}),
          ...(l.sections || []).map(s => s.title),
          ...(l.debates || []).map(d => d.question)
        ])
      });
    }
  }

  // 6 · Apologética: páginas especiales de cotejo bíblico.
  for (const f of APOLOGETICA_FASCICULOS) {
    const pFile = path.join(contentDir, 'apologetica', f.preguntasFile);
    if (!fs.existsSync(pFile)) continue;
    try {
      const preg = JSON.parse(fs.readFileSync(pFile, 'utf8'));
      const doctrina = f.doctrinaFile
        ? (() => {
            const df = path.join(contentDir, 'apologetica', f.doctrinaFile);
            return fs.existsSync(df) ? JSON.parse(fs.readFileSync(df, 'utf8')) : null;
          })()
        : null;
      const monIndex = f.doctrinaMonografiaDir
        ? (() => {
            const mf = path.join(contentDir, '..', 'public', f.doctrinaMonografiaDir, 'index.json');
            return fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf, 'utf8'))?.monograph || null : null;
          })()
        : null;
      const tratIndex = f.tratadoMonografiaDir
        ? (() => {
            const tf = path.join(contentDir, '..', 'public', f.tratadoMonografiaDir, 'index.json');
            return fs.existsSync(tf) ? JSON.parse(fs.readFileSync(tf, 'utf8'))?.monograph || null : null;
          })()
        : null;
      const bloques = Array.isArray(preg?.bloques) ? preg.bloques : [];
      const totalPreguntas = bloques.reduce((acc, b) => acc + (b.preguntas?.length || 0), 0);
      const partesDoctrina = Array.isArray(doctrina?.partes) ? doctrina.partes.length : 0;
      const capsMonografia = Array.isArray(monIndex?.chapters) ? monIndex.chapters.length : 0;
      const capsTratado = Array.isArray(tratIndex?.chapters) ? tratIndex.chapters.length : 0;
      const { title, desc, tags = [], extra = [] } = f.search;
      items.push({
        tipo: 'apologetica',
        id: f.slug,
        href: f.path,
        title,
        sub: `${totalPreguntas} preguntas · ${bloques.length} bloques${
          partesDoctrina
            ? ` · ${partesDoctrina} secciones doctrinales`
            : capsMonografia
              ? ` · tratado de ${capsMonografia} capítulos`
              : ''
        }${capsTratado ? ` · tratado de ${capsTratado} capítulos` : ''}`,
        desc,
        tags,
        fold: haystack([
          title,
          desc,
          ...extra,
          ...tags,
          ...bloques.map(b => b.titulo),
          ...(doctrina?.libro ? [doctrina.libro.autor, doctrina.libro.titulo] : []),
          ...(doctrina?.partes || []).map(p => p.titulo),
          ...(monIndex?.chapters || []).flatMap(c => [c.title, c.subtitle, c.thesis]),
          ...(tratIndex?.chapters || []).flatMap(c => [c.title, c.subtitle, c.thesis])
        ])
      });
    } catch {
      // Si el JSON está dañado lo bloqueará contentGuard en el build.
    }
  }

  // 7 · Biblioteca clásica (Francisco Turrettini en public/textos/biblioteca/turrettini/index.json).
  const turrettiniIndexFile = path.join(
    contentDir,
    '..',
    'public',
    'textos',
    'biblioteca',
    'turrettini',
    'index.json'
  );
  if (fs.existsSync(turrettiniIndexFile)) {
    try {
      const turIdx = JSON.parse(fs.readFileSync(turrettiniIndexFile, 'utf8'));
      const seriesMap = new Map((turIdx.series || []).map(s => [s.id, s.shortLabel || s.label]));
      for (const w of turIdx.works || []) {
        if (!w || !w.slug) continue;
        const seriesLabel = seriesMap.get(w.series) || '';
        const displayTitle = w.subtitle ? `${w.title}: ${w.subtitle}` : w.title;
        items.push({
          tipo: 'biblioteca',
          id: w.slug,
          href: `/biblioteca/turrettini/${w.slug}`,
          title: displayTitle,
          sub: [w.author || 'Francisco Turretini', w.sectionRange || seriesLabel].filter(Boolean).join(' · '),
          desc: w.contraportada?.hook || w.seoDescription || '',
          tags: [w.series, 'Turrettini', 'Turretini'].filter(Boolean),
          fold: haystack([
            w.title,
            w.subtitle,
            w.shortTitle,
            w.latinTitle,
            w.author,
            seriesLabel,
            w.contraportada?.hook,
            ...(w.contraportada?.paragraphs || []),
            'turrettini',
            'turretini',
            'biblioteca'
          ])
        });
      }
    } catch {
      // Si falla la lectura del índice generado, no rompe la regeneración de estudios.
    }
  }

  const tipos = items.reduce((acc, it) => {
    acc[it.tipo] = (acc[it.tipo] || 0) + 1;
    return acc;
  }, {});

  return { v: 1, tipos, items };
}

export function writeSearchIndex(contentDir, index) {
  const search = buildSearchIndex(contentDir, index);
  fs.writeFileSync(path.join(contentDir, 'busquedas.json'), `${JSON.stringify(search, null, 2)}\n`, 'utf8');
  return search;
}

/** Regenera `estudios.json` y `busquedas.json` en una sola pasada. */
export function writeIndexes(contentDir) {
  const index = writeIndex(contentDir);
  writeSearchIndex(contentDir, index);
  return index;
}