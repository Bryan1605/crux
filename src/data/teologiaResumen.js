/**
 * Resumen estático de los 4 tomos de Teología Sistemática (`public/textos/teologia/index.json`),
 * usado en la portada para acceso directo sin esperar un fetch inicial.
 */
export const TEOLOGIA_TOTALS = {
  volumes: 4,
  chapters: 47,
  words: 143421,
  hours: 11
};

export const TEOLOGIA_TOMOS = [
  {
    id: 'tomo-1',
    num: 'I',
    shortLabel: 'Tomo I · Sistemática',
    title: 'Teología Sistemática del Preterismo Parcial',
    subtitle: 'Bloques I al XII (Pactos, Angelología, Pneumatología y Ética) + Glosario',
    chapterCount: 13,
    words: 37609,
    cover: '/img/teologia/tomo-1-arquitectura.webp'
  },
  {
    id: 'tomo-2',
    num: 'II',
    shortLabel: 'Tomo II · Apocalipsis',
    title: 'Comentario Exegético al Apocalipsis',
    subtitle: 'Capítulos 1 al 22, versículo por versículo',
    chapterCount: 22,
    words: 72655,
    cover: '/img/teologia/tomo-2-apocalipsis.webp'
  },
  {
    id: 'tomo-3',
    num: 'III',
    shortLabel: 'Tomo III · Monte de los Olivos',
    title: 'Comentario Sinóptico al Discurso del Monte de los Olivos',
    subtitle: 'Armonía paralela de Mateo 24–25, Marcos 13 y Lucas 21',
    chapterCount: 6,
    words: 23786,
    cover: '/img/teologia/tomo-3-sinopticos.webp'
  },
  {
    id: 'tomo-4',
    num: 'IV',
    shortLabel: 'Tomo IV · Textos Críticos y Apologética',
    title: 'Escatología Futura, Textos Críticos y Apologética Comparativa',
    subtitle: 'Consumación final, Daniel 9, Romanos 9–11, 1–2 Tesalonicenses, 2 Pedro 3 y sistemas',
    chapterCount: 6,
    words: 9371,
    cover: '/img/teologia/tomo-4-critica-apologetica.webp'
  }
];
