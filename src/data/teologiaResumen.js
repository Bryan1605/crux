/**
 * Resumen estático de los 3 tomos de Teología Sistemática (`public/textos/teologia/index.json`),
 * usado en la portada para acceso directo sin esperar un fetch inicial.
 */
export const TEOLOGIA_TOTALS = {
  volumes: 3,
  chapters: 38,
  words: 129219,
  hours: 10
};

export const TEOLOGIA_TOMOS = [
  {
    id: 'tomo-1',
    num: 'I',
    shortLabel: 'Tomo I · Sistemática',
    title: 'Teología Sistemática del Preterismo Parcial',
    subtitle: 'Bloques I al VIII, Pneumatología y Glosario Técnico',
    chapterCount: 10,
    words: 32778,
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
  }
];
