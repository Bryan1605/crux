import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

import '../TratadoMotionAids/TratadoMotionAids.css';
import './JudaizantesMotionAids.css';

/* --------------------------------------------------------------------------
 * Cap. I — Espectro de corrientes + Cronología prenicena anti-mito Constantino
 * -------------------------------------------------------------------------- */
const CORRIENTES = [
  {
    id: 'historico',
    label: 'Estudio histórico-gramatical',
    badge: 'Método fiel al canon',
    tesis: 'Estudia la cultura del Segundo Templo para iluminar el NT sin reimponer la Ley de Moisés.',
    evaluacion: 'Respeta Hechos 15:28-29, distingue pactos y protege la suficiencia de Cristo y del Nuevo Testamento griego.'
  },
  {
    id: 'adventismo',
    label: 'Adventismo (7.º día)',
    badge: 'División parcial del Sinaí',
    tesis: 'Conserva sábado y dieta levítica de Levítico 11 mientras rechaza las fiestas de Levítico 23 y añade el santuario de 1844.',
    evaluacion: 'Contradice 2 Corintios 3:7-11 (que incluye las letras grabadas en piedra dentro de lo reemplazado) y Colosenses 2:16-17.'
  },
  {
    id: 'dos-casas',
    label: 'Mesiánicos / Dos Casas',
    badge: 'Dualidad étnica artificial',
    tesis: 'Reclama que cristianos gentiles son descendientes ocultos de Efraín o criptojudíos sefardíes obligados a volver a la Torá.',
    evaluacion: 'Choca con Esdras 6:17, Lucas 2:36, Hechos 26:7 y Efesios 2:14-16 (de ambos pueblos Cristo hizo un solo hombre nuevo).'
  },
  {
    id: 'hrm',
    label: 'Raíces Hebreas / Nombre Sagrado',
    badge: 'Restauracionismo legalista',
    tesis: 'Afirma que Roma y Constantino paganizaron la fe; exige Shabat, fiestas, kashrut y rechaza los nombres «Jesús» y «Dios».',
    evaluacion: 'Reactiva exactamente la crisis de Galacia y Hechos 15, atacando además la inspiración del Nuevo Testamento griego.'
  }
];

const PRENICENOS = [
  { anio: 'c. 49 d. C.', testigo: 'Concilio de Jerusalén (Hch 15)', hecho: 'El Espíritu Santo prohíbe añadir la Ley de Moisés sobre los gentiles.' },
  { anio: 'c. 90 d. C.', testigo: 'Didajé 6 y 14', hecho: 'Comida libre (excepto idolotitos) y culto semanal cada Día del Señor (kuriakē).' },
  { anio: 'c. 110 d. C.', testigo: 'Ignacio (Magnesios 8–10)', hecho: 'Condena «judaizar» y testifica el abandono del sábado por el Día del Señor.' },
  { anio: 'c. 155 d. C.', testigo: 'Justino Mártir (1 Apol. 67)', hecho: 'Describe la asamblea universal cristiana cada domingo, 170 años antes de Nicea.' }
];

function AidAnatomia({ reduced }) {
  const [curId, setCurId] = useState('hrm');
  const active = CORRIENTES.find(c => c.id === curId) || CORRIENTES[0];

  return (
    <section className="tr-aid" aria-label="Mapa de corrientes y cronología prenicena">
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">Diagrama interactivo · Cap. I</p>
          <h2 className="tr-aid__title">Espectro judaizante y hechos anteriores a Constantino (49–155 d. C.)</h2>
        </div>
        <span className="tr-aid__badge">{active.badge}</span>
      </div>

      <div className="tr-aid__pills" role="tablist" aria-label="Seleccionar corriente o enfoque">
        {CORRIENTES.map(c => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={c.id === curId}
            className={`tr-aid__pill${c.id === curId ? ' is-active' : ''}`}
            onClick={() => setCurId(c.id)}
          >
            {c.label}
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
        <p className="tr-aid__lead">{active.tesis}</p>
        <p className="tr-aid__subnote">
          <strong>Evaluación bíblica:</strong> {active.evaluacion}
        </p>

        <div className="jd-timeline" aria-label="Testigos históricos antes de Constantino">
          {PRENICENOS.map(p => (
            <div key={p.anio} className="jd-timeline__item">
              <span className="jd-timeline__year">{p.anio}</span>
              <strong>{p.testigo}</strong>
              <p>{p.hecho}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

/* --------------------------------------------------------------------------
 * Cap. II — Comparador Sinaí vs. Ley de Cristo (Hebreos 7:12; 1 Co 9:20-21)
 * -------------------------------------------------------------------------- */
const EJES_PACTO = [
  {
    id: 'sacerdocio',
    label: 'Sacerdocio (He 7:12)',
    hrm: 'Sostienen que la Torá de Moisés es la constitución eterna del creyente en todo tiempo.',
    biblia: 'Si cambia el sacerdocio (de Aarón a Melquisedec), necesariamente hay traslado de ley (νόμου μετάθεσις).'
  },
  {
    id: 'mateo5',
    label: 'Cumplir (Mt 5:17)',
    hrm: 'Leen πληρῶσαι («cumplir») como «confirmar que nada del código mosaico caducará jamás».',
    biblia: 'En Mateo, πληρόω designa llevar a meta profética la Ley y los Profetas hasta consumar todo (v. 18; Ro 10:4).'
  },
  {
    id: 'pablo1co',
    label: '1 Co 9:20-21',
    hrm: 'Traducen ἔννομος Χριστοῦ como guardar la Torá mosaica según la explicación rabínica de Jesús.',
    biblia: 'En el v. 20 Pablo declara «no estando yo mismo bajo la ley» (ὑπὸ νόμον); por tanto ambos códigos difieren.'
  },
  {
    id: 'piedras',
    label: '2 Co 3:7-11',
    hrm: 'Separan unas «tablas morales intactas» frente a un supuesto libro ceremonial separado.',
    biblia: 'Pablo incluye explícitamente lo «grabado con letras en piedras» dentro de lo que estaba siendo reemplazado.'
  }
];

function AidToraLey({ reduced }) {
  const [ejeId, setEjeId] = useState('sacerdocio');
  const active = EJES_PACTO.find(e => e.id === ejeId) || EJES_PACTO[0];

  return (
    <section className="tr-aid" aria-label="Comparador Torá del Sinaí frente a Ley de Cristo">
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">Contraste pactual · Cap. II</p>
          <h2 className="tr-aid__title">Lectura de Raíces Hebreas vs. Sintaxis del Nuevo Testamento</h2>
        </div>
        <span className="tr-aid__badge">Hebreos 7:12</span>
      </div>

      <div className="tr-aid__pills" role="tablist" aria-label="Elegir eje exegético">
        {EJES_PACTO.map(e => (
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
        className="tr-aid__cols"
        initial={reduced ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.2 }}
      >
        <div className="tr-aid__card">
          <h3>Tesis de Raíces Hebreas</h3>
          <p>{active.hrm}</p>
        </div>
        <div className="tr-aid__card tr-aid__card--accent">
          <h3>Texto griego y contexto pactual</h3>
          <p>{active.biblia}</p>
        </div>
      </motion.div>
    </section>
  );
}

/* --------------------------------------------------------------------------
 * Cap. III — Matriz exegética de Hechos 15 y el «Pablo observante»
 * -------------------------------------------------------------------------- */
const OBJECIONES_HCH15 = [
  {
    id: 'yugo',
    label: 'Hch 15:10 — El «yugo»',
    objecion: '«Pedro llamó "yugo intolerable" a la ley oral farisea, no a la Torá de Moisés.»',
    griego: 'Hechos 15:5 dice literalmente: τηρεῖν τὸν νόμον Μωϋσέως («guardar la ley de Moisés»). El yugo del v. 10 responde al v. 5.'
  },
  {
    id: 'kit',
    label: 'Hch 15:21 — «Cada sábado»',
    objecion: '«Los 4 puntos eran solo un kit inicial para ir aprendiendo el resto de la Torá en la sinagoga.»',
    griego: 'La conjunción inicial es γάρ («porque»): justifica las 4 restricciones de Levítico 17–18 para no escandalizar en la mesa, y el v. 28 prohíbe añadir más carga.'
  },
  {
    id: 'timoteo',
    label: 'Hch 16:3 y 21:24 — Pablo',
    objecion: '«Pablo circuncidó a Timoteo e hizo votos en el templo porque la Torá seguía obligando a todos.»',
    griego: 'Hch 16:3 actúa por puente misionero (1 Co 9:20) contrastado con Tito (Gá 2:3); y Hch 21:25 reitera justo después las mismas 4 reglas para los gentiles.'
  }
];

function AidHechos15({ reduced }) {
  const [objId, setObjId] = useState('yugo');
  const active = OBJECIONES_HCH15.find(o => o.id === objId) || OBJECIONES_HCH15[0];

  return (
    <section className="tr-aid" aria-label="Matriz de objeciones sobre Hechos 15 y Pablo">
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">Auditoría exegética · Cap. III</p>
          <h2 className="tr-aid__title">Tres maniobras sobre Hechos 15 y el «Pablo observante»</h2>
        </div>
        <span className="tr-aid__badge">Concilio Apostólico</span>
      </div>

      <div className="tr-aid__pills" role="tablist" aria-label="Seleccionar objeción sobre Hechos 15">
        {OBJECIONES_HCH15.map(o => (
          <button
            key={o.id}
            type="button"
            role="tab"
            aria-selected={o.id === objId}
            className={`tr-aid__pill${o.id === objId ? ' is-active' : ''}`}
            onClick={() => setObjId(o.id)}
          >
            {o.label}
          </button>
        ))}
      </div>

      <motion.div
        key={active.id}
        className="tr-aid__cols"
        initial={reduced ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.2 }}
      >
        <div className="tr-aid__card">
          <h3>Objeción judaizante habitual</h3>
          <p>{active.objecion}</p>
        </div>
        <div className="tr-aid__card tr-aid__card--accent">
          <h3>Evidencia del texto griego y contexto</h3>
          <p>{active.griego}</p>
        </div>
      </motion.div>
    </section>
  );
}

/* --------------------------------------------------------------------------
 * Cap. IV — Sombra (σκιά) vs. Cuerpo (σῶμα) en Colosenses 2:16-17
 * -------------------------------------------------------------------------- */
const SOMBRAS = [
  {
    id: 'sabado',
    label: 'Sábado semanal (σαββάτων)',
    tipo: 'Señal pactual entre YHWH e Israel tras Egipto (Éx 31:13-17; Dt 5:15).',
    cumplimiento: 'Descanso soteriológico definitivo en Cristo (He 4:8-10) y adoración apostólica en el Día del Señor (Hch 20:7; Ap 1:10).'
  },
  {
    id: 'fiestas',
    label: 'Fiestas y Lunas Nuevas (ἑορτῆς / νουμηνίας)',
    tipo: 'Ciclo agrícola y sacrificial ligado al santuario central en Jerusalén (Lv 23; Dt 16:16).',
    cumplimiento: 'Cristo es nuestro Cordero Pascual ya sacrificado (1 Co 5:7-8); la Cena del Señor se celebra sin restricción al 14 de Nisán (1 Co 11:25-26).'
  },
  {
    id: 'dieta',
    label: 'Dieta y pureza (βρώσει καὶ πόσει)',
    tipo: 'Muro de separación nacional que distinguía a Israel del extranjero (Lv 20:24-26; Dt 14:21).',
    cumplimiento: 'Jesús declaró limpios todos los alimentos (Mc 7:19); Pablo declara todo limpio (Ro 14:14, 20; 1 Co 10:25; 1 Ti 4:3-5).'
  }
];

function AidSombras({ reduced }) {
  const [sid, setSid] = useState('sabado');
  const active = SOMBRAS.find(s => s.id === sid) || SOMBRAS[0];

  return (
    <section className="tr-aid" aria-label="Sombra mosaica frente a realidad en Cristo">
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">Tipología pactual · Cap. IV</p>
          <h2 className="tr-aid__title">«Esas reglas son solo sombras (σκιά); Cristo mismo es la realidad (σῶμα)»</h2>
        </div>
        <span className="tr-aid__badge">Colosenses 2:16–17</span>
      </div>

      <div className="tr-aid__pills" role="tablist" aria-label="Elegir institución ceremonial">
        {SOMBRAS.map(s => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={s.id === sid}
            className={`tr-aid__pill${s.id === sid ? ' is-active' : ''}`}
            onClick={() => setSid(s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>

      <motion.div
        key={active.id}
        className="tr-aid__cols"
        initial={reduced ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.2 }}
      >
        <div className="tr-aid__card">
          <h3>Función temporal en Israel (Sinaí)</h3>
          <p>{active.tipo}</p>
        </div>
        <div className="tr-aid__card tr-aid__card--accent">
          <h3>Cumplimiento y libertad en Cristo</h3>
          <p>{active.cumplimiento}</p>
        </div>
      </motion.div>
    </section>
  );
}

/* --------------------------------------------------------------------------
 * Cap. V — Auditoría filológica del «Nombre Sagrado»
 * -------------------------------------------------------------------------- */
const NOMBRES = [
  {
    id: 'jesus',
    label: 'Ἰησοῦς (Jesús)',
    mito: 'Etimología falsa: «viene de Zeus / Iesous = hijo de Zeus».',
    realidad: 'Transcripción judía oficial en la Septuaginta desde el siglo III a. C. para Yeshúa / Yehoshúa («YHWH salva»); presente en osarios judíos del siglo I y en He 4:8 para Josué.'
  },
  {
    id: 'theos',
    label: 'Θεός (Dios)',
    mito: 'Etimología falsa: «Theós es otra pronunciación del demonio Zeus».',
    realidad: 'Raíz indoeuropea distinta (*dʰh₁s-ó-, lo sagrado). Los apóstoles judíos usaron Θεός >1.300 veces para Elohim, incluyendo el Shemá de Dt 6:4 en Marcos 12:29.'
  },
  {
    id: 'pneuma',
    label: 'Πνεῦμα (Espíritu)',
    mito: 'Falacia anacrónica: «pneuma significa aire de un neumático o viento hediondo».',
    realidad: 'Equivalente exacto del hebreo ר֫וּחַ (rúaj: viento, aliento, espíritu). Juan 4:24 y Hechos 15:28 lo emplean en el texto griego inspirado.'
  },
  {
    id: 'kyrios',
    label: 'Κύριος (Señor)',
    mito: 'Acusación: «título pagano que usurpó el nombre sagrado YHWH».',
    realidad: 'En Romanos 10:9-13 y Hebreos 1:10, los apóstoles traducen explícitamente YHWH (Joel 2:32; Sal 102:25) como Κύριος aplicándolo a Cristo.'
  }
];

function AidNombreSagrado({ reduced }) {
  const [nid, setNid] = useState('jesus');
  const active = NOMBRES.find(n => n.id === nid) || NOMBRES[0];

  return (
    <section className="tr-aid" aria-label="Auditoría filológica de términos griegos atacados">
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">Filología griega y LXX · Cap. V</p>
          <h2 className="tr-aid__title">Desmonte de las falsas etimologías del «Nombre Sagrado»</h2>
        </div>
        <span className="tr-aid__badge">Codex Sinaiticus · LXX</span>
      </div>

      <div className="tr-aid__pills" role="tablist" aria-label="Elegir término griego">
        {NOMBRES.map(n => (
          <button
            key={n.id}
            type="button"
            role="tab"
            aria-selected={n.id === nid}
            className={`tr-aid__pill${n.id === nid ? ' is-active' : ''}`}
            onClick={() => setNid(n.id)}
          >
            {n.label}
          </button>
        ))}
      </div>

      <motion.div
        key={active.id}
        className="tr-aid__cols"
        initial={reduced ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.2 }}
      >
        <div className="tr-aid__card">
          <h3>Mitos de folletos modernos</h3>
          <p>{active.mito}</p>
        </div>
        <div className="tr-aid__card tr-aid__card--accent">
          <h3>Evidencia manuscrita y lingüística</h3>
          <p>{active.realidad}</p>
        </div>
      </motion.div>
    </section>
  );
}

/* --------------------------------------------------------------------------
 * Cap. VI — Radar de Romanos 14: Libertad vs. Legalismo vs. Cábala
 * -------------------------------------------------------------------------- */
const RADAR_CASOS = [
  {
    id: 'libertad',
    label: 'Convicción personal (Ro 14)',
    estado: 'Permitido en libertad',
    desc: 'Un creyente recuerda Pésaj como trasfondo bíblico o prefiere abstenerse de cierto alimento ante Dios, sin juzgar ni presionar a nadie (Ro 14:1-6, 22).'
  },
  {
    id: 'legalismo',
    label: 'Imposición de Torá / Dos Casas',
    estado: 'Error judaizante (Gá 2–5)',
    desc: 'Enseñar que los gentiles son «Casa de Efraín» obligada a guardar Shabat, fiestas o kashrut para santificarse o evitar el juicio es volver bajo esclavitud (Ef 2:14-16).'
  },
  {
    id: 'cabala',
    label: 'Guematría y Cábala medieval',
    estado: 'Sincretismo ajeno al canon',
    desc: 'Introducir árbol sefirótico, ascenso de almas o cálculos místicos de letras (origen siglos XII–XIII en España/Francia) viola Col 2:8, 18 y 1 Ti 1:4.'
  }
];

function AidRadar({ reduced }) {
  const [rid, setRid] = useState('libertad');
  const active = RADAR_CASOS.find(r => r.id === rid) || RADAR_CASOS[0];

  return (
    <section className="tr-aid" aria-label="Criterio pastoral y discernimiento doctrinal">
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">Discernimiento pastoral · Cap. VI</p>
          <h2 className="tr-aid__title">Radar bíblico: Libertad cristiana vs. Judaísmo legalista vs. Cábala</h2>
        </div>
        <span className="tr-aid__badge">{active.estado}</span>
      </div>

      <div className="tr-aid__pills" role="tablist" aria-label="Elegir escenario pastoral">
        {RADAR_CASOS.map(r => (
          <button
            key={r.id}
            type="button"
            role="tab"
            aria-selected={r.id === rid}
            className={`tr-aid__pill${r.id === rid ? ' is-active' : ''}`}
            onClick={() => setRid(r.id)}
          >
            {r.label}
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
        <p className="tr-aid__lead">{active.desc}</p>
      </motion.div>
    </section>
  );
}

export default function JudaizantesMotionAid({ aidType }) {
  const reduced = useReducedMotion();
  switch (aidType) {
    case 'anatomia-raices-hebreas':
      return <AidAnatomia reduced={reduced} />;
    case 'tora-pacto-y-ley-de-cristo':
      return <AidToraLey reduced={reduced} />;
    case 'galatas-hechos-15-y-pablo':
      return <AidHechos15 reduced={reduced} />;
    case 'sabado-fiestas-y-dieta':
      return <AidSombras reduced={reduced} />;
    case 'nombre-sagrado-y-griego-nt':
      return <AidNombreSagrado reduced={reduced} />;
    case 'dos-casas-cabala-y-libertad':
      return <AidRadar reduced={reduced} />;
    default:
      return null;
  }
}
