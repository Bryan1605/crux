/**
 * Generates English index and critical apparatus indices for
 * Systematic Theology of Partial Preterism (`public/textos/teologia-en/`)
 * from the translated Markdown files and `scripts/teologia-en-manifest.json`.
 *
 *   npm run teologia:build:en
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_BOOKS } from '../src/data/exegesis.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EN_ROOT = path.join(ROOT, 'public', 'textos', 'teologia-en');
const MANIFEST_PATH = path.join(ROOT, 'scripts', 'teologia-en-manifest.json');

const VOLUMES = [
  {
    id: 'volume-1',
    esId: 'tomo-1',
    num: 'I',
    shortLabel: 'Volume I · Systematics',
    title: 'Systematic Theology of Partial Preterism',
    subtitle: 'Blocks I–XII and Technical Glossary',
    summary:
      'Reformed doctrinal architecture built on the biblical Two Ages framework: bibliology, covenants, angelology, psychosomatic anthropology, Christology, pneumatology, ecclesiology, Christian ethics, and final consummation.',
    accent: '#d4b47c',
    cover: '/img/teologia/tomo-1-arquitectura.webp'
  },
  {
    id: 'volume-2',
    esId: 'tomo-2',
    num: 'II',
    shortLabel: 'Volume II · Revelation',
    title: 'Exegetical Commentary on Revelation',
    subtitle: 'Chapters 1 to 22, verse by verse',
    summary:
      'Historical and theological exegesis of the entire Book of Revelation under Reformed amillennialism, in dialogue with Schreiner, Bauckham, Gentry Jr., Chilton, and verified patristic sources.',
    accent: '#c97b74',
    cover: '/img/teologia/tomo-2-apocalipsis.webp'
  },
  {
    id: 'volume-3',
    esId: 'tomo-3',
    num: 'III',
    shortLabel: 'Volume III · Olivet Discourse',
    title: 'Synoptic Commentary on the Olivet Discourse',
    subtitle: 'Parallel harmony of Matthew 24–25, Mark 13, and Luke 21',
    summary:
      'Comparative synoptic reading taking Luke 21:20 as the Rosetta Stone and the grammatical hinge of Matthew 24:36 ("Perì dè") between the AD 70 judgment and the universal Final Judgment.',
    accent: '#8fb3a2',
    cover: '/img/teologia/tomo-3-sinopticos.webp'
  },
  {
    id: 'volume-4',
    esId: 'tomo-4',
    num: 'IV',
    shortLabel: 'Volume IV · Critical Texts & Apologetics',
    title: 'Critical Texts, Consummation, and Comparative Apologetics',
    subtitle: 'Future eschatology, hard-text exegesis, and comparative matrix',
    summary:
      'The second half of biblical eschatology (Intermediate State, bodily Parousia, physical Resurrection, and Final Judgment), exegesis of Daniel 2–12, Romans 9–11, Thessalonians, 2 Peter 3, and 1 Corinthians 15, and apologetics against rival systems.',
    accent: '#9b8ec4',
    cover: '/img/teologia/tomo-4-critica-apologetica.webp'
  }
];

const EN_BOOK_NAMES = {
  genesis: 'Genesis', exodo: 'Exodus', levitico: 'Leviticus', numeros: 'Numbers',
  deuteronomio: 'Deuteronomy', josue: 'Joshua', jueces: 'Judges', rut: 'Ruth',
  '1-samuel': '1 Samuel', '2-samuel': '2 Samuel', '1-reyes': '1 Kings', '2-reyes': '2 Kings',
  '1-cronicas': '1 Chronicles', '2-cronicas': '2 Chronicles', esdras: 'Ezra', nehemias: 'Nehemiah',
  ester: 'Esther', job: 'Job', salmos: 'Psalms', proverbios: 'Proverbs',
  eclesiastes: 'Ecclesiastes', cantares: 'Song of Solomon', isaias: 'Isaiah', jeremias: 'Jeremiah',
  lamentaciones: 'Lamentations', ezequiel: 'Ezekiel', daniel: 'Daniel', oseas: 'Hosea',
  joel: 'Joel', amos: 'Amos', abdias: 'Obadiah', jonas: 'Jonah', miqueas: 'Micah',
  nahum: 'Nahum', habacuc: 'Habakkuk', sofonias: 'Zephaniah', hageo: 'Haggai',
  zacarias: 'Zechariah', malaquias: 'Malachi', mateo: 'Matthew', marcos: 'Mark',
  lucas: 'Luke', juan: 'John', hechos: 'Acts', romanos: 'Romans',
  '1-corintios': '1 Corinthians', '2-corintios': '2 Corinthians', galatas: 'Galatians',
  efesios: 'Ephesians', filipenses: 'Philippians', colosenses: 'Colossians',
  '1-tesalonicenses': '1 Thessalonians', '2-tesalonicenses': '2 Thessalonians',
  '1-timoteo': '1 Timothy', '2-timoteo': '2 Timothy', tito: 'Titus', filemon: 'Philemon',
  hebreos: 'Hebrews', santiago: 'James', '1-pedro': '1 Peter', '2-pedro': '2 Peter',
  '1-juan': '1 John', '2-juan': '2 John', '3-juan': '3 John', judas: 'Jude',
  apocalipsis: 'Revelation'
};

const EN_BOOK_ABBR = {
  genesis: 'Gen', exodo: 'Exod', levitico: 'Lev', numeros: 'Num', deuteronomio: 'Deut',
  josue: 'Josh', jueces: 'Judg', rut: 'Ruth', '1-samuel': '1 Sam', '2-samuel': '2 Sam',
  '1-reyes': '1 Kgs', '2-reyes': '2 Kgs', '1-cronicas': '1 Chr', '2-cronicas': '2 Chr',
  esdras: 'Ezra', nehemias: 'Neh', ester: 'Esth', job: 'Job', salmos: 'Ps',
  proverbios: 'Prov', eclesiastes: 'Eccl', cantares: 'Song', isaias: 'Isa', jeremias: 'Jer',
  lamentaciones: 'Lam', ezequiel: 'Ezek', daniel: 'Dan', oseas: 'Hos', joel: 'Joel',
  amos: 'Amos', abdias: 'Obad', jonas: 'Jonah', miqueas: 'Mic', nahum: 'Nah',
  habacuc: 'Hab', sofonias: 'Zeph', hageo: 'Hag', zacarias: 'Zech', malaquias: 'Mal',
  mateo: 'Matt', marcos: 'Mark', lucas: 'Luke', juan: 'John', hechos: 'Acts',
  romanos: 'Rom', '1-corintios': '1 Cor', '2-corintios': '2 Cor', galatas: 'Gal',
  efesios: 'Eph', filipenses: 'Phil', colosenses: 'Col', '1-tesalonicenses': '1 Thess',
  '2-tesalonicenses': '2 Thess', '1-timoteo': '1 Tim', '2-timoteo': '2 Tim', tito: 'Titus',
  filemon: 'Phlm', hebreos: 'Heb', santiago: 'Jas', '1-pedro': '1 Pet', '2-pedro': '2 Pet',
  '1-juan': '1 John', '2-juan': '2 John', '3-juan': '3 John', judas: 'Jude', apocalipsis: 'Rev'
};

const EN_ALIAS_MAP = (() => {
  const m = new Map();
  const norm = s =>
    String(s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/\./g, '')
      .replace(/\s+/g, ' ')
      .trim();
  for (const [id, name] of Object.entries(EN_BOOK_NAMES)) {
    m.set(norm(name), id);
  }
  for (const [id, abbr] of Object.entries(EN_BOOK_ABBR)) {
    m.set(norm(abbr), id);
  }
  const extra = {
    gen: 'genesis', gn: 'genesis', ex: 'exodo', exo: 'exodo', exod: 'exodo',
    lv: 'levitico', lev: 'levitico', nm: 'numeros', num: 'numeros', dt: 'deuteronomio', deut: 'deuteronomio',
    jos: 'josue', josh: 'josue', judg: 'jueces', '1 sam': '1-samuel', '2 sam': '2-samuel',
    '1 kings': '1-reyes', '2 kings': '2-reyes', '1 kgs': '1-reyes', '2 kgs': '2-reyes',
    '1 chr': '1-cronicas', '2 chr': '2-cronicas', '1 chron': '1-cronicas', '2 chron': '2-cronicas',
    ezra: 'esdras', neh: 'nehemias', esth: 'ester', ps: 'salmos', psa: 'salmos', psalm: 'salmos', psalms: 'salmos',
    prov: 'proverbios', eccl: 'eclesiastes', qoh: 'eclesiastes', song: 'cantares',
    isa: 'isaias', jer: 'jeremias', lam: 'lamentaciones', ezek: 'ezequiel', dan: 'daniel',
    hos: 'oseas', obad: 'abdias', mic: 'miqueas', nah: 'nahum', hab: 'habacuc', zeph: 'sofonias',
    hag: 'hageo', zech: 'zacarias', mal: 'malaquias',
    matt: 'mateo', mt: 'mateo', mk: 'marcos', lk: 'lucas', jn: 'juan', act: 'hechos',
    rom: 'romanos', '1 cor': '1-corintios', '2 cor': '2-corintios', gal: 'galatas', eph: 'efesios',
    phil: 'filipenses', col: 'colosenses', '1 thess': '1-tesalonicenses', '2 thess': '2-tesalonicenses',
    '1 th': '1-tesalonicenses', '2 th': '2-tesalonicenses', '1 tim': '1-timoteo', '2 tim': '2-timoteo',
    tit: 'tito', phlm: 'filemon', heb: 'hebreos', jas: 'santiago', '1 pet': '1-pedro', '2 pet': '2-pedro',
    '1 pt': '1-pedro', '2 pt': '2-pedro', '1 jn': '1-juan', '2 jn': '2-juan', '3 jn': '3-juan',
    rev: 'apocalipsis', apoc: 'apocalipsis'
  };
  for (const [k, v] of Object.entries(extra)) m.set(k, v);
  return { norm, map: m };
})();

function resolveBookId(rawBook) {
  const cleaned = EN_ALIAS_MAP.norm(rawBook);
  if (!cleaned) return null;
  if (EN_ALIAS_MAP.map.has(cleaned)) return EN_ALIAS_MAP.map.get(cleaned);
  const compact = cleaned.replace(/\s+/g, '');
  if (EN_ALIAS_MAP.map.has(compact)) return EN_ALIAS_MAP.map.get(compact);
  return null;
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

function extractThesis(body) {
  const lines = body.split(/\r?\n/);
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
    .replace(/^(?:Exegetical\s+|Chapter\s+\d+\s+)?Thesis[^:]*:\s*/i, '')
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
  return raw.length > 210 ? `${raw.slice(0, 207).trimEnd()}...` : raw;
}

function extractSections(body) {
  const seen = new Map();
  const sections = [];
  for (const line of body.split(/\r?\n/)) {
    const m = /^##\s+(.+)$/.exec(line);
    if (!m) continue;
    const label = stripMd(m[1]);
    const base = slugifyHeading(label) || 'section';
    const count = (seen.get(base) || 0) + 1;
    seen.set(base, count);
    const id = count > 1 ? `${base}-${count}` : base;
    sections.push({ id, label });
  }
  return sections;
}

const BOOK_META = new Map(ALL_BOOKS.map(b => [b.id, b]));

function extractScriptureRefs(cleaned) {
  const src = cleaned.replace(/`([^`]+)`/g, ' $1 ');
  const re = /(?<![A-Za-z0-9])((?:[1-3]\s)?[A-Z][A-Za-z]{1,20})\.?\s+(\d{1,3})(?::(\d{1,3})(?:[a-d])?(?:\s*[-–]\s*(\d{1,3}))?)?/g;
  const out = [];
  let m;
  while ((m = re.exec(src))) {
    const bookId = resolveBookId(m[1]);
    if (!bookId || !BOOK_META.has(bookId)) continue;
    const ch = Number(m[2]);
    const v1 = m[3] ? Number(m[3]) : 0;
    const v2 = m[4] ? Number(m[4]) : v1;
    if (ch < 1 || ch > 150) continue;
    out.push({ bookId, chapter: ch, v1, v2 });
  }
  return out;
}

const PATRISTIC_SOURCES = [
  { id: 'josefo', name: 'Flavius Josephus', period: 'AD 37–c. 100 · Jewish Historian', re: /\bJosephus\b|Jewish War|Antiquities of the Jews/i },
  { id: 'tacito', name: 'Publius Cornelius Tacitus', period: 'c. AD 56–120 · Roman Historian', re: /\bTacitus\b|\bAnnals\b|Histories V/i },
  { id: 'suetonio', name: 'Gaius Suetonius Tranquillus', period: 'c. AD 69–122 · Imperial Biographer', re: /\bSuetonius\b/i },
  { id: 'eusebio', name: 'Eusebius of Caesarea', period: 'c. AD 260–339 · Ecclesiastical History', re: /\bEusebius\b|Demonstration of the Gospel|Demonstratio Evangelica/i },
  { id: 'didaje', name: 'Didache (Teaching of the Twelve)', period: '1st–2nd Century AD · Apostolic Father', re: /\bDidache\b/i },
  { id: 'clemente', name: 'Clement of Rome', period: 'fl. c. AD 95 · 1 Clement', re: /Clement of Rome|\b1 Clement\b|\b1 Clem\./i },
  { id: 'ignacio', name: 'Ignatius of Antioch', period: 'c. AD 35–110 · Epistles', re: /Ignatius of Antioch|\bSmyrn\.|\bSmyrnaeans\b/i },
  { id: 'policarpo', name: 'Polycarp of Smyrna', period: 'c. AD 69–155 · To the Philippians', re: /\bPolycarp\b/i },
  { id: 'justino', name: 'Justin Martyr', period: 'c. AD 100–165 · Apologies and Dialogue with Trypho', re: /Justin Martyr|Dialogue with Trypho|First Apology|Second Apology/i },
  { id: 'ireneo', name: 'Irenaeus of Lyons', period: 'c. AD 130–202 · Against Heresies', re: /\bIrenaeus\b|Against Heresies/i },
  { id: 'tertuliano', name: 'Tertullian of Carthage', period: 'c. AD 155–220 · Apologeticus and Treatises', re: /\bTertullian\b|Against the Jews|Adversus Praxean/i },
  { id: 'origenes', name: 'Origen of Alexandria', period: 'c. AD 185–254 · Against Celsus', re: /\bOrigen\b|Against Celsus/i },
  { id: 'crisostomo', name: 'John Chrysostom', period: 'c. AD 347–407 · Homilies', re: /\bChrysostom\b/i },
  { id: 'agustin', name: 'Augustine of Hippo', period: 'AD 354–430 · The City of God', re: /\bAugustine\b|City of God/i },
  { id: 'turrettini', name: 'Francis Turretin', period: '1623–1687 · Reformed Theology of Geneva', re: /\bTurretin(?:i)?\b|Disputatio Septima|Seventh Disputation/i },
  { id: 'credo-niceno', name: 'Nicene-Constantinopolitan Creed', period: 'AD 325 / 381 · Ecumenical Symbol', re: /Nicene(?:-Constantinopolitan)? Creed|Nicaea[–-]Constantinople/i }
];

const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
const byVol = new Map(VOLUMES.map(v => [v.id, []]));
for (const item of manifest) {
  if (!byVol.has(item.volEn)) throw new Error(`Unknown volume in manifest: ${item.volEn}`);
  byVol.get(item.volEn).push(item);
}

const catalogTomos = [];
let totalChapters = 0;
let totalWords = 0;
const scriptureMap = new Map();
const sourceHitsMap = new Map(PATRISTIC_SOURCES.map(s => [s.id, []]));
const chapterDict = {};

for (const vol of VOLUMES) {
  const items = byVol.get(vol.id) || [];
  const chapters = [];
  let volWords = 0;
  let volMinutes = 0;

  for (const item of items) {
    const filePath = path.join(EN_ROOT, item.enFile);
    if (!fs.existsSync(filePath)) {
      throw new Error(`Missing translated chapter file: ${filePath}`);
    }
    const raw = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n').trimEnd() + '\n';
    const words = raw.split(/\s+/).filter(Boolean).length;
    const minutes = Math.max(1, Math.round(words / 220));
    const sections = extractSections(raw);
    const thesis = extractThesis(raw);

    volWords += words;
    volMinutes += minutes;
    totalChapters += 1;
    totalWords += words;

    const chKey = `${vol.id}/${item.enUrlSlug}`;
    chapterDict[chKey] = {
      tomoId: vol.id,
      tomoNum: vol.num,
      urlSlug: item.enUrlSlug,
      code: item.code,
      title: item.title
    };

    for (const ref of extractScriptureRefs(raw)) {
      if (!BOOK_META.has(ref.bookId)) continue;
      if (!scriptureMap.has(ref.bookId)) scriptureMap.set(ref.bookId, new Map());
      const bookPassages = scriptureMap.get(ref.bookId);
      const abbr = EN_BOOK_ABBR[ref.bookId] || EN_BOOK_NAMES[ref.bookId] || BOOK_META.get(ref.bookId).abbr;
      const key = `${ref.chapter}:${ref.v1}`;
      const label = ref.v1
        ? `${abbr} ${ref.chapter}:${ref.v1}${ref.v2 > ref.v1 ? `–${ref.v2}` : ''}`
        : `${abbr} ${ref.chapter}`;
      if (!bookPassages.has(key)) {
        bookPassages.set(key, { key, label, chapter: ref.chapter, firstVerse: ref.v1, chapters: new Set() });
      }
      bookPassages.get(key).chapters.add(chKey);
    }

    for (const src of PATRISTIC_SOURCES) {
      if (src.re.test(raw)) {
        sourceHitsMap.get(src.id).push(chKey);
      }
    }

    chapters.push({
      id: `${vol.id}/${item.enSlug}`,
      slug: item.enSlug,
      urlSlug: item.enUrlSlug,
      esSlug: item.esSlug,
      esUrlSlug: item.esUrlSlug,
      esPath: `/teologia/${item.volEs}/${item.esUrlSlug}/`,
      code: item.code,
      title: item.title,
      fullTitle: item.fullTitle,
      subtitle: item.subtitle,
      thesis,
      words,
      minutes,
      published: '2026-12-25',
      updated: '2026-12-25',
      file: `/textos/teologia-en/${item.enFile}`,
      sections
    });
  }

  catalogTomos.push({
    id: vol.id,
    esId: vol.esId,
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
  title: 'Systematic Theology of Partial Preterism',
  author: 'Bryan Colmenares',
  updated: 'December 2026',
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
  path.join(EN_ROOT, 'index.json'),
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
      bookName: EN_BOOK_NAMES[bookId] || meta.name,
      abbr: EN_BOOK_ABBR[bookId] || meta.abbr,
      testament: meta.testament === 'AT' ? 'OT' : 'NT',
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
  path.join(EN_ROOT, 'indices.json'),
  `${JSON.stringify({ chapters: chapterDict, scripture: scriptureIndex, sources: sourcesIndex })}\n`,
  'utf8'
);

console.log(
  `English Theology built in public/textos/teologia-en/: ${catalogTomos.length} volumes · ${totalChapters} chapters · ${totalWords.toLocaleString('en-US')} words · ${scriptureIndex.length} books indexed · ${sourcesIndex.length} patristic/historical sources.`
);
