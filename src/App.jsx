import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';

import ClickSpark from './components/ClickSpark/ClickSpark';
import SiteNav from './components/SiteNav/SiteNav';
import MobileNav from './components/MobileNav/MobileNav';
import MarqueeBar from './components/MarqueeBar/MarqueeBar';
import { assetUrl } from './lib/assets';
import { useSite } from './lib/site';

// El panel de edición solo existe en desarrollo: en el build la rama se elimina.
const Admin = import.meta.env.DEV ? lazy(() => import('./pages/Admin/Admin')) : null;
const ApologeticaRuta = lazy(() => import('./pages/ApologeticaRuta'));
const GuiaLectura = lazy(() => import('./pages/GuiaLectura'));
const BibliaHebreo = lazy(() => import('./pages/BibliaHebreo'));
const TeologiaSistematica = lazy(() => import('./pages/TeologiaSistematica'));
const TurrettiniHub = lazy(() => import('./pages/TurrettiniHub'));
const Turrettini = lazy(() => import('./pages/Turrettini'));
const ConcilioMonografia = lazy(() => import('./pages/ConcilioMonografia'));
const TratadoMonografia = lazy(() => import('./pages/TratadoMonografia'));
const BibliaWeb = lazy(() => import('./pages/BibliaWeb'));
const Contacto = lazy(() => import('./pages/Contacto'));

import Home from './pages/Home';
const Estudio = lazy(() => import('./pages/Estudio'));
const EstudioDetalle = lazy(() => import('./pages/EstudioDetalle'));
const Personaje = lazy(() => import('./pages/Personaje'));
const Biblia = lazy(() => import('./pages/Biblia'));
const BibliaNtv = lazy(() => import('./pages/BibliaNtv'));
const Libros = lazy(() => import('./pages/Libros'));
const LibroFicha = lazy(() => import('./pages/LibroFicha'));
const Exegesis = lazy(() => import('./pages/Exegesis'));
const Videos = lazy(() => import('./pages/Videos'));
const Concilios = lazy(() => import('./pages/Concilios'));
const Buscar = lazy(() => import('./pages/Buscar'));
const Temas = lazy(() => import('./pages/Temas'));
const SerieDetalle = lazy(() => import('./pages/SerieDetalle'));
const Autor = lazy(() => import('./pages/Autor'));
const NotFound = lazy(() => import('./pages/NotFound'));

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
      { label: 'Systematic Theology (4 Volumes)', href: '/en/theology/', ariaLabel: 'Systematic Theology of Partial Preterism in English' },
      { label: '100 Questions (Shincheonji)', href: '/en/apologetics/shincheonji/', ariaLabel: '100 questions for Shincheonji, only with the Bible' },
      { label: 'What Does Shincheonji Believe?', href: '/en/apologetics/shincheonji/doctrine/', ariaLabel: 'Documentary analysis of Shincheonji teachings' },
      { label: 'Apologetic Treatise (6 Chapters)', href: '/en/apologetics/shincheonji/treatise/', ariaLabel: 'Full 6-chapter apologetic treatise and printable trifolds' },
      { label: 'Plain-Language Guide', href: '/en/apologetics/shincheonji/guide/', ariaLabel: 'Plain-English study guide on Shincheonji' }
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
  { label: 'Systematic Theology', href: '/en/theology/' },
  { label: '100 Questions', href: '/en/apologetics/shincheonji/' },
  { label: 'Doctrine Analysis', href: '/en/apologetics/shincheonji/doctrine/' },
  { label: 'Apologetic Treatise', href: '/en/apologetics/shincheonji/treatise/' },
  { label: 'Plain-Language Guide', href: '/en/apologetics/shincheonji/guide/' },
  { label: 'Bible (WEB)', href: '/en/bible/' },
  { label: 'Author', href: '/autor/' },
  { label: 'Español (Inicio)', href: '/' },
  { label: 'Teología (ES)', href: '/teologia/' }
];

function SiteFooter({ site, isEn = false }) {
  const { footer, marca, redes = [] } = site;
  const links = isEn ? EN_FOOTER_LINKS : footer.links;
  const footerLogo = assetUrl(
    marca.logo?.endsWith('.png') ? marca.logo.replace(/\.png$/i, '.webp') : marca.logo || '/img/cruxlogoBlanco.webp'
  );
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__grid">
          <div className="site-footer__brand">
            <img
              src={footerLogo}
              alt={marca.nombre}
              width="163"
              height="46"
              loading="lazy"
              decoding="async"
            />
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
  const navLogo = assetUrl(
    marca.logo?.endsWith('.png') ? marca.logo.replace(/\.png$/i, '.webp') : marca.logo || '/img/cruxlogoBlanco.webp'
  );

  return (
    <>
      <a className="skip-link" href="#main">
        {isEn ? 'Skip to content' : 'Saltar al contenido'}
      </a>
      <SiteNav
        logo={navLogo}
        logoAlt={marca.nombre}
        items={isEn ? EN_NAV : nav}
        ctaLabel={isEn ? 'Read WEB Bible' : home.hero.ctaPrimary.label}
        ctaHref={isEn ? '/en/bible/' : home.hero.ctaPrimary.href}
        homeHref={isEn ? '/en/apologetics/shincheonji/' : '/'}
        homeAria={isEn ? 'Crux — English Study' : 'Crux — inicio'}
        isEn={isEn}
      />
      <MobileNav
        logo={navLogo}
        logoAlt={marca.nombre}
        items={isEn ? EN_NAV : nav}
        lang={isEn ? 'en' : 'es'}
      />
      <ScrollToTop />
      {!isEn && <MarqueeBar />}
      <Suspense fallback={<main id="main" className="page-loading" aria-busy="true" />}>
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
          <Route path="/teologia" element={<TeologiaSistematica />} />
          <Route path="/teologia/:tomo/:capitulo" element={<TeologiaSistematica />} />
          <Route path="/estudio/personajes/:slug" element={<Personaje />} />
          <Route path="/estudio/:slug" element={<EstudioDetalle />} />
          <Route path="/biblia" element={<Biblia />} />
          <Route path="/biblia/ntv" element={<BibliaNtv />} />
          <Route path="/biblia/hebreo" element={<BibliaHebreo />} />
          <Route path="/biblia/libros" element={<Libros />} />
          <Route path="/biblia/libros/:id" element={<LibroFicha />} />
          <Route path="/exegesis" element={<Exegesis />} />
          <Route path="/exegesis/guia" element={<GuiaLectura />} />
          <Route path="/biblioteca/turrettini" element={<TurrettiniHub />} />
          <Route path="/biblioteca/turrettini/:slug" element={<Turrettini />} />
          <Route path="/videos" element={<Videos />} />
          <Route path="/concilios" element={<Concilios />} />
          <Route path="/concilios/:concilioId" element={<ConcilioMonografia />} />
          <Route path="/concilios/:concilioId/:capSlug" element={<ConcilioMonografia />} />
          <Route path="/tratados/:tratadoId" element={<TratadoMonografia />} />
          <Route path="/tratados/:tratadoId/:capSlug" element={<TratadoMonografia />} />
          <Route path="/buscar" element={<Buscar />} />
          <Route path="/temas" element={<Temas />} />
          <Route path="/series/:slug" element={<SerieDetalle />} />
          <Route path="/autor" element={<Autor />} />
          <Route path="/contacto" element={<Contacto />} />
          <Route path="/apologetica/:fasciculo" element={<ApologeticaRuta lang="es" />} />
          <Route
            path="/apologetica/:fasciculo/preguntas/:bloque"
            element={<ApologeticaRuta lang="es" />}
          />
          <Route
            path="/apologetica/:fasciculo/doctrina"
            element={<ApologeticaRuta lang="es" routeMode="doctrina" />}
          />
          <Route
            path="/apologetica/:fasciculo/doctrina/:capSlug"
            element={<ApologeticaRuta lang="es" routeMode="doctrina" />}
          />
          <Route
            path="/apologetica/:fasciculo/tratado"
            element={<ApologeticaRuta lang="es" routeMode="tratado" />}
          />
          <Route
            path="/apologetica/:fasciculo/tratado/:capSlug"
            element={<ApologeticaRuta lang="es" routeMode="tratado" />}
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
            path="/en/apologetics/:fasciculo/treatise"
            element={<ApologeticaRuta lang="en" routeMode="tratado" />}
          />
          <Route
            path="/en/apologetics/:fasciculo/treatise/:capSlug"
            element={<ApologeticaRuta lang="en" routeMode="tratado" />}
          />
          <Route
            path="/en/apologetics/:fasciculo/guide"
            element={<ApologeticaRuta lang="en" routeMode="guide" />}
          />
          <Route path="/en/bible" element={<BibliaWeb />} />
          <Route path="/en/theology" element={<TeologiaSistematica lang="en" />} />
          <Route path="/en/theology/:tomo/:capitulo" element={<TeologiaSistematica lang="en" />} />
          {import.meta.env.DEV && <Route path="/admin" element={<Admin />} />}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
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