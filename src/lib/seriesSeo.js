/**
 * Metadatos SEO compartidos entre `SerieDetalle.jsx` y `scripts/routes-lib.mjs`.
 */
export function seriesSeo(serie, brand = 'Crux') {
  const title = serie?.seoTitle || `${serie?.title || 'Serie de estudio'} — ${brand}`;
  return {
    title,
    description: serie?.description || ''
  };
}
