import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const GEMATRIA_666 = {
  es: [
    { glyph: 'ר', name: 'Resh', val: 200 },
    { glyph: 'ס', name: 'Samekh', val: 60 },
    { glyph: 'ק', name: 'Qof', val: 100 },
    { glyph: 'ן', name: 'Nun final', val: 50 },
    { glyph: 'ו', name: 'Vav', val: 6 },
    { glyph: 'ר', name: 'Resh', val: 200 },
    { glyph: 'נ', name: 'Nun', val: 50 }
  ],
  en: [
    { glyph: 'ר', name: 'Resh', val: 200 },
    { glyph: 'ס', name: 'Samekh', val: 60 },
    { glyph: 'ק', name: 'Qof', val: 100 },
    { glyph: 'ן', name: 'Final Nun', val: 50 },
    { glyph: 'ו', name: 'Vav', val: 6 },
    { glyph: 'ר', name: 'Resh', val: 200 },
    { glyph: 'נ', name: 'Nun', val: 50 }
  ]
};

const GEMATRIA_616 = [
  { glyph: 'ר', name: 'Resh', val: 200 },
  { glyph: 'ס', name: 'Samekh', val: 60 },
  { glyph: 'ק', name: 'Qof', val: 100 },
  { glyph: 'ו', name: 'Vav', val: 6 },
  { glyph: 'ר', name: 'Resh', val: 200 },
  { glyph: 'נ', name: 'Nun', val: 50 }
];

const ROSETTA_STEPS = {
  es: [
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
  ],
  en: [
    {
      id: 'dan',
      label: '1. Source Prophecy (Dan 9:27)',
      desc: 'Daniel announces that "the people of a prince" will destroy the city and the sanctuary after cutting off the sacrifice.'
    },
    {
      id: 'mtmc',
      label: '2. Cryptic Hebraism (Matt 24:15 / Mark 13:14)',
      desc: 'Matthew and Mark preserve the technical formula "abomination of desolation" with the editorial cue: "let the reader understand."'
    },
    {
      id: 'lc',
      label: '3. Gentile Translation (Luke 21:20)',
      desc: 'Luke explains unambiguously what that sign meant for readers outside Judea: "Jerusalem surrounded by armies."'
    },
    {
      id: 'pela',
      label: '4. Historical Fulfillment (AD 66–70)',
      desc: 'After the sudden withdrawal of Cestius Gallus (AD 66), the Jerusalem church flees to Pella (Eusebius HE III.5.3) before Titus lays siege.'
    }
  ]
};

const RECAP_CYCLES = {
  es: [
    { id: 'sellos', caps: 'Ap 6–7', title: 'Siete Sellos', focus: 'Juicio hasta la vindicación y el gran trono' },
    { id: 'trompetas', caps: 'Ap 8–11', title: 'Siete Trompetas', focus: 'Trompetas de advertencia hasta el Reino del Señor (11:15)' },
    { id: 'senales', caps: 'Ap 12–14', title: 'Señales del Conflicto', focus: 'Encarnación, dragón, bestias y siega final' },
    { id: 'copas', caps: 'Ap 15–16', title: 'Siete Copas', focus: 'Ira consumada sobre Babilonia sin dilación' },
    { id: 'milenio', caps: 'Ap 19–22', title: 'Milenio y Consumación', focus: 'Reino presente del Cordero (20:1-6) y Nueva Creación (21–22)' }
  ],
  en: [
    { id: 'sellos', caps: 'Rev 6–7', title: 'Seven Seals', focus: 'Judgment leading up to vindication and the great throne' },
    { id: 'trompetas', caps: 'Rev 8–11', title: 'Seven Trumpets', focus: 'Warning trumpets culminating in the Kingdom of our Lord (11:15)' },
    { id: 'senales', caps: 'Rev 12–14', title: 'Signs of Conflict', focus: 'Incarnation, dragon, two beasts, and the final harvest' },
    { id: 'copas', caps: 'Rev 15–16', title: 'Seven Bowls', focus: 'Wrath poured out on Babylon without further delay' },
    { id: 'milenio', caps: 'Rev 19–22', title: 'Millennium & Consummation', focus: 'Present reign of the Lamb (20:1–6) and New Creation (21–22)' }
  ]
};

/**
 * Interactive SVG + GSAP motion aids for key structural concepts:
 * - `rosetta`: Luke 21:20 as interpretive key to Matt 24:15 and Dan 9:27.
 * - `gematria`: Hebrew/Latin calculation of 666 and 616 (Nero Caesar, Mur 18).
 * - `recapitulacion`: Progressive recapitulation structure of Revelation.
 */
export default function ChapterMotionAid({ aidType, lang = 'es' }) {
  const isEn = lang === 'en';
  const rootRef = useRef(null);
  const [rosettaStep, setRosettaStep] = useState(2);
  const [gematriaVariant, setGematriaVariant] = useState('666');
  const [activeCycle, setActiveCycle] = useState(0);
  const [pulseCount, setPulseCount] = useState(0);

  const rosettaSteps = ROSETTA_STEPS[lang] || ROSETTA_STEPS.es;
  const recapCycles = RECAP_CYCLES[lang] || RECAP_CYCLES.es;
  const gem666 = GEMATRIA_666[lang] || GEMATRIA_666.es;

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

  const rosettaNodes = isEn
    ? [
        { x: 16, title: 'Daniel 9:27', sub: 'Abomination of desolation', tag: 'OT Source' },
        { x: 230, title: 'Matt 24:15 · Mark 13:14', sub: '"Let the reader understand"', tag: 'Jewish cipher' },
        { x: 445, title: 'Luke 21:20', sub: 'Surrounded by armies', tag: 'Gentile key' },
        { x: 654, title: 'Pella & AD 70', sub: 'Flight & Roman siege', tag: 'History' }
      ]
    : [
        { x: 16, title: 'Daniel 9:27', sub: 'Abominación que desola', tag: 'Fuente AT' },
        { x: 230, title: 'Mt 24:15 · Mc 13:14', sub: '«El que lee, entienda»', tag: 'Cifra judía' },
        { x: 445, title: 'Lucas 21:20', sub: 'Rodeada de ejércitos', tag: 'Llave gentil' },
        { x: 654, title: 'Pela y el 70 d. C.', sub: 'Huida e incendio romano', tag: 'Historia' }
      ];

  return (
    <section
      ref={rootRef}
      className="teo-aid"
      aria-label={isEn ? 'Animated interactive diagram' : 'Esquema interactivo animado'}
    >
      {aidType === 'rosetta' && (
        <>
          <div className="teo-aid__head">
            <div>
              <h2 className="teo-aid__title">
                {isEn
                  ? 'Animated Diagram · The Synoptic Rosetta Stone'
                  : 'Diagrama Animado · La Piedra de Rosetta Sinóptica'}
              </h2>
              <p className="teo-aid__desc">
                {isEn
                  ? 'Select each link to trace the editorial equivalence between Daniel, Matthew/Mark, and Luke.'
                  : 'Pulsa cada eslabón para seguir la equivalencia editorial entre Daniel, Mateo/Marcos y Lucas.'}
              </p>
            </div>
            <button
              type="button"
              className="teo-aid__replay"
              onClick={() => setPulseCount(c => c + 1)}
            >
              {isEn ? 'Replay animation' : 'Repetir trazo'}
            </button>
          </div>

          <div className="teo-aid__svg-wrap" tabIndex={0}>
            <svg
              viewBox="0 0 820 180"
              className="teo-aid__svg"
              role="img"
              aria-label={
                isEn
                  ? 'Relationship between Daniel 9:27, Matthew 24:15, and Luke 21:20'
                  : 'Relación Daniel 9:27, Mateo 24:15 y Lucas 21:20'
              }
            >
              <defs>
                <marker id="aid-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1 L 8 5 L 0 9 z" fill="currentColor" />
                </marker>
              </defs>
              <line x1="185" y1="86" x2="225" y2="86" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2" markerEnd="url(#aid-arrow)" />
              <line x1="400" y1="86" x2="440" y2="86" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2" markerEnd="url(#aid-arrow)" />
              <line x1="615" y1="86" x2="648" y2="86" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2" markerEnd="url(#aid-arrow)" />

              {rosettaNodes.map((node, i) => {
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

          <div
            className="teo-aid__steps"
            role="tablist"
            aria-label={isEn ? 'Rosetta Stone steps' : 'Pasos de la Piedra de Rosetta'}
          >
            {rosettaSteps.map((st, idx) => (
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
          <p className="teo-aid__caption">{rosettaSteps[rosettaStep].desc}</p>
        </>
      )}

      {aidType === 'gematria' && (
        <>
          <div className="teo-aid__head">
            <div>
              <h2 className="teo-aid__title">
                {isEn
                  ? 'Interactive Gematria · 666 and 616 (Nero Caesar)'
                  : 'Gematría Interactiva · 666 y 616 (Nerón César)'}
              </h2>
              <p className="teo-aid__desc">
                {isEn
                  ? "Toggle between the standard Greek transliteration (666) and the Latin variant (616, attested in P115 and Codex Ephraemi) using the Hebrew spelling attested in Murabba'at 18."
                  : "Alterna entre la transcripción griega habitual (666) y la variante latina (616, presente en P115 y el Codex Ephraemi) usando la grafía hebrea atestiguada en Murabba'at 18."}
              </p>
            </div>
            <div
              className="teo-aid__toggle"
              role="group"
              aria-label={isEn ? 'Numeric variant' : 'Variante numérica'}
            >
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
            <div
              className="teo-aid__letters"
              dir="rtl"
              aria-label={isEn ? 'Hebrew letter breakdown' : 'Desglose por letra hebrea'}
            >
              {(gematriaVariant === '666' ? gem666 : GEMATRIA_616).map((cell, idx) => (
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
                  ? isEn
                    ? 'נרון קסר · Without final Nun the total drops by 50 → 616'
                    : 'נרון קסר · Sin Nun final cae exactamente 50 → 616'
                  : isEn
                    ? 'נרו קסר · Omitting the Latin -n accounts for the 616 textual variant'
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
              <h2 className="teo-aid__title">
                {isEn
                  ? 'Progressive Recapitulation and Amillennialism'
                  : 'Recapitulación Progresiva y Amilenialismo'}
              </h2>
              <p className="teo-aid__desc">
                {isEn
                  ? 'Revelation does not narrate a single flat timeline, but concentric cycles that revisit the same time of the end from complementary perspectives.'
                  : 'El Apocalipsis no narra una línea plana única sino ciclos concéntricos que vuelven sobre el mismo tiempo del fin desde ángulos complementarios.'}
              </p>
            </div>
            <button
              type="button"
              className="teo-aid__replay"
              onClick={() => setPulseCount(c => c + 1)}
            >
              {isEn ? 'Animate cycles' : 'Animar ciclos'}
            </button>
          </div>

          <div
            className="teo-aid__cycles"
            role="tablist"
            aria-label={isEn ? 'Cycles of Revelation' : 'Ciclos de Apocalipsis'}
          >
            {recapCycles.map((cy, idx) => (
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
