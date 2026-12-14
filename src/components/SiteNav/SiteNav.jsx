import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { GoArrowUpRight } from 'react-icons/go';

import './SiteNav.css';

function ChevronDown({ open }) {
  return (
    <svg
      className={`snav__chev${open ? ' is-open' : ''}`}
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M4 6l4 4 4-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SearchGlyph() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}

function normPath(path) {
  if (!path) return '/';
  const [clean] = String(path).split(/[?#]/);
  return clean.length > 1 ? clean.replace(/\/+$/, '') : clean;
}

/**
 * Barra de navegación editorial fija en escritorio (> 768 px).
 * Estado puro en React sin timelines de GSAP, garantizando apertura y cierre
 * deterministas al navegar, usar Atrás/Adelante, pulsar Escape o hacer clic fuera.
 */
export default function SiteNav({
  logo,
  logoAlt = 'Crux',
  items = [],
  ctaLabel = 'Explorar el estudio',
  ctaHref = '/estudio/',
  homeHref = '/',
  homeAria = 'Crux — inicio',
  isEn = false
}) {
  const location = useLocation();
  const [openGroup, setOpenGroup] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  const navRef = useRef(null);
  const triggerRefs = useRef({});
  const panelBaseId = useId();

  const currentNorm = normPath(location.pathname);
  const isHome = currentNorm === '/' && !isEn;

  // Cerrar siempre el panel en cualquier cambio de ruta, query, ancla o historial.
  useEffect(() => {
    setOpenGroup(null);
  }, [location.pathname, location.search, location.hash]);

  // Detectar scroll para separar visualmente la barra de la página.
  useEffect(() => {
    const onScroll = () => {
      setScrolled((window.scrollY || window.pageYOffset || 0) > 18);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Cierre por Escape (devolviendo foco al botón) y clic fuera del contenedor.
  useEffect(() => {
    if (!openGroup) return undefined;

    const onKeyDown = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        const trigger = triggerRefs.current[openGroup];
        setOpenGroup(null);
        trigger?.focus?.();
      }
    };

    const onPointerDown = event => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setOpenGroup(null);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [openGroup]);

  const groups = useMemo(() => {
    const find = re => (Array.isArray(items) ? items.find(g => re.test(g?.label || '')) : null);
    const estudio = find(/estudio/i) || items[0] || { label: 'Estudio', links: [] };
    const biblioteca = find(/biblia|biblioteca/i) || items[1] || { label: 'Biblioteca', links: [] };
    const explorar = find(/explorar/i) || items[2] || { label: 'Explorar', links: [] };

    return [
      { id: 'estudio', label: 'Estudio', links: estudio.links || [] },
      { id: 'biblioteca', label: 'Biblioteca', links: biblioteca.links || [] },
      { id: 'explorar', label: 'Explorar', links: explorar.links || [] }
    ];
  }, [items]);

  const activeGroup = useMemo(
    () => groups.find(g => g.id === openGroup) || null,
    [groups, openGroup]
  );

  const solid = !isHome || scrolled || Boolean(openGroup);

  const toggleGroup = id => {
    setOpenGroup(prev => (prev === id ? null : id));
  };

  const enLinks = useMemo(
    () => [
      { label: '100 Questions', href: '/en/apologetics/shincheonji/' },
      { label: 'Doctrine', href: '/en/apologetics/shincheonji/doctrine/' },
      { label: 'Bible (WEB)', href: '/en/bible/' },
      { label: 'Author', href: '/autor/' },
      { label: 'Contact', href: '/contacto/' },
      {
        label: 'ES',
        href: currentNorm.startsWith('/en/bible') ? '/biblia/ntv/' : '/apologetica/shincheonji/',
        ariaLabel: 'ES — Versión en español'
      }
    ],
    [currentNorm]
  );

  return (
    <header
      ref={navRef}
      className={`snav${solid ? ' is-solid' : ''}${openGroup ? ' is-open' : ''}`}
    >
      <div className="snav__inner">
        <Link className="snav__brand" to={homeHref} aria-label={homeAria}>
          <img
            src={logo}
            alt={logoAlt}
            className="snav__logo"
            width="163"
            height="46"
            decoding="async"
          />
        </Link>

        <nav
          className="snav__menu"
          aria-label={isEn ? 'Primary navigation' : 'Navegación principal'}
        >
          {isEn ? (
            <ul className="snav__list">
              {enLinks.map(item => {
                const active = currentNorm === normPath(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      to={item.href}
                      className={`snav__link${active ? ' is-active' : ''}`}
                      aria-label={item.ariaLabel}
                      aria-current={active ? 'page' : undefined}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <ul className="snav__list">
              <li>
                <button
                  ref={el => {
                    triggerRefs.current.estudio = el;
                  }}
                  type="button"
                  className={`snav__trigger${openGroup === 'estudio' ? ' is-open' : ''}`}
                  aria-expanded={openGroup === 'estudio'}
                  aria-controls={`${panelBaseId}-menu`}
                  onClick={() => toggleGroup('estudio')}
                >
                  <span>Estudio</span>
                  <ChevronDown open={openGroup === 'estudio'} />
                </button>
              </li>

              <li>
                <button
                  ref={el => {
                    triggerRefs.current.biblioteca = el;
                  }}
                  type="button"
                  className={`snav__trigger${openGroup === 'biblioteca' ? ' is-open' : ''}`}
                  aria-expanded={openGroup === 'biblioteca'}
                  aria-controls={`${panelBaseId}-menu`}
                  onClick={() => toggleGroup('biblioteca')}
                >
                  <span>Biblioteca</span>
                  <ChevronDown open={openGroup === 'biblioteca'} />
                </button>
              </li>

              <li>
                <Link
                  to="/teologia/"
                  className={`snav__link${currentNorm.startsWith('/teologia') ? ' is-active' : ''}`}
                  aria-current={currentNorm === '/teologia' ? 'page' : undefined}
                >
                  Teología
                </Link>
              </li>

              <li>
                <Link
                  to="/concilios/"
                  className={`snav__link${currentNorm === '/concilios' ? ' is-active' : ''}`}
                  aria-current={currentNorm === '/concilios' ? 'page' : undefined}
                >
                  Concilios
                </Link>
              </li>

              <li>
                <button
                  ref={el => {
                    triggerRefs.current.explorar = el;
                  }}
                  type="button"
                  className={`snav__trigger${openGroup === 'explorar' ? ' is-open' : ''}`}
                  aria-expanded={openGroup === 'explorar'}
                  aria-controls={`${panelBaseId}-menu`}
                  onClick={() => toggleGroup('explorar')}
                >
                  <span>Explorar</span>
                  <ChevronDown open={openGroup === 'explorar'} />
                </button>
              </li>
            </ul>
          )}
        </nav>

        <div className="snav__actions">
          {!isEn && (
            <Link
              to="/buscar/"
              className={`snav__search${currentNorm === '/buscar' ? ' is-active' : ''}`}
              aria-label="Buscar en todo el sitio"
            >
              <SearchGlyph />
              <span>Buscar</span>
            </Link>
          )}
          <Link className="snav__cta" to={ctaHref}>
            {ctaLabel}
          </Link>
        </div>
      </div>

      {!isEn && (
        <div
          id={`${panelBaseId}-menu`}
          className={`snav__panel${activeGroup ? ' is-open' : ''}`}
          aria-hidden={!activeGroup}
        >
          {activeGroup && (
            <div className="snav__panel-inner">
              <div className="snav__panel-grid">
                {activeGroup.links.map((lnk, i) => (
                  <Link
                    key={`${activeGroup.id}-${lnk.href}-${i}`}
                    to={lnk.href}
                    className="snav__panel-link"
                    onClick={() => setOpenGroup(null)}
                  >
                    <span className="snav__panel-title">
                      {lnk.label}
                      <GoArrowUpRight className="snav__panel-icon" aria-hidden="true" />
                    </span>
                    {lnk.ariaLabel && <span className="snav__panel-desc">{lnk.ariaLabel}</span>}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
