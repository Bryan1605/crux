/**
 * Publica la Biblioteca Turrettini multi-obra desde los manuscritos traducidos y
 * las portadas optimizadas hacia `public/textos/biblioteca/turrettini/` y
 * `public/img/biblioteca/turrettini/`.
 *
 *   npm run turrettini:build
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CATALOG_PATH = path.join(ROOT, 'content', 'turrettini.json');

const SOURCE_ROOT =
  process.env.TURRETTINI_SRC || 'D:\\Biblia\\BibliaPatristica\\TURRETTINI';
const COVERS_ROOT =
  process.env.TURRETTINI_COVERS || 'C:\\Users\\PC\\Downloads\\Portadas Disputas\\Optimizada';

const OUT_TEXT_DIR = path.join(ROOT, 'public', 'textos', 'biblioteca', 'turrettini');
const OUT_IMG_DIR = path.join(ROOT, 'public', 'img', 'biblioteca', 'turrettini');
const LEGACY_COVER_MAIN = path.join(ROOT, 'public', 'img', 'biblioteca', 'portada-turrettini.webp');
const LEGACY_COVER_SM = path.join(ROOT, 'public', 'img', 'biblioteca', 'portada-turrettini-sm.webp');

if (!fs.existsSync(CATALOG_PATH)) {
  console.error(`No se encuentra el catálogo: ${CATALOG_PATH}`);
  process.exit(1);
}
if (!fs.existsSync(SOURCE_ROOT)) {
  console.error(`No se encuentra la carpeta de manuscritos: ${SOURCE_ROOT}`);
  process.exit(1);
}
if (!fs.existsSync(COVERS_ROOT)) {
  console.error(`No se encuentra la carpeta de portadas: ${COVERS_ROOT}`);
  process.exit(1);
}

const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
const worksConfig = Array.isArray(catalog.works) ? catalog.works : [];
const seriesConfig = Array.isArray(catalog.series) ? catalog.series : [];

fs.mkdirSync(OUT_TEXT_DIR, { recursive: true });
fs.mkdirSync(OUT_IMG_DIR, { recursive: true });

function normalizeMarkdown(raw) {
  let out = String(raw || '');
  if (out.charCodeAt(0) === 0xfeff) out = out.slice(1);
  out = out.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  return `${out.trimEnd()}\n`;
}

function computeMetrics(md, slug) {
  const notesMatch = /\n##\s+Notas[^\n]*\n/i.exec(md);
  const bodyPart = notesMatch ? md.slice(0, notesMatch.index) : md;
  const notesRaw = notesMatch ? md.slice(notesMatch.index + notesMatch[0].length) : '';

  const words = bodyPart.split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 220));

  const romanMatches = [...bodyPart.matchAll(/^#{3,4}\s+§\s*([IVXLCDM]+)\b/gm)].map(m => m[1]);
  const questionMatches = [...bodyPart.matchAll(/^###\s+Cuesti[oó]n\s+([IVXLCDM]+)\b/gim)].map(
    m => m[1].toUpperCase()
  );
  const footnotesCount = (notesRaw.match(/^\[\^\d+\]:/gm) || []).length;

  const sectionsCount = romanMatches.length;
  const questionsCount = questionMatches.length;

  let sectionRange = '';
  if (questionsCount > 0) {
    sectionRange = `Q. ${questionMatches[0]}–Q. ${questionMatches[questionMatches.length - 1]}`;
  } else if (slug === 'de-scripturae-sacrae-auctoritate') {
    sectionRange = '§ I–§ XXXIII / § I–§ XXVIII';
  } else if (sectionsCount > 0) {
    sectionRange = `§ ${romanMatches[0]}–§ ${romanMatches[romanMatches.length - 1]}`;
  }

  return {
    words,
    minutes,
    sectionsCount,
    questionsCount,
    footnotesCount,
    sectionRange
  };
}

async function optimizeCover(srcPath, outMainPath, outSmPath) {
  const inputBuffer = fs.readFileSync(srcPath);
  const mainInfo = await sharp(inputBuffer)
    .resize({ width: 819, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 84 })
    .toFile(outMainPath);

  await sharp(inputBuffer)
    .resize({ width: 420, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(outSmPath);

  return {
    coverWidth: mainInfo.width || 819,
    coverHeight: mainInfo.height || 1024
  };
}

const builtWorks = [];
let totalSections = 0;
let totalQuestions = 0;
let totalFootnotes = 0;
let totalWords = 0;
let latestUpdated = '';

const sortedWorks = [...worksConfig].sort((a, b) => (a.order || 0) - (b.order || 0));

for (const w of sortedWorks) {
  const srcMdPath = path.join(SOURCE_ROOT, w.sourceFile);
  const srcCoverPath = path.join(COVERS_ROOT, w.coverFile);

  if (!fs.existsSync(srcMdPath)) {
    console.error(`Falta manuscrito para "${w.slug}": ${srcMdPath}`);
    process.exit(1);
  }
  if (!fs.existsSync(srcCoverPath)) {
    console.error(`Falta portada para "${w.slug}": ${srcCoverPath}`);
    process.exit(1);
  }

  const rawMd = fs.readFileSync(srcMdPath, 'utf8');
  const normalizedMd = normalizeMarkdown(rawMd);
  const outMdPath = path.join(OUT_TEXT_DIR, `${w.slug}.md`);
  fs.writeFileSync(outMdPath, normalizedMd, 'utf8');

  const outMainImg = path.join(OUT_IMG_DIR, `${w.slug}.webp`);
  const outSmImg = path.join(OUT_IMG_DIR, `${w.slug}-sm.webp`);
  const { coverWidth, coverHeight } = await optimizeCover(srcCoverPath, outMainImg, outSmImg);

  if (w.slug === 'disputatio-septima') {
    fs.copyFileSync(outMainImg, LEGACY_COVER_MAIN);
    fs.copyFileSync(outSmImg, LEGACY_COVER_SM);
  }

  const metrics = computeMetrics(normalizedMd, w.slug);
  totalSections += metrics.sectionsCount;
  totalQuestions += metrics.questionsCount;
  totalFootnotes += metrics.footnotesCount;
  totalWords += metrics.words;

  const upd = w.dates?.updated || w.dates?.published || '';
  if (upd > latestUpdated) latestUpdated = upd;

  builtWorks.push({
    slug: w.slug,
    order: w.order,
    series: w.series,
    title: w.title,
    subtitle: w.subtitle || '',
    latinTitle: w.latinTitle || '',
    shortTitle: w.shortTitle || w.title,
    eyebrow: w.eyebrow || '',
    author: w.author || 'Francisco Turretini',
    seoDescription: w.seoDescription || '',
    spine: w.spine,
    contraportada: w.contraportada,
    colophon: w.colophon,
    dates: w.dates,
    file: `/textos/biblioteca/turrettini/${w.slug}.md`,
    cover: `/img/biblioteca/turrettini/${w.slug}.webp`,
    coverSm: `/img/biblioteca/turrettini/${w.slug}-sm.webp`,
    coverWidth,
    coverHeight,
    ...metrics
  });
}

const indexPayload = {
  updated: latestUpdated || '2026-12-20',
  totals: {
    works: builtWorks.length,
    sections: totalSections,
    questions: totalQuestions,
    footnotes: totalFootnotes,
    words: totalWords
  },
  series: seriesConfig,
  works: builtWorks
};

fs.writeFileSync(
  path.join(OUT_TEXT_DIR, 'index.json'),
  `${JSON.stringify(indexPayload, null, 2)}\n`,
  'utf8'
);

console.log(
  `Turrettini generado: ${builtWorks.length} obras · ${totalSections} secciones · ${totalQuestions} cuestiones · ${totalFootnotes} notas críticas · ${totalWords.toLocaleString('es-ES')} palabras.`
);
