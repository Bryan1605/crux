/**
 * Metadatos SEO compartidos entre `TratadoMonografia.jsx` (`useSeo`) y
 * `scripts/routes-lib.mjs` (prerender y sitemap) para los tratados extensos de Crux.
 */

export const TRATADOS_DEFAULT_DATES = {
  published: '2026-12-14',
  updated: '2026-12-14'
};

const TRATADO_DESCRIPTIONS = {
  'ley-de-cristo':
    'Tratado exegético completo sobre la Ley de Cristo: Gálatas 6:2, 1 Corintios 9:21, Hebreos 7:12 y 8:13 en el Codex Sinaiticus y los Padres (ss. I-III).'
};

const CAPITULO_DESCRIPTIONS = {
  'ley-de-cristo/01-definicion-teologica-ley-de-cristo':
    'Definición teológica de la Ley de Cristo: seis sentidos bíblicos de la ley de Dios, el Sermón del Monte, Juan 13:34 y su contraste con el Pacto Mosaico.',
  'ley-de-cristo/02-exegesis-galatas-6-2':
    'Exégesis morfológica y sintáctica de Gálatas 6:2 sobre el Codex Sinaiticus: el contraste entre báros y phortíon, anaplēróō y el genitivo tou Christou.',
  'ley-de-cristo/03-exegesis-1-corintios-9-21':
    'Exégesis de 1 Corintios 9:20-21 en el Codex Sinaiticus: los cuatro estados legales del texto griego y prueba lógica frente al código mosaico de Israel.',
  'ley-de-cristo/04-exegesis-hebreos-7-12-y-8-13':
    'Exégesis de Hebreos 7:12 y 8:13 en el Codex Sinaiticus: metáthesis, nenomothetētai, el perfecto pepalaiōken y la ruina del templo en el año 70 d. C.',
  'ley-de-cristo/05-refutacion-ley-de-cristo-no-es-repetir-tora':
    'Por qué la Ley de Cristo no es repetir la Torá de Moisés: las seis antítesis de Mateo 5:21-48, 2 Corintios 3:6-11 y el cese de las sombras en Cristo.',
  'ley-de-cristo/06-testimonio-patristico-temprano':
    'Testimonio patrístico temprano de la Nova Lex de Cristo (siglos I-III): Epístola de Bernabé, Ignacio de Antioquía, Justino Mártir e Ireneo de Lyon.'
};

export function tratadoMonografiaSeo(tratado, brand = 'Crux') {
  const nombre = tratado?.nombre || 'Tratado Bíblico';
  return {
    title: `${nombre}: Tratado Exegético y Pactual — ${brand}`,
    description:
      TRATADO_DESCRIPTIONS[tratado?.id] ||
      tratado?.summary ||
      `Tratado exegético, morfológico e histórico sobre ${nombre} en ${brand}.`
  };
}

export function tratadoCapituloSeo(tratado, cap, brand = 'Crux') {
  const cleanTitle = String(cap?.shortTitle || cap?.title || 'Capítulo').trim();
  const tName = tratado?.nombre || 'Tratado';
  const base = `${cleanTitle} · ${tName} — ${brand}`;
  const title = base.length <= 68 ? base : `${cleanTitle.slice(0, 42).trim()} · ${tName} — ${brand}`;
  const key = tratado?.id && cap?.urlSlug ? `${tratado.id}/${cap.urlSlug}` : '';
  return {
    title,
    description:
      CAPITULO_DESCRIPTIONS[key] ||
      `${cleanTitle}: exégesis griega sobre el Codex Sinaiticus y testimonio patrístico sobre ${tName} en ${brand}.`
  };
}
