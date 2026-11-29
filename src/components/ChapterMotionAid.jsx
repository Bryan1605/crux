import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const GEMATRIA_666 = [
  { glyph: 'ר', name: 'Resh', val: 200 },
  { glyph: 'ס', name: 'Samekh', val: 60 },
  { glyph: 'ק', name: 'Qof', val: 100 },
  { glyph: 'ן', name: 'Nun final', val: 50 },
  { glyph: 'ו', name: 'Vav', val: 6 },
  { glyph: 'ר', name: 'Resh', val: 200 },
  { glyph: 'נ', name: 'Nun', val: 50 }
];

const GEMATRIA_616 = [
  { glyph: 'ר', name: 'Resh', val: 200 },
  { glyph: 'ס', name: 'Samekh', val: 60 },
  { glyph: 'ק', name: 'Qof', val: 100 },
  { glyph: 'ו', name: 'Vav', val: 6 },
  { glyph: 'ר', name: 'Resh', val: 200 },
  { glyph: 'נ', name: 'Nun', val: 50 }
];

const ROSETTA_STEPS = [
  {
    id: 'dan',
    label: '1. Profecía fuente (Dn 9:27)',
    desc: 'Daniel anuncia que un «pueblo de un príncipe» destruirá la ciudad y el santuario tras cortar el sacrificio.'
  },
  {
    id: 'mtmc',
    label: '2. Hebraísmo críptico (Mt 24:15 / Mc 13:14)',
    desc: 'Mateo y Marcos conservan la fórmula técnica «abominación desoladora» con el guiño editorial: «el que lee, entienda».'
  },
  {
    id: 'lc',
    label: '3. Traducción gentil (Lc 21:20)',
    desc: 'Lucas explica sin ambigüedad lo que esa señal significaba para lectores fuera de Judea: «Jerusalén rodeada de ejércitos».'
  },
  {
    id: 'pela',
    label: '4. Cumplimiento histórico (66–70 d. C.)',
    desc: 'Tras la retirada inexplicable de Cestio Galo (66 d. C.), la iglesia de Jerusalén huye a Pela (Eusebio HE III.5.3) antes del sitio de Tito.'
  }
];

const RECAP_CYCLES = [
  { id: 'sellos', caps: 'Ap 6–7', title: 'Siete Sellos', focus: 'Juicio hasta la vindicación y el gran trono' },
  { id: 'trompetas', caps: 'Ap 8–11', title: 'Siete Trompetas', focus: 'Trompetas de advertencia hasta el Reino del Señor (11:15)' },
  { id: 'senales', caps: 'Ap 12–14', title: 'Señales del Conflicto', focus: 'Encarnación, dragón, bestias y siega final' },
  { id: 'copas', caps: 'Ap 15–16', title: 'Siete Copas', focus: 'Ira consumada sobre Babilonia sin dilación' },
  { id: 'milenio', caps: 'Ap 19–22', title: 'Milenio y Consummación', focus: 'Reino presente del Cordero (20:1-6) y Nueva Creación (21–22)' }
];

/**
 * Animación didáctica SVG + GSAP para conceptos estructurales clave de la obra:
 * - `rosetta`: Lucas 21:20 como llave interpretativa de Mateo 24:15 y Daniel 9:27.
 * - `gematria`: Cálculo hebreo/latino de 666 y 616 (Nerón César, corroborado en Mur 18).
 * - `recapitulacion`: Estructura en espiral recapituladora de Apocalipsis y milenio amilenial.
 */
export default function ChapterMotionAid({ aidType }) {
  const rootRef = useRef(null);
  const [rosettaStep, setRosettaStep] = useState(2);
  const [gematriaVariant, setGematriaVariant] = useState('666');
  const [activeCycle, setActiveCycle] = useState(0);
  const [pulseCount, setPulseCount] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.teo-aid-anim',
        { scale: 0.96, y: 6 },
        {
          scale: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform'
        }
      );
    }, rootRef);

    return () => ctx.revert();
  }, [aidType, rosettaStep, gematriaVariant, activeCycle, pulseCount]);

  if (!aidType) return null;

  return (
    <section ref={rootRef} className="teo-aid" aria-label="Esquema interactivo animado">
      {aidType === 'rosetta' && (
        <>
          <div className="teo-aid__head">
            <div>
              <h2 className="teo-aid__title">Diagrama Animado · La Piedra de Rosetta Sinóptica</h2>
              <p className="teo-aid__desc">
                Pulsa cada eslabón para seguir la equivalencia editorial entre Daniel, Mateo/Marcos y Lucas.
              </p>
            </div>
            <button
              type="button"
              className="teo-aid__replay"
              onClick={() => setPulseCount(c => c + 1)}
            >
              Repetir trazo
            </button>
          </div>

          <div className="teo-aid__svg-wrap" tabIndex={0}>
            <svg viewBox="0 0 820 180" className="teo-aid__svg" role="img" aria-label="Relación Daniel 9:27, Mateo 24:15 y Lucas 21:20">
              <defs>
                <marker id="aid-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1 L 8 5 L 0 9 z" fill="currentColor" />
                </marker>
              </defs>
              <line x1="185" y1="86" x2="225" y2="86" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2" markerEnd="url(#aid-arrow)" />
              <line x1="400" y1="86" x2="440" y2="86" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2" markerEnd="url(#aid-arrow)" />
              <line x1="615" y1="86" x2="648" y2="86" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2" markerEnd="url(#aid-arrow)" />

              {[
                { x: 16, title: 'Daniel 9:27', sub: 'Abominación que desola', tag: 'Fuente AT' },
                { x: 230, title: 'Mt 24:15 · Mc 13:14', sub: '«El que lee, entienda»', tag: 'Cifra judía' },
                { x: 445, title: 'Lucas 21:20', sub: 'Rodeada de ejércitos', tag: 'Llave gentil' },
                { x: 654, title: 'Pela y el 70 d. C.', sub: 'Huida e incendio romano', tag: 'Historia' }
              ].map((node, i) => {
                const isActive = i === rosettaStep;
                return (
                  <g
                    key={node.title}
                    className={`teo-aid-anim teo-aid__node ${isActive ? 'is-active' : ''}`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setRosettaStep(i)}
                  >
                    <rect
                      x={node.x}
                      y="32"
                      width="156"
                      height="108"
                      rx="10"
                      fill={isActive ? 'rgba(143, 179, 162, 0.22)' : 'rgba(255, 255, 255, 0.03)'}
                      stroke={isActive ? '#8fb3a2' : 'currentColor'}
                      strokeOpacity={isActive ? 1 : 0.24}
                      strokeWidth={isActive ? 2 : 1}
                    />
                    <text x={node.x + 14} y="56" fontSize="11" fill="currentColor" opacity="0.65">
                      {node.tag}
                    </text>
                    <text x={node.x + 14} y="84" fontSize="14" fontWeight="600" fill="currentColor">
                      {node.title}
                    </text>
                    <text x={node.x + 14} y="110" fontSize="12" fill="currentColor" opacity="0.86">
                      {node.sub}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="teo-aid__steps" role="tablist" aria-label="Pasos de la Piedra de Rosetta">
            {ROSETTA_STEPS.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={rosettaStep === idx}
                className={`teo-aid__step-btn ${rosettaStep === idx ? 'is-active' : ''}`}
                onClick={() => setRosettaStep(idx)}
              >
                {st.label}
              </button>
            ))}
          </div>
          <p className="teo-aid__caption">{ROSETTA_STEPS[rosettaStep].desc}</p>
        </>
      )}

      {aidType === 'gematria' && (
        <>
          <div className="teo-aid__head">
            <div>
              <h2 className="teo-aid__title">Gematría Interactiva · 666 y 616 (Nerón César)</h2>
              <p className="teo-aid__desc">
                Alterna entre la transcripción griega habitual (666) y la variante latina (616, presente en P115 y el Codex Ephraemi) usando la grafía hebrea atestiguada en Murabba'at 18.
              </p>
            </div>
            <div className="teo-aid__toggle" role="group" aria-label="Variante numérica">
              <button
                type="button"
                className={`teo-aid__step-btn ${gematriaVariant === '666' ? 'is-active' : ''}`}
                aria-pressed={gematriaVariant === '666'}
                onClick={() => setGematriaVariant('666')}
              >
                Νέρων Καῖσαρ = 666
              </button>
              <button
                type="button"
                className={`teo-aid__step-btn ${gematriaVariant === '616' ? 'is-active' : ''}`}
                aria-pressed={gematriaVariant === '616'}
                onClick={() => setGematriaVariant('616')}
              >
                Nero Caesar = 616
              </button>
            </div>
          </div>

          <div className="teo-aid__gematria">
            <div className="teo-aid__letters" dir="rtl" aria-label="Desglose por letra hebrea">
              {(gematriaVariant === '666' ? GEMATRIA_666 : GEMATRIA_616).map((cell, idx) => (
                <div key={`${gematriaVariant}-${idx}`} className="teo-aid-anim teo-aid__letter">
                  <span className="teo-aid__heb" lang="he">{cell.glyph}</span>
                  <span className="teo-aid__lname">{cell.name}</span>
                  <span className="teo-aid__lval">+{cell.val}</span>
                </div>
              ))}
            </div>
            <div className="teo-aid__total teo-aid-anim">
              <span className="teo-aid__total-num">{gematriaVariant}</span>
              <span className="teo-aid__total-sub">
                {gematriaVariant === '666'
                  ? 'נרון קסר · Sin Nun final cae exactamente 50 → 616'
                  : 'נרו קסר · La omisión de la -n latina explica la variante textual 616'}
              </span>
            </div>
          </div>
        </>
      )}

      {aidType === 'recapitulacion' && (
        <>
          <div className="teo-aid__head">
            <div>
              <h2 className="teo-aid__title">Recapitulación Progresiva y Amilenialismo</h2>
              <p className="teo-aid__desc">
                El Apocalipsis no narra una línea plana única sino ciclos concéntricos que vuelven sobre el mismo tiempo del fin desde ángulos complementarios.
              </p>
            </div>
            <button
              type="button"
              className="teo-aid__replay"
              onClick={() => setPulseCount(c => c + 1)}
            >
              Animar ciclos
            </button>
          </div>

          <div className="teo-aid__cycles" role="tablist" aria-label="Ciclos de Apocalipsis">
            {RECAP_CYCLES.map((cy, idx) => (
              <button
                key={cy.id}
                type="button"
                role="tab"
                aria-selected={activeCycle === idx}
                className={`teo-aid-anim teo-aid__cycle ${activeCycle === idx ? 'is-active' : ''}`}
                onClick={() => setActiveCycle(idx)}
              >
                <span className="teo-aid__cycle-cap">{cy.caps}</span>
                <strong>{cy.title}</strong>
                <span>{cy.focus}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
