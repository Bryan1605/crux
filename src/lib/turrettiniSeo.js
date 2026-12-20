/**
 * Metadatos SEO compartidos para la Biblioteca Turrettini (`/biblioteca/turrettini/`
 * y `/biblioteca/turrettini/:slug/`). Importado por `TurrettiniHub.jsx`,
 * `Turrettini.jsx` (`useSeo`) y `scripts/routes-lib.mjs` para garantizar
 * coincidencia literal en prerender.
 */

export const TURRETTINI_DATES = {
  published: '2026-12-05',
  updated: '2026-12-20'
};

export const turrettiniHubSeo = (brand = 'Crux') => ({
  title: `Biblioteca Turrettini: Obras Selectas y Teología Elénctica — ${brand}`,
  description:
    'Biblioteca completa de Francisco Turretini en español: 12 obras traducidas del latín (Disputaciones, Institutio Loci I–IV y Oratio de Pictet) con 1339 notas.'
});

export function turrettiniWorkSeo(work, brand = 'Crux') {
  if (!work) return turrettiniHubSeo(brand);
  const author = work.author || 'Francisco Turretini';
  const baseTitle = work.subtitle ? `${work.title}: ${work.subtitle}` : work.title;
  const hasAuthorInBase = baseTitle.toLowerCase().includes(author.toLowerCase());
  const title = hasAuthorInBase
    ? `${baseTitle} — ${brand}`
    : `${baseTitle} de ${author} — ${brand}`;
  return {
    title,
    description:
      work.seoDescription ||
      `Traducción académica íntegra de ${work.title} de ${author} con texto completo en español y aparato de notas críticas.`
  };
}

export const turrettiniSeo = turrettiniHubSeo;
