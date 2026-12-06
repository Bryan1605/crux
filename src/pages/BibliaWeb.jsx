import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import autor from '../../content/autor.json';
import JsonLd from '../components/JsonLd';
import { BIBLE_BOOKS } from '../data/exegesis';
import { assetUrl } from '../lib/assets';
import { ogImageForRoute } from '../lib/og';
import { breadcrumbSchema, pageGraphSchema } from '../lib/schema';
import { SITE_URL, useSeo, useSite } from '../lib/site';
import { webBibleSeo } from '../lib/webBibleSeo';

import './BibliaWeb.css';

const PAPER_KEY = 'crux.webbible.paper';
const FONT_KEY = 'crux.webbible.size';
const FS_MIN = 15;
const FS_MAX = 25;

const THEMES = [
  { id: 'dark', label: 'Night' },
  { id: 'light', label: 'Light' },
  { id: 'sepia', label: 'Sepia' }
];

const EN_NAME_MAP = {
  genesis: ['Genesis', 'Gen'],
  exodo: ['Exodus', 'Exod'],
  levitico: ['Leviticus', 'Lev'],
  numeros: ['Numbers', 'Num'],
  deuteronomio: ['Deuteronomy', 'Deut'],
  josue: ['Joshua', 'Josh'],
  jueces: ['Judges', 'Judg'],
  rut: ['Ruth', 'Ruth'],
  '1-samuel': ['1 Samuel', '1 Sam'],
  '2-samuel': ['2 Samuel', '2 Sam'],
  '1-reyes': ['1 Kings', '1 Kgs'],
  '2-reyes': ['2 Kings', '2 Kgs'],
  '1-cronicas': ['1 Chronicles', '1 Chr'],
  '2-cronicas': ['2 Chronicles', '2 Chr'],
  esdras: ['Ezra', 'Ezra'],
  nehemias: ['Nehemiah', 'Neh'],
  ester: ['Esther', 'Esth'],
  job: ['Job', 'Job'],
  salmos: ['Psalms', 'Ps'],
  proverbios: ['Proverbs', 'Prov'],
  eclesiastes: ['Ecclesiastes', 'Eccl'],
  cantares: ['Song of Solomon', 'Song'],
  isaias: ['Isaiah', 'Isa'],
  jeremias: ['Jeremiah', 'Jer'],
  lamentaciones: ['Lamentations', 'Lam'],
  ezequiel: ['Ezekiel', 'Ezek'],
  daniel: ['Daniel', 'Dan'],
  oseas: ['Hosea', 'Hos'],
  joel: ['Joel', 'Joel'],
  amos: ['Amos', 'Amos'],
  abdias: ['Obadiah', 'Obad'],
  jonas: ['Jonah', 'Jonah'],
  miqueas: ['Micah', 'Mic'],
  nahum: ['Nahum', 'Nah'],
  habacuc: ['Habakkuk', 'Hab'],
  sofonias: ['Zephaniah', 'Zeph'],
  hageo: ['Haggai', 'Hag'],
  zacarias: ['Zechariah', 'Zech'],
  malaquias: ['Malachi', 'Mal'],
  mateo: ['Matthew', 'Matt'],
  marcos: ['Mark', 'Mark'],
  lucas: ['Luke', 'Luke'],
  juan: ['John', 'John'],
  hechos: ['Acts', 'Acts'],
  romanos: ['Romans', 'Rom'],
  '1-corintios': ['1 Corinthians', '1 Cor'],
  '2-corintios': ['2 Corinthians', '2 Cor'],
  galatas: ['Galatians', 'Gal'],
  efesios: ['Ephesians', 'Eph'],
  filipenses: ['Philippians', 'Phil'],
  colosenses: ['Colossians', 'Col'],
  '1-tesalonicenses': ['1 Thessalonians', '1 Thess'],
  '2-tesalonicenses': ['2 Thessalonians', '2 Thess'],
  '1-timoteo': ['1 Timothy', '1 Tim'],
  '2-timoteo': ['2 Timothy', '2 Tim'],
  tito: ['Titus', 'Titus'],
  filemon: ['Philemon', 'Phlm'],
  hebreos: ['Hebrews', 'Heb'],
  santiago: ['James', 'Jas'],
  '1-pedro': ['1 Peter', '1 Pet'],
  '2-pedro': ['2 Peter', '2 Pet'],
  '1-juan': ['1 John', '1 John'],
  '2-juan': ['2 John', '2 John'],
  '3-juan': ['3 John', '3 John'],
  judas: ['Jude', 'Jude'],
  apocalipsis: ['Revelation', 'Rev']
};

const WEB_BOOKS = BIBLE_BOOKS.map(b => {
  const [enName, enAbbr] = EN_NAME_MAP[b.id] || [b.name, b.abbr];
  return {
    ...b,
    enName,
    enAbbr,
    enTestament: b.testament === 'AT' ? 'OT' : 'NT'
  };
});

const BOOK_RESOLVE = new Map();
for (const b of WEB_BOOKS) {
  BOOK_RESOLVE.set(b.id, b);
  BOOK_RESOLVE.set(b.enName.toLowerCase(), b);
  BOOK_RESOLVE.set(b.enName.toLowerCase().replace(/\s+/g, '-'), b);
  BOOK_RESOLVE.set(b.enName.toLowerCase().replace(/\s+/g, ''), b);
  BOOK_RESOLVE.set(b.enAbbr.toLowerCase().replace(/\s+/g, ''), b);
}

function parseVerseSet(raw) {
  const s = String(raw || '').trim();
  if (!s) return new Set();
  const out = new Set();
  for (const part of s.split(',')) {
    const mRange = /^(\d{1,3})\s*[-–]\s*(\d{1,3})$/.exec(part.trim());
    if (mRange) {
      const a = Number(mRange[1]);
      const b = Number(mRange[2]);
      for (let v = a; v <= Math.min(b, a + 40); v += 1) out.add(v);
      continue;
    }
    const single = Number(part.trim());
    if (Number.isFinite(single) && single > 0) out.add(single);
  }
  return out;
}

function readStored(key, fallback) {
  try {
    return window.localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

export default function BibliaWeb() {
  const site = useSite();
  const [params, setParams] = useSearchParams();

  const rawBookParam = String(params.get('book') || params.get('libro') || 'juan').toLowerCase().trim();
  const activeBook = BOOK_RESOLVE.get(rawBookParam) || WEB_BOOKS.find(b => b.id === 'juan') || WEB_BOOKS[0];
  const requestedCap = Math.max(1, Number(params.get('ch') || params.get('cap')) || 1);
  const vParam = params.get('v') || '';
  const highlightSet = useMemo(() => parseVerseSet(vParam), [vParam]);

  const [theme, setTheme] = useState(() => readStored(PAPER_KEY, 'dark'));
  const [fontSize, setFontSize] = useState(() => {
    const n = Number(readStored(FONT_KEY, '18'));
    return Number.isFinite(n) && n >= FS_MIN && n <= FS_MAX ? n : 18;
  });
  const [bookState, setBookState] = useState({ status: 'loading', data: null });

  const seo = useMemo(() => webBibleSeo(site.marca.nombre), [site.marca.nombre]);
  const ogImg = ogImageForRoute('/en/bible');

  useSeo({
    ...seo,
    type: 'website',
    lang: 'en',
    ogImage: ogImg
  });

  useEffect(() => {
    const prev = document.documentElement.lang;
    document.documentElement.lang = 'en';
    return () => {
      document.documentElement.lang = prev || 'es';
    };
  }, []);

  const crumbs = useMemo(
    () => [
      { label: 'Home', to: '/en/apologetics/shincheonji/' },
      { label: 'World English Bible', to: '/en/bible/', current: true }
    ],
    []
  );

  const jsonLd = useMemo(
    () =>
      pageGraphSchema({
        site,
        autor,
        lang: 'en',
        extra: [breadcrumbSchema(crumbs, `${SITE_URL}/en/bible/`)]
      }),
    [site, crumbs]
  );

  useEffect(() => {
    let alive = true;
    setBookState({ status: 'loading', data: null });
    fetch(assetUrl(`/textos/web/${activeBook.id}.json`))
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(data => {
        if (alive) setBookState({ status: 'ok', data });
      })
      .catch(() => {
        if (alive) setBookState({ status: 'error', data: null });
      });
    return () => {
      alive = false;
    };
  }, [activeBook.id]);

  const chapters = bookState.data?.chapters || [];
  const activeChapter =
    chapters.find(c => c.num === requestedCap) || chapters[0] || null;
  const chNum = activeChapter?.num || requestedCap;

  // Scroll to highlighted verse when chapter loads
  useEffect(() => {
    if (bookState.status !== 'ok' || !highlightSet.size) return;
    const first = [...highlightSet][0];
    const timer = window.setTimeout(() => {
      const el = document.getElementById(`web-v-${first}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [bookState.status, activeBook.id, chNum, highlightSet]);

  const selectBook = useCallback(
    nextId => {
      setParams({ book: nextId, ch: '1' });
      window.scrollTo({ top: 0 });
    },
    [setParams]
  );

  const selectChapter = useCallback(
    nextCh => {
      setParams({ book: activeBook.id, ch: String(nextCh) });
      window.scrollTo({ top: 0 });
    },
    [activeBook.id, setParams]
  );

  const changeTheme = id => {
    setTheme(id);
    try {
      window.localStorage.setItem(PAPER_KEY, id);
    } catch {
      /* private mode */
    }
  };

  const changeSize = delta => {
    setFontSize(prev => {
      const next = Math.min(FS_MAX, Math.max(FS_MIN, prev + delta));
      try {
        window.localStorage.setItem(FONT_KEY, String(next));
      } catch {
        /* private mode */
      }
      return next;
    });
  };

  const otBooks = useMemo(() => WEB_BOOKS.filter(b => b.enTestament === 'OT'), []);
  const ntBooks = useMemo(() => WEB_BOOKS.filter(b => b.enTestament === 'NT'), []);

  const bookIdx = WEB_BOOKS.findIndex(b => b.id === activeBook.id);
  const prevChapterTarget =
    chNum > 1
      ? { book: activeBook.id, ch: chNum - 1, label: `${activeBook.enAbbr} ${chNum - 1}` }
      : bookIdx > 0
        ? { book: WEB_BOOKS[bookIdx - 1].id, ch: 1, label: WEB_BOOKS[bookIdx - 1].enName }
        : null;
  const nextChapterTarget =
    chapters.length && chNum < chapters.length
      ? { book: activeBook.id, ch: chNum + 1, label: `${activeBook.enAbbr} ${chNum + 1}` }
      : bookIdx >= 0 && bookIdx < WEB_BOOKS.length - 1
        ? { book: WEB_BOOKS[bookIdx + 1].id, ch: 1, label: WEB_BOOKS[bookIdx + 1].enName }
        : null;

  const codexUrl = activeBook.codexNo
    ? `https://www.codexsinaiticus.org/en/manuscript.aspx?book=${activeBook.codexNo}&chapter=${chNum}&verse=${[...highlightSet][0] || 1}`
    : null;

  return (
    <main id="main" className={`wb-page wb-theme--${theme}`}>
      <JsonLd data={jsonLd} />

      <div className="container wb-shell">
        <div className="wb-topbar">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/en/apologetics/shincheonji/">English Study</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">World English Bible</span>
          </nav>

          <div className="wb-lang-switch" aria-label="Switch language">
            <Link to={`/biblia/ntv?libro=${activeBook.id}&cap=${chNum}`}>ES (NTV)</Link>
            <span aria-hidden="true">|</span>
            <span className="is-current" aria-current="true">EN (WEB)</span>
          </div>
        </div>

        <header className="wb-head">
          <p className="wb-eyebrow">Public Domain · 66 Books (39 OT + 27 NT)</p>
          <h1>
            {activeBook.enName} {chNum}
          </h1>
          <p className="wb-lead">
            World English Bible (WEB) — modern English translation directly verified alongside the
            4th-century Codex Sinaiticus Greek manuscript where preserved.
          </p>
        </header>

        <section className="wb-controls" aria-label="Bible navigation and reading settings">
          <div className="wb-selects">
            <label className="wb-field">
              <span>Book</span>
              <select
                value={activeBook.id}
                onChange={e => selectBook(e.target.value)}
                aria-label="Select Bible book"
              >
                <optgroup label="Old Testament (39)">
                  {otBooks.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.enName}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="New Testament (27)">
                  {ntBooks.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.enName}
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>

            <label className="wb-field">
              <span>Chapter</span>
              <select
                value={chNum}
                onChange={e => selectChapter(Number(e.target.value))}
                aria-label="Select chapter"
              >
                {(chapters.length ? chapters : [{ num: chNum }]).map(c => (
                  <option key={c.num} value={c.num}>
                    Chapter {c.num}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="wb-tools">
            <div className="wb-themes" role="group" aria-label="Reading theme">
              {THEMES.map(t => (
                <button
                  key={t.id}
                  type="button"
                  className={`wb-btn${theme === t.id ? ' is-active' : ''}`}
                  aria-pressed={theme === t.id}
                  onClick={() => changeTheme(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="wb-sizes" role="group" aria-label="Font size">
              <button
                type="button"
                className="wb-btn"
                disabled={fontSize <= FS_MIN}
                onClick={() => changeSize(-1)}
                aria-label="Decrease font size: A−"
              >
                A−
              </button>
              <button
                type="button"
                className="wb-btn"
                disabled={fontSize >= FS_MAX}
                onClick={() => changeSize(1)}
                aria-label="Increase font size: A+"
              >
                A+
              </button>
            </div>
          </div>
        </section>

        <article className="wb-folio" style={{ '--wb-fs': `${fontSize}px` }}>
          {bookState.status === 'loading' && (
            <p className="wb-state" role="status">
              Loading {activeBook.enName}…
            </p>
          )}
          {bookState.status === 'error' && (
            <p className="wb-state" role="alert">
              Could not load this chapter. Please refresh and try again.
            </p>
          )}
          {bookState.status === 'ok' && activeChapter && (
            <>
              <div className="wb-folio__meta">
                <span>
                  {activeBook.enName} · Chapter {chNum} of {chapters.length}
                </span>
                {codexUrl && (
                  <a href={codexUrl} target="_blank" rel="noopener noreferrer">
                    Inspect Codex Sinaiticus manuscript ↗
                  </a>
                )}
              </div>

              <ol className="wb-verses">
                {activeChapter.verses.map(v => {
                  const isMarked = highlightSet.has(v.n);
                  return (
                    <li
                      key={v.n}
                      id={`web-v-${v.n}`}
                      className={`wb-verse${isMarked ? ' is-highlighted' : ''}`}
                    >
                      <span className="wb-vnum">{v.n}</span>
                      <span className="wb-vtext">{v.text}</span>
                    </li>
                  );
                })}
              </ol>
            </>
          )}
        </article>

        <nav className="wb-pager" aria-label="Chapter navigation">
          {prevChapterTarget ? (
            <button
              type="button"
              className="btn btn--ghost wb-pager__btn"
              onClick={() => {
                setParams({ book: prevChapterTarget.book, ch: String(prevChapterTarget.ch) });
                window.scrollTo({ top: 0 });
              }}
            >
              ← {prevChapterTarget.label}
            </button>
          ) : (
            <span />
          )}

          {nextChapterTarget && (
            <button
              type="button"
              className="btn btn--primary wb-pager__btn"
              onClick={() => {
                setParams({ book: nextChapterTarget.book, ch: String(nextChapterTarget.ch) });
                window.scrollTo({ top: 0 });
              }}
            >
              {nextChapterTarget.label} →
            </button>
          )}
        </nav>

        <p className="wb-credit">
          Scripture text: World English Bible (WEB), Public Domain. Cross-referenced with Crux’s{' '}
          <Link to="/en/apologetics/shincheonji/">100 Questions with the Bible</Link>.
        </p>
      </div>
    </main>
  );
}
