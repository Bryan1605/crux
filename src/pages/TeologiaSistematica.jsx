import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { gsap } from 'gsap';
import { motion } from 'motion/react';

import autor from '../../content/autor.json';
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
import { TEOLOGIA_DEFAULT_DATES, teologiaCapituloSeo, teologiaSeo } from '../lib/teologiaSeo';

import './TeologiaSistematica.css';

const PAPER_KEY = 'crux.teologia.papel';
const FONT_KEY = 'crux.teologia.letra';
const FS_MIN = 15;
const FS_MAX = 22;

const PAPERS = [
  { id: 'noche', label: 'Noche', swatch: '#0e0e12' },
  { id: 'crema', label: 'Crema', swatch: '#fbf8f1' },
  { id: 'sepia', label: 'Sepia', swatch: '#f3e7d1' }
];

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
    /* modo privado */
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

function createRefButton(doc, label, ref) {
  const btn = doc.createElement('button');
  btn.type = 'button';
  btn.className = 'teo-bref';
  btn.textContent = label;
  btn.dataset.bref = JSON.stringify(ref);
  btn.title = `Abrir ${ref.bookName} ${ref.chapter} en NTV y original`;
  return btn;
}

/** Convierte Markdown a HTML, inyecta ids en <h2> y convierte citas bíblicas (en backticks o prosa) en botones interactivos. */
function compileChapterHtml(markdownText, baseContext = {}) {
  const rawHtml = renderProse(markdownText);
  if (typeof DOMParser === 'undefined') return rawHtml;
  const doc = new DOMParser().parseFromString(rawHtml, 'text/html');
  const seen = new Map();
  doc.querySelectorAll('h2').forEach(h2 => {
    const base = slugifyHeading(h2.textContent) || 'seccion';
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
      frag.appendChild(createRefButton(doc, item.label, item.ref));
    });
    code.replaceWith(frag);
  });

  // Enlaza también citas bíblicas explícitas en texto corrido (sin modificar enlaces, títulos ni botones)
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
      frag.appendChild(createRefButton(doc, hit.text, hit.ref));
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
/* Lector de Folio inmersivo                                                  */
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
  jsonLd
}) {
  const navigate = useNavigate();
  const [state, setState] = useState({ status: 'loading', html: '' });
  const [activeSec, setActiveSec] = useState(chapter.sections?.[0]?.id || '');
  const [tocOpen, setTocOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeRef, setActiveRef] = useState(null);
  const articleRef = useRef(null);

  const chapterMedia = useMemo(
    () => getChapterMedia(volume.id, chapter.slug),
    [volume.id, chapter.slug]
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
        if (volume.id === 'tomo-2') {
          const m = /^Cap-(\d+)/i.exec(chapter.slug);
          baseCtx = {
            bookId: 'apocalipsis',
            bookName: 'Apocalipsis',
            chapter: m ? Number(m[1]) : null
          };
        } else if (volume.id === 'tomo-3') {
          baseCtx = {
            bookId: 'mateo',
            bookName: 'Mateo',
            chapter: chapter.slug.startsWith('06') ? 25 : 24
          };
        }
        setState({ status: 'ok', html: compileChapterHtml(md, baseCtx) });
        setActiveSec(chapter.sections?.[0]?.id || '');
      })
      .catch(() => {
        if (alive) setState({ status: 'error', html: '' });
      });

    return () => {
      alive = false;
    };
  }, [chapter]);

  // Barra de progreso de lectura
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

  // Seguimiento de la sección visible en el índice lateral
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
          /* cita malformada */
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
          <Link className="teo-ctrl teo-ctrl--back" to={`/teologia/?tomo=${volume.id}`}>
            <Icon name="back" />
            <span>Índice de tomos</span>
          </Link>

          <div className="teo-reader__crumb" aria-label="Ubicación del capítulo">
            <span>Tomo {volume.num}</span>
            <span aria-hidden="true">/</span>
            <strong>{chapter.code}</strong>
          </div>

          <div className="teo-reader__tools">
            <div className="teo-papers" role="group" aria-label="Tema de papel">
              {PAPERS.map(p => (
                <button
                  key={p.id}
                  type="button"
                  className="teo-paper-btn"
                  aria-pressed={paper === p.id}
                  aria-label={`Papel ${p.label}`}
                  title={`Papel ${p.label}`}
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

            <div className="teo-fontsize" role="group" aria-label="Tamaño de letra">
              <button
                type="button"
                className="teo-ctrl"
                onClick={() => setFontSize(f => Math.max(FS_MIN, f - 1))}
                disabled={fontSize <= FS_MIN}
                aria-label="A− Reducir tamaño de letra"
              >
                A−
              </button>
              <button
                type="button"
                className="teo-ctrl"
                onClick={() => setFontSize(f => Math.min(FS_MAX, f + 1))}
                disabled={fontSize >= FS_MAX}
                aria-label="A+ Aumentar tamaño de letra"
              >
                A+
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container teo-reader__layout">
        <aside className="teo-toc" aria-label="Índice del capítulo">
          <button
            type="button"
            className="teo-toc__toggle"
            aria-expanded={tocOpen}
            onClick={() => setTocOpen(o => !o)}
          >
            <Icon name="list" />
            <span>En este capítulo ({chapter.sections.length})</span>
          </button>

          <div className={`teo-toc__panel${tocOpen ? ' is-open' : ''}`}>
            <p className="teo-toc__head">En este capítulo</p>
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
              <span>Tomo {volume.num}</span>
              <span aria-hidden="true">·</span>
              <span>{chapter.code}</span>
              <span aria-hidden="true">·</span>
              <span>{chapter.minutes} min de lectura</span>
              <span aria-hidden="true">·</span>
              <span>{chapter.words.toLocaleString('es-ES')} palabras</span>
            </div>
            <AuthorByline
              published={chapter.published || TEOLOGIA_DEFAULT_DATES.published}
              updated={chapter.updated || TEOLOGIA_DEFAULT_DATES.updated}
            />
            <div style={{ marginTop: '0.75rem' }}>
              <ShareButton
                path={`/teologia/${volume.id}/${chapter.urlSlug}/`}
                title={chapter.title}
                label="Compartir capítulo"
              />
            </div>
          </header>

          <ChapterMediaStage media={chapterMedia} />

          {chapterMedia.synoptic && (
            <SynopticComparator chapterSlug={chapter.slug} />
          )}

          {chapterMedia.aid && (
            <ChapterMotionAid aidType={chapterMedia.aid} />
          )}

          {state.status === 'loading' && (
            <div className="teo-folio__state" aria-busy="true">
              Abriendo folio del capítulo…
            </div>
          )}

          {state.status === 'error' && (
            <div className="teo-folio__state">
              <p>No se pudo cargar este capítulo. Comprueba tu conexión e inténtalo de nuevo.</p>
              <Link className="btn btn--ghost" to={`/teologia/?tomo=${volume.id}`}>
                Volver al índice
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

          <WitnessGallery witnesses={chapterMedia.witnesses} />

          <nav className="teo-pager" aria-label="Navegación entre capítulos">
            {prevItem ? (
              <Link
                className="teo-pager__btn"
                to={`/teologia/${prevItem.tomo.id}/${prevItem.chapter.urlSlug}/`}
              >
                <span className="teo-pager__dir">
                  <Icon name="back" /> Capítulo anterior · Tomo {prevItem.tomo.num}
                </span>
                <strong>{prevItem.chapter.title}</strong>
              </Link>
            ) : (
              <div />
            )}

            {nextItem && (
              <Link
                className="teo-pager__btn teo-pager__btn--next"
                to={`/teologia/${nextItem.tomo.id}/${nextItem.chapter.urlSlug}/`}
              >
                <span className="teo-pager__dir">
                  Siguiente capítulo · Tomo {nextItem.tomo.num} <Icon name="next" />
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
      />
    </main>
  );
}

/* -------------------------------------------------------------------------- */
/* Página principal: Hub editorial de los III Tomos                           */
/* -------------------------------------------------------------------------- */

export default function TeologiaSistematica() {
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

  const paramTomo = routeTomo || searchParams.get('tomo') || 'tomo-1';
  const paramDoc = routeCap || searchParams.get('doc') || '';

  useEffect(() => {
    writePref(PAPER_KEY, paper);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('crux:teologia-paper', { detail: paper }));
    }
  }, [paper]);

  useEffect(() => {
    const onPaperEvent = e => {
      const next = e.detail;
      if (next && PAPERS.some(p => p.id === next)) {
        setPaper(prev => (prev === next ? prev : next));
      }
    };
    window.addEventListener('crux:teologia-paper', onPaperEvent);
    return () => window.removeEventListener('crux:teologia-paper', onPaperEvent);
  }, []);

  useEffect(() => {
    writePref(FONT_KEY, fontSize);
  }, [fontSize]);

  useEffect(() => {
    let alive = true;
    fetch(assetUrl('/textos/teologia/index.json'))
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
  }, []);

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

  const baseSeo = teologiaSeo(site.marca.nombre);
  const capSeo = useMemo(
    () =>
      activeSelection.chapter && activeSelection.volume
        ? teologiaCapituloSeo(activeSelection.volume, activeSelection.chapter, site.marca.nombre)
        : null,
    [activeSelection.chapter, activeSelection.volume, site.marca.nombre]
  );

  const chapterOgImage = useMemo(() => {
    if (activeSelection.chapter && activeSelection.volume) {
      return ogImageForRoute(`/teologia/${activeSelection.volume.id}/${activeSelection.chapter.urlSlug}`);
    }
    return ogImageForRoute('/teologia');
  }, [activeSelection.chapter, activeSelection.volume]);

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
    if (activeSelection.chapter && activeSelection.volume) {
      const vol = activeSelection.volume;
      const chap = activeSelection.chapter;
      return [
        { label: 'Inicio', to: '/' },
        { label: 'Teología Sistemática', to: '/teologia/' },
        { label: vol.shortLabel || `Tomo ${vol.num}`, to: `/teologia/?tomo=${vol.id}` },
        { label: chap.title, to: `/teologia/${vol.id}/${chap.urlSlug}/`, current: true }
      ];
    }
    return [
      { label: 'Inicio', to: '/' },
      { label: 'Teología Sistemática', to: '/teologia/', current: true }
    ];
  }, [activeSelection.chapter, activeSelection.volume]);

  const jsonLd = useMemo(() => {
    if (activeSelection.chapter && activeSelection.volume && capSeo) {
      const vol = activeSelection.volume;
      const chap = activeSelection.chapter;
      const pageUrl = `${SITE_URL}/teologia/${vol.id}/${chap.urlSlug}/`;
      return pageGraphSchema({
        site,
        autor,
        extra: [
          articleSchema({
            titulo: capSeo.title,
            descripcion: capSeo.description,
            url: pageUrl,
            imagen: chapterOgImage,
            publicado: chap.published || TEOLOGIA_DEFAULT_DATES.published,
            actualizado: chap.updated || TEOLOGIA_DEFAULT_DATES.updated,
            autorId: AUTHOR_ID
          }),
          breadcrumbSchema(crumbs, pageUrl)
        ]
      });
    }
    return pageGraphSchema({
      site,
      autor,
      extra: [breadcrumbSchema(crumbs, `${SITE_URL}/teologia/`)]
    });
  }, [site, activeSelection.chapter, activeSelection.volume, capSeo, chapterOgImage, crumbs]);

  // Entrada cinética editorial del hero (solo cuando no está abierto el lector)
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
      navigate(`/teologia/${tomoId}/${targetSlug}/`);
    },
    [catalog, navigate]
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

  if (loadError) {
    return (
      <main id="main" className="teo-page">
        <div className="container teo-state">
          <h1>Teología Sistemática del Preterismo Parcial</h1>
          <p className="muted">No se pudo cargar el catálogo de los cuatro tomos.</p>
        </div>
      </main>
    );
  }

  if (!catalog) {
    return (
      <main id="main" className="teo-page">
        <div className="container teo-state" aria-busy="true">
          <p className="muted">Cargando los cuatro tomos de Teología Sistemática…</p>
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
      />
    );
  }

  const activeVol = activeSelection.volume || catalog.tomos[0];

  return (
    <main id="main" className="teo-page">
      <JsonLd data={jsonLd} />
      <header ref={heroRef} className="teo-hero">
        {catalog.heroImage && (
          <div className="teo-hero__media" aria-hidden="true">
            <img src={assetUrl(catalog.heroImage)} alt={`Portada de ${catalog.title}`.slice(0, 125)} />
          </div>
        )}
        <div className="container teo-hero__inner">
          <h1 className="teo-hero__title">Teología Sistemática del Preterismo Parcial</h1>

          <div className="teo-hero__rule" aria-hidden="true" />

          <div className="teo-hero__grid">
            <div className="teo-hero__copy">
              <p className="teo-hero__lead">
                Obra doctrinal en cuatro tomos sobre el amilenialismo reformado y el preterismo parcial ortodoxo: la estructura bíblica de los Dos Siglos aplicada desde la teología sistemática hasta el Apocalipsis completo, el Discurso del Monte de los Olivos, los textos críticos epistolares y la apologética comparativa.
              </p>
              <div className="teo-hero__actions">
                <Link
                  className="btn btn--primary teo-btn"
                  to={`/teologia/${catalog.tomos[0].id}/${catalog.tomos[0].chapters[0].urlSlug}/`}
                >
                  <Icon name="book" />
                  <span>Comenzar por el Bloque I</span>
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
                  <span>Explorar los {catalog.totals.chapters} capítulos</span>
                  <Icon name="arrowRight" />
                </button>
              </div>
            </div>

            <dl className="teo-hero__ledger">
              <div>
                <dt>Volúmenes</dt>
                <dd className="tabular-nums">{catalog.totals.volumes} tomos</dd>
              </div>
              <div>
                <dt>Extensión total</dt>
                <dd className="tabular-nums">{catalog.totals.chapters} capítulos</dd>
              </div>
              <div>
                <dt>Cuerpo escrito</dt>
                <dd className="tabular-nums">{catalog.totals.words.toLocaleString('es-ES')} palabras</dd>
              </div>
              <div>
                <dt>Lectura estimada</dt>
                <dd className="tabular-nums">~{catalog.totals.hours} horas</dd>
              </div>
            </dl>
          </div>
        </div>
      </header>

      <DosSiglosDiagram onOpenChapter={openChapter} />

      <section
        ref={catalogSectionRef}
        className="teo-catalog"
        aria-labelledby="teo-catalog-heading"
      >
        <div className="container">
          <div className="teo-catalog__head">
            <h2 id="teo-catalog-heading">Índice de los Cuatro Tomos</h2>
            <p className="muted">
              Elige un volumen para navegar por sus capítulos o filtra por pasaje bíblico, doctrina o término teológico.
            </p>
          </div>

          <div className="teo-volumes" role="tablist" aria-label="Seleccionar tomo">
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
                  <span className="teo-volume-tab__num">Tomo {vol.num}</span>
                  <strong className="teo-volume-tab__title">{vol.title}</strong>
                  <span className="teo-volume-tab__meta">
                    {vol.chapterCount} capítulos · {vol.words.toLocaleString('es-ES')} palabras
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
                <img src={assetUrl(activeVol.cover)} alt={`Portada de ${activeVol.title}`.slice(0, 125)} loading="lazy" />
              ) : (
                <div className="teo-plate__typographic">
                  <span className="teo-plate__roman">{activeVol.num}</span>
                  <span className="teo-plate__line" />
                  <span className="teo-plate__cap">Tomo {activeVol.num}</span>
                </div>
              )}
            </div>

            <div className="teo-plate__body">
              <h3>{activeVol.title}</h3>
              <p className="teo-plate__sub">{activeVol.subtitle}</p>
              <p className="teo-plate__summary">{activeVol.summary}</p>
              <div className="teo-plate__foot">
                <span>{activeVol.chapterCount} entregas redactadas</span>
                <span aria-hidden="true">·</span>
                <span>~{activeVol.minutes} min de lectura completa</span>
                <Link
                  className="btn btn--ghost teo-btn"
                  to={`/teologia/${activeVol.id}/${activeVol.chapters[0].urlSlug}/`}
                >
                  <span>Abrir {activeVol.chapters[0].code}</span>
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
                placeholder="Filtrar por capítulo, pasaje (ej. Mt 24, Ap 20, Dn 9) o término…"
              />
            </label>

            <button
              type="button"
              className="chip teo-scope-btn"
              aria-pressed={searchAll}
              onClick={() => setSearchAll(s => !s)}
            >
              {searchAll ? 'Buscando en los 4 tomos' : `Solo en Tomo ${activeVol.num}`}
            </button>
          </div>

          {filteredItems.length === 0 ? (
            <div className="teo-empty">
              <p>No hay capítulos que coincidan con «{query}».</p>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => {
                  setQuery('');
                  setSearchAll(true);
                }}
              >
                Limpiar filtro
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
                    to={`/teologia/${tomo.id}/${chapter.urlSlug}/`}
                  >
                    <div className="teo-item__code">
                      {searchAll && <span>Tomo {tomo.num} · </span>}
                      <strong>{chapter.code}</strong>
                    </div>

                    <div className="teo-item__main">
                      <h3>{chapter.title}</h3>
                      {chapter.thesis && <p>{chapter.thesis}</p>}
                    </div>

                    <div className="teo-item__aside">
                      <span>{chapter.minutes} min</span>
                      <span className="teo-item__words">
                        {chapter.words.toLocaleString('es-ES')} pal.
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
            <h2 id="teo-all-index-heading">Todos los capítulos ({catalog.totals.chapters})</h2>
            <p className="muted">Acceso directo por tomo a cada capítulo completo.</p>
          </div>
          <div className="teo-all-index__grid">
            {catalog.tomos.map(tomo => (
              <div
                key={tomo.id}
                className="teo-all-index__col"
                style={{ '--vol-accent': tomo.accent }}
              >
                <h3>
                  Tomo {tomo.num} · {tomo.title}
                </h3>
                <ol>
                  {tomo.chapters.map(ch => (
                    <li key={ch.id}>
                      <Link to={`/teologia/${tomo.id}/${ch.urlSlug}/`}>{ch.title}</Link>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ApparatusIndices />
    </main>
  );
}

function ApparatusIndices() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('scripture');
  const [filter, setFilter] = useState('');

  useEffect(() => {
    let alive = true;
    fetch(assetUrl('/textos/teologia/indices.json'))
      .then(r => (r.ok ? r.json() : null))
      .then(json => {
        if (alive && json) setData(json);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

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
        // «Daniel 9» / «Dn 9:24»: libro + referencia dentro del libro
        const prefix = [name, abbr].find(
          n => normFilter === n || normFilter.startsWith(`${n} `)
        );
        if (prefix) {
          const rest = normFilter.slice(prefix.length).trim();
          const passages = rest
            ? book.passages.filter(p => {
                const ref = fold(p.label).slice(abbr.length).trim();
                return ref === rest || ref.startsWith(`${rest}:`) || ref.startsWith(rest + '–');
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
            <span className="eyebrow">Aparato crítico</span>
            <h2 id="teo-indices-heading">Índices de consulta rápida</h2>
            <p className="muted">
              Localiza dónde se cita y expone cada pasaje bíblico o fuente patrística e histórica a lo largo de los cuatro tomos.
            </p>
          </div>
          {data && (
            <div className="teo-indices__stats">
              <span>{data.scripture.length} libros · {totalPassages.toLocaleString('es-ES')} pasajes</span>
              <span>{data.sources.length} fuentes patrísticas e históricas</span>
            </div>
          )}
        </div>

        <div className="teo-indices__controls">
          <div className="teo-indices__tabs" role="tablist" aria-label="Tipo de índice">
            <button
              type="button"
              role="tab"
              id="tab-scripture"
              aria-selected={tab === 'scripture'}
              aria-controls="panel-scripture"
              className={`teo-indices__tab ${tab === 'scripture' ? 'is-active' : ''}`}
              onClick={() => setTab('scripture')}
            >
              Pasajes bíblicos ({data ? data.scripture.length : '…'})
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
              Fuentes patrísticas e históricas ({data ? data.sources.length : '…'})
            </button>
          </div>

          <label className="teo-indices__search">
            <span className="visually-hidden">Filtrar índice</span>
            <Icon name="search" />
            <input
              type="search"
              value={filter}
              onChange={e => setFilter(e.target.value)}
              placeholder={
                tab === 'scripture'
                  ? 'Buscar libro o cita (ej. Daniel 9, Ro 11, Apocalipsis)…'
                  : 'Buscar autor o fuente (ej. Josefo, Eusebio, Turrettini)…'
              }
            />
          </label>
        </div>

        {!data ? (
          <p className="muted">Cargando índices de aparato crítico…</p>
        ) : tab === 'scripture' ? (
          <div
            id="panel-scripture"
            role="tabpanel"
            aria-labelledby="tab-scripture"
            className="teo-indices__books"
          >
            {filteredBooks.length === 0 ? (
              <p className="muted">No hay pasajes que coincidan con «{filter}».</p>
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
                      {book.passages.length} {book.passages.length === 1 ? 'cita' : 'citas'}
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
                                to={`/teologia/${ch.tomoId}/${ch.urlSlug}/`}
                                className="teo-indices__chip"
                                title={ch.title}
                              >
                                T.{ch.tomoNum} · {ch.code}
                              </Link>
                            );
                          })}
                        </div>
                      </li>
                    ))}
                  </ul>
                  {!normFilter && book.passages.length > 40 && (
                    <p className="teo-indices__more muted">
                      Mostrando 40 de {book.passages.length} citas de {book.bookName}. Usa el filtro superior para acotar por capítulo (ej. «{book.abbr} 24»).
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
              <p className="muted">No hay fuentes que coincidan con «{filter}».</p>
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
                          to={`/teologia/${ch.tomoId}/${ch.urlSlug}/`}
                          className="teo-indices__chip"
                        >
                          Tomo {ch.tomoNum} · {ch.title}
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
