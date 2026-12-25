# Fascículos de Apologética — «Preguntas con la Biblia»

Documentación de trabajo para **crear, ampliar o corregir un fascículo** de apologética en Web Crux. Está escrita para un **agente de programación** (y para quien lo supervise): qué leer, en qué orden, qué decidir y cómo comprobar que todo quedó bien.

> Se ejecuta todo desde `Web Crux/`. No se toca el portafolio de la raíz. Las reglas de `AGENTS.md` mandan sobre este documento si hay conflicto.

## Qué es un fascículo

Un estudio comparado de un movimiento o doctrina (Shincheonji, Adventismo, Dispensacionalismo…) hecho **solo con la Biblia**:

1. **Preguntas** agrupadas en bloques. Cada pregunta trae el versículo completo en el **griego del Codex Sinaiticus** y en la **NTV** (o **WEB** en inglés), y la respuesta («Lo que dice el texto») se abre aparte para pensar antes.
2. **Ruta doctrinal** («¿Qué cree X?»): citas literales de la fuente primaria del movimiento, con su página, contrastadas con la Biblia y los credos históricos.
3. Una **página-hub** con el diseño *Folio Documental + Progreso*, una ruta por bloque y una ruta de doctrina, todas prerenderizadas, con SEO, `FAQPage`, `hreflang` (si hay versión inglesa) y tarjeta OG propia.

Estado actual (2026-12): `shincheonji` (ES + EN), `adventismo`, `dispensacionalismo` publicados; `judaizantes` con datos en preparación; Catolicismo, Gnósticos, Islam, Mormonismo, Testigos de Jehová y Judaizantes anunciados «Próximamente».

## Mapa de esta carpeta

| Archivo | Para qué sirve | Cuándo leerlo |
|---|---|---|
| [`METODOLOGIA.md`](METODOLOGIA.md) | **Cómo pensar**: jerarquía de fuentes, análisis de textos, diseño de preguntas, redacción, tono, límites. | Antes de escribir una sola pregunta. |
| [`PASO-A-PASO.md`](PASO-A-PASO.md) | **Qué hacer, en orden**: runbook con comandos, archivos y criterios de «terminado». | Durante la ejecución. |
| [`DISENO.md`](DISENO.md) | **Cómo se ve y se estructura**: rutas, anatomía de cada página, componentes, CSS, SEO, accesibilidad. | Al tocar UI, rutas o registro. |
| [`SKILLS.md`](SKILLS.md) | **Qué skills usar** y en qué fase, más las dos skills propias de esta carpeta. | Al arrancar la sesión. |
| [`skills/crux-fasciculo-contenido/SKILL.md`](skills/crux-fasciculo-contenido/SKILL.md) | Skill instalable: análisis de fuentes + redacción. | Copiar a `~/.agents/skills/`. |
| [`skills/crux-fasciculo-diseno/SKILL.md`](skills/crux-fasciculo-diseno/SKILL.md) | Skill instalable: diseño y estructura del fascículo. | Copiar a `~/.agents/skills/`. |
| [`plantilla-fasciculo.mjs`](plantilla-fasciculo.mjs) | Esqueleto de `scripts/apologetica-data/<slug>.mjs`. | Al empezar un fascículo nuevo. |
| [`FASCICULOS.md`](FASCICULOS.md) | Estado de los 9 fascículos y guía operativa breve (histórica). | Consulta rápida de estado. |

## Orden de lectura para un agente nuevo

1. `AGENTS.md` (raíz de `Web Crux/`) — reglas del proyecto, SEO, hosts, comandos.
2. `docs/proyecto-biblico/README.md` — fuentes, licencias, etiquetas `[NTV]` / `[Estudio]`.
3. [`../METODOLOGIA-ESTUDIOS-TRATADOS-Y-AUDITORIA.md`](../METODOLOGIA-ESTUDIOS-TRATADOS-Y-AUDITORIA.md) — metodología unificada de investigación, uso obligatorio de `crux-ficha-design` / `crux-tratado-design` y checklist de auditoría en 4 niveles.
4. Este `README.md` → `METODOLOGIA.md` → `PASO-A-PASO.md` → `DISENO.md`.
5. Un fascículo ya publicado como modelo: `scripts/apologetica-data/dispensacionalismo.mjs` (preguntas) y `content/apologetica/adventismo-doctrina.json` (doctrina con patrística).

## Las cinco reglas que no se negocian

1. **No inventar.** Ni citas, ni páginas, ni fechas, ni consensos, ni fuentes. Sin fuente primaria verificable no hay pestaña doctrinal.
2. **El texto bíblico se copia, no se escribe.** NTV y Codex salen de `public/textos/exegesis/`; las palabras clave se copian del JSON generado, nunca de memoria.
3. **No se editan a mano los archivos generados:** `content/apologetica/*-preguntas.json`, `content/estudios.json`, `content/busquedas.json`, `public/textos/exegesis/**`. Se corrige la fuente y se regenera.
4. **Respeto con las personas, rigor con el texto.** Sin burlas ni apodos; siempre una sección de equidad («Para ser justos»).
5. **Nada se da por bueno sin verificación ejecutada.** Se reportan los comandos y su salida real; no se afirma «verde» sin haberlo corrido.
