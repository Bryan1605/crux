import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';

import ClickSpark from './components/ClickSpark/ClickSpark';
import SiteNav from './components/SiteNav/SiteNav';
import MobileNav from './components/MobileNav/MobileNav';
import MarqueeBar from './components/MarqueeBar/MarqueeBar';
import { useSite } from './lib/site';

// El panel de edición solo existe en desarrollo: en el build la rama se elimina.
const Admin = import.meta.env.DEV ? lazy(() => import('./pages/Admin/Admin')) : null;
import ApologeticaRuta from './pages/ApologeticaRuta';
const GuiaLectura = lazy(() => import('./pages/GuiaLectura'));
const BibliaHebreo = lazy(() => import('./pages/BibliaHebreo'));
const TeologiaSistematica = lazy(() => import('./pages/TeologiaSistematica'));
const Turrettini = lazy(() => import('./pages/Turrettini'));
const ConcilioMonografia = lazy(() => import('./pages/ConcilioMonografia'));
const BibliaWeb = lazy(() => import('./pages/BibliaWeb'));
const Contacto = lazy(() => import('./pages/Contacto'));

import Home from './pages/Home';
import Estudio from './pages/Estudio';
import EstudioDetalle from './pages/EstudioDetalle';
import Personaje from './pages/Personaje';
import Biblia from './pages/Biblia';
import BibliaNtv from './pages/BibliaNtv';
import Libros from './pages/Libros';
import LibroFicha from './pages/LibroFicha';
import Exegesis from './pages/Exegesis';
import Videos from './pages/Videos';
import Concilios from './pages/Concilios';
import Buscar from './pages/Buscar';
import Temas from './pages/Temas';
import SerieDetalle from './pages/SerieDetalle';
import Autor from './pages/Autor';
import NotFound from './pages/NotFound';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    // Con ancla (#nicea, #preguntas-con-la-biblia) lleva el foco al destino.
    if (hash) {
      const id = hash.slice(1);
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ block: 'start' });
        return undefined;
      }
      const raf = requestAnimationFrame(() => {
        const delayed = document.getElementById(id);
        if (delayed) delayed.scrollIntoView({ block: 'start' });
        else window.scrollTo(0, 0);
      });
      return () => cancelAnimationFrame(raf);
    }
    window.scrollTo(0, 0);
    return undefined;
  }, [pathname, hash]);
  return null;
}

const EN_NAV = [
  {
    label: 'Study',
    bgColor: '#1b1b21',
    textColor: '#f4f4f5',
    links: [
      { label: '100 Questions (Shincheonji)', href: '/en/apologetics/shincheonji/', ariaLabel: '100 questions for Shincheonji, only with the Bible' },
      { label: 'What Does Shincheonji Believe?', href: '/en/apologetics/shincheonji/doctrine/', ariaLabel: 'Documentary analysis of Shincheonji teachings' }
    ]
  },
  {
    label: 'Bible',
    bgColor: '#141824',
    textColor: '#f4f4f5',
    links: [
      { label: 'World English Bible (WEB)', href: '/en/bible/', ariaLabel: 'Read the complete World English Bible' },
      { label: 'Contact', href: '/contacto/', ariaLabel: 'Contact Crux' }
    ]
  },
  {
    label: 'About',
    bgColor: '#121216',
    textColor: '#f4f4f5',
    links: [
      { label: 'Author & Method', href: '/autor/', ariaLabel: 'About the author and editor of Crux' },
      { label: 'Leer en Español', href: '/apologetica/shincheonji/', ariaLabel: 'Cambiar a la edición en español' }
    ]
  }
];

const EN_FOOTER_LINKS = [
  { label: '100 Questions', href: '/en/apologetics/shincheonji/' },
  { label: 'Doctrine Analysis', href: '/en/apologetics/shincheonji/doctrine/' },
  { label: 'Bible (WEB)', href: '/en/bible/' },
  { label: 'Author', href: '/autor/' },
  { label: 'Español (Inicio)', href: '/' },
  { label: 'Shincheonji (ES)', href: '/apologetica/shincheonji/' }
];

function SiteFooter({ site, isEn = false }) {
  const { footer, marca, redes = [] } = site;
  const links = isEn ? EN_FOOTER_LINKS : footer.links;
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__grid">
          <div className="site-footer__brand">
            <img src={marca.logo} alt={marca.nombre} />
            <span className="muted">
              {isEn
                ? 'Biblical studies, historical sources, and open scripture verification.'
                : footer.tagline}
            </span>
          </div>
          <nav
            className="site-footer__links"
            aria-label={isEn ? 'Footer links' : 'Enlaces del pie de página'}
          >
            {links.map((link, i) => (
              <Link key={i} to={link.href}>{link.label}</Link>
            ))}
            {redes.map((red, i) => (
              <a key={red.url || i} href={red.url} target="_blank" rel="noopener noreferrer">
                {red.nombre}
              </a>
            ))}
          </nav>
        </div>
        <div className="site-footer__note">
          <span>{footer.copyright.replace('{year}', new Date().getFullYear())}</span>
          <span>
            {isEn
              ? 'Scripture verification with the 4th-century Codex Sinaiticus and World English Bible (Public Domain).'
              : footer.note}
          </span>
        </div>
      </div>
    </footer>
  );
}

function AppShell({ site }) {
  const { marca, nav, home } = site;
  const { pathname } = useLocation();
  const isEn = pathname === '/en' || pathname.startsWith('/en/');

  return (
    <>
      <a className="skip-link" href="#main">
        {isEn ? 'Skip to content' : 'Saltar al contenido'}
      </a>
      <SiteNav
        logo={marca.logo}
        logoAlt={marca.nombre}
        items={isEn ? EN_NAV : nav}
        ctaLabel={isEn ? 'Read WEB Bible' : home.hero.ctaPrimary.label}
        ctaHref={isEn ? '/en/bible/' : home.hero.ctaPrimary.href}
        homeHref={isEn ? '/en/apologetics/shincheonji/' : '/'}
        homeAria={isEn ? 'Crux — English Study' : 'Crux — inicio'}
        isEn={isEn}
      />
      <MobileNav
        logo={marca.logo}
        logoAlt={marca.nombre}
        items={isEn ? EN_NAV : nav}
        lang={isEn ? 'en' : 'es'}
      />
      <ScrollToTop />
      {!isEn && <MarqueeBar />}
      <Routes>
        <Route
          path="/"
          element={
            <ClickSpark
              sparkColor="#f4f4f5"
              sparkSize={9}
              sparkRadius={16}
              sparkCount={8}
              duration={380}
            >
              <Home />
            </ClickSpark>
          }
        />
        <Route path="/estudio" element={<Estudio />} />
        <Route
          path="/teologia"
          element={
            <Suspense fallback={<main id="main" className="page-loading" aria-busy="true" />}>
              <TeologiaSistematica />
            </Suspense>
          }
        />
        <Route
          path="/teologia/:tomo/:capitulo"
          element={
            <Suspense fallback={<main id="main" className="page-loading" aria-busy="true" />}>
              <TeologiaSistematica />
            </Suspense>
          }
        />
        <Route path="/estudio/personajes/:slug" element={<Personaje />} />
        <Route path="/estudio/:slug" element={<EstudioDetalle />} />
        <Route path="/biblia" element={<Biblia />} />
        <Route path="/biblia/ntv" element={<BibliaNtv />} />
        <Route
          path="/biblia/hebreo"
          element={
            <Suspense fallback={<main id="main" className="page-loading" aria-busy="true" />}>
              <BibliaHebreo />
            </Suspense>
          }
        />
        <Route path="/biblia/libros" element={<Libros />} />
        <Route path="/biblia/libros/:id" element={<LibroFicha />} />
        <Route path="/exegesis" element={<Exegesis />} />
        <Route
          path="/exegesis/guia"
          element={
            <Suspense fallback={<main id="main" className="page-loading" aria-busy="true" />}>
              <GuiaLectura />
            </Suspense>
          }
        />
        <Route
          path="/biblioteca/turrettini"
          element={
            <Suspense fallback={<main id="main" className="page-loading" aria-busy="true" />}>
              <Turrettini />
            </Suspense>
          }
        />
        <Route path="/videos" element={<Videos />} />
        <Route path="/concilios" element={<Concilios />} />
        <Route
          path="/concilios/:concilioId"
          element={
            <Suspense fallback={<main id="main" className="page-loading" aria-busy="true" />}>
              <ConcilioMonografia />
            </Suspense>
          }
        />
        <Route
          path="/concilios/:concilioId/:capSlug"
          element={
            <Suspense fallback={<main id="main" className="page-loading" aria-busy="true" />}>
              <ConcilioMonografia />
            </Suspense>
          }
        />
        <Route path="/buscar" element={<Buscar />} />
        <Route path="/temas" element={<Temas />} />
        <Route path="/series/:slug" element={<SerieDetalle />} />
        <Route path="/autor" element={<Autor />} />
        <Route
          path="/contacto"
          element={
            <Suspense fallback={<main id="main" className="page-loading" aria-busy="true" />}>
              <Contacto />
            </Suspense>
          }
        />
        <Route path="/apologetica/:fasciculo" element={<ApologeticaRuta lang="es" />} />
        <Route
          path="/apologetica/:fasciculo/preguntas/:bloque"
          element={<ApologeticaRuta lang="es" />}
        />
        <Route
          path="/apologetica/:fasciculo/doctrina"
          element={<ApologeticaRuta lang="es" routeMode="doctrina" />}
        />
        <Route path="/en/apologetics/:fasciculo" element={<ApologeticaRuta lang="en" />} />
        <Route
          path="/en/apologetics/:fasciculo/questions/:bloque"
          element={<ApologeticaRuta lang="en" />}
        />
        <Route
          path="/en/apologetics/:fasciculo/doctrine"
          element={<ApologeticaRuta lang="en" routeMode="doctrina" />}
        />
        <Route
          path="/en/bible"
          element={
            <Suspense fallback={<main id="main" className="page-loading" aria-busy="true" />}>
              <BibliaWeb />
            </Suspense>
          }
        />
        {import.meta.env.DEV && (
          <Route
            path="/admin"
            element={
              <Suspense fallback={null}>
                <Admin />
              </Suspense>
            }
          />
        )}
        <Route path="*" element={<NotFound />} />
      </Routes>
      <SiteFooter site={site} isEn={isEn} />
    </>
  );
}

export default function App() {
  const site = useSite();

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AppShell site={site} />
    </BrowserRouter>
  );
}