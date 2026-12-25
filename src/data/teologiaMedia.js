import { narracionDe } from './narraciones';

/**
 * Verified records of historians and Church Fathers cited across the 4 volumes.
 * Each portrait points to a `.webp` asset in `public/img/`.
 */
export const WITNESSES_DB = {
  josefo: {
    id: 'josefo',
    name: 'Flavio Josefo',
    dates: '37 – c. 100 d. C.',
    role: 'Historiador judío · Testigo presencial del sitio de Jerusalén',
    portrait: '/img/testigos/josefo.webp',
    alt: 'Retrato editorial de Flavio Josefo',
    work: 'La Guerra de los Judíos (BI VI.288–300)',
    quote:
      '«Una estrella semejante a una espada estuvo sobre la ciudad, y un cometa que permaneció todo un año... antes de la rebelión y de la conmoción de la guerra, el pueblo se congregaba para los Ázimos y apareció una gran luz alrededor del altar y del santuario.»',
    note: 'Documento primario del asedio de Tito (66–70 d. C.) y de las señales previas en el Templo.'
  },
  tacito: {
    id: 'tacito',
    name: 'Publio Cornelio Tácito',
    dates: 'c. 56 – c. 120 d. C.',
    role: 'Historiador y senador romano',
    portrait: '/img/testigos/tacito.webp',
    alt: 'Retrato editorial de Publio Cornelio Tácito',
    work: 'Historias V.13 · Anales XV.44',
    quote:
      '«Habían aparecido prodigios... en el cielo se vieron ejércitos entrechocar, armas resplandecer y arder el templo con súbito fuego de las nubes. De repente se abrieron las puertas del santuario y se oyó una voz sobrehumana: "¡Salen los dioses!", y con ella gran estruendo de partida.»',
    note: 'Fuente senatorial romana independiente sobre la caída de Jerusalén y la persecución neroniana (64 d. C.).'
  },
  suetonio: {
    id: 'suetonio',
    name: 'Cayo Suetonio Tranquilo',
    dates: 'c. 69 – c. 122 d. C.',
    role: 'Biógrafo e historiador imperial romano',
    portrait: '/img/testigos/suetonio.webp',
    alt: 'Retrato editorial de Cayo Suetonio Tranquilo',
    work: 'Vidas de los Doce Césares · Vespasiano 4.5',
    quote:
      '«Se había difundido por todo el Oriente una antigua y constante creencia de que el destino decretaba que en ese mismo tiempo saldrían de Judea quienes alcanzarían el dominio del mundo.»',
    note: 'Confirma el clima mesiánico y las medidas de Nerón y Vespasiano en Judea durante el siglo I.'
  },
  eusebio: {
    id: 'eusebio',
    name: 'Eusebio de Cesarea',
    dates: 'c. 260 – 339 d. C.',
    role: 'Historiador eclesiástico · Obispo de Cesarea',
    portrait: '/img/testigos/eusebio.webp',
    alt: 'Retrato editorial de Eusebio de Cesarea',
    work: 'Historia Eclesiástica III.5.3',
    quote:
      '«El pueblo de la iglesia de Jerusalén recibió por una revelación concedida a los varones aprobados allí antes de la guerra la orden de abandonar la ciudad y habitar en cierta ciudad de Perea llamada Pela.»',
    note: 'Testimonio directo del cumplimiento de Mateo 24:16 y Lucas 21:20–21 antes del cerco final del 70 d. C.'
  },
  crisostomo: {
    id: 'crisostomo',
    name: 'Juan Crisóstomo',
    dates: 'c. 347 – 407 d. C.',
    role: 'Arzobispo de Constantinopla · Exégeta antioqueno',
    portrait: '/img/testigos/crisostomo.webp',
    alt: 'Retrato editorial de San Juan Crisóstomo',
    work: 'Homilías sobre Mateo, Hom. 75–77',
    quote:
      '«¿Por qué habla del fin de Jerusalén y a la vez de su venida? Porque aquello era figura de esto... y después de anunciar las calamidades que sobrevendrían a los judíos, pasa luego a aquel día del cual nadie sabe la hora.»',
    note: 'Representante clásico antioqueno de la lectura bisagra en Mateo 24.'
  },
  agustin: {
    id: 'agustin',
    name: 'Agustín de Hipona',
    dates: '354 – 430 d. C.',
    role: 'Obispo de Hipona · Teólogo occidental',
    portrait: '/img/testigos/agustin.webp',
    alt: 'Retrato editorial de San Agustín de Hipona',
    work: 'La Ciudad de Dios XX.7–9',
    quote:
      '«La Iglesia reina ya ahora con Cristo durante estos mil años... la atadura del diablo significa que no se le permite seducir a las naciones para impedir que se forme el pueblo santo.»',
    note: 'Base de la lectura amilenial y recapituladora de Apocalipsis 20 dentro de los Dos Siglos.'
  },
  clemente: {
    id: 'clemente',
    name: 'Clemente de Roma',
    dates: 'fl. c. 95 d. C.',
    role: 'Obispo de Roma · Padre apostólico',
    portrait: '/img/obras/1-2-clemente-de-roma.webp',
    alt: 'Ilustración histórica de Clemente de Roma',
    work: 'Primera Epístola a los Corintios 40–41',
    quote:
      '«No en todo lugar, hermanos, se ofrecen los sacrificios cotidianos... sino únicamente en Jerusalén; y ni aun allí se ofrece en cualquier sitio, sino delante del santuario sobre el altar.»',
    note: 'Refleja el orden cúltico anterior o inmediatamente ligado a la transición apostólica.'
  },
  justino: {
    id: 'justino',
    name: 'Justino Mártir',
    dates: 'c. 100 – 165 d. C.',
    role: 'Apologista cristiano en Roma',
    portrait: '/img/obras/2-1-justino-martir.webp',
    alt: 'Ilustración de Justino Mártir',
    work: 'Diálogo con Trifón 110–113',
    quote:
      '«Nosotros somos el verdadero linaje espiritual de Israel, reunido de todas las naciones por Aquel que fue crucificado.»',
    note: 'Testigo temprano del Israel mesiánico reconstituido en Cristo.'
  },
  ireneo: {
    id: 'ireneo',
    name: 'Ireneo de Lyon',
    dates: 'c. 130 – c. 202 d. C.',
    role: 'Obispo de Lyon',
    portrait: '/img/obras/3-1-ireneo-de-lyon.webp',
    alt: 'Ilustración de Ireneo de Lyon',
    work: 'Contra las Herejías V.30.1–3',
    quote:
      '«Seiscientos sesenta y seis se halla en todos los ejemplares buenos y antiguos... aunque algunos hayan trocado la segunda cifra por un error de copista (616).»',
    note: 'Preserva tanto el testimonio sobre 666/616 como la datación domicianea debatida en el Tomo II.'
  },
  tertuliano: {
    id: 'tertuliano',
    name: 'Tertuliano de Cartago',
    dates: 'c. 155 – c. 220 d. C.',
    role: 'Teólogo latino de Cartago',
    portrait: '/img/obras/4-1-tertuliano-de-cartago.webp',
    alt: 'Ilustración de Tertuliano de Cartago',
    work: 'Apologético 5 · Sobre el Bautismo',
    quote:
      '«Consultad vuestros propios archivos: hallaréis que Nerón fue el primero en descargar la espada imperial contra esta doctrina naciente en Roma.»',
    note: 'Testimonio patrístico norte-africano sobre la persecución bajo Nerón.'
  },
  hipolito: {
    id: 'hipolito',
    name: 'Hipólito de Roma',
    dates: 'c. 170 – 235 d. C.',
    role: 'Presbítero y comentarista bíblico',
    portrait: '/img/obras/6-san-hipolito-de-roma.webp',
    alt: 'Ilustración de Hipólito de Roma',
    work: 'Comentario sobre Daniel IV',
    quote:
      '«Las setenta semanas fijan la manifestación del Mesías, la cesación del sacrificio antiguo y el desbordamiento de la desolación sobre el santuario.»',
    note: 'Clave patrística temprana para conectar Daniel 9 con la destrucción de Jerusalén.'
  }
};

export const WITNESSES_DB_EN = {
  josefo: {
    ...WITNESSES_DB.josefo,
    name: 'Flavius Josephus',
    dates: 'AD 37 – c. 100',
    role: 'Jewish historian · Eyewitness to the Siege of Jerusalem',
    alt: 'Editorial portrait of Flavius Josephus',
    work: 'The Jewish War (BJ VI.288–300)',
    quote:
      '"A star resembling a sword stood over the city, and a comet that continued for a whole year... before the rebellion and commotion of the war, the people assembled for Unleavened Bread and a great light shone around the altar and the sanctuary."',
    note: 'Primary historical record of Titus’s siege (AD 66–70) and the preceding signs at the Temple.'
  },
  tacito: {
    ...WITNESSES_DB.tacito,
    name: 'Publius Cornelius Tacitus',
    dates: 'c. AD 56 – c. 120',
    role: 'Roman historian and senator',
    alt: 'Editorial portrait of Publius Cornelius Tacitus',
    work: 'Histories V.13 · Annals XV.44',
    quote:
      '"Prodigies had occurred... armies were seen clashing in the sky, arms gleaming, and the temple suddenly illuminated with fire from the clouds. Suddenly the sanctuary doors flew open and a superhuman voice cried: \'The gods are departing!\', accompanied by a mighty stir of departure."',
    note: 'Independent Roman senatorial witness to the fall of Jerusalem and the Neronian persecution (AD 64).'
  },
  suetonio: {
    ...WITNESSES_DB.suetonio,
    name: 'Gaius Suetonius Tranquillus',
    dates: 'c. AD 69 – c. 122',
    role: 'Roman imperial biographer and historian',
    alt: 'Editorial portrait of Gaius Suetonius Tranquillus',
    work: 'Lives of the Twelve Caesars · Vespasian 4.5',
    quote:
      '"An ancient and constant belief had spread throughout the East that destiny had decreed that at that very time men coming forth from Judea would obtain world dominion."',
    note: 'Confirms the messianic ferment and imperial actions under Nero and Vespasian in first-century Judea.'
  },
  eusebio: {
    ...WITNESSES_DB.eusebio,
    name: 'Eusebius of Caesarea',
    dates: 'c. AD 260 – 339',
    role: 'Church historian · Bishop of Caesarea',
    alt: 'Editorial portrait of Eusebius of Caesarea',
    work: 'Ecclesiastical History III.5.3',
    quote:
      '"The people of the church in Jerusalem, by an oracle granted to approved men there before the war, were commanded to depart from the city and dwell in a certain town of Perea called Pella."',
    note: 'Direct testimony to the fulfillment of Matthew 24:16 and Luke 21:20–21 prior to the final siege of AD 70.'
  },
  crisostomo: {
    ...WITNESSES_DB.crisostomo,
    name: 'John Chrysostom',
    dates: 'c. AD 347 – 407',
    role: 'Archbishop of Constantinople · Antiochene exegete',
    alt: 'Editorial portrait of St. John Chrysostom',
    work: 'Homilies on Matthew, Hom. 75–77',
    quote:
      '"Why does He speak of the end of Jerusalem and at the same time of His coming? Because the former was a figure of the latter... and after foretelling the calamities coming upon the Jews, He passes on to that day of which no one knows the hour."',
    note: 'Classic Antiochene representative of the hinge reading in Matthew 24.'
  },
  agustin: {
    ...WITNESSES_DB.agustin,
    name: 'Augustine of Hippo',
    dates: 'AD 354 – 430',
    role: 'Bishop of Hippo · Western theologian',
    alt: 'Editorial portrait of St. Augustine of Hippo',
    work: 'The City of God XX.7–9',
    quote:
      '"The Church even now reigns with Christ during these thousand years... the binding of the devil means he is not permitted to seduce the nations so as to prevent the holy people from being formed."',
    note: 'Foundation of the amillennial and recapitulation reading of Revelation 20 within the Two Ages.'
  },
  clemente: {
    ...WITNESSES_DB.clemente,
    name: 'Clement of Rome',
    dates: 'fl. c. AD 95',
    role: 'Bishop of Rome · Apostolic Father',
    alt: 'Historical illustration of Clement of Rome',
    work: 'First Epistle to the Corinthians 40–41',
    quote:
      '"Not in every place, brothers, are the daily sacrifices offered... but in Jerusalem alone; and even there it is not offered in just any spot, but before the sanctuary upon the altar."',
    note: 'Reflects the cultic order prior to or closely tied to the apostolic transition.'
  },
  justino: {
    ...WITNESSES_DB.justino,
    name: 'Justin Martyr',
    dates: 'c. AD 100 – 165',
    role: 'Christian apologist in Rome',
    alt: 'Illustration of Justin Martyr',
    work: 'Dialogue with Trypho 110–113',
    quote:
      '"We are the true spiritual race of Israel, gathered from all the nations by Him who was crucified."',
    note: 'Early witness to the messianic Israel reconstituted in Christ.'
  },
  ireneo: {
    ...WITNESSES_DB.ireneo,
    name: 'Irenaeus of Lyons',
    dates: 'c. AD 130 – c. 202',
    role: 'Bishop of Lyons',
    alt: 'Illustration of Irenaeus of Lyons',
    work: 'Against Heresies V.30.1–3',
    quote:
      '"Six hundred and sixty-six is found in all the good and ancient copies... though some have altered the second digit through a scribal error (616)."',
    note: 'Preserves both the 666/616 witness and the Domitianic dating debated in Volume II.'
  },
  tertuliano: {
    ...WITNESSES_DB.tertuliano,
    name: 'Tertullian of Carthage',
    dates: 'c. AD 155 – c. 220',
    role: 'Latin theologian of Carthage',
    alt: 'Illustration of Tertullian of Carthage',
    work: 'Apologeticus 5 · On Baptism',
    quote:
      '"Consult your own records: you will find that Nero was the first to draw the imperial sword against this rising doctrine in Rome."',
    note: 'North African patristic testimony to the persecution under Nero.'
  },
  hipolito: {
    ...WITNESSES_DB.hipolito,
    name: 'Hippolytus of Rome',
    dates: 'c. AD 170 – 235',
    role: 'Presbyter and biblical commentator',
    alt: 'Illustration of Hippolytus of Rome',
    work: 'Commentary on Daniel IV',
    quote:
      '"The seventy weeks fix the manifestation of the Messiah, the cessation of the ancient sacrifice, and the overflowing of desolation upon the sanctuary."',
    note: 'Early patristic key connecting Daniel 9 with the destruction of Jerusalem.'
  }
};

const SCENES = {
  ap1Hijo: {
    src: '/img/teologia/escenas/ap1-hijo-del-hombre.webp',
    caption: 'Visión de Juan en Patmos ante Cristo glorificado entre los siete candeleros (Ap 1:12–18).',
    captionEn: "John's vision on Patmos before the glorified Christ among the seven lampstands (Rev 1:12–18)."
  },
  josefoGuerra: {
    src: '/img/teologia/escenas/josefo-guerra-judios.webp',
    caption: 'Flavio Josefo redactando «La Guerra de los Judíos» hacia el año 75 d. C., testimonio contemporáneo de la caída de Jerusalén.',
    captionEn: 'Flavius Josephus writing "The Jewish War" around AD 75, contemporary witness to the fall of Jerusalem.'
  },
  josefoAntiguedades: {
    src: '/img/teologia/escenas/josefo-antiguedades.webp',
    caption: 'Flavio Josefo componiendo «Antigüedades Judías» en Roma.',
    captionEn: 'Flavius Josephus composing "Antiquities of the Jews" in Rome.'
  },
  josefoAsedio: {
    src: '/img/teologia/escenas/josefo-asedio-jerusalen.webp',
    caption: 'El cerco romano y el incendio del Templo de Jerusalén en el año 70 d. C. contemplado desde las colinas.',
    captionEn: 'The Roman siege and burning of the Jerusalem Temple in AD 70 viewed from the hills.'
  },
  ap12Mujer: {
    src: '/img/teologia/escenas/ap12-mujer-vestida-sol.webp',
    caption: 'La Mujer vestida del sol, con la luna bajo sus pies y corona de doce estrellas (Ap 12:1).',
    captionEn: 'The Woman clothed with the sun, with the moon under her feet and a crown of twelve stars (Rev 12:1).'
  },
  ap12Sueno: {
    src: '/img/teologia/escenas/ap12-sueno-jose.webp',
    caption: 'Paralelo simbólico de Génesis 37:9: el sol, la luna y las once estrellas representan al Israel del pacto.',
    captionEn: 'Symbolic parallel of Genesis 37:9: the sun, moon, and eleven stars represent covenant Israel.'
  },
  ap12Setenta: {
    src: '/img/teologia/escenas/ap12-los-setenta.webp',
    caption: 'Retorno de los setenta y dos discípulos y palabra de Jesús: «Vi a Satanás caer del cielo como un rayo» (Lc 10:18).',
    captionEn: 'Return of the seventy-two disciples and Jesus’ words: "I saw Satan fall like lightning from heaven" (Luke 10:18).'
  },
  ap12Dragon: {
    src: '/img/teologia/escenas/ap12-derrota-dragon.webp',
    caption: 'Derrota judicial y expulsión del acusador mediante la sangre del Cordero y el testimonio de los mártires (Ap 12:7–11).',
    captionEn: 'Judicial defeat and expulsion of the accuser by the blood of the Lamb and the testimony of the martyrs (Rev 12:7–11).'
  },
  ap12Huida: {
    src: '/img/teologia/escenas/ap12-huida-desierto.webp',
    caption: 'Preservación providencial del remanente mesiánico en el desierto durante 1260 días (Ap 12:6, 14; Eusebio HE III.5.3).',
    captionEn: 'Providential preservation of the messianic remnant in the wilderness for 1,260 days (Rev 12:6, 14; Eusebius HE III.5.3).'
  }
};

const EN_AUDIO_BOOK_LABELS = {
  apocalipsis: 'Revelation',
  mateo: 'Matthew',
  marcos: 'Mark',
  lucas: 'Luke'
};

const CHAPTER_MEDIA = {
  'tomo-1/01-Prolegomenos-Hermeneutica-de-los-Dos-Siglos': {
    aid: 'recapitulacion',
    witnesses: ['justino', 'agustin', 'eusebio']
  },
  'tomo-1/02-Bibliologia-Revelacion-Pactos-y-Canon': {
    witnesses: ['clemente', 'ireneo', 'eusebio']
  },
  'tomo-1/05-Cristologia-Rey-Entronizado-y-Vindicado': {
    witnesses: ['hipolito', 'agustin', 'crisostomo']
  },
  'tomo-1/07-Eclesiologia-Israel-Reconstituido-y-Templo': {
    witnesses: ['justino', 'clemente', 'eusebio']
  },
  'tomo-1/08-Escatologia-Juicio-Historico-y-Consumacion': {
    scenes: [SCENES.josefoAsedio],
    witnesses: ['josefo', 'eusebio', 'agustin', 'crisostomo']
  },

  'tomo-2/Cap-01-Prologo-y-Hijo-del-Hombre': {
    aid: 'recapitulacion',
    audios: [{ book: 'apocalipsis', chapter: 1, label: 'Apocalipsis 1' }],
    video: {
      src: '/video/teologia/ap1-hijo-del-hombre.mp4',
      poster: '/img/teologia/escenas/ap1-hijo-del-hombre.webp',
      title: 'Visión del Hijo del Hombre en Patmos (Apocalipsis 1:12–18)',
      titleEn: 'Vision of the Son of Man on Patmos (Revelation 1:12–18)',
      caption: 'Escena animada en estudio: la presencia glorificada de Cristo entre los siete candeleros antes de dictar los oráculos a Asia.',
      captionEn: 'Animated studio scene: the glorified presence of Christ among the seven lampstands before dictating the oracles to Asia.'
    },
    witnesses: ['ireneo', 'eusebio', 'clemente']
  },
  'tomo-2/Cap-04-El-Trono-y-los-Ancianos': {
    audios: [{ book: 'apocalipsis', chapter: 4, label: 'Apocalipsis 4' }],
    witnesses: ['agustin']
  },
  'tomo-2/Cap-05-El-Libro-Sellado-y-el-Cordero': {
    audios: [{ book: 'apocalipsis', chapter: 5, label: 'Apocalipsis 5' }],
    witnesses: ['hipolito', 'agustin']
  },
  'tomo-2/Cap-06-Los-Seis-Primeros-Sellos': {
    audios: [{ book: 'apocalipsis', chapter: 6, label: 'Apocalipsis 6' }],
    scenes: [SCENES.josefoGuerra],
    witnesses: ['josefo', 'tacito', 'eusebio']
  },
  'tomo-2/Cap-11-El-Templo-Medido-y-los-Dos-Testigos': {
    audios: [{ book: 'apocalipsis', chapter: 11, label: 'Apocalipsis 11' }],
    scenes: [SCENES.josefoAsedio],
    witnesses: ['josefo', 'eusebio']
  },
  'tomo-2/Cap-12-La-Mujer-el-Dragon-y-el-Hijo': {
    audios: [{ book: 'apocalipsis', chapter: 12, label: 'Apocalipsis 12' }],
    scenes: [
      SCENES.ap12Mujer,
      SCENES.ap12Sueno,
      SCENES.ap12Setenta,
      SCENES.ap12Dragon,
      SCENES.ap12Huida
    ],
    witnesses: ['eusebio', 'agustin', 'josefo']
  },
  'tomo-2/Cap-13-Las-Dos-Bestias-y-el-666': {
    aid: 'gematria',
    audios: [{ book: 'apocalipsis', chapter: 13, label: 'Apocalipsis 13' }],
    scenes: [SCENES.josefoGuerra],
    witnesses: ['ireneo', 'suetonio', 'tacito', 'tertuliano']
  },
  'tomo-2/Cap-17-La-Gran-Ramera-y-la-Bestia': {
    audios: [{ book: 'apocalipsis', chapter: 17, label: 'Apocalipsis 17' }],
    scenes: [SCENES.josefoAsedio, SCENES.josefoAntiguedades],
    witnesses: ['josefo', 'tacito', 'suetonio']
  },
  'tomo-2/Cap-18-La-Caida-de-Babilonia': {
    scenes: [SCENES.josefoAsedio],
    witnesses: ['josefo', 'tacito']
  },
  'tomo-2/Cap-19-Las-Bodas-del-Cordero-y-el-Jinete': {
    audios: [{ book: 'apocalipsis', chapter: 19, label: 'Apocalipsis 19' }],
    witnesses: ['agustin', 'ireneo']
  },
  'tomo-2/Cap-20-El-Milenio-Gog-y-el-Juicio-Final': {
    aid: 'recapitulacion',
    audios: [{ book: 'apocalipsis', chapter: 20, label: 'Apocalipsis 20' }],
    witnesses: ['agustin', 'eusebio', 'ireneo']
  },
  'tomo-2/Cap-21-Cielos-Nuevos-y-Nueva-Jerusalen': {
    audios: [{ book: 'apocalipsis', chapter: 21, label: 'Apocalipsis 21' }],
    witnesses: ['agustin', 'ireneo']
  },
  'tomo-2/Cap-22-El-Rio-de-Vida-y-el-Epilogo': {
    audios: [{ book: 'apocalipsis', chapter: 22, label: 'Apocalipsis 22' }],
    witnesses: ['agustin', 'ireneo']
  },

  'tomo-3/01-Escenario-y-Preguntas-de-los-Discipulos': {
    synoptic: true,
    audios: [
      { book: 'mateo', chapter: 24, label: 'Mateo 24' },
      { book: 'marcos', chapter: 13, label: 'Marcos 13' },
      { book: 'lucas', chapter: 21, label: 'Lucas 21' }
    ],
    scenes: [SCENES.josefoAntiguedades],
    witnesses: ['josefo', 'crisostomo']
  },
  'tomo-3/02-Principio-de-Dolores-y-Testimonio-Apostolico': {
    synoptic: true,
    audios: [
      { book: 'mateo', chapter: 24, label: 'Mateo 24' },
      { book: 'marcos', chapter: 13, label: 'Marcos 13' },
      { book: 'lucas', chapter: 21, label: 'Lucas 21' }
    ],
    scenes: [SCENES.josefoGuerra],
    witnesses: ['tacito', 'suetonio', 'josefo']
  },
  'tomo-3/03-La-Abominacion-Desoladora-y-la-Gran-Tribulacion': {
    synoptic: true,
    aid: 'rosetta',
    audios: [
      { book: 'lucas', chapter: 21, label: 'Lucas 21' },
      { book: 'mateo', chapter: 24, label: 'Mateo 24' },
      { book: 'marcos', chapter: 13, label: 'Marcos 13' }
    ],
    scenes: [SCENES.josefoAsedio, SCENES.ap12Huida],
    witnesses: ['josefo', 'eusebio', 'tacito', 'hipolito']
  },
  'tomo-3/04-Venida-en-las-Nubes-Higuera-y-Esta-Generacion': {
    synoptic: true,
    audios: [
      { book: 'mateo', chapter: 24, label: 'Mateo 24' },
      { book: 'marcos', chapter: 13, label: 'Marcos 13' },
      { book: 'lucas', chapter: 21, label: 'Lucas 21' }
    ],
    scenes: [SCENES.josefoAsedio],
    witnesses: ['josefo', 'tacito', 'crisostomo']
  },
  'tomo-3/05-La-Bisagra-de-Mateo-24-36-y-Vigilancia': {
    synoptic: true,
    audios: [
      { book: 'mateo', chapter: 24, label: 'Mateo 24' },
      { book: 'marcos', chapter: 13, label: 'Marcos 13' },
      { book: 'lucas', chapter: 21, label: 'Lucas 21' }
    ],
    witnesses: ['crisostomo', 'agustin', 'ireneo']
  },
  'tomo-3/06-Parabolas-del-Reino-y-Juicio-Final-Mateo-25': {
    audios: [{ book: 'mateo', chapter: 25, label: 'Mateo 25' }],
    witnesses: ['crisostomo', 'agustin']
  }
};

function normalizeTomoId(volId) {
  return String(volId || '').replace(/^volume-/, 'tomo-');
}

/**
 * Returns full chapter media configuration (`tomoId`/`volumeId` + `slug`/`esSlug`),
 * resolving active narrations and localizing captions/witnesses when `lang === 'en'`.
 */
export function getChapterMedia(tomoId, slug, lang = 'es') {
  const isEn = lang === 'en';
  const key = `${normalizeTomoId(tomoId)}/${slug}`;
  const raw = CHAPTER_MEDIA[key] || {};

  const audios = (raw.audios || [])
    .map(a => ({
      ...a,
      label: isEn ? `${EN_AUDIO_BOOK_LABELS[a.book] || a.book} ${a.chapter}` : a.label,
      narracion: narracionDe(a.book, a.chapter)
    }))
    .filter(a => a.narracion);

  const witnessDb = isEn ? WITNESSES_DB_EN : WITNESSES_DB;
  const witnesses = (raw.witnesses || [])
    .map(id => witnessDb[id])
    .filter(Boolean);

  const scenes = (raw.scenes || []).map(sc => ({
    src: sc.src,
    caption: isEn ? sc.captionEn || sc.caption : sc.caption
  }));

  const video = raw.video
    ? {
        ...raw.video,
        title: isEn ? raw.video.titleEn || raw.video.title : raw.video.title,
        caption: isEn ? raw.video.captionEn || raw.video.caption : raw.video.caption
      }
    : null;

  return {
    aid: raw.aid || null,
    synoptic: Boolean(raw.synoptic),
    video,
    scenes,
    audios,
    witnesses
  };
}
