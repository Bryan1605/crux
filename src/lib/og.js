/**
 * Mapa determinista ruta -> imagen OG (JPEG 1200x630 en `public/img/og/`).
 * Módulo puro: lo comparten `scripts/routes-lib.mjs`, `scripts/build-og-image.mjs`,
 * `src/lib/site.js` (`useSeo`) y las vistas que emiten `articleSchema()`.
 */
export function ogImageForRoute(routePath) {
  const clean = String(routePath || '/')
    .split(/[?#]/)[0]
    .replace(/^\/+|\/+$/g, '');
  if (!clean) return '/img/og/crux.jpg';
  if (clean === 'en/apologetics/shincheonji') return '/img/og/shincheonji-en.jpg';
  return `/img/og/${clean.replace(/\//g, '--')}.jpg`;
}
