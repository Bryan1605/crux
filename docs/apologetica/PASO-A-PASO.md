# Paso a paso para el agente

Runbook para **crear un fascículo nuevo** (y, al final, cómo **ampliar o corregir** uno existente). Léelo después de [`METODOLOGIA.md`](METODOLOGIA.md). Todo se ejecuta desde `Web Crux/`.

> **Entorno Windows:** `node`/`npm` viven en `nvm4w`. Los QA con navegador necesitan Chrome en `C:\Program Files\Google\Chrome\Application\chrome.exe` y un servidor de desarrollo en marcha. Si un comando falla en el sandbox por Chrome (`Code: 2147483651`) o por `.git/index.lock`, repítelo fuera del sandbox con el mismo propósito. `npm install`/`pnpm` que cambien paquetes también van fuera del sandbox.

## Fase 0 · Preparar

1. Lee `AGENTS.md`, `docs/proyecto-biblico/README.md` y [`README.md`](README.md) de esta carpeta.
2. Crea rama: `git checkout -b content/fasciculo-<slug>`. **Un commit por tarea**, formato `tipo(alcance): descripción` (p. ej. `content(apologetica): preguntas del fascículo catolicismo`).
3. Decide con el usuario (usa `grill-me` si hay dudas):
   - `slug` (`kebab-case`, p. ej. `catolicismo-romano`), nombre visible y preposición («al Catolicismo»).
   - ¿Hay **fuente primaria** verificable? Si no → fascículo de una sola pestaña (sin doctrina).
   - ¿Habrá versión inglesa?
   - Número de preguntas y bloques (60–100 / 7–10).
4. Confirma que **ningún archivo generado** está en tu plan de edición (ver README §reglas).

## Fase 1 · Reunir y analizar fuentes

1. Localiza estudios propios (`content/estudios/06-apologetica--*.md`, `D:\Biblia\plan-apologetica`, wiki) y la **obra primaria** (PDF/texto) del movimiento.
2. Ficha de la obra: autor, título, edición, año, editorial, idioma, páginas que se usarán. Guárdala en un borrador (`scratch/`, fuera del repo) para rellenar luego `libro`/`obras` del JSON de doctrina.
3. Lee **completo y por temas**; extrae afirmaciones con página (método: `METODOLOGIA.md` §3). Descarta toda cita que no puedas localizar.
4. Redacta la lista de **7–9 partes doctrinales** y de **7–10 bloques de preguntas** (títulos) y muéstrala al usuario antes de escribir el detalle.

**Terminado cuando:** hay un índice de partes/bloques aprobado y cada afirmación tiene obra + página.

## Fase 2 · Escribir las preguntas (fuente a mano)

1. Copia [`plantilla-fasciculo.mjs`](plantilla-fasciculo.mjs) a `scripts/apologetica-data/<slug>.mjs`.
2. Rellena `actualizado` (AAAA-MM-DD), `reglas` (3–4, ver modelos) y `bloques[]` → `preguntas[]` con `{ n, texto, clave }`.
3. Las referencias se extraen automáticamente del `texto` en formato `Libro cap:v` o `Libro cap:v-v`. Úsalas sin abreviaturas raras; `refs`/`claveRefs` solo para afinar.
4. Numera **de 1 a N sin saltos**; el bloque I debe incluir una pregunta con pasaje del NT conservado en el Codex.
5. Aplica los criterios de `METODOLOGIA.md` §4.2 a cada pregunta.

## Fase 3 · Hidratar y validar texto bíblico

1. Añade el slug a la lista `SLUGS` de `scripts/build-apologetica.mjs` (la opción `all` es una lista fija).
2. Simula: `node scripts/build-apologetica.mjs --slug <slug>` (sin `--write`).
3. Corrige hasta que **no haya `FALTAN` ni `PROBLEMAS`**. Si aparece *«Desfase LXX sin mapear»*: abre `public/textos/exegesis/codex/<libro>.json`, localiza el capítulo/versículo real y añade el caso a `resolveLxxEquiv()`.
4. Escribe: `node scripts/build-apologetica.mjs --slug <slug> --write` → genera `content/apologetica/<slug>-preguntas.json` (**no lo edites a mano**).

## Fase 4 · Palabras clave

1. Crea `content/apologetica/<slug>-claves.json` con `{ "claves": { "<n>": [ { "ref", "es": [...], "grc": [...] } ] } }`.
2. Copia las frases de las subcadenas del JSON hidratado (NTV y griego). El griego solo si la referencia tiene Codex.
3. Reejecuta el paso 4 de la Fase 3 hasta ver **«Claves OK: N/N»**.

## Fase 5 · Doctrina (opcional, solo con fuente primaria)

1. Crea `content/apologetica/<slug>-doctrina.json` siguiendo el esquema (ver modelos `adventismo-doctrina.json`, `dispensacionalismo-doctrina.json`, `shincheonji-doctrina.json`):

   ```jsonc
   {
     "version": 1,
     "libro": { "autor": "", "titulo": "", "edicion": "" },     // o "obras": [{ autor, titulo, edicion }]
     "etiquetas": { "introTitulo", "citas", "preguntasId", "preguntasNav", "preguntasTitulo", "preguntasIntro" },
     "equidad": "Para ser justos: …",
     "partes": [{
       "id": "I", "titulo": "…",
       "citas": [{ "paginas": [123], "es": "…", "en": "…", "obra": "…", "autorCitado": "…", "nota": "…" }], // en Lee: clave "lee"
       "significa": { "texto": "…", "puntos": ["…"] },
       "patristica": { "titulo", "intro", "citas": [...], "historia": [...] },  // opcional
       "confiesa": { "ortodoxia": ["…"], "reforma": ["…"] },
       "biblia": { "cita": { "ref", "texto" }, "puntos": [{ "ref", "refs": [], "texto", "cita": ["frase literal NTV"] }] }
     }],
     "preguntas": [{ "pagina": 1, "ref": "Juan 1:1", "texto": "…", "obra": "…" }]
   }
   ```

2. Reglas que el validador comprueba (`scripts/validate-content.mjs → validateApologeticaDoctrina`): cada parte con `id`, `titulo`, al menos una cita con `es` y `paginas`; `confiesa` y `biblia` presentes; si la fuente es bilingüe, `en` + `es` con **igual número de `…`**; ninguna cita con datos de marca de agua (teléfonos, `@`, caracteres coreanos).
3. Verifica: `node scripts/build-apologetica.mjs --slug <slug>` → **«Doctrina OK»** (cada `biblia.cita.texto` y cada frase de `cita` están literales en la NTV).
4. Si el movimiento cita una obra de Lee u otro autor con comprobación propia, añade el script de chequeo (`npm run check:lee` es el modelo) y súbelo a `package.json`.

## Fase 6 · Registro y página (arquitectura registry-driven)

La plantilla `ApologeticaFasciculo` y el router no se duplican: solo se **registra**.

1. **Registro** — `src/lib/apologeticaSeo.js` → `APOLOGETICA_FASCICULOS` (ES) con:
   `slug`, `routeSlug`, `lang:'es'`, `path:'/apologetica/<slug>'`, `questionsSegment:'preguntas'`, `doctrineSegment:'doctrina'`, `splitMode:true`, `movementName`, `movementPreposition`, `transShort:'la NTV'`, `transColShort:'NTV'`, `doctrinaTitle`, `docSourceLabel`, `preguntasFile`, `clavesFile`, `doctrinaFile`, `bilingualDoctrina`, `expectedCount`, `expectedBlocks`, `published`, `updated`, `seo()` (title + description), `doctrinaSeo`, `search` (`title`, `desc`, `tags`, `extra`), y opcionalmente `specimenQuestion` (n.º de pregunta a mostrar en el hero) y `alternateSlug`.
2. **Página** — `src/pages/<Nombre>.jsx` (copia `Adventismo.jsx` o `Dispensacionalismo.jsx`): importa los 3 JSON, define `COPY` (`eyebrow`, `h1Line1` = `N preguntas al <Movimiento>,`, `h1Line2` = `solo con la Biblia`, `lead`, `step1`, `tabPreguntas`, `tabDoctrina`, `doctrinaLead`, `libroCredito`, `credosCredito`, y `bereaExtra`/`fuenteExtra` si hay estudios propios) y devuelve `<ApologeticaFasciculo splitMode bloqueParam={bloque||''} doctrinaRoute={routeMode==='doctrina'} …/>`.
3. **Router** — `src/pages/ApologeticaRuta.jsx` → añade `'es:<routeSlug>': lazy(() => import('./<Nombre>'))` a `LAZY_FASCICULOS`. **No se toca `App.jsx`** (las 6 rutas con `:fasciculo` ya existen).
4. **Tarjeta de portada** — `src/data/apologetica.js`: `estado:'disponible'`, `href`, `footRight` con el conteo real.
5. **Rutas SEO** — automáticas: `scripts/routes-lib.mjs` recorre `ALL_APOLOGETICA_FASCICULOS` y emite hub + bloques (`FAQPage`) + doctrina, con migas, sitemap y prerender. Solo hay que comprobar el resultado.
6. **Tarjetas OG** — `npm run og` genera `public/img/og/apologetica--<slug>*.jpg`.

### Versión inglesa (opcional)

- Datos propios en inglés: `<slug>-preguntas-en.json` (con WEB), `<slug>-claves-en.json`, `<slug>-doctrina-en.json`. **No existe hoy un generador genérico** para los JSON en inglés (los de Shincheonji se generaron aparte): confirma con el usuario cómo producirlos antes de empezar.
- Registro en `APOLOGETICA_FASCICULOS_EN` con `lang:'en'`, `path:'/en/apologetics/<slug>'`, `questionsSegment:'questions'`, `doctrineSegment:'doctrine'`, `transShort:'English (WEB)'`, `alternateSlug` recíproco; página `<Nombre>En.jsx` y entrada `'en:<routeSlug>'` en `LAZY_FASCICULOS`.
- El `hreflang` (`es`, `en`, `x-default`) y el selector de idioma se generan solos, bloque a bloque.

## Fase 7 · QA scripts

Añade el nuevo fascículo (hub, bloque I, doctrina) a:

- `scripts/qa-apologetica.mjs` (datos + navegador).
- `scripts/qa-a11y.mjs` (lista `PAGES`, escritorio y móvil).
- `scripts/qa-enlaces.mjs` (`PAGINAS`).
- `scripts/check-prod.mjs` (casos de producción).

## Fase 8 · Verificación (obligatoria; reporta cada salida)

```bash
node scripts/build-apologetica.mjs --slug <slug>    # sin FALTAN/PROBLEMAS, Claves OK, Doctrina OK
npm run og
npm run build                                       # contentGuard + prerender + sitemap
npm run check:search
# con un servidor en marcha (p. ej. npx vite --port 5179 --strictPort) y CRUX_BASE=http://localhost:5179:
node scripts/qa-apologetica.mjs
npm run qa:imagenes
npm run qa:vistas
npm run qa:a11y            # 0 critical/serious; táctil ≥ 24 px (no bajar CRUX_TAP_BLOCK)
npm run qa:enlaces         # los UND_ERR_CONNECT_TIMEOUT hacia codexsinaiticus.org son externos
```

Revisión visual: capturas a 1280×900 y 390×844 del hub, de un bloque y de la doctrina; comprueba que no hay desbordes, que la muestra viva cabe y que el idioma no se mezcla.

Comprobaciones estáticas sobre `dist/`: para cada ruta del fascículo, `canonical` al apex, `og:type="article"`, una sola `twitter:card`, `og:image` existente, `FAQPage` en bloques, `hreflang` recíproco, entrada en `sitemap.xml` con barra final y **0** URLs de `github.io`.

## Fase 9 · Cierre

1. Actualiza `docs/apologetica/FASCICULOS.md` (tabla de estado) y, si cambia una decisión del proyecto bíblico, `docs/proyecto-biblico/ESTADO.md` y `DECISIONES.md`.
2. `git status` / `git diff --stat`: confirma que no hay cambios inesperados y que **ningún JSON generado ajeno** se tocó.
3. Commit(s) y, solo si el usuario lo pide, `git push` y auditoría de producción (`CRUX_BASE=https://cruxestudios.com npm run qa:prod`).
4. Informe final: comandos ejecutados, resultados reales, y qué queda pendiente.

## Ampliar o corregir un fascículo existente

| Cambio | Dónde | Después |
|---|---|---|
| Corregir texto de una pregunta | `scripts/apologetica-data/<slug>.mjs` | `build-apologetica --slug … --write` + revisar `-claves.json` |
| Añadir/mover una pregunta | idem; renumerar de 1 a N | actualizar `expectedCount` y los conteos de SEO/`search`/`COPY` |
| Palabra clave | `<slug>-claves.json` | reejecutar hidratación (Claves OK) |
| Nueva cita doctrinal | `<slug>-doctrina.json` | hidratación («Doctrina OK») + `npm run build` |
| Añadir doctrina a un fascículo sin ella | crear JSON + `doctrinaFile` en el registro + importar en la página | `qa-apologetica` |
| Cambiar title/description | `seo()` / `doctrinaSeo` en el registro | `npm run build`; coincidencia literal con `useSeo()` está garantizada porque ambos leen el registro |
| Cambiar el diseño común | `src/pages/ApologeticaFasciculo.jsx` + `Shincheonji.css` | `qa:a11y` + capturas de **todos** los fascículos |

## Errores frecuentes

| Síntoma | Causa | Solución |
|---|---|---|
| `Desfase LXX sin mapear en …` | Salmos/Jeremías/Joel/Malaquías/Ester sin equivalencia | Añadir a `resolveLxxEquiv()` tras verificar en `codex/<libro>.json` |
| `CLAVES INVÁLIDAS` | La frase no es subcadena literal NTV/Codex | Copiar del JSON hidratado; recordar `ϲ` y sin `‹›` |
| `DOCTRINA NTV INVÁLIDA` | `biblia.cita.texto`/`cita` no es literal | Copiar de `public/textos/exegesis/ntv/<libro>.json` (sin notas `[a]`) |
| Build: «Contenido inválido» | Campo nuevo sin validador | Actualizar `scripts/validate-content.mjs`/`vite.config.js` antes de usarlo |
| Hub sin muestra bilingüe | Bloque I sin pasaje con Codex | Reordenar o fijar `specimenQuestion` |
| `qa:vistas`/`qa:enlaces` fallan en `/` con `504 Outdated Optimize Dep` | Optimizador de Vite en frío | Precalentar rutas y repetir |
