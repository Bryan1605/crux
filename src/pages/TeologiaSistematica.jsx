import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { gsap } from 'gsap';
import { motion } from 'motion/react';

import autor from '../../content/autor.json';
import teologiaEnManifest from '../../scripts/teologia-en-manifest.json';
import AuthorByline from '../components/AuthorByline';
import Breadcrumb from '../components/Breadcrumb';
import ChapterMediaStage from '../components/ChapterMediaStage';
import ChapterMotionAid from '../components/ChapterMotionAid';
import DosSiglosDiagram from '../components/DosSiglosDiagram';
import JsonLd from '../components/JsonLd';
import ScriptureDrawer from '../components/ScriptureDrawer';
import ShareButton from '../components/ShareButton';
import SynopticComparator from '../components/SynopticComparator';
import WitnessGallery from '../components/WitnessGallery';
import { getChapterMedia } from '../data/teologiaMedia';
import { assetUrl } from '../lib/assets';
import { findPlainBibleRefs, parseBibleRef } from '../lib/bibleRefs';
import { renderProse } from '../lib/markdown';
import { ogImageForRoute } from '../lib/og';
import { AUTHOR_ID, articleSchema, breadcrumbSchema, pageGraphSchema } from '../lib/schema';
import { SITE_URL, useSeo, useSite } from '../lib/site';
import {
  TEOLOGIA_DEFAULT_DATES,
  TEOLOGIA_EN_DEFAULT_DATES,
  teologiaCapituloSeo,
  teologiaCapituloSeoEn,
  teologiaSeo,
  teologiaSeoEn
} from '../lib/teologiaSeo';

import './TeologiaSistematica.css';

const PAPER_KEY = 'crux.teologia.papel';
const FONT_KEY = 'crux.teologia.letra';
const FS_MIN = 15;
const FS_MAX = 22;

const PAPERS = {
  es: [
    { id: 'noche', label: 'Noche', swatch: '#0e0e12' },
    { id: 'crema', label: 'Crema', swatch: '#fbf8f1' },
    { id: 'sepia', label: 'Sepia', swatch: '#f3e7d1' }
  ],
  en: [
    { id: 'noche', label: 'Night', swatch: '#0e0e12' },
    { id: 'crema', label: 'Cream', swatch: '#fbf8f1' },
    { id: 'sepia', label: 'Sepia', swatch: '#f3e7d1' }
  ]
};

const ES_TO_EN_MAP = new Map(
  teologiaEnManifest.map(m => [`${m.volEs}/${m.esUrlSlug}`, `/en/theology/${m.volEn}/${m.enUrlSlug}/`])
);
const EN_TO_ES_MAP = new Map(
  teologiaEnManifest.map(m => [`${m.volEn}/${m.enUrlSlug}`, `/teologia/${m.volEs}/${m.esUrlSlug}/`])
);

const prefersReduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const readPref = (key, fallback) => {
  try {
    return window.localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
};

const writePref = (key, val) => {
  try {
    window.localStorage.setItem(key, String(val));
  } catch {
    /* private mode */
  }
};

function slugifyHeading(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function expandCodeCitations(rawText, baseContext = {}) {
  const parts = String(rawText || '')
    .split(';')
    .map(p => p.trim())
    .filter(Boolean);
  if (!parts.length) return null;

  const out = [];
  let activeCtx = { ...baseContext };
  for (const part of parts) {
    const ref = parseBibleRef(part, activeCtx);
    if (!ref) return null;
    activeCtx = {
      bookId: ref.bookId,
      bookName: ref.bookName,
      chapter: ref.chapter
    };
    out.push({ label: part, ref });
  }
  return out;
}

function getCellContext(el, baseContext) {
  const td = el.closest?.('td');
  if (!td) return baseContext;
  const tr = td.parentElement;
  const table = td.closest('table');
  if (!tr || !table) return baseContext;
  const colIdx = [...tr.children].indexOf(td);
  const th = table.querySelectorAll('thead tr th')[colIdx];
  if (!th) return baseContext;
  const hits = findPlainBibleRefs(th.textContent || '', baseContext);
  if (!hits.length) return baseContext;
  const hit = hits[0].ref;
  return {
    bookId: hit.bookId,
    bookName: hit.bookName,
    chapter: hit.chapter
  };
}

function createRefButton(doc, label, ref, isEn = false) {
  const btn = doc.createElement('button');
  btn.type = 'button';
  btn.className = 'teo-bref';
  btn.textContent = label;
  btn.dataset.bref = JSON.stringify(ref);
  btn.title = isEn
    ? `Open ${ref.bookName} ${ref.chapter} in WEB and original`
    : `Abrir ${ref.bookName} ${ref.chapter} en NTV y original`;
  return btn;
}

/** Compiles Markdown to HTML, injects IDs on <h2>, and turns Bible refs into interactive buttons. */
function compileChapterHtml(markdownText, baseContext = {}, isEn = false) {
  const rawHtml = renderProse(markdownText);
  if (typeof DOMParser === 'undefined') return rawHtml;
  const doc = new DOMParser().parseFromString(rawHtml, 'text/html');
  const seen = new Map();
  doc.querySelectorAll('h2').forEach(h2 => {
    const base = slugifyHeading(h2.textContent) || (isEn ? 'section' : 'seccion');
    const count = (seen.get(base) || 0) + 1;
    seen.set(base, count);
    h2.id = count > 1 ? `${base}-${count}` : base;
  });
  doc.querySelectorAll('table').forEach(table => {
    table.setAttribute('tabindex', '0');
  });

  doc.querySelectorAll('code').forEach(code => {
    if (code.closest('pre')) return;
    const cellCtx = getCellContext(code, baseContext);
    const citations = expandCodeCitations(code.textContent, cellCtx);
    if (!citations) return;

    const frag = doc.createDocumentFragment();
    citations.forEach((item, idx) => {
      if (idx > 0) frag.appendChild(doc.createTextNode('; '));
      frag.appendChild(createRefButton(doc, item.label, item.ref, isEn));
    });
    code.replaceWith(frag);
  });

  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  let node;
  while ((node = walker.nextNode())) {
    if (!node.nodeValue || !/\d/.test(node.nodeValue)) continue;
    const parent = node.parentElement;
    if (!parent || parent.closest('a, button, code, pre, h1, h2, h3, h4, h5, h6')) continue;
    if (!parent.closest('p, li, blockquote, td')) continue;
    textNodes.push(node);
  }

  for (const textNode of textNodes) {
    const text = textNode.nodeValue;
    const cellCtx = getCellContext(textNode.parentElement, baseContext);
    const hits = findPlainBibleRefs(text, cellCtx);
    if (!hits.length) continue;

    const frag = doc.createDocumentFragment();
    let cursor = 0;
    for (const hit of hits) {
      if (hit.start > cursor) {
        frag.appendChild(doc.createTextNode(text.slice(cursor, hit.start)));
      }
      frag.appendChild(createRefButton(doc, hit.text, hit.ref, isEn));
      cursor = hit.end;
    }
    if (cursor < text.length) {
      frag.appendChild(doc.createTextNode(text.slice(cursor)));
    }
    textNode.replaceWith(frag);
  }

  return doc.body.innerHTML;
}

function Icon({ name }) {
  const paths = {
    back: 'M15 18l-6-6 6-6',
    next: 'M9 18l6-6-6-6',
    arrowRight: 'M5 12h14M13 6l6 6-6 6',
    book: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5zM4 5.5V21',
    list: 'M4 7h16M4 12h12M4 17h14',
    search: 'M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14zm5-2 4 4'
  };
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <path
        d={paths[name]}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Immersive Folio Reader                                                     */
/* -------------------------------------------------------------------------- */

function FolioReader({
  catalog,
  chapter,
  volume,
  paper,
  setPaper,
  fontSize,
  setFontSize,
  crumbs,
  jsonLd,
  lang = 'es'
}) {
  const isEn = lang === 'en';
  const baseRoute = isEn ? '/en/theology' : '/teologia';
  const papersList = PAPERS[lang] || PAPERS.es;
  const navigate = useNavigate();
  const [state, setState] = useState({ status: 'loading', html: '' });
  const [activeSec, setActiveSec] = useState(chapter.sections?.[0]?.id || '');
  const [tocOpen, setTocOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeRef, setActiveRef] = useState(null);
  const articleRef = useRef(null);

  const chapterMedia = useMemo(
    () => getChapterMedia(volume.id, chapter.esSlug || chapter.slug, lang),
    [volume.id, chapter.esSlug, chapter.slug, lang]
  );

  const flatChapters = useMemo(
    () =>
      catalog.tomos.flatMap(t =>
        t.chapters.map(c => ({ tomo: t, chapter: c }))
      ),
    [catalog]
  );

  const currentIdx = flatChapters.findIndex(
    item => item.tomo.id === volume.id && item.chapter.slug === chapter.slug
  );
  const prevItem = currentIdx > 0 ? flatChapters[currentIdx - 1] : null;
  const nextItem =
    currentIdx >= 0 && currentIdx < flatChapters.length - 1
      ? flatChapters[currentIdx + 1]
      : null;

  const switchLangHref = useMemo(() => {
    const key = `${volume.id}/${chapter.urlSlug}`;
    if (isEn) {
      return chapter.esPath || EN_TO_ES_MAP.get(key) || '/teologia/';
    }
    return ES_TO_EN_MAP.get(key) || '/en/theology/';
  }, [isEn, volume.id, chapter.urlSlug, chapter.esPath]);

  useEffect(() => {
    let alive = true;
    setState({ status: 'loading', html: '' });
    setTocOpen(false);
    setProgress(0);
    window.scrollTo(0, 0);

    fetch(assetUrl(chapter.file))
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then(md => {
        if (!alive) return;
        let baseCtx = { bookId: '', bookName: '', chapter: null };
        if (volume.id === 'tomo-2' || volume.id === 'volume-2') {
          const m = /^Cap-(\d+)/i.exec(chapter.slug);
          baseCtx = {
            bookId: 'apocalipsis',
            bookName: isEn ? 'Revelation' : 'Apocalipsis',
            chapter: m ? Number(m[1]) : null
          };
        } else if (volume.id === 'tomo-3' || volume.id === 'volume-3') {
          baseCtx = {
            bookId: 'mateo',
            bookName: isEn ? 'Matthew' : 'Mateo',
            chapter: chapter.slug.startsWith('06') ? 25 : 24
          };
        }
        setState({ status: 'ok', html: compileChapterHtml(md, baseCtx, isEn) });
        setActiveSec(chapter.sections?.[0]?.id || '');
      })
      .catch(() => {
        if (alive) setState({ status: 'error', html: '' });
      });

    return () => {
      alive = false;
    };
  }, [chapter, volume.id, isEn]);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      if (total <= 0) {
        setProgress(1);
        return;
      }
      setProgress(Math.min(1, Math.max(0, window.scrollY / total)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [state.status]);

  useEffect(() => {
    if (state.status !== 'ok' || !articleRef.current) return undefined;
    const headings = [...articleRef.current.querySelectorAll('h2[id]')];
    if (!headings.length) return undefined;

    const obs = new IntersectionObserver(
      entries => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) setActiveSec(visible[0].target.id);
      },
      { rootMargin: '-120px 0px -65% 0px', threshold: 0 }
    );

    headings.forEach(h => obs.observe(h));
    return () => obs.disconnect();
  }, [state.status, state.html]);

  const handleProseClick = useCallback(
    e => {
      const brefBtn = e.target.closest('button[data-bref]');
      if (brefBtn) {
        try {
          const parsed = JSON.parse(brefBtn.dataset.bref);
          setActiveRef(parsed);
        } catch {
          /* malformed ref */
        }
        return;
      }
      const a = e.target.closest('a[href]');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      if (href.startsWith('/')) {
        e.preventDefault();
        navigate(href);
      }
    },
    [navigate]
  );

  const jumpTo = id => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' });
      setActiveSec(id);
      setTocOpen(false);
    }
  };

  const defaultDates = isEn ? TEOLOGIA_EN_DEFAULT_DATES : TEOLOGIA_DEFAULT_DATES;
  const volWord = isEn ? 'Volume' : 'Tomo';

  return (
    <main
      id="main"
      className={`teo-reader teo-papel--${paper}`}
      style={{ '--teo-accent': volume.accent, '--teo-fs': `${fontSize}px` }}
    >
      <JsonLd data={jsonLd} />
      <div className="teo-reader__bar">
        <div
          className="teo-reader__progress"
          style={{ transform: `scaleX(${progress})` }}
          aria-hidden="true"
        />
        <div className="container teo-reader__bar-inner">
          <Link className="teo-ctrl teo-ctrl--back" to={`${baseRoute}/?tomo=${volume.id}`}>
            <Icon name="back" />
            <span>{isEn ? 'Volume index' : 'Índice de tomos'}</span>
          </Link>

          <div
            className="teo-reader__crumb"
            aria-label={isEn ? 'Chapter location' : 'Ubicación del capítulo'}
          >
            <span>{volWord} {volume.num}</span>
            <span aria-hidden="true">/</span>
            <strong>{chapter.code}</strong>
          </div>

          <div className="teo-reader__tools">
            <div
              className="teo-papers"
              role="group"
              aria-label={isEn ? 'Paper theme' : 'Tema de papel'}
            >
              {papersList.map(p => (
                <button
                  key={p.id}
                  type="button"
                  className="teo-paper-btn"
                  aria-pressed={paper === p.id}
                  aria-label={isEn ? `${p.label} paper` : `Papel ${p.label}`}
                  title={isEn ? `${p.label} paper` : `Papel ${p.label}`}
                  onClick={() => setPaper(p.id)}
                >
                  <span
                    className="teo-paper-btn__swatch"
                    style={{ backgroundColor: p.swatch }}
                    aria-hidden="true"
                  />
                  <span className="teo-paper-btn__text">{p.label}</span>
                </button>
              ))}
            </div>

            <div
              className="teo-fontsize"
              role="group"
              aria-label={isEn ? 'Font size' : 'Tamaño de letra'}
            >
              <button
                type="button"
                className="teo-ctrl"
                onClick={() => setFontSize(f => Math.max(FS_MIN, f - 1))}
                disabled={fontSize <= FS_MIN}
                aria-label={isEn ? 'A− Decrease font size' : 'A− Reducir tamaño de letra'}
              >
                A−
              </button>
              <button
                type="button"
                className="teo-ctrl"
                onClick={() => setFontSize(f => Math.min(FS_MAX, f + 1))}
                disabled={fontSize >= FS_MAX}
                aria-label={isEn ? 'A+ Increase font size' : 'A+ Aumentar tamaño de letra'}
              >
                A+
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container teo-reader__layout">
        <aside className="teo-toc" aria-label={isEn ? 'Chapter contents' : 'Índice del capítulo'}>
          <button
            type="button"
            className="teo-toc__toggle"
            aria-expanded={tocOpen}
            onClick={() => setTocOpen(o => !o)}
          >
            <Icon name="list" />
            <span>
              {isEn
                ? `In this chapter (${chapter.sections.length})`
                : `En este capítulo (${chapter.sections.length})`}
            </span>
          </button>

          <div className={`teo-toc__panel${tocOpen ? ' is-open' : ''}`}>
            <p className="teo-toc__head">{isEn ? 'In this chapter' : 'En este capítulo'}</p>
            <ol className="teo-toc__list">
              {chapter.sections.map(sec => (
                <li key={sec.id}>
                  <button
                    type="button"
                    className={`teo-toc__link${activeSec === sec.id ? ' is-active' : ''}`}
                    onClick={() => jumpTo(sec.id)}
                  >
                    {sec.label}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </aside>

        <article className="teo-folio">
          <header className="teo-folio__head">
            <Breadcrumb items={crumbs} />
            <h1>{chapter.title}</h1>
            {chapter.subtitle && <p className="teo-folio__sub">{chapter.subtitle}</p>}
            <div className="teo-folio__meta">
              <span>{volWord} {volume.num}</span>
              <span aria-hidden="true">·</span>
              <span>{chapter.code}</span>
              <span aria-hidden="true">·</span>
              <span>
                {isEn
                  ? `${chapter.minutes} min read`
                  : `${chapter.minutes} min de lectura`}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {isEn
                  ? `${chapter.words.toLocaleString('en-US')} words`
                  : `${chapter.words.toLocaleString('es-ES')} palabras`}
              </span>
            </div>
            <AuthorByline
              published={chapter.published || defaultDates.published}
              updated={chapter.updated || defaultDates.updated}
              lang={lang}
            />
            <div
              style={{
                marginTop: '0.75rem',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.6rem',
                alignItems: 'center'
              }}
            >
              <ShareButton
                path={`${baseRoute}/${volume.id}/${chapter.urlSlug}/`}
                title={chapter.title}
                label={isEn ? 'Share chapter' : 'Compartir capítulo'}
                lang={lang}
              />
              <Link className="share-btn" to={switchLangHref}>
                {isEn ? 'Leer en español' : 'Read in English'}
              </Link>
            </div>
          </header>

          <ChapterMediaStage media={chapterMedia} lang={lang} />

          {chapterMedia.synoptic && (
            <SynopticComparator chapterSlug={chapter.esSlug || chapter.slug} lang={lang} />
          )}

          {chapterMedia.aid && (
            <ChapterMotionAid aidType={chapterMedia.aid} lang={lang} />
          )}

          {state.status === 'loading' && (
            <div className="teo-folio__state" aria-busy="true">
              {isEn ? 'Opening chapter folio...' : 'Abriendo folio del capítulo…'}
            </div>
          )}

          {state.status === 'error' && (
            <div className="teo-folio__state">
              <p>
                {isEn
                  ? 'Could not load this chapter. Please check your connection and try again.'
                  : 'No se pudo cargar este capítulo. Comprueba tu conexión e inténtalo de nuevo.'}
              </p>
              <Link className="btn btn--ghost" to={`${baseRoute}/?tomo=${volume.id}`}>
                {isEn ? 'Back to index' : 'Volver al índice'}
              </Link>
            </div>
          )}

          {state.status === 'ok' && (
            <div
              ref={articleRef}
              className="teo-prose"
              onClick={handleProseClick}
              dangerouslySetInnerHTML={{ __html: state.html }}
            />
          )}

          <WitnessGallery witnesses={chapterMedia.witnesses} lang={lang} />

          <nav
            className="teo-pager"
            aria-label={isEn ? 'Chapter navigation' : 'Navegación entre capítulos'}
          >
            {prevItem ? (
              <Link
                className="teo-pager__btn"
                to={`${baseRoute}/${prevItem.tomo.id}/${prevItem.chapter.urlSlug}/`}
              >
                <span className="teo-pager__dir">
                  <Icon name="back" />{' '}
                  {isEn
                    ? `Previous chapter · Volume ${prevItem.tomo.num}`
                    : `Capítulo anterior · Tomo ${prevItem.tomo.num}`}
                </span>
                <strong>{prevItem.chapter.title}</strong>
              </Link>
            ) : (
              <div />
            )}

            {nextItem && (
              <Link
                className="teo-pager__btn teo-pager__btn--next"
                to={`${baseRoute}/${nextItem.tomo.id}/${nextItem.chapter.urlSlug}/`}
              >
                <span className="teo-pager__dir">
                  {isEn
                    ? `Next chapter · Volume ${nextItem.tomo.num}`
                    : `Siguiente capítulo · Tomo ${nextItem.tomo.num}`}{' '}
                  <Icon name="next" />
                </span>
                <strong>{nextItem.chapter.title}</strong>
              </Link>
            )}
          </nav>
        </article>
      </div>

      <ScriptureDrawer
        passageRef={activeRef}
        onClose={() => setActiveRef(null)}
        lang={lang}
      />
    </main>
  );
}

/* -------------------------------------------------------------------------- */
/* Hub page: 4 Volumes of Systematic Theology                                 */
/* -------------------------------------------------------------------------- */

export default function TeologiaSistematica({ lang = 'es' }) {
  const isEn = lang === 'en';
  const baseRoute = isEn ? '/en/theology' : '/teologia';
  const defaultVolId = isEn ? 'volume-1' : 'tomo-1';
  const papersList = PAPERS[lang] || PAPERS.es;

  const site = useSite();
  const navigate = useNavigate();
  const { tomo: routeTomo, capitulo: routeCap } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [catalog, setCatalog] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [query, setQuery] = useState('');
  const [searchAll, setSearchAll] = useState(false);
  const [paper, setPaper] = useState(() => readPref(PAPER_KEY, 'noche'));
  const [fontSize, setFontSize] = useState(() => {
    const n = Number(readPref(FONT_KEY, '17'));
    return Number.isFinite(n) ? Math.min(FS_MAX, Math.max(FS_MIN, n)) : 17;
  });

  const heroRef = useRef(null);
  const catalogSectionRef = useRef(null);

  const paramTomo = routeTomo || searchParams.get('tomo') || defaultVolId;
  const paramDoc = routeCap || searchParams.get('doc') || '';

  useEffect(() => {
    const prev = document.documentElement.lang;
    document.documentElement.lang = lang;
    return () => {
      document.documentElement.lang = prev || 'es';
    };
  }, [lang]);

  useEffect(() => {
    writePref(PAPER_KEY, paper);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('crux:teologia-paper', { detail: paper }));
    }
  }, [paper]);

  useEffect(() => {
    const onPaperEvent = e => {
      const next = e.detail;
      if (next && papersList.some(p => p.id === next)) {
        setPaper(prev => (prev === next ? prev : next));
      }
    };
    window.addEventListener('crux:teologia-paper', onPaperEvent);
    return () => window.removeEventListener('crux:teologia-paper', onPaperEvent);
  }, [papersList]);

  useEffect(() => {
    writePref(FONT_KEY, fontSize);
  }, [fontSize]);

  useEffect(() => {
    let alive = true;
    setCatalog(null);
    setLoadError(false);
    const indexPath = isEn ? '/textos/teologia-en/index.json' : '/textos/teologia/index.json';
    fetch(assetUrl(indexPath))
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(data => {
        if (alive) setCatalog(data);
      })
      .catch(() => {
        if (alive) setLoadError(true);
      });
    return () => {
      alive = false;
    };
  }, [isEn]);

  const activeSelection = useMemo(() => {
    if (!catalog) return { volume: null, chapter: null };
    const vol =
      catalog.tomos.find(t => t.id === paramTomo) || catalog.tomos[0] || null;
    const chap =
      paramDoc && vol
        ? vol.chapters.find(c => c.urlSlug === paramDoc || c.slug === paramDoc) || null
        : null;
    return { volume: vol, chapter: chap };
  }, [catalog, paramTomo, paramDoc]);

  const baseSeo = isEn
    ? teologiaSeoEn(site.marca.nombre)
    : teologiaSeo(site.marca.nombre);
  const capSeo = useMemo(
    () =>
      activeSelection.chapter && activeSelection.volume
        ? isEn
          ? teologiaCapituloSeoEn(activeSelection.volume, activeSelection.chapter, site.marca.nombre)
          : teologiaCapituloSeo(activeSelection.volume, activeSelection.chapter, site.marca.nombre)
        : null,
    [activeSelection.chapter, activeSelection.volume, site.marca.nombre, isEn]
  );

  const chapterOgImage = useMemo(() => {
    if (activeSelection.chapter && activeSelection.volume) {
      return ogImageForRoute(
        `${baseRoute}/${activeSelection.volume.id}/${activeSelection.chapter.urlSlug}`
      );
    }
    return ogImageForRoute(baseRoute);
  }, [activeSelection.chapter, activeSelection.volume, baseRoute]);

  useSeo(
    capSeo
      ? {
          ...capSeo,
          ogImage: chapterOgImage,
          type: 'article'
        }
      : {
          ...baseSeo,
          ogImage: chapterOgImage,
          type: 'website'
        }
  );

  const crumbs = useMemo(() => {
    const homeCrumb = isEn
      ? { label: 'Home', to: '/en/apologetics/shincheonji/' }
      : { label: 'Inicio', to: '/' };
    const hubLabel = isEn ? 'Systematic Theology' : 'Teología Sistemática';
    const volWord = isEn ? 'Volume' : 'Tomo';

    if (activeSelection.chapter && activeSelection.volume) {
      const vol = activeSelection.volume;
      const chap = activeSelection.chapter;
      return [
        homeCrumb,
        { label: hubLabel, to: `${baseRoute}/` },
        { label: vol.shortLabel || `${volWord} ${vol.num}`, to: `${baseRoute}/?tomo=${vol.id}` },
        { label: chap.title, to: `${baseRoute}/${vol.id}/${chap.urlSlug}/`, current: true }
      ];
    }
    return [homeCrumb, { label: hubLabel, to: `${baseRoute}/`, current: true }];
  }, [activeSelection.chapter, activeSelection.volume, isEn, baseRoute]);

  const jsonLd = useMemo(() => {
    const defaultDates = isEn ? TEOLOGIA_EN_DEFAULT_DATES : TEOLOGIA_DEFAULT_DATES;
    if (activeSelection.chapter && activeSelection.volume && capSeo) {
      const vol = activeSelection.volume;
      const chap = activeSelection.chapter;
      const pageUrl = `${SITE_URL}${baseRoute}/${vol.id}/${chap.urlSlug}/`;
      return pageGraphSchema({
        site,
        autor,
        lang,
        extra: [
          articleSchema({
            titulo: capSeo.title,
            descripcion: capSeo.description,
            url: pageUrl,
            imagen: chapterOgImage,
            publicado: chap.published || defaultDates.published,
            actualizado: chap.updated || defaultDates.updated,
            autorId: AUTHOR_ID,
            inLanguage: lang
          }),
          breadcrumbSchema(crumbs, pageUrl)
        ]
      });
    }
    return pageGraphSchema({
      site,
      autor,
      lang,
      extra: [breadcrumbSchema(crumbs, `${SITE_URL}${baseRoute}/`)]
    });
  }, [site, lang, isEn, baseRoute, activeSelection.chapter, activeSelection.volume, capSeo, chapterOgImage, crumbs]);

  useEffect(() => {
    if (!catalog || activeSelection.chapter) return undefined;
    const el = heroRef.current;
    if (!el || prefersReduced()) return undefined;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.teo-hero__title', {
        y: 26,
        opacity: 0,
        duration: 0.72,
        clearProps: 'transform,opacity'
      })
        .from(
          '.teo-hero__rule',
          {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: 0.6,
            clearProps: 'transform'
          },
          '-=0.45'
        )
        .from(
          '.teo-hero__lead, .teo-hero__actions, .teo-hero__ledger',
          {
            y: 16,
            opacity: 0,
            duration: 0.55,
            stagger: 0.08,
            clearProps: 'transform,opacity'
          },
          '-=0.38'
        );
    }, heroRef);

    return () => ctx.revert();
  }, [catalog, activeSelection.chapter]);

  const openChapter = useCallback(
    (tomoId, slugOrUrl) => {
      const vol = catalog?.tomos?.find(t => t.id === tomoId);
      const chap = vol?.chapters?.find(c => c.urlSlug === slugOrUrl || c.slug === slugOrUrl);
      const targetSlug = chap?.urlSlug || slugOrUrl;
      navigate(`${baseRoute}/${tomoId}/${targetSlug}/`);
    },
    [catalog, navigate, baseRoute]
  );

  const selectVolume = useCallback(
    tomoId => {
      setSearchParams({ tomo: tomoId });
    },
    [setSearchParams]
  );

  const filteredItems = useMemo(() => {
    if (!catalog) return [];
    const q = query.trim().toLowerCase();
    const pool = searchAll
      ? catalog.tomos.flatMap(t => t.chapters.map(c => ({ tomo: t, chapter: c })))
      : (activeSelection.volume?.chapters || []).map(c => ({
          tomo: activeSelection.volume,
          chapter: c
        }));

    if (!q) return pool;
    return pool.filter(({ tomo, chapter }) => {
      const hay = `${tomo.shortLabel} ${chapter.code} ${chapter.title} ${chapter.subtitle} ${chapter.thesis}`.toLowerCase();
      return hay.includes(q);
    });
  }, [catalog, activeSelection.volume, query, searchAll]);

  const workTitle = isEn
    ? 'Systematic Theology of Partial Preterism'
    : 'Teología Sistemática del Preterismo Parcial';

  if (loadError) {
    return (
      <main id="main" className="teo-page">
        <div className="container teo-state">
          <h1>{workTitle}</h1>
          <p className="muted">
            {isEn
              ? 'Could not load the catalog of the four volumes.'
              : 'No se pudo cargar el catálogo de los cuatro tomos.'}
          </p>
        </div>
      </main>
    );
  }

  if (!catalog) {
    return (
      <main id="main" className="teo-page">
        <div className="container teo-state" aria-busy="true">
          <p className="muted">
            {isEn
              ? 'Loading the four volumes of Systematic Theology...'
              : 'Cargando los cuatro tomos de Teología Sistemática…'}
          </p>
        </div>
      </main>
    );
  }

  if (activeSelection.chapter && activeSelection.volume) {
    return (
      <FolioReader
        catalog={catalog}
        chapter={activeSelection.chapter}
        volume={activeSelection.volume}
        paper={paper}
        setPaper={setPaper}
        fontSize={fontSize}
        setFontSize={setFontSize}
        crumbs={crumbs}
        jsonLd={jsonLd}
        lang={lang}
      />
    );
  }

  const activeVol = activeSelection.volume || catalog.tomos[0];
  const volWord = isEn ? 'Volume' : 'Tomo';
  const locale = isEn ? 'en-US' : 'es-ES';

  return (
    <main id="main" className="teo-page">
      <JsonLd data={jsonLd} />
      <header ref={heroRef} className="teo-hero">
        {catalog.heroImage && (
          <div className="teo-hero__media" aria-hidden="true">
            <img
              src={assetUrl(catalog.heroImage)}
              alt={(isEn ? `Cover of ${catalog.title}` : `Portada de ${catalog.title}`).slice(0, 125)}
            />
          </div>
        )}
        <div className="container teo-hero__inner">
          <h1 className="teo-hero__title">{workTitle}</h1>

          <div className="teo-hero__rule" aria-hidden="true" />

          <div className="teo-hero__grid">
            <div className="teo-hero__copy">
              <p className="teo-hero__lead">
                {isEn
                  ? 'A four-volume doctrinal work on Reformed amillennialism and orthodox partial preterism: the biblical Two Ages framework applied from systematic theology to the complete Book of Revelation, the Olivet Discourse, critical epistolary texts, and comparative apologetics.'
                  : 'Obra doctrinal en cuatro tomos sobre el amilenialismo reformado y el preterismo parcial ortodoxo: la estructura bíblica de los Dos Siglos aplicada desde la teología sistemática hasta el Apocalipsis completo, el Discurso del Monte de los Olivos, los textos críticos epistolares y la apologética comparativa.'}
              </p>
              <div className="teo-hero__actions">
                <Link
                  className="btn btn--primary teo-btn"
                  to={`${baseRoute}/${catalog.tomos[0].id}/${catalog.tomos[0].chapters[0].urlSlug}/`}
                >
                  <Icon name="book" />
                  <span>{isEn ? 'Begin with Block I' : 'Comenzar por el Bloque I'}</span>
                </Link>
                <button
                  type="button"
                  className="btn btn--ghost teo-btn"
                  onClick={() =>
                    catalogSectionRef.current?.scrollIntoView({
                      behavior: prefersReduced() ? 'auto' : 'smooth'
                    })
                  }
                >
                  <span>
                    {isEn
                      ? `Explore all ${catalog.totals.chapters} chapters`
                      : `Explorar los ${catalog.totals.chapters} capítulos`}
                  </span>
                  <Icon name="arrowRight" />
                </button>
                <Link
                  className="btn btn--ghost teo-btn"
                  to={isEn ? '/teologia/' : '/en/theology/'}
                >
                  <span>{isEn ? 'Leer en español' : 'Read in English'}</span>
                </Link>
              </div>
            </div>

            <dl className="teo-hero__ledger">
              <div>
                <dt>{isEn ? 'Volumes' : 'Volúmenes'}</dt>
                <dd className="tabular-nums">
                  {catalog.totals.volumes} {isEn ? 'volumes' : 'tomos'}
                </dd>
              </div>
              <div>
                <dt>{isEn ? 'Total scope' : 'Extensión total'}</dt>
                <dd className="tabular-nums">
                  {catalog.totals.chapters} {isEn ? 'chapters' : 'capítulos'}
                </dd>
              </div>
              <div>
                <dt>{isEn ? 'Written body' : 'Cuerpo escrito'}</dt>
                <dd className="tabular-nums">
                  {catalog.totals.words.toLocaleString(locale)} {isEn ? 'words' : 'palabras'}
                </dd>
              </div>
              <div>
                <dt>{isEn ? 'Estimated reading' : 'Lectura estimada'}</dt>
                <dd className="tabular-nums">
                  ~{catalog.totals.hours} {isEn ? 'hours' : 'horas'}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </header>

      <DosSiglosDiagram onOpenChapter={openChapter} lang={lang} />

      <section
        ref={catalogSectionRef}
        className="teo-catalog"
        aria-labelledby="teo-catalog-heading"
      >
        <div className="container">
          <div className="teo-catalog__head">
            <h2 id="teo-catalog-heading">
              {isEn ? 'Index of the Four Volumes' : 'Índice de los Cuatro Tomos'}
            </h2>
            <p className="muted">
              {isEn
                ? 'Choose a volume to browse its chapters, or filter by biblical passage, doctrine, or theological term.'
                : 'Elige un volumen para navegar por sus capítulos o filtra por pasaje bíblico, doctrina o término teológico.'}
            </p>
          </div>

          <div
            className="teo-volumes"
            role="tablist"
            aria-label={isEn ? 'Select volume' : 'Seleccionar tomo'}
          >
            {catalog.tomos.map(vol => {
              const isSelected = vol.id === activeVol.id;
              return (
                <button
                  key={vol.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`teo-volume-tab${isSelected ? ' is-active' : ''}`}
                  style={{ '--vol-accent': vol.accent }}
                  onClick={() => {
                    selectVolume(vol.id);
                    setSearchAll(false);
                  }}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="teo-volume-indicator"
                      className="teo-volume-tab__bg"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="teo-volume-tab__num">{volWord} {vol.num}</span>
                  <strong className="teo-volume-tab__title">{vol.title}</strong>
                  <span className="teo-volume-tab__meta">
                    {vol.chapterCount} {isEn ? 'chapters' : 'capítulos'} ·{' '}
                    {vol.words.toLocaleString(locale)} {isEn ? 'words' : 'palabras'}
                  </span>
                </button>
              );
            })}
          </div>

          <article
            className="teo-plate"
            style={{ '--vol-accent': activeVol.accent }}
          >
            <div className="teo-plate__art" aria-hidden="true">
              {activeVol.cover ? (
                <img
                  src={assetUrl(activeVol.cover)}
                  alt={(isEn ? `Cover of ${activeVol.title}` : `Portada de ${activeVol.title}`).slice(0, 125)}
                  loading="lazy"
                />
              ) : (
                <div className="teo-plate__typographic">
                  <span className="teo-plate__roman">{activeVol.num}</span>
                  <span className="teo-plate__line" />
                  <span className="teo-plate__cap">{volWord} {activeVol.num}</span>
                </div>
              )}
            </div>

            <div className="teo-plate__body">
              <h3>{activeVol.title}</h3>
              <p className="teo-plate__sub">{activeVol.subtitle}</p>
              <p className="teo-plate__summary">{activeVol.summary}</p>
              <div className="teo-plate__foot">
                <span>
                  {isEn
                    ? `${activeVol.chapterCount} written chapters`
                    : `${activeVol.chapterCount} entregas redactadas`}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {isEn
                    ? `~${activeVol.minutes} min total reading`
                    : `~${activeVol.minutes} min de lectura completa`}
                </span>
                <Link
                  className="btn btn--ghost teo-btn"
                  to={`${baseRoute}/${activeVol.id}/${activeVol.chapters[0].urlSlug}/`}
                >
                  <span>
                    {isEn
                      ? `Open ${activeVol.chapters[0].code}`
                      : `Abrir ${activeVol.chapters[0].code}`}
                  </span>
                  <Icon name="arrowRight" />
                </Link>
              </div>
            </div>
          </article>

          <div className="teo-toolbar">
            <label className="teo-search" htmlFor="teo-search-input">
              <Icon name="search" />
              <input
                id="teo-search-input"
                type="search"
                className="teo-search__input"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={
                  isEn
                    ? 'Filter by chapter, passage (e.g. Matt 24, Rev 20, Dan 9) or term...'
                    : 'Filtrar por capítulo, pasaje (ej. Mt 24, Ap 20, Dn 9) o término…'
                }
              />
            </label>

            <button
              type="button"
              className="chip teo-scope-btn"
              aria-pressed={searchAll}
              onClick={() => setSearchAll(s => !s)}
            >
              {searchAll
                ? isEn
                  ? 'Searching all 4 volumes'
                  : 'Buscando en los 4 tomos'
                : isEn
                  ? `Volume ${activeVol.num} only`
                  : `Solo en Tomo ${activeVol.num}`}
            </button>
          </div>

          {filteredItems.length === 0 ? (
            <div className="teo-empty">
              <p>
                {isEn
                  ? `No chapters match "${query}".`
                  : `No hay capítulos que coincidan con «${query}».`}
              </p>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => {
                  setQuery('');
                  setSearchAll(true);
                }}
              >
                {isEn ? 'Clear filter' : 'Limpiar filtro'}
              </button>
            </div>
          ) : (
            <ol className="teo-list">
              {filteredItems.map(({ tomo, chapter }) => (
                <li
                  key={chapter.id}
                  className="teo-item"
                  style={{ '--vol-accent': tomo.accent }}
                >
                  <Link
                    className="teo-item__btn"
                    to={`${baseRoute}/${tomo.id}/${chapter.urlSlug}/`}
                  >
                    <div className="teo-item__code">
                      {searchAll && <span>{volWord} {tomo.num} · </span>}
                      <strong>{chapter.code}</strong>
                    </div>

                    <div className="teo-item__main">
                      <h3>{chapter.title}</h3>
                      {chapter.thesis && <p>{chapter.thesis}</p>}
                    </div>

                    <div className="teo-item__aside">
                      <span>{chapter.minutes} min</span>
                      <span className="teo-item__words">
                        {chapter.words.toLocaleString(locale)} {isEn ? 'words' : 'pal.'}
                      </span>
                      <span className="teo-item__arrow" aria-hidden="true">
                        <Icon name="arrowRight" />
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>

      <section className="teo-all-index" aria-labelledby="teo-all-index-heading">
        <div className="container">
          <div className="teo-all-index__head">
            <h2 id="teo-all-index-heading">
              {isEn
                ? `All Chapters (${catalog.totals.chapters})`
                : `Todos los capítulos (${catalog.totals.chapters})`}
            </h2>
            <p className="muted">
              {isEn
                ? 'Direct access by volume to every complete chapter.'
                : 'Acceso directo por tomo a cada capítulo completo.'}
            </p>
          </div>
          <div className="teo-all-index__grid">
            {catalog.tomos.map(tomo => (
              <div
                key={tomo.id}
                className="teo-all-index__col"
                style={{ '--vol-accent': tomo.accent }}
              >
                <h3>
                  {volWord} {tomo.num} · {tomo.title}
                </h3>
                <ol>
                  {tomo.chapters.map(ch => (
                    <li key={ch.id}>
                      <Link to={`${baseRoute}/${tomo.id}/${ch.urlSlug}/`}>{ch.title}</Link>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ApparatusIndices lang={lang} />
    </main>
  );
}

function ApparatusIndices({ lang = 'es' }) {
  const isEn = lang === 'en';
  const baseRoute = isEn ? '/en/theology' : '/teologia';
  const locale = isEn ? 'en-US' : 'es-ES';
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('scripture');
  const [filter, setFilter] = useState('');

  useEffect(() => {
    let alive = true;
    setData(null);
    const indicesPath = isEn ? '/textos/teologia-en/indices.json' : '/textos/teologia/indices.json';
    fetch(assetUrl(indicesPath))
      .then(r => (r.ok ? r.json() : null))
      .then(json => {
        if (alive && json) setData(json);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [isEn]);

  const normFilter = useMemo(
    () =>
      filter
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim(),
    [filter]
  );

  const filteredBooks = useMemo(() => {
    if (!data?.scripture) return [];
    if (!normFilter) return data.scripture;
    const fold = s =>
      String(s)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/\./g, '');
    return data.scripture
      .map(book => {
        const name = fold(book.bookName);
        const abbr = fold(book.abbr);
        const prefix = [name, abbr].find(
          n => normFilter === n || normFilter.startsWith(`${n} `)
        );
        if (prefix) {
          const rest = normFilter.slice(prefix.length).trim();
          const passages = rest
            ? book.passages.filter(p => {
                const ref = fold(p.label).slice(abbr.length).trim();
                return ref === rest || ref.startsWith(`${rest}:`) || ref.startsWith(`${rest}–`);
              })
            : book.passages;
          return passages.length ? { ...book, passages } : null;
        }
        if (name.includes(normFilter) || abbr.includes(normFilter)) return book;
        const passages = book.passages.filter(p => fold(p.label).includes(normFilter));
        return passages.length ? { ...book, passages } : null;
      })
      .filter(Boolean);
  }, [data, normFilter]);

  const filteredSources = useMemo(() => {
    if (!data?.sources) return [];
    if (!normFilter) return data.sources;
    return data.sources.filter(src => {
      const hay = `${src.name} ${src.period}`
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
      return hay.includes(normFilter);
    });
  }, [data, normFilter]);

  const totalPassages = useMemo(
    () => (data?.scripture || []).reduce((acc, b) => acc + b.passageCount, 0),
    [data]
  );

  const chaptersDict = data?.chapters || {};

  return (
    <section className="teo-indices" aria-labelledby="teo-indices-heading">
      <div className="container">
        <div className="teo-indices__head">
          <div>
            <span className="eyebrow">{isEn ? 'Critical apparatus' : 'Aparato crítico'}</span>
            <h2 id="teo-indices-heading">
              {isEn ? 'Quick-Reference Indices' : 'Índices de consulta rápida'}
            </h2>
            <p className="muted">
              {isEn
                ? 'Locate where every biblical passage or patristic and historical source is cited and expounded across the four volumes.'
                : 'Localiza dónde se cita y expone cada pasaje bíblico o fuente patrística e histórica a lo largo de los cuatro tomos.'}
            </p>
          </div>
          {data && (
            <div className="teo-indices__stats">
              <span>
                {isEn
                  ? `${data.scripture.length} books · ${totalPassages.toLocaleString(locale)} passages`
                  : `${data.scripture.length} libros · ${totalPassages.toLocaleString(locale)} pasajes`}
              </span>
              <span>
                {isEn
                  ? `${data.sources.length} patristic & historical sources`
                  : `${data.sources.length} fuentes patrísticas e históricas`}
              </span>
            </div>
          )}
        </div>

        <div className="teo-indices__controls">
          <div
            className="teo-indices__tabs"
            role="tablist"
            aria-label={isEn ? 'Index type' : 'Tipo de índice'}
          >
            <button
              type="button"
              role="tab"
              id="tab-scripture"
              aria-selected={tab === 'scripture'}
              aria-controls="panel-scripture"
              className={`teo-indices__tab ${tab === 'scripture' ? 'is-active' : ''}`}
              onClick={() => setTab('scripture')}
            >
              {isEn
                ? `Biblical passages (${data ? data.scripture.length : '…'})`
                : `Pasajes bíblicos (${data ? data.scripture.length : '…'})`}
            </button>
            <button
              type="button"
              role="tab"
              id="tab-sources"
              aria-selected={tab === 'sources'}
              aria-controls="panel-sources"
              className={`teo-indices__tab ${tab === 'sources' ? 'is-active' : ''}`}
              onClick={() => setTab('sources')}
            >
              {isEn
                ? `Patristic & historical sources (${data ? data.sources.length : '…'})`
                : `Fuentes patrísticas e históricas (${data ? data.sources.length : '…'})`}
            </button>
          </div>

          <label className="teo-indices__search">
            <span className="visually-hidden">{isEn ? 'Filter index' : 'Filtrar índice'}</span>
            <Icon name="search" />
            <input
              type="search"
              value={filter}
              onChange={e => setFilter(e.target.value)}
              placeholder={
                tab === 'scripture'
                  ? isEn
                    ? 'Search book or citation (e.g. Daniel 9, Rom 11, Revelation)...'
                    : 'Buscar libro o cita (ej. Daniel 9, Ro 11, Apocalipsis)…'
                  : isEn
                    ? 'Search author or source (e.g. Josephus, Eusebius, Turretin)...'
                    : 'Buscar autor o fuente (ej. Josefo, Eusebio, Turrettini)…'
              }
            />
          </label>
        </div>

        {!data ? (
          <p className="muted">
            {isEn
              ? 'Loading critical apparatus indices...'
              : 'Cargando índices de aparato crítico…'}
          </p>
        ) : tab === 'scripture' ? (
          <div
            id="panel-scripture"
            role="tabpanel"
            aria-labelledby="tab-scripture"
            className="teo-indices__books"
          >
            {filteredBooks.length === 0 ? (
              <p className="muted">
                {isEn
                  ? `No passages match "${filter}".`
                  : `No hay pasajes que coincidan con «${filter}».`}
              </p>
            ) : (
              filteredBooks.map(book => (
                <details
                  key={book.bookId}
                  className="teo-indices__book"
                  open={Boolean(normFilter)}
                >
                  <summary>
                    <span className="teo-indices__book-meta">
                      <span className="teo-indices__testament">{book.testament}</span>
                      <strong>{book.bookName}</strong>
                    </span>
                    <span className="teo-indices__count">
                      {book.passages.length}{' '}
                      {isEn
                        ? book.passages.length === 1
                          ? 'citation'
                          : 'citations'
                        : book.passages.length === 1
                          ? 'cita'
                          : 'citas'}
                    </span>
                  </summary>
                  <ul className="teo-indices__passages">
                    {book.passages.slice(0, normFilter ? 80 : 40).map(p => (
                      <li key={p.label} className="teo-indices__passage">
                        <span className="teo-indices__ref">{p.label}</span>
                        <div className="teo-indices__links">
                          {p.c.map(chKey => {
                            const ch = chaptersDict[chKey];
                            if (!ch) return null;
                            return (
                              <Link
                                key={chKey}
                                to={`${baseRoute}/${ch.tomoId}/${ch.urlSlug}/`}
                                className="teo-indices__chip"
                                title={ch.title}
                              >
                                {isEn ? 'Vol.' : 'T.'}{ch.tomoNum} · {ch.code}
                              </Link>
                            );
                          })}
                        </div>
                      </li>
                    ))}
                  </ul>
                  {!normFilter && book.passages.length > 40 && (
                    <p className="teo-indices__more muted">
                      {isEn
                        ? `Showing 40 of ${book.passages.length} citations from ${book.bookName}. Use the filter above to narrow by chapter (e.g. "${book.abbr} 24").`
                        : `Mostrando 40 de ${book.passages.length} citas de ${book.bookName}. Usa el filtro superior para acotar por capítulo (ej. «${book.abbr} 24»).`}
                    </p>
                  )}
                </details>
              ))
            )}
          </div>
        ) : (
          <div
            id="panel-sources"
            role="tabpanel"
            aria-labelledby="tab-sources"
            className="teo-indices__sources"
          >
            {filteredSources.length === 0 ? (
              <p className="muted">
                {isEn
                  ? `No sources match "${filter}".`
                  : `No hay fuentes que coincidan con «${filter}».`}
              </p>
            ) : (
              filteredSources.map(src => (
                <article key={src.id} className="teo-indices__source">
                  <div className="teo-indices__source-head">
                    <h3>{src.name}</h3>
                    <span className="teo-indices__period">{src.period}</span>
                  </div>
                  <div className="teo-indices__links">
                    {src.c.map(chKey => {
                      const ch = chaptersDict[chKey];
                      if (!ch) return null;
                      return (
                        <Link
                          key={chKey}
                          to={`${baseRoute}/${ch.tomoId}/${ch.urlSlug}/`}
                          className="teo-indices__chip"
                        >
                          {isEn ? 'Volume' : 'Tomo'} {ch.tomoNum} · {ch.title}
                        </Link>
                      );
                    })}
                  </div>
                </article>
              ))
            )}
          </div>
        )}
      </div>
    </section>
  );
}
