import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import autor from '../../content/autor.json';
import BibleSearch from '../components/BibleSearch';
import JsonLd from '../components/JsonLd';
import ReaderMenu from '../components/ReaderMenu';
import { BIBLE_BOOKS } from '../data/exegesis';
import { assetUrl } from '../lib/assets';
import { buildRecords } from '../lib/bibleSearch';
import { ogImageForRoute } from '../lib/og';
import { breadcrumbSchema, pageGraphSchema } from '../lib/schema';
import { hasSelection } from '../lib/selection';
import { SITE_URL, useSeo, useSite } from '../lib/site';
import { webBibleSeo } from '../lib/webBibleSeo';

import './Biblia.css';
import './Exegesis.css';
import './BibliaWeb.css';

const FS_MIN = 15;
const FS_MAX = 26;
const KEYS = {
  size: 'crux.web.letra',
  theme: 'crux.web.papel',
  view: 'crux.web.vista'
};

const THEMES = [
  { id: 'claro', label: 'Light paper', glyph: '☀' },
  { id: 'sepia', label: 'Sepia paper', glyph: '◐' },
  { id: 'noche', label: 'Night paper', glyph: '☾' }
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

const WEB_BOOKS = BIBLE_BOOKS.filter(b => b.id in EN_NAME_MAP).map(b => {
  const [enName, enAbbr] = EN_NAME_MAP[b.id];
  return {
    ...b,
    enName,
    enAbbr,
    enTestament: b.testament === 'AT' ? 'OT' : 'NT'
  };
});

const WEB_BY_ID = new Map(WEB_BOOKS.map(b => [b.id, b]));
const WEB_SEARCH_BOOKS = {
  AT: WEB_BOOKS.filter(b => b.testament === 'AT').map(b => ({ id: b.id, name: b.enName, order: b.order })),
  NT: WEB_BOOKS.filter(b => b.testament === 'NT').map(b => ({ id: b.id, name: b.enName, order: b.order }))
};

const BOOK_RESOLVE = new Map();
for (const b of WEB_BOOKS) {
  BOOK_RESOLVE.set(b.id, b);
  BOOK_RESOLVE.set(b.enName.toLowerCase(), b);
  BOOK_RESOLVE.set(b.enName.toLowerCase().replace(/\s+/g, '-'), b);
  BOOK_RESOLVE.set(b.enName.toLowerCase().replace(/\s+/g, ''), b);
  BOOK_RESOLVE.set(b.enAbbr.toLowerCase().replace(/\s+/g, ''), b);
}

const read = (key, fallback) => {
  try {
    return window.localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
};

const write = (key, value) => {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    /* private mode */
  }
};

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

function LayoutGlyph({ two }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <rect x="1" y="2" width="14" height="12" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
      {two ? <line x1="8" y1="2" x2="8" y2="14" stroke="currentColor" strokeWidth="1.3" /> : null}
    </svg>
  );
}

function loadWebSearchIndex(scopeId) {
  const file = scopeId === 'AT' ? 'buscar-at.json' : 'buscar-nt.json';
  return fetch(assetUrl(`/textos/web/${file}`)).then(res => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  });
}

function WebGrid({ book, chapter, selectedSet, onSelect, size, gridRef }) {
  return (
    <section
      className="exg-grid exg-grid--1 ntv-grid"
      style={{ '--exg-fs': `${size}px` }}
      aria-label={`Verse-by-verse reading of ${book.enName} ${chapter.num}`}
    >
      <div className="exg-grid__body" ref={gridRef}>
        <header className="exg-grid__head">
          <div className="exg-grid__gutter" aria-hidden="true" />
          <div className="exg-grid__witness exg-grid__witness--ntv">
            <b>World English Bible</b>
            <span>
              {book.enName} {chapter.num} · {chapter.verses.length} verses · Public Domain
            </span>
          </div>
        </header>

        {chapter.verses.map(v => {
          const isActive = selectedSet.has(v.n);
          return (
            <div
              key={v.n}
              id={`v${v.n}`}
              data-v={v.n}
              className={`exg-row${isActive ? ' is-active' : ''}`}
              onClick={() => {
                if (!hasSelection()) onSelect(v.n);
              }}
            >
              <div className="exg-row__gutter">
                <button
                  type="button"
                  className="exg-row__n"
                  aria-label={`Verse ${v.n}`}
                  onClick={event => {
                    event.stopPropagation();
                    onSelect(v.n);
                  }}
                >
                  {v.n}
                </button>
              </div>

              <div className="exg-row__cell exg-row__cell--ntv">
                <span className="exg-cell__tag" aria-hidden="true">
                  WEB
                </span>
                <span>{v.text}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function WebPageText({ verses, activeSet, onSelect }) {
  return (
    <>
      {verses.map(v => (
        <div
          key={v.n}
          id={`v${v.n}`}
          data-v={v.n}
          className={`ntv-vs${activeSet.has(v.n) ? ' is-active' : ''}`}
        >
          <p
            onClick={() => {
              if (!hasSelection()) onSelect(v.n);
            }}
          >
            <button
              type="button"
              className="ntv-v"
              aria-label={`Verse ${v.n}`}
              onClick={event => {
                event.stopPropagation();
                onSelect(v.n);
              }}
            >
              {v.n}
            </button>
            <span>{v.text}</span>
          </p>
        </div>
      ))}
    </>
  );
}

export default function BibliaWeb() {
  const site = useSite();
  const [params, setParams] = useSearchParams();

  const [indexData, setIndexData] = useState(null);
  const [bookState, setBookState] = useState({ status: 'loading', data: null });
  const [navOpen, setNavOpen] = useState(false);

  const [theme, setTheme] = useState(() => {
    const stored = read(KEYS.theme, 'claro');
    return THEMES.some(t => t.id === stored) ? stored : 'claro';
  });
  const [size, setSize] = useState(() => {
    const n = Number(read(KEYS.size, 18));
    return Number.isFinite(n) && n >= FS_MIN && n <= FS_MAX ? n : 18;
  });
  const [mode, setMode] = useState(() => (read(KEYS.view, 'rejilla') === 'dos' ? 'dos' : 'rejilla'));

  const gridRef = useRef(null);
  const scrolledRef = useRef('');
  const topKeyRef = useRef('');

  const rawBookParam = String(params.get('book') || params.get('libro') || 'mateo')
    .toLowerCase()
    .trim();
  const activeBook =
    BOOK_RESOLVE.get(rawBookParam) || WEB_BY_ID.get('mateo') || WEB_BOOKS[0];
  const requestedCap = Math.max(1, Number(params.get('ch') || params.get('cap')) || 1);
  const vParam = params.get('v') || '';
  const highlightSet = useMemo(() => parseVerseSet(vParam), [vParam]);
  const selectedFirst = useMemo(() => {
    const first = [...highlightSet][0];
    return Number.isFinite(first) ? first : null;
  }, [highlightSet]);

  const seo = useMemo(() => webBibleSeo(site.marca.nombre), [site.marca.nombre]);
  useSeo({
    ...seo,
    type: 'website',
    lang: 'en',
    ogImage: ogImageForRoute('/en/bible')
  });

  useEffect(() => {
    const prev = document.documentElement.lang;
    document.documentElement.lang = 'en';
    return () => {
      document.documentElement.lang = prev || 'es';
    };
  }, []);

  useEffect(() => write(KEYS.theme, theme), [theme]);
  useEffect(() => write(KEYS.size, size), [size]);
  useEffect(() => write(KEYS.view, mode), [mode]);

  useEffect(() => {
    let alive = true;
    fetch(assetUrl('/textos/web/index.json'))
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (alive && data) setIndexData(data);
      })
      .catch(() => {
        /* fallback a WEB_BOOKS estático */
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;
    setBookState({ status: 'loading', data: null });
    scrolledRef.current = '';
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
  const chapter = useMemo(
    () => (chapters.length ? chapters.find(c => c.num === requestedCap) || chapters[0] : null),
    [chapters, requestedCap]
  );
  const chNum = chapter?.num || requestedCap;

  const metaCounts = useMemo(() => {
    const item = indexData?.books?.find(b => b.id === activeBook.id);
    return item?.chaptersCount || chapters.length || 1;
  }, [indexData, activeBook.id, chapters.length]);

  const chaptersList = useMemo(
    () =>
      chapters.length
        ? chapters.map(c => c.num)
        : Array.from({ length: metaCounts }, (_, i) => i + 1),
    [chapters, metaCounts]
  );

  const spread = useMemo(() => {
    if (!chapter) return [[], []];
    const mid = Math.ceil(chapter.verses.length / 2);
    return [chapter.verses.slice(0, mid), chapter.verses.slice(mid)];
  }, [chapter]);

  const searchRecords = useMemo(
    () =>
      bookState.data
        ? buildRecords({
            witness: 'web',
            bookId: activeBook.id,
            bookName: activeBook.enName,
            chapters: bookState.data.chapters
          })
        : [],
    [bookState.data, activeBook.id, activeBook.enName]
  );

  const goto = useCallback(
    (next, push = true) => {
      const q = new URLSearchParams();
      q.set('book', next.bookId || activeBook.id);
      q.set('ch', String(next.chapter || 1));
      if (next.verse) q.set('v', String(next.verse));
      setNavOpen(false);
      setParams(q, { replace: !push });
    },
    [activeBook.id, setParams]
  );

  const selectVerse = useCallback(
    n => {
      const q = new URLSearchParams();
      q.set('book', activeBook.id);
      q.set('ch', String(chNum));
      if (n) q.set('v', String(n));
      setParams(q, { replace: true });
    },
    [activeBook.id, chNum, setParams]
  );

  const stepChapter = useCallback(
    dir => {
      const idx = chaptersList.indexOf(chNum);
      const next = chaptersList[idx + dir];
      if (next) goto({ chapter: next });
    },
    [chaptersList, chNum, goto]
  );

  // Cerrar barra compacta en móvil con Esc o clic fuera.
  useEffect(() => {
    if (!navOpen) return undefined;
    const onKey = e => {
      if (e.key === 'Escape') setNavOpen(false);
    };
    const onDown = e => {
      if (!e.target.closest?.('.exg__bar')) setNavOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [navOpen]);

  // En rejilla, devolver arriba al cambiar de capítulo.
  useEffect(() => {
    if (mode !== 'rejilla') return;
    const body = gridRef.current;
    if (!body) return;
    const key = `${activeBook.id}.${chNum}`;
    if (topKeyRef.current === key) return;
    topKeyRef.current = key;
    body.scrollTop = 0;
  }, [mode, activeBook.id, chNum, chapter]);

  // Desplazar al versículo marcado una sola vez por combinación.
  useEffect(() => {
    if (!chapter || !selectedFirst) return;
    const key = `${mode}:${activeBook.id}.${chNum}.${selectedFirst}`;
    if (scrolledRef.current === key) return;
    scrolledRef.current = key;

    if (mode === 'rejilla') {
      const body = gridRef.current;
      if (!body) return;
      const row = body.querySelector(`[data-v="${selectedFirst}"]`);
      if (!row) return;
      const head = body.querySelector('.exg-grid__head');
      const top = row.offsetTop - (head ? head.offsetHeight : 0) - 8;
      const bottom = top + row.offsetHeight;
      if (top >= body.scrollTop - 2 && bottom <= body.scrollTop + body.clientHeight) return;
      body.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      return;
    }

    const el = document.getElementById(`v${selectedFirst}`);
    if (!el) return;
    const bar =
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--marquee-h')) || 0;
    const top = el.getBoundingClientRect().top + window.scrollY - 172 - bar;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }, [chapter, selectedFirst, activeBook.id, chNum, mode]);

  // Atajos de teclado ← / → para cambiar de capítulo.
  useEffect(() => {
    const onKey = event => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const tag = event.target instanceof HTMLElement ? event.target.tagName : '';
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (event.key === 'ArrowRight') stepChapter(1);
      else if (event.key === 'ArrowLeft') stepChapter(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stepChapter]);

  const otBooks = useMemo(() => WEB_BOOKS.filter(b => b.enTestament === 'OT'), []);
  const ntBooks = useMemo(() => WEB_BOOKS.filter(b => b.enTestament === 'NT'), []);

  const themeDef = THEMES.find(t => t.id === theme) || THEMES[0];
  const cycleTheme = () =>
    setTheme(curr => THEMES[(THEMES.findIndex(t => t.id === curr) + 1) % THEMES.length].id);

  const codexUrl = activeBook.codexNo
    ? `https://www.codexsinaiticus.org/en/manuscript.aspx?book=${activeBook.codexNo}&chapter=${chNum}&verse=${selectedFirst || 1}`
    : null;

  const crumbs = useMemo(
    () => [
      { label: 'Home', to: '/en/apologetics/shincheonji/' },
      { label: 'Bible', to: '/en/bible/' },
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
        extra: [
          breadcrumbSchema(
            [
              { label: 'Home', to: '/en/apologetics/shincheonji/' },
              { label: 'World English Bible', to: '/en/bible/' }
            ],
            `${SITE_URL}/en/bible/`
          )
        ]
      }),
    [site]
  );

  const formatEnRef = useCallback((bookId, cap, v) => {
    const b = WEB_BY_ID.get(bookId);
    const name = b?.enName || bookId;
    return `${name} ${cap}:${v}`;
  }, []);

  if (bookState.status === 'error') {
    return (
      <main id="main" className="exg">
        <div className="exg__shell">
          <div className="empty-state">
            <h1>Unable to load {activeBook.enName}</h1>
            <p>Check your connection and try reloading the chapter.</p>
            <p className="empty-state__actions">
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => window.location.reload()}
              >
                Reload
              </button>
              <Link className="btn btn--ghost" to="/en/apologetics/shincheonji/">
                Back to English study
              </Link>
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main id="main" className={`exg ntv papel--${theme}`} data-theme={theme}>
      <JsonLd data={jsonLd} />

      <div className="exg__shell">
        <div className="wb-crumbs-row">
          <nav className="breadcrumb exg__crumbs" aria-label="Breadcrumb">
            {crumbs.map((c, idx) => (
              <span className="wb-crumb-item" key={`${c.label}-${idx}`}>
                {idx > 0 && <span aria-hidden="true">/</span>}
                {c.current ? (
                  <span aria-current="page">{c.label}</span>
                ) : (
                  <Link to={c.to}>{c.label}</Link>
                )}
              </span>
            ))}
          </nav>

          <div className="wb-lang-switch" aria-label="Translation language">
            <Link to={`/biblia/ntv?libro=${activeBook.id}&cap=${chNum}`}>ES (NTV)</Link>
            <span aria-hidden="true">|</span>
            <span className="is-current" aria-current="true">
              EN (WEB)
            </span>
          </div>
        </div>

        <header className="ntv__cover">
          <p className="eyebrow">Biblical text · English</p>
          <h1>World English Bible</h1>
          <p>
            The complete Public Domain World English Bible, verse by verse in a clean reading grid
            —or as a two-page book spread if you prefer—, with instant search across all 66 books:
            39 in the Old Testament and 27 in the New.
          </p>
        </header>

        <div className="reader__bar exg__bar">
          <div className="exg__compact">
            <button
              type="button"
              className="exg__where"
              aria-expanded={navOpen}
              aria-controls="web-nav"
              onClick={() => setNavOpen(o => !o)}
            >
              <span className="exg__where-text">
                {activeBook.enName} {chNum}
              </span>
              <span className="exg__where-hint">Go to · search</span>
              <span aria-hidden="true">▾</span>
            </button>
            <button
              type="button"
              className="rb-btn rb-btn--icon exg__step"
              onClick={() => stepChapter(-1)}
              disabled={chaptersList.indexOf(chNum) <= 0}
              aria-label="Previous chapter"
            >
              <span aria-hidden="true">‹</span>
            </button>
            <button
              type="button"
              className="rb-btn rb-btn--icon exg__step"
              onClick={() => stepChapter(1)}
              disabled={chaptersList.indexOf(chNum) >= chaptersList.length - 1}
              aria-label="Next chapter"
            >
              <span aria-hidden="true">›</span>
            </button>
          </div>

          <div className="exg__nav" id="web-nav" data-open={navOpen ? 'true' : 'false'}>
            <div className="reader__bar-group">
              <div className="exg__select">
                <label htmlFor="web-book">Book</label>
                <select
                  id="web-book"
                  value={activeBook.id}
                  onChange={event => goto({ bookId: event.target.value, chapter: 1 })}
                >
                  <optgroup label={`Old Testament (${otBooks.length})`}>
                    {otBooks.map(b => (
                      <option key={b.id} value={b.id}>
                        {b.enName}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label={`New Testament (${ntBooks.length})`}>
                    {ntBooks.map(b => (
                      <option key={b.id} value={b.id}>
                        {b.enName}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div className="exg__select">
                <label htmlFor="web-chapter">Ch.</label>
                <select
                  id="web-chapter"
                  value={chNum}
                  onChange={event => goto({ chapter: Number(event.target.value) })}
                >
                  {chaptersList.map(c => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="exg__select">
                <label htmlFor="web-verse">Verse</label>
                <select
                  id="web-verse"
                  value={selectedFirst ?? ''}
                  onChange={event => selectVerse(Number(event.target.value))}
                  disabled={!chapter}
                >
                  <option value="" disabled>
                    Go to…
                  </option>
                  {(chapter?.verses || []).map(v => (
                    <option key={v.n} value={v.n}>
                      {v.n}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <BibleSearch
              id="web-search"
              lang="en"
              localRecords={searchRecords}
              scopeLabel={`${activeBook.enName} (open book)`}
              testament={activeBook.testament}
              loadGlobalIndex={loadWebSearchIndex}
              booksByTestament={WEB_SEARCH_BOOKS}
              formatRef={formatEnRef}
              onPick={record => {
                goto({ bookId: record.bookId, chapter: record.chapter, verse: record.verse });
              }}
            />
          </div>

          <div className="reader__bar-group">
            <button
              type="button"
              className="rb-btn rb-btn--icon"
              aria-pressed={mode === 'dos'}
              title={mode === 'dos' ? 'View verse-by-verse grid' : 'View as two-page book spread'}
              aria-label={mode === 'dos' ? 'View verse-by-verse grid' : 'View as two-page book spread'}
              onClick={() => setMode(curr => (curr === 'dos' ? 'rejilla' : 'dos'))}
            >
              <LayoutGlyph two={mode === 'dos'} />
            </button>
          </div>

          <ReaderMenu label="Reading options">
            <div className="reader__size" role="group" aria-label="Font size">
              <button
                type="button"
                className="rb-btn rb-btn--icon"
                onClick={() => setSize(s => Math.max(FS_MIN, s - 1))}
                disabled={size <= FS_MIN}
                aria-label="Decrease font size: A−"
              >
                A−
              </button>
              <button
                type="button"
                className="rb-btn rb-btn--icon"
                onClick={() => setSize(s => Math.min(FS_MAX, s + 1))}
                disabled={size >= FS_MAX}
                aria-label="Increase font size: A+"
              >
                A+
              </button>
            </div>
            <button
              type="button"
              className="rb-btn"
              onClick={cycleTheme}
              aria-label={`Paper theme: ${themeDef.label}. Switch`}
            >
              <span aria-hidden="true">{themeDef.glyph}</span>
              <span className="rmenu__text">{themeDef.label}</span>
            </button>
          </ReaderMenu>
        </div>

        {!chapter ? (
          <div className="exg__loading">
            <div className="loader-pulse" role="status" aria-label="Loading">
              <span />
              <span />
              <span />
            </div>
            <p className="muted">Opening {activeBook.enName}…</p>
          </div>
        ) : (
          <div className="ntv__layout">
            {mode === 'rejilla' ? (
              <WebGrid
                book={activeBook}
                chapter={chapter}
                selectedSet={highlightSet}
                onSelect={selectVerse}
                size={size}
                gridRef={gridRef}
              />
            ) : (
              <div className="ntv__spread">
                {spread.map((verses, pi) =>
                  verses.length === 0 && pi === 1 ? null : (
                    <article className="ntv-page" key={pi} style={{ '--ntv-fs': `${size}px` }}>
                      <header className="ntv-page__head">
                        <span>{activeBook.enName}</span>
                        <span>Chapter {chapter.num}</span>
                      </header>
                      <div className="ntv-page__body">
                        <WebPageText
                          verses={verses}
                          activeSet={highlightSet}
                          onSelect={selectVerse}
                        />
                      </div>
                      <footer className="ntv-page__foot">
                        <span>World English Bible</span>
                        <span>
                          {activeBook.enName} {chapter.num} · {pi + 1}/
                          {spread.filter(s => s.length).length}
                        </span>
                      </footer>
                    </article>
                  )
                )}
              </div>
            )}

            <aside className="ntv__rail">
              <h2>Old Testament · {otBooks.length}</h2>
              <div className="ntv__rail-books">
                {otBooks.map(b => (
                  <button
                    key={b.id}
                    type="button"
                    className={`ntv__rail-book${b.id === activeBook.id ? ' is-on' : ''}`}
                    onClick={() => goto({ bookId: b.id, chapter: 1 })}
                  >
                    {b.enAbbr}
                  </button>
                ))}
              </div>

              <h2>New Testament · {ntBooks.length}</h2>
              <div className="ntv__rail-books">
                {ntBooks.map(b => (
                  <button
                    key={b.id}
                    type="button"
                    className={`ntv__rail-book${b.id === activeBook.id ? ' is-on' : ''}`}
                    onClick={() => goto({ bookId: b.id, chapter: 1 })}
                  >
                    {b.enAbbr}
                  </button>
                ))}
              </div>

              <h2>Chapters · {activeBook.enName}</h2>
              <div className="ntv__rail-chapters">
                {chaptersList.map(c => (
                  <button
                    key={c}
                    type="button"
                    className={`ntv__rail-chapter${c === chNum ? ' is-on' : ''}`}
                    onClick={() => goto({ chapter: c })}
                  >
                    {c}
                  </button>
                ))}
              </div>

              {(codexUrl || activeBook.id) && (
                <div className="wb-rail-links">
                  {codexUrl && (
                    <a
                      className="wb-rail-link"
                      href={codexUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Inspect Codex Sinaiticus manuscript →
                    </a>
                  )}
                  <Link
                    className="wb-rail-link"
                    to={`/biblia/ntv?libro=${activeBook.id}&cap=${chNum}${selectedFirst ? `&v=${selectedFirst}` : ''}`}
                  >
                    Compare in Spanish (NTV) →
                  </Link>
                </div>
              )}
            </aside>
          </div>
        )}

        <p className="exg__hint">
          Use ← → to switch chapters · click any verse number to mark it · full-text search across 66 books
        </p>
      </div>
    </main>
  );
}
