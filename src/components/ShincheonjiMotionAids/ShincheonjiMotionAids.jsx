import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

import { qrToSvgData } from '../../lib/qrSvg';
import '../TratadoMotionAids/TratadoMotionAids.css';
import './ShincheonjiMotionAids.css';

/* --------------------------------------------------------------------------
 * Cap. I — Genealogía coreana (1957–1984) + Embudo Moryak
 * -------------------------------------------------------------------------- */
const GENEALOGIA = [
  {
    id: 'olive',
    label: '1957–1967 · Olive Tree',
    etapa: 'Park Tae-seon (Jeondogwan)',
    adopto: 'Diccionario cerrado de parábolas sobre Marcos 4:10-12 y doctrina de «dos semillas» en Mateo 13.',
    ruptura: 'Tras diez años dentro del movimiento, Lee niega posteriormente todo vínculo doctrinal previo.'
  },
  {
    id: 'tabernacle',
    label: '1967–1971 · Tabernáculo',
    etapa: 'Templo del Tabernáculo (Gwacheon)',
    adopto: 'Esquema Profecía–Cumplimiento, tabernáculo literal en Corea, 144.000 y figura del siervo prometido.',
    ruptura: 'En septiembre de 1971 demanda por fraude de propiedades y acaba calificando al liderazgo anterior como «bestia».'
  },
  {
    id: 'recreation',
    label: '1977–1980 · Recreation Church',
    etapa: 'Baek Man-bong',
    adopto: 'Expectativa milenarista fijada para 1980 y reorganización de exmiembros del Tabernáculo.',
    ruptura: 'Cuando falla la expectativa de 1980, Lee reescribe la cronología iniciando su grupo propio.'
  },
  {
    id: 'scj',
    label: '14 mar. 1984 · Shincheonji',
    etapa: 'Fundación por Lee Man-hee',
    adopto: 'Síntesis del diccionario simbólico, tipología de Gwacheon y ciclo sexagenario chino (p. 45).',
    ruptura: 'Se proclama único cumplimiento sin prehistoria humana bajo el secreto operativo Moryak.'
  }
];

const MORYAK_STEPS = [
  { tag: 'Paso 1 · Indoja', title: 'Contacto amigable', desc: 'Acercamiento casual en calle o iglesia; archiva datos personales (nobang).' },
  { tag: 'Paso 2 · Mannamja', title: 'Filtro «Hapja»', desc: 'Evalúa docilidad y prohíbe hablar con el pastor o buscar en internet.' },
  { tag: 'Paso 3 · BBT / Centro', title: 'Código de 6–9 meses', desc: 'Seminario intensivo con exámenes de 100 preguntas sin decir el nombre real.' },
  { tag: 'Paso 4 · Revelación', title: 'Salir de Babilonia', desc: 'Se presenta a Lee Man-hee como vencedor y se aparta al nuevo de su iglesia.' }
];

function AidHistoriaMoryak({ reduced }) {
  const [idx, setIdx] = useState(0);
  const cur = GENEALOGIA[idx];

  return (
    <section className="tr-aid" aria-label="Genealogía histórica y embudo Moryak de Shincheonji">
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">Cronología verificada · Cap. I</p>
          <h2 className="tr-aid__title">De tres grupos previos (1957–1980) a Shincheonji (1984) y el método Moryak</h2>
        </div>
        <span className="tr-aid__badge">2 Co 4:2 · Jn 18:20</span>
      </div>

      <div className="tr-aid__pills" role="tablist" aria-label="Etapas biográficas de Lee Man-hee">
        {GENEALOGIA.map((g, i) => (
          <button
            key={g.id}
            type="button"
            role="tab"
            aria-selected={i === idx}
            className={`tr-aid__pill${i === idx ? ' is-active' : ''}`}
            onClick={() => setIdx(i)}
          >
            {g.label}
          </button>
        ))}
      </div>

      <motion.div
        key={cur.id}
        className="tr-aid__stage"
        initial={reduced ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.2 }}
      >
        <p className="tr-aid__lead">
          <strong>{cur.etapa}:</strong> {cur.adopto}
        </p>
        <p className="tr-aid__subnote">
          <strong>Patrón histórico:</strong> {cur.ruptura}
        </p>

        <div className="scjt-flow" aria-label="Embudo operativo Moryak en cuatro etapas">
          {MORYAK_STEPS.map(st => (
            <div key={st.tag} className="scjt-step">
              <span className="scjt-step__tag">{st.tag}</span>
              <strong>{st.title}</strong>
              <p>{st.desc}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

/* --------------------------------------------------------------------------
 * Cap. II — Falacia Jjak (Isaías 34:16) y diccionario de parábolas
 * -------------------------------------------------------------------------- */
const EJEMPLOS_HERMENEUTICA = [
  {
    id: 'is34',
    label: 'Isaías 34:16 (El «Par»)',
    scj: 'Aísla «ninguna faltará con su compañera» (jjak) para sostener que cada símbolo bíblico tiene otro versículo secreto emparejado.',
    biblia: 'Isaías 34:11-17 describe búhos, cuervos, chacales y buitres poblando las ruinas de Edom: «a ninguno le faltará su pareja [compañera animal]».',
    original: 'אִשָּׁה רְעוּתָהּ לֹא פָקָדוּ · כִּי־פִי הוּא צִוָּה וְרוּחוֹ הוּא קִבְּצָן (Sujeto femenino plural: aves y fieras de Edom).'
  },
  {
    id: 'mc4',
    label: 'Marcos 4:10-34 (Parábolas)',
    scj: 'Afirma que Jesús ocultó el sentido de las parábolas durante 2.000 años y quienes leen literalmente son «bestias malvadas» (p. 504).',
    biblia: 'En Marcos 4:34 el texto dice literalmente: «cuando estaba a solas con sus discípulos, les explicaba todo». Y Efesios 3:5 proclama el misterio ya revelado.',
    original: 'κατ᾽ ἰδίαν δὲ τοῖς ἰδίοις μαθηταῖς ἐπέλυεν πάντα (Marcos 4:34 · explicado en el siglo I).'
  },
  {
    id: 'levadura',
    label: 'Levadura (Mt 13 vs. Mt 16)',
    scj: 'Impone un diccionario mecánico inmutable donde cada sustantivo simboliza siempre exactamente lo mismo en toda la Biblia.',
    biblia: 'En Mateo 16:6 la levadura simboliza enseñanza corrupta, pero en Mateo 13:33 Jesús mismo compara el Reino de los cielos con la levadura que fermenta la masa.',
    original: 'ὁμοία ἐστὶν ἡ βασιλεία τῶν οὐρανῶν ζύμῃ (Mateo 13:33 · el contexto manda sobre todo diccionario).'
  },
  {
    id: 'mt2445',
    label: 'Mateo 24:45 (Alimento a tiempo)',
    scj: 'Convierte la pregunta «¿Quién es el siervo fiel?» en profecía exclusiva sobre Lee Man-hee repartiendo revelación del Apocalipsis.',
    biblia: 'En Lucas 12:41-48 Pedro pregunta si la parábola es para todos, y Jesús responde con una regla ética de fidelidad para todo administrador antes de volver el Señor.',
    original: 'τίς ἄρα ἐστὶν ὁ πιστὸς δοῦλος καὶ φρόνιμος (Mateo 24:45 · exhortación pastoral, no mesías único).'
  }
];

function AidHermeneuticaJjak({ reduced }) {
  const [curId, setCurId] = useState('is34');
  const item = EJEMPLOS_HERMENEUTICA.find(e => e.id === curId) || EJEMPLOS_HERMENEUTICA[0];

  return (
    <section className="tr-aid" aria-label="Comparador hermenéutico Jjak frente a Sola Scriptura">
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">Método histórico-gramatical · Cap. II</p>
          <h2 className="tr-aid__title">Código cerrado de Shincheonji frente al contexto hebreo, griego y Turrettini</h2>
        </div>
        <span className="tr-aid__badge">Turrettini · Locus II</span>
      </div>

      <div className="tr-aid__pills" role="tablist" aria-label="Pasajes hermenéuticos clave">
        {EJEMPLOS_HERMENEUTICA.map(e => (
          <button
            key={e.id}
            type="button"
            role="tab"
            aria-selected={e.id === curId}
            className={`tr-aid__pill${e.id === curId ? ' is-active' : ''}`}
            onClick={() => setCurId(e.id)}
          >
            {e.label}
          </button>
        ))}
      </div>

      <motion.div
        key={item.id}
        className="tr-aid__stage"
        initial={reduced ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.2 }}
      >
        <div className="scjt-dual">
          <div className="scjt-box">
            <h3>Relectura del curso (SCJ)</h3>
            <p>{item.scj}</p>
          </div>
          <div className="scjt-box scjt-box--biblical">
            <h3>Texto y contexto bíblico real</h3>
            <p>{item.biblia}</p>
          </div>
        </div>
        <p className="scjt-greek">{item.original}</p>
      </motion.div>
    </section>
  );
}

/* --------------------------------------------------------------------------
 * Cap. III — Paralelo patrístico siglo II vs. Shincheonji
 * -------------------------------------------------------------------------- */
const HEREJIAS_S2 = [
  {
    id: 'montano',
    label: 'Montano (c. 156–172) vs. Lee',
    tesis: 'Montano se jactó en Frigia de ser el Paráclito encarnado (Eusebio HE V.14), exigió aceptar su «Nueva Profecía» superior a la Iglesia anterior y trasladó la Nueva Jerusalén a Pepuza.',
    refutacion: 'Juan 14:16-17, 26 identifica al ἄλλος παράκλητος con el Espíritu Santo invisible («el mundo no le ve»), dado a los discípulos «para siempre» desde Pentecostés (Hch 2). La Iglesia excomulgó a Montano.'
  },
  {
    id: 'cerinto',
    label: 'Cerinto / Adopcionismo vs. Lee',
    tesis: 'Lee afirma en Creation (pp. 436, 543–544) que Dios vino sobre «su pastor escogido Jesús» y tras la ascensión «se separaron como dos seres», repitiendo la separación espíritu/carne de Cerinto.',
    refutacion: 'Colosenses 2:9, Juan 1:1, 14 y Calcedonia (451) confiesan un solo Cristo eterno, verdadero Dios y verdadero hombre. Su sacerdocio es intransferible (ἀπαράβατον, Hebreos 7:24).'
  },
  {
    id: 'resurreccion',
    label: 'Resurrección física vs. fusión',
    tesis: 'Creation (pp. 210, 524) enseña que los cuerpos muertos no resucitan, sino que las almas de los mártires se unen a los cuerpos vivos de las doce tribus en Shincheonji.',
    refutacion: 'Lucas 24:39 («carne y huesos»), Juan 5:28-29 («todos los que están en las tumbas») y 1 Corintios 15 prueban la resurrección corporal personal de los muertos al regreso visible de Cristo (Hch 1:11).'
  }
];

function AidCristologiaHerejias({ reduced }) {
  const [curId, setCurId] = useState('montano');
  const item = HEREJIAS_S2.find(h => h.id === curId) || HEREJIAS_S2[0];

  return (
    <section className="tr-aid" aria-label="Espejo histórico del siglo II frente a Shincheonji">
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">Patrística y Codex Sinaiticus · Cap. III</p>
          <h2 className="tr-aid__title">Por qué Shincheonji reedita errores ya juzgados en los siglos I–V</h2>
        </div>
        <span className="tr-aid__badge">Jn 14:16 · He 7:24</span>
      </div>

      <div className="tr-aid__pills" role="tablist" aria-label="Comparar herejía histórica">
        {HEREJIAS_S2.map(h => (
          <button
            key={h.id}
            type="button"
            role="tab"
            aria-selected={h.id === curId}
            className={`tr-aid__pill${h.id === curId ? ' is-active' : ''}`}
            onClick={() => setCurId(h.id)}
          >
            {h.label}
          </button>
        ))}
      </div>

      <motion.div
        key={item.id}
        className="tr-aid__stage"
        initial={reduced ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.2 }}
      >
        <div className="scjt-dual">
          <div className="scjt-box">
            <h3>Esquema histórico y de Lee Man-hee</h3>
            <p>{item.tesis}</p>
          </div>
          <div className="scjt-box scjt-box--biblical">
            <h3>Respuesta del texto griego y los Padres</h3>
            <p>{item.refutacion}</p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

/* --------------------------------------------------------------------------
 * Cap. IV — Apocalipsis Siglo I vs. Gwacheon 1984
 * -------------------------------------------------------------------------- */
const EJES_APOC = [
  {
    id: 'tiempo',
    label: 'Tiempo (Ap 1:1–3)',
    preterismo: 'Juan escribe que son «cosas que deben suceder pronto» (ἐν τάχει) porque «el tiempo está cerca» (ὁ καιρὸς ἐγγύς). No sella el libro (Ap 22:10).',
    scj: 'Declara el libro sellado durante 1.900 años hasta su cumplimiento en Corea en 1980–1984.'
  },
  {
    id: 'iglesias',
    label: '7 Iglesias (Ap 1–3)',
    preterismo: 'Siete ciudades literales de Asia Menor (Éfeso, Esmirna, Pérgamo, Tiatira, Sardis, Filadelfia, Laodicea). Esmirna y Filadelfia no reciben reproche ni traición.',
    scj: 'Afirma que representaban a siete mensajeros de un templo coreano de los años 70 que habrían traicionado por completo el pacto.'
  },
  {
    id: '144k',
    label: '144.000 (Ap 7 y 14)',
    preterismo: 'Cifra simbólica (12×12×1000) de plenitud del Israel fiel / primicias del Cordero ante el juicio del año 70 d. C., espejo de la Gran Multitud incontable.',
    scj: 'Padrón literal de doce tribus en Corea; superados los 144.000 miembros mundiales, reinterpreta el grupo como élite de examen frente a una segunda clase.'
  },
  {
    id: 'dt18',
    label: 'Cambios 1985–2023',
    preterismo: 'La Palabra apostólica entregada «una vez y para siempre» (Jud 3) permanece inmutable sin revisiones posteriores.',
    scj: 'La fecha de «destrucción» cambia (20 sep 1981 → 14 sep 1980), Ap 18 pasa de «cumplido» (2014 p. 244) a pendiente (2023) y cambian nombres por demanda judicial.'
  }
];

function AidApocalipsisPreterismo({ reduced }) {
  const [ejeId, setEjeId] = useState('tiempo');
  const active = EJES_APOC.find(e => e.id === ejeId) || EJES_APOC[0];

  return (
    <section className="tr-aid" aria-label="Comparador Preterismo Parcial frente a relectura de Shincheonji">
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">Preterismo Parcial y Turrettini · Cap. IV</p>
          <h2 className="tr-aid__title">Apocalipsis en Asia Menor (siglo I) vs. Relectura de Gwacheon (1984)</h2>
        </div>
        <span className="tr-aid__badge">Ap 1:1–3 · Dt 18:22</span>
      </div>

      <div className="tr-aid__pills" role="tablist" aria-label="Ejes de interpretación de Apocalipsis">
        {EJES_APOC.map(e => (
          <button
            key={e.id}
            type="button"
            role="tab"
            aria-selected={e.id === ejeId}
            className={`tr-aid__pill${e.id === ejeId ? ' is-active' : ''}`}
            onClick={() => setEjeId(e.id)}
          >
            {e.label}
          </button>
        ))}
      </div>

      <motion.div
        key={active.id}
        className="tr-aid__stage"
        initial={reduced ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.2 }}
      >
        <div className="scjt-dual">
          <div className="scjt-box scjt-box--biblical">
            <h3>Exégesis histórica (Tomo II de Crux)</h3>
            <p>{active.preterismo}</p>
          </div>
          <div className="scjt-box">
            <h3>Esquema de Shincheonji y contradicciones</h3>
            <p>{active.scj}</p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

/* --------------------------------------------------------------------------
 * Cap. V — Regla de Tertuliano + 5 sistemas
 * -------------------------------------------------------------------------- */
const PRUEBAS_TERTULIANO = [
  {
    id: 'prioridad',
    label: '1. Prioridad temporal (cap. 20–21)',
    regla: 'Lo primero recibido de los apóstoles es verdadero; toda doctrina inventada diecinueve siglos después (1984) se auto-refuta por novedad.'
  },
  {
    id: 'sucesion',
    label: '2. Continuidad (cap. 32 · Eusebio HE III.32)',
    regla: 'La Iglesia no pereció tras los apóstoles; Cristo garantizó que el Hades no prevalecería (Mt 16:18; Ef 3:21).'
  },
  {
    id: 'regla-fe',
    label: '3. Regla de fe pública (cap. 13)',
    regla: 'Un solo Dios Creador, un solo Hijo verdadero Dios y hombre, un Espíritu Santo derramado sobre toda la Iglesia, resurrección de la carne.'
  },
  {
    id: 'sola-fide',
    label: '4. Suficiencia de la cruz (Ef 2:8-9; Ro 10:13)',
    regla: 'La salvación descansa en Cristo crucificado, no en superar exámenes de 100 preguntas ni cuotas organizacionales en Corea.'
  }
];

function AidSoteriologiaMatriz({ reduced }) {
  const [curId, setCurId] = useState('prioridad');
  const active = PRUEBAS_TERTULIANO.find(p => p.id === curId) || PRUEBAS_TERTULIANO[0];

  return (
    <section className="tr-aid" aria-label="Las cuatro pruebas de prescripción de Tertuliano">
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">Eclesiología y Patrística · Cap. V</p>
          <h2 className="tr-aid__title">Las cuatro pruebas apostólicas de Tertuliano contra novedades sectarias</h2>
        </div>
        <span className="tr-aid__badge">De Praescriptione · Jud 3</span>
      </div>

      <div className="tr-aid__pills" role="tablist" aria-label="Pruebas de Tertuliano">
        {PRUEBAS_TERTULIANO.map(p => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={p.id === curId}
            className={`tr-aid__pill${p.id === curId ? ' is-active' : ''}`}
            onClick={() => setCurId(p.id)}
          >
            {p.label}
          </button>
        ))}
      </div>

      <motion.div
        key={active.id}
        className="tr-aid__stage"
        initial={reduced ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.2 }}
      >
        <p className="tr-aid__lead">{active.regla}</p>
        <p className="tr-aid__subnote">
          Coteja la matriz comparativa completa de los cinco sistemas (Preterismo Parcial, Hiperpreterismo,
          Dispensacionalismo, Adventismo y Shincheonji) en la tabla del § 3 debajo.
        </p>
      </motion.div>
    </section>
  );
}

/* --------------------------------------------------------------------------
 * Cap. VI — Estación interactiva e imprimible de los 2 Trípticos
 * -------------------------------------------------------------------------- */
const TRIFOLD_A = {
  id: 'trifold-a',
  tabLabel: 'Tríptico A · Alerta Temprana',
  title: 'Tríptico A: Alerta de Detección Temprana (Estudiantes iniciales)',
  exterior: [
    {
      pos: 'Panel 5 · Exterior Izquierdo',
      heading: '3 preguntas de transparencia',
      items: [
        '1. ¿Cuál es el nombre legal completo de la iglesia que dirige este curso y dónde está su sede?',
        '2. ¿Creen que Lee Man-hee es el pastor prometido, el vencedor o el abogado físico?',
        '3. ¿Puedo hablar de estas clases con mi familia y mi pastor sin que sea «pecado»?'
      ]
    },
    {
      pos: 'Panel 6 · Contraportada (Centro)',
      heading: 'Verifica con tu Biblia abierta',
      paragraphs: [
        'Accede gratis a las 100 preguntas en griego del Codex Sinaiticus (s. IV) y español (NTV), y al tratado documental completo:',
        'cruxestudios.com/apologetica/shincheonji/',
        'Material de libre distribución para iglesias, estudiantes y familias (1 Pedro 3:15).'
      ],
      qrUrl: 'https://cruxestudios.com/apologetica/shincheonji/',
      qrCaption: 'Escanea para abrir las 100 preguntas con la Biblia en Codex Sinaiticus y NTV.'
    },
    {
      pos: 'Panel 1 · Portada (Exterior Derecho)',
      heading: '¿Tu curso bíblico oculta quién lo enseña?',
      paragraphs: [
        '¿Te enseñan sobre «parábolas selladas» y te piden no contarle a tu familia ni buscar en internet?',
        'Haz la prueba de Berea (Hechos 17:11): investiga abiertamente las Escrituras antes de comprometer nueve meses de tu vida.'
      ]
    }
  ],
  interior: [
    {
      pos: 'Panel 2 · Interior Izquierdo',
      heading: 'Señales 1 a 4 de encubrimiento',
      items: [
        '1. Dicen que toda la Biblia es un código secreto de parábolas.',
        '2. Usan Isaías 34:16 («su compañera») para emparejar versículos sueltos.',
        '3. Prohíben buscar en Google llamándolo «veneno» o «fruto prohibido».',
        '4. Te piden ocultarlo a tu familia o iglesia («hojas de higuera»).'
      ]
    },
    {
      pos: 'Panel 3 · Interior Centro',
      heading: 'Señales 5 a 7 del proceso',
      items: [
        '5. Todo gira en torno a semilla, campo, aves y «traición–destrucción–salvación».',
        '6. Piden 6 a 9 meses, 3 clases semanales y exámenes de 100 preguntas.',
        '7. Tardan meses en revelar el nombre real: Shincheonji (Corea, 1984) y Lee Man-hee.'
      ]
    },
    {
      pos: 'Panel 4 · Interior Derecho',
      heading: '3 textos que debes leer completos',
      items: [
        '2 Corintios 4:2: Rechazamos los métodos turbios y declaramos la verdad abiertamente (cf. Juan 18:20).',
        'Marcos 4:34: Jesús explicó todas sus parábolas a sus discípulos en el siglo I.',
        'Isaías 34:11-17: Habla de buitres y fieras en Edom, nunca de versículos ocultos.'
      ]
    }
  ]
};

const TRIFOLD_B = {
  id: 'trifold-b',
  tabLabel: 'Tríptico B · ¿Quién es Jesucristo?',
  title: 'Tríptico B: ¿Quién es Jesucristo según tu curso bíblico?',
  exterior: [
    {
      pos: 'Panel 5 · Exterior Izquierdo',
      heading: 'La prueba del profeta (Dt 18:21-22)',
      items: [
        'Fechas contradictorias: en 1985 fijaron la destrucción el 20/09/1981; en 2014 omitieron día; hoy dicen 14/09/1980.',
        'Apocalipsis 18: la edición de 2014 dio por cumplido físicamente el libro, pero en septiembre de 2023 Lee declaró en Cheonji Ilbo que falta del cap. 18 en adelante.',
        '144.000 superados en membresía y cambio de nombres tras fallos judiciales.'
      ]
    },
    {
      pos: 'Panel 6 · Contraportada (Centro)',
      heading: 'Vuelve libremente a Cristo',
      paragraphs: [
        '«Dios los salvó por su gracia cuando creyeron… es un regalo de Dios» (Efesios 2:8-9). «El que tiene al Hijo tiene la vida» (1 Juan 5:12).',
        'Consulta las 63 citas literales y el tratado completo en:',
        'cruxestudios.com/apologetica/shincheonji/tratado/'
      ],
      qrUrl: 'https://cruxestudios.com/apologetica/shincheonji/tratado/',
      qrCaption: 'Escanea para leer el tratado de 6 capítulos y las 63 citas bilingües de Lee Man-hee.'
    },
    {
      pos: 'Panel 1 · Portada (Exterior Derecho)',
      heading: '¿Quién es Jesucristo según tu curso?',
      paragraphs: [
        '¿Te enseñaron que ya no basta conocer a Dios y a Jesús, o que el Espíritu vino sobre un hombre en Corea?',
        'Compara lo que escribe Lee Man-hee con el texto griego y español de tu propia Biblia.'
      ]
    }
  ],
  interior: [
    {
      pos: 'Panel 2 · Interior Izquierdo',
      heading: 'Dios y Cristo (Lee vs. Biblia)',
      items: [
        'Lee (Creation, p. 544): Tras ascender, «Dios y Jesús se separaron como dos seres»; Jesús fue «un pastor escogido» (p. 85).',
        'Biblia: La Palabra era Dios y se hizo hombre (Juan 1:1, 14); en Cristo habita toda la Deidad corporalmente (Colosenses 2:9).'
      ]
    },
    {
      pos: 'Panel 3 · Interior Centro',
      heading: 'El Consolador y el Sacerdocio',
      items: [
        'Lee (pp. 427, 165): El abogado espiritual está dentro del «abogado físico»; conocer a Jesús «ya no basta».',
        'Biblia (Jn 14:16-26): El Paráclito es el Espíritu Santo invisible dado a la Iglesia «para siempre». Sacerdocio de Jesús es intransferible (He 7:24; 1 Ti 2:5).'
      ]
    },
    {
      pos: 'Panel 4 · Interior Derecho',
      heading: 'Resurrección y Apocalipsis abierto',
      items: [
        'Lee (p. 210): «Los cuerpos físicos muertos no vuelven a la vida»; se unen espíritus a miembros vivos.',
        'Biblia: Cristo resucitó con carne y huesos (Lc 24:39), volverá visiblemente (Hch 1:11), y Apocalipsis se escribió abierto a 7 iglesias del siglo I (Ap 1:1; 22:10).'
      ]
    }
  ]
};

function TrifoldQr({ url, caption }) {
  const qr = qrToSvgData(url);
  return (
    <div className="scjt-qr-wrap">
      <svg
        className="scjt-qr-svg"
        viewBox={`0 0 ${qr.size} ${qr.size}`}
        role="img"
        aria-label={`Código QR hacia ${url}`}
        shapeRendering="crispEdges"
      >
        <rect width={qr.size} height={qr.size} fill="#ffffff" />
        <path d={qr.path} fill="#111111" />
      </svg>
      {caption && <span className="scjt-qr-caption">{caption}</span>}
    </div>
  );
}

function TrifoldSheet({ title, label, panels }) {
  return (
    <div className="scjt-sheet">
      <p className="scjt-sheet__label">
        <span>{title}</span>
        <span>{label}</span>
      </p>
      <div className="scjt-panels">
        {panels.map(p => (
          <article key={p.pos} className="scjt-panel">
            <span className="scjt-panel__pos">{p.pos}</span>
            <h4>{p.heading}</h4>
            {p.paragraphs?.map((t, i) => <p key={i}>{t}</p>)}
            {p.items && (
              <ul>
                {p.items.map((it, i) => (
                  <li key={i}>{it}</li>
                ))}
              </ul>
            )}
            {p.qrUrl && <TrifoldQr url={p.qrUrl} caption={p.qrCaption} />}
          </article>
        ))}
      </div>
    </div>
  );
}

function cleanupTrifoldPrint() {
  document.body.classList.remove('scjt-printing-trifold');
  document.getElementById('scjt-print-page-style')?.remove();
}

function AidGuiaTripticos({ reduced }) {
  const [trifoldKey, setTrifoldKey] = useState('A');
  const [face, setFace] = useState('interior');
  const active = trifoldKey === 'A' ? TRIFOLD_A : TRIFOLD_B;

  useEffect(() => cleanupTrifoldPrint, []);

  const triggerPrint = target => {
    setTrifoldKey(target);
    cleanupTrifoldPrint();
    const styleEl = document.createElement('style');
    styleEl.id = 'scjt-print-page-style';
    styleEl.media = 'print';
    styleEl.textContent = '@page { size: landscape; margin: 9mm; }';
    document.head.appendChild(styleEl);
    document.body.classList.add('scjt-printing-trifold');
    window.addEventListener('afterprint', cleanupTrifoldPrint, { once: true });
    window.setTimeout(() => {
      window.print();
    }, 90);
  };

  return (
    <section
      id="estacion-tripticos"
      className="tr-aid"
      aria-label="Estación de trípticos imprimibles para evangelismo y prevención"
    >
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">Recursos imprimibles · Cap. VI</p>
          <h2 className="tr-aid__title">Estación de Trípticos (Carta / A4 horizontal a doble cara)</h2>
        </div>
        <span className="tr-aid__badge">2 Trípticos listos</span>
      </div>

      <div className="scjt-trifold-toolbar">
        <div className="tr-aid__pills" role="tablist" aria-label="Elegir tríptico">
          <button
            type="button"
            role="tab"
            aria-selected={trifoldKey === 'A'}
            className={`tr-aid__pill${trifoldKey === 'A' ? ' is-active' : ''}`}
            onClick={() => setTrifoldKey('A')}
          >
            {TRIFOLD_A.tabLabel}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={trifoldKey === 'B'}
            className={`tr-aid__pill${trifoldKey === 'B' ? ' is-active' : ''}`}
            onClick={() => setTrifoldKey('B')}
          >
            {TRIFOLD_B.tabLabel}
          </button>
        </div>

        <button
          type="button"
          className="scjt-print-btn"
          onClick={() => triggerPrint(trifoldKey)}
        >
          Imprimir Tríptico {trifoldKey} (2 caras) →
        </button>
      </div>

      <div className="scjt-screen-preview">
        <div className="tr-aid__pills" role="tablist" aria-label="Elegir cara del tríptico" style={{ marginBottom: '0.75rem' }}>
          <button
            type="button"
            role="tab"
            aria-selected={face === 'interior'}
            className={`tr-aid__pill${face === 'interior' ? ' is-active' : ''}`}
            onClick={() => setFace('interior')}
          >
            Cara Interior (Paneles 2, 3, 4)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={face === 'exterior'}
            className={`tr-aid__pill${face === 'exterior' ? ' is-active' : ''}`}
            onClick={() => setFace('exterior')}
          >
            Cara Exterior (Paneles 5, 6, Portada)
          </button>
        </div>

        <motion.div
          key={`${active.id}-${face}`}
          initial={reduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : 0.2 }}
        >
          <TrifoldSheet
            title={active.title}
            label={face === 'interior' ? 'Cara Interior · 3 cuerpos' : 'Cara Exterior · 3 cuerpos'}
            panels={face === 'interior' ? active.interior : active.exterior}
          />
        </motion.div>
      </div>

      <div className="scjt-print-only" aria-hidden="true">
        <div className="scjt-print-page">
          <TrifoldSheet title={active.title} label="Cara 1 (Exterior)" panels={active.exterior} />
        </div>
        <div className="scjt-print-page">
          <TrifoldSheet title={active.title} label="Cara 2 (Interior)" panels={active.interior} />
        </div>
      </div>
    </section>
  );
}

const REGISTRY = {
  'historia-moryak': AidHistoriaMoryak,
  'hermeneutica-jjak': AidHermeneuticaJjak,
  'cristologia-herejias': AidCristologiaHerejias,
  'apocalipsis-preterismo': AidApocalipsisPreterismo,
  'soteriologia-matriz': AidSoteriologiaMatriz,
  'guia-tripticos': AidGuiaTripticos
};

export default function ShincheonjiMotionAid({ aidType }) {
  const reduced = useReducedMotion();
  const Comp = REGISTRY[aidType];
  if (!Comp) return null;
  return <Comp reduced={Boolean(reduced)} />;
}
