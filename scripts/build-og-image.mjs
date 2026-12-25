/**
 * Imágenes de previsualización al compartir (`og:image` / `twitter:image`).
 *
 *   npm run og
 *   node scripts/build-og-image.mjs
 *
 * Genera `public/img/og/crux.jpg` (portada) y una tarjeta JPEG 1200×630 por
 * cada ruta pública definida en `scripts/routes-lib.mjs`. JPEG y no WebP:
 * WhatsApp, Facebook, X y LinkedIn no pintan de forma fiable un WebP como
 * imagen de tarjeta.
 */
import fs from 'node:fs';
import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';

import sharp from 'sharp';

import { siteRoutes } from './routes-lib.mjs';
import { SITE_URL } from '../src/lib/siteUrl.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const SOURCE = path.join(ROOT, 'public/img/banners/herobanner1.webp');
const LOGO = path.join(ROOT, 'public/img/cruxlogoBlanco.png');
const OUT_DIR = path.join(ROOT, 'public/img/og');
const OUT = path.join(OUT_DIR, 'crux.jpg');
const DOMAIN_LABEL = SITE_URL.replace(/^https?:\/\//, '');

const WIDTH = 1200;
const HEIGHT = 630;

const escapeXml = s =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

function wrapLines(text, maxChars = 30, maxLines = 2) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return ['Crux'];
  const lines = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
      continue;
    }
    if (current) {
      lines.push(current);
      current = word;
    } else {
      lines.push(`${word.slice(0, maxChars - 1)}…`);
      current = '';
    }
    if (lines.length === maxLines - 1) {
      const rest = [current, ...words.slice(i + 1)].filter(Boolean).join(' ');
      if (rest.length <= maxChars) {
        if (rest) lines.push(rest);
      } else {
        const sliced = rest.slice(0, maxChars - 1);
        const cut = sliced.lastIndexOf(' ');
        lines.push(`${cut > 12 ? sliced.slice(0, cut) : sliced}…`);
      }
      current = '';
      break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines.slice(0, maxLines);
}

function kickerForRoute(route) {
  const p = route.path;
  if (p === '/autor') return 'AUTOR Y EDITOR';
  if (p.startsWith('/estudio/personajes/')) return 'PERSONAJES BÍBLICOS';
  if (p.startsWith('/estudio/')) {
    const cat = route.breadcrumbs?.[2]?.label;
    return cat ? `ESTUDIO · ${cat.toUpperCase()}` : 'ESTUDIO BÍBLICO';
  }
  if (p === '/estudio') return 'ÍNDICE DE ESTUDIO';
  if (p.startsWith('/biblia/libros/')) return 'LIBRO DE LA BIBLIA';
  if (p === '/biblia/libros') return 'FICHAS DE LIBROS BÍBLICOS';
  if (p === '/exegesis/guia') return 'EXÉGESIS Y LENGUAS BÍBLICAS';
  if (p.startsWith('/apologetica/')) return 'APOLOGÉTICA · PREGUNTAS CON LA BIBLIA';
  if (p.startsWith('/en/apologetics/')) return 'APOLOGETICS · ONLY WITH THE BIBLE';
  if (p.startsWith('/en/theology')) return 'SYSTEMATIC THEOLOGY';
  if (p.startsWith('/teologia')) return 'TEOLOGÍA SISTEMÁTICA';
  if (p.startsWith('/biblioteca/turrettini')) return 'BIBLIOTECA · FRANCISCO TURRETTINI';
  if (p.startsWith('/biblia')) return 'BIBLIOTECA BÍBLICA';
  if (p === '/exegesis') return 'CODEX SINAITICUS FRENTE A LA NTV';
  if (p === '/concilios') return 'HISTORIA DE LA IGLESIA';
  if (p.startsWith('/concilios/')) return 'CONCILIOS DE LA IGLESIA';
  if (p.startsWith('/tratados/')) return 'TRATADO EXEGÉTICO';
  if (p === '/temas') return 'MAPA DE TEMAS';
  if (p.startsWith('/series/')) return 'SERIE DE ESTUDIO';
  if (p === '/videos') return 'VIDEOS';
  return 'CRUX ESTUDIOS';
}

function cleanCardTitle(title) {
  return String(title || 'Crux')
    .replace(/\s+[—|]\s+Crux$/i, '')
    .replace(/^Crux\s+[—|]\s+/i, '')
    .trim();
}

function cardOverlaySvg({ kicker, title }) {
  const lines = wrapLines(title, 30, 2);
  const fontSize = lines.some(l => l.length > 26) ? 50 : 56;
  const startY = lines.length === 1 ? 305 : 275;
  const lineGap = 68;

  const titleSvg = lines
    .map(
      (line, idx) =>
        `<text x="72" y="${startY + idx * lineGap}" fill="#f4f4f5" font-family="Georgia, 'Times New Roman', serif" font-size="${fontSize}" font-weight="700" letter-spacing="-0.5">${escapeXml(line)}</text>`
    )
    .join('\n    ');

  return Buffer.from(
    `<svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bgShade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0a0a0b" stop-opacity="0.58" />
        <stop offset="0.55" stop-color="#0a0a0b" stop-opacity="0.72" />
        <stop offset="1" stop-color="#0a0a0b" stop-opacity="0.95" />
      </linearGradient>
    </defs>
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bgShade)" />
    <rect x="72" y="138" width="56" height="3" rx="1.5" fill="#c9a96a" />
    <text x="72" y="182" fill="#c9a96a" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600" letter-spacing="3.5">${escapeXml(kicker)}</text>
    ${titleSvg}
    <line x1="72" y="502" x2="1128" y2="502" stroke="#f4f4f5" stroke-opacity="0.16" stroke-width="1" />
    <text x="1128" y="560" text-anchor="end" fill="#a1a1aa" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="500">${escapeXml(DOMAIN_LABEL)}</text>
  </svg>`
  );
}

await mkdir(OUT_DIR, { recursive: true });

// 1 · Imagen principal de portada (`public/img/og/crux.jpg`).
const homeBase = sharp(SOURCE).resize(WIDTH, HEIGHT, { fit: 'cover', position: 'centre' });
const homeLogo = await sharp(LOGO).resize({ height: 84, fit: 'inside' }).png().toBuffer();
const homeBand = Buffer.from(
  `<svg width="${WIDTH}" height="200" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0a0a0b" stop-opacity="0" />
        <stop offset="1" stop-color="#0a0a0b" stop-opacity="0.82" />
      </linearGradient>
    </defs>
    <rect width="${WIDTH}" height="200" y="0" fill="url(#g)" />
  </svg>`
);
const { width: logoWidth = 0, height: logoHeight = 0 } = await sharp(homeLogo).metadata();

await homeBase
  .composite([
    { input: homeBand, top: HEIGHT - 200, left: 0 },
    { input: homeLogo, top: HEIGHT - 64 - logoHeight, left: 64 }
  ])
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile(OUT);

const homeInfo = await stat(OUT);
console.log(
  `✓ ${path.relative(ROOT, OUT)} — ${WIDTH}×${HEIGHT} · ${(homeInfo.size / 1024).toFixed(1)} KB · logo ${logoWidth}×${logoHeight}`
);

// 2 · Tarjetas por ruta en `public/img/og/<slug>.jpg`.
const cardBgBuffer = await sharp(SOURCE)
  .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'centre' })
  .modulate({ brightness: 0.48, saturation: 0.72 })
  .png()
  .toBuffer();

const cardLogo = await sharp(LOGO).resize({ height: 52, fit: 'inside' }).png().toBuffer();
const { height: cardLogoHeight = 0 } = await sharp(cardLogo).metadata();

const routes = siteRoutes().filter(r => {
  if (!r.ogImage || r.ogImage === '/img/og/crux.jpg') return false;
  if (r.ogImage === '/img/og/shincheonji-en.jpg' && fs.existsSync(path.join(ROOT, 'public', r.ogImage))) {
    return false;
  }
  return true;
});

async function renderOgCard(route) {
  const outPath = path.join(ROOT, 'public', route.ogImage.replace(/^\//, ''));
  const overlay = cardOverlaySvg({
    kicker: kickerForRoute(route),
    title: cleanCardTitle(route.title)
  });
  await sharp(cardBgBuffer)
    .composite([
      { input: overlay, top: 0, left: 0 },
      { input: cardLogo, top: HEIGHT - 42 - cardLogoHeight, left: 72 }
    ])
    .jpeg({ quality: 78, mozjpeg: true })
    .toFile(outPath);
}

const CONCURRENCY = 8;
for (let i = 0; i < routes.length; i += CONCURRENCY) {
  await Promise.all(routes.slice(i, i + CONCURRENCY).map(renderOgCard));
}

console.log(`✓ ${routes.length} tarjetas OG por ruta generadas en public/img/og/*.jpg`);
