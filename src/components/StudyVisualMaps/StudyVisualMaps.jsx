import { Link } from 'react-router-dom';
import './StudyVisualMaps.css';

const TWO_AGES_PHASES = [
  {
    id: 1,
    kicker: '30–70 d. C. · Fin del Antiguo Pacto',
    title: 'Juicio pactual en aquella generación',
    summary:
      'Cruz, ascensión y señales tácticas de Mt 24:1-34 cumplidas en la caída de Jerusalén y su templo (Ap 6–18).',
    links: [
      { label: 'Señales de los tiempos', to: '/estudio/01-fundamentos--64-senales-de-los-tiempos/' },
      { label: 'Sellos, trompetas y copas', to: '/estudio/10-apocalipsis--05-sellos-trompetas-copas/' },
      { label: 'Babilonia la Grande', to: '/estudio/10-apocalipsis--08-babilonia-la-grande/' }
    ]
  },
  {
    id: 2,
    kicker: 'Era presente · «Ya, pero Todavía No»',
    title: 'Reino espiritual de Cristo e Iglesia',
    summary:
      'Satanás atado para no engañar a las naciones (Ap 20:1-6), estado intermedio con Cristo y vigilancia frente a toda apostasía.',
    links: [
      { label: 'El Milenio (Ap 20)', to: '/estudio/10-apocalipsis--09-el-milenio/' },
      { label: 'El estado intermedio', to: '/estudio/01-fundamentos--63-el-estado-intermedio/' },
      { label: 'Guía de Turrettini', to: '/estudio/06-apologetica--resumen-disputacion-septima-turrettini/' }
    ]
  },
  {
    id: 3,
    kicker: 'Bisagra Mt 24:36 · Consumación final',
    title: 'Parousia corporal y Tierra Nueva',
    summary:
      'Único regreso físico impredecible, resurrección universal, Gran Trono Blanco y renovación cósmica (Ap 21–22).',
    links: [
      { label: 'Segunda Venida de Cristo', to: '/estudio/01-fundamentos--58-segunda-venida-de-cristo/' },
      { label: 'Resurrección general', to: '/estudio/01-fundamentos--59-resurreccion-de-los-muertos/' },
      { label: 'Nuevos Cielos y Tierra', to: '/estudio/01-fundamentos--62-nuevos-cielos-y-nueva-tierra/' }
    ]
  }
];

export function resolveTwoAgesPhase(study) {
  if (!study) return null;
  const slug = study.slug || '';
  if (
    slug.includes('64-senales-de-los-tiempos') ||
    slug.includes('10-apocalipsis--01') ||
    slug.includes('10-apocalipsis--05') ||
    slug.includes('10-apocalipsis--06') ||
    slug.includes('10-apocalipsis--07') ||
    slug.includes('10-apocalipsis--08')
  ) {
    return 1;
  }
  if (
    slug.includes('63-el-estado-intermedio') ||
    slug.includes('10-apocalipsis--03') ||
    slug.includes('10-apocalipsis--04') ||
    slug.includes('10-apocalipsis--09') ||
    slug.includes('resumen-disputacion-septima-turrettini')
  ) {
    return 2;
  }
  if (
    slug.includes('58-segunda-venida') ||
    slug.includes('59-resurreccion') ||
    slug.includes('60-el-cielo') ||
    slug.includes('61-el-infierno') ||
    slug.includes('62-nuevos-cielos') ||
    slug.includes('10-apocalipsis--10') ||
    slug.includes('10-apocalipsis--11')
  ) {
    return 3;
  }
  return null;
}

/**
 * Mapa visual horizontal (vertical en móvil) de la estructura bíblica de Los Dos Siglos.
 */
export function TwoAgesMap({ activePhase = null, compact = false }) {
  return (
    <section
      className={`vis-map vis-ages${compact ? ' vis-ages--compact' : ''}`}
      aria-label="Arquitectura bíblica de Los Dos Siglos"
    >
      <div className="vis-map__head">
        <div>
          <p className="vis-map__eyebrow">Mapa teológico · Los Dos Siglos</p>
          <h2 className="vis-map__title">Del juicio del año 70 d. C. a la consumación eterna</h2>
        </div>
        <Link className="vis-map__all" to="/teologia/">
          Ver los 3 tomos sistemáticos →
        </Link>
      </div>

      <ol className="vis-ages__grid">
        {TWO_AGES_PHASES.map((phase, idx) => {
          const isCurrent = activePhase === phase.id;
          return (
            <li
              key={phase.id}
              className={`vis-ages__step${isCurrent ? ' is-current' : ''}`}
            >
              <div className="vis-ages__top">
                <span className="vis-ages__num" aria-hidden="true">
                  0{idx + 1}
                </span>
                <span className="vis-ages__kicker">{phase.kicker}</span>
                {isCurrent && <span className="vis-ages__badge">En esta ficha</span>}
              </div>
              <h3 className="vis-ages__step-title">{phase.title}</h3>
              {!compact && <p className="vis-ages__summary">{phase.summary}</p>}
              <ul className="vis-ages__links">
                {phase.links.map(link => (
                  <li key={link.to}>
                    <Link to={link.to}>{link.label} →</Link>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/**
 * Árbol lógico convergente de la Disputación Séptima de Francisco Turrettini (§ I–§ L).
 */
export function TurrettiniSyllogismTree() {
  const pillars = [
    {
      num: '01',
      title: 'Nota de Lugar (§ VI–§ IX)',
      text: 'El «templo de Dios» (2 Ts 2:4) designa la Iglesia visible cristiana —nunca un tercer templo judaico (Mt 24:2)— donde la Babilonia apostática de siete colinas fijó su sede.'
    },
    {
      num: '02',
      title: 'Nota de Tiempo (§ X–§ XV)',
      text: (
        <>
          El «misterio de iniquidad» ya obraba en el siglo I, refrenado por el antiguo Imperio Romano (<em>κατέχων</em>). Caído Occidente (475), no cabe esperar 3,5 años literales futuros.
        </>
      )
    },
    {
      num: '03',
      title: 'Nota de Persona (§ XVI–§ XLI)',
      text: (
        <>
          El título «Anticristo» une <em>Vicarius</em> y <em>Aemulus</em> (<em>ἀντί</em>, § III): usurpación bajo máscara cristiana, idolatría, 666 (<em>ΛΑΤΕΙΝΟΣ</em> / <em>רומיית</em>), prodigios y coacción.
        </>
      )
    }
  ];

  return (
    <section
      className="vis-map vis-tree"
      aria-label="Árbol lógico de la Disputación Séptima de Turrettini"
    >
      <div className="vis-map__head">
        <div>
          <p className="vis-map__eyebrow">Estructura escolástica · Ginebra, 1661 / 1687</p>
          <h2 className="vis-map__title">Árbol lógico de la demostración (§ I – § L)</h2>
        </div>
        <Link className="vis-map__all" to="/biblioteca/turrettini/disputatio-septima/">
          Abrir obra completa traducida →
        </Link>
      </div>

      <div className="vis-tree__pillars">
        {pillars.map(p => (
          <article className="vis-tree__node" key={p.num}>
            <span className="vis-tree__num">{p.num}</span>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
          </article>
        ))}
      </div>

      <div className="vis-tree__gate" role="note">
        <span className="vis-tree__gate-label">Refutación de 5 objeciones (§ XLII–§ L)</span>
        <p>
          Desarma el futurismo contrarreformista de los 3,5 años literales, el mito de Enoc y Elías, la
          reconstrucción del templo en Jerusalén y el preterismo conciliador de Hugo Grocio.
        </p>
      </div>

      <div className="vis-tree__conclusion">
        <strong>Silogismo conclusivo (§ L):</strong> Donde se usurpa el oficio único de Cristo y su
        evangelio es suplantado por idolatría, la secesión fue deber de obediencia y todo sincretismo
        doctrinal es imposible.
      </div>
    </section>
  );
}

/**
 * Mapa de ruta visual para cualquier categoría agrupada en `/estudio/?cat=...`
 * (Apocalipsis en 4 actos y categorías normales como Fundamentos, Apologética o Parábolas).
 */
export function CategoryRouteMap({ groups, categoryLabel, activeTema, onJump }) {
  if (!groups || groups.length < 2) return null;

  return (
    <section
      className="vis-map vis-route"
      aria-label={`Ruta de estudio recomendada en ${categoryLabel}`}
    >
      <div className="vis-map__head">
        <div>
          <p className="vis-map__eyebrow">Mapa de organización · {categoryLabel}</p>
          <h2 className="vis-map__title">Ruta temática ({groups.length} bloques)</h2>
        </div>
      </div>

      <ol className="vis-route__grid">
        {groups.map((g, i) => {
          const isCurrent = activeTema === g.id;
          return (
            <li key={g.id} className={`vis-route__item${isCurrent ? ' is-current' : ''}`}>
              <a
                href={`#${g.id}`}
                onClick={onJump ? onJump(g.id) : undefined}
              >
                <span className="vis-route__top">
                  <span className="vis-route__num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="vis-route__count">
                    {g.items.length} {g.items.length === 1 ? 'ficha' : 'fichas'}
                  </span>
                </span>
                <strong className="vis-route__label">{g.label}</strong>
                {g.lema && <span className="vis-route__lema">{g.lema}</span>}
              </a>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
