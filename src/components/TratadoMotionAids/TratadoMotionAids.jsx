import { useId, useState } from 'react';
import { motion } from 'motion/react';

import './TratadoMotionAids.css';

/* --------------------------------------------------------------------------
 * Cap. I — Las 6 dimensiones de la «Ley de Dios» (Wellum) + Sinaí vs. Cristo
 * -------------------------------------------------------------------------- */
const SIX_DIMENSIONS = [
  {
    id: 'dios',
    label: '1. Dios mismo',
    statute: 'Eterno e inmutable',
    text: 'La fuente última de lo justo no es un código flotando fuera de Dios, sino su propia naturaleza santa y justa (Lv 19:2; Ro 3:25-26).',
    continuity: 'Permanente en todo pacto: Dios nunca ordena algo contrario a su carácter.'
  },
  {
    id: 'moral',
    label: '2. Moral creacional',
    statute: 'Escrita en la conciencia',
    text: 'Exigencia universal impresa en todo portador de la imagen divina desde Edén (Gn 1:26-27; Ro 1:18-32; 2:14-15), antes de existir Israel o Moisés.',
    continuity: 'Ratificada y profundizada en Cristo bajo la Ley del amor.'
  },
  {
    id: 'positiva',
    label: '3. Ley positiva',
    statute: 'Ligada a cada pacto',
    text: 'Mandatos instituidos por revelación especial para una etapa histórica concreta: el árbol de Edén, la circuncisión de Gn 17, la dieta de Lv 11 o la señal del sábado (Éx 31:13).',
    continuity: 'Varía por autoridad divina cuando un nuevo pacto sucede al anterior.'
  },
  {
    id: 'escritura',
    label: '4. Toda Escritura',
    statute: 'Canon inspirado',
    text: 'Designa la Palabra escrita completa («la Ley y los Profetas», Lc 24:44; 2 Ti 3:15-17). Toda la Escritura es autoritativa para instruirnos hoy.',
    continuity: 'Se aplica cristológicamente según la ubicación pactual de cada texto.'
  },
  {
    id: 'mosaica',
    label: '5. Pacto Mosaico',
    statute: 'Unidad del Sinaí',
    text: 'Paquete constitucional indivisible entregado a Israel sobre la base del sacerdocio levítico (Gá 3:17-25; He 7:11). Sirvió como ayo custodial hasta la venida del Mesías.',
    continuity: 'Cumplido y caducado como pacto vinculante (He 7:12; 8:13; Ro 10:4).'
  },
  {
    id: 'cristo',
    label: '6. Ley de Cristo',
    statute: 'Nuevo Pacto vigente',
    text: 'Legislación del Rey-Sacerdote resucitado escrita por el Espíritu en el corazón (Gá 6:2; 1 Co 9:21; Jn 13:34), que asume la moralidad creacional sin el yugo de Moisés.',
    continuity: 'Norma presente y perpetua de toda la Iglesia transnacional.'
  }
];

const COVENANT_AXIS = [
  { id: 'mediador', label: 'Mediador', sinai: 'Moisés, siervo fiel en la casa (He 3:5)', cristo: 'Cristo, Hijo soberano sobre la casa (He 3:6; Mt 28:20)' },
  { id: 'sacerdocio', label: 'Sacerdocio', sinai: 'Levítico-aarónico mortal (He 7:11, 23)', cristo: 'Melquisedec eterno e indestructible (He 7:12, 16)' },
  { id: 'norma', label: 'Forma de la ley', sinai: 'Tablas externas y 613 preceptos nacionales', cristo: 'Amor cruciforme (Gá 6:2) + moralidad creacional' },
  { id: 'poder', label: 'Agente', sinai: 'Letra que señala y condena el pecado (2 Co 3:7)', cristo: 'Espíritu Santo que vivifica y graba en el corazón (Ro 8:2-4)' }
];

function AidDimensiones() {
  const [dimId, setDimId] = useState('cristo');
  const [axis, setAxis] = useState('mediador');
  const activeDim = SIX_DIMENSIONS.find(d => d.id === dimId) || SIX_DIMENSIONS[0];
  const activeAxis = COVENANT_AXIS.find(a => a.id === axis) || COVENANT_AXIS[0];

  return (
    <section className="tr-aid" aria-label="Las seis dimensiones bíblicas de la Ley de Dios y el contraste pactual">
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">Mapa conceptual interactivo · Cap. I</p>
          <h2 className="tr-aid__title">Seis sentidos bíblicos de «Ley de Dios» (Wellum) y contraste pactual</h2>
        </div>
        <span className="tr-aid__badge">{activeDim.statute}</span>
      </div>

      <div className="tr-aid__pills" role="tablist" aria-label="Elegir dimensión bíblica de la ley">
        {SIX_DIMENSIONS.map(d => (
          <button
            key={d.id}
            type="button"
            role="tab"
            aria-selected={d.id === dimId}
            className={`tr-aid__pill${d.id === dimId ? ' is-active' : ''}`}
            onClick={() => setDimId(d.id)}
          >
            {d.label}
          </button>
        ))}
      </div>

      <motion.div
        key={activeDim.id}
        className="tr-aid__stage"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        <p className="tr-aid__lead">{activeDim.text}</p>
        <p className="tr-aid__subnote">
          <strong>Estatuto en Cristo:</strong> {activeDim.continuity}
        </p>

        <div className="tr-aid__subpills" role="group" aria-label="Comparar ejes entre Sinaí y Nuevo Pacto">
          {COVENANT_AXIS.map(a => (
            <button
              key={a.id}
              type="button"
              className={`tr-aid__mini${a.id === axis ? ' is-active' : ''}`}
              aria-pressed={a.id === axis}
              onClick={() => setAxis(a.id)}
            >
              {a.label}
            </button>
          ))}
        </div>

        <div className="tr-aid__dual">
          <div className="tr-aid__box">
            <span>Pacto del Sinaí (Moisés)</span>
            <p>{activeAxis.sinai}</p>
          </div>
          <div className="tr-aid__box tr-aid__box--accent">
            <span>Nuevo Pacto (Ley de Cristo)</span>
            <p>{activeAxis.cristo}</p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

/* --------------------------------------------------------------------------
 * Cap. II — Anatomía morfológica interactiva de Gálatas 6:2 + báros vs. phortíon
 * -------------------------------------------------------------------------- */
const GAL62_TOKENS = [
  {
    id: 'allelon',
    greek: 'Ἀλλήλων',
    translit: 'Allēlōn',
    gloss: 'los unos de los otros',
    parsing: 'Pronombre recíproco · Genitivo plural',
    role: 'Antepuesto por énfasis al objeto directo: la carga fraterna es responsabilidad compartida dentro del cuerpo.'
  },
  {
    id: 'tabare',
    greek: 'τὰ βάρη',
    translit: 'ta barē',
    gloss: 'las cargas pesadas',
    parsing: 'Artículo + Sustantivo neutro (βάρος) · Acusativo plural',
    role: 'Pesos graves o abrumadores (caídas, pruebas, miseria) que superan la fuerza individual, a diferencia de la mochila personal (φορτίον, 6:5).'
  },
  {
    id: 'bastazete',
    greek: 'βαστάζετε',
    translit: 'bastazete',
    gloss: 'llevad continuamente',
    parsing: 'Presente activo imperativo · 2.ª pers. plural (א*: βαϲταϲετε)',
    role: 'Mandato de hábito sostenido en la comunidad: el corrector ca del Sinaiticus confirma el presente imperativo de acción continua.'
  },
  {
    id: 'anaplerosete',
    greek: 'καὶ οὕτως ἀναπληρώσετε',
    translit: 'kai houtōs anaplērōsete',
    gloss: 'y así llenaréis hasta el colmo',
    parsing: 'Adverbio de modo + ἀναπληρόω · Futuro activo indicativo (א: aor. imp.)',
    role: 'El compuesto ἀνά + πληρόω indica dar ejecución cabal e íntegra sin déficit mediante el amor mutuo.'
  },
  {
    id: 'tonnomon',
    greek: 'τὸν νόμον τοῦ Χριστοῦ',
    translit: 'ton nomon tou Christou',
    gloss: 'la ley de Cristo',
    parsing: 'Acusativo sing. masc. + Genitivo de autoría y cualidad',
    role: 'La norma legislativa promulgada por Cristo como Mediador y caracterizada por su entrega sacrificial en la cruz.'
  }
];

function AidGalatas62() {
  const [selected, setSelected] = useState('tabare');
  const tok = GAL62_TOKENS.find(t => t.id === selected) || GAL62_TOKENS[0];

  return (
    <section className="tr-aid" aria-label="Anatomía morfológica interactiva de Gálatas 6:2">
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">Morfología interactiva · Codex Sinaiticus f. 280v</p>
          <h2 className="tr-aid__title">Pulsa cada bloque griego de Gálatas 6:2 para ver su función sintáctica</h2>
        </div>
        <span className="tr-aid__badge">{tok.translit}</span>
      </div>

      <div className="tr-aid__tokens" role="tablist" aria-label="Palabras griegas de Gálatas 6:2">
        {GAL62_TOKENS.map(t => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={t.id === selected}
            className={`tr-aid__token${t.id === selected ? ' is-active' : ''}`}
            onClick={() => setSelected(t.id)}
          >
            <strong lang="el">{t.greek}</strong>
            <span>{t.gloss}</span>
          </button>
        ))}
      </div>

      <motion.div
        key={tok.id}
        className="tr-aid__stage"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
      >
        <p className="tr-aid__parse">{tok.parsing}</p>
        <p className="tr-aid__lead">{tok.role}</p>

        <div className="tr-aid__dual">
          <div className="tr-aid__box tr-aid__box--accent">
            <span>Gálatas 6:2 · βάρος (báros)</span>
            <p>Peso abrumador que derriba al hermano aislado; manda llevarlo entre todos.</p>
          </div>
          <div className="tr-aid__box">
            <span>Gálatas 6:5 · φορτίον (phortíon)</span>
            <p>Mochila o encargo personal ante el juicio de Dios; cada uno responde por su obra.</p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

/* --------------------------------------------------------------------------
 * Cap. III — Matriz de los 4 estados legales de 1 Corintios 9:20-21
 * -------------------------------------------------------------------------- */
const COR_STATES = [
  {
    id: 'hypo',
    greek: 'ὑπὸ νόμον',
    title: '1. Bajo la ley (v. 20a)',
    who: 'Judíos e israelitas bajo la tutela jurídica del Sinaí',
    paul: 'Pablo se adapta externamente en costumbres culturales neutras solo por compasión misionera («como bajo la ley»).',
    proof: 'La preposición ὑπό + acusativo indica sujeción jurisdiccional bajo el código mosaico.'
  },
  {
    id: 'mehypo',
    greek: 'μὴ ὢν αὐτὸς ὑπὸ νόμον',
    title: '2. No bajo la ley (v. 20b)',
    who: 'El propio Pablo como apóstol judío en Cristo (conservado en א, B, P46)',
    paul: 'Declaración explícita de exención personal respecto a la Torá como código obligatorio.',
    proof: 'Siendo hebreo de hebreos, Pablo afirma en presente continuo que ya no está bajo la ley de Moisés.'
  },
  {
    id: 'anomos',
    greek: 'ἄνομος (θεοῦ)',
    title: '3. Sin ley vs. impío (v. 21a-b)',
    who: 'Gentiles que nunca recibieron el Sinaí (v. 21a) vs. rebelde moral ante Dios (v. 21b)',
    paul: 'Pablo convive con gentiles sin exigir ritos mosaicos («como sin-ley»), pero niega tajantemente ser un rebelde ante Dios.',
    proof: 'El doble uso de ἄνομος separa no tener Torá mosaica (lícito) de rechazar la autoridad moral de Dios (prohibido).'
  },
  {
    id: 'ennomos',
    greek: 'ἔννομος Χριστοῦ',
    title: '4. Dentro de la ley de Cristo (v. 21c)',
    who: 'Todo creyente (judío o gentil) en el Nuevo Pacto',
    paul: 'Posición jurídica real de Pablo: no vive bajo Moisés (v. 20), sino «en-leyado» bajo la autoridad del Mesías.',
    proof: 'Si «ley de Cristo» equivaliera a «ley de Moisés», Pablo se contradiría en la misma frase.'
  }
];

function AidCorintios921() {
  const [stateId, setStateId] = useState('ennomos');
  const active = COR_STATES.find(s => s.id === stateId) || COR_STATES[0];

  return (
    <section className="tr-aid" aria-label="Matriz de los cuatro estados legales de 1 Corintios 9:20-21">
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">Prueba lógico-gramatical · Codex Sinaiticus f. 270r</p>
          <h2 className="tr-aid__title">Los cuatro estados legales de 1 Corintios 9:20–21</h2>
        </div>
        <span className="tr-aid__badge" lang="el">{active.greek}</span>
      </div>

      <div className="tr-aid__grid4" role="tablist" aria-label="Estados legales en 1 Corintios 9:20-21">
        {COR_STATES.map(s => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={s.id === stateId}
            className={`tr-aid__quad${s.id === stateId ? ' is-active' : ''}`}
            onClick={() => setStateId(s.id)}
          >
            <strong lang="el">{s.greek}</strong>
            <span>{s.title}</span>
          </button>
        ))}
      </div>

      <motion.div
        key={active.id}
        className="tr-aid__stage"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
      >
        <p className="tr-aid__parse">{active.who}</p>
        <p className="tr-aid__lead">{active.paul}</p>
        <p className="tr-aid__subnote">
          <strong>Consecuencia lógica:</strong> {active.proof}
        </p>
      </motion.div>
    </section>
  );
}

/* --------------------------------------------------------------------------
 * Cap. IV — Diagrama jurídico-temporal de Hebreos 7:12 y 8:13
 * -------------------------------------------------------------------------- */
const HEB_PHASES = [
  {
    id: 'jeremias',
    step: 'c. 600 a. C. · Jeremías 31:31',
    title: 'Sentencia profética de obsolescencia (πεπαλαίωκεν)',
    greek: 'ἐν τῷ λέγειν Καινὴν πεπαλαίωκεν τὴν πρώτην',
    desc: 'Con el tiempo perfecto indicativo πεπαλαίωκεν, Hebreos 8:13 señala que al prometer Dios un pacto cualitativamente «Nuevo», declaró desde ese instante jurídicamente anticuado al pacto del Sinaí.'
  },
  {
    id: 'cruz',
    step: 'c. 30 d. C. · Cruz y Ascensión',
    title: 'Cambio de sacerdocio y cambio de ley (μετάθεσις)',
    greek: 'μετατιθεμένης τῆς ἱερωσύνης ἐξ ἀνάγκης καὶ νόμου μετάθεσις',
    desc: 'La Torá se había promulgado sobre el sacerdocio levítico (νενομοθέτηται, 7:11). Al levantarse Cristo sacerdote según Melquisedec («vida indestructible», 7:16), el código anterior sufre anulación (ἀθέτησις, 7:18) y el Nuevo Pacto queda promulgado sobre mejores promesas (8:6).'
  },
  {
    id: 'setenta',
    step: '70 d. C. · Ruina del Templo',
    title: 'Desaparición histórica visible (ἐγγὺς ἀφανισμοῦ)',
    greek: 'τὸ δὲ παλαιούμενον καὶ γηράσκον ἐγγὺς ἀφανισμοῦ',
    desc: 'Al redactarse Hebreos, el culto herodiano agonizaba «cerca de desaparecer por completo» (ἀφανισμός). La destrucción de Jerusalén borró de facto los altares y genealogías levíticas, sellando la irreversibilidad del Nuevo Pacto.'
  }
];

function AidHebreos() {
  const [phaseId, setPhaseId] = useState('cruz');
  const active = HEB_PHASES.find(p => p.id === phaseId) || HEB_PHASES[0];

  return (
    <section className="tr-aid" aria-label="Diagrama jurídico-temporal de Hebreos 7:12 y 8:13">
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">Línea jurídico-temporal · Codex Sinaiticus f. 290v</p>
          <h2 className="tr-aid__title">Del sacerdocio levítico a Melquisedec: cómo caduca el Antiguo Pacto</h2>
        </div>
        <span className="tr-aid__badge">{active.step}</span>
      </div>

      <div className="tr-aid__pills" role="tablist" aria-label="Fases de Hebreos 7:12 y 8:13">
        {HEB_PHASES.map(p => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={p.id === phaseId}
            className={`tr-aid__pill${p.id === phaseId ? ' is-active' : ''}`}
            onClick={() => setPhaseId(p.id)}
          >
            {p.step}
          </button>
        ))}
      </div>

      <motion.div
        key={active.id}
        className="tr-aid__stage"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
      >
        <p className="tr-aid__parse" lang="el">{active.greek}</p>
        <h3 className="tr-aid__subh">{active.title}</h3>
        <p className="tr-aid__lead">{active.desc}</p>
      </motion.div>
    </section>
  );
}

/* --------------------------------------------------------------------------
 * Cap. V — Conmutador de Antítesis (Mateo 5:21-48) + 2 Corintios 3:6-11
 * -------------------------------------------------------------------------- */
const ANTITHESES = [
  {
    id: 'homicidio',
    label: 'Ira y homicidio',
    oldRef: 'Éxodo 20:13 (Mt 5:21)',
    oldRule: '«Fue dicho a los antiguos: No matarás; el que mate será culpable ante el juicio.»',
    newRule: '«Pero YO os digo que todo el que se enoje contra su hermano…» Cristo penetra la raíz del corazón por encima de un tribunal civil.'
  },
  {
    id: 'divorcio',
    label: 'Carta de divorcio',
    oldRef: 'Deuteronomio 24:1 (Mt 5:31-32)',
    oldRule: '«Fue dicho: Cualquiera que repudie a su mujer, dele carta de divorcio.»',
    newRule: '«Pero YO os digo…» Cristo revoca la concesión civil mosaica dada por dureza de corazón (Mt 19:8) y restaura el diseño creacional.'
  },
  {
    id: 'juramentos',
    label: 'Juramentos',
    oldRef: 'Levítico 19:12 / Nm 30:2 (Mt 5:33-37)',
    oldRule: '«Fue dicho a los antiguos: No perjurarás, sino cumplirás al Señor tus juramentos.»',
    newRule: '«Pero YO os digo: No juréis en ninguna manera; sea vuestro hablar: Sí, sí; No, no.» Reforma directa del régimen legal anterior.'
  },
  {
    id: 'talion',
    label: 'Ley del talión',
    oldRef: 'Éxodo 21:24 / Lv 24:20 (Mt 5:38-42)',
    oldRule: '«Oísteis que fue dicho: Ojo por ojo, y diente por diente.»',
    newRule: '«Pero YO os digo: No resistáis al que es malo.» Sustituye la proporcionalidad punitiva mosaica por la ética cruciforme del Reino.'
  }
];

function AidAntitesis() {
  const [itemId, setItemId] = useState('divorcio');
  const active = ANTITHESES.find(a => a.id === itemId) || ANTITHESES[0];

  return (
    <section className="tr-aid" aria-label="Conmutador de las antítesis de Mateo 5 y 2 Corintios 3">
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">Autoridad legislativa del Mesías · Mateo 5:21–48 & 2 Co 3:7–11</p>
          <h2 className="tr-aid__title">«Fue dicho a los antiguos… pero YO os digo»</h2>
        </div>
        <span className="tr-aid__badge">{active.oldRef}</span>
      </div>

      <div className="tr-aid__pills" role="tablist" aria-label="Seleccionar antítesis de Mateo 5">
        {ANTITHESES.map(a => (
          <button
            key={a.id}
            type="button"
            role="tab"
            aria-selected={a.id === itemId}
            className={`tr-aid__pill${a.id === itemId ? ' is-active' : ''}`}
            onClick={() => setItemId(a.id)}
          >
            {a.label}
          </button>
        ))}
      </div>

      <motion.div
        key={active.id}
        className="tr-aid__stage"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
      >
        <div className="tr-aid__dual">
          <div className="tr-aid__box">
            <span>Texto antiguo (ἐρρέθη τοῖς ἀρχαίοις)</span>
            <p>{active.oldRule}</p>
          </div>
          <div className="tr-aid__box tr-aid__box--accent">
            <span>Legislación de Cristo (ἐγὼ δὲ λέγω ὑμῖν)</span>
            <p>{active.newRule}</p>
          </div>
        </div>
        <p className="tr-aid__subnote">
          <strong>2 Corintios 3:7, 11:</strong> Incluso la gloria grabada en piedras (τὸ καταργούμενον) cede paso al ministerio permanente del Espíritu (τὸ μένον).
        </p>
      </motion.div>
    </section>
  );
}

/* --------------------------------------------------------------------------
 * Cap. VI — Línea cronológica interactiva de la Nova Lex (siglos I–XVII)
 * -------------------------------------------------------------------------- */
const NOVALEX_STEPS = [
  {
    id: 'bernabe',
    era: 'c. 70–130 d. C.',
    author: 'Epístola de Bernabé (2:6; 9:4; 15:8)',
    formula: 'ὁ καινὸς νόμος τοῦ Κυρίου ἡμῶν Ἰησοῦ Χριστοῦ',
    point: 'Acuña explícitamente «la nueva ley de nuestro Señor Jesucristo, libre del yugo de la necesidad», declarando abolidos sacrificios, circuncisión carnal y sábado frente al día octavo.'
  },
  {
    id: 'ignacio',
    era: 'c. 110 d. C.',
    author: 'Ignacio de Antioquía (Magn. 8–10; Filad. 6:1)',
    formula: '«Si vivimos según la ley judía, confesamos no haber recibido la gracia»',
    point: 'En la propia Antioquía de Hechos 15, declara incompatible profesar a Cristo y judaizar, atestiguando la observancia del Día del Señor.'
  },
  {
    id: 'justino',
    era: 'c. 155–160 d. C.',
    author: 'Justino Mártir (Diálogo con Trifón 11, 18, 43)',
    formula: '«Como ley eterna y última nos ha sido dado Cristo mismo»',
    point: 'Expone ante Trifón que la ley de Horeb fue temporal por la dureza del corazón, mientras los patriarcas previos agradaron a Dios sin sábado ni circuncisión.'
  },
  {
    id: 'ireneo',
    era: 'c. 180 d. C.',
    author: 'Ireneo de Lyon (Adv. Haer. III.12.14; IV.13–16)',
    formula: '«El nuevo pacto de libertad» · Preceptos naturales vs. servidumbre',
    point: 'Refutando a marcionitas y ebionitas, enseña que Cristo amplió los preceptos naturales de la creación y abrogó las leyes de servidumbre mosaica.'
  },
  {
    id: 'turrettini',
    era: '1687 (Reforma)',
    author: 'François Turrettini (Inst. I, Q. III · Disp. VIII § XXIX)',
    formula: 'Ley natural en la conciencia · Tres tiempos de las ceremonias',
    point: 'Sistematiza la herencia apostólica y patrística distinguiendo la ley moral universal de las ceremonias mosaicas muertas tras la cruz y perniciosas tras el 70 d. C.'
  }
];

function AidNovaLex() {
  const [stepId, setStepId] = useState('bernabe');
  const active = NOVALEX_STEPS.find(s => s.id === stepId) || NOVALEX_STEPS[0];

  return (
    <section className="tr-aid" aria-label="Línea cronológica de la Nova Lex en la Iglesia antigua">
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">Recepción histórica continua · Siglos I–XVII</p>
          <h2 className="tr-aid__title">Testigos de la «Nova Lex» (Nueva Ley de Cristo)</h2>
        </div>
        <span className="tr-aid__badge">{active.era}</span>
      </div>

      <div className="tr-aid__pills" role="tablist" aria-label="Seleccionar testigo histórico de la Nova Lex">
        {NOVALEX_STEPS.map(s => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={s.id === stepId}
            className={`tr-aid__pill${s.id === stepId ? ' is-active' : ''}`}
            onClick={() => setStepId(s.id)}
          >
            {s.era}
          </button>
        ))}
      </div>

      <motion.div
        key={active.id}
        className="tr-aid__stage"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
      >
        <p className="tr-aid__parse">{active.author}</p>
        <h3 className="tr-aid__subh">{active.formula}</h3>
        <p className="tr-aid__lead">{active.point}</p>
      </motion.div>
    </section>
  );
}

/* --------------------------------------------------------------------------
 * Versión didáctica simplificada para /estudio/04-doctrinas--la-ley-de-cristo/
 * -------------------------------------------------------------------------- */
const EVERYDAY_ANALOGIES = [
  {
    id: 'constitucion',
    label: '1. Nueva Constitución',
    greek: 'Hebreos 7:12 (cambio de ley)',
    everyday: 'Cuando un país promulga una nueva Constitución, las leyes contra el robo o el homicidio siguen ahí —pero las obedeces porque están en la Constitución nueva bajo el Rey actual, no porque siga vigente la antigua.',
    bible: 'No obedecemos porque Moisés nos gobierne desde el Sinaí, sino porque Cristo nuestro Rey y Sacerdote heredó y promulgó su voluntad en el Nuevo Pacto.'
  },
  {
    id: 'mochila',
    label: '2. Roca vs. Mochila',
    greek: 'Gálatas 6:2 (báros) y 6:5 (phortíon)',
    everyday: 'Cada soldado o estudiante lleva su propia mochila diaria (phortíon: tus deberes diarios ante Dios), pero nadie puede cargar solo una roca o viga caída (báros: una crisis, duelo o caída grave).',
    bible: 'Cumplimos la Ley de Cristo cuando dejamos de señalar con reglas externas y ayudamos a levantar la roca aplastante que hoy aplasta a nuestro hermano.'
  },
  {
    id: 'tutor',
    label: '3. Tutor escolar',
    greek: 'Gálatas 3:24–25 (ayo / pedagogo)',
    everyday: 'Un tutor acompaña al niño de la mano para protegerlo camino al colegio; pero cuando el hijo cumple la mayoría de edad y entra a la universidad, el tutor ya terminó su trabajo.',
    bible: 'La Ley de Moisés fue ese tutor necesario hasta que vino Cristo. Querer volver bajo ese tutor siendo hijos adultos es olvidar nuestra madurez en Cristo.'
  },
  {
    id: 'brujula',
    label: '4. Cartel vs. Corazón',
    greek: '2 Corintios 3:3–6 (Espíritu vs. piedra)',
    everyday: 'Un letrero de piedra en la calle puede decirte «No pises el césped» o multarte si fallas, pero nunca te da fuerzas ni deseos de cuidar el jardín. En cambio, amar tu propio hogar transforma cómo vives.',
    bible: 'En la Ley de Cristo, el Espíritu Santo no deja las órdenes solo afuera: transforma el corazón para amar a Dios y servir al prójimo con gozo real.'
  }
];

export function LeyDeCristoAnalogias() {
  const titleId = useId();
  const [activeId, setActiveId] = useState('constitucion');
  const active = EVERYDAY_ANALOGIES.find(a => a.id === activeId) || EVERYDAY_ANALOGIES[0];

  return (
    <section className="tr-aid tr-aid--companion" aria-labelledby={titleId}>
      <div className="tr-aid__head">
        <div>
          <p className="tr-aid__eyebrow">Guía visual en palabras cotidianas</p>
          <h2 id={titleId} className="tr-aid__title">
            Cuatro imágenes de la vida diaria para entender la Ley de Cristo
          </h2>
        </div>
        <span className="tr-aid__badge">{active.greek}</span>
      </div>

      <div className="tr-aid__pills" role="tablist" aria-label="Elegir analogía cotidiana">
        {EVERYDAY_ANALOGIES.map(item => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === activeId}
            className={`tr-aid__pill${item.id === activeId ? ' is-active' : ''}`}
            onClick={() => setActiveId(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <motion.div
        key={active.id}
        className="tr-aid__stage"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
      >
        <div className="tr-aid__dual">
          <div className="tr-aid__box">
            <span>En la vida diaria</span>
            <p>{active.everyday}</p>
          </div>
          <div className="tr-aid__box tr-aid__box--accent">
            <span>En el Evangelio</span>
            <p>{active.bible}</p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

export default function TratadoMotionAid({ aidType }) {
  if (aidType === 'dimensiones') return <AidDimensiones />;
  if (aidType === 'galatas') return <AidGalatas62 />;
  if (aidType === 'corintios') return <AidCorintios921 />;
  if (aidType === 'hebreos') return <AidHebreos />;
  if (aidType === 'antitesis') return <AidAntitesis />;
  if (aidType === 'novalex') return <AidNovaLex />;
  return null;
}
