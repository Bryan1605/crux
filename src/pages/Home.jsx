import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import autor from '../../content/autor.json';
import JsonLd from '../components/JsonLd';
import LiquidSwap from '../components/LiquidSwap/LiquidSwap';
import ScrollReveal from '../components/ScrollReveal/ScrollReveal';
import StudyCard from '../components/StudyCard/StudyCard';
import { assetUrl } from '../lib/assets';
import { pageGraphSchema } from '../lib/schema';
import { useSite, useSeo } from '../lib/site';

const CrossLanyard = lazy(() => import('../components/CrossLanyard/CrossLanyard'));

import { SLIDES } from '../data/slides';
import { STUDIES, STUDY_CATEGORIES } from '../data/estudios';
import { PERSONAJES } from '../data/personajes';
import { CONCILIOS, CONCILIOS_LIST } from '../data/concilios';
import { BIBLE_BOOKS, NT_BOOKS, OT_BOOKS } from '../data/exegesis';
import { TEOLOGIA_TOMOS, TEOLOGIA_TOTALS } from '../data/teologiaResumen';
import { VIDEOS } from '../data/videos';
import { APOLOGETICA_EXAMS, APOLOGETICA_QUOTE } from '../data/apologetica';

import './Home.css';

/* -------------------------------------------------------------------------- */
/* Datos reales del sitio (nada escrito a mano: sale del contenido)           */
/* -------------------------------------------------------------------------- */

/** Cifras de portada. */
const CIFRAS = [
  { valor: STUDIES.length, label: 'fichas de estudio' },
  { valor: BIBLE_BOOKS.length, label: `libros de la Biblia (${OT_BOOKS.length} AT + ${NT_BOOKS.length} NT)` },
  { valor: PERSONAJES.length, label: 'personajes con ficha' },
  { valor: CONCILIOS.length, label: 'concilios y herejías' },
  { valor: STUDY_CATEGORIES.length, label: 'categorías de estudio' }
];

/** Búsquedas sugeridas bajo el buscador del héroe. */
const SUGERENCIAS = ['Trinidad', 'El hijo pródigo', 'Arrianismo', 'Juan 1:1'];

/** Ficha marcada con `destacado: true` para el bloque semanal de portada. */
const DESTACADO = STUDIES.find(s => s.destacado) || null;

/** Categorías del mapa: de la que más elementos tiene a la que menos.
 *  «Libros bíblicos» apunta al índice real de los 66 libros (/biblia/libros/). */
const CATEGORIAS = STUDY_CATEGORIES.map(cat =>
  cat.id === '02-libros-biblicos'
    ? { ...cat, to: '/biblia/libros/', displayCount: BIBLE_BOOKS.length, unitLabel: 'libros' }
    : { ...cat, to: `/estudio/?cat=${cat.id}`, displayCount: cat.count, unitLabel: cat.count === 1 ? 'ficha' : 'fichas' }
).sort((a, b) => (b.displayCount || 0) - (a.displayCount || 0));

const CARDINAL_CAP = {
  1: 'Un',
  2: 'Dos',
  3: 'Tres',
  4: 'Cuatro',
  5: 'Cinco',
  6: 'Seis',
  7: 'Siete',
  8: 'Ocho',
  9: 'Nueve',
  10: 'Diez',
  11: 'Once',
  12: 'Doce'
};

/**
 * Personajes destacados: primero los que ya tienen la ficha ilustrada (escenas
 * de su vida), y se completa con el resto si algún día faltan. Nunca inventa: si
 * no hay portada, la tarjeta se pinta sin imagen.
 */
const DESTACADOS = (() => {
  const ilustrados = PERSONAJES.filter(p => (p.escenas?.length || 0) >= 7);
  return [...ilustrados, ...PERSONAJES.filter(p => !ilustrados.includes(p))].slice(0, 4);
})();

/** Concilios del escaparate: el primero, Nicea y Calcedonia (con su ancla real). */
const HITOS = (() => {
  const ids = ['jerusalen', 'nicea', 'calcedonia'];
  const elegidos = ids.map(id => CONCILIOS_LIST.find(c => c.id === id)).filter(Boolean);
  for (const c of CONCILIOS_LIST) {
    if (elegidos.length >= 3) break;
    if (!elegidos.includes(c)) elegidos.push(c);
  }
  return elegidos.slice(0, 3);
})();

/** Línea de tiempo: todos los concilios por año, con los del escaparate marcados. */
const LINEA = [...CONCILIOS_LIST].sort((a, b) => (a.anio || 0) - (b.anio || 0));

/**
 * Puertas de la biblioteca: mismo orden que las tarjetas editables del panel.
 * La exégesis no lleva imagen: se presenta con Juan 1:1 en los dos testigos.
 */
const PUERTAS = [
  { href: '/biblia', image: '/img/biblia/portada.webp' },
  { href: '/biblia/ntv', image: '/img/biblia/portada-ntv.webp' },
  { href: '/exegesis', image: null }
];

/** Recorta un resumen largo sin partir la última palabra. */
function corto(texto, max = 150) {
  const t = String(texto || '').trim();
  if (t.length <= max) return t;
  const recorte = t.slice(0, max);
  return `${recorte.slice(0, recorte.lastIndexOf(' '))}…`;
}

/** «La fe se estudia, no se improvisa» → la segunda mitad va en cursiva. */
function Titulo({ texto }) {
  const corte = texto.indexOf(', ');
  if (corte < 0) return texto;
  return (
    <>
      {texto.slice(0, corte + 1)} <em>{texto.slice(corte + 2)}</em>
    </>
  );
}

function Flecha() {
  return (
    <span className="arrow" aria-hidden="true">
      →
    </span>
  );
}

/** Resalta en cursiva los nombres latinos dentro de una descripción plana. */
function renderApoloDesc(desc) {
  return String(desc)
    .split(/(Codex Sinaiticus|ex cathedra)/)
    .map((part, i) => (part === 'Codex Sinaiticus' || part === 'ex cathedra' ? <em key={i}>{part}</em> : part));
}

/**
 * Dónde cuelga la cruz (coordenadas −1…1 del héroe). En escritorio, sobre la
 * columna de la derecha; en móvil, a la derecha del titular, por detrás.
 */
function useCrossAnchor(heroRef, stageRef) {
  const [anchor, setAnchor] = useState({ x: 0.45, restY: 0, z: 16 });
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || typeof ResizeObserver === 'undefined') return undefined;
    const measure = () => {
      const h = hero.getBoundingClientRect();
      const s = stageRef.current?.getBoundingClientRect();
      const mobile = window.innerWidth <= 900 || !s || s.width === 0;
      const next = mobile
        ? // El héroe móvil es más alto (texto incluido): la cámara se aleja para
          // que la cruz no crezca con él.
          { x: 0.42, restY: 0.4, z: 24 }
        : { x: Math.round((((s.left + s.width / 2 - h.left) / h.width) * 2 - 1) * 100) / 100, restY: 0, z: 16 };
      setAnchor(a => (a.x === next.x && a.restY === next.restY && a.z === next.z ? a : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(hero);
    return () => ro.disconnect();
  }, [heroRef, stageRef]);
  return anchor;
}

export default function Home() {
  const site = useSite();
  const { home } = site;
  const navigate = useNavigate();
  const hayVideos = VIDEOS.length > 0;
  const [slide, setSlide] = useState(0);
  const [showCross, setShowCross] = useState(false);
  const heroRef = useRef(null);
  const stageRef = useRef(null);
  const cross = useCrossAnchor(heroRef, stageRef);
  const actual = SLIDES[slide] || SLIDES[0];

  useSeo({ title: site.seo.title, description: site.seo.description });
  const jsonLd = useMemo(() => pageGraphSchema({ site, autor }), [site]);

  useEffect(() => {
    const isDesktop = window.matchMedia('(min-width: 768px)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isDesktop || reduced) return undefined;

    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(() => setShowCross(true));
      return () => window.cancelIdleCallback(id);
    }
    const timer = window.setTimeout(() => setShowCross(true), 150);
    return () => window.clearTimeout(timer);
  }, []);

  /** El buscador del héroe lleva a la búsqueda global con la consulta. */
  const onBuscar = event => {
    event.preventDefault();
    const q = event.currentTarget.elements.q.value.trim();
    if (q) navigate(`/buscar?q=${encodeURIComponent(q)}`);
  };

  return (
    <main id="main" className="home">
      <JsonLd data={jsonLd} />
      {/* Hero: texto y buscador a la izquierda, la cruz ortodoxa colgando a la derecha */}
      <section className="hero" aria-labelledby="hero-title" ref={heroRef}>
        <div
          className="hero__bg"
          aria-hidden="true"
          style={{ backgroundImage: `url(${assetUrl('/img/banners/herobanner4-nicodemo.webp')})` }}
        />
        {/* La cruz ocupa todo el héroe, entre la imagen y el velo: pasa por detrás
            del texto y allí se oscurece como la imagen. */}
        <div className="hero__cross" aria-hidden="true">
          {showCross && (
            <Suspense fallback={null}>
              <CrossLanyard anchorX={cross.x} restY={cross.restY} position={[0, 0, cross.z]} />
            </Suspense>
          )}
        </div>
        <div className="hero__scrim" aria-hidden="true" />
        <div className="container hero__grid">
          <div className="hero__copy">
            <p className="eyebrow home-kicker">{home.hero.eyebrow}</p>
            <h1 id="hero-title">
              <Titulo texto={home.hero.title} />
            </h1>
            <p className="lead">{home.hero.lead}</p>

            <form className="hero__search" role="search" aria-label="Buscar en el sitio" onSubmit={onBuscar}>
              <label className="hero__search-label" htmlFor="home-buscar">
                ¿Qué quieres estudiar hoy?
              </label>
              <div className="hero__search-field">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>
                <input
                  id="home-buscar"
                  name="q"
                  type="search"
                  placeholder="perdón, Nicea, justificación, Romanos 8…"
                  autoComplete="off"
                />
                <button className="hero__search-btn" type="submit">
                  Buscar
                </button>
              </div>
              <p className="hero__chips">
                <span>Prueba:</span>
                {SUGERENCIAS.map(s => (
                  <Link className="hero__chip" key={s} to={`/buscar?q=${encodeURIComponent(s)}`}>
                    {s}
                  </Link>
                ))}
              </p>
            </form>

            <div className="hero__actions">
              {/* Una sola acción primaria. Los secundarios son enlaces discretos. */}
              <Link className="btn btn--primary" to={home.hero.ctaPrimary.href}>
                {home.hero.ctaPrimary.label} <Flecha />
              </Link>
              <Link className="hero__alt" to="/teologia/">
                Teología Sistemática
              </Link>
              {hayVideos ? (
                <Link className="hero__alt" to={home.hero.ctaSecondary.href}>
                  {home.hero.ctaSecondary.label}
                </Link>
              ) : (
                <Link className="hero__alt" to="/biblia/ntv">
                  Leer la Biblia NTV
                </Link>
              )}
            </div>
          </div>

          <div className="hero__stage" ref={stageRef}>
            <p className="hero__hint" aria-hidden="true">
              Arrastra la cruz
            </p>
          </div>
        </div>
      </section>

      {/* Párrafo de origen en primera persona, antes de las cifras */}
      {home.origen && (
        <section className="section section--alt home-origen" aria-labelledby="origen-title">
          <div className="container">
            <div className="home-origen__inner">
              <div className="home-origen__head">
                <p className="eyebrow home-kicker">{home.origen.eyebrow}</p>
                <h2 id="origen-title">{home.origen.titulo}</h2>
                <p className="home-origen__byline">
                  <strong>{autor.nombre}</strong>
                  <span aria-hidden="true">·</span>
                  <span>{autor.rol}</span>
                </p>

                <dl className="home-origen__pillars">
                  <div>
                    <dt>Fuentes primarias</dt>
                    <dd>Texto hebreo y griego, Codex Sinaiticus y escritos patrísticos cotejados.</dd>
                  </div>
                  <div>
                    <dt>Acceso abierto</dt>
                    <dd>Traducción y compilación al español sin barreras ni muros de pago.</dd>
                  </div>
                  <div>
                    <dt>1 Pedro 3:15</dt>
                    <dd>Herramientas prácticas para examinar cada doctrina y dar razón de la fe.</dd>
                  </div>
                </dl>
              </div>

              <div className="home-origen__body">
                {(home.origen.parrafos || []).map((p, i) => (
                  <p key={i} className={i === 0 ? 'home-origen__lead' : undefined}>
                    {p}
                  </p>
                ))}
                <div className="home-origen__actions">
                  <Link className="btn btn--ghost home-origen__cta" to="/autor/">
                    <span>Sobre el autor y el método</span>
                    <Flecha />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* El estudio en números, pegado al héroe */}
      <section className="stats" aria-labelledby="cifras-title">
        <div className="container">
          <h2 id="cifras-title" className="sr-only">
            El estudio en números
          </h2>
          <dl className="stats__grid">
            {CIFRAS.map(c => (
              <div className="stats__item" key={c.label}>
                <dt className="stats__label">{c.label}</dt>
                <dd className="stats__value">{c.valor}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Lectura destacada de la semana */}
      {DESTACADO && (
        <section className="section section--alt home-destacado" aria-labelledby="destacado-title">
          <div className="container home-destacado__inner">
            <div className="home-destacado__copy">
              <p className="eyebrow home-kicker">Lectura destacada de la semana</p>
              <h2 id="destacado-title">{DESTACADO.h1Busqueda || DESTACADO.title}</h2>
              <p className="lead">{DESTACADO.description}</p>
              <div className="home-destacado__meta">
                <span>{DESTACADO.categoryLabel}</span>
                {DESTACADO.passage && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{DESTACADO.passage}</span>
                  </>
                )}
                {DESTACADO.minutes && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{DESTACADO.minutes} min</span>
                  </>
                )}
              </div>
            </div>
            <Link className="btn btn--ghost home-destacado__cta" to={`/estudio/${DESTACADO.slug}/`}>
              Leer la ficha destacada <Flecha />
            </Link>
          </div>
        </section>
      )}

      {/* Textos que aparecen al bajar */}
      {site.apariencia?.showManifesto !== false && (
        <section className="section manifesto">
          <div className="container manifesto__inner">
            {home.manifesto.map((line, i) => (
              <ScrollReveal
                key={i}
                containerClassName="manifesto__line"
                baseOpacity={0.4}
                baseRotation={i % 2 === 0 ? 4 : -3}
                blurStrength={8}
              >
                {line}
              </ScrollReveal>
            ))}
          </div>
        </section>
      )}

      {/* La biblioteca: Biblia Patrística, NTV y exégesis comparada */}
      {site.apariencia?.showBridges !== false && (
        <section className="section puertas" aria-labelledby="biblia-title">
          <div className="container">
            <div className="home-head home-head--split">
              <div>
                <p className="eyebrow home-kicker">{home.bridges.eyebrow}</p>
                <h2 id="biblia-title">{home.bridges.title}</h2>
              </div>
              <p className="lead">
                El mismo texto desde tres lugares: los Padres que lo leyeron primero, la traducción de hoy
                y el manuscrito completo más antiguo.
              </p>
            </div>

            <div className="puertas__grid">
              {home.bridges.cards.map((card, i) => {
                const puerta = PUERTAS[i] || PUERTAS[0];
                return (
                  <Link className="card puerta" key={i} to={puerta.href}>
                    {puerta.image ? (
                      <div className="puerta__img">
                        <img src={assetUrl(puerta.image)} alt={`Portada de ${card.title}`.slice(0, 125)} loading="lazy" />
                      </div>
                    ) : (
                      <div className="puerta__img puerta__img--texto" aria-hidden="true">
                        <span className="puerta__testigo">Juan 1:1 · Codex Sinaiticus</span>
                        <span className="puerta__griego" lang="grc">
                          ΕΝ ΑΡΧΗ ΗΝ Ο ΛΟΓΟϹ ΚΑΙ Ο ΛΟΓΟϹ ΗΝ ΠΡΟϹ ΤΟΝ ΘΝ
                        </span>
                        <span className="puerta__regla" />
                        <span className="puerta__ntv">En el principio la Palabra ya existía. La Palabra estaba con Dios…</span>
                        <span className="puerta__testigo">NTV</span>
                      </div>
                    )}
                    <div className="puerta__body">
                      <div className="card__meta">
                        <span>{card.meta1}</span>
                        <span aria-hidden="true">·</span>
                        <span>{card.meta2}</span>
                      </div>
                      <h3 className="card__title">{card.title}</h3>
                      <p className="card__desc">{card.desc}</p>
                      <p className="puerta__cta">
                        {card.cta} <Flecha />
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Teología Sistemática del Preterismo Parcial (3 tomos, 38 capítulos) */}
      <section className="section teo-home" aria-labelledby="teologia-home-title">
        <div className="container">
          <div className="home-head home-head--split">
            <div>
              <h2 id="teologia-home-title">Teología Sistemática del Preterismo Parcial</h2>
              <p className="lead">
                {TEOLOGIA_TOTALS.volumes} tomos, {TEOLOGIA_TOTALS.chapters} capítulos y{' '}
                {TEOLOGIA_TOTALS.words.toLocaleString('es-ES')} palabras de exégesis pactual desde la
                estructura bíblica de los Dos Siglos.
              </p>
            </div>
            <Link className="btn btn--ghost teo-home__all" to="/teologia/">
              Abrir Teología Sistemática <Flecha />
            </Link>
          </div>

          <div className="teo-home__grid">
            {TEOLOGIA_TOMOS.map(tomo => (
              <Link key={tomo.id} className="teo-vol" to={`/teologia/?tomo=${tomo.id}`}>
                <div className="teo-vol__media">
                  <img
                    src={assetUrl(tomo.cover)}
                    alt={`Portada de ${tomo.shortLabel}: ${tomo.title}`.slice(0, 125)}
                    loading="lazy"
                  />
                </div>
                <div className="teo-vol__body">
                  <span className="teo-vol__meta">
                    Tomo {tomo.num} · {tomo.chapterCount} capítulos
                  </span>
                  <h3 className="teo-vol__title">{tomo.title}</h3>
                  <p className="teo-vol__desc">{tomo.subtitle}</p>
                  <span className="teo-vol__cta">
                    Leer tomo {tomo.num} <Flecha />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Categorías: el mapa del estudio, como índice */}
      <section className="section section--alt mapa" aria-labelledby="categorias-title">
        <div className="container mapa__inner">
          <div className="home-head mapa__head">
            <p className="eyebrow home-kicker">Mapa del estudio</p>
            <h2 id="categorias-title">
              {CARDINAL_CAP[CATEGORIAS.length] || CATEGORIAS.length}{' '}
              {CATEGORIAS.length === 1 ? 'camino' : 'caminos'} para entrar
            </h2>
            <p className="lead">
              Cada categoría agrupa fichas con el mismo método: pasaje clave, contexto, exégesis y
              aplicación.
            </p>
            <Link className="home-link" to="/temas">
              Ver todos los temas <Flecha />
            </Link>
          </div>

          <ol className="mapa__list">
            {CATEGORIAS.map((cat, i) => (
              <li key={cat.id}>
                <Link className="cat-card" to={cat.to}>
                  <span className="cat-card__num" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="cat-card__text">
                    <span className="cat-card__title">{cat.label}</span>
                    <span className="cat-card__desc">{cat.short}</span>
                  </span>
                  <span className="cat-card__count">
                    {cat.displayCount} <span className="sr-only">{cat.unitLabel}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Hero-banner (LiquidSwap) */}
      {site.apariencia?.showBanner !== false && (
        <section className="banner" aria-label="Banner de estudios">
          <LiquidSwap
            images={SLIDES.map(s => s.image)}
            transitionDuration={2.2}
            autoCycle={SLIDES.length > 1}
            autoCycleDelay={5000}
            startAtCursor
            onChange={setSlide}
          />
          <div className="banner__overlay">
            <div className="container banner__row">
              <span className="banner__kicker">{home.banner.kicker}</span>
              {/* El pie y el enlace siguen a la imagen que está en pantalla. */}
              {actual?.caption && (
                <span className="banner__caption" aria-live="polite">
                  {/* La `key` reinicia el fundido en cada diapositiva; la región
                      viva se queda montada para que el lector la anuncie. */}
                  <span key={slide} className="banner__caption-text">
                    {actual.caption}
                  </span>
                </span>
              )}
              {SLIDES.length > 1 && (
                <span className="banner__dots" aria-hidden="true">
                  {SLIDES.map((s, i) => (
                    <span key={s.image} className={i === slide ? 'is-on' : undefined} />
                  ))}
                </span>
              )}
              {/* Enlace discreto: la acción primaria sigue siendo una sola (el estudio). */}
              {actual?.href ? (
                <Link className="banner__link" to={actual.href} aria-label={`Abrir: ${actual.caption || 'el estudio'}`}>
                  Abrir <Flecha />
                </Link>
              ) : (
                <Link className="banner__link" to={home.banner.cta.href}>
                  {home.banner.cta.label} <Flecha />
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Personajes con la ficha completa */}
      <section className="section" aria-labelledby="personajes-title">
        <div className="container">
          <div className="home-head home-head--split">
            <div>
              <p className="eyebrow home-kicker">Vidas</p>
              <h2 id="personajes-title">Personajes con historia</h2>
            </div>
            <Link className="home-link" to="/estudio?cat=03-personajes">
              Los {PERSONAJES.length} personajes <Flecha />
            </Link>
          </div>

          <div className="chars__grid">
            {DESTACADOS.map(p => (
              <StudyCard
                key={p.slug}
                className="char-card"
                headingLevel={3}
                entry={{ kind: 'personaje', data: p, href: `/estudio/personajes/${p.slug}` }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Concilios y herejías */}
      <section className="section--alt concilios-home" aria-labelledby="concilios-home-title">
        <div className="concilios-home__img">
          <img
            src={assetUrl('/img/banners/herobanner2-patristica.webp')}
            alt="Mosaico de los Padres de la Iglesia sosteniendo el Credo de Nicea"
            loading="lazy"
          />
        </div>
        <div className="container concilios-home__inner">
          <div className="home-head home-head--split">
            <div>
              <p className="eyebrow home-kicker">Historia de la fe</p>
              <h2 id="concilios-home-title">La fe, definida en el tiempo</h2>
            </div>
            <p className="lead">
              {CONCILIOS.length} concilios y herejías: el año, qué se decidió y contra qué error.
            </p>
          </div>

          <div className="linea">
            <ol className="linea__list" aria-label="Concilios ecuménicos por año">
              {LINEA.map(c => (
                <li key={c.id} className={HITOS.includes(c) ? 'is-hito' : undefined}>
                  <Link to={`/concilios#${c.id}`}>
                    <span className="linea__anio">{c.anio}</span>
                    <span className="linea__nombre">{c.nombre.replace(/^Concilio de /, '')}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>

          <div className="grid grid--3">
            {HITOS.map(c => (
              <Link className="card hito" key={c.id} to={`/concilios#${c.id}`}>
                <p className="hito__anio">{c.anio_label}</p>
                <h3 className="card__title">{c.nombre}</h3>
                <p className="card__desc">{corto(c.resumen)}</p>
                <p className="puerta__cta">
                  Ver el concilio <Flecha />
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Apologética: exámenes y preguntas con la Biblia frente a distintas corrientes */}
      {site.apariencia?.showApologetica !== false && (
        <section id="preguntas-con-la-biblia" className="section apologetica-home" aria-labelledby="apologetica-home-title">
          <div className="container">
            <div className="apolo-head">
              <div className="apolo-head__copy">
                <p className="eyebrow apolo-eyebrow">Apologética bíblica</p>
                <h2 id="apologetica-home-title">Preguntas con la Biblia</h2>
                <p className="lead">
                  Cuestionarios directos y contraste textual para examinar cada doctrina a la luz de la
                  Escritura y del testimonio histórico.
                </p>
              </div>
              <Link className="apolo-head__btn" to="/estudio">
                Ver todos los estudios <Flecha />
              </Link>
            </div>

            <div className="apolo-grid">
              {APOLOGETICA_EXAMS.map(item =>
                item.href ? (
                  <article className="apolo-card apolo-card--active" key={item.id}>
                    <div className="apolo-card__top">
                      <span className="apolo-card__status">
                        <span className="apolo-card__dot" aria-hidden="true" />
                        {item.badge}
                      </span>
                      <span className="apolo-card__tag">{item.tag}</span>
                    </div>
                    <h3 className="apolo-card__title">{item.nombre}</h3>
                    <p className="apolo-card__desc">{renderApoloDesc(item.desc)}</p>
                    <div className="apolo-card__foot">
                      <span>{item.footLeft}</span>
                      <strong>{item.footRight}</strong>
                    </div>
                    <Link className="apolo-card__cta" to={item.href}>
                      {item.cta} <Flecha />
                    </Link>
                  </article>
                ) : (
                  <article className="apolo-card apolo-card--soon" key={item.id}>
                    <div className="apolo-card__top">
                      <span className="apolo-card__status">
                        <span aria-hidden="true">† </span>
                        {item.badge}
                      </span>
                      <span className="apolo-card__tag">{item.tag}</span>
                    </div>
                    <h3 className="apolo-card__title">{item.nombre}</h3>
                    <p className="apolo-card__desc">{renderApoloDesc(item.desc)}</p>
                    <div className="apolo-card__foot">
                      <span>{item.footLeft}</span>
                      <span>{item.footRight}</span>
                    </div>
                  </article>
                )
              )}

              <aside className="apolo-card apolo-card--quote" aria-label="Cita bíblica del método Crux">
                <div className="apolo-quote__top">
                  <span>{APOLOGETICA_QUOTE.label}</span>
                  <span className="apolo-quote__cross" aria-hidden="true">
                    †
                  </span>
                </div>
                <blockquote className="apolo-quote__text">{APOLOGETICA_QUOTE.texto}</blockquote>
                <p className="apolo-quote__ref">
                  <span aria-hidden="true">† </span>
                  {APOLOGETICA_QUOTE.cita}
                </p>
              </aside>
            </div>

            <div className="apolo-bar">
              <p className="apolo-bar__text">
                ¿Buscas un cotejo bíblico sobre otro movimiento?{' '}
                <strong>Publicamos nuevos cuestionarios periódicamente.</strong>
              </p>
              <Link className="apolo-bar__link" to="/estudio?cat=06-apologetica">
                Explorar estudios de apologética <Flecha />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Cierre: la puerta abierta */}
      <section className="closing" aria-labelledby="cierre-title">
        <div
          className="closing__bg"
          aria-hidden="true"
          style={{ backgroundImage: `url(${assetUrl('/img/banners/herobanner1.webp')})` }}
        />
        <div className="container closing__inner">
          <p className="eyebrow home-kicker">Empieza por donde quieras</p>
          <h2 id="cierre-title">Un tema, una ficha, diez minutos.</h2>
          <p className="lead">
            {STUDIES.length} fichas te esperan: elige una y sigue el hilo por donde te lleve.
          </p>
          <Link className="btn btn--primary" to={home.hero.ctaPrimary.href}>
            {home.hero.ctaPrimary.label} <Flecha />
          </Link>
          <p className="closing__links">
            <Link to="/buscar">
              <span>Buscar en todo el sitio</span>
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/temas">
              <span>Mapa de temas</span>
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
