# Metodología de un fascículo

Cómo debe **analizar los textos, redactar y decidir** el agente. El paso a paso operativo está en [`PASO-A-PASO.md`](PASO-A-PASO.md).

## 1. Principio rector

> «Una sola fuente: la Biblia» (Hechos 17:11, los bereanos).

El fascículo no discute con opiniones: pone **la pregunta, el versículo completo y la fuente del movimiento** uno al lado del otro, y deja que el lector compruebe. El autor de Crux no es el árbitro; es quien ordena las evidencias y las hace verificables.

## 2. Jerarquía de fuentes

| Nivel | Fuente | Uso | Condición |
|---|---|---|---|
| 1 | Biblia: Codex Sinaiticus (griego) + NTV (ES) / WEB (EN) | Base de **toda** pregunta y de la columna «Lo que dice la Biblia» | Se copia de `public/textos/exegesis/{codex,ntv}/`. |
| 2 | **Fuente primaria del movimiento** (libro oficial, creencias fundamentales, obra de su principal autor) | Pestaña doctrinal, citas literales | Edición, año y **página impresa** verificables. |
| 3 | Credos y confesiones históricas (Apóstoles, Niceno-Constantinopolitano, Calcedonia, Augsburgo, Heidelberg, Westminster…) | Sección «Lo que confiesa la iglesia» | Cita por artículo/sección pública. |
| 4 | Patrística (Didajé, Padres), con la obra y fecha | Contexto histórico cuando el debate lo pide (p. ej. Día del Señor) | Desde la Biblia Patrística de Crux o edición citada; fecha como rango. |
| 5 | Estudios propios de Crux (`content/estudios/*.md`, wiki `06-apologetica`) | Enlaces «lee más» y material de apoyo | No sustituyen a los niveles 1–2. |

Reglas de uso:

- Los niveles 3–5 **iluminan**, nunca **deciden**: solo la Escritura vincula la conciencia.
- Una cita que no se puede localizar (obra + página) **no entra**.
- La NTV tiene derechos (Tyndale House Foundation): nunca se etiqueta otra traducción como NTV. El Codex se usa con atribución al Codex Sinaiticus Project. Las traducciones de Crux de fuentes en inglés se rotulan «traducción de Crux».
- **Derechos de la fuente primaria:** se citan **fragmentos breves con su página** para comentarlos; no se publica el libro completo. Si hay datos de marca de agua o datos personales en la copia de trabajo, se omiten (el validador los rechaza).

## 3. Análisis de la fuente primaria (pestaña doctrinal)

Antes de escribir:

1. **Inventario.** Lista las obras que representan al movimiento y elige la principal. Registra: autor, título, edición, año, editorial, idioma.
2. **Lectura completa por temas.** No se saca la cita de un buscador de palabras: se lee el contexto de cada página citada. Una frase arrancada de su contexto es una falta de rigor.
3. **Extracción de afirmaciones.** Por cada doctrina distintiva anota: *afirmación literal → página → tema → pasaje bíblico que la contrasta*.
4. **Agrupa en partes** (7–9 suele funcionar): cada parte es un tema doctrinal (Dios, Cristo, salvación, Escritura, escatología, autoridad…).
5. **Equidad primero.** Escribe qué afirma el movimiento **de acuerdo con la fe cristiana histórica** antes de examinar lo distintivo (`equidad`, «Para ser justos»). Evita generalizaciones contra pueblos o personas.
6. **Cita literal con reglas:**
   - Texto exacto; los recortes se marcan con `…` y la cita no se reordena.
   - Si el original es otro idioma: `en` (literal) + `es` (traducción de Crux) con **el mismo número de tramos `…`** (el validador lo comprueba).
   - Si el libro ya está en español: solo `es`, a ancho completo.
   - Siempre `paginas` (`[n]` o `[a, b]`); `autorCitado` si el autor cita a otro; `nota` para aclaraciones editoriales breves.
7. **Contraste.** Cada parte lleva: `significa` (qué implica y con qué herejía histórica se parece, con prudencia), `confiesa` (credos) y `biblia` (una cita central + puntos con `refs`). Cada `biblia.cita.texto` y cada frase de `cita` debe estar **literal** en la NTV.
8. **Preguntas finales** (`preguntas[]`, opcional): cada una con `pagina`, `ref` y `texto`, para leer el libro y la Biblia juntos.

## 4. Diseño de las preguntas

### 4.1 Estructura

- **Total:** 60–100 preguntas. **Bloques:** 7–10 (6–10 preguntas por bloque; no hace falta que sean iguales).
- **Bloque = un tema.** El título del bloque nombra el tema y, si ayuda, el pasaje eje («El santuario celestial, Daniel 8–9 y 1844»). Debe ser buscable y legible por una persona ajena al movimiento.
- **Orden:** del terreno común al distintivo. El bloque I debe tener una pregunta con **pasaje del Nuevo Testamento conservado en el Codex** (se usa como «muestra viva» del hero; ver `DISENO.md`).
- **Numeración continua** `1…N` sin saltos (el build falla si no).

### 4.2 Anatomía de una pregunta

```text
texto  → pregunta abierta que NOMBRA el pasaje («Según Colosenses 2:16-17, …»)
clave  → respuesta breve: cita literal de la NTV entre «» + 1–2 frases de explicación
```

Criterios de una buena pregunta:

1. **Se responde leyendo el versículo.** Si hace falta un libro del movimiento o un argumento largo, no es una pregunta de este formato.
2. **Un tema por vez.** Una sola idea, un pasaje principal (hasta 2–3 referencias si la comparación lo exige).
3. **Neutral en la forma, no en el fondo.** Presenta la alternativa honestamente («¿X, o Y?»), sin caricaturizar la postura contraria. Prohibido el tono burlón.
4. **El pasaje va completo.** El sistema trae los versículos enteros; no se hace pasar un fragmento por el pasaje.
5. **La `clave` cita la NTV literal** y no contradice el griego de la pestaña izquierda; si se menciona una palabra griega, con sigma lunada (`ϲ`) como en el Codex.
6. **No afirmar más de lo que el texto dice.** Donde el texto admite lecturas honestas distintas, la `clave` lo señala.
7. **Referencias cruzadas** (`claveRefs`): pasajes adicionales que apoyan la clave, enlazados a Exégesis.

### 4.3 Trampas de texto y numeración

- **Antiguo Testamento sin Codex** (Éxodo, Levítico, Daniel, Ezequiel, Oseas, Amós, Miqueas, Samuel, Reyes…): se muestra solo NTV con aviso honesto: «El Codex no conserva este pasaje». Es el comportamiento esperado, no un fallo.
- **Desfase LXX:** Salmos (≥10), Jeremías (≥25), Joel (≥2), Malaquías (≥3) y Ester difieren de la NTV. El build **falla** si hay un desfase sin mapear; se verifica el capítulo real en `public/textos/exegesis/codex/<libro>.json` y se añade a `resolveLxxEquiv()` en `scripts/build-apologetica.mjs`. Nunca se fuerza la numeración de la NTV.
- **Versos partidos entre versiones** (p. ej. 2 Co 13:14 = 13:13 en griego): el sistema añade la nota; no se «arregla» a mano.
- **2 Esdras** en Crux es Esdras–Nehemías griego del Codex (caps. 9–23), no el apocalipsis; no tiene NTV.

### 4.4 Palabras clave resaltadas (`-claves.json`)

Una entrada por pregunta y por referencia con `ref`, `es` (frases literales de la NTV) y, si hay griego, `grc` (palabras **seguidas** del Codex, sigma lunada `ϲ`, sin `‹›`). Se copian de las subcadenas del JSON hidratado, no de memoria. `checkClaves` (build) exige 100 % de aciertos.

## 5. Redacción: estilo y tono

- **Español claro** para un hispanohablante sin formación técnica; el griego aparece, pero se explica una vez («Cómo leer el griego»).
- **Respetuoso y firme.** Se examina una enseñanza, no se ataca a la persona. Sin apodos ni burla.
- **Frases cortas.** Una idea por frase; verbos activos; sin jerga («hermenéutica», «escatología») sin definir en la primera mención.
- **Los textos bíblicos entre «»** en español y “” en inglés; las citas de la fuente primaria igual, con página.
- **Primera frase con la palabra clave** del movimiento (SEO): «Shincheonji invita a un examen…», «El adventismo afirma…».
- **Honestidad textual:** si no hay fuente, se dice «no tenemos la fuente». Nada de «los estudiosos coinciden» sin nombre y obra.
- **Fechas** como rangos con grado de certeza («c. 70–100 d. C.»); nunca precisión inventada.
- **Versión inglesa:** no es traducción literal del SEO; es un texto propio en inglés con segmentos de URL en inglés (`/en/apologetics/<slug>/questions/<id>/`), `<html lang="en">`, WEB y `hreflang` recíproco.

## 6. SEO editorial (lo decide el agente, lo valida el build)

- `title` del hub: `Movimiento: N preguntas respondidas solo con la Biblia` (≤ 60 caracteres).
- `description` de 150–160 caracteres con un dato concreto (número de preguntas, bloques, citas), **sin «…»** ni cortes a mitad de palabra y **distinta de cualquier otra**.
- H1 del hub: `N preguntas al <Movimiento>, solo con la Biblia`.
- Bloques y doctrina: los genera `fasciculoBloqueSeo()` / `fasciculoDoctrinaSeo()` desde el registro; lo único a decidir a mano es `doctrinaSeo` (title + description) y el `seo()` del hub.

## 7. Qué nunca se hace

- Inventar o «mejorar» citas, páginas, números o fechas.
- Editar a mano un JSON generado o un texto fuente del Codex/NTV.
- Etiquetar una traducción nueva como NTV.
- Publicar el libro completo de un autor o datos de marca de agua.
- Añadir banner/ruta legal o analítica (el sitio no las necesita).
- Relajar un validador, `CRUX_TAP_BLOCK` o un umbral de QA para «llegar a verde».
- Cambiar una decisión del proyecto bíblico sin anotarla en `docs/proyecto-biblico/ESTADO.md` y `DECISIONES.md`.

## 8. Definición de «terminado» (criterios de calidad)

- [ ] Toda pregunta numerada, con referencia bíblica y `clave`; build sin `FALTAN` ni `PROBLEMAS`.
- [ ] Claves 100 % verificadas contra NTV y Codex.
- [ ] Cada cita doctrinal con página, tramos `…` coherentes, y texto NTV literal en `biblia`.
- [ ] Sección de equidad escrita.
- [ ] Textos de SEO únicos, 150–160 caracteres, sin «…».
- [ ] QA ejecutado y reportado (ver `PASO-A-PASO.md` §Verificación).
