/**
 * Validadores de esquemas para content-api.mjs y build-time.
 * Sin dependencias externas; lanza Error con mensaje en español si falla.
 */

// --- utilidades ---
function isString(v) { return typeof v === 'string'; }
function isArray(v) { return Array.isArray(v); }
function isObject(v) { return v !== null && typeof v === 'object' && !isArray(v); }
function required(obj, key, type, label) {
  if (!(key in obj)) throw new Error(`${label}: falta el campo "${key}"`);
  const v = obj[key];
  if (type === 'string' && !isString(v)) throw new Error(`${label}: "${key}" debe ser texto`);
  if (type === 'array' && !isArray(v)) throw new Error(`${label}: "${key}" debe ser array`);
  if (type === 'object' && !isObject(v)) throw new Error(`${label}: "${key}" debe ser objeto`);
  if (type === 'boolean' && typeof v !== 'boolean') throw new Error(`${label}: "${key}" debe ser true/false`);
  if (type === 'number' && typeof v !== 'number') throw new Error(`${label}: "${key}" debe ser número`);
  return v;
}
function optional(obj, key, type, label, def) {
  if (!(key in obj)) return def;
  return required(obj, key, type, label);
}

// --- validadores por recurso ---

export function validateSite(obj) {
  required(obj, 'marca', 'object', 'site');
  required(obj.marca, 'nombre', 'string', 'marca');
  required(obj.marca, 'logo', 'string', 'marca');
  required(obj.marca, 'tagline', 'string', 'marca');

  required(obj, 'nav', 'array', 'site');
  for (const [i, card] of obj.nav.entries()) {
    required(card, 'label', 'string', `nav[${i}]`);
    required(card, 'bgColor', 'string', `nav[${i}]`);
    required(card, 'textColor', 'string', `nav[${i}]`);
    required(card, 'links', 'array', `nav[${i}]`);
    for (const [j, link] of card.links.entries()) {
      required(link, 'label', 'string', `nav[${i}].links[${j}]`);
      required(link, 'href', 'string', `nav[${i}].links[${j}]`);
      required(link, 'ariaLabel', 'string', `nav[${i}].links[${j}]`);
    }
  }

  required(obj, 'footer', 'object', 'site');
  required(obj.footer, 'tagline', 'string', 'footer');
  required(obj.footer, 'links', 'array', 'footer');
  for (const [i, link] of obj.footer.links.entries()) {
    required(link, 'label', 'string', `footer.links[${i}]`);
    required(link, 'href', 'string', `footer.links[${i}]`);
  }
  required(obj.footer, 'copyright', 'string', 'footer');
  required(obj.footer, 'note', 'string', 'footer');

  required(obj, 'home', 'object', 'site');
  required(obj.home, 'hero', 'object', 'home');
  required(obj.home.hero, 'eyebrow', 'string', 'home.hero');
  required(obj.home.hero, 'title', 'string', 'home.hero');
  required(obj.home.hero, 'lead', 'string', 'home.hero');
  required(obj.home.hero, 'ctaPrimary', 'object', 'home.hero');
  required(obj.home.hero.ctaPrimary, 'label', 'string', 'home.hero.ctaPrimary');
  required(obj.home.hero.ctaPrimary, 'href', 'string', 'home.hero.ctaPrimary');
  required(obj.home.hero, 'ctaSecondary', 'object', 'home.hero');
  required(obj.home.hero.ctaSecondary, 'label', 'string', 'home.hero.ctaSecondary');
  required(obj.home.hero.ctaSecondary, 'href', 'string', 'home.hero.ctaSecondary');

  required(obj.home, 'manifesto', 'array', 'home');
  for (const [i, line] of obj.home.manifesto.entries()) {
    if (!isString(line)) throw new Error(`home.manifesto[${i}]: debe ser texto`);
  }

  if ('origen' in obj.home) {
    const ori = required(obj.home, 'origen', 'object', 'home');
    required(ori, 'eyebrow', 'string', 'home.origen');
    required(ori, 'titulo', 'string', 'home.origen');
    const parrafos = required(ori, 'parrafos', 'array', 'home.origen');
    if (!parrafos.length) throw new Error('home.origen.parrafos: debe incluir al menos un párrafo');
    for (const [i, p] of parrafos.entries()) {
      if (!isString(p) || !p.trim()) throw new Error(`home.origen.parrafos[${i}]: texto vacío`);
    }
  }

  required(obj.home, 'banner', 'object', 'home');
  required(obj.home.banner, 'kicker', 'string', 'home.banner');
  required(obj.home.banner, 'cta', 'object', 'home.banner');
  required(obj.home.banner.cta, 'label', 'string', 'home.banner.cta');
  required(obj.home.banner.cta, 'href', 'string', 'home.banner.cta');

  required(obj.home, 'bridges', 'object', 'home');
  required(obj.home.bridges, 'eyebrow', 'string', 'home.bridges');
  required(obj.home.bridges, 'title', 'string', 'home.bridges');
  required(obj.home.bridges, 'cards', 'array', 'home.bridges');
  for (const [i, card] of obj.home.bridges.cards.entries()) {
    required(card, 'meta1', 'string', `home.bridges.cards[${i}]`);
    required(card, 'meta2', 'string', `home.bridges.cards[${i}]`);
    required(card, 'title', 'string', `home.bridges.cards[${i}]`);
    required(card, 'desc', 'string', `home.bridges.cards[${i}]`);
    required(card, 'cta', 'string', `home.bridges.cards[${i}]`);
  }

  required(obj, 'marquee', 'object', 'site');
  required(obj.marquee, 'enabled', 'boolean', 'marquee');
  required(obj.marquee, 'dismissable', 'boolean', 'marquee');
  required(obj.marquee, 'speed', 'number', 'marquee');
  required(obj.marquee, 'separator', 'string', 'marquee');

  required(obj, 'seo', 'object', 'site');
  required(obj.seo, 'title', 'string', 'seo');
  required(obj.seo, 'description', 'string', 'seo');
  required(obj.seo, 'ogImage', 'string', 'seo');

  required(obj, 'personajesCategoryId', 'string', 'site');

  const contacto = optional(obj, 'contacto', 'object', 'site', undefined);
  if (contacto) {
    const email = optional(contacto, 'email', 'string', 'contacto', '');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('contacto: "email" no parece válido');
    }
  }

  const redes = optional(obj, 'redes', 'array', 'site', []);
  for (const [i, red] of redes.entries()) {
    const at = `redes[${i}]`;
    if (!isObject(red)) throw new Error(`${at}: debe ser objeto`);
    const nombre = required(red, 'nombre', 'string', at).trim();
    if (!nombre) throw new Error(`${at}: "nombre" vacío`);
    const url = required(red, 'url', 'string', at).trim();
    if (!/^https:\/\//.test(url)) throw new Error(`${at}: "url" debe empezar por https://`);
  }

  const apariencia = optional(obj, 'apariencia', 'object', 'site', undefined);
  if (apariencia) {
    const accent = optional(apariencia, 'accent', 'string', 'apariencia', '');
    if (accent && !/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(accent)) {
      throw new Error('apariencia: "accent" debe ser un color hexadecimal (#rgb o #rrggbb)');
    }
    for (const k of ['showManifesto', 'showBanner', 'showBridges', 'showApologetica']) {
      if (k in apariencia) required(apariencia, k, 'boolean', 'apariencia');
    }
  }
  return true;
}

export function validateCategorias(obj) {
  if (!isArray(obj)) throw new Error('categorias: debe ser un array');
  const seen = new Set();
  for (const [i, cat] of obj.entries()) {
    required(cat, 'id', 'string', `categorias[${i}]`);
    required(cat, 'label', 'string', `categorias[${i}]`);
    required(cat, 'short', 'string', `categorias[${i}]`);
    required(cat, 'orden', 'number', `categorias[${i}]`);
    if (seen.has(cat.id)) throw new Error(`categorias[${i}]: id duplicado "${cat.id}"`);
    seen.add(cat.id);
    if (!/^[a-z0-9-]+$/.test(cat.id)) throw new Error(`categorias[${i}]: id "${cat.id}" solo a-z 0-9 guión`);
  }
  return true;
}

/**
 * Temas por categoría: `{ "<categoría>": [{ key, label?, lema?, image? }] }`.
 * El orden del array es el de la sidebar de `/estudio`. `ctx.categorias` (ids
 * existentes) y `ctx.imageExists(ruta)` son opcionales: el build los pasa.
 */
export function validateTemas(obj, _slug, ctx = {}) {
  if (!isObject(obj)) throw new Error('temas: debe ser un objeto { categoría: [temas] }');
  for (const [cat, temas] of Object.entries(obj)) {
    if (ctx.categorias && !ctx.categorias.has(cat)) throw new Error(`temas: la categoría "${cat}" no existe`);
    if (!isArray(temas)) throw new Error(`temas.${cat}: debe ser un array`);
    const seen = new Set();
    for (const [i, t] of temas.entries()) {
      const label = `temas.${cat}[${i}]`;
      const key = required(t, 'key', 'string', label).trim();
      if (!key) throw new Error(`${label}: "key" vacío`);
      if (seen.has(key)) throw new Error(`${label}: key duplicada "${key}"`);
      seen.add(key);
      optional(t, 'label', 'string', label);
      optional(t, 'lema', 'string', label);
      const image = optional(t, 'image', 'string', label);
      if (image !== undefined) {
        if (!image.startsWith('/img/')) throw new Error(`${label}: image debe empezar por /img/`);
        if (ctx.imageExists && !ctx.imageExists(image)) throw new Error(`${label}: no existe public${image}`);
      }
    }
  }
  return true;
}

export function validateEstudio(raw, slug) {
  // raw ya viene parseado (frontmatter + body) por content-api
  const fm = raw.data || {};
  required(fm, 'title', 'string', `estudio/${slug}`);
  if ('h1Busqueda' in fm && fm.h1Busqueda !== '') {
    const h1 = required(fm, 'h1Busqueda', 'string', `estudio/${slug}`).trim();
    if (!h1) throw new Error(`estudio/${slug}: h1Busqueda vacío`);
    if (h1.toLowerCase() === slug.toLowerCase()) {
      throw new Error(`estudio/${slug}: h1Busqueda no puede ser igual al nombre de archivo`);
    }
  }
  if ('seoTitle' in fm && fm.seoTitle !== '') {
    required(fm, 'seoTitle', 'string', `estudio/${slug}`);
  }
  if ('destacado' in fm && typeof fm.destacado !== 'boolean') {
    throw new Error(`estudio/${slug}: destacado debe ser booleano (true/false)`);
  }
  if (fm.portada && !isString(fm.portada)) throw new Error(`estudio/${slug}: portada debe ser texto`);
  if (fm.portada && !fm.portada.startsWith('/')) {
    throw new Error(`estudio/${slug}: portada debe empezar por /`);
  }
  if (fm.category && !/^[a-z0-9-]+$/.test(fm.category)) {
    throw new Error(`estudio/${slug}: category inválida`);
  }
  if (fm.tags && !isArray(fm.tags)) throw new Error(`estudio/${slug}: tags debe ser array`);
  if (fm.aliases && !isArray(fm.aliases)) throw new Error(`estudio/${slug}: aliases debe ser array`);
  for (const key of ['published', 'updated']) {
    const val = required(fm, key, 'string', `estudio/${slug}`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) {
      throw new Error(`estudio/${slug}: ${key} debe ser AAAA-MM-DD`);
    }
  }
  return true;
}

export function validateVideos(obj, _slug, ctx = {}) {
  if (!isArray(obj)) throw new Error('videos: debe ser array');
  for (const [i, v] of obj.entries()) {
    required(v, 'id', 'string', `videos[${i}]`);
    required(v, 'title', 'string', `videos[${i}]`);
    required(v, 'date', 'string', `videos[${i}]`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.date)) throw new Error(`videos[${i}]: date AAAA-MM-DD`);
    required(v, 'description', 'string', `videos[${i}]`);
    if (v.id && !/^[A-Za-z0-9_-]{11}$/.test(v.id)) {
      throw new Error(`videos[${i}]: id no parece ID de YouTube (11 chars)`);
    }
    const thumb = required(v, 'thumbnail', 'string', `videos[${i}]`);
    if (!thumb.startsWith('/img/videos/') || !thumb.endsWith('.webp')) {
      throw new Error(`videos[${i}]: thumbnail debe empezar por /img/videos/ y terminar en .webp`);
    }
    if (ctx.imageExists && !ctx.imageExists(thumb)) {
      throw new Error(`videos[${i}]: no existe public${thumb}`);
    }
    optional(v, 'transcript', 'string', `videos[${i}]`, '');
    optional(v, 'duration', 'string', `videos[${i}]`, '');
  }
  return true;
}

export function validateSlides(obj) {
  if (!isArray(obj)) throw new Error('slides: debe ser array');
  for (const [i, s] of obj.entries()) {
    required(s, 'image', 'string', `slides[${i}]`);
    if (!s.image.startsWith('/')) throw new Error(`slides[${i}]: image debe empezar por /`);
    optional(s, 'caption', 'string', `slides[${i}]`, '');
    optional(s, 'href', 'string', `slides[${i}]`, '/estudio');
  }
  return true;
}

export function validateVersiculos(obj) {
  if (!isArray(obj)) throw new Error('versiculos: debe ser array');
  for (const [i, v] of obj.entries()) {
    if (!isString(v) || !v.trim()) throw new Error(`versiculos[${i}]: string no vacío`);
  }
  return true;
}

export function validateAnuncios(obj) {
  required(obj, 'enabled', 'boolean', 'anuncios');
  required(obj, 'dismissable', 'boolean', 'anuncios');
  required(obj, 'items', 'array', 'anuncios');
  for (const [i, item] of obj.items.entries()) {
    if (!isString(item) || !item.trim()) throw new Error(`anuncios.items[${i}]: string no vacío`);
  }
  return true;
}

const TIMELINE_TIPOS = new Set(['personaje', 'concilio', 'herejia', 'doctrina', 'evento']);
const CONCILIO_TIPOS = new Set(['concilio', 'herejia']);
const NARRACION_TIPOS = new Set(['ntv']);

/**
 * Narraciones (audio) que el lector muestra en el raíl, capítulo a capítulo.
 * `src` y `peaks` se sirven desde `public/`; `duration` en segundos.
 */
export function validateNarraciones(obj) {
  required(obj, 'version', 'number', 'narraciones');
  required(obj, 'items', 'array', 'narraciones');
  const ids = new Set();
  for (const [i, n] of obj.items.entries()) {
    required(n, 'id', 'string', `narraciones.items[${i}]`);
    required(n, 'title', 'string', `narraciones.items[${i}]`);
    required(n, 'kind', 'string', `narraciones.items[${i}]`);
    if (!NARRACION_TIPOS.has(n.kind)) {
      throw new Error(`narraciones.items[${i}]: kind desconocido "${n.kind}"`);
    }
    required(n, 'book', 'string', `narraciones.items[${i}]`);
    required(n, 'chapter', 'number', `narraciones.items[${i}]`);
    required(n, 'src', 'string', `narraciones.items[${i}]`);
    if (!n.src.startsWith('/')) throw new Error(`narraciones.items[${i}]: src debe empezar por /`);
    required(n, 'duration', 'number', `narraciones.items[${i}]`);
    if (!(n.duration > 0)) throw new Error(`narraciones.items[${i}]: duration en segundos (> 0)`);
    optional(n, 'subtitle', 'string', `narraciones.items[${i}]`, '');
    optional(n, 'note', 'string', `narraciones.items[${i}]`, '');
    optional(n, 'peaks', 'string', `narraciones.items[${i}]`, '');
    if (n.peaks && !n.peaks.startsWith('/')) {
      throw new Error(`narraciones.items[${i}]: peaks debe empezar por /`);
    }
    if (ids.has(n.id)) throw new Error(`narraciones.items[${i}]: id repetido "${n.id}"`);
    ids.add(n.id);
  }
  return true;
}

/** ¿Resuelve el href a una ruta real del sitio? (ctx: { studies, personajes }) */
function resolveHref(href, ctx) {
  const path = String(href).split(/[?#]/)[0];
  if (!path.startsWith('/')) return false;
  if (path === '/') return true;
  if (['/estudio', '/biblia', '/videos', '/concilios', '/temas', '/buscar'].includes(path)) return true; // /biblia?pag=… se recorta arriba
  if (path.startsWith('/estudio/personajes/')) {
    const slug = path.replace('/estudio/personajes/', '').replace(/\/+$/, '');
    return Boolean(ctx.personajes && ctx.personajes.includes(slug));
  }
  if (path.startsWith('/estudio/')) {
    const slug = path.replace('/estudio/', '').replace(/\/+$/, '');
    return Boolean(ctx.studies && ctx.studies.includes(slug));
  }
  return false;
}

export function validateTimeline(obj, slug, ctx = {}) {
  if (!isArray(obj)) throw new Error('timeline: debe ser un array');
  const seen = new Set();
  for (const [i, ev] of obj.entries()) {
    const label = `timeline[${i}]`;
    required(ev, 'id', 'string', label);
    if (!/^[a-z0-9-]+$/.test(ev.id)) throw new Error(`${label}: id "${ev.id}" solo a-z 0-9 guión`);
    if (seen.has(ev.id)) throw new Error(`${label}: id duplicado "${ev.id}"`);
    seen.add(ev.id);
    required(ev, 'anio', 'number', label);
    if (!Number.isFinite(ev.anio)) throw new Error(`${label}: anio debe ser un número`);
    required(ev, 'anio_label', 'string', label);
    required(ev, 'tipo', 'string', label);
    if (!TIMELINE_TIPOS.has(ev.tipo)) {
      throw new Error(`${label}: tipo "${ev.tipo}" no es válido (${[...TIMELINE_TIPOS].join('|')})`);
    }
    required(ev, 'titulo', 'string', label);
    required(ev, 'texto', 'string', label);
    optional(ev, 'href', 'string', label, '');
    optional(ev, 'estudio', 'string', label, null);
    if ('estudio' in ev && ev.estudio !== null && !isString(ev.estudio)) {
      throw new Error(`${label}: estudio debe ser texto o null`);
    }
    if (ctx.routes && ev.href && !resolveHref(ev.href, ctx.routes)) {
      throw new Error(`${label}: href "${ev.href}" no resuelve a una ruta conocida`);
    }
  }
  return true;
}

export function validateConcilios(obj) {
  if (!isArray(obj)) throw new Error('concilios: debe ser un array');
  const ids = new Set();
  const concilios = [];
  const herejias = [];
  for (const [i, c] of obj.entries()) {
    const label = `concilios[${i}]`;
    required(c, 'id', 'string', label);
    if (!/^[a-z0-9-]+$/.test(c.id)) throw new Error(`${label}: id "${c.id}" solo a-z 0-9 guión`);
    if (ids.has(c.id)) throw new Error(`${label}: id duplicado "${c.id}"`);
    ids.add(c.id);
    required(c, 'tipo', 'string', label);
    if (!CONCILIO_TIPOS.has(c.tipo)) throw new Error(`${label}: tipo "${c.tipo}" no es válido (concilio|herejia)`);
    required(c, 'nombre', 'string', label);
    required(c, 'resumen', 'string', label);
    if ('estudio' in c && c.estudio !== null) optional(c, 'estudio', 'string', label, null);
    if (c.tipo === 'concilio') {
      required(c, 'anio', 'number', label);
      if (!Number.isFinite(c.anio)) throw new Error(`${label}: anio debe ser un número`);
      optional(c, 'anio_label', 'string', label, '');
      optional(c, 'convocante', 'string', label, '');
      optional(c, 'ordinal', 'number', label, null);
      if ('imagen' in c && c.imagen !== null) optional(c, 'imagen', 'string', label, null);
      if ('monografia' in c && c.monografia !== null) optional(c, 'monografia', 'string', label, null);
      optional(c, 'decisiones', 'array', label, []);
      optional(c, 'herejias', 'array', label, []);
      for (const h of c.herejias) {
        if (!isString(h) || !/^[a-z0-9-]+$/.test(h)) {
          throw new Error(`${label}: herejía "${h}" no es un id válido`);
        }
      }
      concilios.push(c);
    } else {
      optional(c, 'contexto', 'string', label, '');
      if ('condenada_en' in c && c.condenada_en !== null) optional(c, 'condenada_en', 'string', label, null);
      herejias.push(c);
    }
  }
  // referencias cruzadas: herejías ↔ concilios
  const concilioIds = new Set(concilios.map(c => c.id));
  const herejiaIds = new Set(herejias.map(h => h.id));
  for (const c of concilios) {
    for (const h of c.herejias) {
      if (!herejiaIds.has(h)) {
        throw new Error(`concilios: "${c.id}" referencia la herejía inexistente "${h}"`);
      }
    }
  }
  for (const h of herejias) {
    if (h.condenada_en && !concilioIds.has(h.condenada_en)) {
      throw new Error(`concilios: herejía "${h.id}" referencia el concilio inexistente "${h.condenada_en}"`);
    }
  }
  return true;
}

export function validatePersonaje(obj, slug) {
  required(obj, 'slug', 'string', `personajes/${slug}`);
  required(obj, 'nombre', 'string', `personajes/${slug}`);
  required(obj, 'epoca', 'string', `personajes/${slug}`);
  required(obj, 'rol', 'string', `personajes/${slug}`);
  required(obj, 'resumen', 'string', `personajes/${slug}`);
  required(obj, 'tags', 'array', `personajes/${slug}`);
  for (const [i, t] of obj.tags.entries()) {
    if (!isString(t)) throw new Error(`personajes/${slug}.tags[${i}]: debe ser texto`);
  }
  required(obj, 'portada', 'string', `personajes/${slug}`);

  required(obj, 'escenas', 'array', `personajes/${slug}`);
  for (const [i, e] of obj.escenas.entries()) {
    if (!isString(e)) throw new Error(`personajes/${slug}.escenas[${i}]: debe ser la ruta de una imagen`);
  }

  required(obj, 'bio', 'array', `personajes/${slug}`);
  for (const [i, b] of obj.bio.entries()) {
    if (!isString(b)) throw new Error(`personajes/${slug}.bio[${i}]: debe ser texto`);
  }

  required(obj, 'timeline', 'array', `personajes/${slug}`);
  for (const [i, t] of obj.timeline.entries()) {
    required(t, 'anio', 'string', `personajes/${slug}.timeline[${i}]`);
    required(t, 'evento', 'string', `personajes/${slug}.timeline[${i}]`);
  }

  if ('estudio' in obj && obj.estudio !== null && !isString(obj.estudio)) {
    throw new Error(`personajes/${slug}.estudio: debe ser texto o null`);
  }
  for (const key of ['published', 'updated']) {
    const val = required(obj, key, 'string', `personajes/${slug}`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) {
      throw new Error(`personajes/${slug}: "${key}" debe ser AAAA-MM-DD`);
    }
  }
  return true;
}

// --- fichas de libros (content/libros/) ---

const FUENTE_TIPOS = ['publica', 'estudio', 'texto'];

/** Registro de fuentes verificadas (`content/libros/fuentes.json`). */
export function validateFuentes(obj) {
  const label = 'libros/fuentes';
  const fuentes = required(obj, 'fuentes', 'object', label);
  for (const [key, f] of Object.entries(fuentes)) {
    const at = `${label}.${key}`;
    if (!/^[a-z0-9-]+$/.test(key)) throw new Error(`${at}: la clave solo admite minúsculas, números y guiones`);
    for (const k of ['autor', 'titulo', 'anio', 'tipo', 'consultado', 'verificado']) required(f, k, 'string', at);
    if (!f.url && !f.obra) throw new Error(`${at}: necesita "url" u "obra" para poder localizarla`);
    if (f.url && !/^https:\/\//.test(f.url)) throw new Error(`${at}: "url" debe empezar por https://`);
    if (!FUENTE_TIPOS.includes(f.tipo)) throw new Error(`${at}: "tipo" debe ser ${FUENTE_TIPOS.join(', ')}`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f.consultado)) throw new Error(`${at}: "consultado" debe ser AAAA-MM-DD`);
    if (f.verificado.trim().length < 20) throw new Error(`${at}: "verificado" debe resumir qué se comprobó`);
  }
  return true;
}

export const LIBRO_SECCIONES = ['genero', 'contexto', 'composicion', 'teologia', 'texto', 'recepcion', 'lectura'];
export const LIBRO_PALABRAS = [600, 900];
const CERTEZAS = ['segura', 'probable', 'discutida', 'desconocida'];

/** Palabras del cuerpo de una ficha: solo las siete secciones. */
export const palabrasLibro = obj =>
  (obj.sections || []).reduce((n, s) => n + String(s.body || '').split(/\s+/).filter(Boolean).length, 0);

/**
 * Ficha de un libro (`docs/proyecto-biblico/FICHAS.md` §4).
 * ctx: { book } (entrada de la tabla canónica) y { fuentes } (claves del registro).
 */
export function validateLibro(obj, slug, ctx = {}) {
  const label = `libros/${slug}`;
  const id = required(obj, 'id', 'string', label);
  if (id !== slug) throw new Error(`${label}: "id" (${id}) debe coincidir con el nombre del archivo`);
  const book = ctx.book;
  if (ctx.book !== undefined && !book) throw new Error(`${label}: el libro no está en la tabla canónica (src/data/exegesis.js)`);
  for (const k of ['title', 'abbr', 'testament', 'summary', 'language', 'status', 'published', 'updated']) required(obj, k, 'string', label);
  required(obj, 'order', 'number', label);
  if (book) {
    for (const [k, b] of [['title', 'name'], ['abbr', 'abbr'], ['order', 'order'], ['testament', 'testament']]) {
      if (obj[k] !== book[b]) throw new Error(`${label}: "${k}" (${obj[k]}) no coincide con la tabla canónica (${book[b]})`);
    }
  }
  const resumen = obj.summary.split(/\s+/).filter(Boolean).length;
  if (resumen < 20 || resumen > 90) throw new Error(`${label}: "summary" debe tener 2–3 frases (20–90 palabras); tiene ${resumen}`);
  const genre = required(obj, 'genre', 'array', label);
  if (!genre.length || !genre.every(isString)) throw new Error(`${label}: "genre" debe ser una lista de textos`);

  const date = required(obj, 'date', 'object', label);
  for (const k of ['narrative', 'composition', 'certainty']) required(date, k, 'string', `${label}.date`);
  if (!CERTEZAS.includes(date.certainty)) throw new Error(`${label}.date.certainty: ${CERTEZAS.join(', ')}`);

  const canon = required(obj, 'canon', 'object', label);
  for (const k of ['judio', 'catolico', 'ortodoxo', 'protestante']) required(canon, k, 'string', `${label}.canon`);
  if (obj.notice != null && !isString(obj.notice)) throw new Error(`${label}: "notice" debe ser texto o null`);

  const sections = required(obj, 'sections', 'array', label);
  const ids = sections.map(s => s?.id);
  if (ids.join() !== LIBRO_SECCIONES.join()) {
    throw new Error(`${label}: "sections" debe tener, en orden, ${LIBRO_SECCIONES.join(', ')} (tiene ${ids.join(', ')})`);
  }
  for (const s of sections) {
    required(s, 'title', 'string', `${label}.${s.id}`);
    if (!required(s, 'body', 'string', `${label}.${s.id}`).trim()) throw new Error(`${label}.${s.id}: cuerpo vacío`);
  }
  const words = palabrasLibro(obj);
  if (words < LIBRO_PALABRAS[0] || words > LIBRO_PALABRAS[1]) {
    throw new Error(`${label}: el cuerpo debe tener ${LIBRO_PALABRAS.join('–')} palabras; tiene ${words}`);
  }

  const debates = optional(obj, 'debates', 'array', label, []);
  for (const [i, d] of debates.entries()) {
    required(d, 'question', 'string', `${label}.debates[${i}]`);
    const pos = required(d, 'positions', 'array', `${label}.debates[${i}]`);
    if (pos.length < 2 || pos.length > 3) throw new Error(`${label}.debates[${i}]: 2–3 posiciones`);
    for (const p of pos) {
      required(p, 'label', 'string', `${label}.debates[${i}]`);
      required(p, 'body', 'string', `${label}.debates[${i}]`);
    }
  }

  const sources = required(obj, 'sources', 'array', label);
  if (sources.length < 3 || sources.length > 5) throw new Error(`${label}: 3–5 fuentes (tiene ${sources.length})`);
  if (new Set(sources).size !== sources.length) throw new Error(`${label}: fuentes repetidas`);
  if (ctx.fuentes) {
    const faltan = sources.filter(k => !ctx.fuentes.has(k));
    if (faltan.length) throw new Error(`${label}: fuentes que no están en content/libros/fuentes.json → ${faltan.join(', ')}`);
  }
  if (!['borrador', 'revisado'].includes(obj.status)) throw new Error(`${label}: "status" debe ser borrador o revisado`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(obj.published)) throw new Error(`${label}: "published" debe ser AAAA-MM-DD`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(obj.updated)) throw new Error(`${label}: "updated" debe ser AAAA-MM-DD`);
  return true;
}

// --- léxico griego (fuente editable) ---
export function validateLexico(obj) {
  required(obj, 'version', 'number', 'lexico');
  if (![1, 2].includes(obj.version)) throw new Error(`lexico: versión desconocida (${obj.version})`);

  const glosas = required(obj, 'glosas', 'object', 'lexico');
  const keys = Object.keys(glosas);
  if (keys.length < 250) throw new Error(`lexico.glosas: se esperaban al menos 250 entradas y hay ${keys.length}`);
  for (const [strong, gloss] of Object.entries(glosas)) {
    if (!/^[GH]\d{4,5}[A-Z]?$/.test(strong)) throw new Error(`lexico.glosas: Strong inválido "${strong}"`);
    if (!isString(gloss) || !gloss.trim()) throw new Error(`lexico.glosas.${strong}: glosa vacía`);
  }

  const notas = optional(obj, 'notas', 'object', 'lexico', {});
  for (const [strong, note] of Object.entries(notas)) {
    if (!(strong in glosas)) throw new Error(`lexico.notas.${strong}: no existe esa glosa`);
    if (!isString(note) || !note.trim()) throw new Error(`lexico.notas.${strong}: nota vacía`);
  }
  return true;
}

// --- léxico hebreo/arameo (fuente editable) ---
export function validateLexicoHebreo(obj) {
  const label = 'lexico-hebreo';
  required(obj, 'version', 'number', label);
  if (![1, 2].includes(obj.version)) throw new Error(`${label}: versión desconocida (${obj.version})`);

  const glosas = required(obj, 'glosas', 'object', label);
  const keys = Object.keys(glosas);
  if (keys.length < 250) throw new Error(`${label}.glosas: se esperaban al menos 250 entradas y hay ${keys.length}`);
  for (const [strong, gloss] of Object.entries(glosas)) {
    if (!/^H\d{4,5}[A-Z]?$/.test(strong)) throw new Error(`${label}.glosas: Strong inválido "${strong}"`);
    if (!isString(gloss) || !gloss.trim()) throw new Error(`${label}.glosas.${strong}: glosa vacía`);
  }

  const notas = optional(obj, 'notas', 'object', label, {});
  for (const [strong, note] of Object.entries(notas)) {
    if (!(strong in glosas)) throw new Error(`${label}.notas.${strong}: no existe esa glosa`);
    if (!isString(note) || !note.trim()) throw new Error(`${label}.notas.${strong}: nota vacía`);
  }
  return true;
}

/**
 * Valida un archivo `content/apologetica/<slug>-preguntas.json`: bloques,
 * cantidad esperada de preguntas numeradas, clave y referencias válidas.
 */
export function validateApologeticaPreguntas(obj, slug = 'shincheonji', ctx = {}) {
  const label = `apologetica/${slug}-preguntas`;
  const expectedCount = ctx.expectedCount ?? 100;
  const bloques = required(obj, 'bloques', 'array', label);
  required(obj, 'reglas', 'array', label);
  let n = 0;
  for (const b of bloques) {
    const at = `${label}.bloque ${b.id || '?'}`;
    for (const k of ['id', 'titulo']) required(b, k, 'string', at);
    for (const p of required(b, 'preguntas', 'array', at)) {
      n += 1;
      const pa = `${label}.pregunta ${p.n}`;
      if (p.n !== n) throw new Error(`${pa}: numeración rota (se esperaba ${n})`);
      for (const k of ['texto', 'clave']) if (!required(p, k, 'string', pa).trim()) throw new Error(`${pa}: "${k}" vacío`);
      const refs = [...required(p, 'refs', 'array', pa), ...optional(p, 'claveRefs', 'array', pa, [])];
      if (!p.refs.length) throw new Error(`${pa}: sin referencia bíblica`);
      for (const r of refs) {
        if (ctx.books && !ctx.books.has(r.libro)) throw new Error(`${pa}: libro desconocido "${r.libro}"`);
        if (!(r.cap >= 1 && r.desde >= 1 && r.hasta >= r.desde)) throw new Error(`${pa}: referencia inválida ${r.label}`);
      }
    }
  }
  if (n !== expectedCount) throw new Error(`${label}: hay ${n} preguntas (se esperaban ${expectedCount})`);
  for (const k of optional(obj, 'fuentes', 'array', label, [])) {
    if (ctx.fuentes && !ctx.fuentes.has(k)) throw new Error(`${label}: la fuente "${k}" no está en content/libros/fuentes.json`);
  }
  return true;
}

/**
 * Valida `content/apologetica/<slug>-doctrina.json`. Admite citas bilingües
 * (`en` + `es` con igual cantidad de tramos `…`) o fuentes originales en español
 * (`es`), además de impedir restos de marcas de agua de escaneo.
 */
export function validateApologeticaDoctrina(obj, slug = 'shincheonji', ctx = {}) {
  const label = `apologetica/${slug}-doctrina`;
  const partes = required(obj, 'partes', 'array', label);
  required(obj, 'libro', 'object', label);
  if (obj.obras !== undefined) {
    const obras = required(obj, 'obras', 'array', label);
    if (!obras.length) throw new Error(`${label}: "obras" vacío`);
    for (const o of obras) {
      for (const k of ['autor', 'titulo', 'edicion']) required(o, k, 'string', `${label}.obras`);
    }
  }
  const privado = /\d{3}-\d{3,4}-\d{4}|@|[가-힯]/;
  if (!partes.length) throw new Error(`${label}: sin partes`);
  for (const p of partes) {
    const at = `${label}.parte ${p.id || '?'}`;
    for (const k of ['id', 'titulo']) required(p, k, 'string', at);
    const citas = Array.isArray(p.citas) ? p.citas : Array.isArray(p.lee) ? p.lee : null;
    if (!citas || !citas.length) throw new Error(`${at}: sin citas doctrinales`);
    for (const c of citas) {
      const es = required(c, 'es', 'string', at).trim();
      if (!es) throw new Error(`${at}: cita con "es" vacío`);
      if (privado.test(es)) throw new Error(`${at}: la cita lleva datos de la marca de agua`);
      if (c.obra !== undefined && !required(c, 'obra', 'string', at).trim()) {
        throw new Error(`${at}: cita con "obra" vacío`);
      }
      const needsEn = Boolean(ctx.bilingual) || c.en !== undefined;
      if (needsEn) {
        const en = required(c, 'en', 'string', at).trim();
        if (!en) throw new Error(`${at}: cita con "en" vacío`);
        if (privado.test(en)) throw new Error(`${at}: la cita lleva datos de la marca de agua`);
        if (en.split('…').length !== es.split('…').length) {
          throw new Error(`${at}, p. ${c.paginas}: el inglés y el español deben tener los mismos tramos («…»)`);
        }
      }
      const pags = required(c, 'paginas', 'array', at);
      if (!pags.length || !pags.every(num => Number.isInteger(num) && num > 0)) {
        throw new Error(`${at}: "paginas" debe tener números de página`);
      }
    }
    if (p.patristica !== undefined) {
      const pat = required(p, 'patristica', 'object', at);
      for (const pc of optional(pat, 'citas', 'array', `${at}.patristica`, [])) {
        for (const k of ['autor', 'obra', 'fecha', 'cita']) {
          if (!required(pc, k, 'string', `${at}.patristica`).trim()) {
            throw new Error(`${at}.patristica: "${k}" vacío`);
          }
        }
      }
      for (const ph of optional(pat, 'historia', 'array', `${at}.patristica`, [])) {
        for (const k of ['titulo', 'texto']) {
          if (!required(ph, k, 'string', `${at}.patristica`).trim()) {
            throw new Error(`${at}.patristica.historia: "${k}" vacío`);
          }
        }
      }
    }
    required(p, 'confiesa', 'object', at);
    required(p, 'biblia', 'object', at);
  }
  for (const q of optional(obj, 'preguntas', 'array', label, [])) {
    if (!Number.isInteger(q.pagina) || !isString(q.texto) || !isString(q.ref)) throw new Error(`${label}: pregunta mal formada`);
    if (q.obra !== undefined && (!isString(q.obra) || !q.obra.trim())) throw new Error(`${label}: pregunta con "obra" inválido`);
  }
  return true;
}

/**
 * content/apologetica/shincheonji-preguntas.json (lo genera
 * scripts/import-shincheonji.mjs desde el wiki): 10 bloques, 100 preguntas.
 */
export function validateShincheonji(obj, slug = 'shincheonji', ctx = {}) {
  return validateApologeticaPreguntas(obj, slug, { ...ctx, expectedCount: ctx.expectedCount ?? 100 });
}

/**
 * content/apologetica/shincheonji-doctrina.json: «¿Qué cree Shincheonji?».
 */
export function validateShincheonjiDoctrina(obj, slug = 'shincheonji', ctx = {}) {
  return validateApologeticaDoctrina(obj, slug, { ...ctx, bilingual: true });
}

/** Portadas de obras de la Biblia Patrística (`content/obras-patristica.json`). */
export function validateObrasPatristica(obj) {
  const label = 'obras-patristica';
  required(obj, 'version', 'number', label);
  const items = required(obj, 'items', 'array', label);
  const seen = new Set();
  for (const [i, item] of items.entries()) {
    const at = `${label}.items[${i}]`;
    if (!isObject(item)) throw new Error(`${at}: debe ser objeto`);
    const parte = required(item, 'parte', 'string', at);
    if (!/^\d+(\.\d+)?$/.test(parte)) throw new Error(`${at}: "parte" (${parte}) debe tener forma "1" o "1.3"`);
    if (seen.has(parte)) throw new Error(`${at}: parte repetida "${parte}"`);
    seen.add(parte);
    const portada = required(item, 'portada', 'string', at);
    if (!portada.startsWith('/img/obras/') || !portada.endsWith('.webp')) {
      throw new Error(`${at}: "portada" debe empezar por /img/obras/ y terminar en .webp`);
    }
    const alt = required(item, 'alt', 'string', at).trim();
    if (!alt) throw new Error(`${at}: "alt" vacío`);
    if (alt.length > 160) throw new Error(`${at}: "alt" supera los 160 caracteres (${alt.length})`);
    optional(item, 'titulo', 'string', at);
    optional(item, 'fuente', 'string', at);
  }
  return true;
}

export function validateAutor(obj, _slug, ctx = {}) {
  const label = 'autor';
  const nombre = required(obj, 'nombre', 'string', label).trim();
  if (!nombre) throw new Error(`${label}: "nombre" vacío`);
  required(obj, 'rol', 'string', label);
  const foto = optional(obj, 'foto', 'string', label, '');
  if (foto) {
    if (!foto.startsWith('/img/') || !foto.endsWith('.webp')) {
      throw new Error(`${label}: "foto" debe empezar por /img/ y terminar en .webp`);
    }
    if (ctx.imageExists && !ctx.imageExists(foto)) {
      throw new Error(`${label}: no existe public${foto}`);
    }
  }
  optional(obj, 'fotoAlt', 'string', label, '');
  const biografia = required(obj, 'biografia', 'array', label);
  if (!biografia.length) throw new Error(`${label}: "biografia" necesita al menos un párrafo`);
  for (const [i, p] of biografia.entries()) {
    if (!isString(p) || !p.trim()) throw new Error(`${label}.biografia[${i}]: texto vacío`);
  }
  required(obj, 'formacion', 'string', label);
  required(obj, 'motivo', 'string', label);
  const email = optional(obj, 'email', 'string', label, '');
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error(`${label}: "email" no parece válido`);
  }
  const sameAs = optional(obj, 'sameAs', 'array', label, []);
  for (const [i, url] of sameAs.entries()) {
    if (!isString(url) || !/^https?:\/\//.test(url)) {
      throw new Error(`${label}.sameAs[${i}]: debe ser URL http(s)`);
    }
  }
  return true;
}

export function validateSeries(arr, _slug, ctx = {}) {
  const label = 'series';
  if (!Array.isArray(arr) || !arr.length) {
    throw new Error(`${label}: debe ser un array no vacío`);
  }
  const seen = new Set();
  for (const [i, item] of arr.entries()) {
    const at = `${label}[${i}]`;
    if (!isObject(item)) throw new Error(`${at}: debe ser objeto`);
    const slug = required(item, 'slug', 'string', at).trim();
    if (!/^[a-z0-9-]+$/.test(slug)) {
      throw new Error(`${at}: "slug" (${slug}) debe usar solo minúsculas, números y guiones`);
    }
    if (seen.has(slug)) throw new Error(`${at}: slug repetido "${slug}"`);
    seen.add(slug);
    if (!required(item, 'title', 'string', at).trim()) throw new Error(`${at}: "title" vacío`);
    if (!required(item, 'seoTitle', 'string', at).trim()) throw new Error(`${at}: "seoTitle" vacío`);
    const desc = required(item, 'description', 'string', at).trim();
    if (!desc) throw new Error(`${at}: "description" vacío`);
    if (desc.includes('…') || desc.includes('...')) {
      throw new Error(`${at}: "description" truncada con puntos suspensivos`);
    }
    if (!required(item, 'intro', 'string', at).trim()) throw new Error(`${at}: "intro" vacío`);
    for (const k of ['published', 'updated']) {
      const v = required(item, k, 'string', at);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) throw new Error(`${at}: "${k}" debe tener formato AAAA-MM-DD`);
    }
    const estudios = required(item, 'estudios', 'array', at);
    if (!estudios.length) throw new Error(`${at}: "estudios" vacío`);
    const seenStudies = new Set();
    for (const st of estudios) {
      if (!isString(st) || !st.trim()) throw new Error(`${at}: elemento de "estudios" vacío`);
      if (seenStudies.has(st)) throw new Error(`${at}: estudio repetido "${st}"`);
      seenStudies.add(st);
      if (ctx.studySlugs && !ctx.studySlugs.has(st)) {
        throw new Error(`${at}: estudio inexistente "${st}"`);
      }
    }
  }
  return true;
}

// --- mapa para content-api ---
export const VALIDATORS = {
  site: validateSite,
  autor: validateAutor,
  series: validateSeries,
  categorias: validateCategorias,
  temas: validateTemas,
  estudio: validateEstudio,
  videos: validateVideos,
  slides: validateSlides,
  versiculos: validateVersiculos,
  anuncios: validateAnuncios,
  personaje: validatePersonaje,
  timeline: validateTimeline,
  concilios: validateConcilios,
  narraciones: validateNarraciones,
  'obras-patristica': validateObrasPatristica,
  lexico: validateLexico,
  'lexico-hebreo': validateLexicoHebreo,
  fuentes: validateFuentes,
  libro: validateLibro,
  'apologetica-preguntas': validateApologeticaPreguntas,
  'apologetica-doctrina': validateApologeticaDoctrina,
  shincheonji: validateShincheonji,
  'shincheonji-doctrina': validateShincheonjiDoctrina
};

export function validate(name, data, slug, ctx) {
  const fn = VALIDATORS[name];
  if (!fn) throw new Error(`No hay validador para "${name}"`);
  return fn(data, slug, ctx);
}
