/**
 * Metadatos SEO compartidos de la página de autor (`/autor/`).
 * Lo importan `src/pages/Autor.jsx` y `scripts/routes-lib.mjs` para garantizar
 * coincidencia literal entre `useSeo()` y el prerender.
 */
export function autorSeo(autor, brand = 'Crux') {
  const nombre = autor?.nombre || 'Autor';
  return {
    title: `${nombre} — Autor y editor | ${brand}`,
    description: `${nombre}, autor y editor de ${brand}: estudios bíblicos, exégesis con el Codex Sinaiticus y teología sistemática para leer la Escritura con método.`
  };
}
