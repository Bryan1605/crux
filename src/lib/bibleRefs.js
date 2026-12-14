import { ALL_BOOKS, BOOK_BY_ID } from '../data/exegesis.js';
import { loadWitnessBook } from './exegesisTexts.js';
import { foldGreek, foldText, tokenizeGreek } from './greek.js';
import { loadHebreoBook } from './hebreoTexts.js';

/**
 * Mapa de alias comunes (abreviaturas y nombres completos) → id canónico en `ALL_BOOKS`.
 */
const EXTRA_ALIASES = {
  gen: 'genesis', gn: 'genesis',
  ex: 'exodo', exo: 'exodo', exod: 'exodo',
  lv: 'levitico', lev: 'levitico',
  nm: 'numeros', num: 'numeros',
  dt: 'deuteronomio', deut: 'deuteronomio',
  jos: 'josue',
  jue: 'jueces', jz: 'jueces', jc: 'jueces',
  rt: 'rut', rut: 'rut',
  '1 s': '1-samuel', '1 sam': '1-samuel', '1sm': '1-samuel', '1s': '1-samuel', '1 samuel': '1-samuel',
  '2 s': '2-samuel', '2 sam': '2-samuel', '2sm': '2-samuel', '2s': '2-samuel', '2 samuel': '2-samuel',
  '1 r': '1-reyes', '1 re': '1-reyes', '1 rey': '1-reyes', '1r': '1-reyes', '1 reyes': '1-reyes',
  '2 r': '2-reyes', '2 re': '2-reyes', '2 rey': '2-reyes', '2r': '2-reyes', '2 reyes': '2-reyes',
  '1 cr': '1-cronicas', '1 cro': '1-cronicas', '1 cron': '1-cronicas', '1cr': '1-cronicas',
  '2 cr': '2-cronicas', '2 cro': '2-cronicas', '2 cron': '2-cronicas', '2cr': '2-cronicas',
  esd: 'esdras', neh: 'nehemias', est: 'ester',
  job: 'job', jb: 'job',
  sal: 'salmos', sl: 'salmos', salmo: 'salmos', salm: 'salmos',
  pr: 'proverbios', prov: 'proverbios', pv: 'proverbios',
  ec: 'eclesiastes', ecl: 'eclesiastes', qoh: 'eclesiastes',
  cnt: 'cantares', cant: 'cantares', ct: 'cantares', cantar: 'cantares',
  is: 'isaias', isa: 'isaias',
  jer: 'jeremias', jr: 'jeremias',
  lm: 'lamentaciones', lam: 'lamentaciones',
  ez: 'ezequiel', eze: 'ezequiel', ezeq: 'ezequiel',
  dn: 'daniel', dan: 'daniel',
  os: 'oseas', jl: 'joel', joe: 'joel', am: 'amos', abd: 'abdias', jon: 'jonas',
  miq: 'miqueas', mi: 'miqueas', nah: 'nahum', na: 'nahum',
  hab: 'habacuc', sof: 'sofonias', hag: 'hageo', ageo: 'hageo',
  zac: 'zacarias', zc: 'zacarias', mal: 'malaquias', ml: 'malaquias',
  mt: 'mateo', mat: 'mateo',
  mc: 'marcos', mr: 'marcos', mar: 'marcos', marc: 'marcos',
  lc: 'lucas', luc: 'lucas',
  jn: 'juan', jua: 'juan',
  hch: 'hechos', hchh: 'hechos', hech: 'hechos',
  ro: 'romanos', rom: 'romanos', rm: 'romanos',
  '1 co': '1-corintios', '1 cor': '1-corintios', '1 corin': '1-corintios', '1co': '1-corintios', '1cor': '1-corintios',
  '2 co': '2-corintios', '2 cor': '2-corintios', '2 corin': '2-corintios', '2co': '2-corintios', '2cor': '2-corintios',
  ga: 'galatas', gal: 'galatas',
  ef: 'efesios', efes: 'efesios',
  fil: 'filipenses', flp: 'filipenses', filip: 'filipenses',
  col: 'colosenses', colos: 'colosenses',
  '1 ts': '1-tesalonicenses', '1 tes': '1-tesalonicenses', '1 tesal': '1-tesalonicenses', '1ts': '1-tesalonicenses',
  '2 ts': '2-tesalonicenses', '2 tes': '2-tesalonicenses', '2 tesal': '2-tesalonicenses', '2ts': '2-tesalonicenses',
  '1 ti': '1-timoteo', '1 tim': '1-timoteo', '1 timot': '1-timoteo', '1ti': '1-timoteo',
  '2 ti': '2-timoteo', '2 tim': '2-timoteo', '2 timot': '2-timoteo', '2ti': '2-timoteo',
  tit: 'tito', tt: 'tito',
  flm: 'filemon',
  he: 'hebreos', heb: 'hebreos', hebr: 'hebreos',
  stg: 'santiago', stgo: 'santiago', sant: 'santiago', st: 'santiago',
  '1 p': '1-pedro', '1 pe': '1-pedro', '1 ped': '1-pedro', '1 pedr': '1-pedro', '1p': '1-pedro',
  '2 p': '2-pedro', '2 pe': '2-pedro', '2 ped': '2-pedro', '2 pedr': '2-pedro', '2p': '2-pedro',
  '1 jn': '1-juan', '1jn': '1-juan',
  '2 jn': '2-juan', '2jn': '2-juan',
  '3 jn': '3-juan', '3jn': '3-juan',
  jud: 'judas',
  ap: 'apocalipsis', apoc: 'apocalipsis', rev: 'apocalipsis'
};

const ALIAS_MAP = new Map(Object.entries(EXTRA_ALIASES));
for (const b of ALL_BOOKS) {
  ALIAS_MAP.set(foldText(b.name), b.id);
  ALIAS_MAP.set(foldText(b.abbr), b.id);
  ALIAS_MAP.set(b.id, b.id);
}

const SINGLE_CHAPTER_BOOKS = new Set(['abdias', 'filemon', '2-juan', '3-juan', 'judas']);

export function resolveBookId(rawBook) {
  const cleaned = foldText(String(rawBook || ''))
    .replace(/\./g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return null;
  if (ALIAS_MAP.has(cleaned)) return ALIAS_MAP.get(cleaned);
  const compact = cleaned.replace(/\s+/g, '');
  if (ALIAS_MAP.has(compact)) return ALIAS_MAP.get(compact);
  return null;
}

/**
 * Parsea una especificación de versículos (ej. `15`, `14a-16`, `6, 14`, `35, 41-43`, `36ss`).
 */
function parseVerseSpec(specRaw) {
  const cleaned = String(specRaw || '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\s+/g, '')
    .trim();
  if (!cleaned) return null;

  const out = new Set();
  for (const part of cleaned.split(',')) {
    if (!part) continue;
    const ssMatch = /^(\d{1,3})[a-d]?ss\.?$/i.exec(part);
    if (ssMatch) {
      const start = Number(ssMatch[1]);
      if (start < 1) return null;
      for (let v = start; v <= start + 12; v += 1) out.add(v);
      continue;
    }

    const rangeMatch = /^(\d{1,3})[a-d]?-(\d{1,3})[a-d]?$/i.exec(part);
    if (rangeMatch) {
      const a = Number(rangeMatch[1]);
      const b = Number(rangeMatch[2]);
      if (a < 1 || b < a) return null;
      const capped = Math.min(b, a + 25);
      for (let v = a; v <= capped; v += 1) out.add(v);
      continue;
    }

    const singleMatch = /^(\d{1,3})[a-d]?$/i.exec(part);
    if (singleMatch) {
      const n = Number(singleMatch[1]);
      if (n < 1) return null;
      out.add(n);
      continue;
    }

    return null;
  }

  const verses = [...out];
  return verses.length ? verses : null;
}

function stripLeadingPrefix(raw) {
  return String(raw || '')
    .replace(/^(?:(?:cfr?|véase|ver|comp|cp|p\.?\s*ej|ej)\.?\s+)+/i, '')
    .trim();
}

/**
 * Parsea una cita bíblica o abreviatura contextual (`v. 34`, `vv. 19–20`, `cap. 16`,
 * `12:17`, `Mt 24:36–25:46`, `Ez 38–39`, `Dt 32:35, 41–43`, `Jud 14`, `Ap 12`).
 * @param {string} rawText
 * @param {{ bookId?:string, bookName?:string, chapter?:number|null }} [context]
 */
export function parseBibleRef(rawText, context = {}) {
  const original = String(rawText || '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
  if (!original || original.length > 64) return null;

  const raw = stripLeadingPrefix(original);
  if (!raw) return null;

  // 1. Abreviatura de versículos dentro del capítulo actual: `v. 34`, `vv. 19-20`, `vv. 6, 13-17`
  if (context.bookId && context.chapter) {
    const vMatch = /^vv?\.?\s*([0-9][0-9a-d,\-\s]*(?:ss\.?)?)\.?$/i.exec(raw);
    if (vMatch) {
      const verses = parseVerseSpec(vMatch[1]);
      const book = BOOK_BY_ID.get(context.bookId);
      if (verses && book) {
        return {
          bookId: book.id,
          bookName: book.name,
          chapter: context.chapter,
          endChapter: null,
          verses,
          endVerse: null,
          label: original
        };
      }
    }
  }

  // 2. Abreviatura de capítulo dentro del libro actual: `cap. 16`, `caps. 12-13`
  if (context.bookId) {
    const cMatch = /^caps?\.?\s*(\d{1,3})(?:\s*-\s*(\d{1,3}))?\.?$/i.exec(raw);
    if (cMatch) {
      const book = BOOK_BY_ID.get(context.bookId);
      const ch = Number(cMatch[1]);
      const endCh = cMatch[2] ? Number(cMatch[2]) : null;
      if (book && ch >= 1 && ch <= 150) {
        return {
          bookId: book.id,
          bookName: book.name,
          chapter: ch,
          endChapter: endCh && endCh > ch ? endCh : null,
          verses: null,
          endVerse: null,
          label: original
        };
      }
    }
  }

  // 3. Rango entre capítulos o cita capítulo:versículo sin libro cuando existe contexto (`8:2-11:19`, `24:36ss`)
  const sep = context.allowCommaChapterVerse ? '[:,]' : ':';
  if (context.bookId && new RegExp(`^\\d{1,3}${sep}`).test(raw)) {
    const crossBare = new RegExp(`^(\\d{1,3})${sep}(\\d{1,3})[a-d]?\\s*-\\s*(\\d{1,3})${sep}(\\d{1,3})[a-d]?\\.?$`, 'i').exec(raw);
    const book = BOOK_BY_ID.get(context.bookId);
    if (crossBare && book) {
      const c1 = Number(crossBare[1]);
      const v1 = Number(crossBare[2]);
      const c2 = Number(crossBare[3]);
      const v2 = Number(crossBare[4]);
      if (c1 >= 1 && c2 >= c1 && v1 >= 1 && v2 >= 1) {
        return {
          bookId: book.id,
          bookName: book.name,
          chapter: c1,
          endChapter: c2 > c1 ? c2 : null,
          verses: c2 > c1 ? [v1] : parseVerseSpec(`${v1}-${v2}`),
          endVerse: c2 > c1 ? v2 : null,
          label: original
        };
      }
    }

    const simpleBare = new RegExp(`^(\\d{1,3})${sep}([0-9][0-9a-d.,\\-\\s]*(?:ss\\.?)?)\\.?$`, 'i').exec(raw);
    if (simpleBare && book) {
      const ch = Number(simpleBare[1]);
      const verses = parseVerseSpec(context.allowCommaChapterVerse ? simpleBare[2].replace(/\.(?=\d)/g, ',') : simpleBare[2]);
      if (verses && ch >= 1 && ch <= 150) {
        return {
          bookId: book.id,
          bookName: book.name,
          chapter: ch,
          endChapter: null,
          verses,
          endVerse: null,
          label: original
        };
      }
    }
  }

  // 4. Cita con libro explícito + rango intercapítulo (`Mt 24:36-25:46`, `Ez 2:8-3:3`)
  const crossFull = new RegExp(
    `^([1-3]?\\s?[A-Za-zÁÉÍÓÚáéíóúñÑ.]{1,26})\\s+(\\d{1,3})${sep}(\\d{1,3})[a-d]?\\s*-\\s*(\\d{1,3})${sep}(\\d{1,3})[a-d]?\\.?$`,
    'i'
  ).exec(raw);
  if (crossFull) {
    const bookId = resolveBookId(crossFull[1]);
    const book = bookId ? BOOK_BY_ID.get(bookId) : null;
    if (book) {
      const c1 = Number(crossFull[2]);
      const v1 = Number(crossFull[3]);
      const c2 = Number(crossFull[4]);
      const v2 = Number(crossFull[5]);
      if (c1 >= 1 && c2 >= c1 && v1 >= 1 && v2 >= 1) {
        return {
          bookId: book.id,
          bookName: book.name,
          chapter: c1,
          endChapter: c2 > c1 ? c2 : null,
          verses: c2 > c1 ? [v1] : parseVerseSpec(`${v1}-${v2}`),
          endVerse: c2 > c1 ? v2 : null,
          label: original
        };
      }
    }
  }

  // 5. Cita con libro explícito + capítulo:versículos (`Dt 32:35, 41-43`, `2 Tes 2,4`, `Ap 17,9`)
  const fullWithVerses = new RegExp(
    `^([1-3]?\\s?[A-Za-zÁÉÍÓÚáéíóúñÑ.]{1,26})\\s+(\\d{1,3})${sep}([0-9][0-9a-d.,\\-\\s]*(?:ss\\.?)?)\\.?$`,
    'i'
  ).exec(raw);
  if (fullWithVerses) {
    const bookId = resolveBookId(fullWithVerses[1]);
    const book = bookId ? BOOK_BY_ID.get(bookId) : null;
    const ch = Number(fullWithVerses[2]);
    const rawVerseSpec = context.allowCommaChapterVerse
      ? fullWithVerses[3].replace(/\.(?=\d)/g, ',')
      : fullWithVerses[3];
    const verses = parseVerseSpec(rawVerseSpec);
    if (book && verses && ch >= 1 && ch <= 150) {
      return {
        bookId: book.id,
        bookName: book.name,
        chapter: ch,
        endChapter: null,
        verses,
        endVerse: null,
        label: original
      };
    }
  }

  // 6. Cita con libro explícito + capítulo o rango de capítulos (`Ez 38-39`, `Mateo 24`, `Jud 14`)
  const chapOnly = /^([1-3]?\s?[A-Za-zÁÉÍÓÚáéíóúñÑ.]{1,26})\s+(\d{1,3})(?:\s*-\s*(\d{1,3}))?\.?$/i.exec(raw);
  if (chapOnly) {
    const bookId = resolveBookId(chapOnly[1]);
    const book = bookId ? BOOK_BY_ID.get(bookId) : null;
    if (!book) return null;
    const c1 = Number(chapOnly[2]);
    const c2 = chapOnly[3] ? Number(chapOnly[3]) : null;
    if (c1 < 1 || c1 > 150) return null;

    if (!c2 && SINGLE_CHAPTER_BOOKS.has(bookId) && c1 > 1) {
      return {
        bookId: book.id,
        bookName: book.name,
        chapter: 1,
        endChapter: null,
        verses: [c1],
        endVerse: null,
        label: `${book.abbr} ${c1}`
      };
    }

    if (c2 && c2 >= c1 && SINGLE_CHAPTER_BOOKS.has(bookId) && c1 > 1) {
      return {
        bookId: book.id,
        bookName: book.name,
        chapter: 1,
        endChapter: null,
        verses: parseVerseSpec(`${c1}-${c2}`),
        endVerse: null,
        label: original
      };
    }

    return {
      bookId: book.id,
      bookName: book.name,
      chapter: c1,
      endChapter: c2 && c2 > c1 ? c2 : null,
      verses: null,
      endVerse: null,
      label: original
    };
  }

  return null;
}

/**
 * Encuentra citas bíblicas explícitas en texto corrido (fuera de backticks),
 * incluyendo continuaciones tras `;` con el mismo libro (ej. `He 8:13; 9:26`).
 * Exige mayúscula inicial en el nombre del libro para evitar falsos positivos con preposiciones.
 */
const PLAIN_REF_RE =
  /(?<![A-Za-zÁÉÍÓÚáéíóúñÑ0-9])((?:[1-3]\s)?[A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚáéíóúñÑ]{1,22}\.?\s+\d{1,3}(?::\d{1,3}(?:[a-d]|ss\.?)?(?:\s*[-–,]\s*\d{1,3}(?::\d{1,3})?(?:[a-d]|ss\.?)?)*|\s*[–-]\s*\d{1,3})?(?:\s*;\s*\d{1,3}:\d{1,3}(?:[a-d]|ss\.?)?(?:\s*[-–,]\s*\d{1,3}(?::\d{1,3})?(?:[a-d]|ss\.?)?)*)*)/g;

const PLAIN_REF_COMMA_RE =
  /(?<![A-Za-zÁÉÍÓÚáéíóúñÑ0-9])((?:[1-3]\s)?[A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚáéíóúñÑ]{1,22}\.?\s+\d{1,3}(?:[:,]\d{1,3}(?:[a-d]|ss\.?)?(?:(?:\s*[-–]\s*|\.)\d{1,3}(?:[:,]\d{1,3})?(?:[a-d]|ss\.?)?)*|\s*[–-]\s*\d{1,3})?(?:\s*;\s*\d{1,3}[:,]\d{1,3}(?:[a-d]|ss\.?)?(?:(?:\s*[-–]\s*|\.)\d{1,3}(?:[:,]\d{1,3})?(?:[a-d]|ss\.?)?)*)*)/g;

const NUMBERED_BOOK_TAIL_RE =
  /^\s+(?:Timoteo|Tim|Ti|Corintios|Cor|Co|Tesalonicenses|Tes|Ts|Pedro|Ped|Pe|P|Juan|Jn|Samuel|Sam|S|Reyes|Rey|Re|R|Cr[oó]nicas|Cr[oó]n|Cro|Cr|Esdras|Macabeos|Mac)\b/i;

export function findPlainBibleRefs(text, context = {}) {
  const src = String(text || '');
  if (!src || !/\d/.test(src)) return [];

  const re = context.allowCommaChapterVerse ? PLAIN_REF_COMMA_RE : PLAIN_REF_RE;
  const matches = [];
  re.lastIndex = 0;
  let m;
  while ((m = re.exec(src))) {
    const rawGroup = m[1];
    const startIdx = m.index;
    const chunks = rawGroup.split(';');
    let offset = 0;
    let lastBook = null;
    const groupHits = [];

    for (let i = 0; i < chunks.length; i += 1) {
      const chunkRaw = chunks[i];
      const leadingWs = chunkRaw.length - chunkRaw.trimStart().length;
      const trimmed = chunkRaw.trim();
      const ctx = lastBook
        ? { ...context, bookId: lastBook.bookId, bookName: lastBook.bookName }
        : context;
      const parsed = parseBibleRef(trimmed, ctx);

      if (i === 0 && parsed) {
        // Guard 1: un punto tras el nombre completo de un libro (ej. «del Levítico. 1 Timoteo 4»)
        // cierra la oración y no debe enlazar el número de la cita siguiente.
        const dotFull = /^([1-3]?\s?[A-Za-zÁÉÍÓÚáéíóúñÑ]+)\./.exec(trimmed);
        if (dotFull) {
          const bookObj = BOOK_BY_ID.get(parsed.bookId);
          const bareToken = dotFull[1].replace(/^[1-3]\s+/, '');
          if (bookObj && bareToken.length > 4 && foldText(dotFull[1]) === foldText(bookObj.name)) {
            re.lastIndex = startIdx + dotFull[0].length;
            break;
          }
        }
        // Guard 2: no absorber el «1/2/3» de «1 Timoteo», «2 Pedro», etc. como capítulo solo del libro previo.
        if (
          chunks.length === 1 &&
          !parsed.verses &&
          !parsed.endChapter &&
          parsed.chapter >= 1 &&
          parsed.chapter <= 3 &&
          NUMBERED_BOOK_TAIL_RE.test(src.slice(startIdx + rawGroup.length))
        ) {
          const digitAt = /\d+$/.exec(trimmed)?.index;
          if (digitAt != null && digitAt > 0) {
            re.lastIndex = startIdx + leadingWs + digitAt;
            break;
          }
        }
      }

      if (parsed) {
        lastBook = parsed;
        groupHits.push({
          start: startIdx + offset + leadingWs,
          end: startIdx + offset + leadingWs + trimmed.length,
          text: trimmed,
          ref: parsed
        });
      } else if (i === 0) {
        break;
      }
      offset += chunkRaw.length + 1;
    }

    matches.push(...groupHits);
  }
  return matches;
}

/** Limpia marcadores de nota `[a]` en el texto NTV para lectura corrida. */
export function cleanNtvText(text) {
  return String(text || '')
    .replace(/\[[a-z]{1,2}\]/g, '')
    .replace(/\s+([,.;:?!»])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/** Convierte un verso del Codex Sinaiticus (`§0`, `‹θϲ›`) a texto legible limpio sin ruido del aparato. */
export function cleanCodexText(grc) {
  const tokens = tokenizeGreek(grc || '');
  let out = '';
  for (const tk of tokens) {
    if (tk.k === 'sigil' || tk.k === 'mark') continue;
    if (tk.k === 'w') out += tk.plain;
    else out += tk.v;
  }
  return out
    .replace(/[·˙]/g, ' · ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/** Convierte los tokens hebreos/arameos WLC en una cadena legible RTL. */
export function formatHebrewTokens(tokens = []) {
  let out = '';
  for (const tok of tokens) {
    if (typeof tok === 'string') {
      if (tok === '־') {
        out = out.trimEnd() + '־';
      } else if (tok === '׃' || tok === '׀') {
        out = out.trimEnd() + tok + ' ';
      } else {
        out += tok + ' ';
      }
    } else if (tok && typeof tok === 'object') {
      if (tok.p) continue;
      const word = tok.q || tok.a || tok.k || '';
      if (typeof word === 'string' && word) out += word + ' ';
      else if (tok.a === 1 && tok.q) out += tok.q + ' ';
    }
  }
  return out.trim();
}

/**
 * Carga el pasaje en español NTV y en el idioma original disponible (Codex Sinaiticus
 * griego o WLC hebreo/arameo para el AT), incluyendo rangos intercapítulo.
 */
export async function loadPassageData(ref) {
  const book = BOOK_BY_ID.get(ref.bookId);
  if (!book) throw new Error('Libro no encontrado');

  const ntvPromise = book.ntv !== false
    ? loadWitnessBook('ntv', book.id).catch(() => null)
    : Promise.resolve(null);

  const codexPromise = book.codexNo
    ? loadWitnessBook('codex', book.id).catch(() => null)
    : Promise.resolve(null);

  const hebrewPromise = book.testament === 'AT'
    ? loadHebreoBook(book.id).catch(() => null)
    : Promise.resolve(null);

  const [ntvBook, codexBook, hebrewBook] = await Promise.all([ntvPromise, codexPromise, hebrewPromise]);

  const buildItems = (chNum, verseList, includeChapterPrefix) => {
    const ntvCh = ntvBook?.chapters?.find(c => c.num === chNum) || null;
    const codexCh = codexBook?.chapters?.find(c => c.num === chNum) || null;
    const hebrewCh = hebrewBook?.chapters?.find(c => c.num === chNum) || null;
    const nums = verseList && verseList.length
      ? verseList
      : (ntvCh?.verses || codexCh?.verses || hebrewCh?.verses || []).map(v => v.n);

    return nums
      .map(num => {
        const nv = ntvCh?.verses?.find(v => v.n === num);
        const cv = codexCh?.verses?.find(v => v.n === num);
        const hv = hebrewCh?.verses?.find(v => v.n === num);
        return {
          n: num,
          label: includeChapterPrefix ? `${chNum}:${num}` : String(num),
          ntv: nv ? cleanNtvText(nv.text) : '',
          grc: cv ? cleanCodexText(cv.grc) : '',
          heb: hv ? formatHebrewTokens(hv.t) : ''
        };
      })
      .filter(item => item.ntv || item.grc || item.heb);
  };

  let items = [];
  if (ref.endChapter && ref.endVerse) {
    // Rango de versículos cruzado entre capítulos (p. ej. Mt 24:36-25:46)
    const startV = ref.verses?.[0] || 1;
    const ch1Ref = ntvBook?.chapters?.find(c => c.num === ref.chapter)
      || codexBook?.chapters?.find(c => c.num === ref.chapter)
      || hebrewBook?.chapters?.find(c => c.num === ref.chapter);
    const ch1Verses = (ch1Ref?.verses || [])
      .map(v => v.n)
      .filter(n => n >= startV)
      .slice(0, 18);
    items.push(...buildItems(ref.chapter, ch1Verses, true));

    const ch2Verses = [];
    for (let v = 1; v <= Math.min(ref.endVerse, 18); v += 1) ch2Verses.push(v);
    items.push(...buildItems(ref.endChapter, ch2Verses, true));
  } else {
    items = buildItems(ref.chapter, ref.verses, false);
  }

  return {
    book,
    chapter: ref.chapter,
    hasNtv: items.some(i => i.ntv),
    hasGreek: items.some(i => i.grc),
    hasHebrew: items.some(i => i.heb),
    notice: book.notice || null,
    items,
    foldGreekKey: items[0]?.grc ? foldGreek(items[0].grc).slice(0, 24) : ''
  };
}
