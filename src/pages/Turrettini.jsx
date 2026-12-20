import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import autor from '../../content/autor.json';
import AuthorByline from '../components/AuthorByline';
import Breadcrumb from '../components/Breadcrumb';
import JsonLd from '../components/JsonLd';
import ScriptureDrawer from '../components/ScriptureDrawer';
import ShareButton from '../components/ShareButton';
import NotFound from './NotFound';
import { assetUrl } from '../lib/assets';
import { findPlainBibleRefs } from '../lib/bibleRefs';
import { renderProse } from '../lib/markdown';
import { ogImageForRoute } from '../lib/og';
import { AUTHOR_ID, articleSchema, breadcrumbSchema, pageGraphSchema } from '../lib/schema';
import { SITE_URL, useSeo, useSite } from '../lib/site';
import { TURRETTINI_DATES, turrettiniWorkSeo } from '../lib/turrettiniSeo';

import './Turrettini.css';

const PAPER_KEY = 'crux.teologia.papel';
const FONT_KEY = 'crux.turrettini.letra';
const FS_MIN = 15;
const FS_MAX = 22;

const PAPERS = [
  { id: 'noche', label: 'Noche', swatch: '#0e0e12' },
  { id: 'crema', label: 'Crema', swatch: '#fbf8f1' },
  { id: 'sepia', label: 'Sepia', swatch: '#f3e7d1' }
];

let cachedTurrettiniIndex = null;

function slugifyHeading(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function stripHeadingEmoji(text) {
  return String(text || '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function createRefButton(doc, label, ref) {
  const btn = doc.createElement('button');
  btn.type = 'button';
  btn.className = 'tur-bref';
  btn.textContent = label;
  btn.dataset.bref = JSON.stringify(ref);
  btn.title = `Abrir ${ref.bookName} ${ref.chapter} en NTV y texto original`;
  return btn;
}

/** Inyecta botones interactivos para citas bíblicas (soporta coma europea `2 Tes 2,4`). */
function linkifyBibleRefsInContainer(doc, rootEl) {
  const walker = doc.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  let node;
  while ((node = walker.nextNode())) {
    if (!node.nodeValue || !/\d/.test(node.nodeValue)) continue;
    const parent = node.parentElement;
    if (!parent || parent.closest('a, button, code, pre, h1, h2, h3, h4, h5, h6')) continue;
    if (!parent.closest('p, li, blockquote, td, dd, div')) continue;
    textNodes.push(node);
  }

  for (const textNode of textNodes) {
    const text = textNode.nodeValue;
    const hits = findPlainBibleRefs(text, { allowCommaChapterVerse: true });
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
}

/** Reemplaza `[^N]` en texto corrido por botones superíndice interactivos. */
function linkifyFootnotesInContainer(doc, rootEl, footnoteMap) {
  const walker = doc.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  let node;
  while ((node = walker.nextNode())) {
    if (!node.nodeValue || !node.nodeValue.includes('[^')) continue;
    const parent = node.parentElement;
    if (!parent || parent.closest('a, button, code, pre')) continue;
    textNodes.push(node);
  }

  const fnRe = /\[\^(\d+)\]/g;
  for (const textNode of textNodes) {
    const text = textNode.nodeValue;
    fnRe.lastIndex = 0;
    let m;
    let cursor = 0;
    const frag = doc.createDocumentFragment();
    let matched = false;

    while ((m = fnRe.exec(text))) {
      const num = m[1];
      if (!footnoteMap.has(num)) continue;
      matched = true;
      if (m.index > cursor) {
        frag.appendChild(doc.createTextNode(text.slice(cursor, m.index)));
      }
      const sup = doc.createElement('sup');
      sup.className = 'tur-fn-sup';
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'tur-fn-btn';
      btn.dataset.fn = num;
      btn.textContent = num;
      btn.setAttribute('aria-label', `Ver nota crítica ${num}`);
      btn.title = `Nota crítica ${num}`;
      sup.appendChild(btn);
      frag.appendChild(sup);
      cursor = m.index + m[0].length;
    }

    if (matched) {
      if (cursor < text.length) {
        frag.appendChild(doc.createTextNode(text.slice(cursor)));
      }
      textNode.replaceWith(frag);
    }
  }
}

function uniqueId(seen, base) {
  const clean = base || 'seccion';
  const count = (seen.get(clean) || 0) + 1;
  seen.set(clean, count);
  return { id: count > 1 ? `${clean}-${count}` : clean, count };
}

/**
 * Parsea cualquier obra Markdown de la Biblioteca Turrettini:
 * - Separa el aparato final de notas (`## Notas...`) y extrae `[^N]: ...`,
 * - Toma el cuerpo a partir del primer `## ` (con o sin numeración),
 * - Asigna IDs únicos estables a H2, H3 y H4,
 * - Extrae píldoras de navegación por Cuestiones (`Cuestión I..N`) o secciones romanas (`§ I..N`),
 * - Enlaza citas bíblicas (coma europea) y superíndices de notas críticas.
 */
function parseTurrettiniMarkdown(rawMd) {
  const normalized = String(rawMd || '').replace(/\r\n/g, '\n');

  const notesHeaderRe = /\n##\s+Notas[^\n]*\n/i;
  const notesMatch = notesHeaderRe.exec(normalized);
  const bodyPart = notesMatch ? normalized.slice(0, notesMatch.index) : normalized;
  const notesRaw = notesMatch ? normalized.slice(notesMatch.index + notesMatch[0].length) : '';

  const footnotes = [];
  const footnoteMap = new Map();
  const fnLines = notesRaw.split('\n');
  let currentFn = null;
  for (const line of fnLines) {
    const defMatch = /^\[\^(\d+)\]:\s*(.*)$/.exec(line);
    if (defMatch) {
      currentFn = { num: defMatch[1], raw: defMatch[2].trim() };
      footnotes.push(currentFn);
    } else if (currentFn && line.trim()) {
      currentFn.raw += ` ${line.trim()}`;
    }
  }

  for (const fn of footnotes) {
    const rawHtml = renderProse(fn.raw);
    let enhancedHtml = rawHtml;
    if (typeof DOMParser !== 'undefined') {
      const d = new DOMParser().parseFromString(rawHtml, 'text/html');
      linkifyBibleRefsInContainer(d, d.body);
      enhancedHtml = d.body.innerHTML;
    }
    const entry = { num: fn.num, html: enhancedHtml };
    footnoteMap.set(fn.num, entry);
  }

  const firstH2Idx = bodyPart.search(/^##\s+/m);
  const mainMd = firstH2Idx >= 0 ? bodyPart.slice(firstH2Idx) : bodyPart;

  const rawBodyHtml = renderProse(mainMd);
  const mainSections = [];
  const navPills = [];

  if (typeof DOMParser === 'undefined') {
    return { bodyHtml: rawBodyHtml, mainSections, navPills, navMode: 'none', footnotes, footnoteMap };
  }

  const doc = new DOMParser().parseFromString(rawBodyHtml, 'text/html');
  const seen = new Map();

  doc.querySelectorAll('h2').forEach(h2 => {
    const clean = stripHeadingEmoji(h2.textContent);
    h2.textContent = clean;
    const { id } = uniqueId(seen, slugifyHeading(clean) || 'seccion');
    h2.id = id;
    mainSections.push({ id, title: clean });
  });

  const allH3 = [...doc.querySelectorAll('h3')];
  const allH4 = [...doc.querySelectorAll('h4')];
  const hasQuestions = allH3.some(h3 => /^Cuesti[oó]n\s+([IVXLCDM]+)\b/i.test((h3.textContent || '').trim()));
  const hasH3Roman = !hasQuestions && allH3.some(h3 => /^§\s*([IVXLCDM]+)\b/.test((h3.textContent || '').trim()));
  const hasH4Roman = !hasQuestions && !hasH3Roman && allH4.some(h4 => /^§\s*([IVXLCDM]+)\b/.test((h4.textContent || '').trim()));

  let navMode = 'none';
  if (hasQuestions) navMode = 'questions';
  else if (hasH3Roman || hasH4Roman) navMode = 'roman';

  allH3.forEach(h3 => {
    const txt = (h3.textContent || '').trim();
    if (hasQuestions) {
      const qMatch = /^Cuesti[oó]n\s+([IVXLCDM]+)\b/i.exec(txt);
      if (qMatch) {
        const numeral = qMatch[1].toUpperCase();
        const { id } = uniqueId(seen, `q-${numeral.toLowerCase()}`);
        h3.id = id;
        h3.classList.add('tur-roman-heading');
        navPills.push({ id, label: `Q. ${numeral}`, numeral: `Q. ${numeral}` });
        return;
      }
    } else if (hasH3Roman) {
      const rMatch = /^§\s*([IVXLCDM]+)\b/.exec(txt);
      if (rMatch) {
        const numeral = rMatch[1].toUpperCase();
        const { id } = uniqueId(seen, `sec-${numeral.toLowerCase()}`);
        h3.id = id;
        h3.classList.add('tur-roman-heading');
        navPills.push({ id, label: `§ ${numeral}`, numeral });
        return;
      }
    }
    const { id } = uniqueId(seen, slugifyHeading(txt) || 'sub');
    h3.id = id;
  });

  let h4Part = 1;
  allH4.forEach(h4 => {
    const txt = (h4.textContent || '').trim();
    const rMatch = /^§\s*([IVXLCDM]+)\b/.exec(txt);
    if (hasH4Roman && rMatch) {
      const numeral = rMatch[1].toUpperCase();
      const { id, count } = uniqueId(seen, `sec-${numeral.toLowerCase()}`);
      if (count > h4Part) h4Part = count;
      h4.id = id;
      h4.classList.add('tur-roman-heading');
      const pillNum = h4Part > 1 ? `II·${numeral}` : numeral;
      navPills.push({ id, label: `§ ${numeral}`, numeral: pillNum });
      return;
    }
    if (rMatch) {
      const numeral = rMatch[1].toUpperCase();
      const { id } = uniqueId(seen, `sec-${numeral.toLowerCase()}`);
      h4.id = id;
      return;
    }
    const { id } = uniqueId(seen, slugifyHeading(txt) || 'sub-h4');
    h4.id = id;
  });

  linkifyFootnotesInContainer(doc, doc.body, footnoteMap);
  linkifyBibleRefsInContainer(doc, doc.body);

  doc.querySelectorAll('table').forEach(table => {
    table.setAttribute('tabindex', '0');
  });

  return {
    bodyHtml: doc.body.innerHTML,
    mainSections,
    navPills,
    navMode,
    footnotes: [...footnoteMap.values()],
    footnoteMap
  };
}

function readStoredPaper() {
  try {
    const v = window.localStorage.getItem(PAPER_KEY);
    if (v && PAPERS.some(p => p.id === v)) return v;
  } catch {
    /* modo privado */
  }
  return 'noche';
}

function readStoredFontSize() {
  try {
    const v = Number(window.localStorage.getItem(FONT_KEY));
    if (Number.isFinite(v) && v >= FS_MIN && v <= FS_MAX) return v;
  } catch {
    /* modo privado */
  }
  return 18;
}

function buildCoverAlt(work, enlarged = false) {
  const prefix = enlarged ? 'Portada ampliada de ' : 'Portada de ';
  const base = `${prefix}${work.title} de ${work.author || 'Francisco Turretini'}`;
  return base.length > 125 ? base.slice(0, 122).trimEnd() : base;
}

export default function Turrettini() {
  const { slug } = useParams();
  const site = useSite();
  const navigate = useNavigate();

  const [indexState, setIndexState] = useState(() => ({
    status: cachedTurrettiniIndex ? 'ok' : 'loading',
    data: cachedTurrettiniIndex
  }));
  const [paper, setPaper] = useState(readStoredPaper);
  const [fontSize, setFontSize] = useState(readStoredFontSize);
  const [progress, setProgress] = useState(0);
  const [activeSec, setActiveSec] = useState('');
  const [activeRef, setActiveRef] = useState(null);
  const [activeFnNum, setActiveFnNum] = useState(null);
  const [sectionsExpanded, setSectionsExpanded] = useState(false);
  const [coverZoomOpen, setCoverZoomOpen] = useState(false);
  const [docState, setDocState] = useState({
    status: 'loading',
    bodyHtml: '',
    mainSections: [],
    navPills: [],
    navMode: 'none',
    footnotes: [],
    footnoteMap: new Map()
  });

  const articleRef = useRef(null);
  const fnCloseRef = useRef(null);
  const lightboxCloseRef = useRef(null);

  useEffect(() => {
    if (cachedTurrettiniIndex) return undefined;
    let alive = true;
    fetch(assetUrl('/textos/biblioteca/turrettini/index.json'))
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(json => {
        if (!alive) return;
        cachedTurrettiniIndex = json;
        setIndexState({ status: 'ok', data: json });
      })
      .catch(() => {
        if (alive) setIndexState({ status: 'error', data: null });
      });
    return () => {
      alive = false;
    };
  }, []);

  const works = useMemo(() => indexState.data?.works || [], [indexState.data]);
  const workIndex = useMemo(() => works.findIndex(w => w.slug === slug), [works, slug]);
  const work = workIndex >= 0 ? works[workIndex] : null;
  const prevWork = workIndex > 0 ? works[workIndex - 1] : null;
  const nextWork = workIndex >= 0 && workIndex < works.length - 1 ? works[workIndex + 1] : null;

  const workPath = slug ? `/biblioteca/turrettini/${slug}` : '/biblioteca/turrettini';
  const seo = useMemo(
    () => (work ? turrettiniWorkSeo(work, site.marca.nombre) : { title: `Biblioteca Turrettini — ${site.marca.nombre}`, description: '' }),
    [work, site.marca.nombre]
  );
  const ogImg = ogImageForRoute(workPath);

  useSeo({
    ...seo,
    type: 'article',
    ogImage: ogImg
  });

  const crumbs = useMemo(() => {
    if (!work) {
      return [
        { label: 'Inicio', to: '/' },
        { label: 'Biblioteca', to: '/#biblia-title' },
        { label: 'Francisco Turrettini', to: '/biblioteca/turrettini/', current: true }
      ];
    }
    return [
      { label: 'Inicio', to: '/' },
      { label: 'Biblioteca', to: '/#biblia-title' },
      { label: 'Francisco Turrettini', to: '/biblioteca/turrettini/' },
      { label: work.shortTitle || work.title, to: `${workPath}/`, current: true }
    ];
  }, [work, workPath]);

  const jsonLd = useMemo(() => {
    if (!work) return null;
    const pageUrl = `${SITE_URL}${workPath}/`;
    const dates = work.dates || TURRETTINI_DATES;
    return pageGraphSchema({
      site,
      autor,
      extra: [
        articleSchema({
          titulo: seo.title,
          descripcion: seo.description,
          url: pageUrl,
          imagen: ogImg,
          publicado: dates.published,
          actualizado: dates.updated,
          autorId: AUTHOR_ID
        }),
        breadcrumbSchema(crumbs, pageUrl)
      ]
    });
  }, [work, site, seo, ogImg, crumbs, workPath]);

  // Cargar y compilar la obra seleccionada
  useEffect(() => {
    if (!work?.file) return undefined;
    let alive = true;
    setActiveSec('');
    setActiveFnNum(null);
    setActiveRef(null);
    setSectionsExpanded(false);
    setCoverZoomOpen(false);
    setDocState({
      status: 'loading',
      bodyHtml: '',
      mainSections: [],
      navPills: [],
      navMode: 'none',
      footnotes: [],
      footnoteMap: new Map()
    });

    fetch(assetUrl(work.file))
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then(md => {
        if (!alive) return;
        const parsed = parseTurrettiniMarkdown(md);
        setDocState({ status: 'ok', ...parsed });
        if (parsed.mainSections[0]?.id) setActiveSec(parsed.mainSections[0].id);
      })
      .catch(() => {
        if (alive) {
          setDocState(prev => ({ ...prev, status: 'error' }));
        }
      });

    return () => {
      alive = false;
    };
  }, [work?.file, slug]);

  // Sincronización bidireccional del tema de papel con MobileNav
  useEffect(() => {
    const onPaperEvent = e => {
      const next = e.detail;
      if (next && PAPERS.some(p => p.id === next)) setPaper(next);
    };
    window.addEventListener('crux:teologia-paper', onPaperEvent);
    return () => window.removeEventListener('crux:teologia-paper', onPaperEvent);
  }, []);

  const choosePaper = useCallback(id => {
    setPaper(id);
    try {
      window.localStorage.setItem(PAPER_KEY, id);
    } catch {
      /* modo privado */
    }
    window.dispatchEvent(new CustomEvent('crux:teologia-paper', { detail: id }));
  }, []);

  const changeFontSize = useCallback(delta => {
    setFontSize(prev => {
      const next = Math.min(FS_MAX, Math.max(FS_MIN, prev + delta));
      try {
        window.localStorage.setItem(FONT_KEY, String(next));
      } catch {
        /* modo privado */
      }
      return next;
    });
  }, []);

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
  }, [docState.status]);

  // Seguimiento de la sección visible en el TOC lateral
  useEffect(() => {
    if (docState.status !== 'ok' || !articleRef.current) return undefined;
    const targets = [...articleRef.current.querySelectorAll('h2[id], h3.tur-roman-heading[id], h4.tur-roman-heading[id]')];
    if (!targets.length) return undefined;

    const obs = new IntersectionObserver(
      entries => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) setActiveSec(visible[0].target.id);
      },
      { rootMargin: '-110px 0px -65% 0px', threshold: 0 }
    );
    targets.forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, [docState.status]);

  // Cerrar drawer de nota crítica con Escape y enfocar botón de cierre
  useEffect(() => {
    if (!activeFnNum) return undefined;
    const prevFocus = document.activeElement;
    fnCloseRef.current?.focus();
    const onKey = e => {
      if (e.key === 'Escape') setActiveFnNum(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
    };
  }, [activeFnNum]);

  // Cerrar lightbox de portada con Escape y devolver foco
  useEffect(() => {
    if (!coverZoomOpen) return undefined;
    const prevFocus = document.activeElement;
    lightboxCloseRef.current?.focus();
    const onKey = e => {
      if (e.key === 'Escape') setCoverZoomOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
    };
  }, [coverZoomOpen]);

  const activeLocationLabel = useMemo(() => {
    if (!activeSec) return 'Portada';
    if (activeSec === 'notas-criticas') return 'Notas críticas';
    const pill = docState.navPills.find(s => s.id === activeSec);
    if (pill) return pill.label;
    const main = docState.mainSections.find(s => s.id === activeSec);
    if (main) return main.title.replace(/^\d+\.\s*/, '');
    return 'Lectura';
  }, [activeSec, docState.mainSections, docState.navPills]);

  const handleProseClick = useCallback(
    e => {
      const fnBtn = e.target.closest('button[data-fn]');
      if (fnBtn) {
        setActiveFnNum(fnBtn.dataset.fn);
        return;
      }
      const brefBtn = e.target.closest('button[data-bref]');
      if (brefBtn) {
        try {
          setActiveRef(JSON.parse(brefBtn.dataset.bref));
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

  const jumpToId = useCallback(id => {
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }, []);

  const activeFnIndex = useMemo(() => {
    if (!activeFnNum) return -1;
    return docState.footnotes.findIndex(f => f.num === activeFnNum);
  }, [activeFnNum, docState.footnotes]);

  const activeFn = activeFnIndex >= 0 ? docState.footnotes[activeFnIndex] : null;
  const prevFn = activeFnIndex > 0 ? docState.footnotes[activeFnIndex - 1] : null;
  const nextFn =
    activeFnIndex >= 0 && activeFnIndex < docState.footnotes.length - 1
      ? docState.footnotes[activeFnIndex + 1]
      : null;

  if (indexState.status === 'ok' && !work) {
    return <NotFound />;
  }

  if (indexState.status === 'error') {
    return (
      <main id="main" className="tur-page" data-paper={paper}>
        <div className="container" style={{ paddingBlock: '3rem' }}>
          <div className="tur-state tur-state--err" role="alert">
            No se pudo cargar el catálogo de la Biblioteca Turrettini. Recarga la página o vuelve al{' '}
            <Link to="/biblioteca/turrettini/">índice de obras</Link>.
          </div>
        </div>
      </main>
    );
  }

  if (!work) {
    return (
      <main id="main" className="tur-page" data-paper={paper}>
        <div className="container" style={{ paddingBlock: '3rem' }}>
          <div className="tur-state" role="status">
            Cargando ficha editorial…
          </div>
        </div>
      </main>
    );
  }

  const dates = work.dates || TURRETTINI_DATES;
  const pillsTitle =
    docState.navMode === 'questions'
      ? `Cuestiones (${work.sectionRange || `${docState.navPills.length}`})`
      : `Secciones (${work.sectionRange || `${docState.navPills.length}`})`;
  const textAnchorId = docState.navPills[0]?.id || docState.mainSections[2]?.id || docState.mainSections[0]?.id;
  const textButtonLabel = work.sectionRange
    ? `Ir al texto íntegro (${work.sectionRange})`
    : 'Ir al texto íntegro';

  return (
    <main id="main" className="tur-page" data-paper={paper}>
      {jsonLd && <JsonLd data={jsonLd} />}

      {/* Barra fija de lectura en escritorio (en móvil se integra en MobileNav) */}
      <div className="tur-reader-bar">
        <div
          className="tur-reader-bar__progress"
          style={{ transform: `scaleX(${progress})` }}
          aria-hidden="true"
        />
        <div className="container tur-reader-bar__inner">
          <Link className="tur-bar-ctrl tur-bar-ctrl--back" to="/biblioteca/turrettini/">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
            <span>Turrettini</span>
          </Link>

          <div className="tur-reader-bar__crumb" aria-label="Ubicación en la obra">
            <span>{work.shortTitle || work.title}</span>
            <span aria-hidden="true">/</span>
            <strong>{activeLocationLabel}</strong>
          </div>

          <div className="tur-reader-bar__tools" role="group" aria-label="Preferencias de lectura">
            <div className="tur-papers" role="group" aria-label="Tema de papel">
              {PAPERS.map(p => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={paper === p.id}
                  className="tur-paper-btn"
                  onClick={() => choosePaper(p.id)}
                  aria-label={`Papel ${p.label}`}
                  title={`Papel ${p.label}`}
                >
                  <span className="tur-paper-dot" style={{ backgroundColor: p.swatch }} aria-hidden="true" />
                  <span className="tur-paper-text">{p.label}</span>
                </button>
              ))}
            </div>
            <div className="tur-font-ctrl" role="group" aria-label="Tamaño de letra">
              <button
                type="button"
                className="tur-bar-ctrl"
                onClick={() => changeFontSize(-1)}
                disabled={fontSize <= FS_MIN}
                aria-label="Reducir tamaño de letra: A−"
              >
                A−
              </button>
              <button
                type="button"
                className="tur-bar-ctrl"
                onClick={() => changeFontSize(1)}
                disabled={fontSize >= FS_MAX}
                aria-label="Aumentar tamaño de letra: A+"
              >
                A+
              </button>
            </div>
            <ShareButton title={seo.title} />
          </div>
        </div>
      </div>

      {/* Portada y contraportada editorial */}
      <header className="tur-hero">
        <div className="container tur-hero__wrap">
          <div className="tur-hero__top">
            <Breadcrumb items={crumbs} />
          </div>

          <div className="tur-cover-grid">
            <figure className="tur-cover-frame">
              <button
                type="button"
                className="tur-cover-trigger"
                onClick={() => setCoverZoomOpen(true)}
                aria-label={`Ampliar portada de ${work.title}${work.subtitle ? `: ${work.subtitle}` : ''}`}
              >
                <div className="tur-cover-book">
                  <img
                    src={assetUrl(work.cover)}
                    alt={buildCoverAlt(work)}
                    width={work.coverWidth || 819}
                    height={work.coverHeight || 1024}
                    loading="eager"
                  />
                  <span className="tur-cover-book__hinge" aria-hidden="true" />
                  <span className="tur-cover-book__zoom" aria-hidden="true">
                    Ampliar portada
                  </span>
                </div>
              </button>
              <figcaption className="tur-cover-caption">
                Edición de lectura y aparato crítico · Crux Estudios
              </figcaption>
            </figure>

            <div className="tur-blurb">
              {work.eyebrow && <p className="tur-eyebrow">{work.eyebrow}</p>}
              <h1 className="tur-title">
                {work.title}
                {work.subtitle && <span className="tur-title__sub">{work.subtitle}</span>}
              </h1>
              {work.latinTitle && (
                <p className="tur-latin" lang="la">
                  {work.latinTitle}
                </p>
              )}

              {/* Contraportada editorial */}
              {work.contraportada && (
                <div className="tur-contraportada">
                  {work.contraportada.hook && (
                    <p className="tur-contraportada__hook">{work.contraportada.hook}</p>
                  )}
                  {(work.contraportada.paragraphs || []).map((para, i) => (
                    <p key={i} dangerouslySetInnerHTML={{ __html: para }} />
                  ))}
                  {Array.isArray(work.contraportada.questions) && work.contraportada.questions.length > 0 && (
                    <ul className="tur-contraportada__list">
                      {work.contraportada.questions.map(q => (
                        <li key={q}>{q}</li>
                      ))}
                    </ul>
                  )}
                  {work.contraportada.closing && (
                    <p className="tur-contraportada__closing">{work.contraportada.closing}</p>
                  )}
                </div>
              )}

              <div className="tur-hero__actions">
                <button
                  type="button"
                  className="btn btn--primary tur-hero__btn"
                  onClick={() => jumpToId(docState.mainSections[0]?.id)}
                  disabled={!docState.mainSections[0]}
                >
                  Comenzar lectura
                </button>
                {textAnchorId && (
                  <button
                    type="button"
                    className="btn btn--ghost tur-hero__btn"
                    onClick={() => jumpToId(textAnchorId)}
                  >
                    {textButtonLabel}
                  </button>
                )}
                {docState.footnotes.length > 0 && (
                  <button
                    type="button"
                    className="btn btn--ghost tur-hero__btn"
                    onClick={() => jumpToId('notas-criticas')}
                  >
                    {docState.footnotes.length} notas críticas
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Ficha bibliográfica y criterio filológico */}
          {work.colophon && (
            <details className="tur-colophon">
              <summary className="tur-colophon__summary">
                Ficha bibliográfica y criterio filológico de esta edición
              </summary>
              <dl className="tur-colophon__grid">
                {work.colophon.praeses && (
                  <div>
                    <dt>{work.colophon.respondens ? 'Autor (Praeses)' : 'Autor'}</dt>
                    <dd>{work.colophon.praeses}</dd>
                  </div>
                )}
                {work.colophon.respondens && (
                  <div>
                    <dt>Respondente (Respondens)</dt>
                    <dd>{work.colophon.respondens}</dd>
                  </div>
                )}
                {work.colophon.categoria && (
                  <div>
                    <dt>Categoría y alcance</dt>
                    <dd>{work.colophon.categoria}</dd>
                  </div>
                )}
                {work.colophon.fuenteBase && (
                  <div>
                    <dt>Fuente base</dt>
                    <dd>{work.colophon.fuenteBase}</dd>
                  </div>
                )}
                {work.colophon.criterioFilologico && (
                  <div className="tur-colophon__full">
                    <dt>Criterio filológico</dt>
                    <dd>{work.colophon.criterioFilologico}</dd>
                  </div>
                )}
              </dl>
            </details>
          )}
        </div>
      </header>

      {/* Cuerpo del lector: TOC lateral + folio de lectura */}
      <div className="container tur-layout">
        <aside className="tur-sidebar" aria-label={`Índice de ${work.shortTitle || work.title}`}>
          <div className="tur-sidebar__inner">
            <p className="tur-sidebar__label">Contenido</p>
            <nav className="tur-toc">
              <ul className="tur-toc__list">
                {docState.mainSections.map(sec => (
                  <li key={sec.id}>
                    <button
                      type="button"
                      className={`tur-toc__link${activeSec === sec.id ? ' is-active' : ''}`}
                      onClick={() => jumpToId(sec.id)}
                    >
                      {sec.title}
                    </button>
                  </li>
                ))}
                {docState.footnotes.length > 0 && (
                  <li>
                    <button
                      type="button"
                      className={`tur-toc__link${activeSec === 'notas-criticas' ? ' is-active' : ''}`}
                      onClick={() => jumpToId('notas-criticas')}
                    >
                      Notas críticas y del traductor ({docState.footnotes.length})
                    </button>
                  </li>
                )}
              </ul>
            </nav>

            {docState.navPills.length > 0 && (
              <div className="tur-roman-nav">
                <div className="tur-roman-nav__head">
                  <p className="tur-sidebar__label">{pillsTitle}</p>
                  <button
                    type="button"
                    className="tur-roman-toggle"
                    onClick={() => setSectionsExpanded(v => !v)}
                    aria-expanded={sectionsExpanded}
                  >
                    {sectionsExpanded ? 'Contraer' : 'Ver todas'}
                  </button>
                </div>
                <div className={`tur-roman-grid${sectionsExpanded ? ' is-expanded' : ''}`}>
                  {docState.navPills.map(s => (
                    <button
                      key={s.id}
                      type="button"
                      className={`tur-roman-pill${activeSec === s.id ? ' is-active' : ''}`}
                      onClick={() => jumpToId(s.id)}
                    >
                      {s.numeral}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="tur-sidebar__hint">
              Pulsa cualquier cita bíblica (ej. <span>2 Tes 2,4</span>) para abrir el texto NTV y
              original, o cualquier superíndice para leer su nota crítica.
            </div>
          </div>
        </aside>

        <article
          ref={articleRef}
          className="tur-folio"
          style={{ '--tur-fs': `${fontSize}px` }}
          onClick={handleProseClick}
        >
          {docState.status === 'loading' && (
            <div className="tur-state" role="status">
              Cargando «{work.title}» y su aparato crítico…
            </div>
          )}

          {docState.status === 'error' && (
            <div className="tur-state tur-state--err" role="alert">
              No se pudo cargar el texto completo de la obra. Recarga la página para intentarlo de
              nuevo.
            </div>
          )}

          {docState.status === 'ok' && (
            <>
              {/* Selector rápido de § o Cuestiones para pantallas compactas */}
              {docState.navPills.length > 0 && (
                <details className="tur-mobile-sections">
                  <summary>Saltar en la obra ({work.sectionRange || pillsTitle})</summary>
                  <div className="tur-roman-grid is-expanded">
                    {docState.navPills.map(s => (
                      <button
                        key={s.id}
                        type="button"
                        className={`tur-roman-pill${activeSec === s.id ? ' is-active' : ''}`}
                        onClick={() => jumpToId(s.id)}
                      >
                        {s.numeral}
                      </button>
                    ))}
                  </div>
                </details>
              )}

              <div
                className="tur-prose study-prose"
                dangerouslySetInnerHTML={{ __html: docState.bodyHtml }}
              />

              {/* Aparato completo de notas críticas */}
              {docState.footnotes.length > 0 && (
                <section id="notas-criticas" className="tur-notes" aria-labelledby="notas-criticas-title">
                  <h2 id="notas-criticas-title">Notas críticas y del traductor</h2>
                  <p className="tur-notes__lead">
                    Aparato textual y filológico completo ({docState.footnotes.length} notas). Las citas
                    bíblicas dentro de cada nota también pueden abrirse en el panel lateral.
                  </p>
                  <ol className="tur-notes__list">
                    {docState.footnotes.map(fn => (
                      <li key={fn.num} id={`fn-${fn.num}`} className="tur-notes__item">
                        <span className="tur-notes__num" aria-hidden="true">
                          [{fn.num}]
                        </span>
                        <div
                          className="tur-notes__body"
                          dangerouslySetInnerHTML={{ __html: fn.html }}
                        />
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              <footer className="tur-article-foot">
                <AuthorByline
                  published={dates.published}
                  updated={dates.updated}
                />

                <nav className="tur-work-nav" aria-label="Navegación entre obras de Turrettini">
                  <div className="tur-work-nav__side">
                    {prevWork && (
                      <Link
                        className="tur-work-nav__link"
                        to={`/biblioteca/turrettini/${prevWork.slug}/`}
                      >
                        <span className="tur-work-nav__kicker">← Obra anterior</span>
                        <strong>{prevWork.shortTitle || prevWork.title}</strong>
                      </Link>
                    )}
                  </div>
                  <Link className="btn btn--ghost tur-work-nav__all" to="/biblioteca/turrettini/">
                    Toda la colección
                  </Link>
                  <div className="tur-work-nav__side tur-work-nav__side--next">
                    {nextWork && (
                      <Link
                        className="tur-work-nav__link"
                        to={`/biblioteca/turrettini/${nextWork.slug}/`}
                      >
                        <span className="tur-work-nav__kicker">Siguiente obra →</span>
                        <strong>{nextWork.shortTitle || nextWork.title}</strong>
                      </Link>
                    )}
                  </div>
                </nav>

                <div className="tur-article-foot__links">
                  <Link className="btn btn--ghost" to="/biblia/">
                    Ir a la Biblia Patrística
                  </Link>
                  <Link className="btn btn--ghost" to="/exegesis/">
                    Abrir Lectura Paralela
                  </Link>
                </div>
              </footer>
            </>
          )}
        </article>
      </div>

      {/* Popover / drawer de nota crítica individual */}
      {activeFn && (
        <div
          className="tur-fn-backdrop"
          role="presentation"
          onClick={e => {
            if (e.target === e.currentTarget) setActiveFnNum(null);
          }}
        >
          <div
            className="tur-fn-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="tur-fn-dialog-title"
            onClick={handleProseClick}
          >
            <div className="tur-fn-dialog__head">
              <h3 id="tur-fn-dialog-title">Nota crítica [{activeFn.num}]</h3>
              <button
                ref={fnCloseRef}
                type="button"
                className="tur-fn-dialog__close"
                onClick={() => setActiveFnNum(null)}
                aria-label="Cerrar nota crítica"
              >
                ✕
              </button>
            </div>
            <div
              className="tur-fn-dialog__body"
              dangerouslySetInnerHTML={{ __html: activeFn.html }}
            />
            <div className="tur-fn-dialog__foot">
              <div className="tur-fn-dialog__nav">
                <button
                  type="button"
                  className="tur-fn-nav-btn"
                  disabled={!prevFn}
                  onClick={() => prevFn && setActiveFnNum(prevFn.num)}
                >
                  ← Nota {prevFn ? prevFn.num : ''}
                </button>
                <button
                  type="button"
                  className="tur-fn-nav-btn"
                  disabled={!nextFn}
                  onClick={() => nextFn && setActiveFnNum(nextFn.num)}
                >
                  Nota {nextFn ? nextFn.num : ''} →
                </button>
              </div>
              <button
                type="button"
                className="tur-fn-jump"
                onClick={() => {
                  const target = `fn-${activeFn.num}`;
                  setActiveFnNum(null);
                  setTimeout(() => jumpToId(target), 60);
                }}
              >
                Ver en aparato completo ↓
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox de zoom de portada */}
      {coverZoomOpen && (
        <div
          className="tur-lightbox-backdrop"
          role="presentation"
          onClick={e => {
            if (e.target === e.currentTarget) setCoverZoomOpen(false);
          }}
        >
          <div
            className="tur-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={buildCoverAlt(work, true)}
          >
            <button
              ref={lightboxCloseRef}
              type="button"
              className="tur-lightbox__close"
              onClick={() => setCoverZoomOpen(false)}
              aria-label="Cerrar portada ampliada"
            >
              ✕
            </button>
            <img
              className="tur-lightbox__img"
              src={assetUrl(work.cover)}
              alt={buildCoverAlt(work, true)}
              width={work.coverWidth || 819}
              height={work.coverHeight || 1024}
            />
          </div>
        </div>
      )}

      {/* Cajón bíblico compartido (NTV + Codex Sinaiticus / Hebreo WLC) */}
      <ScriptureDrawer passageRef={activeRef} onClose={() => setActiveRef(null)} />
    </main>
  );
}
