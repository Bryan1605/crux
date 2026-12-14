/**
 * QA de /apologetica/adventismo, /apologetica/dispensacionalismo y
 * /en/apologetics/shincheonji (necesita `npm run dev`; CRUX_BASE para otra base).
 *
 * - Datos:
 *   - Adventismo: 10 bloques y 100 preguntas, 100 % en NTV y Codex sincronizado,
 *     checkClaves 100/100, doctrina en 8 partes con citas primarias oficiales y
 *     sección patrística sobre el sábado y el Día del Señor.
 *   - Dispensacionalismo: 7 bloques y 60 preguntas, checkClaves 60/60 y doctrina
 *     de Pentecost (7 partes, 43 citas, 20 preguntas finales).
 *   - Shincheonji EN: 10 bloques y 100 preguntas en WEB + Codex, y doctrina en 9
 *     partes con 63 citas de Lee Man-hee.
 * - Página (1280px y 390px): hubs Folio Documental + Progreso (0 .scj-q en hub,
 *   índice de bloques, barra de progreso, muestra bilingüe viva, showcase doctrinal),
 *   rutas por bloque con FAQPage JSON-LD, notas LXX/AT, rutas /doctrina/ y
 *   /doctrine/ con redirección de ?vista=doctrina, lang="en" y 0 errores JS / 0 overflow.
 */
import puppeteer from 'puppeteer-core';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { BOOK_BY_NAME } from '../src/data/exegesis.js';
import { checkClaves } from '../src/lib/claves.js';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = (process.env.CRUX_BASE || 'http://localhost:5173').replace(/\/$/, '');
const wait = ms => new Promise(r => setTimeout(r, ms));

const results = [];
const check = (name, ok, detail = '') => {
  results.push(Boolean(ok));
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
};

const ntv = new Map();
const codex = new Map();
const readJson = rel => JSON.parse(readFileSync(new URL(rel, import.meta.url), 'utf8'));
const loadBook = (map, dir, libro) => {
  if (!map.has(libro)) map.set(libro, readJson(`../public/textos/exegesis/${dir}/${libro}.json`));
  return map.get(libro);
};

// ------------------------------------------------------------------ datos
for (const spec of [
  { slug: 'adventismo', bloques: 10, preguntas: 100 },
  { slug: 'dispensacionalismo', bloques: 7, preguntas: 60 }
]) {
  const { slug } = spec;
  const data = readJson(`../content/apologetica/${slug}-preguntas.json`);
  const preguntas = data.bloques.flatMap(b => b.preguntas);
  check(
    `${slug} datos: ${spec.bloques} bloques y ${spec.preguntas} preguntas numeradas`,
    data.bloques.length === spec.bloques &&
      preguntas.length === spec.preguntas &&
      preguntas.every((p, i) => p.n === i + 1),
    `${data.bloques.length} bloques · ${preguntas.length} preguntas`
  );

  const faltan = [];
  const distintos = [];
  for (const p of preguntas) {
    for (const r of [...p.refs, ...p.claveRefs]) {
      const ch = loadBook(ntv, 'ntv', r.libro).chapters.find(c => (c.num ?? c.n) === r.cap);
      for (let v = r.desde; v <= r.hasta; v++) {
        if (!ch?.verses.some(x => x.n === v)) faltan.push(`${p.n}: ${r.label}`);
      }
    }
    for (const r of p.refs) {
      const ch = loadBook(ntv, 'ntv', r.libro).chapters.find(c => (c.num ?? c.n) === r.cap);
      for (const v of r.ntv) {
        const src = ch.verses.find(x => x.n === v.n)?.text.replace(/\[[a-z]{1,2}\]/g, '');
        if (src !== v.text) distintos.push(`${p.n}: NTV ${r.label}`);
      }
      if (r.grc.length) {
        const g = r.codex ? { ...r, ...r.codex } : r;
        const cch = loadBook(codex, 'codex', r.libro).chapters.find(c => c.num === g.cap);
        for (const v of r.grc) {
          if (cch?.verses.find(x => x.n === v.n)?.grc !== v.grc) distintos.push(`${p.n}: Codex ${r.label}`);
        }
      }
    }
  }
  check(`${slug} datos: todos los versículos existen en la NTV`, faltan.length === 0, faltan.slice(0, 4).join(' | '));
  check(
    `${slug} datos: texto copiado coincide literalmente con NTV y Codex`,
    distintos.length === 0,
    distintos.slice(0, 4).join(' | ')
  );

  const claves = readJson(`../content/apologetica/${slug}-claves.json`).claves;
  const malClaves = checkClaves(preguntas, claves);
  check(
    `${slug} datos: ${spec.preguntas} preguntas con palabra clave en NTV y Codex`,
    malClaves.length === 0,
    malClaves.slice(0, 4).join(' | ')
  );
}

const enData = readJson('../content/apologetica/shincheonji-preguntas-en.json');
const enPregs = enData.bloques.flatMap(b => b.preguntas);
const enDoctrina = readJson('../content/apologetica/shincheonji-doctrina-en.json');
const enCitas = enDoctrina.partes.reduce((n, p) => n + (p.lee || p.citas || []).length, 0);
check(
  'shincheonji-en datos: 10 bloques, 100 preguntas y 9 partes doctrinales con 63 citas',
  enData.bloques.length === 10 &&
    enPregs.length === 100 &&
    enPregs.every((p, i) => p.n === i + 1) &&
    enDoctrina.partes.length === 9 &&
    enCitas === 63,
  `${enData.bloques.length} bloques · ${enPregs.length} preguntas · ${enDoctrina.partes.length} partes · ${enCitas} citas`
);

const ntvRango = label => {
  const m = /^(.+?)\s(\d+):(\d+)(?:-(\d+))?$/.exec(label);
  const book = m && BOOK_BY_NAME.get(m[1]);
  if (!book) return null;
  const ch = loadBook(ntv, 'ntv', book.id).chapters.find(c => (c.num ?? c.n) === Number(m[2]));
  const desde = Number(m[3]);
  const hasta = Number(m[4] || m[3]);
  return (ch?.verses || [])
    .filter(v => v.n >= desde && v.n <= hasta)
    .map(v => v.text.replace(/\[[a-z]{1,2}\]/g, ''))
    .join(' ');
};

const checkDoctrinaNtv = doc => {
  const mal = [];
  for (const p of doc.partes || []) {
    const c = p.biblia?.cita;
    if (c && !ntvRango(c.ref)?.includes(c.texto)) mal.push(`Parte ${p.id}: cita ${c.ref}`);
    for (const b of p.biblia?.puntos || []) {
      for (const r of b.refs) if (!ntvRango(r)) mal.push(`Parte ${p.id}: falta ${r}`);
      const txt = b.refs.map(ntvRango).join(' ');
      for (const frase of b.cita || []) if (!txt.includes(frase)) mal.push(`Parte ${p.id}: «${frase}» fuera de ${b.ref}`);
    }
    for (const cita of p.citas || []) {
      if (cita.en && cita.en.split('…').length !== cita.es.split('…').length) {
        mal.push(`Parte ${p.id}: tramos «…» no coinciden`);
      }
    }
  }
  for (const q of doc.preguntas || []) {
    if (!ntvRango(q.ref)) mal.push(`Pregunta p.${q.pagina}: falta ${q.ref}`);
  }
  return mal;
};

const advDoctrina = readJson('../content/apologetica/adventismo-doctrina.json');
const malAdvDocNtv = checkDoctrinaNtv(advDoctrina);
const totalCitasAdv = advDoctrina.partes.reduce((n, p) => n + p.citas.length, 0);
const patristicaParteI = advDoctrina.partes[0]?.patristica;
check(
  'adventismo doctrina: 8 partes, citas primarias, patrística sobre el Día del Señor y citas NTV literales',
  advDoctrina.partes.length === 8 &&
    totalCitasAdv >= 25 &&
    (patristicaParteI?.citas?.length || 0) >= 7 &&
    (patristicaParteI?.historia?.length || 0) >= 4 &&
    advDoctrina.partes.every(p => p.citas.every(c => c.es && c.paginas?.length)) &&
    malAdvDocNtv.length === 0,
  malAdvDocNtv.slice(0, 4).join(' | ') ||
    `${totalCitasAdv} citas · ${patristicaParteI?.citas?.length || 0} patrísticas · ${patristicaParteI?.historia?.length || 0} históricas`
);

const dispDoctrina = readJson('../content/apologetica/dispensacionalismo-doctrina.json');
const malDocNtv = checkDoctrinaNtv(dispDoctrina);
const totalCitasDisp = dispDoctrina.partes.reduce((n, p) => n + p.citas.length, 0);
check(
  'dispensacionalismo doctrina: 7 partes, 43 citas de Pentecost, 20 preguntas y citas NTV literales',
  dispDoctrina.partes.length === 7 &&
    totalCitasDisp === 43 &&
    (dispDoctrina.preguntas?.length || 0) === 20 &&
    dispDoctrina.partes.every(p => p.citas.every(c => c.es && c.paginas?.length)) &&
    malDocNtv.length === 0,
  malDocNtv.slice(0, 4).join(' | ') || `${dispDoctrina.partes.length} partes · ${totalCitasDisp} citas · ${dispDoctrina.preguntas?.length || 0} preguntas`
);

const jud = readJson('../content/apologetica/judaizantes-preguntas.json');
const judClaves = readJson('../content/apologetica/judaizantes-claves.json').claves || {};
const judPregs = jud.bloques.flatMap(b => b.preguntas);
const malJudClaves = checkClaves(judPregs, judClaves);
const judDocIdx = readJson('../public/textos/apologetica/judaizantes/index.json')?.monograph;
check(
  'judaizantes datos: 100 preguntas en 10 bloques, 100 claves válidas y tratado de 6 capítulos',
  jud.bloques.length === 10 &&
    judPregs.length === 100 &&
    malJudClaves.length === 0 &&
    (judDocIdx?.chapters?.length || 0) === 6,
  malJudClaves.slice(0, 4).join(' | ') ||
    `${jud.bloques.length} bloques · ${judPregs.length} preg · ${judDocIdx?.chapters?.length || 0} cap. doctrinales`
);

// ------------------------------------------------------------------ navegador
const userDataDir = mkdtempSync(join(tmpdir(), 'crux-apologetica-'));
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  userDataDir,
  args: ['--disable-gpu', '--enable-unsafe-swiftshader', '--hide-scrollbars', '--no-first-run']
});

try {
  // Portada: tarjetas activas de Adventismo y Dispensacionalismo.
  const home = await browser.newPage();
  await home.setViewport({ width: 1280, height: 900 });
  const homeRes = await home.goto(`${BASE}/`, { waitUntil: 'networkidle2', timeout: 60000 });
  await home.waitForSelector('.apolo-grid', { timeout: 25000 });
  const cards = await home.evaluate(() =>
    [...document.querySelectorAll('.apolo-card')].map(el => ({
      title: el.querySelector('.apolo-card__title')?.textContent.trim(),
      cta: el.querySelector('.apolo-card__cta')?.getAttribute('href') || null,
      soon: el.classList.contains('apolo-card--soon')
    }))
  );
  check(
    'portada: tarjetas Adventismo, Dispensacionalismo y Judaizantes activas y fascículos futuros visibles',
    homeRes?.status() < 400 &&
      cards.some(c => c.title === 'Adventismo' && c.cta?.replace(/\/$/, '') === '/apologetica/adventismo') &&
      cards.some(c => c.title === 'Dispensacionalismo' && c.cta?.replace(/\/$/, '') === '/apologetica/dispensacionalismo') &&
      cards.some(c => /Judaizantes/.test(c.title || '') && c.cta?.replace(/\/$/, '') === '/apologetica/judaizantes' && !c.soon) &&
      cards.some(c => /Catolicismo/.test(c.title || '') && c.soon) &&
      cards.some(c => c.title === 'Gnósticos' && c.soon) &&
      cards.some(c => c.title === 'Islam' && c.soon) &&
      cards.some(c => /Mormonismo/.test(c.title || '') && c.soon) &&
      cards.some(c => c.title === 'Testigos de Jehová' && c.soon),
    cards.filter(c => c.title).map(c => `${c.title}:${c.cta || 'soon'}`).join(' | ')
  );
  await home.close();

  for (const [w, h] of [
    [1280, 900],
    [390, 844]
  ]) {
    // -------------------- Adventismo --------------------
    const pAdv = await browser.newPage();
    await pAdv.setViewport({ width: w, height: h, isMobile: w < 800, hasTouch: w < 800 });
    const advErr = [];
    pAdv.on('pageerror', e => advErr.push(e.message));

    const resAdvHub = await pAdv.goto(`${BASE}/apologetica/adventismo/`, { waitUntil: 'networkidle2', timeout: 60000 });
    await pAdv.waitForSelector('.scj-index__card', { timeout: 30000 });
    const advHub = await pAdv.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent.replace(/\s+/g, ' ').trim(),
      q: document.querySelectorAll('.scj-q').length,
      cards: document.querySelectorAll('.scj-index__card').length,
      progressBar: Boolean(document.querySelector('.scj-progress-bar')),
      specimenRef: document.querySelector('.scj-specimen__top strong')?.textContent || '',
      specimenGrc: document.querySelector('.scj-specimen__grc')?.textContent || '',
      specimenEs: document.querySelector('.scj-specimen__es')?.textContent || '',
      doctrinaHref: document.querySelector('a[href*="/apologetica/adventismo/doctrina"]')?.getAttribute('href') || '',
      estudioLink: Boolean(document.querySelector('a[href*="/estudio/06-apologetica--origenes-usa--03-adventismo"]')),
      judaizantesLink: Boolean(document.querySelector('a[href*="/estudio/06-apologetica--judaizantes"]')),
      over: document.documentElement.scrollWidth - window.innerWidth
    }));
    check(
      `adventismo ${w}px: hub Folio (10 bloques, 0 preg en hub, muestra Col 2:16-17, progreso y enlaces)`,
      resAdvHub?.status() < 400 &&
        /100 preguntas al Adventismo/.test(advHub.h1 || '') &&
        advHub.cards === 10 &&
        advHub.q === 0 &&
        advHub.progressBar &&
        /Colosenses 2:16-17/.test(advHub.specimenRef) &&
        /ϲαββατων/.test(advHub.specimenGrc) &&
        /días de descanso/.test(advHub.specimenEs) &&
        advHub.doctrinaHref.includes('/apologetica/adventismo/doctrina') &&
        advHub.estudioLink &&
        advHub.judaizantesLink &&
        advHub.over <= 1,
      `${advHub.cards} bloques · ${advHub.specimenRef} · ${advHub.over}px`
    );

    const resAdvB1 = await pAdv.goto(`${BASE}/apologetica/adventismo/preguntas/i/`, { waitUntil: 'networkidle2', timeout: 60000 });
    await pAdv.waitForSelector('.scj-q', { timeout: 30000 });
    const advB1 = await pAdv.evaluate(() => {
      const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => s.textContent).join('\n');
      return {
        q: document.querySelectorAll('.scj-q').length,
        hasFaq: /"FAQPage"/.test(ld),
        hasNext: Boolean(document.querySelector('.scj-pager a[href*="/preguntas/ii"]')),
        folio: document.querySelector('#p-5 .scj-lab span:last-child')?.textContent || '',
        p5Grc: document.querySelector('#p-5 .scj-grc')?.textContent || '',
        p5Es: document.querySelector('#p-5 .scj-es')?.textContent || '',
        p5MarksGrc: [...document.querySelectorAll('#p-5 .scj-grc mark')].map(m => m.textContent.trim()),
        p5MarksEs: [...document.querySelectorAll('#p-5 .scj-es mark')].map(m => m.textContent.trim()),
        p5Exg: Boolean(document.querySelector('#p-5 a[href*="/exegesis?libro=colosenses&cap=2"]')),
        p5Ms: [...document.querySelectorAll('#p-5 a')].some(a => a.href.includes('codexsinaiticus.org') && a.rel.includes('noopener')),
        over: document.documentElement.scrollWidth - window.innerWidth
      };
    });
    check(
      `adventismo ${w}px: bloque I (10 preg, FAQPage, folio y Col 2:16-17 con resaltes)`,
      resAdvB1?.status() < 400 &&
        advB1.q === 10 &&
        advB1.hasFaq &&
        advB1.hasNext &&
        /^cuaderno \d+ · f\. \d+[rv]$/.test(advB1.folio) &&
        /ϲαββατων/.test(advB1.p5Grc) &&
        /días de descanso/.test(advB1.p5Es) &&
        advB1.p5MarksGrc.includes('η ϲαββατων') &&
        advB1.p5MarksEs.includes('los días de descanso') &&
        advB1.p5Exg &&
        advB1.p5Ms &&
        advB1.over <= 1,
      `${advB1.q} preg · FAQPage=${advB1.hasFaq} · ${advB1.folio} · ${advB1.over}px`
    );
    await pAdv.click('#p-5 summary');
    const advOpen = await pAdv.evaluate(() => document.querySelector('#p-5 details').open);
    check(`adventismo ${w}px: <details> abre la respuesta al pulsar`, advOpen);

    const resAdvB4 = await pAdv.goto(`${BASE}/apologetica/adventismo/preguntas/iv/`, { waitUntil: 'networkidle2', timeout: 60000 });
    await pAdv.waitForSelector('#p-37', { timeout: 30000 });
    const advB4Text = await pAdv.evaluate(() => ({
      t: document.getElementById('p-37')?.textContent || '',
      over: document.documentElement.scrollWidth - window.innerWidth
    }));
    check(
      `adventismo ${w}px: bloque IV Dn 8:13-14 avisa que el Codex no lo conserva y cita hebreo`,
      resAdvB4?.status() < 400 && /no conserva este pasaje/.test(advB4Text.t) && /hebreo/.test(advB4Text.t) && advB4Text.over <= 1
    );

    // Doctrina + compatibilidad ?vista=doctrina
    await pAdv.goto(`${BASE}/apologetica/adventismo?vista=doctrina`, { waitUntil: 'networkidle2', timeout: 60000 });
    await pAdv.waitForSelector('#scj-panel-doctrina .scj-parte', { timeout: 30000 });
    const advDoc = await pAdv.evaluate(() => ({
      path: location.pathname,
      partes: document.querySelectorAll('#scj-panel-doctrina .scj-parte').length,
      singleCol: document.querySelectorAll('#scj-panel-doctrina .scj-pair--single').length,
      bilingue: document.querySelectorAll('#scj-panel-doctrina .scj-pair:not(.scj-pair--single)').length,
      patrCitas: document.querySelectorAll('#parte-I .scj-patr-quote').length,
      patrHist: document.querySelectorAll('#parte-I .scj-patr-hist li').length,
      bibliaLink: Boolean(document.querySelector('#parte-I a[href*="/biblia"]')),
      preguntasFinales: document.querySelectorAll('#preguntas-libro li').length,
      over: document.documentElement.scrollWidth - window.innerWidth
    }));
    check(
      `adventismo ${w}px: /doctrina/ (8 partes, patrística, redirect ?vista=doctrina y 0 overflow)`,
      /\/apologetica\/adventismo\/doctrina\/?$/.test(advDoc.path) &&
        advDoc.partes === 8 &&
        advDoc.singleCol > 0 &&
        advDoc.bilingue > 0 &&
        advDoc.patrCitas >= 7 &&
        advDoc.patrHist >= 4 &&
        advDoc.bibliaLink &&
        advDoc.preguntasFinales >= 12 &&
        advDoc.over <= 1 &&
        advErr.length === 0,
      `${advDoc.path} · ${advDoc.partes} partes · ${advDoc.patrCitas} patr · ${advDoc.over}px · err=${advErr.length}`
    );
    await pAdv.close();

    // -------------------- Dispensacionalismo --------------------
    const pDisp = await browser.newPage();
    await pDisp.setViewport({ width: w, height: h, isMobile: w < 800, hasTouch: w < 800 });
    const dispErr = [];
    pDisp.on('pageerror', e => dispErr.push(e.message));

    const resDispHub = await pDisp.goto(`${BASE}/apologetica/dispensacionalismo/`, { waitUntil: 'networkidle2', timeout: 60000 });
    await pDisp.waitForSelector('.scj-index__card', { timeout: 30000 });
    const dispHub = await pDisp.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent.replace(/\s+/g, ' ').trim(),
      q: document.querySelectorAll('.scj-q').length,
      cards: document.querySelectorAll('.scj-index__card').length,
      progressBar: Boolean(document.querySelector('.scj-progress-bar')),
      specimenRef: document.querySelector('.scj-specimen__top strong')?.textContent || '',
      specimenGrc: document.querySelector('.scj-specimen__grc')?.textContent || '',
      heroMeta: document.querySelector('.scj-hero-meta')?.textContent || '',
      doctrinaHref: document.querySelector('a[href*="/apologetica/dispensacionalismo/doctrina"]')?.getAttribute('href') || '',
      over: document.documentElement.scrollWidth - window.innerWidth
    }));
    check(
      `dispensacionalismo ${w}px: hub Folio (7 bloques, 60 preg, 0 preg en hub, Ef 2:14-16 en muestra)`,
      resDispHub?.status() < 400 &&
        /60 preguntas al Dispensacionalismo/.test(dispHub.h1 || '') &&
        /60 preguntas/.test(dispHub.heroMeta) &&
        dispHub.cards === 7 &&
        dispHub.q === 0 &&
        dispHub.progressBar &&
        /Efesios 2:14-16/.test(dispHub.specimenRef) &&
        dispHub.specimenGrc.length > 10 &&
        dispHub.doctrinaHref.includes('/apologetica/dispensacionalismo/doctrina') &&
        dispHub.over <= 1,
      `${dispHub.cards} bloques · ${dispHub.specimenRef} · ${dispHub.over}px`
    );

    await pDisp.goto(`${BASE}/apologetica/dispensacionalismo/preguntas/i/`, { waitUntil: 'networkidle2', timeout: 60000 });
    await pDisp.waitForSelector('#p-7', { timeout: 30000 });
    const dispB1 = await pDisp.evaluate(() => ({
      q: document.querySelectorAll('.scj-q').length,
      hasFaq: /"FAQPage"/.test([...document.querySelectorAll('script[type="application/ld+json"]')].map(s => s.textContent).join('\n')),
      p7: document.getElementById('p-7')?.textContent || '',
      over: document.documentElement.scrollWidth - window.innerWidth
    }));
    await pDisp.goto(`${BASE}/apologetica/dispensacionalismo/preguntas/ii/`, { waitUntil: 'networkidle2', timeout: 60000 });
    await pDisp.waitForSelector('#p-14', { timeout: 30000 });
    const p14Text = await pDisp.evaluate(() => document.getElementById('p-14')?.textContent || '');
    await pDisp.goto(`${BASE}/apologetica/dispensacionalismo/preguntas/iii/`, { waitUntil: 'networkidle2', timeout: 60000 });
    await pDisp.waitForSelector('#p-26', { timeout: 30000 });
    const p26Text = await pDisp.evaluate(() => document.getElementById('p-26')?.textContent || '');
    await pDisp.goto(`${BASE}/apologetica/dispensacionalismo/preguntas/vi/`, { waitUntil: 'networkidle2', timeout: 60000 });
    await pDisp.waitForSelector('#p-49', { timeout: 30000 });
    const p49Text = await pDisp.evaluate(() => document.getElementById('p-49')?.textContent || '');
    check(
      `dispensacionalismo ${w}px: bloques I-VI (FAQPage, notas LXX Jer 38/Sal 109/Joel 3 y aviso Dn 9)`,
      dispB1.q === 9 &&
        dispB1.hasFaq &&
        dispB1.over <= 1 &&
        /38:31-34/.test(dispB1.p7) &&
        /109:1/.test(p14Text) &&
        /3:1-5/.test(p26Text) &&
        /no conserva este pasaje/.test(p49Text)
    );

    await pDisp.goto(`${BASE}/apologetica/dispensacionalismo?vista=doctrina`, { waitUntil: 'networkidle2', timeout: 60000 });
    await pDisp.waitForSelector('#scj-panel-doctrina .scj-lee', { timeout: 30000 });
    const doc = await pDisp.evaluate(() => ({
      path: location.pathname,
      partes: document.querySelectorAll('#scj-panel-doctrina .scj-parte').length,
      citas: document.querySelectorAll('#scj-panel-doctrina .scj-lee').length,
      singleCol: document.querySelectorAll('#scj-panel-doctrina .scj-pair--single').length,
      firstQuote: document.querySelector('#parte-I .scj-en')?.textContent || '',
      firstPage: document.querySelector('#parte-I .scj-lab span:last-child')?.textContent || '',
      teocraciaQuote: document.querySelector('#parte-V')?.textContent || '',
      supremaciaQuote: document.querySelector('#parte-VI')?.textContent || '',
      temploSadocQuote: document.querySelector('#parte-VII')?.textContent || '',
      preguntasFinales: document.querySelectorAll('#preguntas-libro li').length,
      over: document.documentElement.scrollWidth - window.innerWidth
    }));
    check(
      `dispensacionalismo ${w}px: /doctrina/ (7 partes, 43 citas Pentecost, redirect y 20 preg)`,
      /\/apologetica\/dispensacionalismo\/doctrina\/?$/.test(doc.path) &&
        doc.partes === 7 &&
        doc.citas === 43 &&
        doc.singleCol === 43 &&
        /En Rom 9:4/.test(doc.firstQuote) &&
        /^pp?\. \d/.test(doc.firstPage) &&
        /David será designado regente/.test(doc.teocraciaQuote) &&
        /siervos de Israel/.test(doc.supremaciaQuote) &&
        /hijos de Sadoc/.test(doc.temploSadocQuote) &&
        doc.preguntasFinales === 20 &&
        doc.over <= 1 &&
        dispErr.length === 0,
      `${doc.path} · ${doc.partes} partes · ${doc.citas} citas · ${doc.firstPage} · ${doc.over}px`
    );
    await pDisp.close();

    // -------------------- Shincheonji EN --------------------
    const pEn = await browser.newPage();
    await pEn.setViewport({ width: w, height: h, isMobile: w < 800, hasTouch: w < 800 });
    const enErr = [];
    pEn.on('pageerror', e => enErr.push(e.message));

    const resEnHub = await pEn.goto(`${BASE}/en/apologetics/shincheonji/`, { waitUntil: 'networkidle2', timeout: 60000 });
    await pEn.waitForSelector('.scj-index__card', { timeout: 30000 });
    const enHub = await pEn.evaluate(() => ({
      htmlLang: document.documentElement.lang,
      h1: document.querySelector('h1')?.textContent.replace(/\s+/g, ' ').trim(),
      q: document.querySelectorAll('.scj-q').length,
      cards: document.querySelectorAll('.scj-index__card').length,
      progressBar: Boolean(document.querySelector('.scj-progress-bar')),
      specimenRef: document.querySelector('.scj-specimen__top strong')?.textContent || '',
      altHref: document.querySelector('a.scj-lang-pill[href]')?.getAttribute('href') || '',
      doctrinaHref: document.querySelector('a[href*="/en/apologetics/shincheonji/doctrine"]')?.getAttribute('href') || '',
      mainText: document.querySelector('main#main')?.textContent || '',
      over: document.documentElement.scrollWidth - window.innerWidth
    }));
    const spanishLeak = /Empezar por|Tu recorrido|Bloque \d|Sin recortes|Recorrido completo/.test(enHub.mainText);
    check(
      `shincheonji-en ${w}px: hub Folio EN (lang=en, 10 bloques, Mt 28:19, sin fugas ES, altHref)`,
      resEnHub?.status() < 400 &&
        enHub.htmlLang === 'en' &&
        /100 questions for Shincheonji/.test(enHub.h1 || '') &&
        enHub.cards === 10 &&
        enHub.q === 0 &&
        enHub.progressBar &&
        /Matthew 28:19/.test(enHub.specimenRef) &&
        /\/apologetica\/shincheonji\/?$/.test(enHub.altHref) &&
        enHub.doctrinaHref.includes('/en/apologetics/shincheonji/doctrine') &&
        !spanishLeak &&
        enHub.over <= 1,
      `${enHub.cards} blocks · ${enHub.specimenRef} · leak=${spanishLeak} · ${enHub.over}px`
    );

    const resEnB1 = await pEn.goto(`${BASE}/en/apologetics/shincheonji/questions/i/`, { waitUntil: 'networkidle2', timeout: 60000 });
    await pEn.waitForSelector('.scj-q', { timeout: 30000 });
    const enB1 = await pEn.evaluate(() => {
      const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => s.textContent).join('\n');
      return {
        q: document.querySelectorAll('.scj-q').length,
        hasFaqEn: /"FAQPage"/.test(ld) && /"inLanguage":"en"/.test(ld),
        altHref: document.querySelector('a.scj-lang-pill[href]')?.getAttribute('href') || '',
        over: document.documentElement.scrollWidth - window.innerWidth
      };
    });
    check(
      `shincheonji-en ${w}px: /questions/i/ (10 questions, FAQPage en, altHref a bloque I ES)`,
      resEnB1?.status() < 400 &&
        enB1.q === 10 &&
        enB1.hasFaqEn &&
        /\/apologetica\/shincheonji\/preguntas\/i\/?$/.test(enB1.altHref) &&
        enB1.over <= 1,
      `${enB1.q} q · FAQPage=${enB1.hasFaqEn} · alt=${enB1.altHref} · ${enB1.over}px`
    );

    const resEnDoc = await pEn.goto(`${BASE}/en/apologetics/shincheonji/doctrine/`, { waitUntil: 'networkidle2', timeout: 60000 });
    await pEn.waitForSelector('#scj-panel-doctrina .scj-lee', { timeout: 30000 });
    const enDocDom = await pEn.evaluate(() => ({
      partes: document.querySelectorAll('#scj-panel-doctrina .scj-parte').length,
      citas: document.querySelectorAll('#scj-panel-doctrina .scj-lee').length,
      altHref: document.querySelector('a.scj-lang-pill[href]')?.getAttribute('href') || '',
      over: document.documentElement.scrollWidth - window.innerWidth
    }));
    check(
      `shincheonji-en ${w}px: /doctrine/ (9 parts, 63 quotes, altHref a /doctrina/)`,
      resEnDoc?.status() < 400 &&
        enDocDom.partes === 9 &&
        enDocDom.citas === 63 &&
        /\/apologetica\/shincheonji\/doctrina\/?$/.test(enDocDom.altHref) &&
        enDocDom.over <= 1 &&
        enErr.length === 0,
      `${enDocDom.partes} parts · ${enDocDom.citas} quotes · alt=${enDocDom.altHref} · ${enDocDom.over}px`
    );
    await pEn.close();

    // -------------------- Judaizantes --------------------
    const pJud = await browser.newPage();
    await pJud.setViewport({ width: w, height: h, isMobile: w < 800, hasTouch: w < 800 });
    const judErr = [];
    pJud.on('pageerror', e => judErr.push(e.message));

    const resJudHub = await pJud.goto(`${BASE}/apologetica/judaizantes/`, { waitUntil: 'networkidle2', timeout: 60000 });
    await pJud.waitForSelector('.scj-index__card', { timeout: 30000 });
    const judHub = await pJud.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent.replace(/\s+/g, ' ').trim(),
      cards: document.querySelectorAll('.scj-index__card').length,
      specimenRef: document.querySelector('.scj-specimen__top strong')?.textContent || '',
      doctrinaHref: document.querySelector('a[href*="/apologetica/judaizantes/doctrina"]')?.getAttribute('href') || '',
      over: document.documentElement.scrollWidth - window.innerWidth
    }));
    check(
      `judaizantes ${w}px: hub Folio (10 bloques, muestra Hebreos 8:6-13, enlace tratado)`,
      resJudHub?.status() < 400 &&
        /Judaizantes/.test(judHub.h1 || '') &&
        judHub.cards === 10 &&
        /Hebreos 8:6-13/.test(judHub.specimenRef) &&
        judHub.doctrinaHref.includes('/apologetica/judaizantes/doctrina') &&
        judHub.over <= 1,
      `${judHub.cards} bloques · ${judHub.specimenRef} · ${judHub.over}px`
    );

    const resJudB1 = await pJud.goto(`${BASE}/apologetica/judaizantes/preguntas/i/`, { waitUntil: 'networkidle2', timeout: 60000 });
    await pJud.waitForSelector('.scj-q', { timeout: 30000 });
    const judB1 = await pJud.evaluate(() => {
      const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => s.textContent).join('\n');
      return {
        q: document.querySelectorAll('.scj-q').length,
        marks: document.querySelectorAll('.scj-q mark').length,
        hasFaq: /"FAQPage"/.test(ld),
        over: document.documentElement.scrollWidth - window.innerWidth
      };
    });
    check(
      `judaizantes ${w}px: /preguntas/i/ (10 preguntas, claves resaltadas, FAQPage)`,
      resJudB1?.status() < 400 &&
        judB1.q === 10 &&
        judB1.marks >= 10 &&
        judB1.hasFaq &&
        judB1.over <= 1,
      `${judB1.q} preg · ${judB1.marks} marcas · FAQPage=${judB1.hasFaq} · ${judB1.over}px`
    );

    const resJudDoc = await pJud.goto(`${BASE}/apologetica/judaizantes/doctrina/`, { waitUntil: 'networkidle2', timeout: 60000 });
    await pJud.waitForSelector('.tr-cap-card', { timeout: 30000 });
    const judDoc = await pJud.evaluate(() => ({
      caps: document.querySelectorAll('.tr-cap-card').length,
      witnesses: document.querySelectorAll('.chamber__seat').length,
      over: document.documentElement.scrollWidth - window.innerWidth
    }));
    check(
      `judaizantes ${w}px: /doctrina/ (portada tratado 6 capítulos + testigos)`,
      resJudDoc?.status() < 400 &&
        judDoc.caps === 6 &&
        judDoc.witnesses >= 1 &&
        judDoc.over <= 1,
      `${judDoc.caps} capítulos · testigos=${judDoc.witnesses} · ${judDoc.over}px`
    );

    const resJudCap = await pJud.goto(`${BASE}/apologetica/judaizantes/doctrina/anatomia-raices-hebreas/`, {
      waitUntil: 'networkidle2',
      timeout: 60000
    });
    await pJud.waitForSelector('.tr-aid', { timeout: 30000 });
    const judCap = await pJud.evaluate(() => ({
      brefs: document.querySelectorAll('button.tr-bref').length,
      quotes: document.querySelectorAll('.witness-quote-card').length,
      aid: Boolean(document.querySelector('.tr-aid')),
      over: document.documentElement.scrollWidth - window.innerWidth
    }));
    check(
      `judaizantes ${w}px: capítulo Folio (diagrama Motion, citas .tr-bref, tarjetas testigo)`,
      resJudCap?.status() < 400 &&
        judCap.aid &&
        judCap.brefs >= 5 &&
        judCap.quotes >= 1 &&
        judCap.over <= 1 &&
        judErr.length === 0,
      `brefs=${judCap.brefs} · witnessCards=${judCap.quotes} · err=${judErr.length} · ${judCap.over}px`
    );
    await pJud.close();

    // -------------------- Tratado Shincheonji (6 capítulos + trípticos) --------------------
    const pScjt = await browser.newPage();
    await pScjt.setViewport({ width: w, height: h, isMobile: w < 800, hasTouch: w < 800 });
    const scjtErr = [];
    pScjt.on('pageerror', e => scjtErr.push(e.message));

    const resScjtIdx = await pScjt.goto(`${BASE}/apologetica/shincheonji/tratado/`, {
      waitUntil: 'networkidle2',
      timeout: 60000
    });
    await pScjt.waitForSelector('.tr-cap-card', { timeout: 30000 });
    const scjtIdx = await pScjt.evaluate(() => ({
      caps: document.querySelectorAll('.tr-cap-card').length,
      witnesses: document.querySelectorAll('.chamber__seat').length,
      over: document.documentElement.scrollWidth - window.innerWidth
    }));
    check(
      `shincheonji-tratado ${w}px: /tratado/ (portada Folio 6 capítulos + testigos)`,
      resScjtIdx?.status() < 400 && scjtIdx.caps === 6 && scjtIdx.witnesses >= 1 && scjtIdx.over <= 1,
      `${scjtIdx.caps} capítulos · testigos=${scjtIdx.witnesses} · ${scjtIdx.over}px`
    );

    const resScjtCap = await pScjt.goto(`${BASE}/apologetica/shincheonji/tratado/guia-pastoral-y-tripticos-imprimibles/`, {
      waitUntil: 'networkidle2',
      timeout: 60000
    });
    await pScjt.waitForSelector('.scjt-print-btn', { timeout: 30000 });
    const scjtCap = await pScjt.evaluate(() => ({
      brefs: document.querySelectorAll('button.tr-bref').length,
      quotes: document.querySelectorAll('.witness-quote-card').length,
      panels: document.querySelectorAll('.scjt-screen-preview .scjt-panel').length,
      printBtn: Boolean(document.querySelector('.scjt-print-btn')),
      over: document.documentElement.scrollWidth - window.innerWidth
    }));
    check(
      `shincheonji-tratado ${w}px: Cap. VI (estación de trípticos, citas .tr-bref, tarjetas testigo)`,
      resScjtCap?.status() < 400 &&
        scjtCap.printBtn &&
        scjtCap.panels === 3 &&
        scjtCap.brefs >= 5 &&
        scjtCap.quotes >= 1 &&
        scjtCap.over <= 1 &&
        scjtErr.length === 0,
      `panels=${scjtCap.panels} · brefs=${scjtCap.brefs} · witnessCards=${scjtCap.quotes} · err=${scjtErr.length} · ${scjtCap.over}px`
    );
    await pScjt.close();

    // -------------------- English Treatise + Plain-Language Guide --------------------
    const pScjtEn = await browser.newPage();
    await pScjtEn.setViewport({ width: w, height: h, isMobile: w < 800, hasTouch: w < 800 });
    const scjtEnErr = [];
    pScjtEn.on('pageerror', e => scjtEnErr.push(e.message));

    const resScjtEnIdx = await pScjtEn.goto(`${BASE}/en/apologetics/shincheonji/treatise/`, {
      waitUntil: 'networkidle2',
      timeout: 60000
    });
    await pScjtEn.waitForSelector('.tr-cap-card', { timeout: 30000 });
    const scjtEnIdx = await pScjtEn.evaluate(() => {
      const mainText = document.querySelector('main#main')?.textContent || '';
      return {
        htmlLang: document.documentElement.lang,
        caps: document.querySelectorAll('.tr-cap-card').length,
        witnesses: document.querySelectorAll('.chamber__seat').length,
        leak: /Testigos Históricos|Extensión|Lectura estimada|Comenzar por|Cifras del tratado/.test(mainText),
        over: document.documentElement.scrollWidth - window.innerWidth
      };
    });
    check(
      `shincheonji-treatise-en ${w}px: /treatise/ (lang=en, 6 chapters, witnesses, no ES chrome)`,
      resScjtEnIdx?.status() < 400 &&
        scjtEnIdx.htmlLang === 'en' &&
        scjtEnIdx.caps === 6 &&
        scjtEnIdx.witnesses >= 1 &&
        !scjtEnIdx.leak &&
        scjtEnIdx.over <= 1,
      `lang=${scjtEnIdx.htmlLang} · ${scjtEnIdx.caps} caps · witnesses=${scjtEnIdx.witnesses} · leak=${scjtEnIdx.leak} · ${scjtEnIdx.over}px`
    );

    const resScjtEnCap = await pScjtEn.goto(
      `${BASE}/en/apologetics/shincheonji/treatise/pastoral-guide-and-printable-trifolds/`,
      { waitUntil: 'networkidle2', timeout: 60000 }
    );
    await pScjtEn.waitForSelector('.scjt-print-btn', { timeout: 30000 });
    const scjtEnCap = await pScjtEn.evaluate(() => ({
      htmlLang: document.documentElement.lang,
      brefs: document.querySelectorAll('button.tr-bref').length,
      quotes: document.querySelectorAll('.witness-quote-card').length,
      panels: document.querySelectorAll('.scjt-screen-preview .scjt-panel').length,
      qrCount: document.querySelectorAll('.scjt-qr-svg').length,
      printBtn: Boolean(document.querySelector('.scjt-print-btn')),
      over: document.documentElement.scrollWidth - window.innerWidth
    }));
    check(
      `shincheonji-treatise-en ${w}px: Ch. VI (trifolds, QR SVGs, .tr-bref, witness cards)`,
      resScjtEnCap?.status() < 400 &&
        scjtEnCap.htmlLang === 'en' &&
        scjtEnCap.printBtn &&
        scjtEnCap.panels === 3 &&
        scjtEnCap.qrCount >= 1 &&
        scjtEnCap.brefs >= 5 &&
        scjtEnCap.quotes >= 1 &&
        scjtEnCap.over <= 1,
      `panels=${scjtEnCap.panels} · qr=${scjtEnCap.qrCount} · brefs=${scjtEnCap.brefs} · witnessCards=${scjtEnCap.quotes} · ${scjtEnCap.over}px`
    );

    const resEnGuide = await pScjtEn.goto(`${BASE}/en/apologetics/shincheonji/guide/`, {
      waitUntil: 'networkidle2',
      timeout: 60000
    });
    await pScjtEn.waitForSelector('.study-card-section', { timeout: 30000 });
    const enGuide = await pScjtEn.evaluate(() => ({
      htmlLang: document.documentElement.lang,
      tocItems: document.querySelectorAll('.study-side__list .study-side__item').length,
      cards: document.querySelectorAll('.study-card-section').length,
      brefs: document.querySelectorAll('button.study-bref').length,
      over: document.documentElement.scrollWidth - window.innerWidth
    }));
    check(
      `shincheonji-guide-en ${w}px: /guide/ (lang=en, cards >= 6, .study-bref >= 10)`,
      resEnGuide?.status() < 400 &&
        enGuide.htmlLang === 'en' &&
        enGuide.tocItems >= 6 &&
        enGuide.cards >= 6 &&
        enGuide.brefs >= 10 &&
        enGuide.over <= 1 &&
        scjtEnErr.length === 0,
      `lang=${enGuide.htmlLang} · toc=${enGuide.tocItems} · cards=${enGuide.cards} · brefs=${enGuide.brefs} · err=${scjtEnErr.length} · ${enGuide.over}px`
    );
    await pScjtEn.close();
  }
} finally {
  await browser.close();
}

const ok = results.filter(Boolean).length;
console.log(`\n${ok}/${results.length} comprobaciones OK`);
process.exit(ok === results.length ? 0 : 1);
