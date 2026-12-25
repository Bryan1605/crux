import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';

import autor from '../../content/autor.json';
import AuthorByline from '../components/AuthorByline';
import Breadcrumb from '../components/Breadcrumb';
import ConcilioWitnessChamber from '../components/ConcilioWitnessChamber/ConcilioWitnessChamber';
import JsonLd from '../components/JsonLd';
import ScriptureDrawer from '../components/ScriptureDrawer';
import ShareButton from '../components/ShareButton';
import ShincheonjiMotionAid from '../components/ShincheonjiMotionAids/ShincheonjiMotionAids';
import { witnessesForIds } from '../data/conciliosWitnesses';
import {
  FASCICULO_BY_SLUG,
  fasciculoTratadoCapSeo,
  fasciculoTratadoSeo
} from '../lib/apologeticaSeo';
import { assetUrl } from '../lib/assets';
import { EN_BOOK_NAMES, findPlainBibleRefs } from '../lib/bibleRefs';
import { renderProse } from '../lib/markdown';
import { ogImageForRoute } from '../lib/og';
import { AUTHOR_ID, articleSchema, breadcrumbSchema, pageGraphSchema } from '../lib/schema';
import { SITE_URL, useSeo, useSite } from '../lib/site';
import { enhanceAuthorQuotes } from '../lib/witnessQuotes';

import '../components/WitnessQuoteCard.css';
import './TratadoMonografia.css';

const PAPER_KEY = 'crux.scjtratado.papel';
const FONT_KEY = 'crux.scjtratado.letra';
const FS_MIN = 15;
const FS_MAX = 22;

const PAPERS = {
  es: [
    { id: 'noche', label: 'Noche', swatch: '#0e0e12' },
    { id: 'crema', label: 'Crema', swatch: '#fbf8f1' },
    { id: 'sepia', label: 'Sepia', swatch: '#f1e4cc' }
  ],
  en: [
    { id: 'noche', label: 'Night', swatch: '#0e0e12' },
    { id: 'crema', label: 'Cream', swatch: '#fbf8f1' },
    { id: 'sepia', label: 'Sepia', swatch: '#f1e4cc' }
  ]
};

const ES_TO_EN_SLUG = {
  'historia-moryak-y-liderazgo': 'history-moryak-and-leadership',
  'hermeneutica-parabolas-y-jjak': 'hermeneutics-parables-and-jjak',
  'cristologia-pneumatologia-y-herejias': 'christology-pneumatology-and-heresies',
  'apocalipsis-preterismo-parcial-y-profecias': 'revelation-partial-preterism-and-prophecies',
  'soteriologia-eclesiologia-patristica-y-turrettini': 'soteriology-ecclesiology-patristics-and-turrettini',
  'guia-pastoral-y-tripticos-imprimibles': 'pastoral-guide-and-printable-trifolds'
};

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
  if (capSlug.includes('historia') || capSlug.includes('history')) {
    return { bookId: '2-corintios', bookName: '2 Corintios', chapter: 4 };
  }
  if (capSlug.includes('hermeneutica') || capSlug.includes('hermeneutics')) {
    return { bookId: 'isaias', bookName: 'Isaías', chapter: 34 };
  }
  if (capSlug.includes('cristologia') || capSlug.includes('christology')) {
    return { bookId: 'juan', bookName: 'Juan', chapter: 14 };
  }
  if (capSlug.includes('apocalipsis') || capSlug.includes('revelation')) {
    return { bookId: 'apocalipsis', bookName: 'Apocalipsis', chapter: 1 };
  }
  if (capSlug.includes('soteriologia') || capSlug.includes('soteriology')) {
    return { bookId: 'efesios', bookName: 'Efesios', chapter: 2 };
  }
  if (capSlug.includes('guia') || capSlug.includes('pastoral')) {
    return { bookId: '1-pedro', bookName: '1 Pedro', chapter: 3 };
  }
  return { bookId: 'apocalipsis', bookName: 'Apocalipsis', chapter: 1 };
}

function compileTratadoHtml(md, capSlug = '', lang = 'es') {
  if (!md) return '';
  const isEn = lang === 'en';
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
      if (hit.start > cursor) frag.appendChild(doc.createTextNode(text.slice(cursor, hit.start)));
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'tr-bref';
      btn.textContent = hit.text;
      btn.dataset.bref = JSON.stringify(hit.ref);
      const bookDisplay = isEn ? EN_BOOK_NAMES[hit.ref.bookId] || hit.ref.bookName : hit.ref.bookName;
      btn.title = isEn
        ? `Open ${bookDisplay} ${hit.ref.chapter} in WEB and original text`
        : `Abrir ${bookDisplay} ${hit.ref.chapter} en NTV y texto original`;
      frag.appendChild(btn);
      cursor = hit.end;
    }
    if (cursor < text.length) frag.appendChild(doc.createTextNode(text.slice(cursor)));
    textNode.replaceWith(frag);
  }

  enhanceAuthorQuotes(doc.body, { lang });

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
      wrap.setAttribute('aria-label', isEn ? 'Comparison table' : 'Tabla comparativa');
      wrap.tabIndex = 0;
      table.parentNode.insertBefore(wrap, table);
      wrap.appendChild(table);
    }
  }

  return doc.body.innerHTML;
}

function ShincheonjiSvgFallbackCover({ label = 'Apologética · Shincheonji' }) {
  return (
    <div className="tr-hero__fallback" aria-hidden="true">
      <svg viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="scjGlow" cx="65%" cy="42%" r="58%">
            <stop offset="0%" stopColor="rgba(201,169,106,0.28)" />
            <stop offset="55%" stopColor="rgba(201,169,106,0.08)" />
            <stop offset="100%" stopColor="rgba(10,10,13,0)" />
          </radialGradient>
        </defs>
        <rect width="1200" height="675" fill="#0d0e13" />
        <rect width="1200" height="675" fill="url(#scjGlow)" />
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

function ShincheonjiFolioReader({ monograph, chapter, lang = 'es' }) {
  const isEn = lang === 'en';
  const site = useSite();
  const navigate = useNavigate();
  const articleRef = useRef(null);
  const fasc = FASCICULO_BY_SLUG.get(isEn ? 'shincheonji-en' : 'shincheonji');
  const papers = PAPERS[isEn ? 'en' : 'es'];

  const [paper, setPaper] = useState(() => {
    try {
      const saved = localStorage.getItem(PAPER_KEY);
      return papers.some(p => p.id === saved) ? saved : 'noche';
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

  const hubPath = isEn ? '/en/apologetics/shincheonji/' : '/apologetica/shincheonji/';
  const doctrinePath = isEn ? '/en/apologetics/shincheonji/doctrine/' : '/apologetica/shincheonji/doctrina/';
  const guidePath = isEn ? '/en/apologetics/shincheonji/guide/' : '/estudio/06-apologetica--shincheonji/';
  const tratadoBase = isEn ? '/en/apologetics/shincheonji/treatise/' : '/apologetica/shincheonji/tratado/';
  const capPath = `${tratadoBase}${chapter.urlSlug}/`;
  const altCapPath = isEn
    ? `/apologetica/shincheonji/tratado/${chapter.esSlug || chapter.urlSlug}/`
    : `/en/apologetics/shincheonji/treatise/${ES_TO_EN_SLUG[chapter.urlSlug] || chapter.urlSlug}/`;

  const seo = fasciculoTratadoCapSeo(fasc, chapter, site.marca.nombre);
  const ogImg = ogImageForRoute(capPath);

  useSeo({
    title: seo.title,
    description: seo.description,
    ogImage: ogImg,
    type: 'article'
  });

  const crumbs = useMemo(
    () =>
      isEn
        ? [
            { label: 'Home', to: '/' },
            { label: 'Apologetics', to: '/en/apologetics/shincheonji/' },
            { label: 'Shincheonji', to: hubPath },
            { label: 'Apologetic Treatise', to: tratadoBase },
            { label: chapter.shortTitle || chapter.title, to: capPath }
          ]
        : [
            { label: 'Inicio', to: '/' },
            { label: 'Apologética', to: '/estudio/?cat=06-apologetica' },
            { label: 'Shincheonji', to: hubPath },
            { label: 'Tratado apologético', to: tratadoBase },
            { label: chapter.shortTitle || chapter.title, to: capPath }
          ],
    [isEn, hubPath, tratadoBase, chapter, capPath]
  );

  const jsonLd = useMemo(
    () =>
      pageGraphSchema({
        site,
        autor,
        lang,
        extra: [
          articleSchema({
            titulo: seo.title,
            descripcion: seo.description,
            url: `${SITE_URL}${capPath}`,
            imagen: ogImg,
            publicado: chapter.published || '2026-12-14',
            actualizado: chapter.updated || '2026-12-14',
            autorId: AUTHOR_ID,
            inLanguage: lang
          }),
          breadcrumbSchema(crumbs, `${SITE_URL}${capPath}`)
        ]
      }),
    [site, lang, seo, capPath, ogImg, chapter, crumbs]
  );

  const chapters = monograph.chapters || [];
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
        setState({ status: 'ok', html: compileTratadoHtml(md, chapter.urlSlug, lang) });
        setActiveSec(chapter.sections?.[0]?.id || '');
      })
      .catch(() => {
        if (alive) setState({ status: 'error', html: '' });
      });

    return () => {
      alive = false;
    };
  }, [chapter, lang]);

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
    () => witnessesForIds(chapter.witnesses || [], lang, 'shincheonji'),
    [chapter, lang]
  );

  return (
    <main id="main" className={`tr-reader teo-papel--${paper}`}>
      <JsonLd data={jsonLd} />

      <div className="tr-reader__bar" role="region" aria-label={isEn ? 'Reading controls' : 'Controles de lectura'}>
        <div className="tr-reader__progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
        <div className="container tr-reader__bar-inner">
          <div className="tr-reader__left">
            <Link className="tr-ctrl" to={tratadoBase}>
              {isEn ? '← Treatise Index' : '← Índice del tratado'}
            </Link>
            <span className="tr-reader__crumb">
              Shincheonji · <strong>{chapter.code}</strong>
            </span>
          </div>

          <div className="tr-reader__right">
            <div className="tr-paper-group" role="group" aria-label={isEn ? 'Paper theme' : 'Tema de papel'}>
              {papers.map(p => (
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

            <div className="tr-fontsize" role="group" aria-label={isEn ? 'Font size' : 'Tamaño de letra'}>
              <button
                type="button"
                className="tr-ctrl"
                onClick={() => setFontSize(s => Math.max(FS_MIN, s - 1))}
                aria-label={isEn ? 'A− Decrease font size' : 'A− Reducir tamaño de letra'}
              >
                A−
              </button>
              <button
                type="button"
                className="tr-ctrl"
                onClick={() => setFontSize(s => Math.min(FS_MAX, s + 1))}
                aria-label={isEn ? 'A+ Increase font size' : 'A+ Aumentar tamaño de letra'}
              >
                A+
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container tr-folio-grid">
        <aside className="tr-side" aria-label={isEn ? 'Chapter contents' : 'Índice del capítulo'}>
          <div className="tr-side__inner">
            <p className="tr-side__heading">{isEn ? 'In this chapter' : 'En este capítulo'}</p>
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
                    <span>{String(sec.title || '').replace(/^\d+\.\s*/, '').replace(/[*_`]+/g, '')}</span>
                  </a>
                </li>
              ))}
            </ol>

            <div className="tr-side__chapters">
              <p className="tr-side__heading">
                {isEn ? `Chapters (${chapters.length})` : `Capítulos (${chapters.length})`}
              </p>
              <ul className="tr-side__cap-list">
                {chapters.map(c => (
                  <li key={c.urlSlug}>
                    <Link
                      to={`${tratadoBase}${c.urlSlug}/`}
                      className={`tr-side__cap${c.urlSlug === chapter.urlSlug ? ' is-current' : ''}`}
                    >
                      <span>{c.code}</span>
                      <span>{c.shortTitle || c.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="tr-side__bridge">
              <p className="tr-side__heading">{isEn ? 'Crux Dossier' : 'Dossier en Crux'}</p>
              <Link className="tr-side__cap" to={hubPath}>
                <span>{isEn ? '100 Qs' : '100 preg.'}</span>
                <span>{isEn ? 'Open 100 questions with the Bible →' : 'Abrir 100 preguntas con la Biblia →'}</span>
              </Link>
              <Link className="tr-side__cap" to={doctrinePath}>
                <span>{isEn ? '63 quotes' : '63 citas'}</span>
                <span>
                  {isEn ? 'What Does Shincheonji Believe? →' : '¿Qué cree Shincheonji? (citas bilingües) →'}
                </span>
              </Link>
              <Link className="tr-side__cap" to={guidePath}>
                <span>{isEn ? 'Guide' : 'Ficha'}</span>
                <span>{isEn ? 'Plain-language reader guide →' : 'Guía clara para lectores nuevos →'}</span>
              </Link>
              <Link className="tr-side__cap" to={altCapPath}>
                <span>{isEn ? 'ES' : 'EN'}</span>
                <span>{isEn ? 'Leer en español →' : 'Read in English →'}</span>
              </Link>
            </div>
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
              {isEn
                ? `Tractate I · Integral Apologetics & Patristics · ${chapter.code}`
                : `Fascículo I · Apologética Integral y Patrística · ${chapter.code}`}
            </p>
            <h1>{chapter.title}</h1>
            {chapter.subtitle && <p className="tr-article__sub">{chapter.subtitle}</p>}
            <div className="tr-article__meta">
              <span>{isEn ? `${chapter.minutes} min read` : `${chapter.minutes} min de lectura`}</span>
              <span>
                {isEn
                  ? `${chapter.words.toLocaleString('en-US')} words`
                  : `${chapter.words.toLocaleString('es-ES')} palabras`}
              </span>
              <span>{isEn ? `Anchor: ${monograph.pasajeClave}` : `Base: ${monograph.pasajeClave}`}</span>
            </div>
            <div className="tr-article__byline">
              <AuthorByline published={chapter.published} updated={chapter.updated} lang={lang} />
              <ShareButton
                path={capPath}
                title={seo.title}
                label={isEn ? 'Share chapter' : 'Compartir capítulo'}
                lang={lang}
              />
            </div>
            {chapter.thesis && (
              <blockquote className="tr-thesis">
                <strong>{isEn ? `Thesis (${chapter.code}):` : `Tesis del ${chapter.code}:`}</strong>{' '}
                {chapter.thesis}
              </blockquote>
            )}
          </header>

          <aside
            className="tr-bridge"
            aria-label={
              isEn
                ? 'Jump to 100 questions and verbatim Lee Man-hee quotes'
                : 'Volver al examen de 100 preguntas y citas de Lee Man-hee'
            }
          >
            <div>
              <p className="tr-bridge__kicker">
                {isEn
                  ? 'Verify every verbatim quote and Bible passage'
                  : '¿Quieres verificar cada cita literal o pasaje bíblico?'}
              </p>
              <p className="tr-bridge__text">
                {isEn
                  ? 'Inspect the 100 Bible questions and all 63 documentary citations from The Creation of Heaven and Earth.'
                  : 'Consulta las 100 preguntas bíblicas y las 63 citas bilingües documentales de The Creation of Heaven and Earth.'}
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <Link className="btn btn--ghost" to={hubPath}>
                {isEn ? '100 questions →' : '100 preguntas →'}
              </Link>
              <Link className="btn btn--ghost" to={doctrinePath}>
                {isEn ? '63 Lee quotes →' : '63 citas de Lee →'}
              </Link>
              <Link className="btn btn--ghost" to={altCapPath}>
                {isEn ? 'Leer en español →' : 'Read in English →'}
              </Link>
            </div>
          </aside>

          {chapter.sections?.length > 0 && (
            <details className="tr-toc-mobile">
              <summary>
                {isEn
                  ? `Chapter contents (${chapter.sections.length} sections)`
                  : `Índice de este capítulo (${chapter.sections.length} secciones)`}
              </summary>
              <ol className="tr-side__list">
                {chapter.sections.map((sec, idx) => (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      className="tr-side__item"
                      onClick={jumpToSec(sec.id)}
                    >
                      <span className="tr-side__num">{pad2(idx + 1)}</span>
                      <span>{String(sec.title || '').replace(/^\d+\.\s*/, '').replace(/[*_`]+/g, '')}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </details>
          )}

          <ShincheonjiMotionAid aidType={chapter.aidType} lang={lang} />

          {state.status === 'loading' && (
            <p className="tr-muted">
              {isEn
                ? 'Loading apologetic analysis, Greek texts, and patristic citations…'
                : 'Cargando análisis apologético, textos griegos y citas patrísticas…'}
            </p>
          )}
          {state.status === 'error' && (
            <p className="tr-muted">
              {isEn ? 'Could not load this chapter.' : 'No se pudo cargar este capítulo.'}
            </p>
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
              lang={lang}
              eyebrowLabel={isEn ? 'Witness chamber · Shincheonji' : 'Cámara de testigos · Shincheonji'}
              verdictLabel={isEn ? 'Testimony before Scripture:' : 'Dictamen ante la Escritura:'}
              title={
                isEn
                  ? 'Historical, Patristic & Reformed Witnesses in This Chapter'
                  : 'Testigos Históricos, Patrísticos y Reformados del Capítulo'
              }
              subtitle={
                isEn
                  ? 'Voices from the early Church and the Reformation answering the claims examined here.'
                  : 'Voces de la Iglesia antigua y de la Reforma que responden a este capítulo.'
              }
            />
          )}

          {(prevCap || nextCap) && (
            <nav className="tr-cap-nav" aria-label={isEn ? 'Chapter navigation' : 'Navegación entre capítulos'}>
              {prevCap ? (
                <Link className="tr-cap-nav__card" to={`${tratadoBase}${prevCap.urlSlug}/`}>
                  <span>{isEn ? `← Previous · ${prevCap.code}` : `← Anterior · ${prevCap.code}`}</span>
                  <strong>{prevCap.title}</strong>
                </Link>
              ) : (
                <span />
              )}
              {nextCap && (
                <Link className="tr-cap-nav__card tr-cap-nav__card--next" to={`${tratadoBase}${nextCap.urlSlug}/`}>
                  <span>{isEn ? `Next · ${nextCap.code} →` : `Siguiente · ${nextCap.code} →`}</span>
                  <strong>{nextCap.title}</strong>
                </Link>
              )}
            </nav>
          )}
        </article>
      </div>

      <ScriptureDrawer passageRef={activeRef} onClose={() => setActiveRef(null)} lang={lang} />
    </main>
  );
}

function ShincheonjiTratadoIndex({ monograph, site, lang = 'es' }) {
  const isEn = lang === 'en';
  const [coverFailed, setCoverFailed] = useState(false);
  const fasc = FASCICULO_BY_SLUG.get(isEn ? 'shincheonji-en' : 'shincheonji');
  const hubPath = isEn ? '/en/apologetics/shincheonji/' : '/apologetica/shincheonji/';
  const doctrinePath = isEn ? '/en/apologetics/shincheonji/doctrine/' : '/apologetica/shincheonji/doctrina/';
  const guidePath = isEn ? '/en/apologetics/shincheonji/guide/' : '/estudio/06-apologetica--shincheonji/';
  const indexPath = isEn ? '/en/apologetics/shincheonji/treatise/' : '/apologetica/shincheonji/tratado/';
  const altIndexPath = isEn ? '/apologetica/shincheonji/tratado/' : '/en/apologetics/shincheonji/treatise/';
  const indexSeo = fasciculoTratadoSeo(fasc);

  useSeo({
    title: indexSeo.title,
    description: indexSeo.description,
    ogImage: ogImageForRoute(indexPath),
    type: 'article'
  });

  const crumbs = useMemo(
    () =>
      isEn
        ? [
            { label: 'Home', to: '/' },
            { label: 'Apologetics', to: hubPath },
            { label: 'Shincheonji', to: hubPath },
            { label: 'Apologetic Treatise', to: indexPath }
          ]
        : [
            { label: 'Inicio', to: '/' },
            { label: 'Apologética', to: '/estudio/?cat=06-apologetica' },
            { label: 'Shincheonji', to: hubPath },
            { label: 'Tratado apologético', to: indexPath }
          ],
    [isEn, hubPath, indexPath]
  );

  const jsonLd = useMemo(
    () =>
      pageGraphSchema({
        site,
        autor,
        lang,
        extra: [
          articleSchema({
            titulo: indexSeo.title,
            descripcion: indexSeo.description,
            url: `${SITE_URL}${indexPath}`,
            imagen: ogImageForRoute(indexPath),
            publicado: monograph.published || '2026-12-14',
            actualizado: monograph.updated || '2026-12-14',
            autorId: AUTHOR_ID,
            inLanguage: lang
          }),
          breadcrumbSchema(crumbs, `${SITE_URL}${indexPath}`)
        ]
      }),
    [site, lang, monograph, indexSeo, indexPath, crumbs]
  );

  const featuredWitnesses = useMemo(
    () =>
      witnessesForIds(
        ['josefo', 'didaje', 'ignacio', 'justino', 'ireneo', 'eusebio', 'tertuliano', 'crisostomo', 'agustin', 'turrettini'],
        lang,
        'shincheonji'
      ),
    [lang]
  );

  const showImgCover = Boolean(monograph.cover && !coverFailed);

  return (
    <main id="main" className="tr-page">
      <JsonLd data={jsonLd} />

      <header className="tr-hero">
        <ShincheonjiSvgFallbackCover label={isEn ? 'Apologetics · Shincheonji' : 'Apologética · Shincheonji'} />
        {showImgCover && (
          <div className="tr-hero__media" aria-hidden="true">
            <img
              src={assetUrl(monograph.cover)}
              alt=""
              onError={() => setCoverFailed(true)}
            />
          </div>
        )}
        <div className="container tr-hero__inner">
          <Breadcrumb items={crumbs} />
          <div className="tr-hero__meta">
            <span>{isEn ? 'Tractate I · Full Apologetic Treatise' : 'Fascículo I · Tratado Apologético Integral'}</span>
            <span>{isEn ? `${monograph.chapterCount} chapters` : `${monograph.chapterCount} capítulos`}</span>
            <span>{monograph.pasajeClave}</span>
          </div>
          <h1 className="tr-hero__title">{monograph.nombre}</h1>
          <p className="tr-hero__subtitle">{monograph.subtitle}</p>
          <div className="tr-hero__rule" />
          <div className="tr-hero__grid">
            <div>
              <p className="tr-hero__lead">{monograph.summary}</p>
              <div className="tr-hero__actions">
                <Link
                  className="btn btn--primary"
                  to={`${indexPath}${monograph.chapters[0].urlSlug}/`}
                >
                  {isEn ? `Start with ${monograph.chapters[0].code} →` : `Comenzar por el ${monograph.chapters[0].code} →`}
                </Link>
                <Link className="btn btn--ghost" to={hubPath}>
                  {isEn ? 'Open 100 questions →' : 'Abrir 100 preguntas →'}
                </Link>
                <Link className="btn btn--ghost" to={doctrinePath}>
                  {isEn ? '63 Lee Man-hee quotes →' : '63 citas de Lee Man-hee →'}
                </Link>
                <Link className="btn btn--ghost" to={altIndexPath}>
                  {isEn ? 'Leer en español →' : 'Read in English →'}
                </Link>
              </div>
            </div>

            <dl className="tr-ledger" aria-label={isEn ? 'Apologetic treatise figures' : 'Cifras del tratado apologético'}>
              <div>
                <dt>{isEn ? 'Chapters' : 'Capítulos'}</dt>
                <dd>{isEn ? `${monograph.chapterCount} chapters + 2 trifolds` : `${monograph.chapterCount} capítulos + 2 trípticos`}</dd>
              </div>
              <div>
                <dt>{isEn ? 'Length' : 'Extensión'}</dt>
                <dd>
                  {isEn
                    ? `${monograph.words.toLocaleString('en-US')} words`
                    : `${monograph.words.toLocaleString('es-ES')} palabras`}
                </dd>
              </div>
              <div>
                <dt>{isEn ? 'Estimated reading' : 'Lectura estimada'}</dt>
                <dd>{isEn ? `~${monograph.minutes} minutes` : `~${monograph.minutes} minutos`}</dd>
              </div>
              <div>
                <dt>{isEn ? 'Sources' : 'Fuentes'}</dt>
                <dd>{isEn ? 'Sinaiticus · Patristics · Turrettini' : 'Sinaiticus · Patrística · Turrettini'}</dd>
              </div>
            </dl>
          </div>
        </div>
      </header>

      <section className="section" aria-label={isEn ? 'Companion resources in Crux' : 'Recursos complementarios en Crux'}>
        <div className="container tr-bridges-grid">
          <article className="tr-bridge-card">
            <p className="tr-bridge__kicker">
              {isEn ? 'Direct biblical comparison (WEB / Codex)' : 'Cotejo bíblico directo (ES / EN)'}
            </p>
            <h2>
              {isEn
                ? '100 Questions for Shincheonji & 63 Verbatim Lee Quotes'
                : '100 preguntas a Shincheonji y 63 citas de Lee Man-hee'}
            </h2>
            <p>
              {isEn
                ? 'Work through 10 topical biblical blocks in the fourth-century Codex Sinaiticus alongside WEB English, or verify all 63 verbatim page-cited quotes from The Creation of Heaven and Earth.'
                : 'Recorre los 10 bloques bíblicos en Codex Sinaiticus frente a la NTV o examina las 63 citas bilingües con número de página de The Creation of Heaven and Earth.'}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '0.5rem' }}>
              <Link className="btn btn--ghost" to={hubPath}>
                {isEn ? '100 questions →' : '100 preguntas →'}
              </Link>
              <Link className="btn btn--ghost" to={doctrinePath}>
                {isEn ? 'What Does Shincheonji Believe? →' : '¿Qué cree Shincheonji? →'}
              </Link>
            </div>
          </article>
          <article className="tr-bridge-card">
            <p className="tr-bridge__kicker">
              {isEn ? 'Accessible guide & systematic foundation' : 'Base sistemática y guía accesible'}
            </p>
            <h2>
              {isEn
                ? 'Plain-Language Guide, Partial Preterism & Turrettini'
                : 'Preterismo Parcial, Turrettini y Ficha didáctica'}
            </h2>
            <p>
              {isEn
                ? 'Share our plain-English study guide for beginners, or consult our Systematic Theology and Francis Turrettini’s Disputatio Septima in the Spanish archive.'
                : 'Amplía la respuesta sobre el siglo I en nuestra Teología Sistemática, lee la Disputación Séptima de Turrettini o comparte la ficha clara en palabras sencillas.'}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '0.5rem' }}>
              <Link className="btn btn--ghost" to={guidePath}>
                {isEn ? 'Plain-language guide →' : 'Ficha didáctica →'}
              </Link>
              <Link className="btn btn--ghost" to="/teologia/">
                {isEn ? 'Systematic Theology (in Spanish) →' : 'Teología Sistemática →'}
              </Link>
              <Link className="btn btn--ghost" to="/biblioteca/turrettini/disputatio-septima/">
                {isEn ? 'Turrettini (in Spanish) →' : 'Turrettini →'}
              </Link>
            </div>
          </article>
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="scjt-caps-title">
        <div className="container">
          <header className="tr-sec-head">
            <span className="eyebrow">{isEn ? 'Systematic refutation' : 'Refutación sistemática'}</span>
            <h2 id="scjt-caps-title">
              {isEn
                ? 'Six Chapters and Two Printable Trifolds'
                : 'Los seis capítulos y los dos trípticos imprimibles'}
            </h2>
            <p className="muted">
              {isEn
                ? 'From Korean origins and Moryak secrecy to Isaiah 34:16, John 14, first-century Revelation, Tertullian’s Rule, and two print-ready evangelism tracts.'
                : 'De la genealogía coreana y la doctrina Moryak a Isaías 34:16, Juan 14, Apocalipsis en el siglo I, la Regla de Tertuliano y dos folletos listos para imprimir.'}
            </p>
          </header>

          <ol className="tr-cap-list">
            {monograph.chapters.map(cap => (
              <motion.li
                key={cap.id}
                className="tr-cap-card"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.32 }}
              >
                <Link className="tr-cap-card__link" to={`${indexPath}${cap.urlSlug}/`}>
                  <span className="tr-cap-card__code">{cap.code}</span>
                  <div className="tr-cap-card__body">
                    <h3>{cap.title}</h3>
                    <p>{cap.thesis}</p>
                    <span className="tr-cap-card__stats">
                      {isEn
                        ? `${cap.minutes} min · ${cap.words.toLocaleString('en-US')} words · ${(cap.sections || []).length} sections`
                        : `${cap.minutes} min · ${cap.words.toLocaleString('es-ES')} palabras · ${(cap.sections || []).length} secciones`}
                    </span>
                  </div>
                  <span className="tr-cap-card__arrow" aria-hidden="true">→</span>
                </Link>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" aria-label={isEn ? 'Chamber of historical witnesses' : 'Cámara de testigos históricos'}>
        <div className="container">
          <ConcilioWitnessChamber
            witnesses={featuredWitnesses}
            lang={lang}
            eyebrowLabel={isEn ? 'Witness chamber · Shincheonji' : 'Cámara de testigos · Shincheonji'}
            verdictLabel={isEn ? 'Testimony before Scripture:' : 'Dictamen ante la Escritura:'}
            title={
              isEn
                ? 'Historical Witnesses: Patristics (Centuries I–V) & Reformation'
                : 'Testigos Históricos: Patrística (siglos I–V) y Reforma'
            }
            subtitle={
              isEn
                ? 'Ten documentary witnesses refuting the claim of a dead Church and a new physical Paraclete.'
                : 'Diez testigos documentales que refutan las afirmaciones de una Iglesia muerta y un nuevo Paráclito.'
            }
          />
        </div>
      </section>
    </main>
  );
}

export default function ShincheonjiTratado({ capSlug = '', lang = 'es' }) {
  const isEn = lang === 'en';
  const site = useSite();
  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const prev = document.documentElement.lang;
    document.documentElement.lang = lang;
    return () => {
      document.documentElement.lang = prev || 'es';
    };
  }, [lang]);

  const indexJsonUrl = isEn
    ? '/textos/apologetica/shincheonji-en/index.json'
    : '/textos/apologetica/shincheonji/index.json';

  useEffect(() => {
    let alive = true;
    setCatalog(null);
    setError(false);
    fetch(assetUrl(indexJsonUrl))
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
  }, [indexJsonUrl]);

  const monograph = catalog?.monograph || null;
  const chapter = useMemo(
    () => (monograph && capSlug ? monograph.chapters.find(c => c.urlSlug === capSlug) || null : null),
    [monograph, capSlug]
  );

  const hubPath = isEn ? '/en/apologetics/shincheonji/' : '/apologetica/shincheonji/';
  const indexPath = isEn ? '/en/apologetics/shincheonji/treatise/' : '/apologetica/shincheonji/tratado/';

  if (error) {
    return (
      <main id="main" className="tr-state">
        <div className="container">
          <h1>{isEn ? 'Error loading apologetic treatise' : 'Error al cargar el tratado apologético'}</h1>
          <p className="muted">
            {isEn
              ? 'Return to the Shincheonji 100-question tractate or reload this page.'
              : 'Vuelve al fascículo de Shincheonji o recarga la página.'}
          </p>
          <p>
            <Link className="btn btn--primary" to={hubPath}>
              {isEn ? 'Back to 100 questions' : 'Volver a 100 preguntas'}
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
          <p className="muted">
            {isEn
              ? 'Loading apologetic treatise and primary sources…'
              : 'Cargando tratado apologético y fuentes documentales…'}
          </p>
        </div>
      </main>
    );
  }

  if (!monograph || (capSlug && !chapter)) {
    return (
      <main id="main" className="tr-state">
        <div className="container">
          <h1>{isEn ? 'Treatise chapter not found' : 'Capítulo del tratado no encontrado'}</h1>
          <p className="muted">
            {isEn ? 'Check the URL or pick one of the six chapters.' : 'Revisa la dirección o elige uno de los seis capítulos.'}
          </p>
          <p>
            <Link className="btn btn--primary" to={indexPath}>
              {isEn ? 'Go to treatise index' : 'Ir al índice del tratado'}
            </Link>
          </p>
        </div>
      </main>
    );
  }

  if (chapter) {
    return <ShincheonjiFolioReader monograph={monograph} chapter={chapter} lang={lang} />;
  }

  return <ShincheonjiTratadoIndex monograph={monograph} site={site} lang={lang} />;
}
