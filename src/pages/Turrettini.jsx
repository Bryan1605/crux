import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import autor from '../../content/autor.json';
import AuthorByline from '../components/AuthorByline';
import Breadcrumb from '../components/Breadcrumb';
import JsonLd from '../components/JsonLd';
import ScriptureDrawer from '../components/ScriptureDrawer';
import ShareButton from '../components/ShareButton';
import { assetUrl } from '../lib/assets';
import { findPlainBibleRefs } from '../lib/bibleRefs';
import { renderProse } from '../lib/markdown';
import { ogImageForRoute } from '../lib/og';
import { AUTHOR_ID, articleSchema, breadcrumbSchema, pageGraphSchema } from '../lib/schema';
import { SITE_URL, useSeo, useSite } from '../lib/site';
import { TURRETTINI_DATES, turrettiniSeo } from '../lib/turrettiniSeo';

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

const CONTRAPORTADA_QUESTIONS = [
  '¿Qué define realmente a la verdadera Iglesia de Cristo frente a la apostasía?',
  '¿Por qué los reformadores consideraron que el sincretismo doctrinal era espiritualmente mortal?',
  '¿Cómo se articula la profecía bíblica con los acontecimientos de la historia de la Iglesia?'
];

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

/**
 * Parsea el archivo Markdown íntegro de la Disputación Séptima:
 * - Extrae la ficha bibliográfica inicial (antes de `## 1.`),
 * - Extrae el diccionario completo de las 55 notas críticas (`[^1]`–`[^55]`),
 * - Compila el cuerpo principal con IDs estables en H2 y en cada sección `§ I`–`§ L`,
 * - Enlaza citas bíblicas (coma europea) y marcas de nota crítica.
 */
function parseTurrettiniMarkdown(rawMd) {
  const normalized = String(rawMd || '').replace(/\r\n/g, '\n');

  // Separar aparato de notas críticas al final
  const notesHeaderRe = /\n##\s+Notas críticas y del traductor\s*\n/;
  const notesMatch = notesHeaderRe.exec(normalized);
  const bodyPart = notesMatch ? normalized.slice(0, notesMatch.index) : normalized;
  const notesRaw = notesMatch ? normalized.slice(notesMatch.index + notesMatch[0].length) : '';

  // Parsear definiciones [^N]: ...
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

  // Extraer el cuerpo a partir de `## 1.` (la cabecera H1 y metadatos se muestran en la portada editorial)
  const firstH2Idx = bodyPart.search(/^##\s+1\./m);
  const mainMd = firstH2Idx >= 0 ? bodyPart.slice(firstH2Idx) : bodyPart;

  const rawBodyHtml = renderProse(mainMd);
  const mainSections = [];
  const romanSections = [];

  if (typeof DOMParser === 'undefined') {
    return { bodyHtml: rawBodyHtml, mainSections, romanSections, footnotes, footnoteMap };
  }

  const doc = new DOMParser().parseFromString(rawBodyHtml, 'text/html');

  // Limpiar emojis decorativos de H2 y asignar IDs estables
  const seen = new Map();
  doc.querySelectorAll('h2').forEach(h2 => {
    const clean = stripHeadingEmoji(h2.textContent);
    h2.textContent = clean;
    const base = slugifyHeading(clean) || 'seccion';
    const count = (seen.get(base) || 0) + 1;
    seen.set(base, count);
    const id = count > 1 ? `${base}-${count}` : base;
    h2.id = id;
    mainSections.push({ id, title: clean });
  });

  // Asignar IDs estables a cada § I – § L y a las 5 citas clave
  doc.querySelectorAll('h3').forEach(h3 => {
    const txt = (h3.textContent || '').trim();
    const romanMatch = /^§\s*([IVXLCDM]+)\b/.exec(txt);
    if (romanMatch) {
      const numeral = romanMatch[1];
      const id = `sec-${numeral.toLowerCase()}`;
      h3.id = id;
      h3.classList.add('tur-roman-heading');
      romanSections.push({ id, label: `§ ${numeral}`, numeral });
    } else {
      const base = slugifyHeading(txt) || 'sub';
      const count = (seen.get(base) || 0) + 1;
      seen.set(base, count);
      h3.id = count > 1 ? `${base}-${count}` : base;
    }
  });

  linkifyFootnotesInContainer(doc, doc.body, footnoteMap);
  linkifyBibleRefsInContainer(doc, doc.body);

  doc.querySelectorAll('table').forEach(table => {
    table.setAttribute('tabindex', '0');
  });

  return {
    bodyHtml: doc.body.innerHTML,
    mainSections,
    romanSections,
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

export default function Turrettini() {
  const site = useSite();
  const navigate = useNavigate();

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
    romanSections: [],
    footnotes: [],
    footnoteMap: new Map()
  });

  const articleRef = useRef(null);
  const fnCloseRef = useRef(null);
  const lightboxCloseRef = useRef(null);

  const seo = useMemo(() => turrettiniSeo(site.marca.nombre), [site.marca.nombre]);
  const ogImg = ogImageForRoute('/biblioteca/turrettini');

  useSeo({
    ...seo,
    type: 'article',
    ogImage: ogImg
  });

  const crumbs = useMemo(
    () => [
      { label: 'Inicio', to: '/' },
      { label: 'Biblioteca', to: '/#biblia-title' },
      { label: 'Disputatio Septima', to: '/biblioteca/turrettini/', current: true }
    ],
    []
  );

  const jsonLd = useMemo(() => {
    const pageUrl = `${SITE_URL}/biblioteca/turrettini/`;
    return pageGraphSchema({
      site,
      autor,
      extra: [
        articleSchema({
          titulo: seo.title,
          descripcion: seo.description,
          url: pageUrl,
          imagen: ogImg,
          publicado: TURRETTINI_DATES.published,
          actualizado: TURRETTINI_DATES.updated,
          autorId: AUTHOR_ID
        }),
        breadcrumbSchema(crumbs, pageUrl)
      ]
    });
  }, [site, seo, ogImg, crumbs]);

  // Cargar y compilar el tratado desde /textos/biblioteca/
  useEffect(() => {
    let alive = true;
    fetch(assetUrl('/textos/biblioteca/turrettini-disputatio-septima.md'))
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
  }, []);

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
    const targets = [...articleRef.current.querySelectorAll('h2[id], h3.tur-roman-heading[id]')];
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
    const roman = docState.romanSections.find(s => s.id === activeSec);
    if (roman) return roman.label;
    const main = docState.mainSections.find(s => s.id === activeSec);
    if (main) return main.title.replace(/^\d+\.\s*/, '');
    return 'Lectura';
  }, [activeSec, docState.mainSections, docState.romanSections]);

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

  return (
    <main id="main" className="tur-page" data-paper={paper}>
      <JsonLd data={jsonLd} />

      {/* Barra fija de lectura en escritorio (en móvil se integra en MobileNav) */}
      <div className="tur-reader-bar">
        <div
          className="tur-reader-bar__progress"
          style={{ transform: `scaleX(${progress})` }}
          aria-hidden="true"
        />
        <div className="container tur-reader-bar__inner">
          <Link className="tur-bar-ctrl tur-bar-ctrl--back" to="/#biblia-title">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
            <span>Biblioteca</span>
          </Link>

          <div className="tur-reader-bar__crumb" aria-label="Ubicación en la obra">
            <span>Disputatio Septima</span>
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
                aria-label="Ampliar portada de Anticristo Demostrado: Disputación Séptima"
              >
                <div className="tur-cover-book">
                  <img
                    src={assetUrl('/img/biblioteca/portada-turrettini.webp')}
                    alt="Portada de Anticristo Demostrado: Disputación Séptima de Francisco Turretini"
                    width="819"
                    height="1024"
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
              <p className="tur-eyebrow">
                Teología Escolástica Reformada · Ginebra, 1687 · 50 secciones (§ I–§ L)
              </p>
              <h1 className="tur-title">
                Anticristo Demostrado
                <span className="tur-title__sub">Disputación Séptima</span>
              </h1>
              <p className="tur-latin" lang="la">
                Antichristi demonstratio, seu disputatio theologica septima de necessaria secessione
                nostra ab ecclesia Romana et impossibili cum ea syncretismo
              </p>

              {/* Contraportada editorial */}
              <div className="tur-contraportada">
                <p className="tur-contraportada__hook">
                  ¿Es posible la reconciliación con Roma, o la separación es un mandato bíblico
                  ineludible?
                </p>
                <p>
                  En el siglo XVII, en medio de las tensiones teológicas más decisivas de la Reforma,
                  el célebre teólogo ginebrino <strong>Francisco Turretini</strong> abordó una de las
                  cuestiones más controvertidas de la historia del cristianismo: la identidad profética
                  del Anticristo y la legitimidad de la ruptura con el papado.
                </p>
                <p>
                  En esta célebre <em>Disputación Séptima</em> —extraída de su obra magna{' '}
                  <em>
                    Sobre nuestra necesaria secesión de la Iglesia Romana y el imposible sincretismo
                    con ella
                  </em>
                  —, Turretini despliega una arquitectura lógica implacable. A través de un análisis
                  exhaustivo de las Escrituras, la historia eclesiástica y los propios cánones
                  romanos, el autor demuestra por qué las marcas del «hombre de pecado» anunciado por
                  los apóstoles convergen históricamente en la institución papal.
                </p>
                <p>
                  Lejos de ser un mero panfleto polémico, <em>Anticristo Demostrado</em> es una obra
                  maestra de la teología escolástica reformada que responde con precisión quirúrgica a
                  las objeciones de su tiempo y confronta al lector moderno con preguntas fundamentales:
                </p>
                <ul className="tur-contraportada__list">
                  {CONTRAPORTADA_QUESTIONS.map(q => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
                <p className="tur-contraportada__closing">
                  Una lectura indispensable para historiadores, teólogos y todo cristiano interesado en
                  comprender las raíces profundas y las convicciones que dieron forma a la Reforma
                  Protestante.
                </p>
              </div>

              <div className="tur-hero__actions">
                <button
                  type="button"
                  className="btn btn--primary tur-hero__btn"
                  onClick={() => jumpToId(docState.mainSections[0]?.id || '1-resumen-historico-teologico')}
                >
                  Comenzar lectura
                </button>
                <button
                  type="button"
                  className="btn btn--ghost tur-hero__btn"
                  onClick={() => jumpToId('sec-i')}
                >
                  Ir al texto íntegro (§ I–§ L)
                </button>
                <button
                  type="button"
                  className="btn btn--ghost tur-hero__btn"
                  onClick={() => jumpToId('notas-criticas')}
                >
                  55 notas críticas
                </button>
              </div>
            </div>
          </div>

          {/* Ficha bibliográfica y criterio filológico */}
          <details className="tur-colophon">
            <summary className="tur-colophon__summary">
              Ficha bibliográfica y criterio filológico de esta edición
            </summary>
            <dl className="tur-colophon__grid">
              <div>
                <dt>Autor (Praeses)</dt>
                <dd>
                  François Turrettini (<em>Franciscus Turrettinus</em>, 1623–1687), profesor de
                  teología en la Academia de Ginebra.
                </dd>
              </div>
              <div>
                <dt>Respondente (Respondens)</dt>
                <dd>
                  Marco Werdmüller, de Zúrich (<em>Marcus Werdmylerus Tigurinus</em>).
                </dd>
              </div>
              <div>
                <dt>Categoría y alcance</dt>
                <dd>
                  Teología Escolástica Reformada / Post-Reforma (siglo XVII). Obra independiente del
                  corpus patrístico de la Biblia Patrística.
                </dd>
              </div>
              <div>
                <dt>Fuente base</dt>
                <dd>
                  <em>Francisci Turrettini Opera</em>, Tomus IV (Edimburgo: Robertus Ogle / Oliver &amp;
                  Boyd, 1847–1848), págs. 147–177 (§ I – § L).
                </dd>
              </div>
              <div className="tur-colophon__full">
                <dt>Criterio filológico</dt>
                <dd>
                  Traducción académica directa e íntegra del latín escolástico original al español,
                  sin paráfrasis ni omisiones. Las citas bíblicas y patrísticas en griego y hebreo
                  corrompidas en el OCR de la edición de dominio público han sido restauradas
                  únicamente cuando su lectura es textualmente verificable; los lugares genuinamente
                  ilegibles o las enmiendas de erratas de imprenta/OCR se señalan entre corchetes{' '}
                  <code>[...]</code> y se documentan en las 55 notas críticas interactivas.
                </dd>
              </div>
            </dl>
          </details>
        </div>
      </header>

      {/* Cuerpo del lector: TOC lateral + folio de lectura */}
      <div className="container tur-layout">
        <aside className="tur-sidebar" aria-label="Índice de la Disputación Séptima">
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
                <li>
                  <button
                    type="button"
                    className={`tur-toc__link${activeSec === 'notas-criticas' ? ' is-active' : ''}`}
                    onClick={() => jumpToId('notas-criticas')}
                  >
                    Notas críticas y del traductor ({docState.footnotes.length || 55})
                  </button>
                </li>
              </ul>
            </nav>

            {docState.romanSections.length > 0 && (
              <div className="tur-roman-nav">
                <div className="tur-roman-nav__head">
                  <p className="tur-sidebar__label">Secciones (§ I – § L)</p>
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
                  {docState.romanSections.map(s => (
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
              Cargando la Disputación Séptima y su aparato crítico…
            </div>
          )}

          {docState.status === 'error' && (
            <div className="tur-state tur-state--err" role="alert">
              No se pudo cargar el texto completo del tratado. Recarga la página para intentarlo de
              nuevo.
            </div>
          )}

          {docState.status === 'ok' && (
            <>
              {/* Selector rápido de § I–§ L para pantallas compactas */}
              {docState.romanSections.length > 0 && (
                <details className="tur-mobile-sections">
                  <summary>Saltar a sección del tratado (§ I – § L)</summary>
                  <div className="tur-roman-grid is-expanded">
                    {docState.romanSections.map(s => (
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
                  published={TURRETTINI_DATES.published}
                  updated={TURRETTINI_DATES.updated}
                />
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
            aria-label="Portada ampliada de Anticristo Demostrado: Disputación Séptima"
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
              src={assetUrl('/img/biblioteca/portada-turrettini.webp')}
              alt="Portada ampliada de Anticristo Demostrado: Disputación Séptima de Francisco Turretini"
              width="819"
              height="1024"
            />
          </div>
        </div>
      )}

      {/* Cajón bíblico compartido (NTV + Codex Sinaiticus / Hebreo WLC) */}
      <ScriptureDrawer passageRef={activeRef} onClose={() => setActiveRef(null)} />
    </main>
  );
}
