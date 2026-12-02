/**
 * Metadatos SEO de la página dedicada a los III Tomos de Teología Sistemática
 * y sus 38 capítulos. Módulo puro compartido entre `TeologiaSistematica.jsx`
 * (`useSeo`) y `scripts/routes-lib.mjs`.
 */

export const TEOLOGIA_DEFAULT_DATES = {
  published: '2026-11-15',
  updated: '2026-11-15'
};

export const teologiaSeo = brand => ({
  title: `Teología Sistemática del Preterismo Parcial — ${brand}`,
  description:
    'Obra completa en tres tomos: arquitectura doctrinal amilenial de los Dos Siglos, comentario exegético versículo por versículo al Apocalipsis (caps. 1–22) y comentario sinóptico al Discurso del Monte de los Olivos (Mt 24–25, Mc 13, Lc 21).'
});

function fitDescription(text, min = 150, max = 160) {
  const clean = String(text || '').replace(/[…]+/g, '').replace(/\s+/g, ' ').trim();
  if (clean.length >= min && clean.length <= max) return clean;
  if (clean.length > max) {
    const cut = clean.slice(0, max - 1);
    const space = cut.lastIndexOf(' ');
    const base = (space > 110 ? cut.slice(0, space) : cut).replace(/[.,;:\s]+$/, '');
    return `${base}.`;
  }
  return clean;
}

export function teologiaCapituloSeo(tomo, cap, brand = 'Crux') {
  const tomoNum = tomo?.num || 'I';
  const cleanTitle = String(cap?.title || 'Capítulo').trim();
  const shortBase = `${cleanTitle} — ${brand}`;
  const title = shortBase.length <= 68 ? shortBase : `${cleanTitle.slice(0, 60).trim()} — ${brand}`;

  const rawThesis = String(cap?.thesis || '')
    .replace(/[…]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const prefix = `Tomo ${tomoNum} (${cap?.code || 'Teología'}): ${cap?.words?.toLocaleString('es-ES') || ''} palabras. `;
  const baseDesc = `${prefix}${rawThesis || `${cleanTitle} en el marco bíblico de los Dos Siglos y el amilenialismo reformado.`}`;
  let description = fitDescription(baseDesc);
  if (description.length < 145) {
    description = fitDescription(`${description.replace(/\.$/, '')}. Estudio bíblico en ${brand} con citas y exégesis.`);
  }
  return { title, description };
}
