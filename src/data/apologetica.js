/**
 * Exámenes apologéticos («Preguntas con la Biblia»): diálogo y contraste
 * bíblico por corriente o movimiento.
 *
 * `estado`: 'disponible' | 'proximamente'. Solo las entradas con `href`
 * enlazan a una página activa; el resto se muestra como «Próximamente».
 */
export const APOLOGETICA_EXAMS = [
  {
    id: 'shincheonji',
    nombre: 'Shincheonji',
    estado: 'disponible',
    href: '/apologetica/shincheonji/',
    cover: '/img/apologetica/shincheonji.webp',
    coverAlt: 'Códice griego abierto junto a siete candeleros de oro frente a una falsa puerta en penumbra',
    badge: 'Disponible',
    tag: '100 preguntas · 63 citas · tratado',
    desc: 'Cien preguntas con el Codex Sinaiticus frente a la NTV, 63 citas literales de Lee Man-hee y tratado apologético de 6 capítulos con 2 trípticos imprimibles.',
    footLeft: 'Cotejo exegético y tratado',
    footRight: '10 temas · 63 citas · 6 capítulos',
    cta: 'Abrir las 100 preguntas'
  },
  {
    id: 'adventismo',
    nombre: 'Adventismo',
    estado: 'disponible',
    href: '/apologetica/adventismo/',
    cover: '/img/apologetica/adventismo.webp',
    coverAlt: 'Santuario celestial luminoso con un único altar dorado frente a reloj de arena roto y tablas en sombra',
    badge: 'Disponible',
    tag: '100 preguntas + fuentes oficiales',
    desc: 'Sábado y Día del Señor (con patrística), ley, santuario celestial, 1844, Azazel, remanente, Elena G. de White y cristología examinados en sus libros oficiales, el Codex Sinaiticus y la NTV.',
    footLeft: 'Cotejo exegético y documental',
    footRight: '10 temas · 8 partes doctrinales',
    cta: 'Abrir las 100 preguntas'
  },
  {
    id: 'catolicismo-romano',
    nombre: 'Catolicismo Romano Papista',
    estado: 'proximamente',
    href: null,
    badge: 'Próximamente',
    tag: 'Fascículo III',
    desc: 'Primado papal, infalibilidad ex cathedra, tradición magisterial, mediación y justificación contrastados con la Escritura y los Padres apostólicos.',
    footLeft: 'Patrística y textos griegos',
    footRight: 'Revisión de fuentes'
  },
  {
    id: 'dispensacionalismo',
    nombre: 'Dispensacionalismo',
    estado: 'disponible',
    href: '/apologetica/dispensacionalismo/',
    cover: '/img/apologetica/dispensacionalismo.webp',
    coverAlt: 'Dos pilares unidos por un único arco dorado sobre las ruinas del templo herodiano del año 70 d. C.',
    badge: 'Disponible',
    tag: '60 preguntas de cotejo',
    desc: 'Israel y la Iglesia, los pactos bíblicos, el rapto pretribulacional, la teocracia milenaria, el templo y la supremacía sobre los gentiles en el Codex Sinaiticus frente a la NTV, además de 43 citas de Eventos del Porvenir.',
    footLeft: 'Cotejo exegético',
    footRight: '7 temas · 43 citas',
    cta: 'Abrir las 60 preguntas'
  },
  {
    id: 'gnosticos',
    nombre: 'Gnósticos',
    estado: 'proximamente',
    href: null,
    badge: 'Próximamente',
    tag: 'Fascículo V',
    desc: 'La bondad original de la creación, la encarnación real de Cristo y la revelación apostólica pública frente al supuesto conocimiento secreto.',
    footLeft: 'Manuscritos de Nag Hammadi',
    footRight: 'Refutación de Ireneo'
  },
  {
    id: 'islam',
    nombre: 'Islam',
    estado: 'proximamente',
    href: null,
    badge: 'Próximamente',
    tag: 'Fascículo VI',
    desc: 'La integridad textual de la Torá y el Evangelio (Injil) en los manuscritos antiguos, y la deidad, crucifixión y resurrección histórica de Jesús frente a las afirmaciones coránicas posteriores.',
    footLeft: 'Manuscritos bíblicos y Corán',
    footRight: 'Cotejo histórico-textual'
  },
  {
    id: 'mormonismo',
    nombre: 'Mormonismo · Santos de los Últimos Días',
    estado: 'proximamente',
    href: null,
    badge: 'Próximamente',
    tag: 'Fascículo VII',
    desc: 'El monoteísmo bíblico, la suficiencia del canon apostólico y la continuidad histórica de la Iglesia frente al Libro de Mormón, Doctrina y Convenios y la Perla de Gran Precio.',
    footLeft: 'Canon bíblico y textos SUD',
    footRight: 'Cotejo doctrinal e histórico'
  },
  {
    id: 'testigos-de-jehova',
    nombre: 'Testigos de Jehová',
    estado: 'proximamente',
    href: null,
    badge: 'Próximamente',
    tag: 'Fascículo VIII',
    desc: 'La plena deidad de Cristo, la personalidad del Espíritu Santo y las lecturas griegas del Nuevo Testamento en el Codex Sinaiticus frente a la Traducción del Nuevo Mundo.',
    footLeft: 'Codex Sinaiticus vs. TNM',
    footRight: 'Exégesis griega y cristología'
  },
  {
    id: 'judaizantes-raices-hebreas',
    nombre: 'Judaizantes y Raíces Hebreas',
    estado: 'disponible',
    href: '/apologetica/judaizantes/',
    cover: '/img/apologetica/judaizantes.webp',
    coverAlt: 'Rollo antiguo de la Torá en sombra junto a un códice griego iluminado del Nuevo Pacto y el Decreto apostólico',
    badge: 'Disponible',
    tag: '100 preguntas + tratado doctrinal',
    desc: 'Torá del Sinaí, Ley de Cristo, Gálatas 1–5, Hechos 15, sábado, dieta kashrut, fiestas de Levítico 23, Nombre Sagrado, Dos Casas y Cábala en el Codex Sinaiticus, la NTV y fuentes primarias.',
    footLeft: '100 preguntas · 6 capítulos',
    footRight: 'Codex Sinaiticus, NTV y fuentes',
    cta: 'Abrir las 100 preguntas'
  }
];

export const APOLOGETICA_QUOTE = {
  label: 'Método Crux',
  texto: '«Toda la Escritura es inspirada por Dios y útil para enseñar, para reprender, para corregir y para instruir en la justicia.»',
  cita: '2 Timoteo 3:16'
};

export default APOLOGETICA_EXAMS;
