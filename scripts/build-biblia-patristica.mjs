/**
 * Precompila `public/textos/biblia-patristica.md` en JSON por Partes con HTML ya
 * renderizado para acelerar el lector (`/biblia/`) sin tocar ni reformatear el `.md` fuente.
 *
 * Salida en `public/textos/biblia-patristica/`:
 *   - `index.json`: estructura (`parts`, `sections`, `stats`, mapa de archivos por Parte)
 *   - `part-<id>.json`: bloques de cada Parte con `html` precompilado
 *   - `search.json`: índice plegado ligero para búsqueda instantánea
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { parseBook } from '../src/data/biblia.js';
import { renderProse } from '../src/lib/markdown.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SRC = join(ROOT, 'public', 'textos', 'biblia-patristica.md');
const OUT_DIR = join(ROOT, 'public', 'textos', 'biblia-patristica');

const raw = await readFile(SRC, 'utf8');
const book = parseBook(raw);

await rm(OUT_DIR, { recursive: true, force: true });
await mkdir(OUT_DIR, { recursive: true });

const partFiles = {};
const partBuckets = new Map();
for (const part of book.parts) {
  partBuckets.set(part.id, []);
  partFiles[part.id] = `part-${part.id}.json`;
}

for (const block of book.blocks) {
  const bucket = partBuckets.get(block.partId);
  if (!bucket) continue;
  bucket.push({
    i: block.i,
    type: block.type,
    text: block.text,
    level: block.level,
    partId: block.partId,
    sectionId: block.sectionId,
    words: block.words,
    html: block.type === 'md' ? renderProse(block.text) : null
  });
}

await Promise.all(
  book.parts.map(part =>
    writeFile(
      join(OUT_DIR, partFiles[part.id]),
      JSON.stringify({ partId: part.id, blocks: partBuckets.get(part.id) || [] }),
      'utf8'
    )
  )
);

await writeFile(
  join(OUT_DIR, 'index.json'),
  JSON.stringify({
    version: 1,
    title: book.title,
    stats: book.stats,
    parts: book.parts,
    sections: book.sections,
    partFiles
  }),
  'utf8'
);

const searchBlocks = book.blocks
  .filter(b => b.type !== 'part')
  .map(b => ({
    i: b.i,
    partId: b.partId,
    sectionId: b.sectionId,
    text: b.text,
    folded: b.folded
  }));

await writeFile(
  join(OUT_DIR, 'search.json'),
  JSON.stringify({ version: 1, blocks: searchBlocks }),
  'utf8'
);

console.log(
  `Biblia Patrística precompilada: ${book.parts.length} partes, ${book.sections.length} secciones, ${book.blocks.length} bloques -> public/textos/biblia-patristica/`
);
