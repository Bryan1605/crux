/**
 * QA de las vistas del índice (/estudio): Tarjetas · Lista · Carrusel.
 *
 *   node scripts/qa-vistas.mjs
 *
 * Requiere el servidor de desarrollo en http://localhost:5173.
 * Deja capturas en C:\Users\PC\AppData\Local\Temp\opencode\crux.
 */
import puppeteer from 'puppeteer-core';
import { mkdir, mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT = 'C:\\Users\\PC\\AppData\\Local\\Temp\\opencode\\crux';
const BASE = process.env.CRUX_BASE || 'http://localhost:5173';

const wait = ms => new Promise(r => setTimeout(r, ms));

await mkdir(OUT, { recursive: true });

const userDataDir = await mkdtemp(join(tmpdir(), 'crux-vistas-'));
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  userDataDir,
  args: ['--disable-gpu', '--enable-unsafe-swiftshader', '--hide-scrollbars', '--no-first-run']
});

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
};

async function makePage(reduced = 'no-preference', width = 1280, height = 900) {
  const page = await browser.newPage();
  await page.setViewport({ width, height });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: reduced }]);
  page.on('pageerror', e => console.log('  [pageerror]', e.message));
  page.on('console', m => {
    if (m.type() === 'error') console.log('  [console.error]', m.text());
  });
  return page;
}

const clickView = (page, label) =>
  page.evaluate(text => {
    const btn = [...document.querySelectorAll('.view-toggle__btn')].find(b =>
      b.textContent.trim().toLowerCase().includes(text)
    );
    if (btn) btn.click();
    return Boolean(btn);
  }, label.toLowerCase());

/** Ninguna vista debe provocar scroll horizontal en la página. */
async function checkNoOverflow(page, label) {
  const m = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth,
    win: document.documentElement.clientWidth
  }));
  check(`sin desbordamiento horizontal (${label})`, m.doc <= m.win + 1, `${m.doc}px vs ${m.win}px`);
}

try {
  // ---------------------------------------------------------------- escritorio
  let page = await makePage();
  await page.goto(`${BASE}/estudio`, { waitUntil: 'domcontentloaded' });
  await wait(2500);

  const toggle = await page.$$eval('.view-toggle__btn', els => els.map(e => e.textContent.trim()));
  check('conmutador con 3 vistas', toggle.length === 3, toggle.join(' | '));

  const initial = await page.evaluate(() => ({
    grid: Boolean(document.querySelector('.estudio__grid')),
    list: Boolean(document.querySelector('.estudio__list')),
    carousel: Boolean(document.querySelector('.concave-carousel')),
    stored: localStorage.getItem('crux:estudio-vista')
  }));
  check('vista por defecto = tarjetas', initial.grid && !initial.list && !initial.carousel, JSON.stringify(initial));
  check('preferencia persistida = cards', initial.stored === 'cards', String(initial.stored));
  await page.screenshot({ path: `${OUT}/v-cards.png` });

  // ---------------------------------------------------------------- línea de tiempo
  const tlPage = await makePage();
  await tlPage.goto(`${BASE}/estudio`, { waitUntil: 'domcontentloaded' });
  await wait(2600);
  await tlPage.evaluate(() => document.querySelector('.timeline-section')?.scrollIntoView({ block: 'start' }));
  await wait(800);

  const tl = await tlPage.evaluate(() => {
    const section = document.querySelector('.timeline-section');
    const cards = [...document.querySelectorAll('.timeline__card')];
    const eras = [...document.querySelectorAll('.timeline__era')].map(e => e.textContent.trim());
    const chips = [...document.querySelectorAll('.timeline__chips .chip')].map(c => ({
      label: c.textContent.trim(),
      pressed: c.getAttribute('aria-pressed')
    }));
    const scroller = document.querySelector('.timeline__scroller');
    return {
      section: Boolean(section),
      cards: cards.length,
      linked: cards.filter(c => c.tagName === 'A').length,
      withDate: cards.filter(c => c.querySelector('.timeline__date')).length,
      withTitle: cards.filter(c => c.querySelector('.timeline__title')).length,
      eras,
      chips,
      scrollable: scroller ? scroller.scrollWidth > scroller.clientWidth : false,
      t0: scroller?.scrollLeft ?? 0
    };
  });
  check('sección línea de tiempo en /estudio', tl.section);
  check('pinta los hitos de los personajes', tl.cards >= 24, `${tl.cards} tarjetas`);
  check('todas las tarjetas tienen fecha y título', tl.withDate === tl.cards && tl.withTitle === tl.cards, `${tl.withDate}/${tl.withTitle}`);
  check('todas las tarjetas enlazan a su ficha', tl.linked === tl.cards, `${tl.linked}/${tl.cards} con href`);
  check('línea de eras pintada', tl.eras.length >= 3, tl.eras.join(' · '));
  check('filtros por tipo presentes', tl.chips.length >= 2, tl.chips.map(c => c.label).join(' | '));
  check('el carrete tiene recorrido horizontal', tl.scrollable, '');
  await tlPage.screenshot({ path: `${OUT}/v-timeline.png` });

  const tlScroll = await tlPage.$eval('.timeline__scroller', el => {
    el.scrollLeft = 0;
    return el.scrollLeft;
  });
  check('carrete inicia a la izquierda', tlScroll <= 6, `${tlScroll}px`);

  // Flecha → desplaza y teclado también
  await tlPage.evaluate(() => {
    const btns = [...document.querySelectorAll('.timeline__nav')];
    btns[btns.length - 1].click();
  });
  await wait(800);
  const tlAfterArrow = await tlPage.$eval('.timeline__scroller', el => el.scrollLeft);
  check('el botón → desplaza la línea', tlAfterArrow > 100, `${tlAfterArrow}px`);

  await tlPage.evaluate(() => document.querySelector('.timeline__scroller').scrollLeft = 0);
  await wait(300);
  await tlPage.focus('.timeline__scroller');
  await tlPage.keyboard.press('ArrowRight');
  await wait(800);
  const tlAfterKey = await tlPage.$eval('.timeline__scroller', el => el.scrollLeft);
  check('la tecla → desplaza la línea', tlAfterKey > 100, `${tlAfterKey}px`);

  // El filtro por tipo marca el chip
  await tlPage.evaluate(() => {
    const chip = [...document.querySelectorAll('.timeline__chips .chip')].find(c => /personaje/i.test(c.textContent));
    chip?.click();
  });
  await wait(500);
  const chipState = await tlPage.evaluate(() => {
    const pressed = [...document.querySelectorAll('.timeline__chips .chip')].filter(c => c.getAttribute('aria-pressed') === 'true');
    return { n: pressed.length, label: pressed[0]?.textContent.trim() };
  });
  check('el filtro Personajes se marca', chipState.n === 1 && /personaje/i.test(chipState.label || ''), JSON.stringify(chipState));

  // Un hito navega a su ficha (todo el camino, no solo href)
  const firstHref = await tlPage.$eval('.timeline__card', el => el.getAttribute('href'));
  await tlPage.click('.timeline__card');
  await wait(1400);
  const afterNav = tlPage.url();
  check('clic en un hito navega a su ficha', afterNav.includes('/estudio/personajes/') && afterNav !== `${BASE}/estudio`, `${firstHref}`);
  await tlPage.screenshot({ path: `${OUT}/v-timeline-personaje.png` });
  await tlPage.goBack();
  await wait(1600);
  await tlPage.close();

  // Lista
  check('clic en Lista', await clickView(page, 'lista'));
  await wait(700);
  const rows = await page.$$eval('.row-card', els => els.length);
  check('la lista pinta filas', rows > 10, `${rows} filas`);
  await checkNoOverflow(page, 'lista');
  await page.screenshot({ path: `${OUT}/v-list.png` });

  // Carrusel
  check('clic en Carrusel', await clickView(page, 'carrusel'));
  await wait(900);
  const car = await page.evaluate(() => {
    const scroller = document.querySelector('.concave-carousel__scroller');
    const items = [...document.querySelectorAll('.concave-carousel__item')];
    if (!scroller || !items.length) return { items: items.length };
    return {
      items: items.length,
      scrollWidth: scroller.scrollWidth,
      clientWidth: scroller.clientWidth,
      first: items[0].style.transform,
      firstOpacity: items[0].style.opacity,
      rotated: items.filter(i => /rotateY/.test(i.style.transform || '')).length,
      perspective: getComputedStyle(scroller).perspective,
      snaps: getComputedStyle(items[0]).scrollSnapAlign
    };
  });
  check('el carrusel pinta tarjetas', car.items > 10, `${car.items} items`);
  check('hay recorrido horizontal', car.scrollWidth > car.clientWidth * 2, `${car.scrollWidth}px`);
  check('perspectiva compartida activa', car.perspective && car.perspective !== 'none', String(car.perspective));
  check('la tarjeta centrada se transforma (rotateY)', /rotateY/.test(car.first || ''), String(car.first));
  check('varias tarjetas giran hacia el centro', car.rotated >= 3, `${car.rotated} tarjetas con rotateY`);
  check('la tarjeta centrada va a plena opacidad', Number(car.firstOpacity) > 0.9, String(car.firstOpacity));
  check('snap al centro', car.snaps === 'center', String(car.snaps));
  await checkNoOverflow(page, 'carrusel');
  await page.screenshot({ path: `${OUT}/v-carousel.png` });

  // Flecha siguiente desplaza
  const before = await page.$eval('.concave-carousel__scroller', el => el.scrollLeft);
  await page.evaluate(() => {
    const btns = [...document.querySelectorAll('.concave-carousel__btn')];
    btns[btns.length - 1].click();
  });
  await wait(900);
  const after = await page.$eval('.concave-carousel__scroller', el => el.scrollLeft);
  check('el botón → desplaza', after > before + 50, `${before} → ${after}`);

  // La rueda vertical mueve el carrusel
  const wheelBefore = after;
  await page.evaluate(() => {
    const scroller = document.querySelector('.concave-carousel__scroller');
    scroller.dispatchEvent(new WheelEvent('wheel', { deltaY: 400, bubbles: true, cancelable: true }));
  });
  await wait(400);
  const wheelAfter = await page.$eval('.concave-carousel__scroller', el => el.scrollLeft);
  check('la rueda mueve el carrusel', wheelAfter > wheelBefore + 50, `${wheelBefore} → ${wheelAfter}`);

  // Persistencia tras recargar
  await page.reload({ waitUntil: 'domcontentloaded' });
  await wait(2200);
  const persisted = await page.evaluate(() => ({
    carousel: Boolean(document.querySelector('.concave-carousel')),
    stored: localStorage.getItem('crux:estudio-vista')
  }));
  check('la vista persiste al recargar', persisted.carousel && persisted.stored === 'carousel', JSON.stringify(persisted));

  // Vuelta a tarjetas
  await clickView(page, 'tarjetas');
  await wait(800);
  // La rejilla queda bajo el pliegue: hay que acercarla para que el
  // IntersectionObserver la revele.
  await page.evaluate(() => document.querySelector('.estudio__grid')?.scrollIntoView({ block: 'start' }));
  await wait(1400);
  const backToGrid = await page.evaluate(() => ({
    grid: Boolean(document.querySelector('.estudio__grid')),
    revealed: document.querySelectorAll('.estudio__grid .study-card.is-revealed').length
  }));
  check('vuelve a la rejilla', backToGrid.grid && backToGrid.revealed > 0, JSON.stringify(backToGrid));
  check('«Todos» va sin sidebar de temas', !(await page.$('.estudio__side')));

  // ---------------------------------------------------------------- temas
  const temasPage = await makePage();
  await temasPage.goto(`${BASE}/estudio?cat=01-fundamentos`, { waitUntil: 'domcontentloaded' });
  await wait(2200);
  const side = await temasPage.evaluate(() => {
    const nav = document.querySelector('.estudio__side');
    const links = [...document.querySelectorAll('.estudio__side a')];
    return {
      label: nav?.getAttribute('aria-label'),
      sticky: nav ? getComputedStyle(nav).position : '',
      temas: links.filter(a => a.dataset.kind === 'tema').length,
      sum: links.reduce((n, a) => n + Number(a.querySelector('.estudio__side-count')?.textContent || 0), 0),
      first: links[0]?.textContent.trim(),
      broken: links.filter(a => !document.getElementById(a.getAttribute('href').slice(1))).length
    };
  });
  check('Fundamentos: sidebar con 13 temas', side.temas === 13, `${side.temas} · ${side.label}`);
  check('los recuentos de la sidebar suman 92', side.sum === 92, `${side.sum}`);
  check('«Empieza aquí» va la primera', /^Empieza aquí/.test(side.first || ''), String(side.first));
  check('cada tema enlaza a su grupo', side.broken === 0, `${side.broken} sin destino`);
  check('la sidebar es sticky en escritorio', side.sticky === 'sticky', side.sticky);

  await temasPage.evaluate(() => {
    const link = [...document.querySelectorAll('.estudio__side a')].find(a => a.textContent.includes('Últimos tiempos'));
    link?.click();
  });
  await wait(1600);
  const jumped = await temasPage.evaluate(() => {
    const link = [...document.querySelectorAll('.estudio__side a')].find(a => a.textContent.includes('Últimos tiempos'));
    const head = document.getElementById(link.getAttribute('href').slice(1));
    return {
      top: Math.round(head.getBoundingClientRect().top),
      current: link.getAttribute('aria-current'),
      others: document.querySelectorAll('.estudio__side a[aria-current="true"]').length
    };
  });
  check(
    'clic en un tema baja a su grupo y queda aria-current',
    jumped.current === 'true' && jumped.others === 1 && jumped.top >= 0 && jumped.top < 260,
    JSON.stringify(jumped)
  );
  await temasPage.screenshot({ path: `${OUT}/v-temas.png` });

  const enVista = () =>
    temasPage.evaluate(() => ({
      cards: document.querySelectorAll('.estudio__grid .study-card').length,
      rows: document.querySelectorAll('.row-card').length,
      car: document.querySelectorAll('.concave-carousel__item').length,
      groups: document.querySelectorAll('.estudio__group-head h2').length
    }));
  const vCards = await enVista();
  await clickView(temasPage, 'lista');
  await wait(700);
  const vList = await enVista();
  await temasPage.screenshot({ path: `${OUT}/v-temas-lista.png` });
  await clickView(temasPage, 'carrusel');
  await wait(1000);
  const vCar = await enVista();
  check(
    'las tres vistas muestran las mismas 92 fichas',
    vCards.cards === 92 && vList.rows === 92 && vCar.car === 92,
    `tarjetas ${vCards.cards} · lista ${vList.rows} · carrusel ${vCar.car}`
  );
  check('tarjetas y lista se agrupan por tema (14 grupos)', vCards.groups === 14 && vList.groups === 14, `${vCards.groups}/${vList.groups}`);

  const carInfo = () => temasPage.$eval('.estudio__carousel-count', el => el.textContent.trim()).catch(() => '');
  const car0 = await carInfo();
  check('el carrusel cuenta «1 de 92 · Empieza aquí»', car0 === '1 de 92 · Empieza aquí', car0);
  await temasPage.evaluate(() => {
    [...document.querySelectorAll('.estudio__jump-btn')].find(b => b.textContent.trim() === 'Cristo')?.click();
  });
  await wait(1400);
  const car1 = await carInfo();
  check('«Saltar a: Cristo» lleva el carrusel a ese tema', / · Cristo$/.test(car1), car1);
  await temasPage.screenshot({ path: `${OUT}/v-temas-carrusel.png` });
  await clickView(temasPage, 'tarjetas');
  await temasPage.close();

  const temasMovil = await makePage('no-preference', 390, 844);
  await temasMovil.goto(`${BASE}/estudio?cat=01-fundamentos`, { waitUntil: 'domcontentloaded' });
  await wait(2200);
  const sideMovil = await temasMovil.evaluate(() => {
    const nav = document.querySelector('.estudio__side');
    return {
      position: nav ? getComputedStyle(nav).position : '',
      tabs: nav ? nav.scrollWidth > nav.clientWidth : false
    };
  });
  check('móvil: los temas son pestañas con scroll horizontal, sin sticky', sideMovil.position !== 'sticky' && sideMovil.tabs, JSON.stringify(sideMovil));
  await checkNoOverflow(temasMovil, 'móvil temas');
  await temasMovil.screenshot({ path: `${OUT}/v-mobile-temas.png` });
  await temasMovil.close();

  // ---------------------------------------------------------------- card común
  for (const [w, h] of [[1280, 900], [900, 1000], [390, 844]]) {
    for (const ruta of ['/estudio', '/estudio?cat=03-personajes']) {
      const cp = await makePage('reduce', w, h);
      await cp.goto(`${BASE}${ruta}`, { waitUntil: 'domcontentloaded' });
      await wait(1800);
      const r = await cp.evaluate(() => {
        const cards = [...document.querySelectorAll('.estudio__grid .study-card')];
        const fallos = [];
        for (const card of cards) {
          const link = card.querySelector('.study-card__link');
          const stats = card.querySelector('.study-card__stats');
          const cta = card.querySelector('.study-card__cta');
          const name = card.querySelector('.study-card__title')?.textContent.trim();
          if (!link || !stats || !cta) {
            fallos.push(`${name}: falta pieza`);
            continue;
          }
          const L = link.getBoundingClientRect();
          const S = stats.getBoundingClientRect();
          const C = cta.getBoundingClientRect();
          const dds = [...stats.querySelectorAll('dd')];
          const visible = el => getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().height > 0;
          if (!visible(stats) || !visible(cta)) fallos.push(`${name}: oculto`);
          else if (S.right > L.right + 1 || C.right > L.right + 1 || C.bottom > L.bottom + 1) fallos.push(`${name}: se sale`);
          else if (C.top < S.bottom - 1) fallos.push(`${name}: cifras y botón en la misma fila`);
          else if (C.width < L.width - 60) fallos.push(`${name}: botón no ocupa el ancho`);
          else if (dds.some(dd => dd.scrollWidth > dd.parentElement.clientWidth + 1)) fallos.push(`${name}: cifra cortada`);
        }
        return {
          n: cards.length,
          fallos,
          personajes: document.querySelectorAll('.study-card__nav').length,
          doc: document.documentElement.scrollWidth,
          win: document.documentElement.clientWidth
        };
      });
      check(
        `card común ${w}px ${ruta}: cifras y botón visibles y sin desbordar`,
        r.n > 0 && r.fallos.length === 0 && r.doc <= r.win + 1,
        r.fallos.slice(0, 3).join(' | ') || `${r.n} cards`
      );
      if (ruta.includes('personajes') && w === 1280) {
        check('personajes con escenas llevan flechas de imagen', r.personajes >= 2, `${r.personajes} flechas`);
        await cp.screenshot({ path: `${OUT}/v-card-personajes.png` });
      }
      if (ruta === '/estudio') await cp.screenshot({ path: `${OUT}/v-card-${w}.png` });
      await cp.close();
    }
  }

  // ---------------------------------------------------------------- móvil
  const mobile = await makePage('no-preference', 390, 844);
  await mobile.goto(`${BASE}/estudio`, { waitUntil: 'domcontentloaded' });
  await wait(2200);

  const mobileTl = await mobile.evaluate(() => {
    const scroller = document.querySelector('.timeline__scroller');
    const nav = document.querySelector('.timeline__nav');
    return {
      has: Boolean(scroller),
      scrollWidth: scroller?.scrollWidth || 0,
      clientWidth: scroller?.clientWidth || 0,
      navDisplay: nav ? getComputedStyle(nav).display : 'none'
    };
  });
  check('línea de tiempo en móvil', mobileTl.has && mobileTl.scrollWidth > mobileTl.clientWidth, `ancho ${mobileTl.scrollWidth}px`);
  check('sin botones ‹ › en móvil (gesto táctil)', mobileTl.navDisplay === 'none', String(mobileTl.navDisplay));
  await checkNoOverflow(mobile, 'móvil línea de tiempo');
  await mobile.screenshot({ path: `${OUT}/v-mobile-timeline.png` });

  await clickView(mobile, 'carrusel');
  await wait(900);
  const mobileCar = await mobile.evaluate(() => {
    const scroller = document.querySelector('.concave-carousel__scroller');
    return { has: Boolean(scroller), scrollWidth: scroller?.scrollWidth || 0, clientWidth: scroller?.clientWidth || 0 };
  });
  check('carrusel en móvil', mobileCar.has && mobileCar.scrollWidth > mobileCar.clientWidth, JSON.stringify(mobileCar));
  await checkNoOverflow(mobile, 'móvil carrusel');
  await mobile.screenshot({ path: `${OUT}/v-mobile-carousel.png` });
  await clickView(mobile, 'lista');
  await wait(600);
  await checkNoOverflow(mobile, 'móvil lista');
  await mobile.screenshot({ path: `${OUT}/v-mobile-list.png` });
  await mobile.close();

  // ---------------------------------------------------------------- Biblia Patrística
  const bp = await makePage('reduce');
  await bp.goto(`${BASE}/biblia`, { waitUntil: 'domcontentloaded' });
  await bp.waitForSelector('.toc__list', { timeout: 30000 }).catch(() => {});
  await wait(800);
  const orden = await bp.evaluate(() => {
    const dome = document.querySelector('.biblia__dome');
    const next = dome?.nextElementSibling;
    return {
      siguiente: next?.className || '',
      acerca: next?.textContent.includes('Acerca de esta obra') || false,
      tiempo: document.querySelectorAll('.time__row').length,
      obras: document.querySelectorAll('.toc__work').length,
      detalle: Boolean(document.querySelector('.toc__detail .toc-work__title'))
    };
  });
  check('/biblia: «Acerca de esta obra» va justo después del Domo', orden.acerca, orden.siguiente);
  check('/biblia: «La obra en el tiempo» pinta las obras con fecha', orden.tiempo >= 10, `${orden.tiempo} filas`);
  check('/biblia: índice maestro–detalle con obras y panel', orden.obras >= 15 && orden.detalle, `${orden.obras} obras`);
  await bp.close();

  const bpm = await makePage('reduce', 390, 844);
  const erroresMovil = [];
  bpm.on('pageerror', e => erroresMovil.push(e.message));
  await bpm.goto(`${BASE}/biblia`, { waitUntil: 'domcontentloaded' });
  await bpm.waitForSelector('.toc__work', { timeout: 30000 }).catch(() => {});
  await bpm.evaluate(() => document.querySelectorAll('.toc__work')[2]?.click());
  await wait(500);
  const acordeon = await bpm.evaluate(() => Boolean(document.querySelector('.toc__inline .toc-work__title')));
  check('/biblia móvil: la obra se despliega en su sitio (acordeón)', acordeon && !erroresMovil.length, erroresMovil.join(' | '));
  await checkNoOverflow(bpm, 'móvil biblia');
  await bpm.close();

  // ---------------------------------------------------------------- PWA
  const manRes = await fetch(`${BASE}/manifest.webmanifest`);
  const manifest = await manRes.json();
  check('manifest servido', manRes.ok && manifest.icons?.length === 3, `${manRes.status} · ${manifest.icons?.length} iconos`);
  for (const icon of manifest.icons || []) {
    const res = await fetch(new URL(icon.src, `${BASE}/manifest.webmanifest`));
    check(`icono ${icon.src}`, res.ok, String(res.status));
  }
  const apple = await fetch(`${BASE}/icons/apple-touch-icon.png`);
  check('apple-touch-icon', apple.ok, String(apple.status));

  // ---------------------------------------------------------------- imágenes de personaje
  const personajeImgs = [
    '/img/personajes/JuanBautista/JuanBautistaPortada.webp',
    '/img/personajes/JuanBautista/JuanBautistaNace.webp',
    '/img/personajes/JuanBautista/JuanPredicaenelDesierto.webp'
  ];
  for (const src of personajeImgs) {
    const res = await fetch(`${BASE}${src}`);
    check(`imagen servida ${src.split('/').pop()}`, res.ok && /image\//.test(res.headers.get('content-type') || ''), String(res.status));
  }
  const personajePage = await makePage();
  await personajePage.goto(`${BASE}/estudio/personajes/juan-bautista`, { waitUntil: 'domcontentloaded' });
  await wait(2500);
  const brokenImgs = await personajePage.evaluate(() =>
    [...document.querySelectorAll('img')]
      .filter(i => i.complete && i.naturalWidth === 0)
      .map(i => i.getAttribute('src'))
  );
  check('la ficha de Juan el Bautista sin imágenes rotas', brokenImgs.length === 0, brokenImgs.join(' | ') || 'todas cargan');
  await personajePage.close();

  // ---------------------------------------------------------------- reduced motion
  const reduced = await makePage('reduce');
  await reduced.goto(`${BASE}/estudio`, { waitUntil: 'domcontentloaded' });
  await wait(2200);
  await clickView(reduced, 'carrusel');
  await wait(900);
  const reducedCar = await reduced.evaluate(() => {
    const items = [...document.querySelectorAll('.concave-carousel__item')];
    return { transform: items[0]?.style.transform, opacity: items[0]?.style.opacity };
  });
  check(
    'reduced-motion sin transformaciones 3D',
    reducedCar.transform === 'none',
    JSON.stringify(reducedCar)
  );
  const reducedTl = await reduced.evaluate(() => {
    const item = document.querySelector('.timeline__item');
    return { has: Boolean(item), animation: item ? getComputedStyle(item).animationName : 'sin-item' };
  });
  check(
    'reduced-motion sin animación de entrada',
    reducedTl.has && reducedTl.animation === 'none',
    String(reducedTl.animation)
  );
  await reduced.close();

  // ---------------------------------------------------------------- cruz 3D
  // El componente publica en `data-cross` el centro de la cruz (px del lienzo)
  // y en `data-state` si la física corre («activa») o está pausada.
  const cruz = p =>
    p.evaluate(() => {
      const w = document.querySelector('.hero__cross .cross-lanyard-wrapper');
      const c = w?.querySelector('canvas')?.getBoundingClientRect();
      const h = document.querySelector('.hero')?.getBoundingClientRect();
      const [x, y] = (w?.dataset.cross || '').split(',').map(Number);
      return { estado: w?.dataset.state, x, y, cw: c?.width, ch: c?.height, cl: c?.left, ct: c?.top, hw: h?.width, hh: h?.height };
    });
  const dentro = q => q.x >= 0 && q.x <= q.cw && q.y >= 0 && q.y <= q.ch;

  const pc = await makePage();
  await pc.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await pc.waitForSelector('.hero__cross canvas', { timeout: 30000 });
  // Primer cuadro con la cruz ya cargada (el modelo 3D tarda en llegar).
  await pc.waitForFunction(() => document.querySelector('.hero__cross .cross-lanyard-wrapper')?.dataset.cross, { timeout: 30000 });
  const c0 = await cruz(pc);
  const capas = await pc.evaluate(() => {
    const z = s => getComputedStyle(document.querySelector(s)).zIndex;
    const orden = [...document.querySelector('.hero').children].map(e => e.className.split(' ')[0]);
    return { grid: z('.hero__grid'), orden };
  });
  check(
    'cruz: el lienzo cubre todo el héroe, por detrás del texto y del velo',
    Math.abs(c0.cw - c0.hw) <= 1 && Math.abs(c0.ch - c0.hh) <= 1 && capas.grid === '1' &&
      capas.orden.indexOf('hero__cross') < capas.orden.indexOf('hero__scrim'),
    `${Math.round(c0.cw)}×${Math.round(c0.ch)} · ${capas.orden.join(' > ')}`
  );
  check('cruz: en su primer cuadro ya cuelga dentro del héroe', dentro(c0) && c0.y < c0.ch * 0.8, `${c0.x},${c0.y}`);
  await wait(1500);
  const c1 = await cruz(pc);
  check('cruz: no cae ni rebota al cargar (quieta en su sitio)', Math.abs(c1.y - c0.y) <= 12 && Math.abs(c1.x - c0.x) <= 12, `${c0.x},${c0.y} → ${c1.x},${c1.y}`);

  // Agarrarla y llevarla hacia el texto y arriba: se ve, y al soltarla no sale.
  const sx = c1.cl + c1.x;
  const sy = c1.ct + c1.y;
  await pc.mouse.move(sx, sy);
  await pc.mouse.down();
  for (let i = 1; i <= 14; i++) {
    await pc.mouse.move(sx - i * 60, sy - i * 50);
    await wait(16);
  }
  await wait(200);
  const cHeld = await cruz(pc);
  check('cruz: arrastrada hacia el texto sigue visible', dentro(cHeld) && cHeld.x < c1.x - 200, `${cHeld.x},${cHeld.y}`);
  await pc.mouse.up();
  let fuera = 0;
  for (let i = 0; i < 12; i++) {
    await wait(150);
    if (!dentro(await cruz(pc))) fuera++;
  }
  await wait(3000);
  const cEnd = await cruz(pc);
  check('cruz: al soltarla no sale del héroe y vuelve a su sitio', fuera === 0 && Math.abs(cEnd.x - c1.x) < 40, `fuera ${fuera}/12 · ${cEnd.x},${cEnd.y}`);
  await pc.evaluate(() => window.scrollTo(0, 2500));
  await wait(500);
  check('cruz: se pausa fuera de pantalla', (await cruz(pc)).estado === 'pausada');
  await pc.close();

  const pm = await browser.newPage();
  await pm.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await pm.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await pm.waitForSelector('.hero__copy h1', { timeout: 30000 });
  await wait(800);
  const { canvasCount, h2pCount, titular } = await pm.evaluate(() => ({
    canvasCount: document.querySelectorAll('.hero__cross canvas, canvas').length,
    h2pCount: document.querySelectorAll('h2 p').length,
    titular: Math.round(document.querySelector('.hero__copy h1').getBoundingClientRect().top)
  }));
  check('cruz móvil: no monta canvas 3D por debajo de 768px', canvasCount === 0, `canvas=${canvasCount}`);
  check('home: sin párrafos dentro de h2', h2pCount === 0, `h2 p=${h2pCount}`);
  check('cruz móvil: el titular queda en la primera pantalla', titular < 400, `titular a ${titular}px`);
  const cdp = await pm.createCDPSession();
  const swipe = async (x, y0, dy) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] });
    for (let i = 1; i <= 10; i++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - i * dy[0], y: y0 + i * dy[1] }] });
      await wait(16);
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  await swipe(40, 700, [0, -25]);
  await wait(500);
  const scrollFuera = await pm.evaluate(() => window.scrollY);
  check('cruz móvil: el dedo desplaza la página', scrollFuera > 100, `scroll ${scrollFuera}px`);
  await pm.setViewport({ width: 1280, height: 900, isMobile: false, hasTouch: false });
  await pm.goto(`${BASE}/estudio/`, { waitUntil: 'domcontentloaded' });
  await pm.waitForSelector('h1', { timeout: 30000 });
  await wait(500);
  const estudioCanvas = await pm.evaluate(() => document.querySelectorAll('canvas').length);
  check('estudio: no monta canvas 3D fuera de la home', estudioCanvas === 0, `canvas=${estudioCanvas}`);
  await pm.close();

  // ---------------------------------------------------------------- barras de lectura
  for (const [w, h] of [[390, 844], [1280, 900]]) {
    for (const [nombre, url] of [['exégesis', '/exegesis?libro=juan&cap=3'], ['NTV', '/biblia/ntv?libro=juan&cap=3']]) {
      const pb = await browser.newPage();
      await pb.setViewport({ width: w, height: h, isMobile: w < 800, hasTouch: w < 800 });
      await pb.goto(`${BASE}${url}`, { waitUntil: 'domcontentloaded' });
      await pb.waitForSelector('.exg__bar', { timeout: 30000 });
      await wait(1200);
      await pb.evaluate(() => window.scrollTo(0, 800));
      await wait(400);
      const bar = await pb.evaluate(() => {
        const r = document.querySelector('.exg__bar').getBoundingClientRect();
        const nav = document.querySelector('.card-nav').getBoundingClientRect();
        const ctrls = [...document.querySelectorAll('.exg__bar :is(button, select, input, a)')].filter(e => {
          const b = e.getBoundingClientRect();
          return b.width > 0 && b.height > 0;
        });
        return {
          alto: Math.round(r.height),
          top: Math.round(r.top),
          nav: Math.round(nav.bottom),
          min: Math.min(...ctrls.map(e => Math.round(e.getBoundingClientRect().height)))
        };
      });
      check(
        `barra ${nombre} ${w}px: pegada bajo el menú, sin taparse`,
        bar.top >= bar.nav,
        `barra a ${bar.top}px · menú hasta ${bar.nav}px`
      );
      if (w < 900) {
        check(`barra ${nombre} móvil: una fila de ≤ 64 px y controles ≥ 44 px`, bar.alto <= 64 && bar.min >= 44, `${bar.alto}px · control mínimo ${bar.min}px`);
        await pb.click('.exg__where');
        await wait(250);
        const abierto = await pb.evaluate(() => {
          const nav = document.querySelector('.exg__nav');
          return getComputedStyle(nav).display !== 'none' && nav.querySelectorAll('select').length >= 3;
        });
        await pb.keyboard.press('Escape');
        await wait(200);
        const cerrado = await pb.evaluate(() => getComputedStyle(document.querySelector('.exg__nav')).display === 'none');
        check(`barra ${nombre} móvil: «Ir a · buscar» abre los selectores y Esc lo cierra`, abierto && cerrado);
      } else {
        check(`barra ${nombre} escritorio: una sola fila`, bar.alto <= 60, `${bar.alto}px`);
      }
      await pb.click('.rmenu__toggle');
      await wait(200);
      const menu = await pb.evaluate(() => {
        const p = document.querySelector('.rmenu__panel');
        return !p.hidden && p.querySelectorAll('button').length >= 3;
      });
      check(`barra ${nombre} ${w}px: el menú «Aa» abre tamaño de letra y papel`, menu);
      await pb.close();
    }
  }

  // ---------------------------------------------------------------- libro de la Patrística
  for (const [w, h] of [[390, 844], [768, 1024], [1440, 900]]) {
    const pl = await browser.newPage();
    const movil = w < 900;
    await pl.setViewport({ width: w, height: h, isMobile: movil, hasTouch: movil });
    await pl.goto(`${BASE}/biblia?pag=p2-1.1`, { waitUntil: 'domcontentloaded' });
    await pl.waitForSelector('.book .book-page__body', { timeout: 60000 });
    await wait(1500);
    const libro = await pl.evaluate(() => {
      const bar = document.querySelector('.reader__bar').getBoundingClientRect();
      const topSel = window.innerWidth <= 768 ? '.mnav-top' : '.card-nav';
      const nav = document.querySelector(topSel).getBoundingClientRect();
      const book = document.querySelector('.book').getBoundingClientRect();
      const ctrls = [...document.querySelectorAll('.reader__bar :is(button, a, input)')].filter(e => {
        const b = e.getBoundingClientRect();
        return b.width > 0 && b.height > 0;
      });
      return {
        barTop: Math.round(bar.top),
        barAlto: Math.round(bar.height),
        nav: Math.round(nav.bottom),
        top: Math.round(book.top),
        bottom: Math.round(book.bottom),
        min: Math.min(...ctrls.map(e => Math.round(e.getBoundingClientRect().height))),
        pag: document.querySelector('.reader__bar')?.textContent.match(/p\.\s*(\d+)/)?.[1] || ''
      };
    });
    check(
      `libro ${w}px: la hoja cabe entera en pantalla, bajo la barra`,
      libro.top >= libro.barTop + libro.barAlto && libro.bottom <= h,
      `libro ${libro.top}–${libro.bottom}px · pantalla ${h}px`
    );
    check(`libro ${w}px: la barra va bajo el menú`, libro.barTop >= libro.nav, `barra ${libro.barTop}px · menú ${libro.nav}px`);
    if (movil) {
      check(`libro ${w}px: barra de ≤ 64 px y controles ≥ 44 px`, libro.barAlto <= 64 && libro.min >= 44, `${libro.barAlto}px · control mínimo ${libro.min}px`);
      const cdp = await pl.createCDPSession();
      const y = Math.round((libro.top + libro.bottom) / 2);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: w - 60, y }] });
      for (let i = 1; i <= 10; i++) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: w - 60 - i * 22, y }] });
        await wait(16);
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await wait(900);
      const despues = await pl.evaluate(() => document.querySelector('.reader__bar')?.textContent.match(/p\.\s*(\d+)/)?.[1] || '');
      check(`libro ${w}px: deslizar pasa la hoja`, Number(despues) > Number(libro.pag), `p. ${libro.pag} → ${despues}`);
    }
    await pl.close();
  }

  // ---------------------------------------------------------------- portada
  const home =await makePage('no-preference', 1280, 900);
  await home.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await wait(3200);

  const portada = await home.evaluate(() => {
    const clases = [...document.querySelectorAll('main > section')].map(s => s.className);
    const principales = [...document.querySelectorAll('main .btn--primary')].map(a => a.getAttribute('href'));
    return {
      clases,
      buscador: Boolean(document.querySelector('.hero__search input')),
      principales,
      stats: document.querySelectorAll('.stats__item').length,
      categorias: document.querySelectorAll('.cat-card').length,
      puertas: document.querySelectorAll('.section--alt .grid .card').length,
      personajes: document.querySelectorAll('.char-card').length,
      imgsRotas: [...document.images].filter(i => i.complete && i.naturalWidth === 0).length
    };
  });
  const estudiosIndex = JSON.parse(await readFile(new URL('../content/estudios.json', import.meta.url), 'utf8'));
  const expectedCategorias = (estudiosIndex.categories || []).length;
  check('la portada pinta sus secciones', portada.clases.length >= 8, portada.clases.map(c => c.split(' ')[0]).join(' · '));
  check('cifras reales en la portada', portada.stats === 5, `${portada.stats} cifras`);
  check('rejilla de categorías completa', portada.categorias === expectedCategorias, `${portada.categorias} tarjetas`);
  check('personajes destacados con portada', portada.personajes === 4, `${portada.personajes} tarjetas`);
  check('buscador en el héroe', portada.buscador);
  check('una sola acción primaria (héroe y cierre)', portada.principales.length === 2 && portada.principales.every(h => /(^|\/)estudio$/.test(h)), portada.principales.join(' | '));
  check('portada sin imágenes rotas', portada.imgsRotas === 0, `${portada.imgsRotas} rotas`);
  await checkNoOverflow(home, 'portada');
  await home.screenshot({ path: `${OUT}/v-home.png` });

  // El buscador del héroe lleva a la búsqueda global con la consulta.
  await home.type('.hero__search input', 'nicea');
  await home.click('.hero__search button[type="submit"]');
  await wait(1600);
  const trasBuscar = await home.evaluate(() => ({
    url: location.href,
    resultados: document.querySelectorAll('.buscar__item').length,
    valor: document.querySelector('.buscar__input, input[type="search"]')?.value
  }));
  check('el buscador del héroe busca de verdad', /\/buscar\?q=nicea/.test(trasBuscar.url) && trasBuscar.resultados > 0, `${trasBuscar.url.split('/buscar')[1] || ''} · ${trasBuscar.resultados} resultados`);
  await home.close();

  // La barra de versículos va arriba, encima del menú, y no lo tapa.
  const barra = await makePage('no-preference', 1280, 900);
  await barra.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await wait(3200);
  const arriba = await barra.evaluate(() => {
    const b = document.querySelector('.marquee-bar');
    const nav = document.querySelector('.card-nav');
    const rb = b?.getBoundingClientRect();
    return {
      hayBarra: Boolean(b),
      barraTop: rb?.top ?? null,
      barraAbajo: rb?.bottom ?? null,
      barraAlto: rb?.height ?? null,
      navArriba: nav?.getBoundingClientRect().top ?? null,
      varAltura: getComputedStyle(document.documentElement).getPropertyValue('--marquee-h').trim()
    };
  });
  check(
    'la barra de versículos está arriba y no tapa el menú',
    arriba.hayBarra && Math.abs(arriba.barraTop) < 1 && arriba.barraAbajo <= arriba.navArriba + 1,
    `barra top ${Math.round(arriba.barraTop)} · alto ${Math.round(arriba.barraAlto)} · abajo ${Math.round(arriba.barraAbajo)} ≤ menú ${Math.round(arriba.navArriba)} · --marquee-h=${arriba.varAltura}`
  );

  await barra.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await wait(900);
  const abajo = await barra.evaluate(() => {
    const pie = document.querySelector('footer');
    return {
      pieAbajo: pie?.getBoundingClientRect().bottom ?? null,
      alto: window.innerHeight,
      paddingBody: getComputedStyle(document.body).paddingBottom
    };
  });
  check(
    'el pie llega al final sin padding inferior para la barra',
    parseFloat(abajo.paddingBody) === 0 && abajo.pieAbajo <= abajo.alto + 1,
    `pie ${Math.round(abajo.pieAbajo)} ≤ ventana ${abajo.alto} · padding-bottom ${abajo.paddingBody}`
  );
  await barra.close();

  // El menú abierto muestra todos los grupos de content/site.json y ningún enlace queda cortado.
  const site = JSON.parse(await readFile(new URL('../content/site.json', import.meta.url), 'utf8'));
  const expectedHrefs = site.nav.flatMap(g => g.links.map(l => l.href));
  for (const [w, h] of [[1280, 900], [390, 844]]) {
    const isMob = w <= 768;
    const pmenu = await browser.newPage();
    await pmenu.setViewport({ width: w, height: h, isMobile: isMob, hasTouch: isMob });
    await pmenu.goto(`${BASE}/`, { waitUntil: 'networkidle2' });
    await wait(1200);
    if (!isMob) {
      await pmenu.click('.hamburger-menu');
      await wait(1200);
      const menu = await pmenu.evaluate(() => {
        const nav = document.querySelector('.card-nav').getBoundingClientRect();
        const links = [...document.querySelectorAll('.nav-card-link')];
        return {
          grupos: document.querySelectorAll('.nav-card').length,
          hrefs: links.map(a => a.getAttribute('href')),
          cortados: links.filter(a => a.getBoundingClientRect().bottom > nav.bottom + 1).map(a => a.textContent)
        };
      });
      const total = expectedHrefs.length;
      check(
        `menú ${w}px: los ${site.nav.length} grupos y sus ${total} enlaces, sin cortes`,
        menu.grupos === site.nav.length && menu.hrefs.length === total && !menu.cortados.length,
        `${menu.grupos} grupos · ${menu.hrefs.length} enlaces · cortados: ${menu.cortados.join(', ') || 'ninguno'}`
      );
      check(`menú ${w}px: enlaza el índice de libros`, menu.hrefs.some(hr => /\/biblia\/libros$/.test(hr)));
    } else {
      const barInfo = await pmenu.evaluate(() => {
        const btns = [...document.querySelectorAll('.mnav-bottom__btn')];
        return {
          count: btns.length,
          labels: btns.map(b => b.textContent.trim()),
          minH: Math.min(...btns.map(b => Math.round(b.getBoundingClientRect().height)))
        };
      });
      check(
        `móvil ${w}px: barra inferior con 4 accesos (Inicio, Estudio, Buscar, Menú) ≥ 44px`,
        barInfo.count === 4 && barInfo.labels.join(',') === 'Inicio,Estudio,Buscar,Menú' && barInfo.minH >= 44,
        `${barInfo.labels.join(' · ')} (min ${barInfo.minH}px)`
      );
      await pmenu.screenshot({ path: `${OUT}/mob-home.png` });

      // Auto-hide al hacer scroll hacia abajo y reaparecer al subir
      await pmenu.evaluate(() => window.scrollTo(0, 420));
      await wait(350);
      const hiddenOnDown = await pmenu.$eval('.mnav-bottom', el => el.classList.contains('is-hidden'));
      await pmenu.screenshot({ path: `${OUT}/mob-scroll-hide.png` });
      await pmenu.evaluate(() => window.scrollTo(0, 120));
      await wait(350);
      const shownOnUp = await pmenu.$eval('.mnav-bottom', el => !el.classList.contains('is-hidden'));
      check('móvil 390px: barra inferior se oculta al bajar scroll y vuelve al subir', hiddenOnDown && shownOnUp);

      await pmenu.click('.mnav-bottom__btn--menu');
      await pmenu.waitForSelector('.mnav-drawer__panel', { timeout: 5000 });
      await wait(350);
      const drawer = await pmenu.evaluate(expected => {
        const groups = [...document.querySelectorAll('.mnav-drawer__group')];
        const links = [...document.querySelectorAll('.mnav-drawer__link')];
        const rects = groups.map(g => g.getBoundingClientRect());
        const overlap = rects.some((r, i) => i > 0 && r.top < rects[i - 1].bottom - 1);
        const hrefs = links.map(a => a.getAttribute('href'));
        const missing = expected.filter(hr => !hrefs.includes(hr));
        return { grupos: groups.length, hrefs, missing, overlap };
      }, expectedHrefs);
      check(
        `drawer móvil ${w}px: los ${site.nav.length} grupos y todos los enlaces sin solaparse ni recortarse`,
        drawer.grupos === site.nav.length && drawer.missing.length === 0 && !drawer.overlap,
        `${drawer.grupos} grupos · ${drawer.hrefs.length} enlaces · faltan: ${drawer.missing.join(', ') || 'ninguno'}`
      );
      await pmenu.screenshot({ path: `${OUT}/mob-drawer.png` });
      await pmenu.click('.mnav-drawer__close');
      await wait(250);

      // Contexto de lectura larga en móvil: barra superior con Índice + Aa
      await pmenu.goto(`${BASE}/estudio/01-fundamentos--01-perdon`, { waitUntil: 'networkidle2' });
      await wait(900);
      const studyBar = await pmenu.evaluate(() => ({
        btns: [...document.querySelectorAll('.mnav-top__btn')].map(b => b.textContent.trim()),
        ctx: document.querySelector('.mnav-top__ctx')?.textContent?.trim() || ''
      }));
      check(
        'móvil 390px lectura larga: barra superior muestra contexto, Índice y Aa',
        studyBar.ctx === 'Estudio' && studyBar.btns.includes('Índice') && studyBar.btns.includes('Aa'),
        `${studyBar.ctx} · ${studyBar.btns.join(' · ')}`
      );
      await pmenu.screenshot({ path: `${OUT}/mob-study-top.png` });
    }
    await pmenu.close();
  }

  // El pie del banner cambia al empezar la transición, no al terminarla (2,2 s).
  const banner = await makePage('no-preference', 1280, 900);
  await banner.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await wait(2500);
  await banner.evaluate(() => document.querySelector('.banner')?.scrollIntoView());
  const pie = await banner.evaluate(
    () =>
      new Promise(resolve => {
        const swap = document.querySelector('.banner .liquid-swap');
        const caption = document.querySelector('.banner__caption');
        if (!swap || !caption) return resolve({ error: 'sin banner o sin pie' });
        const antes = caption.textContent.trim();
        let t0 = null;
        const obs = new MutationObserver(() => {
          if (t0 === null && swap.querySelector('.liquid-swap__layer--next')) t0 = performance.now();
          const ahora = caption.textContent.trim();
          if (t0 !== null && ahora !== antes) {
            obs.disconnect();
            resolve({ ms: Math.round(performance.now() - t0), antes, ahora });
          }
        });
        obs.observe(document.querySelector('.banner'), { childList: true, subtree: true, characterData: true });
        const r = swap.getBoundingClientRect();
        swap.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
        setTimeout(() => { obs.disconnect(); resolve({ timeout: true, t0, antes }); }, 4000);
      })
  );
  check(
    'el pie del banner cambia al empezar la transición (< 300 ms)',
    typeof pie.ms === 'number' && pie.ms < 300,
    pie.ms != null ? `${pie.ms} ms · «${pie.antes}» → «${pie.ahora}»` : JSON.stringify(pie)
  );
  await banner.close();

  // ---------------------------------------------------------------- marquesina
  const marquee = await makePage();
  await marquee.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await wait(3500);
  const beforeClose = await marquee.$$eval('.marquee-bar', els => els.length);
  const closed = await marquee.evaluate(() => {
    const btn = document.querySelector('.marquee-bar__close');
    if (!btn) return 'sin-boton';
    btn.click();
    return 'clic';
  });
  await wait(600);
  const afterClose = await marquee.$$eval('.marquee-bar', els => els.length);
  check('la marquesina se puede cerrar', beforeClose === 1 && closed === 'clic' && afterClose === 0, `${beforeClose} → ${afterClose} (${closed})`);
  const trasCerrar = await marquee.evaluate(() => ({
    varAltura: getComputedStyle(document.documentElement).getPropertyValue('--marquee-h').trim(),
    paddingTop: getComputedStyle(document.body).paddingTop,
    navArriba: document.querySelector('.card-nav')?.getBoundingClientRect().top ?? null
  }));
  check(
    'al cerrarla, el menú sube y no queda hueco',
    trasCerrar.varAltura === '' && parseFloat(trasCerrar.paddingTop) === 0 && trasCerrar.navArriba < 30,
    `--marquee-h=«${trasCerrar.varAltura}» · padding-top ${trasCerrar.paddingTop} · menú ${Math.round(trasCerrar.navArriba)}`
  );
  await marquee.close();

  await page.close();
} catch (error) {
  console.error('ERROR', error);
  process.exitCode = 1;
} finally {
  await browser.close();
  const failed = results.filter(r => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} comprobaciones OK`);
  if (failed.length) process.exitCode = 1;
}
