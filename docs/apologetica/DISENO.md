# Diseño y estructura de un fascículo

Contrato de diseño del sistema **Folio Documental + Progreso**. Lo implementa una sola plantilla (`src/pages/ApologeticaFasciculo.jsx` + `src/pages/Shincheonji.css`) que sirve a todos los fascículos y a las dos lenguas. **No se duplica por fascículo:** un fascículo nuevo es datos + registro + una página delgada.

## 1. Arquitectura de rutas

| Ruta (ES) | Ruta (EN) | Contenido |
|---|---|---|
| `/apologetica/<slug>/` | `/en/apologetics/<slug>/` | **Hub**: hero con muestra viva, progreso, índice de bloques, bloque doctrinal, metodología y Codex. |
| `/apologetica/<slug>/preguntas/<i…x>/` | `/en/apologetics/<slug>/questions/<i…x>/` | **Bloque**: las preguntas del tema, `FAQPage`, anterior/siguiente, marcar leído. |
| `/apologetica/<slug>/doctrina/` | `/en/apologetics/<slug>/doctrine/` | **Doctrina**: citas de la fuente primaria + contraste. |

- Los segmentos en inglés son estrictamente ingleses (no se mezclan con `/apologetica/`). Barra final en todo enlace interno.
- `?vista=doctrina` en el hub **redirige** a `/doctrina/` (compatibilidad con enlaces antiguos).
- Un bloque inexistente devuelve la página 404 (`<NotFound />`) con `noindex`.
- El router es único: `src/pages/ApologeticaRuta.jsx` (seis rutas `:fasciculo` en `App.jsx`, `lazy()` por fascículo → un chunk por fascículo).

```mermaid
flowchart LR
  Registro["apologeticaSeo.js<br/>(registro)"] --> Rutas["routes-lib.mjs<br/>(rutas, sitemap, prerender)"]
  Registro --> Plantilla["ApologeticaFasciculo.jsx"]
  Datos["content/apologetica/*.json"] --> Plantilla
  Wrapper["<Nombre>.jsx<br/>(COPY)"] --> Plantilla
  Ruta["ApologeticaRuta.jsx<br/>(lazy por slug)"] --> Wrapper
  Rutas --> OG["build-og-image.mjs<br/>(tarjetas OG)"]
```

## 2. Anatomía del hub

De arriba abajo (desktop ≥ 960 px dos columnas; móvil una columna):

1. **Migas** (`Inicio / Apologética / <Movimiento>`), visibles y reflejadas en `BreadcrumbList`.
2. **Eyebrow** («Para miembros y estudiantes de …») + **selector de idioma** (si hay `alternateSlug`; lleva a la **misma** subruta en el otro idioma).
3. **Hero en dos columnas**
   - **Izquierda:** `h1` = `N preguntas al <Movimiento>, solo con la Biblia` (2 líneas), `lead`, dos botones (principal «Empezar por el bloque I →», secundario «¿Qué cree X? (N citas)»), línea meta (`N preguntas · B bloques · Codex Sinaiticus (s. IV) ↔ NTV`) y **firma** (`AuthorByline`: autor, publicado, actualizado).
   - **Derecha — «muestra viva»** (`.scj-specimen`): tarjeta pergamino con una pregunta real del bloque I, **griego del Codex ↔ NTV/WEB** con las palabras clave resaltadas, enlace «Abrir bloque I (1–10) →» y la etiqueta «Sin recortes». Se elige sola: la primera pregunta del bloque I con griego del Codex y traducción (o `specimenQuestion` del registro).
4. **Índice Folio** (`.scj-folio-section`): título `Los N bloques de preguntas (1–T)`, subtítulo y **barra de progreso** (`.scj-progress-bar`: «Tu recorrido · k/N bloques» + CTA «Empezar en I →» / «Continuar en IV →» / «Recorrido completo ✓»). Debajo, una **lista de filas** `.scj-folio-row`: numeral romano en dorado, título del bloque, referencias clave y rango de preguntas, **gancho** (primera pregunta entrecomillada, truncada por CSS) y «Leer →». Estados: `data-visited="true"` (✓), `data-next="true"` (punto dorado en el siguiente sugerido).
5. **Showcase doctrinal** (`.scj-doctrina-showcase`): título del contraste, `doctrinaLead`, botón «Abrir los N temas y M citas →» y una **cita de muestra** (`.scj-quote-specimen`) de la primera parte, con página.
6. **Metodología** (`introCodexGrid`): «Qué vas a hacer aquí» (3 pasos + los de Berea + reglas del examen) y «¿Qué es el Codex Sinaiticus?» con la leyenda «Cómo leer el griego» plegable.
7. **Fuentes** (`.scj-credits`): Codex, atribución del testimonio, créditos de la traducción y de la fuente primaria, credos, estudios propios, y «Volver arriba».

## 3. Anatomía de una página de bloque

- Encabezado: `h1` = `I. <Título> — Preguntas a–b <preposición> <Movimiento>`; eyebrow «Bloque I de 10 · …»; `lead`; navegación secundaria («← Todas las preguntas (hub)», «¿Qué cree X?»).
- **Layout de dos columnas** (`.scj-layout`): barra lateral con **todos** los bloques (`aria-current="page"` en el activo, ✓ en los leídos) + columna de preguntas.
- **Pregunta** (`.scj-q`, `id="p-<n>"`): número `01`, `h3` con la pregunta, y por cada pasaje un **par** (`.scj-pair`): **izquierda griego del Codex** (con folio «cuaderno 85 · f. 1v», `nomina sacra` con raya, marcas) y **derecha NTV/WEB** (con enlaces «Leer el capítulo», «Ver en Exégesis», «Manuscrito ↗»). Debajo, «¿Qué responderías tú, con el texto delante?» y `<details>` «Lo que dice el texto» (cerrado por defecto) y botón «Compartir esta pregunta».
- Avisos honestos: «El Codex Sinaiticus no conserva este pasaje» + nota del AT en hebreo; nota de numeración LXX cuando aplica.
- **Marcar como leído** + «k/N bloques en tu recorrido»; **pager** («← Bloque anterior» / «Bloque siguiente →»; al final enlaza a la doctrina).
- Al entrar se marca el bloque como visitado automáticamente.
- JSON-LD: `Article` + `BreadcrumbList` + `FAQPage` (respuestas literales: `clave` + «Textos: refs»).

## 4. Anatomía de la ruta de doctrina

`<ApologeticaDoctrina>`: barra lateral de partes, tarjeta «Lo que enseña X, con sus libros en la mano», nota de equidad, y por cada parte: citas literales (`.scj-pair--single` a ancho completo si la fuente está en español; par `en`/`es` si es bilingüe), «Qué significa esto», patrística (opcional), «Lo que confiesa la iglesia», «Lo que dice la Biblia» (cita central + puntos con enlace a Exégesis) y, al final, preguntas con su libro en la mano.

## 5. Progreso del lector

- `localStorage`, clave `crux:apolo-progress:<slug>` (`src/lib/apologeticaProgress.js`): lista de ids de bloque en minúscula. Sin cuentas ni cookies ni analítica.
- Funciones: `readVisitedBlocks`, `markBlockVisited`, `toggleBlockVisited`, `nextSuggestedBlock`.
- Debe sobrevivir al prerender: todo acceso a `window` va protegido.

## 6. Sistema visual

- **Tema oscuro** del sitio (`--bg`, `--bg-alt`, `--panel`, `--border`) con **dorado** `--gold: #c9a96a` como único acento; **tipografía** serif de display para títulos y numerales romanos, sans para UI.
- **Pergamino** (fondo crema) **solo** para lo que *es texto fuente*: muestra viva, citas, columnas griego/NTV. Así el color comunica «esto es el original».
- **Griego del Codex:** fuente con sigma lunada (`ϲ`); `nomina sacra` con raya (`.scj-ns`); palabras clave en `<mark>`.
- **Movimiento:** solo transiciones sutiles; respeta `prefers-reduced-motion`.
- **Sin canvas 3D** ni efectos globales en estas rutas.
- Antes de rediseñar, usar las skills `impeccable` / `ui-taste` (ver [`SKILLS.md`](SKILLS.md)); cualquier cambio de plantilla se prueba en **todos** los fascículos.

## 7. Accesibilidad (bloqueante)

- `qa:a11y`: 0 violaciones `critical`/`serious` en escritorio y móvil, en hub, bloque I y doctrina.
- Objetivos táctiles ≥ 24 px (recomendado 44 px). **No** bajar `CRUX_TAP_BLOCK`.
- Un único `h1`; jerarquía `h2`→`h3` sin saltos; `aria-label` nunca contradice el texto visible (WCAG 2.5.3).
- Griego con `lang="grc"`; inglés con `lang="en"` en el contenedor; `<html lang>` se ajusta por página.
- `<details>` nativo para la respuesta; botones con `aria-pressed` donde corresponde; `progressbar` con `aria-valuenow`.
- Imágenes de contenido con `alt` descriptivo (≤ 125 caracteres); decorativas con `alt=""`.
- Sin scroll horizontal a 390 px (`over ≤ 1`).

## 8. SEO por ruta (5 registros)

1. `scripts/routes-lib.mjs` (automático desde el registro).
2. `useSeo()` en la plantilla (lee las mismas funciones del registro).
3. Prerender (`plugins/prerender.mjs`).
4. `sitemap.xml` (barra final, solo el apex).
5. Navegación/tarjeta de portada (`src/data/apologetica.js`) + `content/site.json` si aplica.

Reglas: `og:type="article"` en todas; una sola `twitter:card`; `description` 150–160 caracteres, sin «…» y única; `canonical` al apex (`SITE_URL`); `hreflang` recíproco `es`/`en`/`x-default` en hub, bloques y doctrina cuando hay versión inglesa; **un solo** bloque JSON-LD por página (`src/lib/schema.js`); `og:image` propia por ruta (`public/img/og/<ruta>.jpg`, generada con `npm run og`; el hub EN usa `/img/og/shincheonji-en.jpg`).

## 9. Registro: contrato de campos

| Campo | Uso |
|---|---|
| `slug`, `routeSlug` | id del fascículo / segmento de URL (en EN `routeSlug` = slug ES) |
| `lang`, `path`, `questionsSegment`, `doctrineSegment` | rutas |
| `movementName`, `movementPreposition` | textos (H1 de bloque, migas, SEO) |
| `transShort`, `transColShort` | «la NTV» / «NTV» (o «English (WEB)» / «WEB») |
| `doctrinaTitle`, `docSourceLabel` | título de la ruta de doctrina y etiqueta de la fuente en la cita de muestra |
| `alternateSlug` | par ES↔EN para `hreflang` y selector de idioma |
| `specimenQuestion` | (opcional) n.º de pregunta de la muestra viva |
| `preguntasFile`, `clavesFile`, `doctrinaFile`, `bilingualDoctrina` | datos |
| `expectedCount`, `expectedBlocks` | validación en el build |
| `published`, `updated` | fechas visibles y JSON-LD |
| `seo()`, `doctrinaSeo`, `search` | metadatos y buscador |

## 10. Cuándo tocar la plantilla (y cuándo no)

- **No** se toca para un fascículo nuevo: solo datos + registro + página delgada + 1 línea en `ApologeticaRuta.jsx`.
- **Sí** se toca para un cambio de diseño global; entonces: cambia `ApologeticaFasciculo.jsx`/`Shincheonji.css`, regenera capturas de los tres fascículos, corre `qa:apologetica`, `qa:a11y`, `qa:vistas`, `qa:enlaces`.
- Todo texto nuevo de la plantilla se añade a **`UI.es` y `UI.en`**; nada de «Shincheonji» ni nombres de autores en la plantilla.
