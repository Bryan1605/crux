# Guía Accionable de SEO y Posicionamiento — Crux Estudios (`cruxestudios.com`)

> Esta guía complementa los cambios técnicos ya integrados en el código (prerender HTML semántico completo, alineación de `<title>`/`<h1>`, datos estructurados `FAQPage`/`Article`/`BreadcrumbList` y arquitectura de enlaces internos) con las acciones externas necesarias para que **`cruxestudios.com`** desplace al post de Reddit en búsquedas como *«100 preguntas a shincheonji»*.

---

## 1. Por qué Reddit salía primero antes (diagnóstico técnico + Off-Page)

1. **Autoridad de dominio y frescura:** `reddit.com` tiene una autoridad de dominio masiva y Google prioriza hilos activos de debate cuando un sitio nuevo todavía no tiene enlaces entrantes ni historial de rastreo.
2. **Canibalización por contenido duplicado:** al publicar el texto completo o muy parecido en `r/Shincheonji` con el mismo enfoque (*«100 preguntas para Shincheonji, respondidas únicamente...»*), Reddit absorbe el clic del usuario y sirve de fuente para la **Visión general de IA** de Google.
3. **HTML estático vacío (ya corregido en v16):** antes, los 10 bloques (`/apologetica/shincheonji/preguntas/i/`…`x/`) y las ~190 fichas `/estudio/:slug/` llegaban con `<div id="root"></div>` vacío y solo se rellenaban vía JavaScript. Ahora **el 100 % de las rutas indexables se publican con HTML semántico completo**, incluyendo las 100 preguntas y respuestas en el hub y en cada bloque.

---

## 2. Paso inmediato tras el próximo deploy: Google Search Console y Bing Webmaster Tools

Ejecuta esto apenas subas los cambios a Cloudflare Pages (`cruxestudios.com`):

### A. Verificación por dominio en Google Search Console (GSC)
1. Entra en [Google Search Console](https://search.google.com/search-console) y añade la propiedad **Dominio**: `cruxestudios.com`.
2. Copia el registro `TXT` que te entrega Google y añádelo en tu panel DNS de **Cloudflare** (`cruxestudios.com` → DNS → Add record → `TXT`, nombre `@`).
3. Una vez verificado, ve a **Sitemaps** e introduce exactamente:
   - `https://cruxestudios.com/sitemap.xml`
4. En **Inspección de URLs**, solicita **Indexación manual** (`Solicitar indexación`) para estas URL prioritarias:
   - `https://cruxestudios.com/`
   - `https://cruxestudios.com/apologetica/shincheonji/`
   - `https://cruxestudios.com/apologetica/shincheonji/doctrina/`
   - `https://cruxestudios.com/apologetica/shincheonji/preguntas/i/` hasta `/x/` (las 10 páginas de bloque; GSC permite pedir varias por día)
   - `https://cruxestudios.com/en/apologetics/shincheonji/`
   - `https://cruxestudios.com/tratados/ley-de-cristo/`
   - `https://cruxestudios.com/concilios/jerusalen/`

### B. Bing Webmaster Tools (alimenta Copilot y DuckDuckGo)
1. Entra en [Bing Webmaster Tools](https://www.bing.com/webmasters).
2. Puedes **importar directamente** tu propiedad verificada desde Google Search Console en un clic.
3. Confirma que `https://cruxestudios.com/sitemap.xml` figure cargado y activo.

---

## 3. Cómo corregir la canibalización con tu post de Reddit (`r/Shincheonji`)

**No borres el post** si ya tiene comentarios y tracción: conviértelo en un **embudo de autoridad y tráfico** hacia tu web.

### Edición recomendada al inicio de tu post de Reddit
Edita el post de Reddit y coloca en las **primeras líneas** un aviso claro con enlace directo a la versión canónica:

> **Actualización / Fuente interactiva completa:**
> Publiqué la versión completa, gratuita y sin publicidad en mi sitio web **Crux Estudios**, donde puedes leer cada versículo completo en **español (NTV)** junto al **griego original del *Codex Sinaiticus*** (con enlace al manuscrito real), revisar **63 citas textuales de Lee Man-hee** y abrir cada respuesta a tu ritmo:
> → **[100 preguntas a Shincheonji respondidas solo con la Biblia (Crux Estudios)](https://cruxestudios.com/apologetica/shincheonji/)**
>
> *(Si prefieres leerlo en inglés: [100 Questions for Shincheonji Answered Only with the Bible](https://cruxestudios.com/en/apologetics/shincheonji/).)*

### Regla de oro para próximos posts en Reddit, YouTube o foros
1. **Nunca pegues el estudio completo ni las 100 preguntas enteras** en Reddit/Facebook: comparte un **resumen de 5 a 10 preguntas clave** o un bloque temático, y enlaza a la página específica de `cruxestudios.com` para leer el resto.
2. **Usa títulos diferenciados:** en Reddit usa enfoque de experiencia o debate (ej. *«Debate sobre 5 preguntas clave del curso de Shincheonji — recurso completo en Crux»*), reservando la frase exacta **`100 preguntas a Shincheonji respondidas solo con la Biblia`** para tu página principal en `cruxestudios.com`.

---

## 4. Señales de autoridad (`E-E-A-T`) y enlaces externos

Google valida proyectos educativos y teológicos nuevos por su consistencia de autor, fuentes primarias y menciones externas reales:

1. **Completa `sameAs` en [`content/autor.json`](file:///c:/Users/PC/Downloads/Portafolio/Web%20Crux/content/autor.json) y [`content/site.json`](file:///c:/Users/PC/Downloads/Portafolio/Web%20Crux/content/site.json):** si tienes canal de YouTube, perfil en X/Twitter, GitHub público o subsección propia con tus estudios, añádelos en `sameAs` para consolidar la entidad `Bryan Colmenares` + `Crux`.
2. **Enlaza siempre la versión canónica (`https://cruxestudios.com/...`) con barra final:** nunca compartas `bryan1605.github.io/crux/` en redes ni en Reddit (ese espejo tiene `noindex` precisamente para no competir con el dominio principal).
3. **Respaldo multimedia:** si subes vídeos cortos o análisis en YouTube/Instagram sobre bloques de Shincheonji, la Ley de Cristo o el Concilio de Jerusalén, incluye en la primera línea de la descripción el enlace directo a su ruta en `cruxestudios.com` (ej. `https://cruxestudios.com/apologetica/shincheonji/preguntas/vi/` para Apocalipsis).
4. **Control mensual en Search Console:** revisa en *Rendimiento → Consultas* qué búsquedas imprimen tus URLs con mejor CTR y detecta qué páginas siguen en *«Descubierta: actualmente sin indexar»* para enlazarlas desde fichas o artículos relacionados.
