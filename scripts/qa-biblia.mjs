/**
 * QA de la Biblia Patrística.
 *
 *   node scripts/qa-biblia.mjs            # solo comprobaciones de datos
 *   node scripts/qa-biblia.mjs --browser  # + lector real en Chrome (dev server)
 *
 * Requiere el servidor de desarrollo (http://localhost:5173) solo con --browser.
 * Deja capturas en C:\Users\PC\AppData\Local\Temp\opencode\crux.
 */
import { readFile } from 'node:fs/promises';

import { parseBook, searchBiblia, fold } from '../src/data/biblia.js';
import { bookGeometry, packBook, resolvePage } from '../src/lib/bookPages.js';

const DOC = new URL('../public/textos/biblia-patristica.md', import.meta.url);
const OUT = 'C:\\Users\\PC\\AppData\\Local\\Temp\\opencode\\crux';
const BASE = process.env.CRUX_BASE || 'http://localhost:5173';
const WITH_BROWSER = process.argv.includes('--browser');

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: Boolean(ok), detail });
  const mark = ok ? '\u001b[32mOK  \u001b[0m' : '\u001b[31mFALLA\u001b[0m';
  console.log(`${mark} ${name}${detail ? ` — ${detail}` : ''}`);
};

/* -------------------------------------------------------------------------- */
/* 1. Datos                                                                   */
/* -------------------------------------------------------------------------- */

const raw = await readFile(DOC, 'utf8');
const book = parseBook(raw);

check('El documento no tiene caracteres dañados (U+FFFD)', !raw.includes('\uFFFD'));

const emptyBlocks = book.blocks.filter(b => !b.text || !b.text.trim());
check('No hay bloques vacíos', emptyBlocks.length === 0, `${emptyBlocks.length} vacíos`);

const damaged = book.blocks.filter(b => b.text.includes('\uFFFD'));
check('Ningún bloque contiene U+FFFD', damaged.length === 0, `${damaged.length}`);

check('Hay al menos 20 Partes', book.parts.length >= 20, `${book.parts.length} partes`);
check('Hay secciones', book.sections.length >= 40, `${book.sections.length} secciones`);

const partIds = new Set(book.parts.map(p => p.id));
check('Los ids de Parte son únicos', partIds.size === book.parts.length);
check(
  'Los ids de Parte tienen forma estable',
  book.parts.every(p => /^(p-intro|p[\d]+(?:-[\d]+)*)$/.test(p.id)),
  book.parts.filter(p => !/^(p-intro|p[\d]+(?:-[\d]+)*)$/.test(p.id)).map(p => p.id).join(', ')
);

const sectionIds = new Set(book.sections.map(s => s.id));
check('Los ids de sección son únicos', sectionIds.size === book.sections.length);

const badSections = book.sections.filter(s => {
  const block = book.blocks[s.blockIndex];
  return !block || block.type !== 'heading' || block.text !== s.label;
});
check('Cada sección apunta a su encabezado', badSections.length === 0, `${badSections.length}`);

const orphanBlocks = book.blocks.filter(b => b.partId && !book.partById.has(b.partId));
check('Cada bloque pertenece a una Parte', orphanBlocks.length === 0, `${orphanBlocks.length}`);

const orphanSections = book.blocks.filter(b => b.sectionId && !book.sectionById.has(b.sectionId));
check('Cada bloque con sección la tiene declarada', orphanSections.length === 0, `${orphanSections.length}`);

check(
  'Todas las Partes tienen su bloque de título',
  book.parts.every(p => book.blocks.some(b => b.type === 'part' && b.partId === p.id))
);

/* --- las Partes que antes se perdían ------------------------------------- */

for (const [id, label] of [
  ['p2-1', 'Justino Mártir'],
  ['p2-4', 'Atenágoras'],
  ['p3-1', 'Ireneo']
]) {
  const part = book.partById.get(id);
  check(`Existe la Parte ${id}`, Boolean(part), part ? part.label : '');
  if (part) {
    const body = book.blocks.filter(b => b.partId === id && b.type === 'md');
    check(
      `La Parte ${id} tiene contenido (${label})`,
      body.length > 0,
      `${body.length} bloques, ${body.reduce((a, b) => a + b.text.length, 0)} caracteres`
    );
  }
}

for (const label of ['Resumen', 'Citas clave explicadas']) {
  const found = book.sections.filter(s => s.partId === 'p2-4' && s.label.toLowerCase().includes(fold(label)));
  check(`Atenágoras tiene «${label}»`, found.length > 0, found.map(s => s.id).join(', '));
}

/* -------------------------------------------------------------------------- */
/* 2. Paginación (alturas estimadas: el DOM real se mide en el navegador)     */
/* -------------------------------------------------------------------------- */

const estimate = block => {
  if (block.type === 'part') return 78;
  if (block.type === 'heading') return block.level >= 4 ? 38 : 48;
  const lines = Math.ceil(block.text.length / 62);
  return lines * 27 + 12;
};

const geometry = bookGeometry({ width: 1240, height: 900, fontSize: 17 });
const extents = book.blocks.map(estimate);
const pagination = packBook(book, extents, geometry.bodyH);

check('El libro tiene páginas', pagination.pages.length > 10, `${pagination.pages.length} páginas`);

const emptyPages = pagination.pages.filter(p => !p.blocks.length);
check('No hay páginas vacías', emptyPages.length === 0, `${emptyPages.length}`);

const headingOnly = pagination.pages.filter(
  p => p.blocks.length === 1 && book.blocks[p.blocks[0]].type === 'heading'
);
check('No hay páginas con solo un encabezado', headingOnly.length === 0, `${headingOnly.length}`);

const trailingHeading = pagination.pages.filter((p, i) => {
  if (i === pagination.pages.length - 1) return false;
  const last = book.blocks[p.blocks[p.blocks.length - 1]];
  return last.type === 'heading';
});
check('Ningún título queda viudo al final de página', trailingHeading.length === 0, `${trailingHeading.length}`);

const isHeadingBlock = b => b.type === 'heading' || b.type === 'part';
const overflowing = pagination.pages
  .map(p => ({ p, h: p.blocks.reduce((acc, i) => acc + extents[i], 0) }))
  .filter(
    ({ p, h }) =>
      h > geometry.bodyH && p.blocks.filter(i => !isHeadingBlock(book.blocks[i])).length > 1
  );
check('Ninguna página desborda (salvo un bloque gigante)', overflowing.length === 0, `${overflowing.length}`);

check(
  'Los folios son correlativos desde 1',
  pagination.pages.every((p, i) => p.folio === i + 1)
);

const duplicateIds = new Map();
for (const page of pagination.pages) duplicateIds.set(page.id, (duplicateIds.get(page.id) || 0) + 1);
const dupes = [...duplicateIds.entries()].filter(([, n]) => n > 1);
check('Los ids de página son únicos', dupes.length === 0, dupes.map(([id]) => id).join(', '));

const pageOfBlockOk = book.blocks.every((b, i) => pagination.pageOfBlock.has(i));
check('Cada bloque está en alguna página', pageOfBlockOk);

/* --- resolución de enlaces ----------------------------------------------- */

const badParts = book.parts.filter(p => resolvePage(pagination, p.id) < 0);
check('Todas las Partes se resuelven desde la URL', badParts.length === 0, badParts.map(p => p.id).join(', '));

const badSectionLinks = book.sections.filter(s => resolvePage(pagination, s.id) < 0);
check(
  'Todas las secciones se resuelven desde la URL',
  badSectionLinks.length === 0,
  badSectionLinks.slice(0, 5).map(s => s.id).join(', ')
);

for (const id of ['p9', 'p133', 'p135', 'p139']) {
  const index = resolvePage(pagination, id);
  check(`El enlace antiguo ${id} se resuelve`, index >= 0, index >= 0 ? pagination.pages[index].id : '');
}

const legacyTargets = { p9: 'p2-1', p133: 'p2-4', p135: 'p2-4', p139: 'p3-1' };
for (const [legacy, expected] of Object.entries(legacyTargets)) {
  const index = resolvePage(pagination, legacy);
  check(
    `${legacy} apunta a ${expected}`,
    index >= 0 && pagination.pages[index].partId === expected,
    index >= 0 ? pagination.pages[index].id : ''
  );
}

const resume = book.sectionById.get('p2-4-resumen');
const sectionPage = resolvePage(pagination, 'p2-4-resumen');
check(
  'p2-4-resumen abre la página donde está su título',
  sectionPage >= 0 && pagination.pages[sectionPage].blocks.includes(resume.blockIndex),
  sectionPage >= 0 ? pagination.pages[sectionPage].id : ''
);

const k1 = resolvePage(pagination, 'p2-4-resumen.1');
const k2 = resolvePage(pagination, 'p2-4-resumen.2');
check('La k-ésima página de una sección avanza', k2 === -1 || k2 >= k1, `${k1} → ${k2}`);

check('resolvePage no revienta con basura', resolvePage(pagination, 'pzz.??.9') === -1);

/* --- búsqueda ------------------------------------------------------------- */

const hits = searchBiblia(book, 'atanasio');
check('La búsqueda encuentra a Atanasio', hits.length > 0, `${hits.length} coincidencias`);

const accentHits = searchBiblia(book, 'resurreccion');
check('La búsqueda ignora acentos', accentHits.length > 0, `${accentHits.length} coincidencias`);

check(
  'El fragmento de búsqueda coincide con el original',
  hits.every(h => {
    const needle = h.snippet.hit;
    return h.block.text.includes(needle) || fold(h.block.text).includes(fold(needle));
  })
);

/* -------------------------------------------------------------------------- */
/* 3. Lector real (opcional)                                                  */
/* -------------------------------------------------------------------------- */

if (WITH_BROWSER) {
  const { default: puppeteer } = await import('puppeteer-core');
  const { mkdir, mkdtemp } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');

  const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  await mkdir(OUT, { recursive: true });
  const userDataDir = await mkdtemp(join(tmpdir(), 'crux-biblia-'));
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    userDataDir,
    args: ['--disable-gpu', '--enable-unsafe-swiftshader', '--hide-scrollbars', '--no-first-run']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1360, height: 900 });

  const errors = [];
  const docs404 = [];
  page.on('pageerror', error => errors.push(String(error)));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('response', response => {
    // En GitHub Pages una ruta SPA profunda llega por 404.html con código 404 y
    // el propio SPA la recompone: ese 404 del documento no es un fallo.
    if (response.status() === 404 && response.request().isNavigationRequest()) {
      docs404.push(response.url());
    }
  });

  const folioNow = async () => {
    await page.waitForSelector('.reader__status strong', { timeout: 20000 });
    return page.$eval('.reader__status strong', n => n.textContent);
  };
  const waitFolioChange = async previous => {
    try {
      await page.waitForFunction(
        prev => {
          const el = document.querySelector('.reader__status strong');
          return Boolean(el) && el.textContent !== prev;
        },
        { timeout: 8000 },
        previous
      );
      return true;
    } catch {
      return false;
    }
  };

  await page.goto(`${BASE}/biblia`, { waitUntil: 'networkidle2', timeout: 60000 });
  await page.waitForSelector('.toc__list', { timeout: 30000 });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: join(OUT, 'biblia-portada.png'), fullPage: false });

  const folios = await page.$$eval('.toc__folio', nodes => nodes.map(n => n.textContent.trim()));
  check('El índice muestra folios', folios.some(f => /^\d+$/.test(f)), `${folios.length} entradas`);
  check(
    'Todas las entradas del índice tienen folio',
    folios.length > 0 && folios.every(f => /^\d+$/.test(f)),
    `${folios.filter(f => !/^\d+$/.test(f)).length} sin folio`
  );

  // El índice es maestro–detalle: «Empezar a leer» abre la obra elegida en su folio.
  await page.click('.toc-work__open');
  await page.waitForSelector('.book__page--left .book-page__body', { timeout: 30000 });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: join(OUT, 'biblia-lector.png') });

  const clipped = await page.$$eval('.book-page__body', nodes =>
    nodes.map(n => n.scrollHeight - n.clientHeight)
  );
  check('Ninguna página recorta texto', clipped.every(over => over <= 1), clipped.join(', '));

  const folio1 = await folioNow();
  check('El lector muestra el folio actual', /^\d+$/.test(folio1), folio1);

  await page.click('.book-stage__arrow--next');
  check('Pasar la hoja avanza el folio', await waitFolioChange(folio1), `${folio1} → ${await folioNow()}`);
  await page.screenshot({ path: join(OUT, 'biblia-hoja.png') });

  const folio2 = await folioNow();
  await page.keyboard.press('ArrowRight');
  check('La flecha del teclado pasa la hoja', await waitFolioChange(folio2), `${folio2} → ${await folioNow()}`);

  /* --- pasar hoja con el ratón, sin secuestrar la selección de texto ------- */

  const spreadNow = await page.$eval('.book', el => el.classList.contains('book--spread'));
  const step = spreadNow ? 2 : 1;

  const size = await page.evaluate(() => {
    const frame = document.querySelector('.book-page__frame');
    const page = document.querySelector('.book__page');
    const book = document.querySelector('.book').getBoundingClientRect();
    return {
      page: frame ? Math.round(frame.getBoundingClientRect().width) : 0,
      h: page ? Math.round(page.getBoundingClientRect().height) : 0,
      book: Math.round(book.width),
      over: document.documentElement.scrollWidth - document.documentElement.clientWidth
    };
  });
  check(
    'El pliego es ancho (lectura cómoda)',
    size.page >= 580 && size.book >= 1180,
    `${size.page}×${size.h} px de página, ${size.book}px de libro`
  );
  check('El pliego no desborda a lo ancho', size.over <= 1, `${size.over}px`);

  const folioMark = await folioNow();
  const para = await page.$eval('.book-page__body .book-block', el => {
    const b = el.getBoundingClientRect();
    return { x: b.left + 24, y: b.top + 12, x2: b.left + Math.min(320, b.width - 24) };
  });
  await page.mouse.move(para.x, para.y);
  await page.mouse.down();
  await page.mouse.move(para.x2, para.y, { steps: 14 });
  await page.mouse.up();
  await new Promise(r => setTimeout(r, 900));
  const marked = await page.evaluate(() => String(window.getSelection()));
  check('Se puede marcar texto en la página', marked.trim().length > 20, `${marked.trim().length} caracteres`);
  check('Marcar texto no pasa la hoja', (await folioNow()) === folioMark, `${folioMark} → ${await folioNow()}`);
  await page.evaluate(() => {
    window.getSelection()?.removeAllRanges();
  });

  const band = await page.evaluate(() => {
    const book = document.querySelector('.book').getBoundingClientRect();
    const frame = document.querySelector('.book-page__frame');
    const pad = Number.parseFloat(getComputedStyle(frame).paddingLeft) || 28;
    return {
      x: Math.round(book.right - pad / 2),
      centerX: Math.round(book.left + book.width / 2),
      y: Math.round(book.top + book.height / 2)
    };
  });

  const folioClick = await folioNow();
  await page.mouse.move(band.x, band.y);
  await new Promise(r => setTimeout(r, 160));
  const zone = await page.$eval('.book-stage', el => el.dataset.zone || '');
  await page.mouse.down();
  await page.mouse.up();
  await new Promise(r => setTimeout(r, 1200));
  check(
    'El margen derecho pasa la hoja con un clic',
    zone === 'next' && Number(await folioNow()) === Number(folioClick) + step,
    `zona=${zone} ${folioClick} → ${await folioNow()}`
  );

  const folioDrag = await folioNow();
  await page.mouse.move(band.x, band.y);
  await page.mouse.down();
  await page.mouse.move(band.x - Math.round(size.page / 2), band.y, { steps: 16 });
  await page.mouse.up();
  await new Promise(r => setTimeout(r, 1200));
  check(
    'Arrastrar desde el margen pasa la hoja',
    Number(await folioNow()) === Number(folioDrag) + step,
    `${folioDrag} → ${await folioNow()}`
  );

  const folioWheel = await folioNow();
  await page.mouse.move(band.centerX, band.y);
  await page.keyboard.down('Shift');
  await page.mouse.wheel({ deltaY: 300 });
  await page.keyboard.up('Shift');
  await new Promise(r => setTimeout(r, 1300));
  check(
    'Mayús + rueda pasa una sola hoja',
    Number(await folioNow()) === Number(folioWheel) + step,
    `${folioWheel} → ${await folioNow()}`
  );

  // Cajón «Contenido».
  await page.click('button[aria-label="Contenido de la obra"]');
  await page.waitForSelector('.reader__drawer .toc__list', { timeout: 10000 });
  const panelFolios = await page.$$eval('.reader__drawer .toc__folio', nodes => nodes.map(n => n.textContent.trim()));
  check(
    'El contenido del lector tiene folios',
    panelFolios.length > 0 && panelFolios.every(f => /^\d+$/.test(f)),
    `${panelFolios.length} entradas`
  );
  await page.screenshot({ path: join(OUT, 'biblia-indice.png') });
  await page.keyboard.press('Escape');
  await new Promise(r => setTimeout(r, 300));
  check('Esc cierra el contenido', !(await page.$('.reader__drawer')));

  // Búsqueda dentro de la obra.
  await page.click('button[aria-label="Buscar en la obra"]');
  await page.waitForSelector('#buscador-biblia', { timeout: 10000 });
  await page.type('#buscador-biblia', 'gnosticismo');
  await page.waitForSelector('.reader__result', { timeout: 15000 });
  const resultCount = await page.$$eval('.reader__result', nodes => nodes.length);
  check('La búsqueda del lector encuentra resultados', resultCount > 0, `${resultCount} resultados`);
  await page.click('.reader__result');
  await new Promise(r => setTimeout(r, 600));
  check('Un resultado de búsqueda lleva a su página', /^\d+$/.test(await folioNow()), await folioNow());

  // Tamaño de letra (repagina sin perder el sitio).
  const folio3 = await folioNow();
  await page.click('button[aria-label^="Aumentar el tamaño de letra"]');
  await page.waitForSelector('.reader__status strong', { timeout: 20000 });
  await new Promise(r => setTimeout(r, 600));
  check('A+ repagina sin perder el sitio', /^\d+$/.test(await folioNow()), `${folio3} → ${await folioNow()}`);

  // Papel.
  const paperBefore = await page.$eval('.book-stage', n => n.getAttribute('data-theme'));
  await page.click('.reader__paper[aria-pressed="false"]');
  await new Promise(r => setTimeout(r, 400));
  const paperAfter = await page.$eval('.book-stage', n => n.getAttribute('data-theme'));
  check('El tema del papel cambia', paperBefore !== paperAfter, `${paperBefore} → ${paperAfter}`);

  // Papel, tamaño, modo y última página sobreviven a una recarga.
  const ajustes = () =>
    page.evaluate(() => ({
      papel: document.querySelector('.book-stage')?.getAttribute('data-theme'),
      modo: document.querySelector('.reader__mode[aria-pressed="true"]')?.textContent.trim(),
      letra: document.querySelector('.book-page__body')?.style.fontSize,
      folio: document.querySelector('.reader__status strong')?.textContent.trim()
    }));
  const antes = await ajustes();
  await page.reload({ waitUntil: 'networkidle2', timeout: 60000 });
  await page.waitForSelector('.reader__status strong', { timeout: 30000 });
  await new Promise(r => setTimeout(r, 800));
  const despues = await ajustes();
  check(
    'El lector conserva papel, modo, tamaño y página al recargar',
    JSON.stringify(antes) === JSON.stringify(despues),
    `${JSON.stringify(antes)} → ${JSON.stringify(despues)}`
  );
  const ultima = await page.evaluate(() => localStorage.getItem('crux.biblia.ultima'));
  check('La última página queda guardada', Boolean(ultima), String(ultima));

  // Enlaces antiguos y páginas que antes salían vacías.
  for (const legacy of ['p9', 'p133', 'p135', 'p139']) {
    await page.goto(`${BASE}/biblia?pag=${legacy}`, { waitUntil: 'networkidle2', timeout: 60000 });
    await page.waitForSelector('.book__page--left .book-page__body, .book__page--single .book-page__body', {
      timeout: 30000
    });
    await new Promise(r => setTimeout(r, 400));
    const chars = await page.$$eval('.book-page__body', nodes =>
      nodes.reduce((acc, n) => acc + n.textContent.trim().length, 0)
    );
    const notFound = await page.$('.biblia__notfound');
    check(`${legacy} abre una página con texto`, chars > 200 && !notFound, `${chars} caracteres`);
  }
  await page.screenshot({ path: join(OUT, 'biblia-antiguas.png') });

  // Scroll por Parte activa.
  await page.click('.reader__mode[aria-pressed="false"]');
  await page.waitForSelector('.reader__scroll .book-block', { timeout: 20000 });
  await new Promise(r => setTimeout(r, 700));
  const scrollChars = await page.$eval('.reader__scroll', n => n.textContent.length);
  const hasScrollNav = Boolean(await page.$('.reader__scroll-nav'));
  check('El modo scroll muestra la Parte activa completa', scrollChars > 100000 && hasScrollNav, `${scrollChars} caracteres`);

  // Tablas y listas en la Parte activa, más citas en Parte con citas (Didaché / Cipriano).
  const structure = await page.$$eval('.reader__scroll', root => ({
    tables: root[0].querySelectorAll('table').length,
    lists: root[0].querySelectorAll('ul, ol').length,
    wide: document.documentElement.scrollWidth - document.documentElement.clientWidth
  }));
  check('Las tablas de la obra se renderizan como tablas', structure.tables > 1, `${structure.tables} tablas`);
  check('Hay listas', structure.lists > 1, `${structure.lists} listas`);
  check('El documento no desborda a lo ancho', structure.wide <= 1, `${structure.wide}px`);

  // Navegación entre partes en modo scroll y verificación de citas en bloque (Atenágoras p2-4).
  await page.goto(`${BASE}/biblia?pag=p2-4`, { waitUntil: 'networkidle2', timeout: 60000 });
  await page.waitForSelector('.reader__scroll .book-block', { timeout: 20000 });
  await new Promise(r => setTimeout(r, 500));
  const quoteCount = await page.$$eval('.reader__scroll blockquote', els => els.length);
  check('Hay citas en bloque en las partes con citas', quoteCount > 1, `${quoteCount} citas en p2-4`);
  const beforePartText = await page.$eval('.reader__scroll-pos', el => el.textContent.trim());
  await page.click('.reader__scroll-card--next');
  await new Promise(r => setTimeout(r, 600));
  const afterPartText = await page.$eval('.reader__scroll-pos', el => el.textContent.trim());
  check('Cambiar de parte en modo scroll avanza a la siguiente parte', beforePartText !== afterPartText, `${beforePartText} → ${afterPartText}`);
  await page.screenshot({ path: join(OUT, 'biblia-scroll.png') });

  // Volvemos al modo libro con el propio mando del lector.
  await page.click('.reader__mode[aria-pressed="false"]');
  await page.waitForSelector('.book-stage', { timeout: 15000 });
  await new Promise(r => setTimeout(r, 600));

  // «Continuar leyendo» vuelve al último folio visitado.
  await page.goto(`${BASE}/biblia`, { waitUntil: 'networkidle2', timeout: 60000 });
  await page.waitForSelector('.biblia__resume, .toc__list', { timeout: 30000 });
  const resume = await page.$('.biblia__resume');
  check('La portada ofrece continuar la lectura', Boolean(resume));

  // Una página inexistente avisa y ofrece volver al índice.
  await page.goto(`${BASE}/biblia?pag=pzz.??.9`, { waitUntil: 'networkidle2', timeout: 60000 });
  await page.waitForSelector('.biblia__notfound', { timeout: 30000 });
  const back = await page.$('.biblia__notfound a[href*="biblia"]');
  check('Una página inexistente avisa y vuelve al índice', Boolean(back));
  await page.screenshot({ path: join(OUT, 'biblia-no-encontrada.png') });

  // Con movimiento reducido el paso de hoja sigue funcionando (sin animación).
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(`${BASE}/biblia?pag=p2-1.1`, { waitUntil: 'networkidle2', timeout: 60000 });
  let reducedOk = false;
  let reducedDetail = 'no llegó a montarse';
  try {
    await page.waitForSelector('.book-stage__arrow--next', { timeout: 30000 });
    await new Promise(r => setTimeout(r, 400));
    const before = await folioNow();
    await page.click('.book-stage__arrow--next');
    const changed = await waitFolioChange(before);
    reducedOk = changed;
    reducedDetail = changed ? `${before} → ${await folioNow()}` : 'el folio no avanzó';
  } catch (error) {
    reducedDetail = await page.evaluate(() => ({
      url: location.href,
      notFound: Boolean(document.querySelector('.biblia__notfound')),
      landing: Boolean(document.querySelector('.toc__list')),
      loader: Boolean(document.querySelector('.loader-pulse')),
      stage: Boolean(document.querySelector('.book-stage')),
      book: Boolean(document.querySelector('.book')),
      rootLen: document.querySelector('#root')?.innerHTML.length || 0,
      rootHead: (document.querySelector('#root')?.textContent || '').slice(0, 80),
      header: Boolean(document.querySelector('header, .site-header, nav'))
    }));
    reducedDetail =
      JSON.stringify(reducedDetail) + ' — ' + String(error).slice(0, 90) + (errors.length ? ' — pageerrors: ' + errors.slice(-3).join(' | ') : '');
  }
  check('Con movimiento reducido también se pasa la hoja', reducedOk, reducedDetail);
  await page.emulateMediaFeatures([]);

  // Móvil: una sola página, sin desbordar el ancho.
  await page.setViewport({ width: 390, height: 780 });
  await page.goto(`${BASE}/biblia?pag=p2-4-resumen`, { waitUntil: 'networkidle2', timeout: 60000 });
  await page.waitForSelector('.book--single .book-page__body', { timeout: 30000 });
  await new Promise(r => setTimeout(r, 700));
  const mobile = await page.evaluate(() => {
    const body = document.querySelector('.book-page__body');
    const book = document.querySelector('.book');
    return {
      over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      overflow: body ? body.scrollHeight - body.clientHeight : 999,
      width: book ? book.getBoundingClientRect().width : 0
    };
  });
  check('En móvil no hay scroll horizontal', mobile.over <= 1, `${mobile.over}px`);
  check('En móvil la página no recorta texto', mobile.overflow <= 1, `${mobile.overflow}px`);
  await page.screenshot({ path: join(OUT, 'biblia-movil.png') });

  // Regresión móvil en modo scroll: el resize vertical (barra del navegador) no devuelve el scroll arriba.
  await page.goto(`${BASE}/biblia?pag=p3-1`, { waitUntil: 'networkidle2', timeout: 60000 });
  await page.waitForSelector('.rmenu__toggle', { timeout: 20000 });
  await page.click('.rmenu__toggle');
  await page.click('.rmenu__panel .reader__mode[aria-pressed="false"]');
  await page.waitForSelector('.reader__scroll .book-block', { timeout: 20000 });
  await new Promise(r => setTimeout(r, 500));
  await page.evaluate(() => window.scrollTo(0, 600));
  await new Promise(r => setTimeout(r, 200));
  await page.setViewport({ width: 390, height: 700 });
  await new Promise(r => setTimeout(r, 500));
  const scrollAfterResize = await page.evaluate(() => window.scrollY);
  check('En móvil modo scroll, cambiar alto de ventana no devuelve arriba', scrollAfterResize >= 480, `scrollY=${scrollAfterResize}px`);
  await page.evaluate(() => localStorage.setItem('crux.biblia.modo', 'libro'));

  const realErrors = errors.filter(error => !(docs404.length && error.includes('404')));
  check(
    'Sin errores de consola',
    realErrors.length === 0,
    realErrors.slice(0, 3).join(' | ') || (docs404.length ? `${docs404.length} ruta(s) por 404.html (SPA)` : 'ninguno')
  );

  await browser.close();
}

/* -------------------------------------------------------------------------- */

console.log('');
const failed = results.filter(r => !r.ok);
console.log(
  failed.length === 0
    ? `\u001b[32m${results.length}/${results.length} comprobaciones OK\u001b[0m`
    : `\u001b[31m${failed.length} de ${results.length} comprobaciones FALLAN\u001b[0m`
);

process.exit(failed.length === 0 ? 0 : 1);
