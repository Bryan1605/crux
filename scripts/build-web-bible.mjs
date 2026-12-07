/**
 * Descarga y normaliza los 66 libros de la World English Bible (WEB, Dominio Público)
 * desde TehShrike/world-english-bible en `public/textos/web/`.
 *
 * Uso:
 *   npm run web:build
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { BIBLE_BOOKS } from '../src/data/exegesis.js';
import { buildWebSearch } from './build-web-search.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'public', 'textos', 'web');
const BASE_URL = 'https://raw.githubusercontent.com/TehShrike/world-english-bible/master/json';

const WEB_BOOK_META = {
  genesis: { slug: 'genesis', enName: 'Genesis', enAbbr: 'Gen' },
  exodo: { slug: 'exodus', enName: 'Exodus', enAbbr: 'Exod' },
  levitico: { slug: 'leviticus', enName: 'Leviticus', enAbbr: 'Lev' },
  numeros: { slug: 'numbers', enName: 'Numbers', enAbbr: 'Num' },
  deuteronomio: { slug: 'deuteronomy', enName: 'Deuteronomy', enAbbr: 'Deut' },
  josue: { slug: 'joshua', enName: 'Joshua', enAbbr: 'Josh' },
  jueces: { slug: 'judges', enName: 'Judges', enAbbr: 'Judg' },
  rut: { slug: 'ruth', enName: 'Ruth', enAbbr: 'Ruth' },
  '1-samuel': { slug: '1samuel', enName: '1 Samuel', enAbbr: '1 Sam' },
  '2-samuel': { slug: '2samuel', enName: '2 Samuel', enAbbr: '2 Sam' },
  '1-reyes': { slug: '1kings', enName: '1 Kings', enAbbr: '1 Kgs' },
  '2-reyes': { slug: '2kings', enName: '2 Kings', enAbbr: '2 Kgs' },
  '1-cronicas': { slug: '1chronicles', enName: '1 Chronicles', enAbbr: '1 Chr' },
  '2-cronicas': { slug: '2chronicles', enName: '2 Chronicles', enAbbr: '2 Chr' },
  esdras: { slug: 'ezra', enName: 'Ezra', enAbbr: 'Ezra' },
  nehemias: { slug: 'nehemiah', enName: 'Nehemiah', enAbbr: 'Neh' },
  ester: { slug: 'esther', enName: 'Esther', enAbbr: 'Esth' },
  job: { slug: 'job', enName: 'Job', enAbbr: 'Job' },
  salmos: { slug: 'psalms', enName: 'Psalms', enAbbr: 'Ps' },
  proverbios: { slug: 'proverbs', enName: 'Proverbs', enAbbr: 'Prov' },
  eclesiastes: { slug: 'ecclesiastes', enName: 'Ecclesiastes', enAbbr: 'Eccl' },
  cantares: { slug: 'songofsolomon', enName: 'Song of Solomon', enAbbr: 'Song' },
  isaias: { slug: 'isaiah', enName: 'Isaiah', enAbbr: 'Isa' },
  jeremias: { slug: 'jeremiah', enName: 'Jeremiah', enAbbr: 'Jer' },
  lamentaciones: { slug: 'lamentations', enName: 'Lamentations', enAbbr: 'Lam' },
  ezequiel: { slug: 'ezekiel', enName: 'Ezekiel', enAbbr: 'Ezek' },
  daniel: { slug: 'daniel', enName: 'Daniel', enAbbr: 'Dan' },
  oseas: { slug: 'hosea', enName: 'Hosea', enAbbr: 'Hos' },
  joel: { slug: 'joel', enName: 'Joel', enAbbr: 'Joel' },
  amos: { slug: 'amos', enName: 'Amos', enAbbr: 'Amos' },
  abdias: { slug: 'obadiah', enName: 'Obadiah', enAbbr: 'Obad' },
  jonas: { slug: 'jonah', enName: 'Jonah', enAbbr: 'Jonah' },
  miqueas: { slug: 'micah', enName: 'Micah', enAbbr: 'Mic' },
  nahum: { slug: 'nahum', enName: 'Nahum', enAbbr: 'Nah' },
  habacuc: { slug: 'habakkuk', enName: 'Habakkuk', enAbbr: 'Hab' },
  sofonias: { slug: 'zephaniah', enName: 'Zephaniah', enAbbr: 'Zeph' },
  hageo: { slug: 'haggai', enName: 'Haggai', enAbbr: 'Hag' },
  zacarias: { slug: 'zechariah', enName: 'Zechariah', enAbbr: 'Zech' },
  malaquias: { slug: 'malachi', enName: 'Malachi', enAbbr: 'Mal' },
  mateo: { slug: 'matthew', enName: 'Matthew', enAbbr: 'Matt' },
  marcos: { slug: 'mark', enName: 'Mark', enAbbr: 'Mark' },
  lucas: { slug: 'luke', enName: 'Luke', enAbbr: 'Luke' },
  juan: { slug: 'john', enName: 'John', enAbbr: 'John' },
  hechos: { slug: 'acts', enName: 'Acts', enAbbr: 'Acts' },
  romanos: { slug: 'romans', enName: 'Romans', enAbbr: 'Rom' },
  '1-corintios': { slug: '1corinthians', enName: '1 Corinthians', enAbbr: '1 Cor' },
  '2-corintios': { slug: '2corinthians', enName: '2 Corinthians', enAbbr: '2 Cor' },
  galatas: { slug: 'galatians', enName: 'Galatians', enAbbr: 'Gal' },
  efesios: { slug: 'ephesians', enName: 'Ephesians', enAbbr: 'Eph' },
  filipenses: { slug: 'philippians', enName: 'Philippians', enAbbr: 'Phil' },
  colosenses: { slug: 'colossians', enName: 'Colossians', enAbbr: 'Col' },
  '1-tesalonicenses': { slug: '1thessalonians', enName: '1 Thessalonians', enAbbr: '1 Thess' },
  '2-tesalonicenses': { slug: '2thessalonians', enName: '2 Thessalonians', enAbbr: '2 Thess' },
  '1-timoteo': { slug: '1timothy', enName: '1 Timothy', enAbbr: '1 Tim' },
  '2-timoteo': { slug: '2timothy', enName: '2 Timothy', enAbbr: '2 Tim' },
  tito: { slug: 'titus', enName: 'Titus', enAbbr: 'Titus' },
  filemon: { slug: 'philemon', enName: 'Philemon', enAbbr: 'Phlm' },
  hebreos: { slug: 'hebrews', enName: 'Hebrews', enAbbr: 'Heb' },
  santiago: { slug: 'james', enName: 'James', enAbbr: 'Jas' },
  '1-pedro': { slug: '1peter', enName: '1 Peter', enAbbr: '1 Pet' },
  '2-pedro': { slug: '2peter', enName: '2 Peter', enAbbr: '2 Pet' },
  '1-juan': { slug: '1john', enName: '1 John', enAbbr: '1 John' },
  '2-juan': { slug: '2john', enName: '2 John', enAbbr: '2 John' },
  '3-juan': { slug: '3john', enName: '3 John', enAbbr: '3 John' },
  judas: { slug: 'jude', enName: 'Jude', enAbbr: 'Jude' },
  apocalipsis: { slug: 'revelation', enName: 'Revelation', enAbbr: 'Rev' }
};

function convertBook(book, rawItems) {
  const meta = WEB_BOOK_META[book.id];
  const chapMap = new Map();

  for (const item of rawItems) {
    if (item.type !== 'paragraph text' && item.type !== 'line text') continue;
    const chNum = Number(item.chapterNumber);
    const vNum = Number(item.verseNumber);
    const chunk = String(item.value || '').replace(/\s+/g, ' ').trim();
    if (!chNum || !vNum || !chunk) continue;

    if (!chapMap.has(chNum)) chapMap.set(chNum, new Map());
    const vMap = chapMap.get(chNum);
    vMap.set(vNum, vMap.has(vNum) ? `${vMap.get(vNum)} ${chunk}` : chunk);
  }

  const chapters = [...chapMap.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([num, vMap]) => ({
      num,
      verses: [...vMap.entries()]
        .sort((a, b) => a[0] - b[0])
        .map(([n, text]) => ({ n, text: text.replace(/\s+/g, ' ').trim() }))
    }));

  if (!chapters.length) {
    throw new Error(`Sin capítulos extraídos para ${book.id}`);
  }

  return {
    id: book.id,
    enSlug: meta.slug,
    enName: meta.enName,
    enAbbr: meta.enAbbr,
    esName: book.name,
    testament: book.testament === 'AT' ? 'OT' : 'NT',
    codexNo: book.codexNo || null,
    chapters
  };
}

async function run() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const indexBooks = [];
  let totalVerses = 0;

  for (const book of BIBLE_BOOKS) {
    const meta = WEB_BOOK_META[book.id];
    if (!meta) throw new Error(`Falta mapeo WEB para ${book.id}`);

    const url = `${BASE_URL}/${meta.slug}.json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status} al descargar ${url}`);
    const rawItems = await res.json();
    const out = convertBook(book, rawItems);
    const verseCount = out.chapters.reduce((acc, c) => acc + c.verses.length, 0);
    totalVerses += verseCount;

    fs.writeFileSync(path.join(OUT_DIR, `${book.id}.json`), JSON.stringify(out), 'utf8');
    indexBooks.push({
      id: out.id,
      enSlug: out.enSlug,
      enName: out.enName,
      enAbbr: out.enAbbr,
      esName: out.esName,
      testament: out.testament,
      codexNo: out.codexNo,
      chaptersCount: out.chapters.length,
      versesCount: verseCount
    });
  }

  fs.writeFileSync(
    path.join(OUT_DIR, 'index.json'),
    JSON.stringify({
      translation: 'World English Bible (WEB)',
      license: 'Public Domain',
      booksCount: indexBooks.length,
      totalVerses,
      books: indexBooks
    }, null, 2),
    'utf8'
  );

  console.log(`✓ World English Bible: ${indexBooks.length} libros, ${totalVerses} versículos escritos en public/textos/web/`);
  buildWebSearch();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
