# Metodología de Investigación, Tratados, Concilios, Fichas y Auditoría Integral — Web Crux

Guía operativa y doctrinal permanente para todo agente o editor que investigue, redacte, diseñe o audite estudios apologéticos, monografías conciliares, tratados teológicos y fichas de estudio en **Web Crux**.

> **Ámbito de ejecución:** Todo comando se ejecuta desde `Web Crux/`, nunca desde el portafolio de la raíz. En caso de discrepancia técnica, mandan `AGENTS.md` (raíz de `Web Crux/`) y `docs/proyecto-biblico/README.md`.

---

## 1. Regla Obligatoria de Skills y Lecturas Previas

Antes de investigar fuentes, redactar un borrador, modificar estilos o auditar cualquier estudio, el agente **DEBE leer y aplicar** la skill correspondiente al formato de salida:

| Tipo de Obra / Tarea | Skill / Documentación Obligatoria | Ruta |
|---|---|---|
| **Fichas de estudio individuales** (`/estudio/:slug/` y `/en/apologetics/.../guide/`) | **`crux-ficha-design`** | `C:\Users\PC\.agents\skills\crux-ficha-design\SKILL.md` |
| **Tratados multicapítulo y Monografías de Concilios** (`/tratados/:id/`, `/concilios/:id/`, `/tratado/`, `/treatise/`) | **`crux-tratado-design`** | `C:\Users\PC\.agents\skills\crux-tratado-design\SKILL.md` |
| **Fascículos apologéticos «100 preguntas con la Biblia»** | **`crux-fasciculo-contenido`** y **`crux-fasciculo-diseno`** + manual de apologética | `docs/apologetica/README.md`, `METODOLOGIA.md`, `PASO-A-PASO.md`, `DISENO.md`, `SKILLS.md` |
| **Cualquier cambio en griego, hebreo, traducciones o libros bíblicos** | Manual del proyecto bíblico | `docs/proyecto-biblico/README.md` |

> **Regla de no-improvisación:** Está prohibido inventar un diseño paralelo para una ficha o un tratado, o publicar un estudio extenso sin haber aplicado el contrato visual y de auditoría de `crux-ficha-design` o `crux-tratado-design`.

---

## 2. Cómo se Construye Cada Formato en Web Crux

Crux separa intencionalmente la **profundidad académica** de la **accesibilidad pedagógica** y la **apologética práctica**, manteniendo un enlace bidireccional entre capas.

### 2.1 Estudios Apologéticos y Fascículos (Modelo de 3 Capas)
Cuando se aborda un movimiento o sistema doctrinal (Shincheonji, Judaizantes/Raíces Hebreas, Adventismo, Dispensacionalismo), se trabaja en tres niveles coordinados:

1. **Capa 1 · Fascículo de Preguntas con la Biblia (`ApologeticaFasciculo`):**
   - **60 a 100 preguntas** divididas en bloques temáticos indexables (con esquema `FAQPage`).
   - Cada pregunta confronta la doctrina evaluada con el versículo completo en **griego (*Codex Sinaiticus*, s. IV)** o hebreo y **español NTV / inglés WEB** lado a lado, con palabras clave resaltadas y extraídas exactamente del JSON generado (`no escribir versículos de memoria`).
   - La sección documental («¿Qué cree X?») reúne **citas literales verificables con número de página** de las fuentes primarias del movimiento (por ejemplo, las 63 citas de *The Creation of Heaven and Earth* de Lee Man-hee), contrastadas con la Escritura y los credos históricos, incluyendo siempre una sección de equidad («Para ser justos»).
2. **Capa 2 · Tratado Apologético Integral (`crux-tratado-design`):**
   - Monografía multicapítulo en lector tipo folio (`TratadoMonografia.css`), con selector de papel (**Noche / Crema / Sepia**), barra de progreso, ajuste tipográfico (`A−` / `A+`), índice sticky y ayudas interactivas con **Motion** (`ShincheonjiMotionAids` / `TratadoMotionAids`).
   - Integra historia documentada del movimiento, exégesis en lenguas originales (hebreo WLC y griego koiné), enlace orgánico con la **Teología Sistemática de Crux** (preterismo parcial y teología pactual), obra de **François Turrettini** (*Institutio* / *Disputatio Septima*) y testimonios patrísticos en `ConcilioWitnessChamber`.
   - En el último capítulo, cuando aplica a evangelismo y prevención (ej. Shincheonji ES y EN), incluye una **estación de trípticos imprimibles** a doble cara en hoja Carta/A4 horizontal con **códigos QR en SVG** (`qrSvg.js`) y exportación en `.md`.
3. **Capa 3 · Ficha Didáctica Accesible (`crux-ficha-design`):**
   - Ficha complementaria en `/estudio/:slug/` (y `/en/apologetics/.../guide/` si es bilingüe) redactada en **lenguaje claro, llano y pastoral**, pensada para lectores que no dominan términos académicos ni idiomas bíblicos.
   - Si se menciona un término griego o hebreo indispensable, se explica de forma didáctica con su sentido inmediato y pronunciación sencilla.

### 2.2 Monografías de Concilios Históricos (`crux-tratado-design`)
Ej. *Concilio de Jerusalén* (`public/textos/concilios/jerusalen/`):
- **Fuentes primarias obligatorias:** Cotejo directo con fuentes judías del Segundo Templo y del siglo I (Flavio Josefo, Filón de Alejandría, Jubileos, literatura de los *gerim* en Levítico 17–18), análisis sintáctico del texto griego de Hechos 15 y Gálatas 2, y recepción patrística temprana (*Didajé*, Ignacio, Ireneo, Tertuliano, Juan Crisóstomo).
- **Componentes visuales y de verificación:** Mapas históricos en perspectiva 2.5D con coherencia geográfica (`ConcilioMotionAids`), citas bíblicas interactivas clicables (`tr-bref` → `ScriptureDrawer`), tarjetas visuales de testigos (`WitnessQuoteCard`) y cámara cronológica `ConcilioWitnessChamber`.

### 2.3 Tratados Teológicos + Fichas de Estudio (`crux-tratado-design` + `crux-ficha-design`)
Ej. *La Ley de Cristo* (`public/textos/tratados/ley-de-cristo/` + `04-doctrinas--la-ley-de-cristo`):
- **Tratado extenso (`crux-tratado-design`):** Desarrollo exhaustivo de la discontinuidad pactual (Hebreos 7:12; Gálatas 6:2; 1 Corintios 9:20–21), diálogo con Turrettini y la patrística, diagramas Motion y citas cruzadas con la Biblioteca y Teología Sistemática.
- **Ficha de estudio (`crux-ficha-design`):** Tarjeta de portada dorada con número romano/cardinal, ilustración `16:9` en `.webp`, índice numérico sticky izquierdo con *scroll-spy*, tarjetas `<h2>` numeradas y `ScriptureDrawer` paralelo (NTV/WEB frente a Codex/WLC).

---

## 3. Directrices de Auditoría de Estudios (Checklist Maestro en 4 Niveles)

Toda auditoría de una ficha, tratado, concilio o fascículo debe ejecutarse de arriba hacia abajo siguiendo estos **cuatro niveles de severidad**. Ningún estudio queda aprobado si falla en los niveles 1, 2 o 4.

### Nivel 1 · Auditoría Teológica y Doctrinal (**Crítico**)
1. **Coherencia con el sistema teológico de Crux:** Verificar que no existan párrafos que contradigan el marco pactual/reformado ni la postura **preterista parcial** desarrollada en la Teología Sistemática y en Turrettini (como ocurrió históricamente al auditar fichas antiguas de escatología o judaizantes).
2. **Coherencia interna absoluta:** Un mismo artículo no puede afirmar en la sección 2 que algo fue abolido (ej. leyes dietéticas en Marcos 7:19) y defender lo opuesto en la sección 6. Revisar tensiones sobre el 4.º mandamiento, los sacrificios en Ezequiel 40–48 y la discontinuidad de la Ley Mosaica (Hebreos 7:12).
3. **Objeciones formuladas con honestidad y precisión:** Nunca redactar «argumentos del oponente» invertidos o caricaturizados (hombres de paja). Presentar la objeción real más fuerte de la postura contraria antes de refutarla.
4. **Límites de ortodoxia claros:** Al usar el preterismo parcial frente al dispensacionalismo, marcar explícitamente la frontera frente al **hiperpreterismo** (sosteniendo la parusía corporal futura, la resurrección física de 1 Corintios 15 y el juicio final).

### Nivel 2 · Auditoría Bíblica, Lingüística e Histórica (**Crítico**)
1. **Griego koiné y hebreo masorético verificados contra el texto real:**
   - Prohibido inventar formas griegas, anglicismos helenizados (ej. el error auditado *περφέκτω* en lugar de *παρακείμενος*) o conteos falsos de palabras (ej. verificar si `ἐφάπαξ` aparece 3 veces y no 6 en Hebreos; diferenciar `τῇ κυριακῇ ἡμέρᾳ` de Ap 1:10 frente a `ἡμέρα τοῦ κυρίου`).
   - Revisar verbos clave y concordancias directamente contra `public/textos/exegesis/codex/` y `public/textos/hebreo/`.
2. **Referencias bíblicas exactas y compatibles con el parser:**
   - Comprobar abreviaturas: nunca confundir `Hch` (Hechos) con `He` (Hebreos), ni `Heb.` (texto hebreo) con la epístola a los Hebreos.
   - Asegurar que todas las citas dentro del cuerpo activen correctamente `.study-bref` o `.tr-bref` y abran el capítulo exacto en `ScriptureDrawer` (respetando avisos de numeración distinta en Salmos LXX/151, Jeremías, Ester y libros solo-Codex).
3. **Aparato crítico estándar en fuentes patrísticas, históricas y primarias:**
   - **Prohibido** dejar referencias internas de archivo o disco local como `(Línea 3383)` o rutas `D:\Biblia\...`.
   - Citar siempre por obra, libro, capítulo y sección estándar (ej. Ireneo, *Adv. Haer.* III.12.14; Eusebio, *HE* III.32; Tertuliano, *De Praescriptione* 20–36) o por número de página verificable en fuentes modernas.
   - Diferenciar tipográficamente las **citas textuales** (entrecomilladas, exactas al original) de los **resúmenes o paráfrasis**.
4. **Cero invención académica:** Nunca inventar fechas, consensos patrísticos ni atribuciones bibliográficas. Si la fuente primaria usa marca de agua personal o requiere comprobación, correr `npm run check:lee`.

### Nivel 3 · Auditoría Editorial, Estructural y Bilingüe (**Alto / Medio**)
1. **Promesa del título vs. contenido real:** Si el título SEO o H1 promete analizar Gálatas 1–5 o Hechos 15, el texto debe desarrollar exegéticamente esos pasajes y no limitarse a redirigir fuera.
2. **Cero redundancias por pegado de fuentes:** Detectar y fusionar tablas, listas o debates duplicados en múltiples secciones del mismo artículo.
3. **Calidad de prosa y ortografía:** Cero *spanglish* ni calcos automáticos de traducción; unificar nomenclatura histórica (`a. C.` / `d. C.`).
4. **Pureza lingüística en rutas en inglés (`/en/`):**
   - Todo elemento de interfaz (navegación, breadcrumbs, TOC, botones de compartir, lector Noche/Crema/Sepia, pestañas de `ScriptureDrawer`, `ConcilioWitnessChamber`, ayudas Motion, trípticos y pie de página) debe estar en inglés natural.
   - Las citas bíblicas en `/en/` deben cargar exclusivamente la **WEB** (`lang="en"`), nunca la NTV.
   - Todo enlace a recursos que solo existen en español (`/teologia/`, `/biblioteca/turrettini/`, `/biblia/`) debe advertirlo explícitamente con `(in Spanish)`.

### Nivel 4 · Auditoría Técnica, Diseño, A11y y SEO (**Gate de Publicación**)
1. **Fidelidad de diseño al contrato de la skill:**
   - En fichas (`crux-ficha-design`): cabecera dorada, arte `16:9` en `.webp` con `alt` ≤ 125 caracteres, TOC sticky con scroll-spy, tarjetas `<h2>` numeradas, nota editorial al cierre.
   - En tratados/concilios (`crux-tratado-design`): barra de lectura fija, selector de papel opaco sin transparencias en `ScriptureDrawer`, tablas convertidas a tarjetas en móvil (`data-responsive-cards="true"` y `.tr-table-wrap` / `.study-table-wrap`), cero desbordamiento horizontal (`scrollWidth <= innerWidth`) a `390px` y `1280px`.
2. **Regla SEO de los 5 registros (`AGENTS.md`):**
   - `scripts/routes-lib.mjs` ↔ `useSeo()` literalmente idénticos en `title` y `description`.
   - `description` redactada a mano entre **150 y 160 caracteres** (sin `…`), con dato concreto.
   - `og:type="article"` en todo estudio/capítulo/guía; un único `<JsonLd />` por página desde `src/lib/schema.js` con `inLanguage` correcto; única etiqueta `twitter:card`.
   - Imagen OG generada con `npm run og` antes del build y registrada en `sitemap.xml` (sin URLs de `github.io`).
   - En rutas bilingües: `<html lang="en">` / `<html lang="es">` consistente en prerender y cliente + etiquetas `<link rel="alternate" hreflang="es|en|x-default" />` recíprocas.

---

## 4. Flujo Operativo Estándar (De la Investigación a Producción)

```mermaid
flowchart LR
  P1["1. Lectura previa (AGENTS.md + proyecto-biblico + Skill)"] --> P2["2. Investigacion y cotejo primario (NTV/WEB, Codex, WLC, Patristica, Turrettini)"]
  P2 --> P3["3. Redaccion e Implementacion (crux-ficha-design / crux-tratado-design + 5 registros SEO)"]
  P3 --> P4["4. Auditoria de 4 Niveles + Build + QA Real en Navegador"]
  P4 --> P5["5. Push a main + Espera despliegue + Verificacion qa:prod"]
```

### Comandos Obligatorios de Verificación antes de Dar por Terminado
Todos ejecutados desde `Web Crux/`:

| Qué se modificó | Comandos requeridos |
|---|---|
| Contenido JSON / Markdown general | `npm run og` → `npm run build` |
| Citas de Shincheonji (Lee Man-hee) | `npm run check:lee` + `npm run qa:shincheonji` |
| UI, rutas, tratados, concilios o fichas | `npm run qa:vistas` + `npm run qa:enlaces` + `npm run qa:a11y` + `npm run qa:imagenes` |
| Fascículos apologéticos / tratados EN-ES | `node scripts/qa-apologetica.mjs` (con dev server activo) |
| Exégesis, léxico o hebreo | `npm run qa:exegesis` / `npm run qa:lexico` / `npm run qa:hebreo` |
| Tras publicar en producción | `npm run qa:prod` sobre `https://cruxestudios.com/` |

> **Criterio final:** Ningún estudio o auditoría se declara listo por inspección visual estática. Se exige inspección de capturas reales en escritorio (`1280–1440px`) y móvil (`390px`), `0` violaciones `critical`/`serious` en `qa:a11y` y salida limpia del `npm run build` y los scripts QA pertinentes.
