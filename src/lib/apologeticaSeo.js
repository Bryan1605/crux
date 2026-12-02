/**
 * Metadatos SEO, archivos de contenido e información de búsqueda de los
 * fascículos de apologética. Módulo puro: lo usan la página (`useSeo`),
 * `scripts/routes-lib.mjs`, `scripts/content-lib.mjs`, `scripts/check-search.mjs`
 * y `vite.config.js`, así que el HTML del build, el buscador y la web no
 * pueden divergir.
 */

export const SHINCHEONJI_PATH = '/apologetica/shincheonji';
export const SHINCHEONJI_EN_PATH = '/en/apologetics/shincheonji';

export const shincheonjiSeo = () => ({
  title: 'Shincheonji: 100 preguntas respondidas solo con la Biblia',
  description:
    'Para miembros y estudiantes de Shincheonji: 100 preguntas que se responden leyendo el versículo, en el griego del Codex Sinaiticus y en español, sin recortes.'
});

export function shincheonjiBloqueSeo(bloque) {
  const id = String(bloque?.id || 'I');
  const slug = id.toLowerCase();
  const titulo = String(bloque?.titulo || 'Preguntas bíblicas');
  const desde = bloque?.desde ?? 1;
  const hasta = bloque?.hasta ?? 10;
  const rawTitle = `Shincheonji · ${id}. ${titulo} (${desde}–${hasta})`;
  const title = rawTitle.length <= 64 ? rawTitle : `${id}. ${titulo} (${desde}–${hasta}) — Shincheonji`;
  const candidatos = [
    `Bloque ${id} (${desde}–${hasta}) de 100 preguntas a Shincheonji solo con la Biblia sobre ${titulo}, con el texto del Codex Sinaiticus y la NTV, versículo a versículo.`,
    `Bloque ${id} (${desde}–${hasta}) de 100 preguntas a Shincheonji sobre ${titulo}, respondidas con el texto del Codex Sinaiticus y la NTV.`,
    `Preguntas ${desde}–${hasta} del bloque ${id} a Shincheonji sobre ${titulo}, contrastadas con el Codex Sinaiticus y la NTV.`
  ];
  let description = candidatos.find(c => c.length >= 140 && c.length <= 160);
  if (!description) {
    const picked = candidatos.find(c => c.length <= 160) || candidatos[candidatos.length - 1];
    if (picked.length > 160) {
      const cut = picked.slice(0, 159);
      const sp = cut.lastIndexOf(' ');
      description = `${(sp > 100 ? cut.slice(0, sp) : cut).replace(/[,:;.\s]+$/, '')}.`;
    } else {
      description = picked;
    }
  }
  return {
    title,
    description,
    path: `/apologetica/shincheonji/preguntas/${slug}`
  };
}

export const shincheonjiDoctrinaSeo = () => ({
  title: '¿Qué cree Shincheonji? Doctrina de Lee Man-hee y la Biblia | Crux',
  description:
    'Análisis documental de lo que enseña Shincheonji: 9 temas y 63 citas literales de The Creation of Heaven and Earth de Lee Man-hee contrastadas con la Biblia.',
  path: '/apologetica/shincheonji/doctrina'
});

export const shincheonjiEnSeo = brand => ({
  title: `100 questions, only with the Bible — ${brand}`,
  description:
    'For Shincheonji members and Bible students: 100 questions answered simply by reading the verse in Codex Sinaiticus Greek and English (WEB), plus 63 verbatim quotes from Lee Man-hee examined against Scripture.',
  ogImage: '/img/og/shincheonji-en.jpg',
  type: 'article',
  published: '2026-12-01',
  updated: '2026-12-01'
});

export const APOLOGETICA_FASCICULOS = [
  {
    slug: 'shincheonji',
    path: SHINCHEONJI_PATH,
    preguntasFile: 'shincheonji-preguntas.json',
    clavesFile: 'shincheonji-claves.json',
    doctrinaFile: 'shincheonji-doctrina.json',
    bilingualDoctrina: true,
    expectedCount: 100,
    expectedBlocks: 10,
    published: '2026-11-10',
    updated: '2026-11-10',
    seo: shincheonjiSeo,
    search: {
      title: 'Shincheonji — 100 preguntas, solo con la Biblia',
      desc: '100 preguntas con el texto griego del Codex Sinaiticus frente a la NTV y contraste doctrinal con «The Creation of Heaven and Earth» de Lee Man-hee.',
      tags: ['shincheonji', 'apologética', 'sectas', 'lee man-hee', 'codex sinaiticus'],
      extra: ['scj', 'nuevo cielo nueva tierra', 'pastor prometido', 'vencedor', 'parabolas']
    }
  },
  {
    slug: 'adventismo',
    path: '/apologetica/adventismo',
    preguntasFile: 'adventismo-preguntas.json',
    clavesFile: 'adventismo-claves.json',
    doctrinaFile: 'adventismo-doctrina.json',
    bilingualDoctrina: false,
    expectedCount: 100,
    expectedBlocks: 10,
    published: '2026-11-22',
    updated: '2026-11-22',
    seo: brand => ({
      title: `Adventismo: 100 preguntas, solo con la Biblia — ${brand}`,
      description:
        'Para miembros y estudiantes adventistas: 100 preguntas en 10 temas y análisis «¿Qué cree el Adventismo?» con fuentes oficiales y patrística sobre el sábado, el Día del Señor, 1844, el juicio investigador, Azazel, el remanente, Elena G. de White y la cristología, en el Codex Sinaiticus y la NTV.'
    }),
    search: {
      title: 'Adventismo — 100 preguntas y contraste doctrinal',
      desc: '100 preguntas con el Codex Sinaiticus y la NTV más contraste documental «¿Qué cree el Adventismo?» sobre el sábado, el Día del Señor (patrística), la ley, 1844, Azazel, el remanente, Elena G. de White y Miguel.',
      tags: [
        'adventismo',
        'apologética',
        'sábado',
        'día del señor',
        '1844',
        'juicio investigador',
        'codex sinaiticus'
      ],
      extra: [
        'adventistas del septimo dia',
        'ellen white',
        'elena de white',
        'santuario celestial',
        'sueno del alma',
        'aniquilacionismo',
        'ley ceremonial',
        'que cree el adventismo',
        'arcangel miguel',
        'marca de la bestia',
        'iglesia remanente',
        'domingo patrística',
        'leroy froom',
        'azazel'
      ]
    }
  },
  {
    slug: 'dispensacionalismo',
    path: '/apologetica/dispensacionalismo',
    preguntasFile: 'dispensacionalismo-preguntas.json',
    clavesFile: 'dispensacionalismo-claves.json',
    doctrinaFile: 'dispensacionalismo-doctrina.json',
    bilingualDoctrina: false,
    expectedCount: 60,
    expectedBlocks: 7,
    published: '2026-11-20',
    updated: '2026-11-20',
    seo: brand => ({
      title: `Dispensacionalismo: 60 preguntas, solo con la Biblia — ${brand}`,
      description:
        'Para hermanos y estudiantes dispensacionalistas: 60 preguntas sobre Israel y la Iglesia, el Nuevo Pacto, «esta generación», el rapto pretribulacional, la teocracia milenaria, el templo y sacerdocio de Sadoc y la supremacía sobre los gentiles, además de 43 citas literales de J. Dwight Pentecost examinadas con la Escritura.'
    }),
    search: {
      title: 'Dispensacionalismo — 60 preguntas, solo con la Biblia',
      desc: '60 preguntas con el texto griego del Codex Sinaiticus frente a la NTV y contraste doctrinal (43 citas) con «Eventos del Porvenir» de J. Dwight Pentecost sobre el Milenio, la teocracia, el templo y los gentiles.',
      tags: ['dispensacionalismo', 'apologética', 'escatología', 'rapto', 'milenio', 'teocracia', 'codex sinaiticus'],
      extra: [
        'israel y la iglesia',
        'nuevo pacto',
        'pentecost',
        'eventos del porvenir',
        'pretribulacional',
        'esta generacion',
        'monte de los olivos',
        'trono de david',
        'sacrificios mileniales',
        'teocracia',
        'teocracia milenaria',
        'supremacia de israel',
        'gentiles siervos',
        'david regente',
        'vara de hierro',
        'porcion santa',
        'nueva jerusalen',
        'templo milenario',
        'hijos de sadoc',
        'sacerdocio milenario',
        'vida diaria milenio',
        'reverso del pentecostes'
      ]
    }
  }
];

export const FASCICULO_BY_SLUG = new Map(APOLOGETICA_FASCICULOS.map(f => [f.slug, f]));

export const apologeticaSeo = (slug, brand) => {
  if (slug === 'shincheonji-en') return shincheonjiEnSeo(brand);
  const f = FASCICULO_BY_SLUG.get(slug);
  return f ? f.seo(brand) : { title: brand, description: '' };
};
