import { narracionDe } from './narraciones';

/**
 * Fichas verificadas de historiadores y Padres citados en los III tomos.
 * Cada retrato apunta a un activo `.webp` en `public/img/`.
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

const SCENES = {
  ap1Hijo: {
    src: '/img/teologia/escenas/ap1-hijo-del-hombre.webp',
    caption: 'Visión de Juan en Patmos ante Cristo glorificado entre los siete candeleros (Ap 1:12–18).'
  },
  josefoGuerra: {
    src: '/img/teologia/escenas/josefo-guerra-judios.webp',
    caption: 'Flavio Josefo redactando «La Guerra de los Judíos» hacia el año 75 d. C., testimonio contemporáneo de la caída de Jerusalén.'
  },
  josefoAntiguedades: {
    src: '/img/teologia/escenas/josefo-antiguedades.webp',
    caption: 'Flavio Josefo componiendo «Antigüedades Judías» en Roma.'
  },
  josefoAsedio: {
    src: '/img/teologia/escenas/josefo-asedio-jerusalen.webp',
    caption: 'El cerco romano y el incendio del Templo de Jerusalén en el año 70 d. C. contemplado desde las colinas.'
  },
  ap12Mujer: {
    src: '/img/teologia/escenas/ap12-mujer-vestida-sol.webp',
    caption: 'La Mujer vestida del sol, con la luna bajo sus pies y corona de doce estrellas (Ap 12:1).'
  },
  ap12Sueno: {
    src: '/img/teologia/escenas/ap12-sueno-jose.webp',
    caption: 'Paralelo simbólico de Génesis 37:9: el sol, la luna y las once estrellas representan al Israel del pacto.'
  },
  ap12Setenta: {
    src: '/img/teologia/escenas/ap12-los-setenta.webp',
    caption: 'Retorno de los setenta y dos discípulos y palabra de Jesús: «Vi a Satanás caer del cielo como un rayo» (Lc 10:18).'
  },
  ap12Dragon: {
    src: '/img/teologia/escenas/ap12-derrota-dragon.webp',
    caption: 'Derrota judicial y expulsión del acusador mediante la sangre del Cordero y el testimonio de los mártires (Ap 12:7–11).'
  },
  ap12Huida: {
    src: '/img/teologia/escenas/ap12-huida-desierto.webp',
    caption: 'Preservación providencial del remanente mesiánico en el desierto durante 1260 días (Ap 12:6, 14; Eusebio HE III.5.3).'
  }
};

/** Mapa por `tomoId/slug` con narraciones, video, escenas, testigos, comparador sinóptico y animaciones. */
const CHAPTER_MEDIA = {
  // TOMO I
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

  // TOMO II
  'tomo-2/Cap-01-Prologo-y-Hijo-del-Hombre': {
    aid: 'recapitulacion',
    audios: [{ book: 'apocalipsis', chapter: 1, label: 'Apocalipsis 1' }],
    video: {
      src: '/video/teologia/ap1-hijo-del-hombre.mp4',
      poster: '/img/teologia/escenas/ap1-hijo-del-hombre.webp',
      title: 'Visión del Hijo del Hombre en Patmos (Apocalipsis 1:12–18)',
      caption: 'Escena animada en estudio: la presencia glorificada de Cristo entre los siete candeleros antes de dictar los oráculos a Asia.'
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

  // TOMO III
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

/**
 * Devuelve la configuración multimedia completa de un capítulo (`tomoId` + `slug`),
 * resolviendo las narraciones activas de `content/narraciones.json`.
 */
export function getChapterMedia(tomoId, slug) {
  const key = `${tomoId}/${slug}`;
  const raw = CHAPTER_MEDIA[key] || {};

  const audios = (raw.audios || [])
    .map(a => ({
      ...a,
      narracion: narracionDe(a.book, a.chapter)
    }))
    .filter(a => a.narracion);

  const witnesses = (raw.witnesses || [])
    .map(id => WITNESSES_DB[id])
    .filter(Boolean);

  return {
    aid: raw.aid || null,
    synoptic: Boolean(raw.synoptic),
    video: raw.video || null,
    scenes: raw.scenes || [],
    audios,
    witnesses
  };
}
