import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';

import autor from '../../content/autor.json';
import AuthorByline from '../components/AuthorByline';
import Breadcrumb from '../components/Breadcrumb';
import ConcilioMotionAid, { MapaConcilioJerusalen } from '../components/ConcilioMotionAids/ConcilioMotionAids';
import ConcilioWitnessChamber from '../components/ConcilioWitnessChamber/ConcilioWitnessChamber';
import JsonLd from '../components/JsonLd';
import ScriptureDrawer from '../components/ScriptureDrawer';
import ShareButton from '../components/ShareButton';
import { witnessesForConcilioChapter } from '../data/conciliosWitnesses';
import { enhanceAuthorQuotes } from '../lib/witnessQuotes';
import '../components/WitnessQuoteCard.css';
import { assetUrl } from '../lib/assets';
import { findPlainBibleRefs, parseBibleRef } from '../lib/bibleRefs';
import {
  CONCILIOS_DEFAULT_DATES,
  concilioCapituloSeo,
  concilioMonografiaSeo
} from '../lib/conciliosSeo';
import { renderProse } from '../lib/markdown';
import { ogImageForRoute } from '../lib/og';
import { AUTHOR_ID, articleSchema, breadcrumbSchema, pageGraphSchema } from '../lib/schema';
import { SITE_URL, useSeo, useSite } from '../lib/site';

import './ConcilioMonografia.css';

const PAPER_KEY = 'crux.concilios.papel';
const FONT_KEY = 'crux.concilios.letra';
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

function resolveHrefContext(href, fallbackCtx = {}) {
  try {
    const q = String(href || '').split('?')[1] || '';
    const sp = new URLSearchParams(q);
    const libro = sp.get('libro');
    const cap = Number(sp.get('cap'));
    if (libro && cap >= 1) {
      const dummy = parseBibleRef(`${libro} ${cap}:1`);
      if (dummy) {
        return {
          ...fallbackCtx,
          bookId: dummy.bookId,
          bookName: dummy.bookName,
          chapter: dummy.chapter
        };
      }
    }
  } catch {
    /* ignore */
  }
  return fallbackCtx;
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

function expandCodeCitations(rawText, ctx = {}) {
  const trimmed = String(rawText || '').trim();
  if (!trimmed || trimmed.length > 64 || /[\u0370-\u03FF\u1F00-\u1FFF\u0590-\u05FF]/.test(trimmed)) {
    return null;
  }
  const parts = trimmed
    .split(';')
    .map(p => p.trim())
    .filter(Boolean);
  if (!parts.length) return null;

  const out = [];
  let activeCtx = { ...ctx };
  for (const part of parts) {
    const ref = parseBibleRef(part, activeCtx);
    if (!ref) return null;
    activeCtx = {
      ...activeCtx,
      bookId: ref.bookId,
      bookName: ref.bookName,
      chapter: ref.chapter
    };
    out.push({ label: part, ref });
  }
  return out;
}

function createConRefBtn(doc, label, ref) {
  const btn = doc.createElement('button');
  btn.type = 'button';
  btn.className = 'con-bref';
  btn.textContent = label;
  btn.dataset.bref = JSON.stringify(ref);
  btn.title = `Abrir ${ref.bookName} ${ref.chapter} en NTV y texto original`;
  return btn;
}

function compileConcilioHtml(md) {
  if (!md) return '';
  let clean = md.replace(/\r\n?/g, '\n');
  // Quitar H1 inicial duplicado con la cabecera del lector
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

  for (const table of doc.body.querySelectorAll('table')) {
    table.setAttribute('tabindex', '0');
    const wrap = doc.createElement('div');
    wrap.className = 'con-table-wrap';
    table.parentNode.insertBefore(wrap, table);
    wrap.appendChild(table);
  }

  const baseCtx = { bookId: 'hechos', bookName: 'Hechos', chapter: 15, allowCommaChapterVerse: false };

  // 1. Unificar enlaces Markdown a /biblia/ntv o /exegesis como botones interactivos de ScriptureDrawer
  for (const a of doc.body.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href') || '';
    if (!/^\/(?:biblia\/ntv|exegesis)\b/i.test(href)) continue;
    const cellCtx = getCellContext(a, baseCtx);
    const hrefCtx = resolveHrefContext(href, cellCtx);
    const label = a.textContent.replace(/\s+/g, ' ').trim();
    let ref = parseBibleRef(label, { ...hrefCtx, allowCommaChapterVerse: true });
    if (!ref && hrefCtx.bookId && hrefCtx.chapter) {
      ref = {
        bookId: hrefCtx.bookId,
        bookName: hrefCtx.bookName,
        chapter: hrefCtx.chapter,
        endChapter: null,
        verses: null,
        endVerse: null,
        label
      };
    }
    if (!ref) continue;
    a.replaceWith(createConRefBtn(doc, label, ref));
  }

  // 2. Convertir citas en `<code>` (sin tocar griego, hebreo ni siglas de manuscritos)
  for (const code of doc.body.querySelectorAll('code')) {
    if (code.closest('pre')) continue;
    const cellCtx = getCellContext(code, baseCtx);
    const citations = expandCodeCitations(code.textContent, cellCtx);
    if (!citations) continue;
    const frag = doc.createDocumentFragment();
    citations.forEach((item, idx) => {
      if (idx > 0) frag.appendChild(doc.createTextNode('; '));
      frag.appendChild(createConRefBtn(doc, item.label, item.ref));
    });
    code.replaceWith(frag);
  }

  // 3. Citas bíblicas explícitas en prosa y tablas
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
    const hits = findPlainBibleRefs(text, { ...cellCtx, allowCommaChapterVerse: true });
    if (!hits.length) continue;

    const frag = doc.createDocumentFragment();
    let cursor = 0;
    for (const hit of hits) {
      if (hit.start > cursor) {
        frag.appendChild(doc.createTextNode(text.slice(cursor, hit.start)));
      }
      frag.appendChild(createConRefBtn(doc, hit.text, hit.ref));
      cursor = hit.end;
    }
    if (cursor < text.length) {
      frag.appendChild(doc.createTextNode(text.slice(cursor)));
    }
    textNode.replaceWith(frag);
  }

  enhanceAuthorQuotes(doc.body);

  return doc.body.innerHTML;
}

function ConcilioFolioReader({ concilio, chapter }) {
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

  const capPath = `/concilios/${concilio.id}/${chapter.urlSlug}/`;
  const seo = concilioCapituloSeo(concilio, chapter, site.marca.nombre);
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
      { label: 'Concilios', to: '/concilios/' },
      { label: concilio.nombre, to: `/concilios/${concilio.id}/` },
      { label: chapter.shortTitle || chapter.title, to: capPath }
    ],
    [concilio, chapter, capPath]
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
            publicado: chapter.published || CONCILIOS_DEFAULT_DATES.published,
            actualizado: chapter.updated || CONCILIOS_DEFAULT_DATES.updated,
            autorId: AUTHOR_ID
          }),
          breadcrumbSchema(crumbs, `${SITE_URL}${capPath}`)
        ]
      }),
    [site, seo, capPath, ogImg, chapter, crumbs]
  );

  const chapters = concilio.chapters || [];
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
        setState({ status: 'ok', html: compileConcilioHtml(md) });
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

  const witnesses = useMemo(() => witnessesForConcilioChapter(chapter.witnesses || []), [chapter]);

  return (
    <main id="main" className={`con-reader teo-papel--${paper}`}>
      <JsonLd data={jsonLd} />

      <div className="con-reader__bar" role="region" aria-label="Controles de lectura">
        <div className="con-reader__progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
        <div className="container con-reader__bar-inner">
          <div className="con-reader__left">
            <Link className="con-ctrl" to={`/concilios/${concilio.id}/`}>
              ← Índice del concilio
            </Link>
            <span className="con-reader__crumb">
              {concilio.nombre} · <strong>{chapter.code}</strong>
            </span>
          </div>

          <div className="con-reader__right">
            <div className="con-paper-group" role="group" aria-label="Tema de papel">
              {PAPERS.map(p => (
                <button
                  key={p.id}
                  type="button"
                  className={`con-ctrl${paper === p.id ? ' is-active' : ''}`}
                  aria-pressed={paper === p.id}
                  onClick={() => setPaper(p.id)}
                >
                  <span className="con-swatch" style={{ background: p.swatch }} aria-hidden="true" />
                  <span>{p.label}</span>
                </button>
              ))}
            </div>

            <div className="con-fontsize" role="group" aria-label="Tamaño de letra">
              <button
                type="button"
                className="con-ctrl"
                onClick={() => setFontSize(s => Math.max(FS_MIN, s - 1))}
                aria-label="A− Reducir tamaño de letra"
              >
                A−
              </button>
              <button
                type="button"
                className="con-ctrl"
                onClick={() => setFontSize(s => Math.min(FS_MAX, s + 1))}
                aria-label="A+ Aumentar tamaño de letra"
              >
                A+
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container con-folio-grid">
        <aside className="con-side" aria-label="Índice del capítulo">
          <div className="con-side__inner">
            <p className="con-side__heading">En este capítulo</p>
            <ol className="con-side__list">
              {(chapter.sections || []).map((sec, idx) => (
                <li key={sec.id}>
                  <a
                    href={`#${sec.id}`}
                    className="con-side__item"
                    aria-current={activeSec === sec.id ? 'true' : undefined}
                    onClick={jumpToSec(sec.id)}
                  >
                    <span className="con-side__num">{pad2(idx + 1)}</span>
                    <span>{sec.title}</span>
                  </a>
                </li>
              ))}
            </ol>

            <div className="con-side__chapters">
              <p className="con-side__heading">Capítulos ({chapters.length})</p>
              <ul className="con-side__cap-list">
                {chapters.map(c => (
                  <li key={c.urlSlug}>
                    <Link
                      to={`/concilios/${concilio.id}/${c.urlSlug}/`}
                      className={`con-side__cap${c.urlSlug === chapter.urlSlug ? ' is-current' : ''}`}
                    >
                      <span>{c.code}</span>
                      <span>{c.shortTitle || c.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>

        <article
          ref={articleRef}
          className="con-article"
          style={{ '--con-fs': `${fontSize}px` }}
        >
          <Breadcrumb items={crumbs} />

          <header className="con-article__head">
            <p className="con-eyebrow">
              {concilio.nombre} · {concilio.anio_label} · {chapter.code}
            </p>
            <h1>{chapter.title}</h1>
            {chapter.subtitle && <p className="con-article__sub">{chapter.subtitle}</p>}
            <div className="con-article__meta">
              <span>{chapter.minutes} min de lectura</span>
              <span>{chapter.words.toLocaleString('es-ES')} palabras</span>
              <span>Pasaje: {concilio.pasajeClave}</span>
            </div>
            <div className="con-article__byline">
              <AuthorByline published={chapter.published} updated={chapter.updated} />
              <ShareButton path={capPath} title={seo.title} label="Compartir capítulo" />
            </div>
            {chapter.thesis && (
              <blockquote className="con-thesis">
                <strong>Tesis del {chapter.code}:</strong> {chapter.thesis}
              </blockquote>
            )}
          </header>

          {chapter.sections?.length > 0 && (
            <details className="con-toc-mobile">
              <summary>Índice de este capítulo ({chapter.sections.length} secciones)</summary>
              <ol className="con-side__list">
                {chapter.sections.map((sec, idx) => (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      className="con-side__item"
                      onClick={jumpToSec(sec.id)}
                    >
                      <span className="con-side__num">{pad2(idx + 1)}</span>
                      <span>{sec.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </details>
          )}

          <ConcilioMotionAid aidType={chapter.aidType} />

          {state.status === 'loading' && (
            <p className="con-muted">Cargando texto exegético y fuentes…</p>
          )}
          {state.status === 'error' && (
            <p className="con-muted">No se pudo cargar este capítulo.</p>
          )}
          {state.status === 'ok' && (
            <div
              className="con-prose"
              onClick={handleProseClick}
              dangerouslySetInnerHTML={{ __html: state.html }}
            />
          )}

          <ConcilioWitnessChamber
            witnesses={witnesses}
            title="Testigos Históricos y Patrísticos en Sesión"
            subtitle="Fuentes primarias contemporáneas, padres de la Iglesia y síntesis reformada vinculadas a este capítulo."
          />

          {(prevCap || nextCap) && (
            <nav className="con-cap-nav" aria-label="Navegación entre capítulos">
              {prevCap ? (
                <Link className="con-cap-nav__card" to={`/concilios/${concilio.id}/${prevCap.urlSlug}/`}>
                  <span>← Anterior · {prevCap.code}</span>
                  <strong>{prevCap.title}</strong>
                </Link>
              ) : (
                <span />
              )}
              {nextCap && (
                <Link
                  className="con-cap-nav__card con-cap-nav__card--next"
                  to={`/concilios/${concilio.id}/${nextCap.urlSlug}/`}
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

export default function ConcilioMonografia() {
  const { concilioId, capSlug } = useParams();
  const site = useSite();
  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(assetUrl('/textos/concilios/index.json'))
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
  }, []);

  const concilio = useMemo(
    () => catalog?.monographs?.find(m => m.id === concilioId) || null,
    [catalog, concilioId]
  );
  const chapter = useMemo(
    () => (concilio && capSlug ? concilio.chapters.find(c => c.urlSlug === capSlug) || null : null),
    [concilio, capSlug]
  );

  const indexSeo = concilioMonografiaSeo(concilio || { id: concilioId, nombre: 'Concilio de Jerusalén' }, site.marca.nombre);
  const indexPath = `/concilios/${concilioId || 'jerusalen'}/`;
  useSeo(
    capSlug && concilio && chapter
      ? {
          ...concilioCapituloSeo(concilio, chapter, site.marca.nombre),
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
      { label: 'Concilios', to: '/concilios/' },
      { label: concilio?.nombre || 'Concilio de Jerusalén', to: indexPath }
    ],
    [concilio, indexPath]
  );

  const jsonLd = useMemo(
    () =>
      concilio && !capSlug
        ? pageGraphSchema({
            site,
            autor,
            extra: [
              articleSchema({
                titulo: indexSeo.title,
                descripcion: indexSeo.description,
                url: `${SITE_URL}${indexPath}`,
                imagen: ogImageForRoute(indexPath),
                publicado: concilio.published || CONCILIOS_DEFAULT_DATES.published,
                actualizado: concilio.updated || CONCILIOS_DEFAULT_DATES.updated,
                autorId: AUTHOR_ID
              }),
              breadcrumbSchema(crumbs, `${SITE_URL}${indexPath}`)
            ]
          })
        : null,
    [site, concilio, capSlug, indexSeo, indexPath, crumbs]
  );

  if (error) {
    return (
      <main id="main" className="con-state">
        <div className="container">
          <h1>Error al cargar la monografía</h1>
          <p className="muted">Vuelve al índice de concilios o intenta recargar la página.</p>
          <p>
            <Link className="btn btn--primary" to="/concilios/">
              Volver a Concilios
            </Link>
          </p>
        </div>
      </main>
    );
  }

  if (!catalog) {
    return (
      <main id="main" className="con-state" aria-busy="true">
        <div className="container">
          <p className="muted">Cargando monografía histórica y aparato crítico…</p>
        </div>
      </main>
    );
  }

  if (!concilio || (capSlug && !chapter)) {
    return (
      <main id="main" className="con-state">
        <div className="container">
          <h1>Monografía o capítulo no encontrado</h1>
          <p className="muted">Este concilio aún no cuenta con estudio monográfico publicado o la URL cambió.</p>
          <p>
            <Link className="btn btn--primary" to="/concilios/">
              Ir a Concilios y herejías
            </Link>
          </p>
        </div>
      </main>
    );
  }

  if (chapter) {
    return <ConcilioFolioReader concilio={concilio} chapter={chapter} />;
  }

  const featuredWitnesses = witnessesForConcilioChapter([
    'filon',
    'josefo',
    'didaje',
    'ignacio',
    'bernabe',
    'diogneto',
    'justino',
    'eusebio',
    'ireneo',
    'tertuliano',
    'crisostomo',
    'agustin',
    'turrettini'
  ]);

  return (
    <main id="main" className="con-page">
      <JsonLd data={jsonLd} />

      <header className="con-hero">
        {concilio.cover && (
          <div className="con-hero__media" aria-hidden="true">
            <img src={assetUrl(concilio.cover)} alt="" />
          </div>
        )}
        <div className="container con-hero__inner">
          <Breadcrumb items={crumbs} />
          <div className="con-hero__meta">
            <span>Monografía histórica y exegética</span>
            <span>{concilio.anio_label}</span>
            <span>{concilio.pasajeClave}</span>
          </div>
          <h1 className="con-hero__title">{concilio.nombre}</h1>
          <p className="con-hero__subtitle">{concilio.subtitle}</p>
          <div className="con-hero__rule" />
          <div className="con-hero__grid">
            <div>
              <p className="con-hero__lead">{concilio.summary}</p>
              <div className="con-hero__actions">
                <Link
                  className="btn btn--primary"
                  to={`/concilios/${concilio.id}/${concilio.chapters[0].urlSlug}/`}
                >
                  Comenzar por el {concilio.chapters[0].code} →
                </Link>
                <Link className="btn btn--ghost" to={`/concilios/#${concilio.id}`}>
                  ← Todos los concilios
                </Link>
              </div>
            </div>

            <dl className="con-ledger" aria-label="Cifras de la monografía">
              <div>
                <dt>Capítulos</dt>
                <dd>{concilio.chapterCount} capítulos</dd>
              </div>
              <div>
                <dt>Extensión</dt>
                <dd>{concilio.words.toLocaleString('es-ES')} palabras</dd>
              </div>
              <div>
                <dt>Lectura estimada</dt>
                <dd>~{concilio.minutes} minutos</dd>
              </div>
              <div>
                <dt>Fuentes</dt>
                <dd>Sinaiticus · WLC · Patrística</dd>
              </div>
            </dl>
          </div>
        </div>
      </header>

      <section className="section" aria-label="Cartografía del Concilio">
        <div className="container">
          <MapaConcilioJerusalen showLand />
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="con-caps-title">
        <div className="container">
          <header className="con-sec-head">
            <span className="eyebrow">Estructura de la monografía</span>
            <h2 id="con-caps-title">
              {concilio.chapterCount === 6
                ? 'Los seis capítulos de investigación'
                : `${concilio.chapterCount} capítulos de investigación`}
            </h2>
            <p className="muted">
              Diseñados con textos griegos y hebreos de Crux, citas bíblicas interactivas y aparato histórico completo.
            </p>
          </header>

          <ol className="con-cap-list">
            {concilio.chapters.map(cap => (
              <motion.li
                key={cap.id}
                className="con-cap-card"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.35 }}
              >
                <Link className="con-cap-card__link" to={`/concilios/${concilio.id}/${cap.urlSlug}/`}>
                  <span className="con-cap-card__code">{cap.code}</span>
                  <div className="con-cap-card__body">
                    <h3>{cap.title}</h3>
                    <p>{cap.thesis}</p>
                    <span className="con-cap-card__stats">
                      {cap.minutes} min · {cap.words.toLocaleString('es-ES')} palabras ·{' '}
                      {(cap.sections || []).length} secciones
                    </span>
                  </div>
                  <span className="con-cap-card__arrow" aria-hidden="true">→</span>
                </Link>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" aria-label="Autores antiguos y testigos">
        <div className="container">
          <ConcilioWitnessChamber witnesses={featuredWitnesses} />
        </div>
      </section>
    </main>
  );
}
