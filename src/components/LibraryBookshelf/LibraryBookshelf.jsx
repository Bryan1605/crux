import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { BIBLIOTECA_SHELF_BOOKS, DEFAULT_OPEN_BOOK_ID } from '../../data/bibliotecaShelf';
import { assetUrl } from '../../lib/assets';
import './LibraryBookshelf.css';

function Flecha() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3 8h10M9 4l4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Portadas editoriales SVG ligeras para los 4 tomos sin imagen rasterizada. */
function EditorialSvgCover({ variant }) {
  if (variant === 'hebreo') {
    return (
      <svg className="lbs-cover-svg" viewBox="0 0 220 300" role="img" aria-hidden="true">
        <defs>
          <linearGradient id="lbs-heb-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1b2a3b" />
            <stop offset="100%" stopColor="#0f1722" />
          </linearGradient>
        </defs>
        <rect width="220" height="300" fill="url(#lbs-heb-bg)" />
        <rect x="14" y="14" width="192" height="272" fill="none" stroke="#d8bc89" strokeOpacity="0.45" strokeWidth="1" />
        <rect x="19" y="19" width="182" height="262" fill="none" stroke="#d8bc89" strokeOpacity="0.2" strokeWidth="0.7" />
        <text x="110" y="42" textAnchor="middle" fill="#d8bc89" fontSize="7.5" letterSpacing="3" fontFamily="system-ui, sans-serif">
          CRUX · TEXTO MASORÉTICO
        </text>
        <line x1="62" y1="54" x2="158" y2="54" stroke="#d8bc89" strokeOpacity="0.35" strokeWidth="0.8" />
        <text x="110" y="114" textAnchor="middle" fill="#f3e6c8" fontSize="34" fontFamily="'Times New Roman', serif" direction="rtl">
          בְּרֵאשִׁית
        </text>
        <text x="110" y="138" textAnchor="middle" fill="#9fb2c7" fontSize="8.5" letterSpacing="2.2" fontFamily="system-ui, sans-serif">
          WESTMINSTER LENINGRAD CODEX
        </text>
        <line x1="48" y1="162" x2="172" y2="162" stroke="#d8bc89" strokeOpacity="0.35" strokeWidth="0.8" />
        <text x="110" y="198" textAnchor="middle" fill="#f5f3ee" fontSize="22" fontWeight="600" fontFamily="Georgia, serif">
          Biblia Hebrea
        </text>
        <text x="110" y="219" textAnchor="middle" fill="#d8bc89" fontSize="10.5" fontStyle="italic" fontFamily="Georgia, serif">
          Antiguo Testamento · WLC
        </text>
        <text x="110" y="264" textAnchor="middle" fill="#9fb2c7" fontSize="7.5" letterSpacing="2.2" fontFamily="system-ui, sans-serif">
          39 LIBROS · LEMAS · LÉXICO TBESH
        </text>
      </svg>
    );
  }

  if (variant === 'libros') {
    return (
      <svg className="lbs-cover-svg" viewBox="0 0 220 300" role="img" aria-hidden="true">
        <defs>
          <linearGradient id="lbs-lib-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#352a1f" />
            <stop offset="100%" stopColor="#1e1711" />
          </linearGradient>
        </defs>
        <rect width="220" height="300" fill="url(#lbs-lib-bg)" />
        <rect x="14" y="14" width="192" height="272" fill="none" stroke="#dfc08b" strokeOpacity="0.45" strokeWidth="1" />
        <text x="110" y="42" textAnchor="middle" fill="#dfc08b" fontSize="7.4" letterSpacing="2.8" fontFamily="system-ui, sans-serif">
          CATÁLOGO CANÓNICO
        </text>
        <circle cx="110" cy="104" r="34" fill="none" stroke="#dfc08b" strokeOpacity="0.45" strokeWidth="1" />
        <circle cx="110" cy="104" r="28" fill="none" stroke="#dfc08b" strokeOpacity="0.2" strokeWidth="0.7" />
        <text x="110" y="114" textAnchor="middle" fill="#f6efe4" fontSize="29" fontWeight="600" fontFamily="Georgia, serif">
          73
        </text>
        <text x="110" y="168" textAnchor="middle" fill="#f6efe4" fontSize="21" fontWeight="600" fontFamily="Georgia, serif">
          Libros de la
        </text>
        <text x="110" y="193" textAnchor="middle" fill="#f6efe4" fontSize="23" fontWeight="700" fontFamily="Georgia, serif">
          Biblia
        </text>
        <line x1="58" y1="212" x2="162" y2="212" stroke="#dfc08b" strokeOpacity="0.4" strokeWidth="0.8" />
        <text x="110" y="234" textAnchor="middle" fill="#d9ccb9" fontSize="9" fontFamily="Georgia, serif">
          Autoría · Fecha · Estructura
        </text>
        <text x="110" y="266" textAnchor="middle" fill="#baa586" fontSize="7.2" letterSpacing="2.2" fontFamily="system-ui, sans-serif">
          FICHAS HISTÓRICO-LITERARIAS
        </text>
      </svg>
    );
  }

  return (
    <svg className="lbs-cover-svg" viewBox="0 0 220 300" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="lbs-guia-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#262830" />
          <stop offset="100%" stopColor="#14151a" />
        </linearGradient>
      </defs>
      <rect width="220" height="300" fill="url(#lbs-guia-bg)" />
      <rect x="14" y="14" width="192" height="272" fill="none" stroke="#c9bc9d" strokeOpacity="0.42" strokeWidth="1" />
      <text x="110" y="42" textAnchor="middle" fill="#c9bc9d" fontSize="7.4" letterSpacing="2.8" fontFamily="system-ui, sans-serif">
        MANUAL DE MÉTODO
      </text>
      <g stroke="#c9bc9d" strokeWidth="1.2" fill="none" opacity="0.72" transform="translate(110 100)">
        <line x1="0" y1="-26" x2="0" y2="26" />
        <line x1="-18" y1="-12" x2="18" y2="-12" />
        <line x1="-12" y1="0" x2="12" y2="0" />
        <line x1="-11" y1="15" x2="11" y2="9" />
        <circle cx="0" cy="0" r="32" strokeOpacity="0.35" />
      </g>
      <text x="110" y="170" textAnchor="middle" fill="#f3f3f5" fontSize="22" fontWeight="600" fontFamily="Georgia, serif">
        Guía de
      </text>
      <text x="110" y="195" textAnchor="middle" fill="#f3f3f5" fontSize="22" fontStyle="italic" fontFamily="Georgia, serif">
        Lectura
      </text>
      <line x1="58" y1="214" x2="162" y2="214" stroke="#c9bc9d" strokeOpacity="0.35" strokeWidth="0.8" />
      <text x="110" y="236" textAnchor="middle" fill="#c7cad2" fontSize="9" fontFamily="Georgia, serif">
        Exégesis histórico-gramatical
      </text>
      <text x="110" y="266" textAnchor="middle" fill="#9ea3b0" fontSize="7.2" letterSpacing="2.2" fontFamily="system-ui, sans-serif">
        CRUX ESTUDIOS · RECURSOS
      </text>
    </svg>
  );
}

/** Cruz minimalista de Crux grabada al pie de cada lomo. */
function SpineEmblem() {
  return (
    <svg className="lbs-spine__emblem" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <g fill="currentColor">
        <rect x="11" y="3" width="2" height="18" />
        <rect x="6" y="6" width="12" height="1.8" />
        <rect x="7.5" y="10.5" width="9" height="1.8" />
        <rect x="8.5" y="16" width="7" height="1.8" transform="rotate(-18 12 17)" />
      </g>
    </svg>
  );
}

/**
 * Estantería 3D ligera (HTML + SVG + CSS 3D, sin WebGL) inspirada en ReactBits showcase-9.
 * Desktop: 1 fila con los 7 tomos de la Biblioteca Crux y 1 libro abierto por defecto.
 * Móvil (< 768 px): 2 filas compactas (4 + 3 tomos) con ficha activa y CTA directo debajo.
 */
export default function LibraryBookshelf({
  books = BIBLIOTECA_SHELF_BOOKS,
  defaultOpenId = DEFAULT_OPEN_BOOK_ID,
  maxPerRowDesktop = 7,
  maxPerRowMobile = 4,
  ariaLabel = 'Estantería interactiva de la Biblioteca Crux'
}) {
  const navigate = useNavigate();
  const [openId, setOpenId] = useState(defaultOpenId);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );
  const btnRefs = useRef([]);

  useEffect(() => {
    if (!books.length) return;
    if (!books.some(b => b.id === openId)) {
      const next = books.some(b => b.id === defaultOpenId) ? defaultOpenId : books[0].id;
      setOpenId(next);
    }
    btnRefs.current.length = books.length;
  }, [books, openId, defaultOpenId]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = e => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const rows = useMemo(() => {
    const size = Math.max(1, isMobile ? maxPerRowMobile : maxPerRowDesktop);
    if (books.length <= size) return [books];
    const out = [];
    for (let i = 0; i < books.length; i += size) out.push(books.slice(i, i + size));
    return out;
  }, [books, isMobile, maxPerRowDesktop, maxPerRowMobile]);

  const activeBook = useMemo(
    () => books.find(b => b.id === openId) || books[0] || null,
    [books, openId]
  );

  const handleBookActivate = useCallback(
    book => {
      if (openId === book.id) {
        navigate(book.to);
      } else {
        setOpenId(book.id);
      }
    },
    [navigate, openId]
  );

  const handleKeyDown = useCallback(
    (e, globalIdx) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const delta = e.key === 'ArrowRight' ? 1 : -1;
      const nextIdx = (globalIdx + delta + books.length) % books.length;
      const nextBook = books[nextIdx];
      setOpenId(nextBook.id);
      btnRefs.current[nextIdx]?.focus();
    },
    [books]
  );

  let runningOffset = 0;

  return (
    <div className="lbs-card">
      <div className="lbs-stage" role="region" aria-label={ariaLabel}>
        {rows.map((rowBooks, rowIdx) => {
          const rowStart = runningOffset;
          runningOffset += rowBooks.length;
          const localOpenIdx = rowBooks.findIndex(b => b.id === openId);
          const openedInRow = localOpenIdx >= 0 ? rowBooks[localOpenIdx] : null;
          const openExtraEm = openedInRow ? (openedInRow.coverEm - openedInRow.spineEm) / 2 : 0;
          const neighborShiftEm = openedInRow ? openExtraEm + 1.45 : 0;

          return (
            <div className="lbs-row" key={rowIdx}>
              <ul className="lbs-books" role="list">
                {rowBooks.map((book, localIdx) => {
                  const globalIdx = rowStart + localIdx;
                  const isOpen = book.id === openId;

                  let shiftX = 0;
                  if (openedInRow && !isOpen) {
                    shiftX = localIdx < localOpenIdx ? -neighborShiftEm : neighborShiftEm;
                  }

                  const bookStyle = {
                    '--spine': `${book.spineEm}em`,
                    '--height': `${book.heightEm}em`,
                    '--cover-w': `${book.coverEm}em`,
                    '--shift-x': `${shiftX}em`,
                    '--open-center-x': `${-(book.coverEm - book.spineEm) / 2}em`,
                    '--spine-bg': book.spineBg,
                    '--spine-accent': book.spineAccent,
                    '--spine-text': book.spineText
                  };

                  return (
                    <li
                      key={book.id}
                      className={`lbs-item${isOpen ? ' is-open' : ''}`}
                      style={bookStyle}
                    >
                      <button
                        ref={el => {
                          btnRefs.current[globalIdx] = el;
                        }}
                        type="button"
                        className="lbs-btn"
                        aria-pressed={isOpen}
                        tabIndex={isOpen ? 0 : -1}
                        onClick={() => handleBookActivate(book)}
                        onKeyDown={e => handleKeyDown(e, globalIdx)}
                      >
                        <span className="sr-only">
                          {isOpen
                            ? `Abrir ${book.title}`
                            : `Mostrar portada de ${book.title} (${book.author})`}
                        </span>
                        <span className="lbs-shadow" aria-hidden="true" />
                        <span className="lbs-book-3d" aria-hidden="true">
                          <span className="lbs-spine">
                            <span className="lbs-spine__band lbs-spine__band--top" aria-hidden="true" />
                            <span className="lbs-spine__top">{book.spineTop}</span>
                            <span className="lbs-spine__title">{book.spineTitle}</span>
                            <SpineEmblem />
                            <span className="lbs-spine__band lbs-spine__band--bot" aria-hidden="true" />
                          </span>

                          <span className="lbs-cover">
                            {book.coverImage ? (
                              <img
                                className="lbs-cover__img"
                                src={assetUrl(book.coverImage.replace(/\.webp$/, '-sm.webp'))}
                                srcSet={`${assetUrl(book.coverImage.replace(/\.webp$/, '-sm.webp'))} 420w, ${assetUrl(book.coverImage)} 819w`}
                                sizes="340px"
                                alt=""
                                width="340"
                                height="425"
                                loading="lazy"
                                decoding="async"
                              />
                            ) : (
                              <EditorialSvgCover variant={book.coverSvg} />
                            )}
                            <span className="lbs-cover__hinge" aria-hidden="true" />
                            <span className="lbs-cover__hint" aria-hidden="true">
                              Abrir obra <Flecha />
                            </span>
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className="lbs-ledge" aria-hidden="true">
                <div className="lbs-ledge__lip" />
                <div className="lbs-ledge__face" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Barra inferior de metadatos del tomo activo + acceso directo */}
      {activeBook && (
        <div className="lbs-footer" aria-live="polite">
          <div className="lbs-footer__info">
            <div className="lbs-footer__meta">
              {activeBook.badge && <span className="lbs-badge">{activeBook.badge}</span>}
              <span>{activeBook.author}</span>
              <span aria-hidden="true">·</span>
              <span>{activeBook.meta}</span>
            </div>
            <h3 className="lbs-footer__title">
              {activeBook.title}
              {activeBook.subtitle ? <span className="lbs-footer__sub"> — {activeBook.subtitle}</span> : null}
            </h3>
            <p className="lbs-footer__desc">{activeBook.desc}</p>
          </div>
          <div className="lbs-footer__actions">
            <Link className="btn btn--primary lbs-footer__cta" to={activeBook.to}>
              {activeBook.cta} <Flecha />
            </Link>
            <span className="lbs-footer__tip">Pulsa cualquier lomo o usa ← →</span>
          </div>
        </div>
      )}
    </div>
  );
}
