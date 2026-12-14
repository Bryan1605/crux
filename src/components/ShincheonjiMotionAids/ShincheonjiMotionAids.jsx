import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

import { qrToSvgData } from '../../lib/qrSvg';
import '../TratadoMotionAids/TratadoMotionAids.css';
import './ShincheonjiMotionAids.css';

/* --------------------------------------------------------------------------
 * Cap. I — Genealogía coreana (1957–1984) + Embudo Moryak
 * -------------------------------------------------------------------------- */
const GENEALOGIA = {
  es: [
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
  ],
  en: [
    {
      id: 'olive',
      label: '1957–1967 · Olive Tree',
      etapa: 'Park Tae-seon (Jeondogwan)',
      adopto: 'Closed parable dictionary built around Mark 4:10–12 and the “two seeds” doctrine in Matthew 13.',
      ruptura: 'After ten years inside the movement, Lee later denies any prior doctrinal indebtedness.'
    },
    {
      id: 'tabernacle',
      label: '1967–1971 · Tabernacle',
      etapa: 'Temple of the Tabernacle (Gwacheon)',
      adopto: 'Prophecy–Fulfillment framework, literal tabernacle in Korea, 144,000, and the promised servant figure.',
      ruptura: 'Files a property-fraud lawsuit in September 1971 and later labels the former leadership the “beast.”'
    },
    {
      id: 'recreation',
      label: '1977–1980 · Recreation Church',
      etapa: 'Baek Man-bong',
      adopto: 'Millenarian expectation set for 1980 and reorganization of former Tabernacle Temple members.',
      ruptura: 'When the 1980 expectation fails, Lee rewrites the timeline and launches his own organization.'
    },
    {
      id: 'scj',
      label: 'Mar 14, 1984 · Shincheonji',
      etapa: 'Founded by Lee Man-hee',
      adopto: 'Synthesis of the symbolic dictionary, Gwacheon typology, and the Chinese sexagenary cycle (p. 45).',
      ruptura: 'Proclaimed as the sole fulfillment with no human prehistory under covert Moryak secrecy.'
    }
  ]
};

const MORYAK_STEPS = {
  es: [
    { tag: 'Paso 1 · Indoja', title: 'Contacto amigable', desc: 'Acercamiento casual en calle o iglesia; archiva datos personales (nobang).' },
    { tag: 'Paso 2 · Mannamja', title: 'Filtro «Hapja»', desc: 'Evalúa docilidad y prohíbe hablar con el pastor o buscar en internet.' },
    { tag: 'Paso 3 · BBT / Centro', title: 'Código de 6–9 meses', desc: 'Seminario intensivo con exámenes de 100 preguntas sin decir el nombre real.' },
    { tag: 'Paso 4 · Revelación', title: 'Salir de Babilonia', desc: 'Se presenta a Lee Man-hee como vencedor y se aparta al nuevo de su iglesia.' }
  ],
  en: [
    { tag: 'Step 1 · Indoja', title: 'Friendly Contact', desc: 'Casual approach on campus, street, or church; personal profile logged (nobang).' },
    { tag: 'Step 2 · Mannamja', title: '“Hapja” Screening', desc: 'Tests compliance and forbids talking with one’s pastor or searching online.' },
    { tag: 'Step 3 · BBT / Center', title: '6–9 Month Cipher', desc: 'Intensive classes with 100-question exams while hiding the group’s true name.' },
    { tag: 'Step 4 · Revelation', title: 'Leave “Babylon”', desc: 'Lee Man-hee is unveiled as the overcomer and converts sever church ties.' }
  ]
};

function AidHistoriaMoryak({ reduced, lang = 'es' }) {
  const isEn = lang === 'en';
  const list = GENEALOGIA[isEn ? 'en' : 'es'];
  const steps = MORYAK_STEPS[isEn ? 'en' : 'es'];
  const [idx, setIdx] = useState(0);
  const cur = list[idx] || list[0];

  return (
    <section
      className="tr-aid"
      aria-label={isEn ? 'Historical genealogy and Shincheonji Moryak funnel' : 'Genealogía histórica y embudo Moryak de Shincheonji'}
    >
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">{isEn ? 'Verified chronology · Ch. I' : 'Cronología verificada · Cap. I'}</p>
          <h2 className="tr-aid__title">
            {isEn
              ? 'From three earlier groups (1957–1980) to Shincheonji (1984) and the Moryak method'
              : 'De tres grupos previos (1957–1980) a Shincheonji (1984) y el método Moryak'}
          </h2>
        </div>
        <span className="tr-aid__badge">{isEn ? '2 Cor 4:2 · John 18:20' : '2 Co 4:2 · Jn 18:20'}</span>
      </div>

      <div className="tr-aid__pills" role="tablist" aria-label={isEn ? 'Biographical stages of Lee Man-hee' : 'Etapas biográficas de Lee Man-hee'}>
        {list.map((g, i) => (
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
          <strong>{isEn ? 'Historical pattern:' : 'Patrón histórico:'}</strong> {cur.ruptura}
        </p>

        <div className="scjt-flow" aria-label={isEn ? 'Four-stage covert Moryak recruitment funnel' : 'Embudo operativo Moryak en cuatro etapas'}>
          {steps.map(st => (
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
const EJEMPLOS_HERMENEUTICA = {
  es: [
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
  ],
  en: [
    {
      id: 'is34',
      label: 'Isaiah 34:16 (The “Mate”)',
      scj: 'Isolates “none will lack her mate” (jjak) to claim every biblical symbol hides another secret paired verse somewhere in Scripture.',
      biblia: 'Isaiah 34:11–17 depicts owls, ravens, jackals, and vultures inhabiting Edom’s ruins: “none will lack her mate [animal companion].”',
      original: 'אִשָּׁה רְעוּתָהּ לֹא פָקָדוּ · כִּי־פִי הוּא צִוָּה וְרוּחוֹ הוּא קִבְּצָן (Feminine plural subject: birds and wild beasts of Edom).'
    },
    {
      id: 'mc4',
      label: 'Mark 4:10–34 (Parables)',
      scj: 'Claims Jesus hid the meaning of his parables for 2,000 years and calls literal readers “wicked beasts” (p. 504).',
      biblia: 'Mark 4:34 states explicitly: “privately to his own disciples, he explained all things.” Ephesians 3:5 declares the mystery already revealed.',
      original: 'κατ᾽ ἰδίαν δὲ τοῖς ἰδίοις μαθηταῖς ἐπέλυεν πάντα (Mark 4:34 · explained in the first century).'
    },
    {
      id: 'levadura',
      label: 'Leaven (Matt 13 vs. 16)',
      scj: 'Enforces a rigid fixed code dictionary where every noun must symbolize the exact same entity across every book of the Bible.',
      biblia: 'In Matthew 16:6 leaven symbolizes corrupt teaching, yet in Matthew 13:33 Jesus himself likens the Kingdom of Heaven to leaven permeating dough.',
      original: 'ὁμοία ἐστὶν ἡ βασιλεία τῶν οὐρανῶν ζύμῃ (Matthew 13:33 · context governs every symbol).'
    },
    {
      id: 'mt2445',
      label: 'Matt 24:45 (Food in Season)',
      scj: 'Turns the question “Who then is the faithful servant?” into an exclusive prophecy of Lee Man-hee handing out Revelation pamphlets.',
      biblia: 'In Luke 12:41–48 Peter asks whether the parable applies to everyone, and Jesus gives a moral rule of stewardship for every servant before the Master returns.',
      original: 'τίς ἄρα ἐστὶν ὁ πιστὸς δοῦλος καὶ φρόνιμος (Matthew 24:45 · pastoral exhortation, not a single messiah).'
    }
  ]
};

function AidHermeneuticaJjak({ reduced, lang = 'es' }) {
  const isEn = lang === 'en';
  const list = EJEMPLOS_HERMENEUTICA[isEn ? 'en' : 'es'];
  const [curId, setCurId] = useState('is34');
  const item = list.find(e => e.id === curId) || list[0];

  return (
    <section
      className="tr-aid"
      aria-label={isEn ? 'Hermeneutical comparator: Jjak versus Sola Scriptura' : 'Comparador hermenéutico Jjak frente a Sola Scriptura'}
    >
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">
            {isEn ? 'Historical-grammatical method · Ch. II' : 'Método histórico-gramatical · Cap. II'}
          </p>
          <h2 className="tr-aid__title">
            {isEn
              ? 'Shincheonji’s closed code versus Hebrew, Greek context, and Turrettini'
              : 'Código cerrado de Shincheonji frente al contexto hebreo, griego y Turrettini'}
          </h2>
        </div>
        <span className="tr-aid__badge">Turrettini · Locus II</span>
      </div>

      <div className="tr-aid__pills" role="tablist" aria-label={isEn ? 'Key hermeneutical passages' : 'Pasajes hermenéuticos clave'}>
        {list.map(e => (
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
            <h3>{isEn ? 'Course re-reading (SCJ)' : 'Relectura del curso (SCJ)'}</h3>
            <p>{item.scj}</p>
          </div>
          <div className="scjt-box scjt-box--biblical">
            <h3>{isEn ? 'Actual biblical text and context' : 'Texto y contexto bíblico real'}</h3>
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
const HEREJIAS_S2 = {
  es: [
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
  ],
  en: [
    {
      id: 'montano',
      label: 'Montanus (c. 156–172) vs. Lee',
      tesis: 'Montanus boasted in Phrygia of embodying the Paraclete (Eusebius HE 5.14), demanded acceptance of a “New Prophecy” above the apostolic Church, and relocated New Jerusalem to Pepuza.',
      refutacion: 'John 14:16–17, 26 identifies the ἄλλος παράκλητος as the invisible Holy Spirit (“the world doesn’t see him”), given to disciples “forever” since Pentecost (Acts 2). The Church excommunicated Montanus.'
    },
    {
      id: 'cerinto',
      label: 'Cerinthus / Adoptionism vs. Lee',
      tesis: 'Lee writes in Creation (pp. 436, 543–544) that God came upon “his chosen pastor Jesus” and after the ascension “parted as two beings,” echoing Cerinthus’s spirit/flesh split.',
      refutacion: 'Colossians 2:9, John 1:1, 14, and Chalcedon (451) confess one eternal Christ, truly God and truly man. His priesthood is non-transferable (ἀπαράβατον, Hebrews 7:24).'
    },
    {
      id: 'resurreccion',
      label: 'Bodily Resurrection vs. Spirit-Flesh Merge',
      tesis: 'Creation (pp. 210, 524) teaches that dead bodies do not rise; instead, martyrs’ souls merge into living bodies inside Shincheonji’s twelve tribes.',
      refutacion: 'Luke 24:39 (“flesh and bones”), John 5:28–29 (“all who are in the tombs”), and 1 Corinthians 15 prove personal bodily resurrection of the dead at Christ’s visible return (Acts 1:11).'
    }
  ]
};

function AidCristologiaHerejias({ reduced, lang = 'es' }) {
  const isEn = lang === 'en';
  const list = HEREJIAS_S2[isEn ? 'en' : 'es'];
  const [curId, setCurId] = useState('montano');
  const item = list.find(h => h.id === curId) || list[0];

  return (
    <section
      className="tr-aid"
      aria-label={isEn ? 'Second-century historical mirror versus Shincheonji' : 'Espejo histórico del siglo II frente a Shincheonji'}
    >
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">
            {isEn ? 'Patristics and Codex Sinaiticus · Ch. III' : 'Patrística y Codex Sinaiticus · Cap. III'}
          </p>
          <h2 className="tr-aid__title">
            {isEn
              ? 'Why Shincheonji recycles errors already judged in centuries I–V'
              : 'Por qué Shincheonji reedita errores ya juzgados en los siglos I–V'}
          </h2>
        </div>
        <span className="tr-aid__badge">{isEn ? 'John 14:16 · Heb 7:24' : 'Jn 14:16 · He 7:24'}</span>
      </div>

      <div className="tr-aid__pills" role="tablist" aria-label={isEn ? 'Compare historical heresy' : 'Comparar herejía histórica'}>
        {list.map(h => (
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
            <h3>{isEn ? 'Historical pattern & Lee Man-hee’s claim' : 'Esquema histórico y de Lee Man-hee'}</h3>
            <p>{item.tesis}</p>
          </div>
          <div className="scjt-box scjt-box--biblical">
            <h3>{isEn ? 'Answer from Greek Scripture and the Fathers' : 'Respuesta del texto griego y los Padres'}</h3>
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
const EJES_APOC = {
  es: [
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
  ],
  en: [
    {
      id: 'tiempo',
      label: 'Timeframe (Rev 1:1–3)',
      preterismo: 'John writes of “things which must happen soon” (ἐν τάχει) because “the time is near” (ὁ καιρὸς ἐγγύς). The scroll is explicitly unsealed (Rev 22:10).',
      scj: 'Declares the book sealed for 1,900 years until its alleged fulfillment in South Korea during 1980–1984.'
    },
    {
      id: 'iglesias',
      label: '7 Churches (Rev 1–3)',
      preterismo: 'Seven literal cities of Asia Minor (Ephesus, Smyrna, Pergamum, Thyatira, Sardis, Philadelphia, Laodicea). Smyrna and Philadelphia receive zero rebuke for apostasy.',
      scj: 'Claims they stood for seven Korean messengers of a 1970s tabernacle temple who allegedly betrayed the covenant completely.'
    },
    {
      id: '144k',
      label: '144,000 (Rev 7 & 14)',
      preterismo: 'Symbolic fullness (12×12×1000) of the faithful remnant / firstfruits before the AD 70 judgment, paired with the unnumbered Great Multitude.',
      scj: 'Literal roster of twelve tribes in Korea; after global membership surpassed 144,000, the number became an exam-tested elite over a second tier.'
    },
    {
      id: 'dt18',
      label: 'Revisions 1985–2023',
      preterismo: 'The apostolic faith delivered “once for all” (Jude 3) stands unchanged without retroactive rewrites.',
      scj: 'The “destruction” date shifted (Sep 20, 1981 → Sep 14, 1980); Rev 18 moved from “fulfilled” (2014 p. 244) to pending (2023); names changed after lawsuits.'
    }
  ]
};

function AidApocalipsisPreterismo({ reduced, lang = 'es' }) {
  const isEn = lang === 'en';
  const list = EJES_APOC[isEn ? 'en' : 'es'];
  const [ejeId, setEjeId] = useState('tiempo');
  const active = list.find(e => e.id === ejeId) || list[0];

  return (
    <section
      className="tr-aid"
      aria-label={isEn ? 'Partial Preterism vs. Shincheonji re-reading comparator' : 'Comparador Preterismo Parcial frente a relectura de Shincheonji'}
    >
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">
            {isEn ? 'Partial Preterism and Turrettini · Ch. IV' : 'Preterismo Parcial y Turrettini · Cap. IV'}
          </p>
          <h2 className="tr-aid__title">
            {isEn
              ? 'Revelation in Asia Minor (1st century) vs. Gwacheon re-reading (1984)'
              : 'Apocalipsis en Asia Menor (siglo I) vs. Relectura de Gwacheon (1984)'}
          </h2>
        </div>
        <span className="tr-aid__badge">{isEn ? 'Rev 1:1–3 · Deut 18:22' : 'Ap 1:1–3 · Dt 18:22'}</span>
      </div>

      <div className="tr-aid__pills" role="tablist" aria-label={isEn ? 'Axes of Revelation interpretation' : 'Ejes de interpretación de Apocalipsis'}>
        {list.map(e => (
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
            <h3>{isEn ? 'Historical exegesis (Crux Vol. II)' : 'Exégesis histórica (Tomo II de Crux)'}</h3>
            <p>{active.preterismo}</p>
          </div>
          <div className="scjt-box">
            <h3>{isEn ? 'Shincheonji’s scheme & contradictions' : 'Esquema de Shincheonji y contradicciones'}</h3>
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
const PRUEBAS_TERTULIANO = {
  es: [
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
  ],
  en: [
    {
      id: 'prioridad',
      label: '1. Temporal priority (ch. 20–21)',
      regla: 'Whatever was delivered first from the apostles is true; any doctrine coined nineteen centuries later (1984) refutes itself by sheer novelty.'
    },
    {
      id: 'sucesion',
      label: '2. Continuity (ch. 32 · Eusebius HE 3.32)',
      regla: 'The Church did not perish after the apostles; Christ guaranteed that the gates of Hades would never prevail against it (Matt 16:18; Eph 3:21).'
    },
    {
      id: 'regla-fe',
      label: '3. Public Rule of Faith (ch. 13)',
      regla: 'One God Creator, one Son truly God and man, one Holy Spirit poured out upon the whole Church, and bodily resurrection of the flesh.'
    },
    {
      id: 'sola-fide',
      label: '4. Sufficiency of the Cross (Eph 2:8–9; Rom 10:13)',
      regla: 'Salvation rests on Christ crucified, never on passing 100-question sealing exams or organizational quotas in South Korea.'
    }
  ]
};

function AidSoteriologiaMatriz({ reduced, lang = 'es' }) {
  const isEn = lang === 'en';
  const list = PRUEBAS_TERTULIANO[isEn ? 'en' : 'es'];
  const [curId, setCurId] = useState('prioridad');
  const active = list.find(p => p.id === curId) || list[0];

  return (
    <section
      className="tr-aid"
      aria-label={isEn ? 'Tertullian’s four apostolic tests of prescription' : 'Las cuatro pruebas de prescripción de Tertuliano'}
    >
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">
            {isEn ? 'Ecclesiology and Patristics · Ch. V' : 'Eclesiología y Patrística · Cap. V'}
          </p>
          <h2 className="tr-aid__title">
            {isEn
              ? 'Tertullian’s four apostolic tests against sectarian novelties'
              : 'Las cuatro pruebas apostólicas de Tertuliano contra novedades sectarias'}
          </h2>
        </div>
        <span className="tr-aid__badge">De Praescriptione · {isEn ? 'Jude 3' : 'Jud 3'}</span>
      </div>

      <div className="tr-aid__pills" role="tablist" aria-label={isEn ? 'Tertullian’s tests' : 'Pruebas de Tertuliano'}>
        {list.map(p => (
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
          {isEn
            ? 'Compare the full five-system matrix (Partial Preterism, Hyper-Preterism, Dispensationalism, Adventism, and Shincheonji) in § 3 below.'
            : 'Coteja la matriz comparativa completa de los cinco sistemas (Preterismo Parcial, Hiperpreterismo, Dispensacionalismo, Adventismo y Shincheonji) en la tabla del § 3 debajo.'}
        </p>
      </motion.div>
    </section>
  );
}

/* --------------------------------------------------------------------------
 * Cap. VI — Estación interactiva e imprimible de los 2 Trípticos
 * -------------------------------------------------------------------------- */
const TRIFOLD_A = {
  es: {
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
  },
  en: {
    id: 'trifold-a',
    tabLabel: 'Trifold A · Early Warning',
    title: 'Trifold A: Early Detection Warning (For Prospective Bible Students)',
    exterior: [
      {
        pos: 'Panel 5 · Outside Left',
        heading: '3 transparency questions',
        items: [
          '1. What is the full legal name of the church behind this course and where is its headquarters?',
          '2. Do you believe Lee Man-hee is the promised pastor, the overcomer, or the physical advocate?',
          '3. May I discuss these lessons openly with my family and pastor without it being called “sin”?'
        ]
      },
      {
        pos: 'Panel 6 · Back Cover (Center)',
        heading: 'Verify with your Bible open',
        paragraphs: [
          'Read the 100 questions side by side with fourth-century Greek (Codex Sinaiticus) and English (WEB), plus the full treatise:',
          'cruxestudios.com/en/apologetics/shincheonji/',
          'Free open-distribution resource for churches, students, and families (1 Peter 3:15).'
        ],
        qrUrl: 'https://cruxestudios.com/en/apologetics/shincheonji/',
        qrCaption: 'Scan to open the 100 questions alongside the Codex Sinaiticus and WEB.'
      },
      {
        pos: 'Panel 1 · Front Cover (Outside Right)',
        heading: 'Does your Bible course hide who teaches it?',
        paragraphs: [
          'Are you being taught “sealed parables” while told not to tell your family or search online?',
          'Take the Berean test (Acts 17:11): inspect Scripture openly before committing nine months of your life.'
        ]
      }
    ],
    interior: [
      {
        pos: 'Panel 2 · Inside Left',
        heading: 'Signs 1–4 of covert screening',
        items: [
          '1. Everything in the Bible is presented as a secret parable code.',
          '2. Isaiah 34:16 (“her mate”) is isolated to pair unrelated verses.',
          '3. Googling the course is forbidden as “poison” or “forbidden fruit.”',
          '4. You are urged to hide attendance from family or your pastor (“fig leaves”).'
        ]
      },
      {
        pos: 'Panel 3 · Inside Center',
        heading: 'Signs 5–7 of the course funnel',
        items: [
          '5. Lessons revolve around seed, field, birds, and “betrayal–destruction–salvation.”',
          '6. Classes demand 6–9 months, 3 nights a week, and 100-question exams.',
          '7. Months pass before naming the group: Shincheonji (South Korea, 1984) and Lee Man-hee.'
        ]
      },
      {
        pos: 'Panel 4 · Inside Right',
        heading: '3 passages to read in context',
        items: [
          '2 Corinthians 4:2: We renounce hidden, shameful ways and proclaim truth openly (cf. John 18:20).',
          'Mark 4:34: Jesus privately explained all parables to his disciples in the first century.',
          'Isaiah 34:11–17: Speaks of wild birds and beasts in Edom—never coded verses.'
        ]
      }
    ]
  }
};

const TRIFOLD_B = {
  es: {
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
  },
  en: {
    id: 'trifold-b',
    tabLabel: 'Trifold B · Who Is Jesus Christ?',
    title: 'Trifold B: Who Is Jesus Christ According to Your Bible Course?',
    exterior: [
      {
        pos: 'Panel 5 · Outside Left',
        heading: 'The prophet test (Deut 18:21–22)',
        items: [
          'Shifting dates: the 1985 edition dated “destruction” to Sep 20, 1981; the 2014 edition dropped the day; today it claims Sep 14, 1980.',
          'Revelation 18: the 2014 edition taught the book was physically fulfilled, yet in Sept 2023 Lee told Cheonji Ilbo ch. 18 onward remains unfulfilled.',
          'Membership passed 144,000, forcing post-hoc redefinition and name changes after court rulings.'
        ]
      },
      {
        pos: 'Panel 6 · Back Cover (Center)',
        heading: 'Return freely to Christ',
        paragraphs: [
          '“For by grace you have been saved through faith… it is the gift of God” (Eph 2:8–9). “He who has the Son has the life” (1 John 5:12).',
          'Read all 63 verbatim Lee Man-hee citations and the full 6-chapter treatise at:',
          'cruxestudios.com/en/apologetics/shincheonji/treatise/'
        ],
        qrUrl: 'https://cruxestudios.com/en/apologetics/shincheonji/treatise/',
        qrCaption: 'Scan to open the 6-chapter apologetic treatise and all 63 verbatim quotes.'
      },
      {
        pos: 'Panel 1 · Front Cover (Outside Right)',
        heading: 'Who is Jesus Christ in your course?',
        paragraphs: [
          'Were you told that knowing God and Jesus is “no longer enough,” or that the Spirit now speaks through one man in Korea?',
          'Compare Lee Man-hee’s own English words with Greek and English Scripture.'
        ]
      }
    ],
    interior: [
      {
        pos: 'Panel 2 · Inside Left',
        heading: 'God and Christ (Lee vs. Bible)',
        items: [
          'Lee (Creation, p. 544): After the ascension, “God and Jesus parted as two beings”; Jesus was “a chosen pastor” (p. 85).',
          'Bible: The Word was God and became flesh (John 1:1, 14); all fullness of Deity dwells in Christ bodily (Col 2:9).'
        ]
      },
      {
        pos: 'Panel 3 · Inside Center',
        heading: 'The Advocate & Priesthood',
        items: [
          'Lee (pp. 427, 165): The spirit Advocate acts inside the “physical advocate”; knowing Jesus alone “is no longer enough.”',
          'Bible (John 14:16–26): The Paraclete is the invisible Holy Spirit given to believers “forever.” Christ’s priesthood is permanent (Heb 7:24; 1 Tim 2:5).'
        ]
      },
      {
        pos: 'Panel 4 · Inside Right',
        heading: 'Resurrection & unsealed Revelation',
        items: [
          'Lee (p. 210): “Dead physical bodies do not come back to life”; martyrs’ spirits merge into living members.',
          'Bible: Christ rose in flesh and bones (Luke 24:39), will return visibly (Acts 1:11), and Revelation was unsealed for 1st-century churches (Rev 1:1; 22:10).'
        ]
      }
    ]
  }
};

function TrifoldQr({ url, caption, lang = 'es' }) {
  const isEn = lang === 'en';
  const qr = qrToSvgData(url);
  return (
    <div className="scjt-qr-wrap">
      <svg
        className="scjt-qr-svg"
        viewBox={`0 0 ${qr.size} ${qr.size}`}
        role="img"
        aria-label={isEn ? `QR code for ${url}` : `Código QR hacia ${url}`}
        shapeRendering="crispEdges"
      >
        <rect width={qr.size} height={qr.size} fill="#ffffff" />
        <path d={qr.path} fill="#111111" />
      </svg>
      {caption && <span className="scjt-qr-caption">{caption}</span>}
    </div>
  );
}

function TrifoldSheet({ title, label, panels, lang = 'es' }) {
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
            {p.qrUrl && <TrifoldQr url={p.qrUrl} caption={p.qrCaption} lang={lang} />}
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

function AidGuiaTripticos({ reduced, lang = 'es' }) {
  const isEn = lang === 'en';
  const trifoldA = TRIFOLD_A[isEn ? 'en' : 'es'];
  const trifoldB = TRIFOLD_B[isEn ? 'en' : 'es'];
  const [trifoldKey, setTrifoldKey] = useState('A');
  const [face, setFace] = useState('interior');
  const active = trifoldKey === 'A' ? trifoldA : trifoldB;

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
      id={isEn ? 'trifold-station' : 'estacion-tripticos'}
      className="tr-aid"
      aria-label={
        isEn
          ? 'Printable evangelism and prevention trifold station'
          : 'Estación de trípticos imprimibles para evangelismo y prevención'
      }
    >
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">
            {isEn ? 'Printable resources · Ch. VI' : 'Recursos imprimibles · Cap. VI'}
          </p>
          <h2 className="tr-aid__title">
            {isEn
              ? 'Trifold Print Station (Letter / A4 double-sided landscape)'
              : 'Estación de Trípticos (Carta / A4 horizontal a doble cara)'}
          </h2>
        </div>
        <span className="tr-aid__badge">{isEn ? '2 Trifolds Ready' : '2 Trípticos listos'}</span>
      </div>

      <div className="scjt-trifold-toolbar">
        <div className="tr-aid__pills" role="tablist" aria-label={isEn ? 'Choose trifold' : 'Elegir tríptico'}>
          <button
            type="button"
            role="tab"
            aria-selected={trifoldKey === 'A'}
            className={`tr-aid__pill${trifoldKey === 'A' ? ' is-active' : ''}`}
            onClick={() => setTrifoldKey('A')}
          >
            {trifoldA.tabLabel}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={trifoldKey === 'B'}
            className={`tr-aid__pill${trifoldKey === 'B' ? ' is-active' : ''}`}
            onClick={() => setTrifoldKey('B')}
          >
            {trifoldB.tabLabel}
          </button>
        </div>

        <button
          type="button"
          className="scjt-print-btn"
          onClick={() => triggerPrint(trifoldKey)}
        >
          {isEn
            ? `Print Trifold ${trifoldKey} (2 sides) →`
            : `Imprimir Tríptico ${trifoldKey} (2 caras) →`}
        </button>
      </div>

      <div className="scjt-screen-preview">
        <div
          className="tr-aid__pills"
          role="tablist"
          aria-label={isEn ? 'Choose trifold side' : 'Elegir cara del tríptico'}
          style={{ marginBottom: '0.75rem' }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={face === 'interior'}
            className={`tr-aid__pill${face === 'interior' ? ' is-active' : ''}`}
            onClick={() => setFace('interior')}
          >
            {isEn ? 'Inside Face (Panels 2, 3, 4)' : 'Cara Interior (Paneles 2, 3, 4)'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={face === 'exterior'}
            className={`tr-aid__pill${face === 'exterior' ? ' is-active' : ''}`}
            onClick={() => setFace('exterior')}
          >
            {isEn ? 'Outside Face (Panels 5, 6, Front)' : 'Cara Exterior (Paneles 5, 6, Portada)'}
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
            label={
              face === 'interior'
                ? isEn
                  ? 'Inside Face · 3 Panels'
                  : 'Cara Interior · 3 cuerpos'
                : isEn
                  ? 'Outside Face · 3 Panels'
                  : 'Cara Exterior · 3 cuerpos'
            }
            panels={face === 'interior' ? active.interior : active.exterior}
            lang={lang}
          />
        </motion.div>
      </div>

      <div className="scjt-print-only" aria-hidden="true">
        <div className="scjt-print-page">
          <TrifoldSheet
            title={active.title}
            label={isEn ? 'Side 1 (Outside)' : 'Cara 1 (Exterior)'}
            panels={active.exterior}
            lang={lang}
          />
        </div>
        <div className="scjt-print-page">
          <TrifoldSheet
            title={active.title}
            label={isEn ? 'Side 2 (Inside)' : 'Cara 2 (Interior)'}
            panels={active.interior}
            lang={lang}
          />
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

export default function ShincheonjiMotionAid({ aidType, lang = 'es' }) {
  const reduced = useReducedMotion();
  const Comp = REGISTRY[aidType];
  if (!Comp) return null;
  return <Comp reduced={Boolean(reduced)} lang={lang} />;
}
