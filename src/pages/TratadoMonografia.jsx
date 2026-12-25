import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';

import autor from '../../content/autor.json';
import AuthorByline from '../components/AuthorByline';
import Breadcrumb from '../components/Breadcrumb';
import ConcilioWitnessChamber from '../components/ConcilioWitnessChamber/ConcilioWitnessChamber';
import JsonLd from '../components/JsonLd';
import ScriptureDrawer from '../components/ScriptureDrawer';
import ShareButton from '../components/ShareButton';
import TratadoMotionAid from '../components/TratadoMotionAids/TratadoMotionAids';
import { witnessesForIds } from '../data/conciliosWitnesses';
import { enhanceAuthorQuotes } from '../lib/witnessQuotes';
import '../components/WitnessQuoteCard.css';
import { assetUrl } from '../lib/assets';
import { findPlainBibleRefs, parseBibleRef } from '../lib/bibleRefs';
import { renderProse } from '../lib/markdown';
import { ogImageForRoute } from '../lib/og';
import { AUTHOR_ID, articleSchema, breadcrumbSchema, pageGraphSchema } from '../lib/schema';
import { SITE_URL, useSeo, useSite } from '../lib/site';
import {
  TRATADOS_DEFAULT_DATES,
  tratadoCapituloSeo,
  tratadoMonografiaSeo
} from '../lib/tratadosSeo';

import './TratadoMonografia.css';

const PAPER_KEY = 'crux.tratados.papel';
const FONT_KEY = 'crux.tratados.letra';
const FS_MIN = 15;
const FS_MAX = 22;

const PAPERS = [
  { id: 'noche', label: 'Noche', swatch: '#0e0e12' },
  { id: 'crema', label: 'Crema', swatch: '#fbf8f1' },
  { id: 'sepia', label: 'Sepia', swatch: '#f1e4cc' }
];

const pad2 = n => String(n).padStart(2, '0');

function slugifyHeading(text) {
  return (
    String(text || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'seccion'
  );
}

function getCellContext(el, baseContext = {}) {
  const td = el?.closest?.('td');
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
    ...baseContext,
    bookId: hit.bookId,
    bookName: hit.bookName,
    chapter: hit.chapter
  };
}

function defaultContextForChapter(capSlug = '') {
  if (capSlug.includes('galatas')) return { bookId: 'galatas', bookName: 'Gálatas', chapter: 6 };
  if (capSlug.includes('corintios')) return { bookId: '1-corintios', bookName: '1 Corintios', chapter: 9 };
  if (capSlug.includes('hebreos')) return { bookId: 'hebreos', bookName: 'Hebreos', chapter: 7 };
  if (capSlug.includes('repetir-tora')) return { bookId: 'mateo', bookName: 'Mateo', chapter: 5 };
  return { bookId: 'galatas', bookName: 'Gálatas', chapter: 6 };
}

function compileTratadoHtml(md, capSlug = '') {
  if (!md) return '';
  let clean = md.replace(/\r\n?/g, '\n');
  clean = clean.replace(/^\s*#\s+[^\n]+\n+/, '');
  const rawHtml = renderProse(clean);
  if (typeof DOMParser === 'undefined') return rawHtml;

  const doc = new DOMParser().parseFromString(rawHtml, 'text/html');
  const usedIds = new Set();
  for (const h2 of doc.body.querySelectorAll('h2')) {
    const label = h2.textContent.replace(/\s+/g, ' ').trim();
    if (!label) continue;
    let id = slugifyHeading(label);
    let n = 2;
    while (usedIds.has(id)) id = `${slugifyHeading(label)}-${n++}`;
    usedIds.add(id);
    h2.id = id;
  }

  const baseCtx = { ...defaultContextForChapter(capSlug), allowCommaChapterVerse: true };

  // Convertir citas bíblicas en prosa, listas, citas y celdas en botones clicables para ScriptureDrawer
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
    const cellCtx = getCellContext(textNode.parentElement, baseCtx);
    const hits = findPlainBibleRefs(text, cellCtx);
    if (!hits.length) continue;

    const frag = doc.createDocumentFragment();
    let cursor = 0;
    for (const hit of hits) {
      if (hit.start > cursor) {
        frag.appendChild(doc.createTextNode(text.slice(cursor, hit.start)));
      }
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'tr-bref';
      btn.textContent = hit.text;
      btn.dataset.bref = JSON.stringify(hit.ref);
      btn.title = `Abrir ${hit.ref.bookName} ${hit.ref.chapter} en NTV y texto original`;
      frag.appendChild(btn);
      cursor = hit.end;
    }
    if (cursor < text.length) {
      frag.appendChild(doc.createTextNode(text.slice(cursor)));
    }
    textNode.replaceWith(frag);
  }

  enhanceAuthorQuotes(doc.body);

  // Envolver tablas y propagar cabeceras a `td[data-label]` para tarjetas apiladas en móvil
  for (const table of [...doc.body.querySelectorAll('table')]) {
    const headerCells = [...table.querySelectorAll('thead th')];
    const headers = headerCells.length
      ? headerCells.map(th => th.textContent.replace(/\s+/g, ' ').trim())
      : [...(table.querySelector('tr')?.querySelectorAll('th') || [])].map(th =>
          th.textContent.replace(/\s+/g, ' ').trim()
        );

    if (headers.length >= 2) {
      table.dataset.responsiveCards = 'true';
      for (const row of table.querySelectorAll('tbody tr')) {
        const cells = [...row.children].filter(el => el.tagName === 'TD');
        cells.forEach((td, idx) => {
          if (headers[idx]) td.dataset.label = headers[idx];
        });
      }
    }

    if (!table.parentElement?.classList.contains('tr-table-wrap')) {
      const wrap = doc.createElement('div');
      wrap.className = 'tr-table-wrap';
      wrap.setAttribute('role', 'region');
      wrap.setAttribute('aria-label', 'Tabla comparativa');
      wrap.tabIndex = 0;
      table.parentNode.insertBefore(wrap, table);
      wrap.appendChild(table);
    }
  }

  return doc.body.innerHTML;
}

/** Portada editorial dorada propia en CSS/SVG cuando falta la imagen o falla la carga. */
function TratadoSvgFallbackCover({ label = 'Tratado Exegético · Nuevo Pacto' }) {
  return (
    <div className="tr-hero__fallback" aria-hidden="true">
      <svg viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="trGlow" cx="65%" cy="42%" r="58%">
            <stop offset="0%" stopColor="rgba(201,169,106,0.28)" />
            <stop offset="55%" stopColor="rgba(201,169,106,0.08)" />
            <stop offset="100%" stopColor="rgba(10,10,13,0)" />
          </radialGradient>
        </defs>
        <rect width="1200" height="675" fill="#0d0e13" />
        <rect width="1200" height="675" fill="url(#trGlow)" />
        <g stroke="rgba(201,169,106,0.22)" strokeWidth="1" fill="none">
          <circle cx="820" cy="300" r="210" />
          <circle cx="820" cy="300" r="145" strokeDasharray="6 8" />
          <path d="M220 140 L390 140 L390 520 L220 520 Z" strokeOpacity="0.16" />
          <path d="M820 110 L820 500 M675 260 L965 260" strokeWidth="2.5" strokeOpacity="0.32" />
        </g>
        <text
          x="820"
          y="550"
          textAnchor="middle"
          fill="rgba(201,169,106,0.34)"
          fontSize="16"
          letterSpacing="6"
        >
          {label.toUpperCase()}
        </text>
      </svg>
    </div>
  );
}

function TratadoFolioReader({ tratado, chapter }) {
  const site = useSite();
  const navigate = useNavigate();
  const articleRef = useRef(null);

  const [paper, setPaper] = useState(() => {
    try {
      const saved = localStorage.getItem(PAPER_KEY);
      return PAPERS.some(p => p.id === saved) ? saved : 'noche';
    } catch {
      return 'noche';
    }
  });
  const [fontSize, setFontSize] = useState(() => {
    try {
      const saved = Number(localStorage.getItem(FONT_KEY));
      return saved >= FS_MIN && saved <= FS_MAX ? saved : 18;
    } catch {
      return 18;
    }
  });

  const [state, setState] = useState({ status: 'loading', html: '' });
  const [activeSec, setActiveSec] = useState('');
  const [activeRef, setActiveRef] = useState(null);
  const [progress, setProgress] = useState(0);

  const capPath = `/tratados/${tratado.id}/${chapter.urlSlug}/`;
  const seo = tratadoCapituloSeo(tratado, chapter, site.marca.nombre);
  const ogImg = ogImageForRoute(capPath);

  useSeo({
    title: seo.title,
    description: seo.description,
    ogImage: ogImg,
    type: 'article'
  });

  const crumbs = useMemo(
    () => [
      { label: 'Inicio', to: '/' },
      { label: 'Estudio', to: '/estudio/' },
      { label: tratado.nombre, to: `/tratados/${tratado.id}/` },
      { label: chapter.shortTitle || chapter.title, to: capPath }
    ],
    [tratado, chapter, capPath]
  );

  const jsonLd = useMemo(
    () =>
      pageGraphSchema({
        site,
        autor,
        extra: [
          articleSchema({
            titulo: seo.title,
            descripcion: seo.description,
            url: `${SITE_URL}${capPath}`,
            imagen: ogImg,
            publicado: chapter.published || TRATADOS_DEFAULT_DATES.published,
            actualizado: chapter.updated || TRATADOS_DEFAULT_DATES.updated,
            autorId: AUTHOR_ID
          }),
          breadcrumbSchema(crumbs, `${SITE_URL}${capPath}`)
        ]
      }),
    [site, seo, capPath, ogImg, chapter, crumbs]
  );

  const chapters = tratado.chapters || [];
  const currentIdx = chapters.findIndex(c => c.urlSlug === chapter.urlSlug);
  const prevCap = currentIdx > 0 ? chapters[currentIdx - 1] : null;
  const nextCap = currentIdx >= 0 && currentIdx + 1 < chapters.length ? chapters[currentIdx + 1] : null;

  useEffect(() => {
    try {
      localStorage.setItem(PAPER_KEY, paper);
    } catch {
      /* ignore */
    }
  }, [paper]);

  useEffect(() => {
    try {
      localStorage.setItem(FONT_KEY, String(fontSize));
    } catch {
      /* ignore */
    }
  }, [fontSize]);

  useEffect(() => {
    let alive = true;
    setState({ status: 'loading', html: '' });
    setActiveRef(null);
    setProgress(0);
    window.scrollTo(0, 0);

    fetch(assetUrl(chapter.file))
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.text();
      })
      .then(md => {
        if (!alive) return;
        setState({ status: 'ok', html: compileTratadoHtml(md, chapter.urlSlug) });
        setActiveSec(chapter.sections?.[0]?.id || '');
      })
      .catch(() => {
        if (alive) setState({ status: 'error', html: '' });
      });

    return () => {
      alive = false;
    };
  }, [chapter]);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      setProgress(total <= 0 ? 1 : Math.min(1, Math.max(0, window.scrollY / total)));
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
    if (!headings.length || typeof IntersectionObserver === 'undefined') return undefined;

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
          setActiveRef(JSON.parse(brefBtn.dataset.bref));
        } catch {
          /* ignore */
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

  const jumpToSec = id => event => {
    event.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    setActiveSec(id);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  };

  const witnesses = useMemo(
    () => witnessesForIds(chapter.witnesses || [], 'es', tratado.id || 'ley-de-cristo'),
    [chapter, tratado.id]
  );

  return (
    <main id="main" className={`tr-reader teo-papel--${paper}`}>
      <JsonLd data={jsonLd} />

      <div className="tr-reader__bar" role="region" aria-label="Controles de lectura">
        <div className="tr-reader__progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
        <div className="container tr-reader__bar-inner">
          <div className="tr-reader__left">
            <Link className="tr-ctrl" to={`/tratados/${tratado.id}/`}>
              ← Índice del tratado
            </Link>
            <span className="tr-reader__crumb">
              {tratado.nombre} · <strong>{chapter.code}</strong>
            </span>
          </div>

          <div className="tr-reader__right">
            <div className="tr-paper-group" role="group" aria-label="Tema de papel">
              {PAPERS.map(p => (
                <button
                  key={p.id}
                  type="button"
                  className={`tr-ctrl${paper === p.id ? ' is-active' : ''}`}
                  aria-pressed={paper === p.id}
                  onClick={() => setPaper(p.id)}
                >
                  <span className="tr-swatch" style={{ background: p.swatch }} aria-hidden="true" />
                  <span>{p.label}</span>
                </button>
              ))}
            </div>

            <div className="tr-fontsize" role="group" aria-label="Tamaño de letra">
              <button
                type="button"
                className="tr-ctrl"
                onClick={() => setFontSize(s => Math.max(FS_MIN, s - 1))}
                aria-label="A− Reducir tamaño de letra"
              >
                A−
              </button>
              <button
                type="button"
                className="tr-ctrl"
                onClick={() => setFontSize(s => Math.min(FS_MAX, s + 1))}
                aria-label="A+ Aumentar tamaño de letra"
              >
                A+
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container tr-folio-grid">
        <aside className="tr-side" aria-label="Índice del capítulo">
          <div className="tr-side__inner">
            <p className="tr-side__heading">En este capítulo</p>
            <ol className="tr-side__list">
              {(chapter.sections || []).map((sec, idx) => (
                <li key={sec.id}>
                  <a
                    href={`#${sec.id}`}
                    className="tr-side__item"
                    aria-current={activeSec === sec.id ? 'true' : undefined}
                    onClick={jumpToSec(sec.id)}
                  >
                    <span className="tr-side__num">{pad2(idx + 1)}</span>
                    <span>{sec.title}</span>
                  </a>
                </li>
              ))}
            </ol>

            <div className="tr-side__chapters">
              <p className="tr-side__heading">Capítulos ({chapters.length})</p>
              <ul className="tr-side__cap-list">
                {chapters.map(c => (
                  <li key={c.urlSlug}>
                    <Link
                      to={`/tratados/${tratado.id}/${c.urlSlug}/`}
                      className={`tr-side__cap${c.urlSlug === chapter.urlSlug ? ' is-current' : ''}`}
                    >
                      <span>{c.code}</span>
                      <span>{c.shortTitle || c.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {tratado.companionStudySlug && (
              <div className="tr-side__bridge">
                <p className="tr-side__heading">Lectura accesible</p>
                <Link className="tr-side__cap" to={`/estudio/${tratado.companionStudySlug}/`}>
                  <span>Guía fácil</span>
                  <span>Explicación en lenguaje cotidiano →</span>
                </Link>
              </div>
            )}
          </div>
        </aside>

        <article
          ref={articleRef}
          className="tr-article"
          style={{ '--tr-fs': `${fontSize}px` }}
        >
          <Breadcrumb items={crumbs} />

          <header className="tr-article__head">
            <p className="tr-eyebrow">
              Tratado Exegético · {tratado.nombre} · {chapter.code}
            </p>
            <h1>{chapter.title}</h1>
            {chapter.subtitle && <p className="tr-article__sub">{chapter.subtitle}</p>}
            <div className="tr-article__meta">
              <span>{chapter.minutes} min de lectura</span>
              <span>{chapter.words.toLocaleString('es-ES')} palabras</span>
              <span>Pasaje: {tratado.pasajeClave}</span>
            </div>
            <div className="tr-article__byline">
              <AuthorByline published={chapter.published} updated={chapter.updated} />
              <ShareButton path={capPath} title={seo.title} label="Compartir capítulo" />
            </div>
            {chapter.thesis && (
              <blockquote className="tr-thesis">
                <strong>Tesis del {chapter.code}:</strong> {chapter.thesis}
              </blockquote>
            )}
          </header>

          {tratado.companionStudySlug && (
            <aside className="tr-bridge" aria-label="Versión didáctica accesible">
              <div>
                <p className="tr-bridge__kicker">¿Prefieres una lectura rápida y sin griego?</p>
                <p className="tr-bridge__text">
                  Preparamos una ficha explicativa aparte con ejemplos diarios, sin tecnicismos académicos.
                </p>
              </div>
              <Link className="btn btn--ghost" to={`/estudio/${tratado.companionStudySlug}/`}>
                Abrir explicación fácil →
              </Link>
            </aside>
          )}

          {chapter.sections?.length > 0 && (
            <details className="tr-toc-mobile">
              <summary>Índice de este capítulo ({chapter.sections.length} secciones)</summary>
              <ol className="tr-side__list">
                {chapter.sections.map((sec, idx) => (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      className="tr-side__item"
                      onClick={jumpToSec(sec.id)}
                    >
                      <span className="tr-side__num">{pad2(idx + 1)}</span>
                      <span>{sec.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </details>
          )}

          <TratadoMotionAid aidType={chapter.aidType} />

          {state.status === 'loading' && (
            <p className="tr-muted">Cargando análisis griego y fuentes históricas…</p>
          )}
          {state.status === 'error' && (
            <p className="tr-muted">No se pudo cargar este capítulo.</p>
          )}
          {state.status === 'ok' && (
            <div
              className="tr-prose"
              onClick={handleProseClick}
              dangerouslySetInnerHTML={{ __html: state.html }}
            />
          )}

          {witnesses.length > 0 && (
            <ConcilioWitnessChamber
              witnesses={witnesses}
              eyebrowLabel="Cámara de testigos · La Ley de Cristo"
              verdictLabel="Dictamen ante la Escritura:"
              title="Testigos Patrísticos y Reformados del Capítulo"
              subtitle="Voces tempranas de los siglos I al III y síntesis reformada citadas en este capítulo."
            />
          )}

          {(prevCap || nextCap) && (
            <nav className="tr-cap-nav" aria-label="Navegación entre capítulos">
              {prevCap ? (
                <Link className="tr-cap-nav__card" to={`/tratados/${tratado.id}/${prevCap.urlSlug}/`}>
                  <span>← Anterior · {prevCap.code}</span>
                  <strong>{prevCap.title}</strong>
                </Link>
              ) : (
                <span />
              )}
              {nextCap && (
                <Link
                  className="tr-cap-nav__card tr-cap-nav__card--next"
                  to={`/tratados/${tratado.id}/${nextCap.urlSlug}/`}
                >
                  <span>Siguiente · {nextCap.code} →</span>
                  <strong>{nextCap.title}</strong>
                </Link>
              )}
            </nav>
          )}
        </article>
      </div>

      <ScriptureDrawer passageRef={activeRef} onClose={() => setActiveRef(null)} />
    </main>
  );
}

export default function TratadoMonografia() {
  const { tratadoId, capSlug } = useParams();
  const site = useSite();
  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);

  useEffect(() => {
    setCoverFailed(false);
    let alive = true;
    fetch(assetUrl('/textos/tratados/index.json'))
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(json => {
        if (alive) setCatalog(json);
      })
      .catch(() => {
        if (alive) setError(true);
      });
    return () => {
      alive = false;
    };
  }, [tratadoId]);

  const tratado = useMemo(
    () => catalog?.treatises?.find(t => t.id === tratadoId) || null,
    [catalog, tratadoId]
  );
  const chapter = useMemo(
    () => (tratado && capSlug ? tratado.chapters.find(c => c.urlSlug === capSlug) || null : null),
    [tratado, capSlug]
  );

  const indexSeo = tratadoMonografiaSeo(tratado || { id: tratadoId, nombre: 'La Ley de Cristo' }, site.marca.nombre);
  const indexPath = `/tratados/${tratadoId || 'ley-de-cristo'}/`;

  useSeo(
    capSlug && tratado && chapter
      ? {
          ...tratadoCapituloSeo(tratado, chapter, site.marca.nombre),
          ogImage: ogImageForRoute(`${indexPath}${capSlug}/`),
          type: 'article'
        }
      : {
          title: indexSeo.title,
          description: indexSeo.description,
          ogImage: ogImageForRoute(indexPath),
          type: 'article'
        }
  );

  const crumbs = useMemo(
    () => [
      { label: 'Inicio', to: '/' },
      { label: 'Estudio', to: '/estudio/' },
      { label: tratado?.nombre || 'La Ley de Cristo', to: indexPath }
    ],
    [tratado, indexPath]
  );

  const jsonLd = useMemo(
    () =>
      tratado && !capSlug
        ? pageGraphSchema({
            site,
            autor,
            extra: [
              articleSchema({
                titulo: indexSeo.title,
                descripcion: indexSeo.description,
                url: `${SITE_URL}${indexPath}`,
                imagen: ogImageForRoute(indexPath),
                publicado: tratado.published || TRATADOS_DEFAULT_DATES.published,
                actualizado: tratado.updated || TRATADOS_DEFAULT_DATES.updated,
                autorId: AUTHOR_ID
              }),
              breadcrumbSchema(crumbs, `${SITE_URL}${indexPath}`)
            ]
          })
        : null,
    [site, tratado, capSlug, indexSeo, indexPath, crumbs]
  );

  if (error) {
    return (
      <main id="main" className="tr-state">
        <div className="container">
          <h1>Error al cargar el tratado</h1>
          <p className="muted">Vuelve al índice de estudios o recarga la página.</p>
          <p>
            <Link className="btn btn--primary" to="/estudio/">
              Volver a Estudio
            </Link>
          </p>
        </div>
      </main>
    );
  }

  if (!catalog) {
    return (
      <main id="main" className="tr-state" aria-busy="true">
        <div className="container">
          <p className="muted">Cargando tratado exegético y aparato crítico…</p>
        </div>
      </main>
    );
  }

  if (!tratado || (capSlug && !chapter)) {
    return (
      <main id="main" className="tr-state">
        <div className="container">
          <h1>Tratado o capítulo no encontrado</h1>
          <p className="muted">Revisa la dirección o explora nuestros estudios publicados.</p>
          <p>
            <Link className="btn btn--primary" to="/estudio/">
              Ir a Estudios
            </Link>
          </p>
        </div>
      </main>
    );
  }

  if (chapter) {
    return <TratadoFolioReader tratado={tratado} chapter={chapter} />;
  }

  const featuredWitnesses = witnessesForIds(
    [
      'didaje',
      'ignacio',
      'bernabe',
      'diogneto',
      'justino',
      'ireneo',
      'tertuliano',
      'agustin',
      'turrettini'
    ],
    'es',
    tratado.id || 'ley-de-cristo'
  );

  const showImgCover = Boolean(tratado.cover && !coverFailed);

  return (
    <main id="main" className="tr-page">
      <JsonLd data={jsonLd} />

      <header className="tr-hero">
        <TratadoSvgFallbackCover label={tratado.nombre} />
        {showImgCover && (
          <div className="tr-hero__media" aria-hidden="true">
            <img
              src={assetUrl(tratado.cover)}
              alt=""
              onError={() => setCoverFailed(true)}
            />
          </div>
        )}
        <div className="container tr-hero__inner">
          <Breadcrumb items={crumbs} />
          <div className="tr-hero__meta">
            <span>Tratado Exegético y Apologético</span>
            <span>6 capítulos</span>
            <span>{tratado.pasajeClave}</span>
          </div>
          <h1 className="tr-hero__title">{tratado.nombre}</h1>
          <p className="tr-hero__subtitle">{tratado.subtitle}</p>
          <div className="tr-hero__rule" />
          <div className="tr-hero__grid">
            <div>
              <p className="tr-hero__lead">{tratado.summary}</p>
              <div className="tr-hero__actions">
                <Link
                  className="btn btn--primary"
                  to={`/tratados/${tratado.id}/${tratado.chapters[0].urlSlug}/`}
                >
                  Comenzar por el {tratado.chapters[0].code} →
                </Link>
                {tratado.companionStudySlug && (
                  <Link
                    className="btn btn--ghost"
                    to={`/estudio/${tratado.companionStudySlug}/`}
                  >
                    Leer versión fácil y cotidiana →
                  </Link>
                )}
              </div>
            </div>

            <dl className="tr-ledger" aria-label="Cifras del tratado">
              <div>
                <dt>Capítulos</dt>
                <dd>{tratado.chapterCount} capítulos</dd>
              </div>
              <div>
                <dt>Extensión</dt>
                <dd>{tratado.words.toLocaleString('es-ES')} palabras</dd>
              </div>
              <div>
                <dt>Lectura estimada</dt>
                <dd>~{tratado.minutes} minutos</dd>
              </div>
              <div>
                <dt>Fuentes</dt>
                <dd>Sinaiticus · Patrística · NTV</dd>
              </div>
            </dl>
          </div>
        </div>
      </header>

      <section className="section" aria-label="Puente hacia la lectura didáctica y apologética">
        <div className="container tr-bridges-grid">
          {tratado.companionStudySlug && (
            <article className="tr-bridge-card">
              <p className="tr-bridge__kicker">Para cualquier lector (sin griego ni tecnicismos)</p>
              <h2>Explicación clara y cotidiana de La Ley de Cristo</h2>
              <p>
                ¿Buscas entender qué significa la Ley de Cristo con ejemplos de la vida diaria antes de entrar en el análisis morfológico griego? Lee la ficha didáctica paralela.
              </p>
              <Link className="btn btn--ghost" to={`/estudio/${tratado.companionStudySlug}/`}>
                Abrir ficha didáctica →
              </Link>
            </article>
          )}
          <article className="tr-bridge-card">
            <p className="tr-bridge__kicker">Aplicación apologética</p>
            <h2>Refutación integral frente a judaizantes</h2>
            <p>
              Confronta este tratado pactual con las respuestas detalladas sobre Gálatas 1–5, Ezequiel 40–48, Marcos 7, el sábado, el Nombre Sagrado y Hechos 15.
            </p>
            <Link className="btn btn--ghost" to="/estudio/06-apologetica--judaizantes/">
              Abrir Refutación a Judaizantes →
            </Link>
          </article>
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="tr-caps-title">
        <div className="container">
          <header className="tr-sec-head">
            <span className="eyebrow">Estructura del tratado</span>
            <h2 id="tr-caps-title">Los seis capítulos de investigación</h2>
            <p className="muted">
              Exégesis palabra por palabra sobre el Codex Sinaiticus, contraste sintáctico y recepción de la Nova Lex en los Padres.
            </p>
          </header>

          <ol className="tr-cap-list">
            {tratado.chapters.map(cap => (
              <motion.li
                key={cap.id}
                className="tr-cap-card"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.32 }}
              >
                <Link className="tr-cap-card__link" to={`/tratados/${tratado.id}/${cap.urlSlug}/`}>
                  <span className="tr-cap-card__code">{cap.code}</span>
                  <div className="tr-cap-card__body">
                    <h3>{cap.title}</h3>
                    <p>{cap.thesis}</p>
                    <span className="tr-cap-card__stats">
                      {cap.minutes} min · {cap.words.toLocaleString('es-ES')} palabras ·{' '}
                      {(cap.sections || []).length} secciones
                    </span>
                  </div>
                  <span className="tr-cap-card__arrow" aria-hidden="true">→</span>
                </Link>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" aria-label="Testigos históricos de la Nova Lex">
        <div className="container">
          <ConcilioWitnessChamber
            witnesses={featuredWitnesses}
            eyebrowLabel="Cámara de testigos · La Ley de Cristo"
            verdictLabel="Dictamen ante la Escritura:"
            title="Testigos Patrísticos y Reformados de la Nova Lex"
            subtitle="Recorre las voces de los siglos I al XVII que definieron la Ley de Cristo frente al yugo mosaico."
          />
        </div>
      </section>
    </main>
  );
}
