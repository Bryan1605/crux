/**
 * Metadatos SEO de la página dedicada a los Cuatro Tomos de Teología Sistemática
 * y sus 47 capítulos (ES y EN). Módulo puro compartido entre `TeologiaSistematica.jsx`
 * (`useSeo`) y `scripts/routes-lib.mjs`.
 */
import { TEOLOGIA_CHAPTER_DESCRIPTIONS } from './teologiaDescriptions.js';
import { TEOLOGIA_CHAPTER_DESCRIPTIONS_EN } from './teologiaDescriptionsEn.js';

export const TEOLOGIA_DEFAULT_DATES = {
  published: '2026-11-15',
  updated: '2026-12-07'
};

export const TEOLOGIA_EN_DEFAULT_DATES = {
  published: '2026-12-25',
  updated: '2026-12-25'
};

export const teologiaSeo = brand => ({
  title: `Teología Sistemática del Preterismo Parcial — ${brand}`,
  description:
    'Obra completa en cuatro tomos: arquitectura doctrinal de los Dos Siglos, Apocalipsis completo, Monte de los Olivos, textos críticos y apologética comparativa.'
});

export const teologiaSeoEn = brand => ({
  title: `Systematic Theology of Partial Preterism — ${brand}`,
  description:
    'Complete four-volume work: Two Ages doctrinal architecture, full Revelation commentary, Olivet Discourse, critical texts, and comparative apologetics.'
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
  const cleanTitle = String(cap?.title || 'Capítulo').trim();
  const shortBase = `${cleanTitle} — ${brand}`;
  const title = shortBase.length <= 68 ? shortBase : `${cleanTitle.slice(0, 60).trim()} — ${brand}`;

  const key = tomo?.id && cap?.urlSlug ? `${tomo.id}/${cap.urlSlug}` : '';
  const manual = key ? TEOLOGIA_CHAPTER_DESCRIPTIONS[key] : '';
  if (manual) {
    return { title, description: manual };
  }

  const rawThesis = String(cap?.thesis || '')
    .replace(/[…]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const baseDesc = rawThesis || `${cleanTitle} dentro del estudio de los Dos Siglos y la exégesis pactual en ${brand}.`;
  return { title, description: fitDescription(baseDesc) };
}

export function teologiaCapituloSeoEn(vol, cap, brand = 'Crux') {
  const cleanTitle = String(cap?.title || 'Chapter').trim();
  const shortBase = `${cleanTitle} — ${brand}`;
  const title = shortBase.length <= 68 ? shortBase : `${cleanTitle.slice(0, 60).trim()} — ${brand}`;

  const key = vol?.id && cap?.urlSlug ? `${vol.id}/${cap.urlSlug}` : '';
  const manual = key ? TEOLOGIA_CHAPTER_DESCRIPTIONS_EN[key] : '';
  if (manual) {
    return { title, description: manual };
  }

  const rawThesis = String(cap?.thesis || '')
    .replace(/[…]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const baseDesc = rawThesis || `${cleanTitle} in the Two Ages covenantal systematic theology study on ${brand}.`;
  return { title, description: fitDescription(baseDesc) };
}
