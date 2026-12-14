import { useEffect, useId, useRef, useState } from 'react';
import gsap from 'gsap';

import './ConcilioMotionAids.css';

/* -------------------------------------------------------------------------- */
/* Datos: Ruta del Concilio (2.5D), Cronología, Textos, Apologética, Padres  */
/* -------------------------------------------------------------------------- */

const ROUTE_STOPS = [
  {
    id: 'cesarea',
    x: 526,
    y: 332,
    labelX: 492,
    labelY: 332,
    anchor: 'end',
    shortLabel: 'Cesarea',
    label: 'Cesarea Marítima (Preludio)',
    ref: 'Hch 10:1–48 · 11:18 · 15:7',
    phase: 'ida',
    summary:
      'Puerto romano donde Dios derramó el Espíritu Santo sobre Cornelio y su casa incircuncisa años antes del Concilio. Pedro evocará este precedente decisivo ante la asamblea de Jerusalén (Hch 15:7–9).'
  },
  {
    id: 'antioquia',
    x: 618,
    y: 168,
    labelX: 654,
    labelY: 164,
    anchor: 'start',
    shortLabel: 'Antioquía',
    label: 'Antioquía de Siria (Crisis y Regreso)',
    ref: 'Hch 11:20–26 · 15:1–2, 30–35 · Gál 2:11–14',
    phase: 'ida',
    summary:
      'Primera iglesia mixta de judíos y gentiles (donde se llamó «cristianos» a los discípulos). Aquí irrumpen los agitadores de Judea, ocurre la tensión de mesa en Gálatas 2 y se recibe con júbilo la carta apostólica.'
  },
  {
    id: 'fenicia',
    x: 560,
    y: 266,
    labelX: 598,
    labelY: 262,
    anchor: 'start',
    shortLabel: 'Fenicia y Samaria',
    label: 'Fenicia y Samaria (Tránsito)',
    ref: 'Hch 15:3',
    phase: 'ida',
    summary:
      'En su descenso por la calzada costera e interior rumbo a Jerusalén, Pablo y Bernabé anuncian la conversión de los gentiles, causando «gran gozo a todos los hermanos» antes de la asamblea.'
  },
  {
    id: 'jerusalen',
    x: 572,
    y: 378,
    labelX: 610,
    labelY: 382,
    anchor: 'start',
    shortLabel: 'Jerusalén',
    label: 'Jerusalén (El Concilio)',
    ref: 'Hch 15:4–29 · Gál 2:1–10',
    phase: 'ida',
    summary:
      'Apóstoles, ancianos y la congregación discernieron juntos bajo la Escritura: Pedro recuerda a «Simeón» / Cesarea, Jacobo interpreta Amós 9:11–12 y el Decreto fija las 4 cláusulas del ger (Lv 17–18) sin imponer la Ley mosaica.'
  },
  {
    id: 'cilicia',
    x: 472,
    y: 120,
    labelX: 472,
    labelY: 158,
    anchor: 'middle',
    shortLabel: 'Tarso y Cilicia',
    label: 'Siria, Tarso y Puertas Cilicias',
    ref: 'Hch 15:23, 41',
    phase: 'decreto',
    summary:
      'Tras regresar el Decreto a Antioquía (Hch 15:30), Pablo y Silas rodean el golfo por tierra hacia Siria y Cilicia (patria de Pablo en Tarso), cruzando los Montes Tauro por las Puertas Cilicias.'
  },
  {
    id: 'galacia',
    x: 288,
    y: 80,
    labelX: 288,
    labelY: 42,
    anchor: 'middle',
    shortLabel: 'Galacia del Sur',
    label: 'Derbe, Listra e Iconio (Galacia)',
    ref: 'Hch 16:1–4',
    phase: 'decreto',
    summary:
      'En las iglesias fundadas en el primer viaje misionero (c. 46–48 d. C.), Pablo, Silas y Timoteo entregan las ordenanzas acordadas por los apóstoles y ancianos de Jerusalén (Hch 16:4), consolidando la libertad gentil.'
  }
];

const PATRISTIC_MAP_NODES = [
  {
    id: 'jerusalen',
    x: 684,
    y: 344,
    labelX: 684,
    labelY: 392,
    anchor: 'middle',
    tradition: 'ambas',
    title: 'Jerusalén (c. 48–49 d. C.)',
    witnesses: 'Hechos 15:19–29 · 21:25',
    text: 'Sede del Concilio Apostólico. Emite el Decreto original con 4 abstenciones (idolatría, sangre, lo estrangulado y porneia) como carta magna de exención de la Torá mosaica para los gentiles.'
  },
  {
    id: 'antioquia',
    x: 676,
    y: 222,
    labelX: 708,
    labelY: 224,
    anchor: 'start',
    tradition: 'oriental',
    title: 'Antioquía de Siria (c. 70–110 d. C.)',
    witnesses: 'Didajé 6:2–3 · Ignacio (Magn. 8–10; Philad. 6)',
    text: 'Primera iglesia gentil mixta destinataria de la epístola. Tanto la Didajé como Ignacio confirman la abstención estricta de idolotitos sin yugo ceremonial mosaico («es absurdo profesar a Jesucristo y judaizar»).'
  },
  {
    id: 'efeso',
    x: 492,
    y: 214,
    labelX: 462,
    labelY: 220,
    anchor: 'end',
    tradition: 'oriental',
    title: 'Éfeso y Asia Menor (c. 95–160 d. C.)',
    witnesses: 'Apocalipsis 2:14, 20 · Justino Mártir',
    text: 'En Pérgamo y Tiatira (Ap 2), Cristo reprende exactamente las transgresiones de eidōlothyta y porneia. Justino (Diálogo con Trifón 34–35, ambientado en Éfeso) defiende la exención del sábado y la circuncisión.'
  },
  {
    id: 'constantinopla',
    x: 504,
    y: 120,
    labelX: 504,
    labelY: 74,
    anchor: 'middle',
    tradition: 'oriental',
    title: 'Constantinopla (c. 400 d. C.)',
    witnesses: 'Juan Crisóstomo, Homilías sobre Hechos 32–33',
    text: 'La síntesis madura antioquena proclama desde la capital imperial que Jacobo retiró el «yugo intolerable de la Ley» para salvar por la sola gracia, leyendo Hch 15:21 como caridad pastoral junto a la sinagoga.'
  },
  {
    id: 'alejandria',
    x: 576,
    y: 358,
    labelX: 544,
    labelY: 364,
    anchor: 'end',
    tradition: 'oriental',
    title: 'Alejandría (c. 190–248 d. C.)',
    witnesses: 'Clemente (Ped. II.1) · Orígenes (C. Cels. VIII.29) · Codex Sinaiticus (א)',
    text: 'Conserva íntegras las 4 cláusulas (incluyendo πνικτός, animales estrangulados). Orígenes explica contra Celso que los cristianos rechazan la sangre y lo ahogado para romper todo culto demoníaco sin sujetarse a Lv 11.'
  },
  {
    id: 'cartago',
    x: 274,
    y: 288,
    labelX: 274,
    labelY: 338,
    anchor: 'middle',
    tradition: 'occidental',
    title: 'Cartago (c. 197–220 d. C.)',
    witnesses: 'Tertuliano, Apologeticum 9.13 · De Pudicitia 12',
    text: 'En el Norte de África testimonia primero la práctica literal contra sangre y animales estrangulados (suffocatis) y posteriormente la lectura moral occidental en tres pecados capitales (idolatría, adulterio, sangre).'
  },
  {
    id: 'lyon',
    x: 126,
    y: 92,
    labelX: 126,
    labelY: 144,
    anchor: 'middle',
    tradition: 'occidental',
    title: 'Lyon y Viena, Galia (177–180 d. C.)',
    witnesses: 'Mártir Bíblis (Eusebio HE 5.1.26) · Ireneo (Adv. Haer. III.12.14; IV.13–16)',
    text: 'En 177 d. C. la mártir Bíblis refuta la calumnia de canibalismo apelando a la prohibición de sangre animal (Hch 15:29); Ireneo usa el Texto Occidental (3 cláusulas + Regla de Oro) contra gnósticos y judaizantes.'
  }
];

const CRONO_MODELS = {
  sur: {
    id: 'sur',
    label: 'Gálatas del Sur (Gál 2 = Hch 11:30)',
    scholars: 'Bauckham, Bennema, Bruce (maduro), Ramsay, Keener',
    verdict:
      'Explica por qué Pablo no menciona todavía el Decreto en Gálatas: escribió Gálatas antes de Hechos 15, y el conflicto de Antioquía (Gál 2:11–14) fue el detonante inmediato del Concilio.',
    steps: [
      { year: 'c. 36 d. C.', ref: 'Hch 9:26–30 · Gál 1:18', title: '1.ª visita: Conoce a Pedro y Jacobo (15 días)' },
      { year: 'c. 46 d. C.', ref: 'Hch 11:27–30 · Gál 2:1–10', title: '2.ª visita: Colecta por el hambre y reunión privada con las columnas' },
      { year: 'c. 48 d. C.', ref: 'Gál 2:11–14 · Hch 15:1', title: 'Incidente en Antioquía y carta a los Gálatas (antes del Concilio)' },
      { year: 'c. 48–49 d. C.', ref: 'Hch 15:2–29', title: '3.ª visita: Concilio de Jerusalén y promulgación del Decreto' }
    ]
  },
  norte: {
    id: 'norte',
    label: 'Modelo Clásico (Gál 2 = Hch 15)',
    scholars: 'Robertson, Lightfoot, Guzik, Swain',
    verdict:
      'Identifica Gálatas 2:1–10 con la entrevista privada paralela a Hechos 15:4–6; el incidente de Antioquía ocurrió después sobre la comunión social de mesa no tratada en detalle por el Decreto.',
    steps: [
      { year: 'c. 36 d. C.', ref: 'Hch 9:26–30 · Gál 1:18', title: '1.ª visita: Presentación tras Damasco y Arabia' },
      { year: 'c. 46 d. C.', ref: 'Hch 11:27–30', title: 'Visita de socorro (solo ante los ancianos; no citada en Gálatas)' },
      { year: 'c. 48–49 d. C.', ref: 'Hch 15:1–29 · Gál 2:1–10', title: 'Concilio de Jerusalén (privado en Gál 2:2 + pleno en Hch 15:6)' },
      { year: 'c. 49 d. C.', ref: 'Gál 2:11–14', title: 'Incidente posterior en Antioquía sobre la comunión de mesa judío-gentil' }
    ]
  }
};

const SINAITICUS_READINGS = [
  {
    verse: 'Hch 15:1',
    folio: 'Quire 87, Folio 8r/8v (Escriba A)',
    diplomatic: '…ε‹α› μη περιτμηθητε τω §0εθνι τω μωϋϲεωϲ ου δυναϲθαι ϲωθηναι',
    variant: 'εθνι (mano original *) → εθι [ἔθει, «costumbre/rito»] (corrector)',
    note: 'Condición de tercera clase con negación categórica: los agitadores convertían el rito mosaico en requisito salvífico indispensable.'
  },
  {
    verse: 'Hch 15:10',
    folio: 'Quire 87, Folio 8r (margen S1)',
    diplomatic: '…νυν ουν τι πιραζετε τ‹ο› ‹θν› επιθειναι [ζυγον] επι τον τραχηλον τ‹ω› μαθητων…',
    variant: 'Omisión accidental de ζυγόν en primera mano (*); restituida al margen por S1',
    note: 'El relativo masculino ὃν («el cual») exigía precisamente ζυγόν («yugo»), término que Pedro usa en paralelo con Gálatas 5:1 para rechazar la imposición de la Ley.'
  },
  {
    verse: 'Hch 15:14 y 15:18',
    folio: 'Quire 87, Folio 8r/8v',
    diplomatic: 'ϲυ μεων εξηγηϲατο… (15:14) · γνωϲτα απ αιωνοϲ · (15:18)',
    variant: 'En v. 14 Jacobo cita a Simón Pedro («Simeón»); v. 18 trae solo 3 palabras en Sinaiticus frente a la expansión bizantina tardía',
    note: 'Corrobora la fidelidad semítica del discurso de Jacobo citando a Pedro y muestra el texto alejandrino temprano libre de adiciones explicativas.'
  },
  {
    verse: 'Hch 15:20 y 15:29',
    folio: 'Alejandrino (א A B) vs. Occidental (D)',
    diplomatic: '…του απεχεϲθαι των αλιϲγηματων τ‹ω› ειδωλων και τηϲ πορνιαϲ και του πνικτου και του αιματοϲ',
    variant: 'Sinaiticus conserva πνικτοῦ (en v. 29 ca corrige πνικτων→πνικτου); D, Ireneo y Tertuliano (Pud.) lo omiten',
    note: 'Las 4 cláusulas íntegras del Sinaiticus en Hch 15:29 siguen 1:1 la secuencia progresiva de Levítico 17–18.'
  },
  {
    verse: 'Hch 15:21 y 15:28',
    folio: 'Quire 87, Folio 8v (S1 y ca)',
    diplomatic: 'μωυϲηϲ γαρ… τουϲ κηρυϲϲονταϲ §0αυτου εχει… (v. 21) · πλην τουτων [των] επαναγκαιϲ (v. 28)',
    variant: 'v. 21: αυτου (*) → αυτον (S1); regido por γάρ («porque»). v. 28: corrector ca inserta των delante de επαναγκαιϲ',
    note: 'La conjunción γάρ fundamenta por qué las 4 abstenciones evitan el escándalo en ciudades con sinagogas; no manda aprender la Torá cada sábado.'
  }
];

const LEV17_MATRIX = [
  {
    num: '01',
    greek: 'ἀλισγήματα / εἰδωλόθυτα',
    label: 'Contaminaciones e idolotitos',
    levRef: 'Lv 17:7–9',
    hebrew: 'וּמִן־הַגֵּר אֲשֶׁר־יָגוּר בְּתוֹכָם',
    meaning: 'Prohibición absoluta de sacrificios a demonios o ingestión participativa en altares paganos, aplicada al israelita y al extranjero residente (ger).'
  },
  {
    num: '02',
    greek: 'αἷμα (haima)',
    label: 'Consumo de sangre',
    levRef: 'Lv 17:10–12',
    hebrew: 'וְהַגֵּר הַגָּר בְּתוֹכְכֶם לֹא־יֹאכַל דָּם',
    meaning: 'Veto explícito a comer sangre, basado teológicamente en que la vida (nephesh) habita en la sangre (v. 11) y rige por igual para Israel y el ger.'
  },
  {
    num: '03',
    greek: 'πνικτός (pniktos)',
    label: 'Animales estrangulados',
    levRef: 'Lv 17:13–15',
    hebrew: 'בָּאֶזְרָח וּבַגֵּר (nevelah / terefah)',
    meaning: 'Proscripción de caza no desangrada ni animales muertos por sí mismos sin escurrir la sangre al suelo; evita la contaminación ritual compartida.'
  },
  {
    num: '04',
    greek: 'πορνεία (porneia)',
    label: 'Inmoralidad sexual (arayot)',
    levRef: 'Lv 18:6–26',
    hebrew: 'הָאֶזְרָח וְהַגֵּר הַגָּר בְּתוֹכְכֶם',
    meaning: 'Código completo de pureza sexual e incesto (Lv 18) cuyo incumplimiento contaminó la tierra y explícitamente obligaba al extranjero residente.'
  }
];

const RAICES_OBJECTIONS = [
  {
    id: 'gar',
    short: '1. Hch 15:21 («cada sábado»)',
    claim: '«Al decir que Moisés se lee cada sábado en las sinagogas, Jacobo esperaba que los gentiles fueran aprendiendo toda la Ley poco a poco.»',
    keyTerm: 'Μωϋσῆς γάρ... («Porque Moisés...»)',
    refutation:
      'La conjunción causal γάρ («porque») mira hacia atrás (v. 20), no hacia un programa de estudio futuro. Además, la carta oficial enviada a Antioquía (vv. 23–29) jamás manda asistir a la sinagoga el sábado ni aprender el resto de la Torá, y declara que con esas 4 abstenciones «harán bien» (εὖ πράξετε). La presencia sinagogal de Moisés explica por qué estas 4 normas del ger evitan ofender la conciencia judía.'
  },
  {
    id: 'baros',
    short: '2. Hch 15:5 vs 15:28 (Torá escrita)',
    claim: '«El Concilio trató solo la salvación por gracia o la tradición oral farisaica (halajá), pero la Torá escrita sigue obligando para santificación.»',
    keyTerm: 'τηρεῖν τὸν νόμον Μωϋσέως / μηδὲν πλέον βάρος',
    refutation:
      'Hechos 15:5 exige circuncidar (mandato escrito en Gn 17 / Lv 12) y guardar «la Ley de Moisés», frase que en todo Lucas–Hechos designa el Pentateuco escrito (Lc 24:44; Hch 13:39; 28:23). El decreto responde directamente: «no imponeros ninguna carga (βάρος) más que estas cosas necesarias» (v. 28). Si el sábado, las fiestas o el kashrut fuesen obligatorios para santificación, los apóstoles habrían llamado a la voluntad de Dios un «yugo» insoportable (v. 10).'
  },
  {
    id: 'cierre',
    short: '3. «Mínimo para principiantes»',
    claim: '«Las cuatro prohibiciones de Hechos 15:20 eran solo el primer escalón catequético antes de guardar todo el pacto mosaico.»',
    keyTerm: 'Cierre halájico del ger + Amós 9:12',
    refutation:
      'En el derecho bíblico del Segundo Templo no existía un estatus gradual intermedio: o el gentil se circuncidaba como prosélito quedando obligado a TODA la Torá (Gál 5:3), o permanecía incircunciso como extranjero residente (ger) bajo las cláusulas exactas de Levítico 17–18 («en medio de ellos»). Exigirle más anulaba Amós 9:12: las naciones llevan el nombre de Dios como naciones.'
  },
  {
    id: 'ef2',
    short: '4. Ef 2:12 y Lv 24:22 («ya eres Israel»)',
    claim: '«En Cristo ya eres ciudadano de Israel (Ef 2:12, 19), y Dios dio una misma ley para el natural y el extranjero (Lv 24:22): ¡guarda Levítico 11!»',
    keyTerm: 'Ef 2:15 (κατήργησεν τὸν νόμον...) · Dt 14:21',
    refutation:
      'Quienes citan Efesios 2:12 omiten Efesios 2:14–15: Cristo hizo de ambos pueblos uno «aboliendo en su carne la ley de los mandamientos expresados en ordenanzas» para crear un «solo y nuevo hombre». Y Levítico 24:22 pertenece al derecho penal (blasfemia y ley del talión), NO a la dieta: Deuteronomio 14:21 dice literalmente al israelita respecto a animales inmundos «dáselo al extranjero… porque tú eres un pueblo santo», probando que Lv 11 separaba a Israel de los gentiles.'
  },
  {
    id: 'jesus',
    short: '5. «Jesús no comió cerdo» / Mc 7 / 1 Ti 4',
    claim: '«Debemos andar como Jesús anduvo (1 Jn 2:6); en Mc 7 solo discutían lavarse las manos, y llamarlo abolido sería decir que Levítico 11 es doctrina de demonios (1 Ti 4:3) o invitar a apostasía (Dt 13).»',
    keyTerm: 'Gál 4:4–5 · Mc 7:15 · Ro 14:14 (koinón) · Gál 5:11',
    refutation:
      '1) Jesús nació «sujeto a la ley» para redimir a los que estaban bajo la ley (Gál 4:4–5); imitar su ejemplo moral (Jn 13:34; 1 Jn 2:7) no implica imitar su papel redentor ni su condición de carpintero galileo célibe bajo el Sinaí. 2) Aun concediendo que el contexto de Mc 7:1–5 es Netilat Yadayim (e incluso frente al debate sobre καθαρίζων), Jesús sienta el principio universal en Mc 7:15: la comida no entra al corazón (confirmado con autoridad apostólica en Ro 14:14 y 1 Co 10:25–27). 3) 1 Ti 4:1–5 no llama maligno al Antiguo Pacto, sino a doctrinas ascéticas que prohíben en el Nuevo Pacto alimentos que Dios ya purificó (como la serpiente de bronce de 2 R 18:4). 4) En Gál 5:11 Pablo pregunta irónicamente «si yo aún predicara la circuncisión, ¿por qué padezco persecución?» para negar precisamente que él la predique.'
  },
  {
    id: 'abraham',
    short: '6. Abraham (Gn 26:5), olam y Shabat',
    claim: '«Abraham guardó las torot antes de Moisés; el Shabat es pacto perpetuo (olam, Éx 31:16); y Hechos 20:7 solo fue una cena judía tras salir el Shabat (Motzei Shabat).»',
    keyTerm: 'Gn 18:8 · b. Yoma 28b · 1 Co 7:19 · Col 2:16–17',
    refutation:
      '1) Si Gn 26:5 significara el código completo del Sinaí, Abraham lo habría quebrantado al servir carne con leche y yogur (Gn 18:8) y casarse con su media hermana (Gn 20:12 vs Lv 18:9); el propio Talmud (b. Yoma 28b) discute que nadie derivaba la halajá sinaítica completa de Abraham. 2) Argumento tu quoque sobre olam («perpetuo»): Éx 29:9, Éx 27:21 y Lv 16:34 también son «estatutos perpetuos» ligados al templo levítico (He 7:12; 8:13); si no sacrificas hoy, ya aplicas una distinción pactual. 3) Aunque Hch 20:7 admite debate sobre tarde/noche (Motzei Shabat), la libertad del sábado descansa en la enseñanza explícita de Col 2:16–17, Ro 14:5–6, 2 Co 3:7–11, 1 Co 7:19 y el culto del «día del Señor» en 1 Co 16:2, Ap 1:10, Didajé 14:1 e Ignacio (Magnesios 9:1).'
  }
];

const PATRISTIC_MILESTONES = [
  {
    year: 'c. 48–49 d. C.',
    author: 'Concilio de Jerusalén',
    work: 'Hechos 15:19–29',
    text: 'Los apóstoles y ancianos eximen a los gentiles de la circuncisión y de la Ley de Moisés, fijando solo las 4 prohibiciones necesarias (idolatría, sangre, lo ahogado y porneia).'
  },
  {
    year: 'c. 70–110 d. C.',
    author: 'Didajé 6:2–3',
    work: 'Enseñanza de los Doce Apóstoles',
    text: '«Acerca de la comida, lleva lo que puedas; pero abstente en extremo de lo sacrificado a los ídolos (εἰδωλοθύτου)». Libertad dietética unida al rechazo cúltico del decreto.'
  },
  {
    year: 'c. 95 d. C.',
    author: 'Apocalipsis 2:14, 20',
    work: 'Cartas a Pérgamo y Tiatira',
    text: 'Testigo intra-canónico más temprano fuera de Hechos: el Señor resucitado reprende en Asia Menor precisamente el comer cosas sacrificadas a los ídolos (εἰδωλόθυτα) y cometer porneia, sin exigir circuncisión ni Torá mosaica (2:24: «no os impondré otra carga» / βάρος).'
  },
  {
    year: 'c. 110 d. C.',
    author: 'Ignacio de Antioquía',
    work: 'Magnesios 8:1; 10:3',
    text: 'Desde la propia iglesia donde nació la crisis: «Si todavía vivimos conforme al judaísmo, confesamos que no hemos recibido la gracia. Es absurdo profesar a Jesucristo y judaizar».'
  },
  {
    year: 'c. 155–160 d. C.',
    author: 'Justino Mártir',
    work: 'Diálogo con Trifón 11, 34–35',
    text: 'Defiende ante el rabino Trifón que los gentiles viven bajo el Nuevo Pacto sin sábados ni circuncisión, prefiriendo el martirio antes que comer alimentos ofrecidos a ídolos.'
  },
  {
    year: '177 d. C.',
    author: 'Mártires de Viena y Lyon',
    work: 'Eusebio, Hist. Ecl. V.1.26',
    text: 'La mártir Bíblis refuta la calumnia de infanticidio: «¿Cómo habrían de devorar niños quienes ni siquiera tienen lícito comer sangre de animales irracionales?».'
  },
  {
    year: 'c. 180 d. C.',
    author: 'Ireneo de Lyon',
    work: 'Adv. Haer. III.12.14 · IV.13–16',
    text: 'Cita Hechos 15 (en su lectura occidental) para demostrar la unidad del Dios único y distinguir el Decálogo moral eterno frente al yugo ceremonial temporal.'
  },
  {
    year: 'c. 197–220 d. C.',
    author: 'Tertuliano de Cartago',
    work: 'Apologeticum 9.13 · Pud. 12',
    text: 'Atestigua en África que los cristianos rechazan consumir sangre y carnes estranguladas (suffocatis), y luego destaca la fuerza moral contra idolatría, adulterio y sangre.'
  },
  {
    year: 'c. 248 d. C.',
    author: 'Orígenes de Alejandría',
    work: 'Contra Celso VIII.29–30',
    text: 'Explica el texto alejandrino íntegro de Hch 15:28–29: evitar lo estrangulado e idolotitos rompe todo vínculo con los demonios sin someter al creyente a Levítico 11.'
  },
  {
    year: 'c. 400 d. C.',
    author: 'Juan Crisóstomo y Agustín',
    work: 'Hom. Hechos 32–33 · Contra Fausto 32.13',
    text: 'Crisóstomo destaca el equilibrio pastoral entre la libertad respecto de la Torá y el respeto de Hch 15:21; Agustín explica el carácter temporal de la abstención dietética como puente entre judíos y gentiles.'
  }
];

const ECCLESIOLOGY_VIEWS = [
  {
    id: 'autoridad',
    short: '1. Autoridad conciliar y colegialidad (Hch 15)',
    rows: [
      {
        title: 'Modelo bíblico en Hechos 15 (colegiado y escritural)',
        badge: 'Hch 15:6, 15, 22, 28',
        detail:
          'Pedro aporta el testimonio del Espíritu, Pablo y Bernabé narran los hechos entre gentiles, Jacobo preside y articula la síntesis final desde Amós 9:11–12 («por lo cual yo juzgo», ἐγὼ κρίνω), y la decisión se promulga con consentimiento de «los apóstoles y los ancianos, con toda la iglesia» (v. 22). No es decreto papal unilateral ni congregacionalismo aislado.'
      },
      {
        title: 'Contraste con el primado papal romano',
        badge: 'Gál 2:11–14 · Hch 15:13–22',
        detail:
          'Pedro mismo fue reprensible en Antioquía cuando vaciló en la mesa (Gál 2:11–14), habló en el concilio como testigo entre pares (v. 7) y quien formuló la resolución halájica fue Jacobo, no Pedro (cf. Scott Swain).'
      },
      {
        title: 'Confirmación pastoral enviada por escrito y emisarios',
        badge: 'Hch 15:22–33 · 16:4',
        detail:
          'La unidad no dependió de un documento abstracto sino de portadores autorizados de Jerusalén (Judas Barsabás y Silas, profetas que alentaron a los hermanos en Antioquía) junto a Pablo y Bernabé.'
      }
    ]
  },
  {
    id: 'vigencia',
    short: '2. Vigencia hoy de las cuatro prohibiciones',
    rows: [
      {
        title: 'Consenso unánime sobre idolatría y porneia',
        badge: 'Permanente en toda época',
        detail:
          'La abstención de culto/participación idolátrica consciente (1 Co 10:14–22) y de toda inmoralidad sexual (1 Ts 4:3–7; Ap 2:14, 20) es exigencia moral permanente e innegociable del Nuevo Pacto.'
      },
      {
        title: 'Sangre y estrangulado: Lectura prudencial / transitoria (Occidente y Reforma)',
        badge: 'Agustín, Contra Fausto 32.13 · 1 Co 10:25',
        detail:
          'Mientras duró el puente socio-religioso entre cristianos de la sinagoga y gentiles, observar la prohibición dietética evitaba el escándalo (Hch 15:21); desvanecido ese contexto y bajo la regla paulina («de todo lo que se vende en la carnicería, comed», 1 Co 10:25–29; Ro 14:14), deja de obligar ritualmente, subsistiendo la ley de caridad.'
      },
      {
        title: 'Sangre y estrangulado: Lectura literal continua (Oriente)',
        badge: 'Cánones Apostólicos 63 · Quinisexto c. 67',
        detail:
          'La tradición bizantina/ortodoxa (siguiendo también el eco de Gn 9:4, Bíblis en Lyon y Tertuliano Apol. 9.13) conserva formalmente en sus cánones disciplinares la abstención de comer sangre.'
      }
    ]
  }
];

/* -------------------------------------------------------------------------- */
/* Maquetas Arquitectónicas 2.5D Isométricas en SVG                           */
/* -------------------------------------------------------------------------- */

function Monument25D({ type, x, y, active }) {
  const scale = active ? 1.12 : 1;
  return (
    <g
      className={`cma-monument${active ? ' is-selected' : ''}`}
      transform={`translate(${x}, ${y}) scale(${scale})`}
    >
      {/* Sombra proyectada en el terreno */}
      <ellipse cx="2" cy="8" rx="18" ry="6.5" className="cma-shadow" />
      <circle cx="0" cy="0" r={active ? 19 : 13} className="cma-stop-halo" />

      {type === 'jerusalen' && (
        <g className="cma-bldg">
          {/* Explanada 2.5D del Monte del Templo */}
          <polygon points="-19,2 0,-6 19,2 0,10" className="cma-bldg-top" />
          <polygon points="-19,2 0,10 0,15 -19,7" className="cma-bldg-left" />
          <polygon points="0,10 19,2 19,7 0,15" className="cma-bldg-right" />
          {/* Santuario central elevado */}
          <polygon points="-8,-4 0,-8 8,-4 0,0" className="cma-bldg-roof" />
          <polygon points="-8,-4 0,0 0,7 -8,3" className="cma-bldg-left" />
          <polygon points="0,0 8,-4 8,3 0,7" className="cma-bldg-gold" />
          <rect x="-2" y="-12" width="4" height="6" rx="1" className="cma-bldg-gold" />
        </g>
      )}

      {type === 'antioquia' && (
        <g className="cma-bldg">
          {/* Columnata imperial + arco sobre el Orontes */}
          <polygon points="-15,1 0,-5 15,1 0,7" className="cma-bldg-top" />
          <polygon points="-15,1 0,7 0,11 -15,5" className="cma-bldg-left" />
          <polygon points="0,7 15,1 15,5 0,11" className="cma-bldg-right" />
          <polygon points="-9,-9 3,-14 11,-10 -1,-5" className="cma-bldg-roof" />
          <rect x="-8" y="-8" width="12" height="10" className="cma-bldg-gold" />
          <rect x="-4" y="-5" width="4" height="7" className="cma-bldg-door" />
        </g>
      )}

      {type === 'cesarea' && (
        <g className="cma-bldg">
          {/* Muelle curvo + Faro herodiano 2.5D */}
          <path d="M -16 3 Q 0 -3 15 4" fill="none" stroke="var(--cma-accent)" strokeWidth="3.5" strokeLinecap="round" />
          <polygon points="-4,-14 2,-16 6,-13 0,-10" className="cma-bldg-roof" />
          <polygon points="-4,-14 0,-10 0,5 -4,3" className="cma-bldg-left" />
          <polygon points="0,-10 6,-13 6,3 0,5" className="cma-bldg-gold" />
          <circle cx="1" cy="-16" r="2.2" className="cma-beacon" />
        </g>
      )}

      {type === 'fenicia' && (
        <g className="cma-bldg">
          {/* Torre amurallada fenicia + puerta */}
          <polygon points="-11,-4 0,-9 11,-4 0,1" className="cma-bldg-roof" />
          <polygon points="-11,-4 0,1 0,9 -11,4" className="cma-bldg-left" />
          <polygon points="0,1 11,-4 11,4 0,9" className="cma-bldg-right" />
          <rect x="-2" y="-12" width="4" height="4" className="cma-bldg-gold" />
        </g>
      )}

      {type === 'cilicia' && (
        <g className="cma-bldg">
          {/* Arco urbano de Tarso y desfiladero fortificado */}
          <polygon points="-13,0 0,-5 13,0 0,6" className="cma-bldg-top" />
          <polygon points="-10,-9 0,-13 10,-9 0,-5" className="cma-bldg-roof" />
          <polygon points="-10,-9 0,-5 0,4 -10,0" className="cma-bldg-left" />
          <polygon points="0,-5 10,-9 10,0 0,4" className="cma-bldg-gold" />
          <rect x="-3" y="-3" width="5" height="6" className="cma-bldg-door" />
        </g>
      )}

      {type === 'galacia' && (
        <g className="cma-bldg">
          {/* Pórtico helenístico de Galacia del Sur */}
          <polygon points="-14,-3 0,-11 14,-3" className="cma-bldg-gold" />
          <polygon points="-12,-3 0,-3 0,6 -12,4" className="cma-bldg-left" />
          <polygon points="0,-3 12,-3 12,4 0,6" className="cma-bldg-right" />
          <line x1="-7" y1="-3" x2="-7" y2="5" stroke="var(--folio-bg)" strokeWidth="1.4" />
          <line x1="0" y1="-3" x2="0" y2="5" stroke="var(--folio-bg)" strokeWidth="1.4" />
          <line x1="7" y1="-3" x2="7" y2="5" stroke="var(--folio-bg)" strokeWidth="1.4" />
        </g>
      )}

      {type === 'efeso' && (
        <g className="cma-bldg">
          {/* Biblioteca / Teatro efesio */}
          <polygon points="-13,-5 0,-11 13,-5 0,1" className="cma-bldg-roof" />
          <polygon points="-13,-5 0,1 0,8 -13,2" className="cma-bldg-left" />
          <polygon points="0,1 13,-5 13,2 0,8" className="cma-bldg-gold" />
        </g>
      )}

      {type === 'constantinopla' && (
        <g className="cma-bldg">
          {/* Basílica imperial abovedada */}
          <polygon points="-13,1 0,-5 13,1 0,7" className="cma-bldg-top" />
          <path d="M -8 -2 A 8 8 0 0 1 8 -2 Z" className="cma-bldg-gold" />
          <rect x="-1" y="-13" width="2" height="4" className="cma-bldg-gold" />
          <rect x="-3" y="-12" width="6" height="1.5" className="cma-bldg-gold" />
        </g>
      )}

      {type === 'alejandria' && (
        <g className="cma-bldg">
          {/* Faro de Alejandría escalonado */}
          <polygon points="-7,2 0,-2 7,2 0,6" className="cma-bldg-left" />
          <polygon points="-5,-9 0,-12 5,-9 0,-6" className="cma-bldg-roof" />
          <rect x="-4" y="-9" width="8" height="11" className="cma-bldg-gold" />
          <circle cx="0" cy="-14" r="2.4" className="cma-beacon" />
        </g>
      )}

      {type === 'cartago' && (
        <g className="cma-bldg">
          {/* Puerto circular púnico-romano */}
          <circle cx="0" cy="0" r="11" fill="none" stroke="var(--cma-accent)" strokeWidth="2.8" />
          <polygon points="-4,-6 0,-9 4,-6 0,-3" className="cma-bldg-gold" />
          <rect x="-3" y="-6" width="6" height="7" className="cma-bldg-right" />
        </g>
      )}

      {type === 'lyon' && (
        <g className="cma-bldg">
          {/* Anfiteatro galo-romano */}
          <ellipse cx="0" cy="-1" rx="13" ry="7.5" className="cma-bldg-top" />
          <ellipse cx="0" cy="-3" rx="8" ry="4.2" className="cma-bldg-door" />
        </g>
      )}

      <circle cx="0" cy="2" r={active ? 5.2 : 4} className="cma-stop-dot" />
    </g>
  );
}

function SvgPillLabel({ x, y, text, anchor = 'middle', active = false }) {
  const estW = Math.max(76, text.length * 6.9 + 20);
  const rx = anchor === 'start' ? x : anchor === 'end' ? x - estW : x - estW / 2;
  const ry = y - 12;
  const tx = rx + estW / 2;
  return (
    <g className={`cma-pill-group${active ? ' is-selected' : ''}`} pointerEvents="none">
      <rect
        x={rx}
        y={ry}
        width={estW}
        height="24"
        rx="12"
        className="cma-pill-bg"
      />
      <text x={tx} y={y + 3.5} textAnchor="middle" className="cma-pill-text">
        {text}
      </text>
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/* Mapa 2.5D Principal: Ruta del Concilio de Jerusalén                        */
/* -------------------------------------------------------------------------- */

function MapaConcilioJerusalen({ showLand = true }) {
  const uid = useId().replace(/:/g, '');
  const mapRef = useRef(null);
  const idaRef = useRef(null);
  const decRef = useRef(null);
  const [activeId, setActiveId] = useState('jerusalen');
  const [phase, setPhase] = useState('todas');
  const [eretzLayer, setEretzLayer] = useState(showLand);
  const [replay, setReplay] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !mapRef.current) return undefined;

    const ctx = gsap.context(() => {
      [idaRef.current, decRef.current].forEach((p, idx) => {
        if (!p || !p.getTotalLength) return;
        const len = p.getTotalLength();
        gsap.fromTo(
          p,
          { strokeDasharray: len, strokeDashoffset: len },
          {
            strokeDashoffset: 0,
            duration: 1.15,
            delay: idx * 0.25,
            ease: 'power2.out',
            onComplete: () => {
              if (idx === 1) gsap.set(p, { strokeDasharray: '7 5', strokeDashoffset: 0 });
            }
          }
        );
      });
      gsap.fromTo(
        '.cma-monument .cma-bldg',
        { opacity: 0.45, y: 6 },
        { opacity: 1, y: 0, duration: 0.42, stagger: 0.07, ease: 'back.out(1.4)', clearProps: 'transform' }
      );
    }, mapRef);
    return () => ctx.revert();
  }, [replay, phase]);

  const active = ROUTE_STOPS.find(s => s.id === activeId) || ROUTE_STOPS[3];
  const showIda = phase === 'todas' || phase === 'ida';
  const showDecreto = phase === 'todas' || phase === 'decreto';

  return (
    <section ref={mapRef} className="cma-box" aria-labelledby="cma-map-title">
      <header className="cma-head">
        <div>
          <span className="cma-eyebrow">Cartografía 2.5D isométrica animada</span>
          <h2 id="cma-map-title" className="cma-title">
            Ruta del Concilio de Jerusalén y Alcance del Decreto (Hch 10–16)
          </h2>
          <p className="cma-desc">
            Escenario topográfico 2.5D con estructuras arquitectónicas y rutas terrestres reales: preludio en Cesarea, crisis en Antioquía, sesión conciliar en Jerusalén y entrega del Decreto por Siria, Cilicia (Puertas Cilicias) y Galacia del Sur.
          </p>
        </div>
        <div className="cma-actions">
          <button
            type="button"
            className={`cma-btn${phase === 'todas' ? ' is-active' : ''}`}
            aria-pressed={phase === 'todas'}
            onClick={() => setPhase('todas')}
          >
            Todas las fases
          </button>
          <button
            type="button"
            className={`cma-btn${phase === 'ida' ? ' is-active' : ''}`}
            aria-pressed={phase === 'ida'}
            onClick={() => setPhase('ida')}
          >
            Fase 1 · Ida (Hch 15:2–4)
          </button>
          <button
            type="button"
            className={`cma-btn${phase === 'decreto' ? ' is-active' : ''}`}
            aria-pressed={phase === 'decreto'}
            onClick={() => setPhase('decreto')}
          >
            Fase 2 · Decreto (Hch 15:30–16:4)
          </button>
          <button
            type="button"
            className={`cma-btn${eretzLayer ? ' is-active' : ''}`}
            aria-pressed={eretzLayer}
            onClick={() => setEretzLayer(v => !v)}
          >
            {eretzLayer ? 'Ocultar Eretz Israel' : 'Ver Eretz Israel'}
          </button>
          <button type="button" className="cma-btn" onClick={() => setReplay(n => n + 1)}>
            Repetir trazo
          </button>
        </div>
      </header>

      <div className="cma-map-wrap">
        <svg
          viewBox="0 0 840 480"
          className="cma-map-svg"
          role="img"
          aria-label="Mapa 2.5D con edificios de Cesarea, Antioquía, Fenicia y Samaria, Jerusalén, Tarso y Galacia del Sur"
        >
          <defs>
            <linearGradient id={`sea-${uid}`} x1="0" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stopColor="var(--cma-sea-top)" />
              <stop offset="100%" stopColor="var(--cma-sea-bot)" />
            </linearGradient>
            <linearGradient id={`land-${uid}`} x1="0.2" y1="0" x2="0.9" y2="1">
              <stop offset="0%" stopColor="var(--cma-land-top)" />
              <stop offset="100%" stopColor="var(--cma-land-bot)" />
            </linearGradient>
            <marker id={`arr-gold-${uid}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
              <path d="M 1 1 L 8 5 L 1 9 z" fill="var(--cma-accent)" />
            </marker>
            <marker id={`arr-copper-${uid}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
              <path d="M 1 1 L 8 5 L 1 9 z" fill="var(--cma-route-2)" />
            </marker>
          </defs>

          {/* Mar Mediterráneo y batimetría */}
          <rect x="8" y="8" width="824" height="464" rx="14" fill={`url(#sea-${uid})`} stroke="var(--folio-border)" />
          <g className="cma-grid" strokeWidth="1" opacity="0.55">
            <line x1="8" y1="120" x2="832" y2="120" />
            <line x1="8" y1="240" x2="832" y2="240" />
            <line x1="8" y1="360" x2="832" y2="360" />
            <line x1="210" y1="8" x2="210" y2="472" />
            <line x1="420" y1="8" x2="420" y2="472" />
            <line x1="630" y1="8" x2="630" y2="472" />
          </g>
          {/* Ondas batimétricas sutiles */}
          <path d="M 48 390 Q 170 365 280 398 T 480 410" fill="none" className="cma-bathymetry" />
          <path d="M 35 280 Q 150 265 260 288" fill="none" className="cma-bathymetry" />

          {/* Placa 2.5D extruida del continente (Anatolia, Siria y Levante) */}
          <path
            d="M 136 86 Q 195 106 275 114 Q 375 126 472 132 Q 530 144 580 160 L 572 192 Q 554 240 546 290 Q 530 344 510 402 L 434 448 L 814 448 L 814 432 L 510 432 Q 532 375 546 318 Q 564 260 578 212 Q 594 172 606 146 Q 556 124 472 118 Q 375 112 275 100 Q 195 92 136 72 Z"
            className="cma-slab-edge"
          />
          <path
            d="M 136 22 L 814 22 L 814 432 L 456 432 Q 492 406 512 376 Q 528 332 544 282 Q 560 226 576 176 L 598 148 Q 552 130 472 122 Q 382 116 286 102 Q 202 92 136 72 Z"
            fill={`url(#land-${uid})`}
            stroke="var(--cma-accent)"
            strokeOpacity="0.32"
            strokeWidth="1.4"
          />

          {/* Chipre moldeada en 2.5D */}
          <path
            d="M 294 214 Q 348 232 414 212 L 444 196 L 444 205 L 414 222 Q 348 242 294 222 Z"
            className="cma-slab-edge"
          />
          <path
            d="M 294 214 Q 320 194 362 194 Q 394 198 416 198 L 446 186 L 422 208 Q 368 230 294 214 Z"
            fill={`url(#land-${uid})`}
            stroke="var(--cma-accent)"
            strokeOpacity="0.35"
            strokeWidth="1.3"
          />
          {/* Picos Troodos en Chipre */}
          <polygon points="348,210 364,199 380,210" className="cma-mountain" />
          <polygon points="364,199 374,210 380,210" className="cma-mountain-shade" />

          {/* Cordilleras 2.5D: Montes Tauro + Puertas Cilicias + Líbano + Judea */}
          <g className="cma-relief">
            {/* Montes Tauro (con brecha visible sobre Tarso = Puertas Cilicias) */}
            <polygon points="220,104 246,84 272,104" className="cma-mountain" />
            <polygon points="266,106 292,86 318,106" className="cma-mountain" />
            <polygon points="334,108 358,86 382,108" className="cma-mountain" />
            <polygon points="358,86 372,108 382,108" className="cma-mountain-shade" />
            {/* Puertas Cilicias paso entre 382 y 418 */}
            <polygon points="418,108 442,88 466,108" className="cma-mountain" />
            <polygon points="442,88 458,108 466,108" className="cma-mountain-shade" />

            {/* Montes del Líbano y Antilíbano */}
            <polygon points="586,250 602,228 618,250" className="cma-mountain" />
            <polygon points="602,228 612,250 618,250" className="cma-mountain-shade" />
            <polygon points="592,282 608,262 624,282" className="cma-mountain" />

            {/* Colinas de Judea */}
            <polygon points="546,374 560,356 574,374" className="cma-mountain" />
          </g>

          {/* Hidrografía real: Orontes + Galilea + Jordán + Mar Muerto */}
          <g className="cma-hydro">
            {/* Orontes pasando por Antioquía hacia Seleucia */}
            <path d="M 730 144 Q 670 156 618 168 Q 596 172 576 176" fill="none" stroke="var(--cma-water)" strokeWidth="2.2" />
            {/* Mar de Galilea, Jordán y Mar Muerto */}
            <ellipse cx="604" cy="306" rx="6.5" ry="9" className="cma-lake" />
            <path d="M 604 315 Q 600 338 602 362" fill="none" stroke="var(--cma-water)" strokeWidth="2.2" />
            <ellipse cx="602" cy="382" rx="7" ry="18" className="cma-lake" />
          </g>

          {/* Franja Eretz Israel ideal (Bockmuehl, p. 78) */}
          {eretzLayer && (
            <g>
              <path
                d="M 488 122 Q 666 118 712 192 Q 690 314 636 418 Q 528 424 514 334 Q 536 216 488 122 Z"
                className="cma-eretz"
              />
              <g transform="translate(650, 44)">
                <rect x="0" y="0" width="152" height="44" rx="8" className="cma-legend-box" />
                <text x="12" y="18" className="cma-eretz-label">Eretz Israel ideal (p. 78)</text>
                <text x="12" y="34" className="cma-region-sub">Siria y Judea en el ámbito halájico</text>
              </g>
            </g>
          )}

          {/* Nombres geográficos sin colisión con etiquetas de ciudad */}
          <text x="165" y="318" className="cma-water-label">MAR MEDITERRÁNEO</text>
          <text x="155" y="64" className="cma-region-label">ANATOLIA</text>
          <text x="364" y="250" textAnchor="middle" className="cma-region-label">Chipre (Hch 13:4; 15:39)</text>
          <text x="720" y="198" className="cma-region-label">SIRIA</text>

          {/* Brújula cartográfica 2.5D */}
          <g transform="translate(62, 422)" className="cma-compass" aria-hidden="true">
            <circle cx="0" cy="0" r="22" fill="none" stroke="var(--cma-accent)" strokeOpacity="0.45" strokeWidth="1" />
            <polygon points="0,-18 4,-4 0,-7 -4,-4" fill="var(--cma-accent)" />
            <polygon points="0,18 4,4 0,7 -4,4" fill="var(--folio-muted)" opacity="0.55" />
            <polygon points="18,0 4,4 7,0 4,-4" fill="var(--folio-muted)" opacity="0.55" />
            <polygon points="-18,0 -4,4 -7,0 -4,-4" fill="var(--folio-muted)" opacity="0.55" />
            <text x="0" y="-24" textAnchor="middle" className="cma-compass-n">N</text>
          </g>

          {/* Rutas históricamente exactas por fase */}
          {showIda && (
            <g>
              {/* Preludio Cesarea -> Jerusalén */}
              <path
                d="M 526 332 Q 548 354 572 378"
                fill="none"
                stroke="var(--cma-accent)"
                strokeOpacity="0.55"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
              {/* Fase 1: Antioquía -> Fenicia/Samaria -> Jerusalén */}
              <path
                ref={idaRef}
                d="M 618 168 Q 586 218 560 266 Q 560 322 572 378"
                fill="none"
                stroke="var(--cma-accent)"
                strokeWidth="3.4"
                strokeLinecap="round"
                markerEnd={`url(#arr-gold-${uid})`}
              />
            </g>
          )}

          {showDecreto && (
            <g>
              {/* Ramal de Bernabé y Marcos a Chipre (Hch 15:39) */}
              <path
                d="M 576 176 Q 512 184 444 190"
                fill="none"
                stroke="var(--cma-route-2)"
                strokeOpacity="0.7"
                strokeWidth="2"
                strokeDasharray="4 4"
                markerEnd={`url(#arr-copper-${uid})`}
              />
              {/* Fase 2: Jerusalén -> regreso a Antioquía -> Siria -> Tarso/Puertas Cilicias -> Galacia del Sur */}
              <path
                ref={decRef}
                d="M 572 378 Q 618 286 618 168 Q 608 144 584 138 Q 530 128 472 120 Q 416 98 392 98 Q 340 94 288 80"
                fill="none"
                stroke="var(--cma-route-2)"
                strokeWidth="3"
                strokeDasharray="7 5"
                strokeLinecap="round"
                markerEnd={`url(#arr-copper-${uid})`}
              />
            </g>
          )}

          {/* Monumentos 2.5D y etiquetas limpias sin colisiones */}
          {ROUTE_STOPS.map(stop => {
            const isSel = stop.id === active.id;
            return (
              <g
                key={stop.id}
                className="cma-stop-hit"
                onClick={() => setActiveId(stop.id)}
                role="button"
                tabIndex={0}
                aria-label={`${stop.label} (${stop.ref})`}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveId(stop.id);
                  }
                }}
              >
                <Monument25D type={stop.id} x={stop.x} y={stop.y} active={isSel} />
                <SvgPillLabel
                  x={stop.labelX}
                  y={stop.labelY}
                  text={stop.shortLabel}
                  anchor={stop.anchor}
                  active={isSel}
                />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="cma-stops-bar" role="tablist" aria-label="Etapas del mapa">
        {ROUTE_STOPS.map((stop, idx) => (
          <button
            key={stop.id}
            type="button"
            role="tab"
            aria-selected={stop.id === active.id}
            className={`cma-tab${stop.id === active.id ? ' is-active' : ''}`}
            onClick={() => setActiveId(stop.id)}
          >
            {idx + 1}. {stop.shortLabel}
          </button>
        ))}
      </div>

      <div className="cma-caption" aria-live="polite">
        <strong>{active.label}</strong> <span className="cma-ref">{active.ref}</span>
        <p>{active.summary}</p>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Mapa 2.5D Patrístico: Expansión del Decreto en el Mediterráneo (Cap. V)    */
/* -------------------------------------------------------------------------- */

function MapaPatristicoDecreto() {
  const uid = useId().replace(/:/g, '');
  const rootRef = useRef(null);
  const [activeId, setActiveId] = useState('jerusalen');
  const [tradFilter, setTradFilter] = useState('ambas');

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cma-pat-route',
        { opacity: 0.2 },
        { opacity: 0.9, duration: 0.55, stagger: 0.08, ease: 'power2.out' }
      );
    }, rootRef);
    return () => ctx.revert();
  }, [tradFilter]);

  const active = PATRISTIC_MAP_NODES.find(n => n.id === activeId) || PATRISTIC_MAP_NODES[0];
  const showEast = tradFilter === 'ambas' || tradFilter === 'oriental';
  const showWest = tradFilter === 'ambas' || tradFilter === 'occidental';

  return (
    <section ref={rootRef} className="cma-box" aria-labelledby="cma-patmap-title">
      <header className="cma-head">
        <div>
          <span className="cma-eyebrow">Geografía patrística 2.5D (Siglos I–IV)</span>
          <h2 id="cma-patmap-title" className="cma-title">
            Expansión del Decreto Apostólico por el Imperio Romano
          </h2>
          <p className="cma-desc">
            Contrasta los polos de la tradición Alejandrina/Oriental (4 cláusulas con πνικτός) y Occidental (3 cláusulas morales + Regla de Oro) desde Jerusalén hasta Galia y Constantinopla.
          </p>
        </div>
        <div className="cma-actions">
          <button
            type="button"
            className={`cma-btn${tradFilter === 'ambas' ? ' is-active' : ''}`}
            aria-pressed={tradFilter === 'ambas'}
            onClick={() => setTradFilter('ambas')}
          >
            Todas las tradiciones
          </button>
          <button
            type="button"
            className={`cma-btn${tradFilter === 'oriental' ? ' is-active' : ''}`}
            aria-pressed={tradFilter === 'oriental'}
            onClick={() => setTradFilter('oriental')}
          >
            Oriental / 4 cláusulas
          </button>
          <button
            type="button"
            className={`cma-btn${tradFilter === 'occidental' ? ' is-active' : ''}`}
            aria-pressed={tradFilter === 'occidental'}
            onClick={() => setTradFilter('occidental')}
          >
            Occidental / 3 cláusulas
          </button>
        </div>
      </header>

      <div className="cma-map-wrap">
        <svg
          viewBox="0 0 840 460"
          className="cma-map-svg"
          role="img"
          aria-label="Mapa 2.5D de recepción patrística del Concilio de Jerusalén desde Jerusalén hasta Antioquía, Éfeso, Alejandría, Cartago, Lyon y Constantinopla"
        >
          <defs>
            <linearGradient id={`psea-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--cma-sea-top)" />
              <stop offset="100%" stopColor="var(--cma-sea-bot)" />
            </linearGradient>
            <linearGradient id={`pland-${uid}`} x1="0" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stopColor="var(--cma-land-top)" />
              <stop offset="100%" stopColor="var(--cma-land-bot)" />
            </linearGradient>
          </defs>

          <rect x="8" y="8" width="824" height="444" rx="14" fill={`url(#psea-${uid})`} stroke="var(--folio-border)" />
          <g className="cma-grid" strokeWidth="1" opacity="0.45">
            <line x1="8" y1="150" x2="832" y2="150" />
            <line x1="8" y1="300" x2="832" y2="300" />
            <line x1="280" y1="8" x2="280" y2="452" />
            <line x1="560" y1="8" x2="560" y2="452" />
          </g>

          {/* Europa Occidental / Galia / Italia 2.5D */}
          <path
            d="M 38 148 Q 130 162 198 146 Q 238 184 268 176 L 318 142 Q 396 150 440 138 L 440 150 Q 396 164 318 156 L 268 190 Q 238 198 198 160 Q 130 176 38 162 Z"
            className="cma-slab-edge"
          />
          <path
            d="M 38 24 L 456 24 L 438 138 Q 372 146 318 142 L 268 176 Q 238 182 198 146 Q 130 162 38 148 Z"
            fill={`url(#pland-${uid})`}
            stroke="var(--cma-accent)"
            strokeOpacity="0.3"
          />

          {/* Tracia, Anatolia y Levante 2.5D */}
          <path
            d="M 468 142 L 606 164 L 680 186 L 664 266 L 668 380 L 814 380 L 814 394 L 660 394 L 656 272 L 668 196 L 602 174 L 468 154 Z"
            className="cma-slab-edge"
          />
          <path
            d="M 468 24 L 814 24 L 814 380 L 668 380 L 664 266 Q 668 214 680 186 Q 596 168 468 142 Z"
            fill={`url(#pland-${uid})`}
            stroke="var(--cma-accent)"
            strokeOpacity="0.3"
          />

          {/* Norte de África (Cartago y Alejandría) 2.5D */}
          <path
            d="M 38 286 Q 170 282 288 290 Q 398 318 520 330 Q 600 342 642 368 L 814 374 L 814 436 L 38 436 Z"
            fill={`url(#pland-${uid})`}
            stroke="var(--cma-accent)"
            strokeOpacity="0.3"
          />

          <text x="355" y="258" className="cma-water-label">MAR MEDITERRÁNEO</text>

          {/* Rutas de transmisión Oriental / Alejandrina (4 cláusulas) */}
          {showEast && (
            <g className="cma-pat-route">
              <path d="M 684 344 Q 682 280 676 222" fill="none" stroke="var(--cma-accent)" strokeWidth="2.8" />
              <path d="M 676 222 Q 588 200 492 214" fill="none" stroke="var(--cma-accent)" strokeWidth="2.6" />
              <path d="M 492 214 Q 496 168 504 120" fill="none" stroke="var(--cma-accent)" strokeWidth="2.6" />
              <path d="M 684 344 Q 630 356 576 358" fill="none" stroke="var(--cma-accent)" strokeWidth="2.8" />
            </g>
          )}

          {/* Rutas de transmisión Occidental (3 cláusulas / Regla de Oro) */}
          {showWest && (
            <g className="cma-pat-route">
              <path
                d="M 684 344 Q 478 292 274 288"
                fill="none"
                stroke="var(--cma-route-2)"
                strokeWidth="2.6"
                strokeDasharray="6 5"
              />
              <path
                d="M 274 288 Q 204 188 126 92"
                fill="none"
                stroke="var(--cma-route-2)"
                strokeWidth="2.6"
                strokeDasharray="6 5"
              />
              <path
                d="M 492 214 Q 312 162 126 92"
                fill="none"
                stroke="var(--cma-route-2)"
                strokeOpacity="0.65"
                strokeWidth="2"
                strokeDasharray="4 5"
              />
            </g>
          )}

          {/* Leyenda compacta en esquina superior izquierda */}
          <g transform="translate(36, 36)">
            <rect x="0" y="0" width="218" height="44" rx="8" className="cma-legend-box" />
            <line x1="12" y1="15" x2="36" y2="15" stroke="var(--cma-accent)" strokeWidth="3" />
            <text x="44" y="18" className="cma-region-sub">Oriental / Alejandrina (4 cláusulas)</text>
            <line x1="12" y1="31" x2="36" y2="31" stroke="var(--cma-route-2)" strokeWidth="2.5" strokeDasharray="5 4" />
            <text x="44" y="34" className="cma-region-sub">Occidental (3 cláusulas + Regla Oro)</text>
          </g>

          {/* 7 Centros patrísticos en 2.5D */}
          {PATRISTIC_MAP_NODES.map(node => {
            const isSel = node.id === active.id;
            return (
              <g
                key={node.id}
                className="cma-stop-hit"
                onClick={() => setActiveId(node.id)}
                role="button"
                tabIndex={0}
                aria-label={`${node.title} — ${node.witnesses}`}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveId(node.id);
                  }
                }}
              >
                <Monument25D type={node.id} x={node.x} y={node.y} active={isSel} />
                <SvgPillLabel
                  x={node.labelX}
                  y={node.labelY}
                  text={node.id === 'constantinopla' ? 'Constantinopla' : node.title.split(' (')[0]}
                  anchor={node.anchor}
                  active={isSel}
                />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="cma-stops-bar" role="tablist" aria-label="Sedes patrísticas">
        {PATRISTIC_MAP_NODES.map(node => (
          <button
            key={node.id}
            type="button"
            role="tab"
            aria-selected={node.id === active.id}
            className={`cma-tab${node.id === active.id ? ' is-active' : ''}`}
            onClick={() => setActiveId(node.id)}
          >
            {node.title.split(' (')[0]}
          </button>
        ))}
      </div>

      <div className="cma-caption" aria-live="polite">
        <strong>{active.title}</strong> <span className="cma-ref">{active.witnesses}</span>
        <p>{active.text}</p>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Cronología, Visor Textual, Tablero Apologético Ampliado y Cap. VI          */
/* -------------------------------------------------------------------------- */

function CronologiaHechosGalatas() {
  const rootRef = useRef(null);
  const [modelKey, setModelKey] = useState('sur');
  const model = CRONO_MODELS[modelKey];

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cma-crono-step',
        { opacity: 0.4, x: -10 },
        { opacity: 1, x: 0, duration: 0.38, stagger: 0.07, ease: 'power2.out', clearProps: 'transform' }
      );
    }, rootRef);
    return () => ctx.revert();
  }, [modelKey]);

  return (
    <section ref={rootRef} className="cma-box" aria-labelledby="cma-crono-title">
      <header className="cma-head">
        <div>
          <span className="cma-eyebrow">Comparador cronológico interactivo</span>
          <h2 id="cma-crono-title" className="cma-title">
            Armonización de Hechos (9, 11, 15) con Gálatas (1–2)
          </h2>
          <p className="cma-desc">
            Alterna entre las dos soluciones académicas principales para comparar dónde encajan Gálatas 2:1–10 y el incidente de Antioquía.
          </p>
        </div>
        <div className="cma-actions" role="tablist" aria-label="Hipótesis cronológica">
          {Object.values(CRONO_MODELS).map(m => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={m.id === modelKey}
              className={`cma-btn${m.id === modelKey ? ' is-active' : ''}`}
              onClick={() => setModelKey(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
      </header>

      <div className="cma-crono-grid">
        {model.steps.map(st => (
          <article key={st.ref} className="cma-crono-step">
            <span className="cma-crono-year">{st.year}</span>
            <h3 className="cma-crono-title">{st.title}</h3>
            <span className="cma-ref">{st.ref}</span>
          </article>
        ))}
      </div>

      <div className="cma-caption">
        <strong>Autores afines:</strong> {model.scholars}.
        <p>{model.verdict}</p>
      </div>
    </section>
  );
}

function VisorSinaiticusLev17({ defaultTab = 'sinaiticus' }) {
  const rootRef = useRef(null);
  const [tab, setTab] = useState(defaultTab);
  const [activeSin, setActiveSin] = useState(0);
  const [activeLev, setActiveLev] = useState(0);

  useEffect(() => {
    setTab(defaultTab);
  }, [defaultTab]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cma-anim-card',
        { opacity: 0.55, y: 8 },
        { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', clearProps: 'transform' }
      );
    }, rootRef);
    return () => ctx.revert();
  }, [tab, activeSin, activeLev]);

  const sinItem = SINAITICUS_READINGS[activeSin];
  const levItem = LEV17_MATRIX[activeLev];

  return (
    <section ref={rootRef} className="cma-box" aria-labelledby="cma-visor-title">
      <header className="cma-head">
        <div>
          <span className="cma-eyebrow">Laboratorio textual y hebreo/griego</span>
          <h2 id="cma-visor-title" className="cma-title">
            Codex Sinaiticus × Amós 9 y Matriz de Levítico 17–18 (<em>gerim</em>)
          </h2>
        </div>
        <div className="cma-actions" role="tablist" aria-label="Vista del visor textual">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'sinaiticus'}
            className={`cma-btn${tab === 'sinaiticus' ? ' is-active' : ''}`}
            onClick={() => setTab('sinaiticus')}
          >
            Codex Sinaiticus y Amós 9
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'levitico'}
            className={`cma-btn${tab === 'levitico' ? ' is-active' : ''}`}
            onClick={() => setTab('levitico')}
          >
            Matriz Levítico 17–18 ↔ Hch 15
          </button>
        </div>
      </header>

      {tab === 'sinaiticus' ? (
        <div className="cma-panel">
          <div className="cma-stops-bar">
            {SINAITICUS_READINGS.map((r, i) => (
              <button
                key={r.verse}
                type="button"
                className={`cma-tab${i === activeSin ? ' is-active' : ''}`}
                onClick={() => setActiveSin(i)}
              >
                {r.verse}
              </button>
            ))}
          </div>

          <article className="cma-anim-card cma-detail-card">
            <div className="cma-detail-top">
              <strong>{sinItem.verse}</strong>
              <span className="cma-ref">{sinItem.folio}</span>
            </div>
            <p className="cma-greek-line" lang="grc">{sinItem.diplomatic}</p>
            <p className="cma-variant-line"><strong>Aparato crítico:</strong> {sinItem.variant}</p>
            <p className="cma-note">{sinItem.note}</p>
          </article>

          <div className="cma-amos-box">
            <span className="cma-eyebrow">Salto consonántico TM (WLC) → LXX / Sinaiticus (Amós 9:12)</span>
            <div className="cma-amos-row">
              <div>
                <small>Hebreo Masorético</small>
                <p className="cma-hebrew" lang="he" dir="rtl">לְמַעַן יִירְשׁוּ אֶת־שְׁאֵרִית אֱדוֹם</p>
              </div>
              <span className="cma-amos-arrow" aria-hidden="true">⇄</span>
              <div>
                <small>Lectura LXX / Hch 15:17 (אדם / ידרשו)</small>
                <p className="cma-greek-line" lang="grc">ὅπως ἂν ἐκζητήσωσιν οἱ κατάλοιποι τῶν ἀνθρώπων τὸν Κύριον</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="cma-panel">
          <div className="cma-stops-bar">
            {LEV17_MATRIX.map((item, i) => (
              <button
                key={item.num}
                type="button"
                className={`cma-tab${i === activeLev ? ' is-active' : ''}`}
                onClick={() => setActiveLev(i)}
              >
                {item.num}. {item.label}
              </button>
            ))}
          </div>

          <article className="cma-anim-card cma-detail-card">
            <div className="cma-detail-top">
              <strong>{levItem.num} · {levItem.label}</strong>
              <span className="cma-ref">{levItem.levRef}</span>
            </div>
            <div className="cma-lev-pair">
              <div>
                <small>Hechos 15:20, 29</small>
                <p className="cma-greek-line" lang="grc">{levItem.greek}</p>
              </div>
              <div>
                <small>Fórmula del ger en hebreo WLC</small>
                <p className="cma-hebrew" lang="he" dir="rtl">{levItem.hebrew}</p>
              </div>
            </div>
            <p className="cma-note">{levItem.meaning}</p>
          </article>
        </div>
      )}
    </section>
  );
}

function TableroRaicesHebreas() {
  const rootRef = useRef(null);
  const [selected, setSelected] = useState(0);
  const current = RAICES_OBJECTIONS[selected];

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cma-raices-verdict',
        { opacity: 0.5, y: 8 },
        { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', clearProps: 'transform' }
      );
    }, rootRef);
    return () => ctx.revert();
  }, [selected]);

  return (
    <section ref={rootRef} className="cma-box" aria-labelledby="cma-raices-title">
      <header className="cma-head">
        <div>
          <span className="cma-eyebrow">Tablero apologético interactivo (6 frentes de debate)</span>
          <h2 id="cma-raices-title" className="cma-title">
            Objeciones de Raíces Hebreas y Judaizantes frente al Texto Bíblico
          </h2>
          <p className="cma-desc">
            Selecciona cada frente —desde la sintaxis de Hechos 15 hasta los argumentos reales de debates contemporáneos sobre Efesios 2, Levítico 11, Marcos 7, Abraham y el Shabat— para revisar la refutación textual.
          </p>
        </div>
      </header>

      <div className="cma-stops-bar" role="tablist" aria-label="Objeciones">
        {RAICES_OBJECTIONS.map((o, i) => (
          <button
            key={o.id}
            type="button"
            role="tab"
            aria-selected={i === selected}
            className={`cma-tab${i === selected ? ' is-active' : ''}`}
            onClick={() => setSelected(i)}
          >
            {o.short}
          </button>
        ))}
      </div>

      <article className="cma-raices-verdict cma-detail-card">
        <p className="cma-claim"><strong>Alegato:</strong> {current.claim}</p>
        <p className="cma-variant-line"><strong>Clave textual:</strong> <code>{current.keyTerm}</code></p>
        <p className="cma-note"><strong>Refutación histórico-exegética:</strong> {current.refutation}</p>
      </article>
    </section>
  );
}

function LineaPatristicaDecreto() {
  const rootRef = useRef(null);
  const [idx, setIdx] = useState(0);
  const item = PATRISTIC_MILESTONES[idx];

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cma-pat-card',
        { opacity: 0.45, y: 6 },
        { opacity: 1, y: 0, duration: 0.32, ease: 'power2.out', clearProps: 'transform' }
      );
    }, rootRef);
    return () => ctx.revert();
  }, [idx]);

  return (
    <section ref={rootRef} className="cma-box" aria-labelledby="cma-pat-title">
      <header className="cma-head">
        <div>
          <span className="cma-eyebrow">Continuidad histórica interactiva (49–407 d. C.)</span>
          <h2 id="cma-pat-title" className="cma-title">
            Cómo leyó la Iglesia primitiva el Decreto de Hechos 15
          </h2>
          <p className="cma-desc">
            Recorre los testigos desde Jerusalén, Apocalipsis 2 y la Didajé hasta Juan Crisóstomo y Agustín.
          </p>
        </div>
      </header>

      <div className="cma-timeline-rail" role="tablist" aria-label="Hitos patrísticos">
        {PATRISTIC_MILESTONES.map((m, i) => (
          <button
            key={m.author}
            type="button"
            role="tab"
            aria-selected={i === idx}
            className={`cma-rail-btn${i === idx ? ' is-active' : ''}`}
            onClick={() => setIdx(i)}
          >
            <span className="cma-rail-year">{m.year}</span>
            <span className="cma-rail-name">{m.author}</span>
          </button>
        ))}
      </div>

      <article className="cma-pat-card cma-detail-card" aria-live="polite">
        <div className="cma-detail-top">
          <strong>{item.author}</strong>
          <span className="cma-ref">{item.year} · {item.work}</span>
        </div>
        <p className="cma-note">{item.text}</p>
      </article>
    </section>
  );
}

function MatrizEclesiologiaVigencia() {
  const rootRef = useRef(null);
  const [tabIdx, setTabIdx] = useState(0);
  const current = ECCLESIOLOGY_VIEWS[tabIdx];

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cma-eccl-card',
        { opacity: 0.45, y: 8 },
        { opacity: 1, y: 0, duration: 0.35, stagger: 0.06, ease: 'power2.out', clearProps: 'transform' }
      );
    }, rootRef);
    return () => ctx.revert();
  }, [tabIdx]);

  return (
    <section ref={rootRef} className="cma-box" aria-labelledby="cma-eccl-title">
      <header className="cma-head">
        <div>
          <span className="cma-eyebrow">Síntesis eclesial y vigencia actual</span>
          <h2 id="cma-eccl-title" className="cma-title">
            Gobierno Sinodal en Hechos 15 y Aplicación Contemporánea del Decreto
          </h2>
          <p className="cma-desc">
            Alterna entre el modelo de discernimiento conciliar frente al primado papal y las tres posturas ortodoxas sobre sangre y animales ahogados hoy.
          </p>
        </div>
        <div className="cma-actions" role="tablist" aria-label="Eje comparativo">
          {ECCLESIOLOGY_VIEWS.map((view, idx) => (
            <button
              key={view.id}
              type="button"
              role="tab"
              aria-selected={idx === tabIdx}
              className={`cma-btn${idx === tabIdx ? ' is-active' : ''}`}
              onClick={() => setTabIdx(idx)}
            >
              {view.short}
            </button>
          ))}
        </div>
      </header>

      <div className="cma-crono-grid">
        {current.rows.map(row => (
          <article key={row.title} className="cma-crono-step cma-eccl-card">
            <span className="cma-crono-year">{row.badge}</span>
            <h3 className="cma-crono-title">{row.title}</h3>
            <p className="cma-note">{row.detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export { MapaConcilioJerusalen, MapaPatristicoDecreto };

export default function ConcilioMotionAid({ aidType }) {
  if (!aidType) return null;
  if (aidType === 'cronologia') {
    return (
      <div className="cma-stack">
        <MapaConcilioJerusalen showLand />
        <CronologiaHechosGalatas />
      </div>
    );
  }
  if (aidType === 'sinaiticus') return <VisorSinaiticusLev17 defaultTab="sinaiticus" />;
  if (aidType === 'levitico') return <VisorSinaiticusLev17 defaultTab="levitico" />;
  if (aidType === 'raices') return <TableroRaicesHebreas />;
  if (aidType === 'patristica') {
    return (
      <div className="cma-stack">
        <MapaPatristicoDecreto />
        <LineaPatristicaDecreto />
      </div>
    );
  }
  if (aidType === 'eclesiologia') return <MatrizEclesiologiaVigencia />;
  return null;
}
