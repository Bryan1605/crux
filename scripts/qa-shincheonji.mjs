/**
 * QA de /apologetica/shincheonji (necesita `npm run dev`; CRUX_BASE para otra base).
 *
 * - Datos: 100 preguntas en 10 bloques y cada referencia existe en la NTV.
 * - Página: las 100 preguntas, el griego y la NTV de una pregunta del NT, el
 *   aviso del AT, la nota de numeración de 2 Co 13:14, la respuesta cerrada
 *   hasta que se abre, los enlaces a Exégesis y al manuscrito, y sin scroll
 *   horizontal en móvil.
 */
import puppeteer from 'puppeteer-core';
import { readFileSync } from 'node:fs';

import { checkClaves } from '../src/lib/claves.js';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = (process.env.CRUX_BASE || 'http://localhost:5173').replace(/\/$/, '');
const URL_PAGE = `${BASE}/apologetica/shincheonji`;
const wait = ms => new Promise(r => setTimeout(r, ms));

const results = [];
const check = (name, ok, detail = '') => {
  results.push(ok);
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
};

// ------------------------------------------------------------------ datos
const data = JSON.parse(readFileSync(new URL('../content/apologetica/shincheonji-preguntas.json', import.meta.url), 'utf8'));
const preguntas = data.bloques.flatMap(b => b.preguntas);
check('datos: 10 bloques y 100 preguntas numeradas', data.bloques.length === 10 && preguntas.every((p, i) => p.n === i + 1) && preguntas.length === 100);

const ntv = new Map();
const faltan = [];
for (const p of preguntas) {
  for (const r of [...p.refs, ...p.claveRefs]) {
    if (!ntv.has(r.libro)) ntv.set(r.libro, JSON.parse(readFileSync(new URL(`../public/textos/exegesis/ntv/${r.libro}.json`, import.meta.url), 'utf8')));
    const ch = ntv.get(r.libro).chapters.find(c => (c.num ?? c.n) === r.cap);
    for (let v = r.desde; v <= r.hasta; v++) if (!ch?.verses.some(x => x.n === v)) faltan.push(`${p.n}: ${r.label}`);
  }
}
check('datos: todos los versículos citados existen en la NTV', faltan.length === 0, faltan.slice(0, 5).join(' | '));

const claves = JSON.parse(readFileSync(new URL('../content/apologetica/shincheonji-claves.json', import.meta.url), 'utf8')).claves;
const malClaves = checkClaves(preguntas, claves);
check('datos: las 100 preguntas tienen palabra clave y todas están en su versículo', malClaves.length === 0, malClaves.slice(0, 4).join(' | '));

// El texto copiado en el JSON sigue igual que la NTV y el Codex de public/textos.
const codex = new Map();
const distintos = [];
for (const p of preguntas) {
  for (const r of p.refs) {
    const ch = ntv.get(r.libro).chapters.find(c => (c.num ?? c.n) === r.cap);
    for (const v of r.ntv) {
      const src = ch.verses.find(x => x.n === v.n)?.text.replace(/\[[a-z]{1,2}\]/g, '');
      if (src !== v.text) distintos.push(`${p.n}: NTV ${r.label}`);
    }
    if (r.grc.length) {
      if (!codex.has(r.libro)) codex.set(r.libro, JSON.parse(readFileSync(new URL(`../public/textos/exegesis/codex/${r.libro}.json`, import.meta.url), 'utf8')));
      const g = r.codex ? { ...r, ...r.codex } : r;
      const cch = codex.get(r.libro).chapters.find(c => c.num === g.cap);
      for (const v of r.grc) if (cch?.verses.find(x => x.n === v.n)?.grc !== v.grc) distintos.push(`${p.n}: Codex ${r.label}`);
    }
  }
}
check(
  'datos: el texto copiado coincide con la NTV y el Codex del sitio',
  distintos.length === 0,
  distintos.length ? `${distintos.slice(0, 4).join(' | ')} — vuelve a ejecutar node scripts/import-shincheonji.mjs --write` : ''
);

// «¿Qué cree Shincheonji?»: lo que se presenta como NTV es NTV.
const doctrina = JSON.parse(readFileSync(new URL('../content/apologetica/shincheonji-doctrina.json', import.meta.url), 'utf8'));
const { BOOK_BY_NAME } = await import('../src/data/exegesis.js');
const ntvRango = label => {
  const m = /^(.+?)\s(\d+):(\d+)(?:-(\d+))?$/.exec(label);
  const book = m && BOOK_BY_NAME.get(m[1]);
  if (!book) return null;
  if (!ntv.has(book.id)) ntv.set(book.id, JSON.parse(readFileSync(new URL(`../public/textos/exegesis/ntv/${book.id}.json`, import.meta.url), 'utf8')));
  const ch = ntv.get(book.id).chapters.find(c => (c.num ?? c.n) === Number(m[2]));
  const desde = Number(m[3]);
  const hasta = Number(m[4] || m[3]);
  return (ch?.verses || [])
    .filter(v => v.n >= desde && v.n <= hasta)
    .map(v => v.text.replace(/\[[a-z]{1,2}\]/g, ''))
    .join(' ');
};
const malNtv = [];
for (const p of doctrina.partes) {
  const c = p.biblia?.cita;
  if (c && !ntvRango(c.ref)?.includes(c.texto)) malNtv.push(`Parte ${p.id}: cita de ${c.ref}`);
  for (const b of p.biblia?.puntos || []) {
    for (const r of b.refs) if (ntvRango(r) === null || !ntvRango(r)) malNtv.push(`Parte ${p.id}: ${r} no existe en la NTV`);
    const texto = b.refs.map(ntvRango).join(' ');
    for (const frase of b.cita || []) if (!texto.includes(frase)) malNtv.push(`Parte ${p.id}: «${frase}» no está en ${b.ref}`);
  }
}
check('«¿Qué cree?»: cada cita y frase atribuida a la NTV está en la NTV', malNtv.length === 0, malNtv.slice(0, 4).join(' | '));
check(
  '«¿Qué cree?»: 9 partes y cada cita de Lee con inglés, español y página',
  doctrina.partes.length === 9 && doctrina.partes.every(p => p.lee.length && p.lee.every(c => c.en && c.es && c.paginas.length)),
  `${doctrina.partes.reduce((n, p) => n + p.lee.length, 0)} citas`
);

// ------------------------------------------------------------------ página
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const totalLee = doctrina.partes.reduce((n, p) => n + p.lee.length, 0);
try {
  for (const [w, h] of [[1280, 900], [390, 844]]) {
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h, isMobile: w < 800, hasTouch: w < 800 });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));

    // 1. Hub: sin duplicar preguntas, 10 tarjetas de bloque y enlace a doctrina.
    const resHub = await page.goto(`${URL_PAGE}/`, { waitUntil: 'networkidle2', timeout: 60000 });
    await page.waitForSelector('.scj-index__card', { timeout: 30000 });
    check(`${w}px: el hub responde`, Boolean(resHub) && resHub.status() < 400, String(resHub?.status()));

    const head = await page.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent.replace(/\s+/g, ' ').trim(),
      preguntas: document.querySelectorAll('.scj-q').length,
      tarjetas: document.querySelectorAll('.scj-index__card').length,
      codex: Boolean(document.querySelector('.scj-card--codex')),
      doctrinaLink: Boolean(document.querySelector('a[href*="/apologetica/shincheonji/doctrina"]')),
      over: document.documentElement.scrollWidth - window.innerWidth,
      title: document.title
    }));
    check(
      `${w}px: hub con H1 de 100 preguntas, 10 bloques en índice y 0 preguntas duplicadas`,
      /100 preguntas/.test(head.h1) && head.tarjetas === 10 && head.preguntas === 0 && head.doctrinaLink,
      `${head.tarjetas} bloques · ${head.preguntas} preguntas en hub`
    );
    check(`${w}px: explica qué es el Codex Sinaiticus`, head.codex);
    check(`${w}px: sin scroll horizontal en hub`, head.over <= 1, `${head.over}px`);

    // 2. Bloque I: 10 preguntas, FAQPage JSON-LD, Mt 28:19 y 2 Co 13:14.
    const resB1 = await page.goto(`${URL_PAGE}/preguntas/i/`, { waitUntil: 'networkidle2', timeout: 60000 });
    await page.waitForSelector('.scj-q', { timeout: 30000 });
    check(`${w}px: bloque I responde`, Boolean(resB1) && resB1.status() < 400, String(resB1?.status()));

    const b1Info = await page.evaluate(() => {
      const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => s.textContent).join('\n');
      return {
        preguntas: document.querySelectorAll('.scj-q').length,
        hasFaq: /"FAQPage"/.test(ld),
        hasNext: Boolean(document.querySelector('.scj-pager a[href*="/preguntas/ii"]')),
        over: document.documentElement.scrollWidth - window.innerWidth
      };
    });
    check(`${w}px: bloque I muestra 10 preguntas y FAQPage`, b1Info.preguntas === 10 && b1Info.hasFaq && b1Info.hasNext, `${b1Info.preguntas} preguntas · FAQPage=${b1Info.hasFaq}`);
    check(`${w}px: bloque I sin scroll horizontal`, b1Info.over <= 1, `${b1Info.over}px`);

    // Pregunta 1 (NT): griego + NTV, respuesta cerrada, enlaces.
    await page.evaluate(() => document.getElementById('p-1').scrollIntoView());
    await page.waitForFunction(() => document.querySelector('#p-1 .scj-grc') && document.querySelector('#p-1 .scj-es'), { timeout: 20000 });
    const q1 = await page.evaluate(() => {
      const q = document.getElementById('p-1');
      return {
        grc: q.querySelector('.scj-grc').textContent,
        es: q.querySelector('.scj-es').textContent,
        open: q.querySelector('details').open,
        exegesis: q.querySelector('a[href*="/exegesis?libro=mateo&cap=28"]') !== null,
        manuscrito: [...q.querySelectorAll('a')].some(a => a.href.includes('codexsinaiticus.org/en/manuscript.aspx?book=33&chapter=28') && a.rel.includes('noopener'))
      };
    });
    check(`${w}px: Mt 28:19 en griego (ονομα) y en la NTV (en el nombre)`, /ονομα/.test(q1.grc) && /en el nombre/.test(q1.es));
    check(`${w}px: la respuesta está cerrada hasta que se abre`, q1.open === false);
    const marcas = await page.evaluate(() => ({
      grc: [...document.querySelectorAll('#p-1 .scj-grc mark')].map(m => m.textContent.trim()),
      es: [...document.querySelectorAll('#p-1 .scj-es mark')].map(m => m.textContent.trim()),
      total: document.querySelectorAll('.scj-pair mark').length
    }));
    check(`${w}px: Mt 28:19 resalta «ειϲ το ονομα» y «en el nombre»`, marcas.grc.includes('ειϲ το ονομα') && marcas.es.includes('en el nombre'), `${marcas.grc.join(', ')} · ${marcas.es.join(', ')} · ${marcas.total} resaltes en el bloque`);
    check(`${w}px: enlaces a Exégesis y al manuscrito`, q1.exegesis && q1.manuscrito);

    // Pregunta 9: 2 Co 13:14 (NTV) = 13:13 en griego.
    await page.evaluate(() => document.getElementById('p-9').scrollIntoView());
    await page.waitForFunction(() => document.querySelector('#p-9 .scj-grc'), { timeout: 20000 });
    const q9 = await page.evaluate(() => ({ t: document.getElementById('p-9').textContent, g: document.querySelector('#p-9 .scj-grc').textContent }));
    check(`${w}px: 2 Co 13:14 muestra el griego del 13:13 con su nota`, /13:13/.test(q9.t) && /χαριϲ/.test(q9.g));

    await page.click('#p-1 summary');
    const opened = await page.evaluate(() => document.querySelector('#p-1 details').open && /singular/.test(document.querySelector('#p-1 details').textContent));
    check(`${w}px: «Lo que dice el texto» abre la clave`, opened);

    // 3. Bloque IX: pregunta 81 (AT sin Codex): aviso honesto, la NTV sí sale.
    const resB9 = await page.goto(`${URL_PAGE}/preguntas/ix/`, { waitUntil: 'networkidle2', timeout: 60000 });
    await page.waitForFunction(() => document.querySelector('#p-81 .scj-es'), { timeout: 20000 });
    const q81 = await page.evaluate(() => ({
      text: document.getElementById('p-81').textContent,
      over: document.documentElement.scrollWidth - window.innerWidth
    }));
    check(`${w}px: Dt 18 en bloque IX avisa que el Codex no lo conserva y que el original es hebreo`, Boolean(resB9) && resB9.status() < 400 && /no conserva este pasaje/.test(q81.text) && /hebreo/.test(q81.text));
    check(`${w}px: bloque IX sin scroll horizontal`, q81.over <= 1, `${q81.over}px`);

    // 4. Ruta «¿Qué cree Shincheonji?» (/apologetica/shincheonji/doctrina/): 63 citas literales.
    const resDoc = await page.goto(`${URL_PAGE}/doctrina/`, { waitUntil: 'networkidle2', timeout: 60000 });
    await page.waitForSelector('#scj-panel-doctrina .scj-lee', { timeout: 30000 });
    const doc = await page.evaluate(() => ({
      statusOk: true,
      citas: document.querySelectorAll('#scj-panel-doctrina .scj-lee').length,
      ingles: document.querySelector('#parte-I .scj-en')?.textContent || '',
      pagina: document.querySelector('#parte-I .scj-lab span:last-child')?.textContent || '',
      over: document.documentElement.scrollWidth - window.innerWidth
    }));
    check(
      `${w}px: /doctrina/ muestra las ${totalLee} citas de Lee`,
      Boolean(resDoc) && resDoc.status() < 400 && doc.citas === totalLee,
      `${doc.citas} citas`
    );
    check(`${w}px: cada cita va en inglés con su página`, /God is spirit, not flesh/.test(doc.ingles) && /^pp?\. \d/.test(doc.pagina), `${doc.pagina}`);
    check(`${w}px: /doctrina/ no provoca scroll horizontal`, doc.over <= 1, `${doc.over}px`);
    check(`${w}px: sin errores de JavaScript`, errors.length === 0, errors.slice(0, 2).join(' | '));
    await page.close();
  }
} finally {
  await browser.close();
}

const ok = results.filter(Boolean).length;
console.log(`\n${ok}/${results.length} comprobaciones OK`);
process.exit(ok === results.length ? 0 : 1);
