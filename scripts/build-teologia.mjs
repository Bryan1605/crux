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
    subtitle: 'Bloques I al VIII, Pneumatología y Glosario Técnico',
    summary:
      'Arquitectura doctrinal reformada desde la estructura bíblica de los Dos Siglos: bibliología, soberanía pactual, antropología psicosomática, cristología, pneumatología, eclesiología y escatología consumada.',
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
  '06B-Pneumatologia-Espiritu-en-los-Dos-Siglos': 'Bloque VI-B · Pneumatología: El Espíritu en los Dos Siglos',
  '09-Glosario-Terminos-Bibl-Teologicos': 'Glosario · Términos Bíblicos y Teológicos'
};

const SLUG_OVERRIDES = {
  '09-Glosario-Terminos-Bibl-Teologicos': 'glosario-terminos-biblicos-y-teologicos'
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
    if (fileName.startsWith('06B-')) return 'Bloque VI-B';
    if (fileName.startsWith('09-')) return 'Glosario';
    const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
    const n = parseInt(fileName.slice(0, 2), 10);
    return `Bloque ${romans[n - 1] || n}`;
  }
  if (volId === 'tomo-2') {
    const m = /^Cap-(\d{2})/i.exec(fileName);
    return m ? `Apocalipsis ${parseInt(m[1], 10)}` : `Cap. ${idx + 1}`;
  }
  return `Cap. ${idx + 1}`;
}

if (!fs.existsSync(SOURCE_ROOT)) {
  console.error(`No se encuentra la carpeta fuente: ${SOURCE_ROOT}`);
  process.exit(1);
}

fs.rmSync(OUT_ROOT, { recursive: true, force: true });
fs.mkdirSync(OUT_ROOT, { recursive: true });

const catalogTomos = [];
let totalChapters = 0;
let totalWords = 0;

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
    chapters.push({
      id: `${vol.id}/${slug}`,
      slug,
      urlSlug: chapterUrlSlug(slug),
      code: shortCode(vol.id, fileName, idx),
      title: fullTitle.replace(/^Tomo [IVX]+ · (?:Capítulo \d+:\s*|Bloque [IVX]+(?:-B)?:\s*|Anexo Técnico:\s*)?/i, ''),
      fullTitle,
      subtitle: String(data.subtitle || ''),
      thesis,
      words,
      minutes,
      published: '2026-11-15',
      updated: '2026-11-15',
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
  updated: 'Noviembre de 2026',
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

console.log(
  `Teología generada en public/textos/teologia/: ${catalogTomos.length} tomos · ${totalChapters} capítulos · ${totalWords.toLocaleString('es-ES')} palabras.`
);
