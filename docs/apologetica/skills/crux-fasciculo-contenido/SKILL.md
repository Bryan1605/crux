---
name: crux-fasciculo-contenido
description: Analiza fuentes primarias y redacta el contenido de un fascículo de apologética de Web Crux («Preguntas con la Biblia») — preguntas por bloques con Codex Sinaiticus + NTV/WEB, palabras clave y ruta doctrinal con citas literales verificadas. Úsala al crear, ampliar o corregir cualquier fascículo (Shincheonji, Adventismo, Dispensacionalismo, Catolicismo, Islam, Mormonismo, Testigos de Jehová, Gnósticos, Judaizantes…).
---

# Crux · contenido de un fascículo

Documentación completa en `docs/apologetica/` (`METODOLOGIA.md`, `PASO-A-PASO.md`). Esta skill es el resumen operativo. Todo se ejecuta desde `Web Crux/`.

## Antes de empezar

1. Lee `AGENTS.md` y `docs/proyecto-biblico/README.md`.
2. Pregunta al usuario (grill-me): slug, fuente primaria disponible, versión EN, nº de preguntas/bloques.
3. Sin fuente primaria verificable (obra + edición + página) → fascículo de **una sola pestaña** (sin doctrina).

## Reglas duras

- No inventar citas, páginas, fechas, consensos ni fuentes.
- El texto bíblico lo pone el sistema (`public/textos/exegesis/{ntv,codex}`); las palabras clave se **copian** del JSON hidratado.
- No editar a mano `content/apologetica/*-preguntas.json`, `content/estudios.json`, `content/busquedas.json` ni `public/textos/exegesis/**`.
- Nunca etiquetar otra traducción como NTV. Fuentes en otro idioma: `en` literal + `es` «traducción de Crux» con el **mismo número de `…`**.
- Citas breves con página; no publicar libros completos ni datos de marca de agua.
- Tono respetuoso, sin burla ni apodos; incluir `equidad` («Para ser justos»).

## Método (resumen)

**Analizar:** inventario de la obra → lectura completa por temas → extraer *afirmación literal → página → tema → pasaje que la contrasta* → agrupar en 7–9 partes → escribir primero lo que el movimiento comparte con la fe histórica.

**Preguntas:** 60–100 en 7–10 bloques; numeración 1…N continua; el `texto` nombra el pasaje (`Libro cap:v-v`); `clave` = cita NTV literal entre «» + 1–2 frases; una idea por pregunta; que se responda *leyendo el versículo*; presentar la alternativa con honestidad; el bloque I incluye una pregunta con NT conservado en el Codex.

**Trampas:** AT sin Codex (solo NTV + aviso); desfases LXX (Salmos ≥10, Jeremías ≥25, Joel ≥2, Malaquías ≥3, Ester) → añadir a `resolveLxxEquiv()` tras verificar en `codex/<libro>.json`.

**Doctrina:** por parte → `citas` (`paginas`, `es`, y `en` si bilingüe), `significa`, `confiesa` (ortodoxia/reforma), `biblia` (cita central + puntos con frases literales de la NTV), opcional `patristica` y `preguntas` finales.

## Comandos de verificación

```bash
node scripts/build-apologetica.mjs --slug <slug>          # sin FALTAN/PROBLEMAS · Claves OK · Doctrina OK
node scripts/build-apologetica.mjs --slug <slug> --write  # genera <slug>-preguntas.json
npm run build && npm run check:search
```

Si una cita hace referencia a un libro con comprobación propia (p. ej. Lee Man-hee): `npm run check:lee`.

## Entrega

Reporta cada comando con su salida real. No afirmes «verde» sin haberlo ejecutado. Un commit por tarea (`content(apologetica): …`). No hagas `git push` salvo petición expresa.
