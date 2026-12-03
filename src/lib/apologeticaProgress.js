const storageKey = slug => `crux:apolo-progress:${slug}`;

const normId = id => String(id || '').trim().toLowerCase();

/** Devuelve los IDs en minúsculas de los bloques visitados para un fascículo. */
export function readVisitedBlocks(slug) {
  if (!slug || typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(storageKey(slug));
    if (!raw) return new Set();
    const list = JSON.parse(raw);
    return new Set(Array.isArray(list) ? list.map(normId).filter(Boolean) : []);
  } catch {
    return new Set();
  }
}

function writeVisitedBlocks(slug, set) {
  if (!slug || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKey(slug), JSON.stringify([...set]));
  } catch {
    /* modo privado / sin almacenamiento disponible */
  }
}

/** Marca un bloque como leído en `localStorage` (idempotente). */
export function markBlockVisited(slug, blockId) {
  const id = normId(blockId);
  const set = readVisitedBlocks(slug);
  if (!id || set.has(id)) return set;
  set.add(id);
  writeVisitedBlocks(slug, set);
  return set;
}

/** Alterna el estado leído/no leído de un bloque para control manual del lector. */
export function toggleBlockVisited(slug, blockId) {
  const id = normId(blockId);
  const set = readVisitedBlocks(slug);
  if (!id) return set;
  if (set.has(id)) set.delete(id);
  else set.add(id);
  writeVisitedBlocks(slug, set);
  return set;
}

/** Primer bloque aún no visitado del fascículo, o `null` si ya están todos completos. */
export function nextSuggestedBlock(bloques = [], visitedSet = new Set()) {
  if (!Array.isArray(bloques) || !bloques.length) return null;
  return bloques.find(b => !visitedSet.has(normId(b.id))) || null;
}
