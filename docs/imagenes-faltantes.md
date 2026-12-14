# Inventario maestro de imágenes pendientes — Web Crux

Catálogo completo de todas las ilustraciones pendientes de generar para la web, ordenadas por prioridad e indicando ruta de guardado, proporción y concepto visual coherente con la estética de Crux (óleo clásico / grabado editorial oscuro, iluminación dorada cálida, paletas sobrias `#0e0e12`–`#1a1814` con acentos bronce/oro, sin texto ni marcas de agua dentro del arte).

> **Flujo de optimización:** Guarda las fuentes en `src/assets/imgs/...` (formato `.jpg`/`.png`) y ejecuta `node scripts/optimize-images.mjs` para generar automáticamente los `.webp` publicados en `public/img/...`.

---

## Resumen cuantitativo

| Prioridad | Bloque | Cantidad | Aspecto recomendado | Estado |
|---|---|---:|---|---|
| **P1** | Subcategorías de Fundamentos | **0** *(9/9)* | `16:9` (`1600×900`) | Completado (`v8`) |
| **P2** | Escenas de vida faltantes de Personajes (12 fichas) | **42** | `16:9` (`1600×900`) | Pendiente |
| **P3** | Concilios Ecuménicos (`content/concilios.json`) | **0** *(8/8)* | `16:9` (`1600×900`) | Completado (`v8`) |
| **P4** | Fascículos de Apologética (`3` activos + `6` próximos) | **5** *(4/9)* | `16:9` (`1600×900`) | Parcial (`v16`: 3 activos + `judaizantes.webp`) |
| **P5** | Categoría Doctrinas, Turrettini, Tratado Ley de Cristo y Tomo IV | **0** *(7/7)* | `16:9` (`1600×900`) | Completado (`v16`) |
| **P6** | Testigos en Monografías (`filon.webp`) | **0** *(1/1)* | `3:4` (`900×1200`) | Completado (`v16`) |
| **Total** | | **47** | | |

---

## Prioridad 1 — Subcategorías de Fundamentos *(Completado 9/9 en v8)*

Todas las subcategorías tienen ahora su `.webp` dedicado en `public/img/estudios/fundamentos/` y están conectadas en [EstudioDetalle.jsx](file:///c:/Users/PC/Downloads/Portafolio/Web%20Crux/src/pages/EstudioDetalle.jsx).

---

## Prioridad 2 — Escenas de vida faltantes de Personajes (42 imágenes)

Las 5 fichas completas (`apostol-pablo`, `apostol-pedro`, `juan-bautista`, `juan-crisostomo`, `san-jeronimo`) ya cuentan con todas sus escenas y las 17 portadas principales fueron actualizadas. A continuación se listan únicamente los **12 personajes incompletos** con cada escena derivada exactamente de su `timeline[]` oficial en `content/personajes/*.json` (`public/img/personajes/<Carpeta>/Escenas_de_Vida/`).

### B. Andrés (`Andres` — faltan 4)
1. `AndresLlevaAPedro.jpg` (`≈27 d. C.`): Andrés junto al Jordán llamando y guiando a su hermano Simón Pedro hacia Jesús (`Jn 1, 35-42`).
2. `AndresPanesYPeces.jpg` (`≈30 d. C.`): Presentando a Jesús al muchacho con cinco panes de cebada y dos peces frente a la multitud (`Jn 6, 8-9`).
3. `AndresYGriegos.jpg` (`≈30 d. C.`): Andrés y Felipe acercando a peregrinos griegos a Jesús en el atrio de Jerusalén (`Jn 12, 20-22`).
4. `AndresAposentoAlto.jpg` (`≈30 d. C.`): En oración perseverante en el aposento alto junto a los once antes de Pentecostés (`Hch 1, 13`).

### C. Bartolomé (`Bartolome` — faltan 3)
1. `BartolomeHiguera.jpg` (`≈27 d. C.`): Felipe llevando a Natanael bajo la sombra de una higuera hasta Jesús (`Jn 1, 45-51`).
2. `BartolomeTiberias.jpg` (`≈30 d. C.`): Pesca al alba junto a los siete discípulos ante Jesús en la orilla del mar de Tiberias (`Jn 21, 2`).
3. `BartolomeAposentoAlto.jpg` (`≈30 d. C.`): Reunido en oración unánime con los apóstoles en el aposento alto (`Hch 1, 13`).

### D. Felipe (`Felipe` — faltan 4)
1. `FelipeLlamadoGalilea.jpg` (`≈27 d. C.`): Jesús encontrando a Felipe en los caminos polvorientos de Galilea («Ven, sígueme», `Jn 1, 43`).
2. `FelipeBuscaANatanael.jpg` (`≈27 d. C.`): Diálogo ardiente con Natanael señalando hacia Jesús al otro lado del camino (`Jn 1, 45-46`).
3. `FelipeUltimaCena.jpg` (`≈30 d. C.`): En la mesa de la Última Cena preguntando con asombro: «Muéstranos al Padre» (`Jn 14, 8-9`).
4. `FelipeAposentoAlto.jpg` (`≈30 d. C.`): Orando con los once en el aposento alto de Jerusalén (`Hch 1, 13`).

### E. Juan el Apóstol (`JuanElApostol` — faltan 6)
1. `JuanApostolLlamadoRedes.jpg` (`≈27 d. C.`): Dejando la barca y las redes junto a su padre Zebedeo y su hermano Santiago al llamado de Jesús (`Mt 4, 21-22`).
2. `JuanApostolTransfiguracion.jpg` (`≈30 d. C.`): Postrado junto a Pedro y Santiago en el monte frente a la luz resplandeciente de la Transfiguración (`Mt 17, 1`).
3. `JuanApostolCruzMaria.jpg` (`≈30 d. C.`): De pie al pie de la cruz cuidando de María bajo la penumbra del Gólgota (`Jn 19, 26-27`).
4. `JuanApostolSepulcroVacio.jpg` (`≈30 d. C.`): Asomado a la entrada del sepulcro vacío al alba mirando los lienzos doblados (`Jn 20, 3-9`).
5. `JuanApostolSanedrin.jpg` (`≈30 d. C.`): De pie junto a Pedro defendiendo con valentía el nombre de Jesús ante el Sanedrín (`Hch 3–4`).
6. `JuanApostolEfesoAnciano.jpg` (`≈100 d. C.`): Anciano en Éfeso dictando y exhortando a sus discípulos bajo la luz de una lámpara (`Adv. Haer. III.3.4`).

### F. Judas Iscariote (`JudasIscariote` — faltan 4)
1. `JudasTreintaMonedas.jpg` (`≈30 d. C.`): Mesa oscura en un patio del templo contando treinta piezas de plata sobre piedra (`Mt 26, 14-16`).
2. `JudasGetsemaniBeso.jpg` (`≈30 d. C.`): Entre antorchas y olivos nocturnos de Getsemaní acercándose a traicionar con un beso (`Lc 22, 47-48`).
3. `JudasDevuelvePlata.jpg` (`≈30 d. C.`): Monedas de plata arrojadas sobre las losas del santuario en desolación (`Mt 27, 3-5`).
4. `JudasReemplazoMatias.jpg` (`≈30 d. C.`): Asamblea apostólica orando y echando suertes tras su apostasía para restaurar los Doce (`Hch 1, 23-26`).

### G. Judas Tadeo (`JudasTadeo` — faltan 2)
1. `JudasTadeoUltimaCena.jpg` (`≈30 d. C.`): Pregunta reverente en la Última Cena iluminado por lámparas de aceite («¿Cómo es que te manifestarás a nosotros?», `Jn 14, 22-24`).
2. `JudasTadeoAposentoAlto.jpg` (`≈30 d. C.`): Perseverando en oración en el aposento alto junto a los once (`Hch 1, 13`).

### H. Mateo (`Mateo` — faltan 3)
1. `MateoMesaImpuestos.jpg` (`≈28 d. C.`): Dejando atrás mesa de tributos, balanza y monedas en Cafarnaúm para seguir a Jesús (`Mt 9, 9`).
2. `MateoBanqueteCasa.jpg` (`≈28 d. C.`): Anfitrión de un gran banquete donde Jesús cena con recaudadores y pecadores (`Lc 5, 29`).
3. `MateoAposentoAlto.jpg` (`≈30 d. C.`): En oración con los once en el aposento alto antes de Pentecostés (`Hch 1, 13`).

### I. Matías (`Matias` — faltan 2)
1. `MatiasCandidatoDoce.jpg` (`≈30 d. C.`): De pie junto a José Barsabás ante Pedro y los apóstoles en la asamblea de los 120 (`Hch 1, 23`).
2. `MatiasEleccionApostoles.jpg` (`≈30 d. C.`): Suertes echadas tras la oración comunitaria incorporando a Matías entre los once (`Hch 1, 24-26`).

### J. Santiago el Mayor (`SantiagoElMayor` — faltan 4)
1. `SantiagoMayorRedes.jpg` (`≈27 d. C.`): Reparando redes en la orilla de Galilea con Juan cuando Jesús los llama (`Mt 4, 21-22`).
2. `SantiagoMayorGetsemani.jpg` (`≈30 d. C.`): Velando en la penumbra de Getsemaní bajo los olivos antiguos (`Mt 26, 37`).
3. `SantiagoMayorCopa.jpg` (`≈30 d. C.`): Escuchando con solemnidad la advertencia de Jesús sobre beber de su copa amarga (`Mt 20, 22-23`).
4. `SantiagoMayorMartirio.jpg` (`44 d. C.`): Custodia romana/herodiana conduciendo al primer apóstol mártir con serenidad firme (`Hch 12, 1-2`).

### K. Santiago el Menor (`SantiagoElMenor` — faltan 3)
1. `SantiagoMenorEleccionDoce.jpg` (`≈28 d. C.`): Al alba en la ladera galilea escuchando su llamado entre los Doce (`Lc 6, 13-15`).
2. `SantiagoMenorFamiliaCruz.jpg` (`≈30 d. C.`): María su madre contemplando de lejos la crucifixión al atardecer (`Mc 15, 40`).
3. `SantiagoMenorAposentoAlto.jpg` (`≈30 d. C.`): En oración unánime con el colegio apostólico en el aposento alto (`Hch 1, 13-14`).

### L. Simón el Zelote (`SimonZelote` — faltan 2)
1. `SimonZeloteLlamado.jpg` (`≈28 d. C.`): Abandonando el celo político armado al recibir la paz y el llamado de Jesús en el monte (`Lc 6, 13-15`).
2. `SimonZeloteAposentoAlto.jpg` (`≈30 d. C.`): Perseverando en comunión y oración con antiguos adversarios como Mateo en el aposento alto (`Hch 1, 13-14`).

### M. Tomás (`Tomas` — faltan 5)
1. `TomasVamosAMorir.jpg` (`≈30 d. C.`): Con rostro decidido exhortando a los discípulos camino a Betania: «Vamos también nosotros para morir con él» (`Jn 11, 16`).
2. `TomasCaminoVerdadVida.jpg` (`≈30 d. C.`): Pregunta en la Última Cena recibiendo la respuesta «Yo soy el camino, la verdad y la vida» (`Jn 14, 5-6`).
3. `TomasMiSenorYMiDios.jpg` (`≈30 d. C.`): Arrodillado en la estancia cerrada ocho días después confesando ante el Cristo resucitado (`Jn 20, 24-29`).
4. `TomasMarTiberias.jpg` (`≈30 d. C.`): Remando al amanecer junto a los siete discípulos en el mar de Tiberias (`Jn 21, 2`).
5. `TomasAposentoAlto.jpg` (`≈30 d. C.`): Orando unido a los once en el aposento alto (`Hch 1, 13`).

---

## Prioridad 3 — Concilios Ecuménicos *(Completado 8/8 en v8)*

Publicadas las 8 ilustraciones `.webp` en `public/img/concilios/` y conectadas en `content/concilios.json`, `/concilios/` y la portada (`Home.jsx`).

---

## Prioridad 4 — Fascículos de Apologética (`5` imágenes pendientes de `9`)

Guardar en `src/assets/imgs/Apologetica/` → `public/img/apologetica/` (`16:9`, `1600×900`).

### Activos hoy *(Completado 3/3 en v16)* + `judaizantes.webp` *(Completado en v16)*
- `shincheonji.webp`, `adventismo.webp`, `dispensacionalismo.webp` y `judaizantes.webp` ya están optimizadas y conectadas en portada, hubs y fichas.

### Próximos pendientes (5)
1. **`catolicismo-romano.webp`**: Cruz desnuda de madera austera y Biblia abierta frente a tiara dorada y llaves pesadas en la penumbra (`1 Ti 2:5`).
2. **`testigos-de-jehova.webp`**: Papiro griego de Juan 1:1 iluminado con lupa de latón y códice uncial junto a corona real de Cristo.
3. **`mormonismo.webp`**: Canon cerrado de sesenta y seis rollos sellados en biblioteca antigua junto a lámpara solitaria frente al desierto nocturno.
4. **`islam.webp`**: Antiguos códices cristianos de los Evangelios en pergamino intacto frente a creciente distante en cielo nocturno silencioso.
5. **`gnosticos.webp`**: Pan y copa materiales iluminados sobre mesa de piedra en clara refutación de amuletos místicos escondidos en la sombra (Ireneo).

---

## Prioridad 5 — Categorías, Turrettini, Tratado Ley de Cristo y Tomo IV *(Completado 7/7 en v16)*

Todas las portadas (`apocalipsis-banner.webp`, `parabolas-banner.webp`, `herramientas-banner.webp`, `doctrinas-banner.webp`, `turrettini-resumen-banner.webp`, `public/img/tratados/ley-de-cristo.webp` y `public/img/teologia/tomo-4-critica-apologetica.webp`) están publicadas y conectadas.

---

## Prioridad 6 — Testigos en Monografías de Concilios *(Completado 1/1 en v16)*

- **`filon.webp`** publicada en `public/img/testigos/filon.webp` y conectada en [conciliosWitnesses.js](file:///c:/Users/PC/Downloads/Portafolio/Web%20Crux/src/data/conciliosWitnesses.js).
