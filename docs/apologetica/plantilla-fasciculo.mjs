// Plantilla de `scripts/apologetica-data/<slug>.mjs`.
// Copia este archivo, renómbralo con el slug del fascículo y rellénalo.
// Después: node scripts/build-apologetica.mjs --slug <slug> --write
//
// Reglas de escritura (ver docs/apologetica/METODOLOGIA.md §4):
//  - `n` consecutivo de 1 a N en TODO el fascículo (no se reinicia por bloque).
//  - `texto` nombra el pasaje con el formato «Libro cap:v» o «Libro cap:v-v»; de ahí se extraen las referencias.
//  - `clave` cita la NTV literal entre «» y explica en 1–2 frases. Pasajes extra se detectan también aquí.
//  - Una pregunta = un tema = se responde leyendo el versículo. Tono respetuoso, sin burla.
//  - El bloque I debe tener una pregunta con pasaje del NT conservado en el Codex (muestra viva del hero).
export default {
  actualizado: 'AAAA-MM-DD',
  reglas: [
    'Una sola fuente: la Biblia (Codex Sinaiticus donde se conserva y Nueva Traducción Viviente).',
    'Un tema por vez: cada pregunta se responde con el pasaje completo que tiene delante.',
    'Respeto por las personas y rigor con el texto: examinamos cada enseñanza como los creyentes de Berea (Hechos 17:11).'
  ],
  bloques: [
    {
      id: 'I',
      titulo: 'Título del tema (buscable y legible)',
      preguntas: [
        {
          n: 1,
          texto: 'Según Mateo 28:19, ¿…?',
          clave: '«Texto literal de la NTV». Explicación breve que no afirma más de lo que dice el texto.'
          // refs: ['Mateo 28:19'],        // solo para afinar la extracción automática
          // claveRefs: ['Juan 1:1'],      // pasajes de apoyo de la clave
        }
        // …
      ]
    }
    // bloques II … X
  ]
};
