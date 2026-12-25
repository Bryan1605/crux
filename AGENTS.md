# AGENTS.md — Web Crux

Guía operativa para trabajar en **`Web Crux/`**. Todo se ejecuta desde esta carpeta; no desde el portafolio de la raíz.

> El `../AGENTS.md` es un resumen del portafolio completo y puede quedar desfasado.
> Para Web Crux mandan este archivo, `package.json` y los scripts. El proyecto
> bíblico tiene su propia memoria en **`docs/proyecto-biblico/`**, la guía de
> fascículos en **`docs/apologetica/`** y el manual maestro de investigación,
> tratados, concilios, fichas y auditoría en
> **`docs/METODOLOGIA-ESTUDIOS-TRATADOS-Y-AUDITORIA.md`**.

## Arranque

```bash
cd "Web Crux"
npm install
npm run dev        # http://localhost:5173/  (panel /admin solo en dev)
```

- Node 20+.
- Windows: `dev.bat` (o `dev.bat noopen` para no abrir el navegador).
- Stack real: React 19, Vite 8, React Router 7, Three.js (`@react-three/fiber`,
  `drei`, `rapier`), GSAP, Motion, `marked`, Hugeicons, `sharp`, `puppeteer-core`,
  `axe-core`. No hay Zustand ni `ogl` en este proyecto.

## Comandos que importan

| Comando | Qué hace |
|---|---|
| `npm run build` | Build de producción. Valida contenido, regenera índices, prerenderiza las rutas y escribe `sitemap.xml`/`robots.txt`. Falla a propósito con JSON inválido o sin la imagen OG. |
| `npm run preview` | Sirve `dist/` para probar el build. |
| `npm run exegesis` | Regenera **todo** lo de `public/textos/exegesis/`: NTV, Codex, índice, buscadores AT/NT, lemas y léxico. No lo ejecuta el build. |
| `npm run qa` | Suite completa; **requiere `npm run dev` en otra terminal** y Chrome instalado. Incluye `qa:lexico` (el README a veces lo omite). |
| `npm run qa:prod` | Audita el sitio publicado; `CRUX_BASE` para otra URL. |
| `npm run qa:a11y` | axe-core + objetivos táctiles. Falla con `critical`/`serious`, o táctil < 24 px; avisa entre 24 y 44 px. |
| `npm run qa:exegesis` / `qa:biblia` / `qa:audio` | Incluyen navegador real; necesitan el dev server. |
| `npm run exegesis:ntv` / `:codex` / `:index` / `:search` / `:lemas` / `:lexico` | Pasos sueltos, en ese orden si se hacen a mano. |
| `npm run exegesis:trad` | Valida y publica las traducciones de trabajo (`src/assets/texts/trad/` → `public/textos/exegesis/trad/`). No está dentro de `exegesis`; después, `exegesis:index`. |
| `npm run hebreo` | Descarga OSHB/WLC + Ezra SIL (`hebreo:fetch`) y regenera los 39 JSON en `public/textos/hebreo/` (`hebreo:build`). No lo ejecuta el build. |
| `npm run hebreo:fetch` / `:build` | Pasos sueltos de descarga en caché `.cache-hebreo/` y generación estática del AT hebreo/arameo. |
| `npm run hebreo:fetch-lexico` / `:lemas` / `:lexico` | Descarga TBESH (STEPBible, CC BY 4.0), genera los 39 mapas de lemas en `public/textos/hebreo/lemas/` y construye `public/textos/hebreo/lexico.json` + `lexico-hebreo-base.json`. |
| `npm run qa:hebreo` | QA de Hebreo Fases 1–3: datos, preservación sin NFC, rangos de arameo, 3 tipos de ketiv/qere, lemas 1:1, léxico hebreo/TBESH y navegador real (Ezra SIL, RTL, palabras clicables, arameo y diccionario). Va dentro de `npm run qa`. |
| `npm run qa:libros` | QA de las fichas de libros: validador, registro de fuentes, rutas, páginas y panel en los lectores. Va dentro de `npm run qa`. |
| `npm run qa:admin` | Editor visual de `/admin`: los estudios pasan por el editor sin cambiar su HTML y prueba de uso (no guarda). Va dentro de `npm run qa`. |
| `npm run qa:shincheonji` | Página `/apologetica/shincheonji`: datos, texto copiado igual a NTV/Codex, griego, avisos del AT y navegación. Va dentro de `npm run qa`. |
| `node scripts/import-shincheonji.mjs [--write]` | Importa las 100 preguntas desde el wiki a `content/apologetica/shincheonji-preguntas.json` (simula sin `--write`). Las palabras clave resaltadas van a mano en `shincheonji-claves.json` y el build comprueba que están en su versículo. |
| `npm run check:lee` | Comprueba las citas en inglés de `content/apologetica/shincheonji-doctrina.json` («¿Qué cree Shincheonji?») contra el libro de Lee (copia privada del usuario en `D:\Biblia\…`; si no está, solo revisa que no haya datos de la marca de agua). Ejecútalo al tocar esas citas. |
| `npm run qa:trad` | QA de la traducción (datos + navegador); necesita el dev server. Va dentro de `npm run qa`. |
| `node scripts/optimize-images.mjs` | Pasa las fuentes de `src/assets/imgs/` a `.webp` en `public/img/`. |
| `node scripts/build-audio-peaks.mjs` | Recalcula las ondas de `content/narraciones.json` (usa Chrome). |
| `node scripts/fix-biblia-doc.mjs --file <ruta> [--write]` | Simula/limpia el documento de la Biblia Patrística. Sin `--write` solo informa. |
| `npm run index:wiki` | Migración destructiva desde el wiki; pide `--force` si ya hay estudios y guarda backup en `content/.history/`. |
| `npm run og` | Regenera `public/img/og/crux.jpg`; el build lo exige. |

- Los QA de navegador dejan informes/capturas en `%TEMP%\opencode\crux`.
- Los scripts tienen Chrome fijado en `C:\Program Files\Google\Chrome\Application\chrome.exe`. Si no está ahí, instálalo o ajusta el script; no hay variable de entorno para eso.
- `CRUX_BASE` sirve para auditar otra base, p. ej. `CRUX_BASE=https://bryan1605.github.io/crux`.
- `CRUX_A11Y_TAGS`, `CRUX_TAP_MIN` (44) y `CRUX_TAP_BLOCK` (24) ajustan la auditoría.

## Arquitectura (lo que no se ve en los nombres)

- **SPA estática con doble destino: Cloudflare Pages en el apex (BASE_PATH=/) y espejo en GitHub Pages con subpath /crux/.**
- **Doble estrategia para rutas profundas**: `404.html` guarda la ruta en `sessionStorage` y `src/main.jsx` la restaura antes de montar el router. Además, `plugins/prerender.mjs` escribe `dist/<ruta>/index.html` para las rutas públicas con su título, descripción, canonical y OG.
- **Rutas y SEO**: `scripts/routes-lib.mjs` es la fuente única. Al añadir una ruta hay que registrarla ahí; el `sitemap`, el prerender y `qa:prod` la leen. Los títulos/descripciones deben coincidir literalmente con `useSeo()`.
- **Contenido**: `content/` se sirve por `plugins/content-api.mjs` (`/api/content/*`). Solo `configureServer` (dev) tiene escritura; en build no existe. `/admin` está gateado con `import.meta.env.DEV` en `src/App.jsx`.
- **Validación**: `vite.config.js` ejecuta `contentGuard` y `writeIndexes()`: valida `site`, `videos`, `slides`, `versiculos`, `anuncios`, `categorias`, `concilios`, `narraciones`, `lexico`, personajes y timeline, y regenera `content/estudios.json` y `content/busquedas.json`. No edites esos dos a mano.
- **Exégesis**: `src/data/exegesis.js` es la tabla canónica de los 73 libros (`id` estable, `codexNo` solo si el Codex lo conserva). `public/textos/exegesis/{ntv,codex,lemas}/`, `index.json`, `buscar-at.json`, `buscar-nt.json` y `lexico.json` son **generados y versionados**; las fuentes están en `src/assets/texts/` y las cachés en `.cache-codex/`/`.cache-lexico/` (ignoradas). No edites los JSON generados a mano.
- **NTV**: el volcado de `src/assets/texts/nueva-traduccion-viviente.md` viene de un ePub/PDF con ruido, encabezados, notas y versículos fusionados. El parser frágil es `scripts/exegesis-lib.mjs` + `scripts/build-ntv.mjs`: corregir el parser y regenerar, nunca “arreglar” el JSON de salida. `qa:exegesis`/`qa:biblia` detectan regresiones.
- **Griego**: `src/lib/greek.js` define el tokenizador y el plegado que comparten la UI, los lemas y el léxico. Si lo cambias, `qa:lexico` es obligatorio.
- **2 Esdras** no es el 2 Esdras apocalíptico: es Esdras–Nehemías griego del Codex (caps. 9–23). No tiene NTV; su ficha sí existe.
- **Numeración**: Salmos (incluye Sal 151), Jeremías, Ester y los libros solo-Codex no coinciden con la NTV. Usa los avisos existentes; no fuerces la numeración de la NTV.
- **Config del sitio**: `content/site.json` + `src/lib/site.js` (`useSite`, `useSeo`); la navegación y el pie se editan ahí, no en los componentes.
- **Publicar**: botón «Publicar» en `/admin` (commit+push con `GH_TOKEN`/`GH_REPO` de `.env.local`) o push a `main`. El workflow `.github/workflows/pages.yml` construye con `BASE_PATH=/crux/`. El primer deploy exige Settings → Pages → Source: GitHub Actions.

## Gotchas

1. **No ejecutes comandos de Web Crux desde `Portafolio/`**: son dos proyectos distintos.
2. **BASE_PATH solo se define en CI. En local es /; no lo hardcodees» pasa a: «BASE_PATH solo se define en CI: / en producción, /crux/ en el espejo. En local es /. No lo hardcodees y no lo uses para construir URLs canónicas.**
3. **`assetUrl()` es obligatorio** para `/img/` y `/textos/`; los enlaces internos usan el router o el base.
4. **`/admin` no existe en producción** y no tiene autenticación; no lo uses como API pública.
5. **No borres ni reescribas contenido del usuario** sin revisar. Los backups del panel viven en `content/.history/` (ignorado).
6. **Imágenes**: los JPG/JPEG de `src/assets/imgs/` no se versionan (están en `.gitignore`); lo publicado son los `.webp` de `public/img/`. `qa:imagenes` comprueba que toda referencia `/img/...` responde 200.
7. **Audio**: `content/narraciones.json` valida que el `.ogg` y el `.peaks.json` existan; las ondas se generan con Chrome, no en el navegador.
8. **El build es el gate**: si cambias contenido, `npm run build` debe pasar. Si cambias UI/rutas, además `qa:vistas`, `qa:enlaces` y `qa:a11y`.
9. **No hay página de privacidad, cookies ni analítica**; el sitio no las necesita. No añadas banner ni ruta legal.
10. **No toques el portafolio de la raíz** (`index.html`, `css/`, `js/`, etc.) para resolver algo de Web Crux.
11. **No reformatees `public/textos/biblia-patristica.md`** ni los textos fuente sin necesidad; `qa:biblia` verifica su geometría y contenido. Es una **copia** del original del usuario, `D:\Biblia\BibliaPatristica\Biblia_Patristica_Completa.md` (allí se traduce y se corrige; los estudios citan ese archivo por número de línea). Para actualizarla se copia tal cual y solo se pasan los fines de línea a LF (el repo usa `eol=lf`); las correcciones de texto se hacen en el original, no aquí.
12. **NTV es una traducción con derechos** (Tyndale House Foundation). No la trates como dominio público ni etiquetes una traducción nueva como NTV. Las traducciones nuevas del Codex son obras derivadas con **CC BY-NC-SA 3.0** y etiqueta «Traducción de trabajo · Borrador».
13. **El proyecto bíblico tiene reglas propias**: antes de tocar hebreo, traducciones o fichas, lee `docs/proyecto-biblico/README.md`. No inventes fechas, consensos ni fuentes.
14. **Skills y auditoría de estudios, tratados y concilios**: al investigar, redactar o auditar fichas individuales o tratados/concilios multicapítulo, lee `docs/METODOLOGIA-ESTUDIOS-TRATADOS-Y-AUDITORIA.md` y aplica obligatoriamente las skills **`crux-ficha-design`** (fichas y guías) o **`crux-tratado-design`** (tratados y concilios).

## Antes de terminar

- Contenido/JSON: `npm run build`.
- Exégesis/traducción: `npm run exegesis` + `npm run qa:exegesis` + `npm run qa:lexico`.
- UI/rutas: `npm run qa:vistas` + `npm run qa:enlaces` + `npm run qa:a11y`.
- Publicado: `npm run qa:prod`.
- Reporta los comandos ejecutados y su resultado; no afirmes que está verde sin haberlo corrido.
- Si cambias una decisión del proyecto bíblico, actualiza `docs/proyecto-biblico/ESTADO.md` y `DECISIONES.md`.

## Despliegue y hosts

- **Producción:** Cloudflare Pages, dominio apex `https://cruxestudios.com/`,
  build con `BASE_PATH=/`. Es el único host canónico.
- **Espejo:** GitHub Pages en `https://bryan1605.github.io/crux/`, build con
  `BASE_PATH=/crux/`. Sirve para previsualizar rutas profundas sin desplegar a
  producción; **no debe competir en el índice**.
- **Regla de host:** el host canónico vive en una constante única
  (`SITE_URL` en `src/lib/site.js`). Canonical, `og:url`, `og:image`,
  `twitter:image`, `sitemap.xml`, `robots.txt` y todo `@id` de schema se
  construyen sobre esa constante. **Prohibido derivarlos de `location`,
  `BASE_URL` o `import.meta.env.BASE_URL`.**
- **Espejo no indexable:** si `BASE_PATH !== '/'`, el prerender emite
  `<meta name="robots" content="noindex, follow">` y conserva la canonical al
  apex. Producción emite `index, follow`.
- `BASE_PATH` solo existe en CI: `/` en el workflow de producción, `/crux/` en
  el del espejo. Nunca se hardcodea.
- `public/_headers` y `public/_redirects` son archivos de despliegue de
  Cloudflare Pages y están versionados. **No añadas una reescritura catch-all
  `/*` → `/index.html`**: las rutas públicas se prerenderizan y el catch-all
  convertiría los 404 reales en 200.
- El `404.html` con `sessionStorage` es solo para rutas no prerenderizadas.
- **Analítica:** Cloudflare Web Analytics, sin cookies, inyectada por el borde.
  No requiere banner ni ruta legal. No la quites ni la confundas con un
  consentimiento pendiente.

## SEO — reglas específicas

1. **Ruta nueva = 5 registros.** `scripts/routes-lib.mjs`, `useSeo()` de la
   vista, prerender, sitemap y navegación (en `content/site.json` si aplica).
   Si falta uno, la tarea no está terminada.
2. `title` y `description` de `routes-lib.mjs` y de `useSeo()` deben ser
   **literalmente idénticos**. El QA compara.
3. Toda ruta con contenido lleva `og:type="article"`. `website` solo en home,
   índices, buscador y utilitarias.
4. Una sola etiqueta `twitter:card` por documento.
5. Toda imagen de contenido lleva `alt` descriptivo (sujeto + contexto, ≤125
   caracteres). `alt=""` solo para decorativas. Toda referencia nueva a `/img/`
   pasa por `assetUrl()` y el archivo debe existir antes de `qa:imagenes`.
6. `description` escrita a mano, 150–160 caracteres, con un dato concreto.
   Prohibido truncar con "…" y prohibido reutilizar una description.
7. Un único bloque JSON-LD por página, construido en `src/lib/schema.js` y
   montado con `<JsonLd />`. Nada de JSON-LD suelto en componentes.
8. Campo nuevo en un JSON de `content/` = actualizar `contentGuard` en
   `vite.config.js` **antes** de usarlo, o el build falla.
9. No editar a mano `content/estudios.json` ni `content/busquedas.json`.
10. Los enlaces internos se escriben con barra final, igual que el canonical y
    el sitemap.
11. Ningún cambio de SEO se da por bueno sin `npm run build` verde y
    `qa:vistas` + `qa:enlaces` + `qa:a11y` ejecutados.
12. Antes de tocar fichas, teología, traducciones o hebreo: leer
    `docs/proyecto-biblico/README.md`.
13. El sitemap no puede contener ni una URL de `bryan1605.github.io`.
14. **Rutas en inglés (`/en/`):** usan secciones traducidas al inglés
    (`/en/apologetics/shincheonji/`, nunca mezcladas con `/apologetica/`),
    con `<html lang="en">`, `hreflang` recíproco (`es`, `en`, `x-default`) y
    su propia `og:image`.