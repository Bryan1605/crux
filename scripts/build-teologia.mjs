/**
 * Publica los III Tomos de Teología Sistemática del Preterismo Parcial
 * desde el manuscrito maestro en `F:\01_Workspace\Preterismo\Teologia Sistematica\`
 * hacia `public/textos/teologia/` (JSON índice + Markdown limpio por capítulo).
 *
 *   npm run teologia:build
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_BOOKS } from '../src/data/exegesis.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE_ROOT =
  process.env.TEOLOGIA_SRC || 'F:\\01_Workspace\\Preterismo\\Teologia Sistematica';
const OUT_ROOT = path.join(ROOT, 'public', 'textos', 'teologia');

const VOLUMES = [
  {
    id: 'tomo-1',
    num: 'I',
    shortLabel: 'Tomo I · Sistemática',
    title: 'Teología Sistemática del Preterismo Parcial',
    subtitle: 'Bloques I al XII y Glosario Técnico',
    summary:
      'Arquitectura doctrinal reformada desde la estructura bíblica de los Dos Siglos: bibliología, pactos, angelología, antropología psicosomática, cristología, pneumatología, eclesiología, ética cristiana y escatología consumada.',
    accent: '#d4b47c',
    folder: 'Tomo-1-Teologia-Sistematica',
    filter: f => /^[0-9]{2}[A-Z]?-.*\.md$/i.test(f),
    sortKey: f => {
      const m = /^(\d+)([A-Z]?)/i.exec(f);
      return m ? `${m[1].padStart(3, '0')}${m[2]}` : f;
    },
    cover: '/img/teologia/tomo-1-arquitectura.webp'
  },
  {
    id: 'tomo-2',
    num: 'II',
    shortLabel: 'Tomo II · Apocalipsis',
    title: 'Comentario Exegético al Apocalipsis',
    subtitle: 'Capítulos 1 al 22, versículo por versículo',
    summary:
      'Exégesis histórica y teológica de todo el Apocalipsis bajo la línea rectora del amilenialismo reformado en diálogo con Schreiner, Bauckham, Gentry Jr., Chilton y fuentes patrísticas verificadas.',
    accent: '#c97b74',
    folder: 'Tomo-2-Comentario-Apocalipsis',
    filter: f => /^Cap-\d{2}-.*\.md$/i.test(f),
    sortKey: f => f,
    cover: '/img/teologia/tomo-2-apocalipsis.webp'
  },
  {
    id: 'tomo-3',
    num: 'III',
    shortLabel: 'Tomo III · Monte de los Olivos',
    title: 'Comentario Sinóptico al Discurso del Monte de los Olivos',
    subtitle: 'Armonía paralela de Mateo 24–25, Marcos 13 y Lucas 21',
    summary:
      'Lectura sinóptica comparada tomando Lucas 21:20 como piedra de Rosetta y la bisagra gramatical de Mateo 24:36 («Perì dè») entre el juicio del 70 d. C. y el Juicio Final universal.',
    accent: '#8fb3a2',
    folder: 'Tomo-3-Discurso-Monte-Olivos',
    filter: f => /^\d{2}-.*\.md$/i.test(f),
    sortKey: f => f,
    cover: '/img/teologia/tomo-3-sinopticos.webp'
  },
  {
    id: 'tomo-4',
    num: 'IV',
    shortLabel: 'Tomo IV · Textos Críticos y Apologética',
    title: 'Textos Críticos, Consumación y Apologética Comparativa',
    subtitle: 'Escatología futura, exégesis de textos difíciles y matriz comparativa',
    summary:
      'La segunda mitad de la escatología bíblica (Estado Intermedio, Parusía corporal, Resurrección física y Juicio Final), exégesis de Daniel 2–12, Romanos 9–11, Tesalonicenses, 2 Pedro 3 y 1 Corintios 15, y refutación frente a sistemas rivales.',
    accent: '#9b8ec4',
    folder: 'Tomo-4-Textos-Criticos-y-Apologetica',
    filter: f => /^\d{2}-.*\.md$/i.test(f),
    sortKey: f => f,
    cover: '/img/teologia/tomo-4-critica-apologetica.webp'
  }
];

function parseFrontmatter(text) {
  let src = text;
  if (src.charCodeAt(0) === 0xfeff) src = src.slice(1);
  if (!src.startsWith('---')) return { data: {}, body: src };
  const end = src.indexOf('\n---', 3);
  if (end < 0) return { data: {}, body: src };
  const block = src.slice(3, end);
  let body = src.slice(end + 4).replace(/^\r?\n+/, '');
  const data = {};
  for (const raw of block.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const m = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
    if (!m) continue;
    const [, key, rawVal] = m;
    if (rawVal.startsWith('"')) {
      try {
        data[key] = JSON.parse(rawVal);
      } catch {
        data[key] = rawVal.replace(/^"|"$/g, '');
      }
    } else {
      data[key] = rawVal;
    }
  }
  return { data, body };
}

export function slugifyHeading(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function stripMd(text) {
  return String(text || '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanPublicBody(body) {
  let out = body.replace(/\r\n/g, '\n');
  // Elimina el primer H1 del cuerpo (la página ya muestra el título editorial del capítulo).
  out = out.replace(/^#\s+[^\n]+\n+/, '');

  // Limpia rutas locales de Windows para publicación web manteniendo las citas bibliográficas.
  out = out.replace(
    /-\s*\*\*Clases escritas del proyecto:\*\*\s*`[A-Za-z]:\\[^`]+`\./g,
    '- **Clases escritas del proyecto:** *Clases escritas de preterismo (completo)* (síntesis doctrinal del autor).'
  );
  out = out.replace(
    /-\s*\*\*Compilación patrística verificada([^:]*):\*\*\s*`[A-Za-z]:\\[^`]*biblia-patristica\.md`\./g,
    '- **Compilación patrística verificada$1:** [Biblia Patrística Completa en Crux](/biblia).'
  );
  out = out.replace(/\s*\(`[A-Za-z]:\\[^`]+`\)/g, '');
  out = out.replace(/`[A-Za-z]:\\[^`]+`/g, 'biblioteca del proyecto');
  out = out.replace(/`?Libros para Estudio\/[^`\r\n)]+\/([^/`\r\n)]+)`?/g, (_, file) => {
    const clean = file.replace(/\.(pdf|md)$/i, '').replace(/[_-]+/g, ' ').trim();
    return `*${clean}*`;
  });

  return out.trimEnd() + '\n';
}

function extractThesis(body) {
  const lines = body.split('\n');
  const quoteLines = [];
  let inQuote = false;
  for (const line of lines) {
    if (line.startsWith('>')) {
      inQuote = true;
      quoteLines.push(line.replace(/^>\s?/, ''));
    } else if (inQuote) {
      break;
    }
  }
  let raw = stripMd(quoteLines.join(' '))
    .replace(/^Tesis[^:]*:\s*/i, '')
    .trim();
  if (!raw) {
    for (const line of lines) {
      const t = line.trim();
      if (!t || t.startsWith('#') || t.startsWith('---') || t.startsWith('|') || t.startsWith('-')) continue;
      raw = stripMd(t);
      if (raw.length > 40) break;
    }
  }
  if (!raw) return '';
  return raw.length > 210 ? `${raw.slice(0, 207).trimEnd()}…` : raw;
}

function extractSections(body) {
  const seen = new Map();
  const sections = [];
  for (const line of body.split('\n')) {
    const m = /^##\s+(.+)$/.exec(line);
    if (!m) continue;
    const label = stripMd(m[1]);
    let base = slugifyHeading(label) || 'seccion';
    const count = (seen.get(base) || 0) + 1;
    seen.set(base, count);
    const id = count > 1 ? `${base}-${count}` : base;
    sections.push({ id, label });
  }
  return sections;
}

const SLUG_TITLES = {
  '06B-Pneumatologia-Espiritu-en-los-Dos-Siglos': 'Bloque IX · Pneumatología: El Espíritu en los Dos Siglos',
  '09-Glosario-Terminos-Bibl-Teologicos': 'Glosario · Términos Bíblicos y Teológicos'
};

const SLUG_OVERRIDES = {
  '09-Glosario-Terminos-Bibl-Teologicos': 'glosario-terminos-biblicos-y-teologicos'
};

const TOMO1_CODES = {
  '01-Prolegomenos-Hermeneutica-de-los-Dos-Siglos.md': 'Bloque I',
  '02-Bibliologia-Revelacion-Pactos-y-Canon.md': 'Bloque II',
  '03-Teologia-Propia-Soberania-Pacto-y-Juicio.md': 'Bloque III',
  '03B-Teologia-del-Pacto-Federalismo-y-Continuidad.md': 'Bloque IV',
  '03C-Angelologia-y-Demonologia-Pactual.md': 'Bloque V',
  '04-Antropologia-y-Hamartiologia-Creacion-y-Muerte.md': 'Bloque VI',
  '05-Cristologia-Rey-Entronizado-y-Vindicado.md': 'Bloque VII',
  '06-Soteriologia-Ya-pero-Todavia-No.md': 'Bloque VIII',
  '06B-Pneumatologia-Espiritu-en-los-Dos-Siglos.md': 'Bloque IX',
  '07-Eclesiologia-Israel-Reconstituido-y-Templo.md': 'Bloque X',
  '07B-Etica-Cristiana-y-Mandato-Cultural.md': 'Bloque XI',
  '08-Escatologia-Juicio-Historico-y-Consumacion.md': 'Bloque XII',
  '09-Glosario-Terminos-Bibl-Teologicos.md': 'Glosario'
};

export function chapterUrlSlug(slug) {
  if (SLUG_OVERRIDES[slug]) return SLUG_OVERRIDES[slug];
  const stripped = String(slug || '').replace(/^(?:Cap-)?\d+[A-Z]?-/i, '');
  const clean = slugifyHeading(stripped).slice(0, 60).replace(/-+$/g, '');
  return clean || slugifyHeading(slug).slice(0, 60);
}

function readableTitle(slug, rawTitle) {
  if (rawTitle) return String(rawTitle);
  if (SLUG_TITLES[slug]) return SLUG_TITLES[slug];
  return slug.replace(/^(?:Cap-)?\d+[A-Z]?-/i, '').replace(/[-_]+/g, ' ').trim();
}

function shortCode(volId, fileName, idx) {
  if (volId === 'tomo-1') {
    if (TOMO1_CODES[fileName]) return TOMO1_CODES[fileName];
    return `Bloque ${idx + 1}`;
  }
  if (volId === 'tomo-2') {
    const m = /^Cap-(\d{2})/i.exec(fileName);
    return m ? `Apocalipsis ${parseInt(m[1], 10)}` : `Cap. ${idx + 1}`;
  }
  return `Cap. ${idx + 1}`;
}

const BOOK_META = new Map(ALL_BOOKS.map(b => [b.id, b]));
const BOOK_ALIAS_MAP = (() => {
  const m = new Map();
  const norm = s =>
    String(s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/\./g, '')
      .replace(/\s+/g, ' ')
      .trim();
  for (const b of ALL_BOOKS) {
    m.set(norm(b.name), b.id);
    m.set(norm(b.abbr), b.id);
    m.set(norm(b.id.replace(/-/g, ' ')), b.id);
  }
  const extra = {
    gn: 'genesis', gen: 'genesis', ex: 'exodo', exo: 'exodo', exod: 'exodo',
    lv: 'levitico', lev: 'levitico', nm: 'numeros', num: 'numeros',
    dt: 'deuteronomio', deut: 'deuteronomio', jos: 'josue', jue: 'jueces', jz: 'jueces',
    rt: 'rut', '1 s': '1-samuel', '1 sam': '1-samuel', '2 s': '2-samuel', '2 sam': '2-samuel',
    '1 r': '1-reyes', '1 re': '1-reyes', '1 rey': '1-reyes', '2 r': '2-reyes', '2 re': '2-reyes', '2 rey': '2-reyes',
    '1 cr': '1-cronicas', '1 cro': '1-cronicas', '2 cr': '2-cronicas', '2 cro': '2-cronicas',
    esd: 'esdras', neh: 'nehemias', est: 'ester', job: 'job', sal: 'salmos', sl: 'salmos',
    pr: 'proverbios', prov: 'proverbios', ec: 'eclesiastes', ecl: 'eclesiastes', cnt: 'cantares',
    is: 'isaias', isa: 'isaias', jer: 'jeremias', jr: 'jeremias', lm: 'lamentaciones',
    ez: 'ezequiel', eze: 'ezequiel', dn: 'daniel', dan: 'daniel', os: 'oseas', jl: 'joel',
    am: 'amos', abd: 'abdias', jon: 'jonas', miq: 'miqueas', nah: 'nahum', hab: 'habacuc',
    sof: 'sofonias', hag: 'hageo', zac: 'zacarias', zc: 'zacarias', mal: 'malaquias',
    mt: 'mateo', mat: 'mateo', mc: 'marcos', mr: 'marcos', lc: 'lucas', luc: 'lucas',
    jn: 'juan', hch: 'hechos', ro: 'romanos', rom: 'romanos',
    '1 co': '1-corintios', '1 cor': '1-corintios', '2 co': '2-corintios', '2 cor': '2-corintios',
    ga: 'galatas', gal: 'galatas', ef: 'efesios', fil: 'filipenses', flp: 'filipenses',
    col: 'colosenses', '1 ts': '1-tesalonicenses', '1 tes': '1-tesalonicenses',
    '2 ts': '2-tesalonicenses', '2 tes': '2-tesalonicenses',
    '1 ti': '1-timoteo', '1 tim': '1-timoteo', '2 ti': '2-timoteo', '2 tim': '2-timoteo',
    tit: 'tito', flm: 'filemon', he: 'hebreos', heb: 'hebreos', stg: 'santiago', st: 'santiago',
    '1 p': '1-pedro', '1 pe': '1-pedro', '2 p': '2-pedro', '2 pe': '2-pedro',
    '1 jn': '1-juan', '2 jn': '2-juan', '3 jn': '3-juan', jud: 'judas', ap: 'apocalipsis', apoc: 'apocalipsis'
  };
  for (const [k, v] of Object.entries(extra)) m.set(k, v);
  return { norm, map: m };
})();

function extractScriptureRefs(cleaned) {
  const src = cleaned.replace(/`([^`]+)`/g, ' $1 ');
  const re = /(?<![A-Za-zÁÉÍÓÚáéíóúñÑ0-9])((?:[1-3]\s)?[A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚáéíóúñÑ]{1,20})\.?\s+(\d{1,3})(?::(\d{1,3})(?:[a-d])?(?:\s*[-–]\s*(\d{1,3}))?)?/g;
  const out = [];
  let m;
  while ((m = re.exec(src))) {
    const bookId = BOOK_ALIAS_MAP.map.get(BOOK_ALIAS_MAP.norm(m[1]));
    if (!bookId) continue;
    const ch = Number(m[2]);
    const v1 = m[3] ? Number(m[3]) : 0;
    const v2 = m[4] ? Number(m[4]) : v1;
    if (ch < 1 || ch > 150) continue;
    out.push({ bookId, chapter: ch, v1, v2 });
  }
  return out;
}
const PATRISTIC_SOURCES = [
  { id: 'josefo', name: 'Flavio Josefo', period: '37–c. 100 d. C. · Historiador judío', re: /\bJosefo\b|Guerra de los Judíos|Antigüedades judías/i },
  { id: 'tacito', name: 'Publio Cornelio Tácito', period: 'c. 56–120 d. C. · Historiador romano', re: /\bTácito\b|\bAnales\b|Historias V/i },
  { id: 'suetonio', name: 'Cayo Suetonio Tranquilo', period: 'c. 69–122 d. C. · Biógrafo imperial', re: /\bSuetonio\b/i },
  { id: 'eusebio', name: 'Eusebio de Cesarea', period: 'c. 260–339 d. C. · Historia Eclesiástica', re: /\bEusebio\b|Demostración Evangélica/i },
  { id: 'didaje', name: 'Didajé (Enseñanza de los Doce)', period: 'Siglo I–II d. C. · Padre apostólico', re: /\bDidajé\b|\bDidaché\b/i },
  { id: 'clemente', name: 'Clemente de Roma', period: 'fl. c. 95 d. C. · 1 Clemente', re: /Clemente de Roma|\b1 Clemente\b|\b1 Clem\./i },
  { id: 'ignacio', name: 'Ignacio de Antioquía', period: 'c. 35–110 d. C. · Epístolas', re: /Ignacio de Antioquía|\bEsmirn\.|\bEsmirniotas\b/i },
  { id: 'policarpo', name: 'Policarpo de Esmirna', period: 'c. 69–155 d. C. · A los Filipenses', re: /\bPolicarpo\b/i },
  { id: 'justino', name: 'Justino Mártir', period: 'c. 100–165 d. C. · Apologías y Trifón', re: /Justino Mártir|Diálogo con Trifón|Apología I|Apología II/i },
  { id: 'ireneo', name: 'Ireneo de Lyon', period: 'c. 130–202 d. C. · Contra las Herejías', re: /\bIreneo\b|Contra las Herejías/i },
  { id: 'tertuliano', name: 'Tertuliano de Cartago', period: 'c. 155–220 d. C. · Apologética y tratados', re: /\bTertuliano\b|Contra los Judíos|Adversus Praxean/i },
  { id: 'origenes', name: 'Orígenes de Alejandría', period: 'c. 185–254 d. C. · Contra Celso', re: /\bOrígenes\b|Contra Celso/i },
  { id: 'crisostomo', name: 'Juan Crisóstomo', period: 'c. 347–407 d. C. · Homilías', re: /\bCrisóstomo\b/i },
  { id: 'agustin', name: 'Agustín de Hipona', period: '354–430 d. C. · La Ciudad de Dios', re: /\bAgustín\b|Ciudad de Dios/i },
  { id: 'turrettini', name: 'Francisco Turrettini', period: '1623–1687 · Teología Reformada de Ginebra', re: /\bTurrettini\b|Disputación Séptima/i },
  { id: 'credo-niceno', name: 'Credo Niceno-Constantinopolitano', period: '325 / 381 d. C. · Símbolo ecuménico', re: /Credo Niceno|Nicea–Constantinopla/i }
];

if (!fs.existsSync(SOURCE_ROOT)) {
  console.error(`No se encuentra la carpeta fuente: ${SOURCE_ROOT}`);
  process.exit(1);
}

fs.rmSync(OUT_ROOT, { recursive: true, force: true });
fs.mkdirSync(OUT_ROOT, { recursive: true });

const catalogTomos = [];
let totalChapters = 0;
let totalWords = 0;
const scriptureMap = new Map(); // bookId -> Map(passageKey -> { label, chapter, firstVerse, chapters: Set<chKey> })
const sourceHitsMap = new Map(PATRISTIC_SOURCES.map(s => [s.id, []]));
const chapterDict = {};

for (const vol of VOLUMES) {
  const srcDir = path.join(SOURCE_ROOT, vol.folder);
  const outDir = path.join(OUT_ROOT, vol.id);
  fs.mkdirSync(outDir, { recursive: true });

  const files = fs
    .readdirSync(srcDir)
    .filter(vol.filter)
    .sort((a, b) => vol.sortKey(a).localeCompare(vol.sortKey(b)));

  const chapters = [];
  let volWords = 0;
  let volMinutes = 0;

  files.forEach((fileName, idx) => {
    const raw = fs.readFileSync(path.join(srcDir, fileName), 'utf8');
    const { data, body } = parseFrontmatter(raw);
    const cleaned = cleanPublicBody(body);
    const slug = fileName.replace(/\.md$/i, '');
    const words = cleaned.split(/\s+/).filter(Boolean).length;
    const minutes = Math.max(1, Math.round(words / 220));
    const sections = extractSections(cleaned);
    const thesis = extractThesis(cleaned);

    fs.writeFileSync(path.join(outDir, fileName), cleaned, 'utf8');

    volWords += words;
    volMinutes += minutes;
    totalChapters += 1;
    totalWords += words;

    const fullTitle = readableTitle(slug, data.title);
    const urlSlug = chapterUrlSlug(slug);
    const code = shortCode(vol.id, fileName, idx);
    const shortTitle = fullTitle.replace(/^Tomo [IVX]+ · (?:Capítulo \d+:\s*|Bloque [IVX]+(?:-B)?:\s*|Anexo Técnico:\s*)?/i, '');
    const chKey = `${vol.id}/${urlSlug}`;
    chapterDict[chKey] = {
      tomoId: vol.id,
      tomoNum: vol.num,
      urlSlug,
      code,
      title: shortTitle
    };

    // Indexar citas bíblicas del capítulo
    for (const ref of extractScriptureRefs(cleaned)) {
      if (!BOOK_META.has(ref.bookId)) continue;
      if (!scriptureMap.has(ref.bookId)) scriptureMap.set(ref.bookId, new Map());
      const bookPassages = scriptureMap.get(ref.bookId);
      const key = `${ref.chapter}:${ref.v1}`;
      const label = ref.v1
        ? `${BOOK_META.get(ref.bookId).abbr} ${ref.chapter}:${ref.v1}${ref.v2 > ref.v1 ? `–${ref.v2}` : ''}`
        : `${BOOK_META.get(ref.bookId).abbr} ${ref.chapter}`;
      if (!bookPassages.has(key)) {
        bookPassages.set(key, { key, label, chapter: ref.chapter, firstVerse: ref.v1, chapters: new Set() });
      }
      bookPassages.get(key).chapters.add(chKey);
    }

    // Indexar fuentes patrísticas e históricas citadas
    for (const src of PATRISTIC_SOURCES) {
      if (src.re.test(cleaned)) {
        sourceHitsMap.get(src.id).push(chKey);
      }
    }

    chapters.push({
      id: `${vol.id}/${slug}`,
      slug,
      urlSlug,
      code,
      title: shortTitle,
      fullTitle,
      subtitle: String(data.subtitle || ''),
      thesis,
      words,
      minutes,
      published: '2026-11-15',
      updated: '2026-12-07',
      file: `/textos/teologia/${vol.id}/${fileName}`,
      sections
    });
  });

  catalogTomos.push({
    id: vol.id,
    num: vol.num,
    shortLabel: vol.shortLabel,
    title: vol.title,
    subtitle: vol.subtitle,
    summary: vol.summary,
    accent: vol.accent,
    cover: vol.cover,
    chapterCount: chapters.length,
    words: volWords,
    minutes: volMinutes,
    chapters
  });
}

const indexPayload = {
  title: 'Teología Sistemática del Preterismo Parcial',
  author: 'Bryan Colmenares',
  updated: 'Diciembre de 2026',
  heroImage: '/img/teologia/hero-dos-siglos.webp',
  totals: {
    volumes: catalogTomos.length,
    chapters: totalChapters,
    words: totalWords,
    hours: Math.round((totalWords / 220) / 60)
  },
  tomos: catalogTomos
};

fs.writeFileSync(
  path.join(OUT_ROOT, 'index.json'),
  `${JSON.stringify(indexPayload, null, 2)}\n`,
  'utf8'
);

const scriptureIndex = [...scriptureMap.entries()]
  .map(([bookId, passageMap]) => {
    const meta = BOOK_META.get(bookId);
    const passages = [...passageMap.values()]
      .sort((a, b) => a.chapter - b.chapter || a.firstVerse - b.firstVerse)
      .map(p => ({
        label: p.label,
        c: [...p.chapters]
      }));
    return {
      bookId,
      bookName: meta.name,
      abbr: meta.abbr,
      testament: meta.testament,
      order: meta.order,
      passageCount: passages.length,
      passages
    };
  })
  .sort((a, b) => a.order - b.order);

const sourcesIndex = PATRISTIC_SOURCES.map(s => ({
  id: s.id,
  name: s.name,
  period: s.period,
  c: sourceHitsMap.get(s.id) || []
})).filter(s => s.c.length > 0);

fs.writeFileSync(
  path.join(OUT_ROOT, 'indices.json'),
  `${JSON.stringify({ chapters: chapterDict, scripture: scriptureIndex, sources: sourcesIndex })}\n`,
  'utf8'
);

console.log(
  `Teología generada en public/textos/teologia/: ${catalogTomos.length} tomos · ${totalChapters} capítulos · ${totalWords.toLocaleString('es-ES')} palabras · ${scriptureIndex.length} libros indexados · ${sourcesIndex.length} fuentes patrísticas/históricas.`
);
