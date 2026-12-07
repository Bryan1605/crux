/**
 * Genera los índices de búsqueda por testamento de la World English Bible (WEB)
 * leyendo los 66 libros ya generados en `public/textos/web/*.json`.
 *
 * Salida:
 *   public/textos/web/buscar-at.json
 *   public/textos/web/buscar-nt.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WEB_DIR = path.join(ROOT, 'public', 'textos', 'web');

export function buildWebSearch() {
  const indexPath = path.join(WEB_DIR, 'index.json');
  if (!fs.existsSync(indexPath)) {
    throw new Error('Falta public/textos/web/index.json. Ejecuta primero npm run web:build');
  }
  const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
  const buckets = { OT: { web: {} }, NT: { web: {} } };
  let totalVerses = 0;

  for (const meta of index.books || []) {
    const bookPath = path.join(WEB_DIR, `${meta.id}.json`);
    if (!fs.existsSync(bookPath)) continue;
    const book = JSON.parse(fs.readFileSync(bookPath, 'utf8'));
    const target = book.testament === 'NT' ? buckets.NT.web : buckets.OT.web;
    const byChap = {};

    for (const ch of book.chapters || []) {
      const arr = [];
      for (const v of ch.verses || []) {
        const n = Number(v.n);
        if (!n || !v.text) continue;
        arr[n - 1] = v.text;
        totalVerses += 1;
      }
      if (arr.length) byChap[String(ch.num)] = arr;
    }
    target[meta.id] = byChap;
  }

  fs.writeFileSync(path.join(WEB_DIR, 'buscar-at.json'), JSON.stringify(buckets.OT), 'utf8');
  fs.writeFileSync(path.join(WEB_DIR, 'buscar-nt.json'), JSON.stringify(buckets.NT), 'utf8');
  console.log(`✓ Índices WEB generados: buscar-at.json y buscar-nt.json (${totalVerses} versículos)`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  buildWebSearch();
}
