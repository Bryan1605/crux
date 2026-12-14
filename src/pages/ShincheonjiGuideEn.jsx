import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import autor from '../../content/autor.json';
import AuthorByline from '../components/AuthorByline';
import Breadcrumb from '../components/Breadcrumb';
import JsonLd from '../components/JsonLd';
import ScriptureDrawer from '../components/ScriptureDrawer';
import ShareButton from '../components/ShareButton';
import { shincheonjiGuideEnSeo } from '../lib/apologeticaSeo';
import { assetUrl } from '../lib/assets';
import { EN_BOOK_NAMES, findPlainBibleRefs } from '../lib/bibleRefs';
import { renderProse } from '../lib/markdown';
import { ogImageForRoute } from '../lib/og';
import { AUTHOR_ID, articleSchema, breadcrumbSchema, pageGraphSchema } from '../lib/schema';
import { SITE_URL, useSeo, useSite } from '../lib/site';
import { enhanceAuthorQuotes } from '../lib/witnessQuotes';

import '../components/WitnessQuoteCard.css';
import './Estudio.css';

const GUIDE_PATH = '/en/apologetics/shincheonji/guide/';
const GUIDE_ES_PATH = '/estudio/06-apologetica--shincheonji/';
const HUB_PATH = '/en/apologetics/shincheonji/';
const DOCTRINE_PATH = '/en/apologetics/shincheonji/doctrine/';
const TREATISE_PATH = '/en/apologetics/shincheonji/treatise/';
const COVER_PATH = '/img/apologetica/shincheonji.webp';
const COVER_ALT =
  'Open Greek codex beside seven golden lampstands facing a false closed door in shadows';

const pad2 = n => String(n).padStart(2, '0');

function slugifyHeading(text) {
  return (
    String(text || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'section'
  );
}

function classifyEnSection(heading = '') {
  const norm = String(heading).toLowerCase();
  if (norm.includes('one-sentence summary')) return 'conclusion';
  if (norm.includes('to memorize')) return 'memorize';
  if (norm.includes('how we arrived')) return 'method';
  return '';
}

const SECTION_KIND_LABELS_EN = {
  conclusion: 'Summary',
  memorize: 'Key truth',
  method: 'Method'
};

function processGuideHtml(rawHtml) {
  if (typeof DOMParser === 'undefined') return { introHtml: rawHtml, sections: [], toc: [] };
  const doc = new DOMParser().parseFromString(rawHtml, 'text/html');

  const firstH1 = doc.body.querySelector('h1');
  if (firstH1) firstH1.remove();

  const toc = [];
  const usedIds = new Set();
  for (const h2 of doc.body.querySelectorAll('h2')) {
    const label = h2.textContent.replace(/\s+/g, ' ').trim();
    if (!label) continue;
    let id = h2.id || slugifyHeading(label);
    let n = 2;
    while (usedIds.has(id)) {
      id = `${slugifyHeading(label)}-${n++}`;
    }
    usedIds.add(id);
    h2.id = id;
    const kind = classifyEnSection(label);
    if (kind) h2.dataset.sectionKind = kind;
    toc.push({ id, num: toc.length + 1, text: label, kind });
  }

  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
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
      if (hit.start > cursor) frag.appendChild(doc.createTextNode(text.slice(cursor, hit.start)));
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'study-bref';
      btn.textContent = hit.text;
      btn.dataset.bref = JSON.stringify(hit.ref);
      const bookDisplay = EN_BOOK_NAMES[hit.ref.bookId] || hit.ref.bookName;
      btn.title = `Open ${bookDisplay} ${hit.ref.chapter} in WEB and original text`;
      frag.appendChild(btn);
      cursor = hit.end;
    }
    if (cursor < text.length) frag.appendChild(doc.createTextNode(text.slice(cursor)));
    textNode.replaceWith(frag);
  }

  enhanceAuthorQuotes(doc.body, { lang: 'en' });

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

    if (!table.parentElement?.classList.contains('study-table-wrap')) {
      const wrap = doc.createElement('div');
      wrap.className = 'study-table-wrap';
      wrap.setAttribute('role', 'region');
      wrap.setAttribute('aria-label', 'Comparison table');
      wrap.tabIndex = 0;
      table.parentNode.insertBefore(wrap, table);
      wrap.appendChild(table);
    }
  }

  const introBox = doc.createElement('div');
  const sections = [];
  let current = null;

  for (const child of [...doc.body.childNodes]) {
    if (child.nodeType === 1 && child.tagName === 'H2') {
      const label = child.textContent.replace(/\s+/g, ' ').trim();
      const box = doc.createElement('div');
      current = {
        id: child.id || slugifyHeading(label),
        num: sections.length + 1,
        title: label,
        kind: child.dataset.sectionKind || '',
        box
      };
      sections.push(current);
    } else if (current) {
      current.box.appendChild(child);
    } else {
      introBox.appendChild(child);
    }
  }

  return {
    introHtml: introBox.innerHTML.trim(),
    sections: sections.map(({ box, ...rest }) => ({ ...rest, html: box.innerHTML.trim() })),
    toc
  };
}

export default function ShincheonjiGuideEn() {
  const site = useSite();
  const navigate = useNavigate();
  const articleRef = useRef(null);

  const [doc, setDoc] = useState({ status: 'loading', introHtml: '', sections: [], toc: [] });
  const [activeSection, setActiveSection] = useState('');
  const [activeRef, setActiveRef] = useState(null);
  const [readProgress, setReadProgress] = useState(0);

  const seo = shincheonjiGuideEnSeo();
  const ogImg = ogImageForRoute('/en/apologetics/shincheonji/guide');

  useSeo({
    title: seo.title,
    description: seo.description,
    ogImage: ogImg,
    type: 'article'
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
      { label: 'Home', to: '/' },
      { label: 'Apologetics', to: HUB_PATH },
      { label: 'Shincheonji', to: HUB_PATH },
      { label: 'Plain-Language Guide', to: GUIDE_PATH }
    ],
    []
  );

  const jsonLd = useMemo(() => {
    const url = `${SITE_URL}${GUIDE_PATH}`;
    return pageGraphSchema({
      site,
      autor,
      lang: 'en',
      extra: [
        articleSchema({
          titulo: seo.title,
          descripcion: seo.description,
          url,
          imagen: ogImg,
          publicado: '2026-12-14',
          actualizado: '2026-12-14',
          autorId: AUTHOR_ID,
          inLanguage: 'en'
        }),
        breadcrumbSchema(crumbs, url)
      ]
    });
  }, [site, seo, ogImg, crumbs]);

  const passageRef = useMemo(
    () => findPlainBibleRefs('1 John 4:1', { allowCommaChapterVerse: true })[0]?.ref || null,
    []
  );

  useEffect(() => {
    let alive = true;
    setDoc({ status: 'loading', introHtml: '', sections: [], toc: [] });
    fetch(assetUrl('/textos/apologetica/shincheonji-en/guide.md'))
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.text();
      })
      .then(raw => {
        if (!alive) return;
        const processed = processGuideHtml(renderProse(raw));
        setDoc({
          status: 'ok',
          introHtml: processed.introHtml,
          sections: processed.sections,
          toc: processed.toc
        });
        if (processed.toc[0]?.id) setActiveSection(processed.toc[0].id);
      })
      .catch(() => {
        if (alive) setDoc({ status: 'missing', introHtml: '', sections: [], toc: [] });
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (doc.status !== 'ok' || doc.sections.length === 0) return undefined;
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const nodes = [...document.querySelectorAll('[data-section-anchor]')];
    if (!nodes.length) return undefined;
    const obs = new IntersectionObserver(
      entries => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-18% 0px -65% 0px', threshold: 0 }
    );
    nodes.forEach(n => obs.observe(n));
    return () => obs.disconnect();
  }, [doc.status, doc.sections.length]);

  useEffect(() => {
    const onScroll = () => {
      const el = articleRef.current;
      if (!el) return;
      const top = el.offsetTop;
      const max = Math.max(1, el.offsetHeight - window.innerHeight * 0.65);
      const pct = Math.min(1, Math.max(0, (window.scrollY - top) / max));
      setReadProgress(Math.round(pct * 100));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [doc.status]);

  const showToc = doc.status === 'ok' && doc.toc.length >= 2;

  const jumpToSection = id => event => {
    event.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    setActiveSection(id);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    target.focus?.({ preventScroll: true });
  };

  const onProseClick = event => {
    const btn = event.target.closest('.study-bref');
    if (btn) {
      try {
        setActiveRef(JSON.parse(btn.dataset.bref));
      } catch {
        /* ignore */
      }
      return;
    }
    const a = event.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (href.startsWith('/')) {
      event.preventDefault();
      navigate(href);
    }
  };

  return (
    <main id="main" className="study-detail">
      <div className="study-progress" aria-hidden="true">
        <div className="study-progress__fill" style={{ width: `${readProgress}%` }} />
      </div>
      <JsonLd data={jsonLd} />

      <article className="container" ref={articleRef}>
        <Breadcrumb items={crumbs} />

        <div className={`study-layout${showToc ? '' : ' study-layout--single'}`}>
          {showToc && (
            <aside className="study-side" aria-label="Study contents">
              <div className="study-side__inner">
                <p className="study-side__heading">Study index</p>
                <div className="study-side__group">
                  <div className="study-side__act">
                    <span>Apologetics · Shincheonji</span>
                    <span className="study-side__count">{doc.toc.length}</span>
                  </div>
                  <ul className="study-side__list">
                    {doc.toc.map(item => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className="study-side__item"
                          aria-current={activeSection === item.id ? 'true' : undefined}
                          onClick={jumpToSection(item.id)}
                        >
                          <span className="study-side__num">{pad2(item.num)}</span>
                          <span className="study-side__label">{item.text}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
                <a className="study-side__note-link" href="#method-note" onClick={jumpToSection('method-note')}>
                  <span>Editorial note &amp; method</span>
                  <span aria-hidden="true">↓</span>
                </a>
                <Link className="study-side__note-link" to={TREATISE_PATH}>
                  <span>Full 6-chapter treatise</span>
                  <span aria-hidden="true">→</span>
                </Link>
                <Link className="study-side__note-link" to={GUIDE_ES_PATH}>
                  <span>Leer en español</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </aside>
          )}

          <div className="study-stream">
            <header className="study-head">
              <div className="study-head__title-row">
                <span className="study-head__roman" aria-hidden="true">
                  06
                </span>
                <div className="study-head__titles">
                  <p className="study-head__eyebrow">Apologetics · Biblical Refutations</p>
                  <h1>What Is Shincheonji, How It Recruits, and How to Answer With an Open Bible</h1>
                </div>
              </div>
              <p className="study-detail__subtitle">
                Plain-Language Study Guide · With WEB, Greek (Codex Sinaiticus) &amp; Hebrew Terms
              </p>
              <p className="study-head__summary">{seo.description}</p>

              <div className="study-detail__facts">
                {passageRef && (
                  <button
                    type="button"
                    className="fact fact--btn"
                    onClick={() => setActiveRef(passageRef)}
                    title="Open 1 John 4:1 in WEB and original text"
                  >
                    Key passage <strong>1 John 4:1; John 14:16–26</strong>
                    <span className="fact__hint" aria-hidden="true">
                      ↗
                    </span>
                  </button>
                )}
                <span className="fact">
                  Category <strong>Apologetics</strong>
                </span>
                <span className="fact">
                  Updated <strong>2026-12-14</strong>
                </span>
              </div>

              <div className="study-head__byline-row">
                <AuthorByline published="2026-12-14" updated="2026-12-14" lang="en" />
                <ShareButton path={GUIDE_PATH} title={seo.title} label="Share guide" lang="en" />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', marginTop: '0.9rem' }}>
                <Link className="btn btn--primary" to={TREATISE_PATH}>
                  Full 6-chapter treatise →
                </Link>
                <Link className="btn btn--ghost" to={HUB_PATH}>
                  100 Bible questions →
                </Link>
                <Link className="btn btn--ghost" to={DOCTRINE_PATH}>
                  63 Lee Man-hee quotes →
                </Link>
                <Link className="btn btn--ghost" to={GUIDE_ES_PATH}>
                  Leer en español →
                </Link>
              </div>

              <figure className="study-art">
                <img src={assetUrl(COVER_PATH)} alt={COVER_ALT} />
              </figure>
            </header>

            {showToc && (
              <details className="study-toc-mobile">
                <summary>Study index ({doc.toc.length} sections)</summary>
                <ul className="study-side__list">
                  {doc.toc.map(item => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="study-side__item"
                        onClick={jumpToSection(item.id)}
                      >
                        <span className="study-side__num">{pad2(item.num)}</span>
                        <span className="study-side__label">{item.text}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            )}

            {doc.status === 'loading' && (
              <div className="study-detail__loading">
                <div className="loader-pulse" role="status" aria-label="Loading">
                  <span />
                  <span />
                  <span />
                </div>
                <p className="muted">Loading plain-language study guide…</p>
              </div>
            )}

            {doc.status === 'missing' && (
              <div className="empty-state">
                <h2>Could not load this guide</h2>
                <p className="muted">Return to the Shincheonji tractate hub or reload the page.</p>
                <p>
                  <Link className="btn btn--primary" to={HUB_PATH}>
                    Open 100 questions
                  </Link>
                </p>
              </div>
            )}

            {doc.status === 'ok' && (
              <div className="study-cards">
                {doc.introHtml && (
                  <section className="study-card-section" aria-label="Introduction">
                    <div
                      className="study-prose"
                      onClick={onProseClick}
                      dangerouslySetInnerHTML={{ __html: doc.introHtml }}
                    />
                  </section>
                )}

                {doc.sections.map(sec => {
                  const isAccent = sec.kind === 'conclusion' || sec.kind === 'memorize';
                  return (
                    <section
                      key={sec.id}
                      id={sec.id}
                      data-section-anchor={sec.id}
                      tabIndex={-1}
                      className={`study-card-section${isAccent ? ' study-card-section--accent' : ''}`}
                      aria-labelledby={`${sec.id}-title`}
                    >
                      <div className="study-card-section__top">
                        <span className="study-card-section__num">{pad2(sec.num)}</span>
                        <span className="study-card-section__tag">
                          {SECTION_KIND_LABELS_EN[sec.kind] || 'Apologetics'}
                        </span>
                      </div>
                      <h2 id={`${sec.id}-title`} className="study-card-section__title">
                        {sec.title}
                      </h2>
                      {sec.html && (
                        <div
                          className="study-prose"
                          onClick={onProseClick}
                          dangerouslySetInnerHTML={{ __html: sec.html }}
                        />
                      )}
                    </section>
                  );
                })}

                <details id="method-note" className="study-method" tabIndex={-1}>
                  <summary>Editorial note and method (Crux)</summary>
                  <p>
                    All English Scripture quotations on this page are taken directly from the World
                    English Bible (WEB, Public Domain) and checked through historical-grammatical
                    exegesis against the original biblical manuscripts (Masoretic Hebrew WLC and
                    fourth-century Greek <em>Codex Sinaiticus</em>) as well as early Church
                    testimonies and Francis Turrettini’s Reformation theology. Click any highlighted
                    verse badge to inspect the English WEB and original Hebrew or Greek side by side.
                  </p>
                </details>
              </div>
            )}
          </div>
        </div>
      </article>

      <ScriptureDrawer passageRef={activeRef} onClose={() => setActiveRef(null)} lang="en" />
    </main>
  );
}
