import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import autor from '../../content/autor.json';
import JsonLd from '../components/JsonLd';
import LibraryBookshelf from '../components/LibraryBookshelf/LibraryBookshelf';
import StudyCard from '../components/StudyCard/StudyCard';
import { assetUrl } from '../lib/assets';
import { pageGraphSchema } from '../lib/schema';
import { useSite, useSeo } from '../lib/site';

const CrossLanyard = lazy(() => import('../components/CrossLanyard/CrossLanyard'));

import { STUDIES, STUDY_CATEGORIES } from '../data/estudios';
import { PERSONAJES } from '../data/personajes';
import { CONCILIOS, CONCILIOS_LIST } from '../data/concilios';
import { BIBLE_BOOKS, NT_BOOKS, OT_BOOKS } from '../data/exegesis';
import { TEOLOGIA_TOMOS, TEOLOGIA_TOTALS } from '../data/teologiaResumen';
import { APOLOGETICA_EXAMS, APOLOGETICA_QUOTE } from '../data/apologetica';

import './Home.css';

/** Cifras reales del proyecto integradas al final de la portada. */
const CIFRAS = [
  { valor: STUDIES.length, label: 'fichas de estudio' },
  { valor: BIBLE_BOOKS.length, label: `libros de la Biblia (${OT_BOOKS.length} AT + ${NT_BOOKS.length} NT)` },
  { valor: PERSONAJES.length, label: 'personajes con ficha' },
  { valor: CONCILIOS.length, label: 'concilios y herejías' },
  { valor: STUDY_CATEGORIES.length, label: 'categorías de estudio' }
];

/** Ficha marcada con `destacado: true` para integrarla en el mapa del estudio. */
const DESTACADO = STUDIES.find(s => s.destacado) || null;

/** Categorías del mapa ordenadas por volumen real; Libros bíblicos enlaza al índice de 66 libros. */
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

/** Personajes destacados priorizando los ya ilustrados. */
const DESTACADOS = (() => {
  const ilustrados = PERSONAJES.filter(p => (p.escenas?.length || 0) >= 7);
  return [...ilustrados, ...PERSONAJES.filter(p => !ilustrados.includes(p))].slice(0, 4);
})();

/** Concilios principales en portada. */
const HITOS = (() => {
  const ids = ['jerusalen', 'nicea', 'calcedonia'];
  const elegidos = ids.map(id => CONCILIOS_LIST.find(c => c.id === id)).filter(Boolean);
  for (const c of CONCILIOS_LIST) {
    if (elegidos.length >= 3) break;
    if (!elegidos.includes(c)) elegidos.push(c);
  }
  return elegidos.slice(0, 3);
})();

const LINEA = [...CONCILIOS_LIST].sort((a, b) => (a.anio || 0) - (b.anio || 0));

function corto(texto, max = 150) {
  const t = String(texto || '').trim();
  if (t.length <= max) return t;
  const recorte = t.slice(0, max);
  return `${recorte.slice(0, recorte.lastIndexOf(' '))}…`;
}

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

function renderApoloDesc(desc) {
  return String(desc)
    .split(/(Codex Sinaiticus|ex cathedra)/)
    .map((part, i) => (part === 'Codex Sinaiticus' || part === 'ex cathedra' ? <em key={i}>{part}</em> : part));
}

function useCrossAnchor(heroRef, stageRef, enabled = false) {
  const [anchor, setAnchor] = useState({ x: 0.45, restY: 0, z: 16 });
  useEffect(() => {
    if (!enabled) return undefined;
    const hero = heroRef.current;
    if (!hero || typeof ResizeObserver === 'undefined') return undefined;
    const measure = () => {
      const h = hero.getBoundingClientRect();
      const s = stageRef.current?.getBoundingClientRect();
      const mobile = window.innerWidth <= 900 || !s || s.width === 0;
      const next = mobile
        ? { x: 0.42, restY: 0.4, z: 24 }
        : { x: Math.round((((s.left + s.width / 2 - h.left) / h.width) * 2 - 1) * 100) / 100, restY: 0, z: 16 };
      setAnchor(a => (a.x === next.x && a.restY === next.restY && a.z === next.z ? a : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(hero);
    return () => ro.disconnect();
  }, [heroRef, stageRef, enabled]);
  return anchor;
}

export default function Home() {
  const site = useSite();
  const { home } = site;
  const navigate = useNavigate();
  const [showCross, setShowCross] = useState(false);
  const [activeCouncilId, setActiveCouncilId] = useState(() => LINEA[0]?.id || 'jerusalen');
  const activeCouncil = useMemo(
    () => LINEA.find(c => c.id === activeCouncilId) || LINEA[0] || null,
    [activeCouncilId]
  );
  const heroRef = useRef(null);
  const stageRef = useRef(null);
  const cross = useCrossAnchor(heroRef, stageRef, showCross);

  useSeo({ title: site.seo.title, description: site.seo.description });
  const jsonLd = useMemo(() => pageGraphSchema({ site, autor }), [site]);

  useEffect(() => {
    const isDesktop = window.matchMedia('(min-width: 768px)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isDesktop || reduced) return undefined;

    const activate = () => setShowCross(true);
    const events = ['pointermove', 'pointerdown', 'keydown', 'scroll'];
    for (const ev of events) {
      window.addEventListener(ev, activate, { once: true, passive: true });
    }
    return () => {
      for (const ev of events) window.removeEventListener(ev, activate);
    };
  }, []);

  const onBuscar = event => {
    event.preventDefault();
    const q = event.currentTarget.elements.q.value.trim();
    if (q) navigate(`/buscar?q=${encodeURIComponent(q)}`);
  };

  return (
    <main id="main" className="home">
      <JsonLd data={jsonLd} />

      {/* 1. Hero editorial + Cruz 3D interactiva */}
      <section className="hero" aria-labelledby="hero-title" ref={heroRef}>
        <img
          className="hero__bg"
          src={assetUrl('/img/banners/herobanner4-nicodemo.webp')}
          alt=""
          aria-hidden="true"
          width="1440"
          height="810"
          fetchPriority="high"
          decoding="sync"
        />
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
            <h1 id="hero-title">
              <Titulo texto={home.hero.title} />
            </h1>
            <p className="lead">{home.hero.lead}</p>

            <form className="hero__search" role="search" aria-label="Buscar en el sitio" onSubmit={onBuscar}>
              <label className="sr-only" htmlFor="home-buscar">
                Buscar estudios, concilios o versículos
              </label>
              <div className="hero__search-field">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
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
            </form>

            <div className="hero__actions">
              <Link className="btn btn--primary" to={home.hero.ctaPrimary.href}>
                {home.hero.ctaPrimary.label} <Flecha />
              </Link>
              <a className="hero__alt" href="#biblia-title">
                Explorar la biblioteca
              </a>
            </div>
            <p className="hero__eeat">
              Método histórico-gramatical · Cotejo directo con Biblia Hebrea, Codex Sinaiticus y Padres de la Iglesia ·{' '}
              <Link to="/autor/">Sobre el autor</Link>
            </p>
          </div>

          <div className="hero__stage" ref={stageRef}>
            <p className="hero__hint" aria-hidden="true">
              Arrastra la cruz
            </p>
          </div>
        </div>
      </section>

      {/* 2. La biblioteca: estantería interactiva 3D con los 7 tomos */}
      {site.apariencia?.showBridges !== false && (
        <section className="section puertas" aria-labelledby="biblia-title">
          <div className="container">
            <div className="home-head home-head--split">
              <div>
                <h2 id="biblia-title">{home.bridges.title}</h2>
              </div>
              <p className="lead">
                Siete obras de consulta directa: los Padres de la Iglesia, la Biblia NTV, el Antiguo
                Testamento hebreo, el Codex Sinaiticus, tratados clásicos y guías de estudio.
              </p>
            </div>

            <LibraryBookshelf />
          </div>
        </section>
      )}

      {/* 3. Teología Sistemática del Preterismo Parcial (4 tomos, 47 capítulos) */}
      <section className="section section--alt teo-home" aria-labelledby="teologia-home-title">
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
              Explorar los 4 tomos de Teología Sistemática <Flecha />
            </Link>
          </div>

          <div className="teo-home__grid">
            {TEOLOGIA_TOMOS.map(tomo => (
              <Link key={tomo.id} className="teo-vol" to={`/teologia/?tomo=${tomo.id}`}>
                <div className="teo-vol__media">
                  <img
                    src={assetUrl(tomo.cover)}
                    srcSet={`${assetUrl(tomo.cover.replace(/\.webp$/, '-sm.webp'))} 760w, ${assetUrl(tomo.cover)} 1100w`}
                    sizes="(max-width: 720px) 92vw, 560px"
                    alt={`Portada de ${tomo.shortLabel}: ${tomo.title}`.slice(0, 125)}
                    width="760"
                    height="428"
                    loading="lazy"
                    decoding="async"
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

      {/* 4. Mapa del estudio + Lectura destacada en una sola composición asimétrica */}
      <section className="section mapa" aria-labelledby="categorias-title">
        <div className="container mapa__inner">
          <div className="home-head mapa__head">
            <h2 id="categorias-title">
              {CARDINAL_CAP[CATEGORIAS.length] || CATEGORIAS.length}{' '}
              {CATEGORIAS.length === 1 ? 'camino' : 'caminos'} para entrar
            </h2>
            <p className="lead">
              Cada categoría agrupa fichas con el mismo método: pasaje clave, contexto histórico,
              exégesis y aplicación.
            </p>
            <Link className="home-link" to="/temas">
              Ver todos los temas <Flecha />
            </Link>

            {DESTACADO && (
              <aside className="home-featured-note" aria-label="Lectura recomendada">
                <span className="home-featured-note__label">Lectura destacada</span>
                <h3 className="home-featured-note__title">
                  {DESTACADO.h1Busqueda || DESTACADO.title}
                </h3>
                <p className="home-featured-note__desc">{DESTACADO.description}</p>
                <div className="home-featured-note__foot">
                  <span>
                    {DESTACADO.categoryLabel}
                    {DESTACADO.minutes ? ` · ${DESTACADO.minutes} min` : ''}
                  </span>
                  <Link className="home-link" to={`/estudio/${DESTACADO.slug}/`}>
                    Leer estudio: {DESTACADO.shortTitle || DESTACADO.title} <Flecha />
                  </Link>
                </div>
              </aside>
            )}
          </div>

          <ol className="mapa__list">
            {CATEGORIAS.map(cat => (
              <li key={cat.id}>
                <Link className="cat-card" to={cat.to}>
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

      {/* 5. Personajes con historia */}
      <section className="section section--alt" aria-labelledby="personajes-title">
        <div className="container">
          <div className="home-head home-head--split">
            <div>
              <h2 id="personajes-title">Personajes con historia</h2>
            </div>
            <Link className="home-link" to="/estudio/?cat=03-personajes">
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

      {/* 6. Concilios y herejías */}
      <section className="section concilios-home" aria-labelledby="concilios-home-title">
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
              <h2 id="concilios-home-title">La fe, definida en el tiempo</h2>
            </div>
            <p className="lead">
              {CONCILIOS.length} concilios y herejías: el año, qué se decidió y contra qué error.
            </p>
          </div>

          <div className="linea">
            <ol className="linea__list" aria-label="Concilios ecuménicos por año">
              {LINEA.map(c => {
                const isActive = activeCouncil?.id === c.id;
                const isHito = HITOS.includes(c);
                const cls = [isHito ? 'is-hito' : '', isActive ? 'is-active' : ''].filter(Boolean).join(' ') || undefined;
                return (
                  <li key={c.id} className={cls}>
                    <button
                      type="button"
                      className="linea__btn"
                      aria-pressed={isActive}
                      onClick={() => setActiveCouncilId(c.id)}
                    >
                      <span className="linea__anio">{c.anio}</span>
                      <span className="linea__nombre">{c.nombre.replace(/^Concilio de /, '')}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          {activeCouncil && (
            <article className="linea__panel" aria-live="polite" aria-label={activeCouncil.nombre}>
              <div className="linea__panel-main">
                {activeCouncil.imagen && (
                  <figure className="linea__panel-media">
                    <img
                      src={assetUrl(activeCouncil.imagen)}
                      alt={`Ilustración histórica del ${activeCouncil.nombre} (${activeCouncil.anio_label})`.slice(0, 125)}
                      loading="lazy"
                    />
                  </figure>
                )}
                <p className="linea__panel-kicker">
                  <span>{activeCouncil.anio_label}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {activeCouncil.ordinal
                      ? `Concilio ecuménico n.º ${activeCouncil.ordinal}`
                      : 'Asamblea apostólica'}
                  </span>
                </p>
                <h3 className="linea__panel-title">{activeCouncil.nombre}</h3>
                <p className="linea__panel-desc">{activeCouncil.resumen}</p>
                {activeCouncil.convocante && (
                  <p className="linea__panel-meta">
                    Convocante: <strong>{activeCouncil.convocante}</strong>
                  </p>
                )}
              </div>

              <div className="linea__panel-side">
                {Array.isArray(activeCouncil.decisiones) && activeCouncil.decisiones.length > 0 && (
                  <>
                    <p className="linea__panel-sub">Resoluciones clave</p>
                    <ul className="linea__panel-list">
                      {activeCouncil.decisiones.map(dec => (
                        <li key={dec}>{dec}</li>
                      ))}
                    </ul>
                  </>
                )}
                <div className="linea__panel-actions">
                  {activeCouncil.monografia ? (
                    <>
                      <Link className="btn btn--ghost linea__panel-cta" to={activeCouncil.monografia}>
                        Abrir monografía completa <Flecha />
                      </Link>
                      <Link className="home-link" to={`/concilios/#${activeCouncil.id}`}>
                        Ver en Concilios <Flecha />
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link className="btn btn--ghost linea__panel-cta" to={`/concilios/#${activeCouncil.id}`}>
                        Ver ficha del concilio <Flecha />
                      </Link>
                      <Link className="home-link" to="/concilios/">
                        Todos los concilios <Flecha />
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </article>
          )}

          <div className="grid grid--3">
            {HITOS.map(c => (
              <Link className="card hito" key={c.id} to={`/concilios/#${c.id}`}>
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

      {/* 7. Apologética: preguntas con la Biblia (intacta) */}
      {site.apariencia?.showApologetica !== false && (
        <section
          id="preguntas-con-la-biblia"
          className="section section--alt apologetica-home"
          aria-labelledby="apologetica-home-title"
        >
          <div className="container">
            <div className="apolo-head">
              <div className="apolo-head__copy">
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
                    {item.cover && (
                      <figure className="apolo-card__media">
                        <img
                          src={assetUrl(item.cover)}
                          alt={(item.coverAlt || `Ilustración editorial de ${item.nombre}`).slice(0, 125)}
                          loading="lazy"
                          decoding="async"
                        />
                      </figure>
                    )}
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
                ¿Buscas definir el fundamento ético del Nuevo Pacto?{' '}
                <strong>Lee el tratado extenso sobre La Ley de Cristo (6 capítulos) o su guía práctica cotidiana.</strong>
              </p>
              <Link className="apolo-bar__link" to="/tratados/ley-de-cristo/">
                Abrir Tratado: La Ley de Cristo <Flecha />
              </Link>
              <Link className="apolo-bar__link" to="/estudio/04-doctrinas--la-ley-de-cristo/">
                Versión fácil y cotidiana <Flecha />
              </Link>
              <Link className="apolo-bar__link" to="/estudio/?cat=06-apologetica">
                Explorar estudios de apologética <Flecha />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 8. Por qué existe Crux + cifras reales + cierre editorial */}
      {home.origen && (
        <section className="section home-origen" aria-labelledby="origen-title">
          <div className="container">
            <div className="home-origen__inner">
              <div className="home-origen__head">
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

            <dl className="stats__grid home-origen__stats" aria-label="Inventario del archivo">
              {CIFRAS.map(c => (
                <div className="stats__item" key={c.label}>
                  <dt className="stats__label">{c.label}</dt>
                  <dd className="stats__value">{c.valor}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      <section className="closing" aria-labelledby="cierre-title">
        <div
          className="closing__bg"
          aria-hidden="true"
          style={{ backgroundImage: `url(${assetUrl('/img/banners/herobanner1.webp')})` }}
        />
        <div className="container closing__inner">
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
            <span aria-hidden="true">·</span>
            <Link to="/contacto/">
              <span>Contacto</span>
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
