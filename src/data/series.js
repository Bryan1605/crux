import rawSeries from '../../content/series.json';
import { studyBySlug } from './estudios';

/** Series de estudio ordenadas con sus fichas ya resueltas. */
export const SERIES = rawSeries.map(serie => ({
  ...serie,
  items: (serie.estudios || []).map(slug => studyBySlug(slug)).filter(Boolean)
}));

const BY_SLUG = new Map(SERIES.map(s => [s.slug, s]));

export function serieBySlug(slug) {
  return BY_SLUG.get(slug) || null;
}

/**
 * Devuelve las series a las que pertenece una ficha, junto a su posición y los
 * enlaces anterior y siguiente dentro de la secuencia.
 */
export function seriesForStudy(studySlug) {
  const matches = [];
  for (const serie of SERIES) {
    const idx = serie.items.findIndex(item => item.slug === studySlug);
    if (idx === -1) continue;
    matches.push({
      serie,
      index: idx,
      total: serie.items.length,
      prev: idx > 0 ? serie.items[idx - 1] : null,
      next: idx + 1 < serie.items.length ? serie.items[idx + 1] : null
    });
  }
  return matches;
}
