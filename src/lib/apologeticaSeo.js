/**
 * Metadatos SEO, archivos de contenido e información de búsqueda de los
 * fascículos de apologética. Módulo puro: lo usan la página (`useSeo`),
 * `scripts/routes-lib.mjs`, `scripts/content-lib.mjs`, `scripts/check-search.mjs`
 * y `vite.config.js`, así que el HTML del build, el buscador y la web no
 * pueden divergir.
 */

export const SHINCHEONJI_PATH = '/apologetica/shincheonji';
export const SHINCHEONJI_EN_PATH = '/en/apologetics/shincheonji';

const htmlLen = s =>
  String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').length;

function fitDescription(candidatos) {
  const exact = candidatos.find(c => c.length >= 140 && htmlLen(c) <= 160);
  if (exact) return exact;
  const picked = candidatos.find(c => htmlLen(c) <= 160) || candidatos[candidatos.length - 1];
  if (htmlLen(picked) > 160) {
    const cut = picked.slice(0, 155);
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
    tratadoSegment: 'tratado',
    tratadoMonografiaDir: 'textos/apologetica/shincheonji',
    bilingualDoctrina: true,
    expectedCount: 100,
    expectedBlocks: 10,
    cover: '/img/apologetica/shincheonji.webp',
    coverAlt: 'Códice griego abierto junto a siete candeleros de oro frente a una falsa puerta en penumbra',
    published: '2026-11-10',
    updated: '2026-12-14',
    seo: () => ({
      title: '100 preguntas a Shincheonji respondidas solo con la Biblia',
      description:
        '100 preguntas a Shincheonji respondidas solo con la Biblia: cada versículo en griego del Codex Sinaiticus y en español (NTV), sin recortes, en 10 temas.'
    }),
    doctrinaSeo: {
      title: '¿Qué cree Shincheonji? Doctrina de Lee Man-hee y la Biblia | Crux',
      description:
        'Análisis documental de lo que enseña Shincheonji: 9 temas y 63 citas literales de The Creation of Heaven and Earth de Lee Man-hee contrastadas con la Biblia.'
    },
    tratadoSeo: {
      title: 'Tratado apologético sobre Shincheonji: 6 capítulos y trípticos | Crux',
      description:
        'Tratado apologético de 6 capítulos frente a Shincheonji: historia, Isaías 34:16, Paráclito, Apocalipsis, Patrística, Turrettini y 2 trípticos imprimibles.'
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
    cover: '/img/apologetica/adventismo.webp',
    coverAlt: 'Santuario celestial luminoso con un único altar dorado frente a reloj de arena roto y tablas en sombra',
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
    cover: '/img/apologetica/dispensacionalismo.webp',
    coverAlt: 'Dos pilares unidos por un único arco dorado sobre las ruinas del templo herodiano del año 70 d. C.',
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
  },
  {
    slug: 'judaizantes',
    routeSlug: 'judaizantes',
    lang: 'es',
    path: '/apologetica/judaizantes',
    questionsSegment: 'preguntas',
    doctrineSegment: 'doctrina',
    splitMode: true,
    movementName: 'Judaizantes y Raíces Hebreas',
    movementPreposition: 'a los Judaizantes',
    transShort: 'la NTV',
    transColShort: 'NTV',
    doctrinaTitle: '¿Qué enseñan los Judaizantes y Raíces Hebreas?',
    docSourceLabel: 'Fuentes HRM · Patrística · Torá',
    specimenQuestion: 10,
    preguntasFile: 'judaizantes-preguntas.json',
    clavesFile: 'judaizantes-claves.json',
    doctrinaMonografiaDir: 'textos/apologetica/judaizantes',
    bilingualDoctrina: false,
    expectedCount: 100,
    expectedBlocks: 10,
    cover: '/img/apologetica/judaizantes.webp',
    coverAlt: 'Rollo antiguo de la Torá en sombra junto a un códice griego iluminado del Nuevo Pacto y el Decreto apostólico',
    published: '2026-12-14',
    updated: '2026-12-14',
    seo: () => ({
      title: 'Judaizantes y Raíces Hebreas: 100 preguntas con la Biblia',
      description:
        'Para creyentes en Raíces Hebreas y judaizantes: 100 preguntas en 10 bloques con Codex Sinaiticus y NTV, más tratado doctrinal de 6 capítulos con fuentes.'
    }),
    doctrinaSeo: {
      title: '¿Qué enseñan los Judaizantes y Raíces Hebreas? | Crux',
      description:
        'Tratado apologético de 6 capítulos frente a Raíces Hebreas: Torá, Hechos 15, sábado, dieta, Nombre Sagrado y Dos Casas con Codex Sinaiticus y patrística.'
    },
    search: {
      title: 'Judaizantes y Raíces Hebreas — 100 preguntas y tratado doctrinal',
      desc: '100 preguntas en 10 bloques con el Codex Sinaiticus y la NTV más tratado doctrinal en 6 capítulos sobre Torá y Ley de Cristo, Hechos 15, sábado, fiestas, kashrut, Nombre Sagrado, Dos Casas y Romanos 14.',
      tags: [
        'judaizantes',
        'raíces hebreas',
        'apologética',
        'hechos 15',
        'gálatas',
        'nombre sagrado',
        'ley de cristo',
        'codex sinaiticus'
      ],
      extra: [
        'hebrew roots',
        'torah observante',
        'dos casas',
        'efrain',
        'kashrut',
        'shabat',
        'moadim',
        'yeshua',
        'yahshua',
        'dan ben avraham',
        'sefer hashub',
        'derej hashem',
        'cabala',
        'guematria',
        'pablo observante',
        'hebreos 7 12'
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
    tratadoSegment: 'treatise',
    guideSegment: 'guide',
    tratadoMonografiaDir: 'textos/apologetica/shincheonji-en',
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
    cover: '/img/apologetica/shincheonji.webp',
    coverAlt: 'Open Greek codex beside seven golden lampstands facing a false closed door in shadows',
    published: '2026-12-01',
    updated: '2026-12-14',
    ogImage: '/img/og/shincheonji-en.jpg',
    seo: () => ({
      title: '100 Questions for Shincheonji Answered Only with the Bible',
      description:
        '100 questions for Shincheonji answered only with the Bible: Codex Sinaiticus Greek and WEB verses side by side, plus 63 quotes from Lee Man-hee.',
      ogImage: '/img/og/shincheonji-en.jpg',
      type: 'article',
      published: '2026-12-01',
      updated: '2026-12-14'
    }),
    doctrinaSeo: {
      title: 'What Does Shincheonji Believe? Lee Man-hee & the Bible | Crux',
      description:
        'Documentary analysis of Shincheonji teachings: 9 topics and 63 verbatim quotes from Lee Man-hee’s The Creation of Heaven and Earth compared with Scripture.'
    },
    tratadoSeo: {
      title: 'Apologetic Treatise on Shincheonji (6 Chapters) | Crux',
      description:
        '6-chapter refutation of Shincheonji: Korean origins, Isaiah 34:16, John 14, Revelation 1:1–4, patristic witnesses, Turrettini, and 2 printable trifolds.'
    },
    guideSeo: {
      title: 'What Is Shincheonji? Plain-Language Bible Guide | Crux',
      description:
        'Plain-English guide to Shincheonji: how covert courses recruit, why Isaiah 34:16 and Lee Man-hee’s Paraclete claims fail, and 5 clear Berean Bible checks.'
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
  const queryPrefix =
    f.lang === 'en' ? `${total} Questions ${f.movementPreposition}` : `${total} preguntas ${f.movementPreposition}`;
  const prefTitle = `${queryPrefix} · ${id}. ${titulo}`;
  const midTitle = `${id}. ${titulo} — ${queryPrefix}`;
  const rawTitle = `${f.movementName} · ${id}. ${titulo} (${desde}–${hasta})`;
  const title =
    prefTitle.length <= 64
      ? prefTitle
      : midTitle.length <= 68
        ? midTitle
        : rawTitle.length <= 68
          ? rawTitle
          : `${id}. ${titulo} (${desde}–${hasta}) — ${f.movementName}`;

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

export function fasciculoDoctrinaCapSeo(fascOrSlug, cap, brand = 'Crux') {
  const f = resolveFasciculo(fascOrSlug);
  const title = `${cap.code}: ${cap.shortTitle || cap.title} — ${f.movementName} | ${brand}`;
  return {
    title,
    description: cap.description || cap.thesis || f.doctrinaSeo?.description || '',
    path: `${f.path}/${f.doctrineSegment}/${cap.urlSlug}`
  };
}

export function fasciculoTratadoSeo(fascOrSlug) {
  const f = resolveFasciculo(fascOrSlug);
  const seg = f.tratadoSegment || 'tratado';
  return {
    ...f.tratadoSeo,
    path: `${f.path}/${seg}`
  };
}

export function fasciculoTratadoCapSeo(fascOrSlug, cap, brand = 'Crux') {
  const f = resolveFasciculo(fascOrSlug);
  const seg = f.tratadoSegment || 'tratado';
  const title = `${cap.code}: ${cap.shortTitle || cap.title} — ${f.movementName} | ${brand}`;
  return {
    title,
    description: cap.description || cap.thesis || f.tratadoSeo?.description || '',
    path: `${f.path}/${seg}/${cap.urlSlug}`
  };
}

export const shincheonjiSeo = brand => FASCICULO_BY_SLUG.get('shincheonji').seo(brand);
export const shincheonjiBloqueSeo = bloque => fasciculoBloqueSeo('shincheonji', bloque);
export const shincheonjiDoctrinaSeo = () => fasciculoDoctrinaSeo('shincheonji');
export const shincheonjiEnSeo = brand => FASCICULO_BY_SLUG.get('shincheonji-en').seo(brand);
export const shincheonjiGuideEnSeo = () => ({
  ...FASCICULO_BY_SLUG.get('shincheonji-en').guideSeo,
  path: `${SHINCHEONJI_EN_PATH}/guide`
});

export const apologeticaSeo = (slug, brand) => {
  const f = FASCICULO_BY_SLUG.get(slug);
  return f ? f.seo(brand) : { title: brand, description: '' };
};
