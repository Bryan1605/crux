# Skills necesarias

Qué skills debe usar el agente, **en qué fase** y por qué. Incluye dos skills propias de esta carpeta, listas para instalar.

## Skills propias (esta carpeta)

| Skill | Archivo | Cubre |
|---|---|---|
| `crux-fasciculo-contenido` | [`skills/crux-fasciculo-contenido/SKILL.md`](skills/crux-fasciculo-contenido/SKILL.md) | Análisis de fuentes, redacción de preguntas/doctrina, verificación del texto bíblico. |
| `crux-fasciculo-diseno` | [`skills/crux-fasciculo-diseno/SKILL.md`](skills/crux-fasciculo-diseno/SKILL.md) | Estructura, rutas, plantilla Folio, registro, SEO, accesibilidad y QA. |

**Instalación** (una vez, en la máquina del agente):

```powershell
Copy-Item -Recurse "docs\apologetica\skills\crux-fasciculo-contenido" "$HOME\.agents\skills\"
Copy-Item -Recurse "docs\apologetica\skills\crux-fasciculo-diseno"    "$HOME\.agents\skills\"
```

Las copias de `docs/` son la **fuente de verdad**; si cambias una, vuelve a copiarla.

## Skills existentes que se usan

| Fase | Skill | Para qué |
|---|---|---|
| 0 · Preparar | `grill-me` | Entrevistar al usuario sobre alcance (slug, fuentes, versión EN, nº de preguntas) antes de empezar. |
| 0 · Preparar | `constraint-driven-development` | Mantener `CONSTRAINTS.md` y evitar que el agente baje la vara (tests saltados, umbrales editados). |
| 1 · Fuentes | `agent-reach` | Solo para **investigación externa** (leer páginas oficiales del movimiento, reseñas). Nunca como fuente de citas sin página verificable. |
| 2 · Redacción | `crux-fasciculo-contenido` | Método de análisis y redacción de este proyecto. |
| 2 · Redacción | `creative-writing-master` | Solo para pulir claridad y ritmo del `lead`/`COPY`; **no** para inventar contenido. |
| 3–5 · Datos | `hindsight-local` | Registrar aprendizajes (p. ej. un desfase LXX nuevo) para sesiones futuras. |
| 6 · Diseño | `crux-fasciculo-diseno` | Contrato de la plantilla Folio, registro y router. |
| 6 · Diseño | `crux-ficha-design` | Coherencia con las fichas `/estudio/:slug` (dorado, índices, citas con `ScriptureDrawer`). |
| 6 · Diseño | `impeccable` · `ui-taste` | Crítica y pulido visual cuando se cambie la plantilla (jerarquía, ritmo, anti-«UI slop»). |
| 6 · Diseño | `gemini-frontend-design` | Solo para rediseños amplios del hub; nunca para saltarse el contrato de `DISENO.md`. |
| 8 · Verificar | `ponytail-review` | Revisión del cambio: lógica, seguridad, pruebas, líneas innecesarias. |
| 8 · Verificar | `ponytail-audit` | Auditoría puntual del repo si el fascículo toca infraestructura. |
| 9 · Cierre | `skill-creator` | Si se descubre un patrón nuevo, actualizar las skills propias. |

## Skills a crear/instalar si faltan

- `grill-me`, `impeccable`, `ui-taste`, `ponytail-review`: comprueba que existan en `~/.agents/skills/` (`find-skills` ayuda a localizarlas). Sin ellas, el agente sigue `METODOLOGIA.md` y `DISENO.md` a mano.
- Para fuentes en PDF grandes (libros del movimiento) conviene una herramienta de lectura/extracción de PDF; léelo por páginas y conserva siempre el **número de página impreso** (no el del visor).

## Orden mínimo al arrancar una sesión

1. Leer `AGENTS.md` y `docs/apologetica/README.md`.
2. Cargar `crux-fasciculo-contenido` y `crux-fasciculo-diseno`.
3. Anunciar el plan por fases (`PASO-A-PASO.md`) y pedir confirmación de alcance si hay decisiones abiertas.
