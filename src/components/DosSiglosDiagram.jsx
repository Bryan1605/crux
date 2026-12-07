import { useEffect, useId, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { motion } from 'motion/react';

const NODES = [
  {
    id: 'antiguo',
    short: 'Antiguo Pacto',
    span: 'Sombra · Ley y Templo',
    x: 110,
    y: 128,
    accent: '#d4b47c',
    scriptures: 'Éx 19:6 · Dt 28–32 · Dn 9:24–27 · He 8:13',
    title: 'El Siglo Presente Mosaico («cercano a desaparecer»)',
    summary:
      'Economía pactual nacional centrada en el Templo terrenal, sacrificios levíticos y sanciones deuteronómicas. Anunció proféticamente al Mesías pero quedó caduca en la Cruz.',
    tomoId: 'tomo-1',
    docSlug: '01-Prolegomenos-Hermeneutica-de-los-Dos-Siglos',
    docLabel: 'Leer Bloque I · Dos Siglos'
  },
  {
    id: 'transicion',
    short: 'Transición 30–70 d. C.',
    span: 'Cruz → Caída de Jerusalén',
    x: 340,
    y: 86,
    accent: '#c97b74',
    scriptures: 'Mt 24:1–34 · Lc 21:20–24 · Hch 2:16–21 · Ap 1–19',
    title: 'La Generación Apostólica y el Juicio del 70 d. C.',
    summary:
      'Cuarenta años de solapamiento pactual entre la Ascensión (30 d. C.) y la demolición romana del Templo (70 d. C.). Aquí se cumplen las trompetas, Babilonia (Ap 17–18) y «esta generación» (Mt 24:34).',
    tomoId: 'tomo-3',
    docSlug: '03-La-Abominacion-Desoladora-y-la-Gran-Tribulacion',
    docLabel: 'Leer Cap. 3 · Lc 21:20 y 70 d. C.'
  },
  {
    id: 'milenio',
    short: 'Milenio Presente',
    span: 'Reino Amilenial · Ap 20:1–6',
    x: 590,
    y: 128,
    accent: '#d4b47c',
    scriptures: 'Mt 12:29 · Jn 5:24–25 · 1 Co 15:25 · Ap 20:1–6',
    title: 'El Reinado Espiritual de Cristo y sus Santos',
    summary:
      'Satanás atado respecto de impedir el Evangelio entre las naciones; los mártires y fieles participan ya de la «primera resurrección» espiritual mientras el trigo y la cizaña crecen juntos hasta la siega.',
    tomoId: 'tomo-2',
    docSlug: 'Cap-20-El-Milenio-Gog-y-el-Juicio-Final',
    docLabel: 'Leer Apocalipsis 20 · Milenio'
  },
  {
    id: 'consumacion',
    short: 'Bisagra y Consumación',
    span: 'Mt 24:36 → Ap 21–22',
    x: 840,
    y: 86,
    accent: '#8fb3a2',
    scriptures: 'Mt 24:36–25:46 · 1 Co 15:26, 51–54 · Ap 20:11–22:5',
    title: 'Parusía Corporal, Resurrección Física y Tierra Nueva',
    summary:
      'Sin señales previas («Perì dè», Mt 24:36), Cristo regresará visible y corporalmente para resucitar a todos los muertos, abolir la Muerte física e inaugurar Cielos Nuevos y Tierra Nueva.',
    tomoId: 'tomo-3',
    docSlug: '05-La-Bisagra-de-Mateo-24-36-y-Vigilancia',
    docLabel: 'Leer Cap. 5 · Bisagra Mt 24:36'
  }
];

export default function DosSiglosDiagram({ onOpenChapter }) {
  const [activeId, setActiveId] = useState('transicion');
  const svgRef = useRef(null);
  const headingId = useId();
  const active = NODES.find(n => n.id === activeId) || NODES[0];

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return undefined;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;

    const ctx = gsap.context(() => {
      const paths = svg.querySelectorAll('.ds-path');
      paths.forEach(p => {
        const len = p.getTotalLength ? p.getTotalLength() : 600;
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      });

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.to(paths, {
        strokeDashoffset: 0,
        duration: 1.05,
        stagger: 0.14
      }).from(
        svg.querySelectorAll('.ds-node-dot'),
        {
          scale: 0.4,
          opacity: 0,
          transformOrigin: 'center center',
          duration: 0.45,
          stagger: 0.08
        },
        '-=0.55'
      );
    }, svgRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="teo-diagram" aria-labelledby={headingId}>
      <div className="container">
        <div className="teo-diagram__frame" style={{ '--ds-accent': active.accent }}>
          <div className="teo-diagram__head">
            <div>
              <h2 id={headingId} className="teo-diagram__title">
                Arquitectura de los Dos Siglos
              </h2>
              <p className="teo-diagram__lead">
                Esquema interactivo del hilo conductor que une los cuatro tomos: selecciona un hito pactual para ver su fundamento bíblico y abrir el capítulo clave.
              </p>
            </div>
            <span className="teo-diagram__badge">Eje hermenéutico · 30–70 d. C. → Consumación</span>
          </div>

          <div
            className="teo-diagram__canvas"
            tabIndex={0}
            role="region"
            aria-label="Diagrama horizontal de la arquitectura de los Dos Siglos"
          >
            <svg
              ref={svgRef}
              className="teo-diagram__svg"
              viewBox="0 0 960 220"
              role="img"
              aria-label="Diagrama cronológico-pactual desde el Antiguo Pacto hasta los Cielos Nuevos y Tierra Nueva"
            >
              {/* Línea base sutil de continuidad */}
              <line x1="64" y1="128" x2="896" y2="128" className="ds-baseline" />

              {/* Trayectoria pactual animada con GSAP */}
              <path
                d="M 110 128 C 195 128, 255 86, 340 86 C 435 86, 495 128, 590 128 C 685 128, 755 86, 840 86"
                fill="none"
                className="ds-path ds-path--main"
              />
              {/* Arco superior de transición 30–70 d. C. */}
              <path
                d="M 278 158 Q 340 34 402 158"
                fill="none"
                className="ds-path ds-path--arc"
              />
              {/* Bisagra vertical de Mt 24:36 */}
              <line x1="726" y1="36" x2="726" y2="178" className="ds-path ds-path--hinge" />

              <text x="340" y="182" textAnchor="middle" className="ds-label-sub">
                Solapamiento pactual (He 8:13)
              </text>
              <text x="726" y="24" textAnchor="middle" className="ds-label-hinge">
                Bisagra Mt 24:36 («Perì dè»)
              </text>

              {NODES.map((node, index) => {
                const isActive = node.id === active.id;
                return (
                  <g
                    key={node.id}
                    className={`ds-node${isActive ? ' is-active' : ''}`}
                    style={{ '--node-accent': node.accent }}
                    onClick={() => setActiveId(node.id)}
                  >
                    {isActive && (
                      <circle cx={node.x} cy={node.y} r="22" className="ds-node-halo" />
                    )}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isActive ? 11 : 8}
                      className="ds-node-dot"
                    />
                    <text
                      x={node.x}
                      y={node.y - 26}
                      textAnchor="middle"
                      className="ds-node-num"
                    >
                      0{index + 1}
                    </text>
                    <text
                      x={node.x}
                      y={node.y + 34}
                      textAnchor="middle"
                      className="ds-node-title"
                    >
                      {node.short}
                    </text>
                    <text
                      x={node.x}
                      y={node.y + 52}
                      textAnchor="middle"
                      className="ds-node-span"
                    >
                      {node.span}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="teo-diagram__tabs" role="tablist" aria-label="Hitos de los Dos Siglos">
            {NODES.map((node, index) => {
              const selected = node.id === active.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className="teo-diagram__tab"
                  style={{ '--node-accent': node.accent }}
                  onClick={() => setActiveId(node.id)}
                >
                  {selected && (
                    <motion.span
                      layoutId="ds-tab-bg"
                      className="teo-diagram__tab-bg"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="teo-diagram__tab-idx">0{index + 1}</span>
                  <span className="teo-diagram__tab-name">{node.short}</span>
                </button>
              );
            })}
          </div>

          <div className="teo-diagram__detail" role="tabpanel">
            <div className="teo-diagram__detail-copy">
              <p className="teo-diagram__refs">{active.scriptures}</p>
              <h3>{active.title}</h3>
              <p className="teo-diagram__summary">{active.summary}</p>
            </div>
            <div className="teo-diagram__detail-cta">
              <button
                type="button"
                className="btn btn--primary teo-btn"
                onClick={() => onOpenChapter(active.tomoId, active.docSlug)}
              >
                {active.docLabel}
                <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" focusable="false">
                  <path
                    d="M5 12h14M13 6l6 6-6 6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
