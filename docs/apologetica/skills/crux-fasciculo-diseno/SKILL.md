---
name: crux-fasciculo-diseno
description: Contrato de diseño y estructura de los fascículos de apologética de Web Crux — diseño Folio Documental + Progreso (hub con muestra bilingüe viva, índice por bloques, progreso local, ruta de doctrina), rutas ES/EN, registro en apologeticaSeo.js, router lazy, SEO/OG/hreflang, accesibilidad y QA. Úsala al registrar un fascículo nuevo, tocar la plantilla ApologeticaFasciculo o auditar un hub.
---

# Crux · diseño y estructura de un fascículo

Documentación completa: `docs/apologetica/DISENO.md` y `PASO-A-PASO.md` (Fases 6–9). Todo desde `Web Crux/`.

## Principio

Una sola plantilla (`src/pages/ApologeticaFasciculo.jsx` + `src/pages/Shincheonji.css`) sirve a todos los fascículos y lenguas. Un fascículo nuevo = **datos + registro + página delgada + 1 línea en `ApologeticaRuta.jsx`**. Nada de «Shincheonji» ni autores dentro de la plantilla; todo texto va en `UI.es` y `UI.en`.

## Estructura

| Ruta ES | Ruta EN |
|---|---|
| `/apologetica/<slug>/` (hub) | `/en/apologetics/<slug>/` |
| `/apologetica/<slug>/preguntas/<i…>/` | `/en/apologetics/<slug>/questions/<i…>/` |
| `/apologetica/<slug>/doctrina/` | `/en/apologetics/<slug>/doctrine/` |

Barra final siempre. `?vista=doctrina` redirige a `/doctrina/`. Bloque inexistente → 404 con `noindex`.

## Hub (de arriba abajo)

Migas → eyebrow + selector de idioma (misma subruta en el otro idioma) → **hero 2 columnas** (H1 «N preguntas al X, solo con la Biblia», lead, botón principal «Empezar por el bloque I →», secundario a la doctrina, meta y firma) + **muestra viva** (pregunta del bloque I con griego del Codex ↔ NTV/WEB resaltado) → **índice Folio** con **barra de progreso** (`localStorage` `crux:apolo-progress:<slug>`) y filas por bloque (numeral romano dorado, título, refs, gancho, «Leer →», estados visitado/siguiente) → **showcase doctrinal** con cita de muestra → metodología + «¿Qué es el Codex?» → fuentes.

Bloque: sidebar de bloques, pares griego/NTV por pasaje, `<details>` «Lo que dice el texto», marcar leído, pager, `FAQPage`. Doctrina: `ApologeticaDoctrina`.

## Registrar un fascículo

1. `src/lib/apologeticaSeo.js` → `APOLOGETICA_FASCICULOS` (ES) o `APOLOGETICA_FASCICULOS_EN` (EN): `slug`, `routeSlug`, `lang`, `path`, `questionsSegment`, `doctrineSegment`, `splitMode`, `movementName`, `movementPreposition`, `transShort`, `transColShort`, `doctrinaTitle`, `docSourceLabel`, archivos, `bilingualDoctrina`, `expectedCount`, `expectedBlocks`, `published`, `updated`, `seo()`, `doctrinaSeo`, `search`, y opcionales `specimenQuestion`, `alternateSlug`, `ogImage`.
2. `src/pages/<Nombre>.jsx` (modelo: `Adventismo.jsx`): importa los 3 JSON, `COPY` (`h1Line1` = «N preguntas al X,», `h1Line2` = «solo con la Biblia», `lead`, `tabDoctrina`, `doctrinaLead`, créditos) y pasa `splitMode`, `bloqueParam`, `doctrinaRoute`.
3. `src/pages/ApologeticaRuta.jsx` → `LAZY_FASCICULOS['es:<routeSlug>']` (o `'en:…'`). **No tocar `App.jsx`.**
4. `src/data/apologetica.js` → tarjeta `disponible` con conteos reales.
5. Rutas, sitemap, prerender, `FAQPage`, `hreflang` y OG salen solos desde `scripts/routes-lib.mjs` + `npm run og`.

## Reglas visuales

Tema oscuro del sitio; **dorado `#c9a96a`** como único acento; **pergamino crema solo para texto fuente** (muestra, citas, columnas griego/NTV); serif de display para títulos y numerales; griego con sigma lunada y *nomina sacra* con raya; sin canvas 3D; respeta `prefers-reduced-motion`.

## Bloqueantes de calidad

- `qa:a11y`: 0 `critical`/`serious`; táctil ≥ 24 px (nunca bajar `CRUX_TAP_BLOCK`); sin scroll horizontal a 390 px; un único `h1`; `lang` correcto.
- SEO: `title` ≤ 60; `description` 150–160 sin «…» y única; `og:type="article"`; una sola `twitter:card`; `canonical` al apex (`SITE_URL`, nunca `location`/`BASE_URL`); `hreflang` recíproco en EN; un único JSON-LD.
- Añade el fascículo a `qa-apologetica`, `qa-a11y`, `qa-enlaces` y `check-prod`.

## Verificación

```bash
npm run og && npm run build && npm run check:search
# con servidor y CRUX_BASE:
node scripts/qa-apologetica.mjs && npm run qa:imagenes && npm run qa:vistas && npm run qa:a11y && npm run qa:enlaces
```

Más capturas 1280×900 y 390×844 del hub, bloque I y doctrina, revisadas a ojo. Si cambias la plantilla, repite para **todos** los fascículos. Reporta salidas reales.
