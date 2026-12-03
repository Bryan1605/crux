/**
 * Metadatos SEO, archivos de contenido e información de búsqueda de los
 * fascículos de apologética. Módulo puro: lo usan la página (`useSeo`),
 * `scripts/routes-lib.mjs`, `scripts/content-lib.mjs`, `scripts/check-search.mjs`
 * y `vite.config.js`, así que el HTML del build, el buscador y la web no
 * pueden divergir.
 */

export const SHINCHEONJI_PATH = '/apologetica/shincheonji';
export const SHINCHEONJI_EN_PATH = '/en/apologetics/shincheonji';

function fitDescription(candidatos) {
  const exact = candidatos.find(c => c.length >= 140 && c.length <= 160);
  if (exact) return exact;
  const picked = candidatos.find(c => c.length <= 160) || candidatos[candidatos.length - 1];
  if (picked.length > 160) {
    const cut = picked.slice(0, 159);
    const sp = cut.lastIndexOf(' ');
    return `${(sp > 100 ? cut.slice(0, sp) : cut).replace(/[,:;.\s]+$/, '')}.`;
  }
  return picked;
}

export const APOLOGETICA_FASCICULOS = [
  {
    slug: 'shincheonji',
    routeSlug: 'shincheonji',
    lang: 'es',
    path: SHINCHEONJI_PATH,
    questionsSegment: 'preguntas',
    doctrineSegment: 'doctrina',
    splitMode: true,
    movementName: 'Shincheonji',
    movementPreposition: 'a Shincheonji',
    transShort: 'la NTV',
    transColShort: 'NTV',
    doctrinaTitle: '¿Qué cree Shincheonji?',
    docSourceLabel: 'Lee Man-hee',
    alternateSlug: 'shincheonji-en',
    preguntasFile: 'shincheonji-preguntas.json',
    clavesFile: 'shincheonji-claves.json',
    doctrinaFile: 'shincheonji-doctrina.json',
    bilingualDoctrina: true,
    expectedCount: 100,
    expectedBlocks: 10,
    published: '2026-11-10',
    updated: '2026-11-10',
    seo: () => ({
      title: 'Shincheonji: 100 preguntas respondidas solo con la Biblia',
      description:
        'Para miembros y estudiantes de Shincheonji: 100 preguntas que se responden leyendo el versículo, en el griego del Codex Sinaiticus y en español, sin recortes.'
    }),
    doctrinaSeo: {
      title: '¿Qué cree Shincheonji? Doctrina de Lee Man-hee y la Biblia | Crux',
      description:
        'Análisis documental de lo que enseña Shincheonji: 9 temas y 63 citas literales de The Creation of Heaven and Earth de Lee Man-hee contrastadas con la Biblia.'
    },
    search: {
      title: 'Shincheonji — 100 preguntas, solo con la Biblia',
      desc: '100 preguntas con el texto griego del Codex Sinaiticus frente a la NTV y contraste doctrinal con «The Creation of Heaven and Earth» de Lee Man-hee.',
      tags: ['shincheonji', 'apologética', 'sectas', 'lee man-hee', 'codex sinaiticus'],
      extra: ['scj', 'nuevo cielo nueva tierra', 'pastor prometido', 'vencedor', 'parabolas']
    }
  },
  {
    slug: 'adventismo',
    routeSlug: 'adventismo',
    lang: 'es',
    path: '/apologetica/adventismo',
    questionsSegment: 'preguntas',
    doctrineSegment: 'doctrina',
    splitMode: true,
    movementName: 'Adventismo',
    movementPreposition: 'al Adventismo',
    transShort: 'la NTV',
    transColShort: 'NTV',
    doctrinaTitle: '¿Qué cree el Adventismo?',
    docSourceLabel: 'IASD · Fuentes oficiales',
    specimenQuestion: 5,
    preguntasFile: 'adventismo-preguntas.json',
    clavesFile: 'adventismo-claves.json',
    doctrinaFile: 'adventismo-doctrina.json',
    bilingualDoctrina: false,
    expectedCount: 100,
    expectedBlocks: 10,
    published: '2026-11-22',
    updated: '2026-11-22',
    seo: () => ({
      title: 'Adventismo: 100 preguntas respondidas solo con la Biblia',
      description:
        'Para miembros y estudiantes adventistas: 100 preguntas en 10 bloques y análisis documental de 27 citas oficiales con patrística, Codex Sinaiticus y NTV.'
    }),
    doctrinaSeo: {
      title: '¿Qué cree el Adventismo? Fuentes oficiales y la Biblia | Crux',
      description:
        'Análisis documental de lo que enseña el adventismo: 8 temas, 27 citas oficiales de la IASD y Elena G. de White, patrística y contraste bíblico directo.'
    },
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
    routeSlug: 'dispensacionalismo',
    lang: 'es',
    path: '/apologetica/dispensacionalismo',
    questionsSegment: 'preguntas',
    doctrineSegment: 'doctrina',
    splitMode: true,
    movementName: 'Dispensacionalismo',
    movementPreposition: 'al Dispensacionalismo',
    transShort: 'la NTV',
    transColShort: 'NTV',
    doctrinaTitle: '¿Qué enseña el dispensacionalismo?',
    docSourceLabel: 'J. Dwight Pentecost',
    preguntasFile: 'dispensacionalismo-preguntas.json',
    clavesFile: 'dispensacionalismo-claves.json',
    doctrinaFile: 'dispensacionalismo-doctrina.json',
    bilingualDoctrina: false,
    expectedCount: 60,
    expectedBlocks: 7,
    published: '2026-11-20',
    updated: '2026-11-20',
    seo: () => ({
      title: 'Dispensacionalismo: 60 preguntas solo con la Biblia',
      description:
        'Para hermanos y estudiantes dispensacionalistas: 60 preguntas en 7 bloques y 43 citas de J. Dwight Pentecost examinadas con Codex Sinaiticus y la NTV.'
    }),
    doctrinaSeo: {
      title: '¿Qué enseña el dispensacionalismo? Pentecost y la Biblia | Crux',
      description:
        'Análisis documental del dispensacionalismo: 7 temas, 43 citas literales de Eventos del Porvenir de J. Dwight Pentecost y 20 preguntas frente a la Biblia.'
    },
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

export const APOLOGETICA_FASCICULOS_EN = [
  {
    slug: 'shincheonji-en',
    routeSlug: 'shincheonji',
    lang: 'en',
    path: SHINCHEONJI_EN_PATH,
    questionsSegment: 'questions',
    doctrineSegment: 'doctrine',
    splitMode: true,
    movementName: 'Shincheonji',
    movementPreposition: 'for Shincheonji',
    transShort: 'English (WEB)',
    transColShort: 'WEB',
    doctrinaTitle: 'What Does Shincheonji Believe?',
    docSourceLabel: 'Lee Man-hee',
    alternateSlug: 'shincheonji',
    preguntasFile: 'shincheonji-preguntas-en.json',
    clavesFile: 'shincheonji-claves-en.json',
    doctrinaFile: 'shincheonji-doctrina-en.json',
    bilingualDoctrina: false,
    expectedCount: 100,
    expectedBlocks: 10,
    published: '2026-12-01',
    updated: '2026-12-01',
    ogImage: '/img/og/shincheonji-en.jpg',
    seo: () => ({
      title: 'Shincheonji: 100 questions answered only with the Bible',
      description:
        'For Shincheonji members and Bible students: 100 questions answered by reading the verse in Codex Sinaiticus Greek and WEB, plus 63 quotes from Lee Man-hee.',
      ogImage: '/img/og/shincheonji-en.jpg',
      type: 'article',
      published: '2026-12-01',
      updated: '2026-12-01'
    }),
    doctrinaSeo: {
      title: 'What Does Shincheonji Believe? Lee Man-hee & the Bible | Crux',
      description:
        'Documentary analysis of Shincheonji teachings: 9 topics and 63 verbatim quotes from Lee Man-hee’s The Creation of Heaven and Earth compared with Scripture.'
    }
  }
];

export const ALL_APOLOGETICA_FASCICULOS = [...APOLOGETICA_FASCICULOS, ...APOLOGETICA_FASCICULOS_EN];

export const FASCICULO_BY_SLUG = new Map(ALL_APOLOGETICA_FASCICULOS.map(f => [f.slug, f]));

function resolveFasciculo(fascOrSlug) {
  if (!fascOrSlug) return FASCICULO_BY_SLUG.get('shincheonji');
  if (typeof fascOrSlug === 'string') return FASCICULO_BY_SLUG.get(fascOrSlug) || FASCICULO_BY_SLUG.get('shincheonji');
  return fascOrSlug;
}

export function fasciculoBloqueSeo(fascOrSlug, bloque) {
  const f = resolveFasciculo(fascOrSlug);
  const id = String(bloque?.id || 'I');
  const slug = id.toLowerCase();
  const titulo = String(bloque?.titulo || (f.lang === 'en' ? 'Bible questions' : 'Preguntas bíblicas'));
  const desde = bloque?.desde ?? 1;
  const hasta = bloque?.hasta ?? 10;
  const total = f.expectedCount || 100;
  const rawTitle = `${f.movementName} · ${id}. ${titulo} (${desde}–${hasta})`;
  const title = rawTitle.length <= 64 ? rawTitle : `${id}. ${titulo} (${desde}–${hasta}) — ${f.movementName}`;

  const candidatos =
    f.lang === 'en'
      ? [
          `Block ${id} (${desde}–${hasta}) of ${total} questions ${f.movementPreposition} on ${titulo}, answered with Codex Sinaiticus Greek and WEB, verse by verse.`,
          `Block ${id} (${desde}–${hasta}) of ${total} questions ${f.movementPreposition} on ${titulo}, examined with Codex Sinaiticus Greek and the World English Bible.`,
          `Questions ${desde}–${hasta} in Block ${id} ${f.movementPreposition} on ${titulo}, answered directly from Codex Sinaiticus Greek and WEB.`
        ]
      : [
          `Bloque ${id} (${desde}–${hasta}) de ${total} preguntas ${f.movementPreposition} solo con la Biblia sobre ${titulo}, con el texto del Codex Sinaiticus y la NTV, versículo a versículo.`,
          `Bloque ${id} (${desde}–${hasta}) de ${total} preguntas ${f.movementPreposition} sobre ${titulo}, respondidas con el texto del Codex Sinaiticus y la NTV.`,
          `Preguntas ${desde}–${hasta} del bloque ${id} ${f.movementPreposition} sobre ${titulo}, contrastadas con el Codex Sinaiticus y la NTV.`
        ];

  return {
    title,
    description: fitDescription(candidatos),
    path: `${f.path}/${f.questionsSegment}/${slug}`
  };
}

export function fasciculoDoctrinaSeo(fascOrSlug) {
  const f = resolveFasciculo(fascOrSlug);
  return {
    ...f.doctrinaSeo,
    path: `${f.path}/${f.doctrineSegment}`
  };
}

export const shincheonjiSeo = brand => FASCICULO_BY_SLUG.get('shincheonji').seo(brand);
export const shincheonjiBloqueSeo = bloque => fasciculoBloqueSeo('shincheonji', bloque);
export const shincheonjiDoctrinaSeo = () => fasciculoDoctrinaSeo('shincheonji');
export const shincheonjiEnSeo = brand => FASCICULO_BY_SLUG.get('shincheonji-en').seo(brand);

export const apologeticaSeo = (slug, brand) => {
  const f = FASCICULO_BY_SLUG.get(slug);
  return f ? f.seo(brand) : { title: brand, description: '' };
};
