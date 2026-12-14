/**
 * Metadatos SEO compartidos entre `ConcilioMonografia.jsx` (`useSeo`) y
 * `scripts/routes-lib.mjs` (prerender y sitemap) para las monografías de concilios.
 */

export const CONCILIOS_DEFAULT_DATES = {
  published: '2026-12-13',
  updated: '2026-12-13'
};

const MONOGRAFIA_DESCRIPTIONS = {
  jerusalen:
    'Estudio completo del Concilio de Jerusalén (Hechos 15 y Gálatas 2): texto griego del Codex Sinaiticus, Levítico 17–18, fuentes judías y Padres de la Iglesia.'
};

const CAPITULO_DESCRIPTIONS = {
  'jerusalen/01-contexto-historico-y-cronologia':
    'Armonización cronológica de Hechos 9, 11 y 15 con Gálatas 1–2, la conversión de Cornelio, la crisis de Antioquía y el partido de los fariseos creyentes.',
  'jerusalen/02-exegesis-textual-y-lexica':
    'Análisis versículo a versículo de Hechos 15:1-35 sobre el texto griego del Codex Sinaiticus, vocabulario clave y la cita de Amós 9:11-12 en TM y LXX.',
  'jerusalen/03-trasfondo-judaico-y-decreto-apostolico':
    'Por qué las cuatro prohibiciones de Hechos 15:20 corresponden a las leyes de Levítico 17-18 para extranjeros residentes (gerim), Filón, Josefo y Jubileos.',
  'jerusalen/04-apologetica-contra-raices-hebreas':
    'Refutación exegética frente a Raíces Hebreas y Judaizantes: Hch 15:21, Efesios 2:15, Levítico 24:22 vs Dt 14:21, Marcos 7, Génesis 26:5 y el Shabat.',
  'jerusalen/05-recepcion-patristica':
    'Cómo interpretaron Hechos 15 Apocalipsis 2, la Didajé, Ignacio de Antioquía, Justino, Eusebio, Ireneo, Tertuliano, Orígenes y Crisóstomo (siglos I–IV).',
  'jerusalen/06-eclesiologia-pablo-y-vigencia':
    'Eclesiología sinodal de Hechos 15, Pablo ante Timoteo y Hch 21:20–26, vigencia actual de sangre y estrangulado (Agustín vs Oriente) y bibliografía.'
};

export function concilioMonografiaSeo(concilio, brand = 'Crux') {
  const nombre = concilio?.nombre || 'Concilio histórico';
  return {
    title: `${nombre} (Hechos 15): Monografía — ${brand}`,
    description:
      MONOGRAFIA_DESCRIPTIONS[concilio?.id] ||
      concilio?.summary ||
      `Monografía exegética, histórica y patrística sobre el ${nombre} en ${brand}.`
  };
}

export function concilioCapituloSeo(concilio, cap, brand = 'Crux') {
  const cleanTitle = String(cap?.shortTitle || cap?.title || 'Capítulo').trim();
  const cName = concilio?.nombre || 'Concilio';
  const base = `${cleanTitle} · ${cName} — ${brand}`;
  const title = base.length <= 68 ? base : `${cleanTitle.slice(0, 44).trim()} · ${cName} — ${brand}`;
  const key = concilio?.id && cap?.urlSlug ? `${concilio.id}/${cap.urlSlug}` : '';
  return {
    title,
    description:
      CAPITULO_DESCRIPTIONS[key] ||
      `${cleanTitle}: análisis bíblico, fuentes del siglo I y testigos patrísticos sobre el ${cName} en ${brand}.`
  };
}
