const KEY = 'crux:read-studies';

/** Devuelve el conjunto de slugs marcados como leídos en `localStorage`. */
export function readStudySlugs() {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return new Set();
    const list = JSON.parse(raw);
    return new Set(Array.isArray(list) ? list.filter(x => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

/** Registra un slug como leído sin fallar si `localStorage` no está disponible. */
export function markStudyRead(slug) {
  if (!slug || typeof window === 'undefined') return readStudySlugs();
  const set = readStudySlugs();
  if (set.has(slug)) return set;
  set.add(slug);
  try {
    window.localStorage.setItem(KEY, JSON.stringify([...set]));
  } catch {
    /* almacenamiento restringido: ignorar en silencio */
  }
  return set;
}
