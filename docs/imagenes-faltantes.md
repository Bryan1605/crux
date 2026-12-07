# Inventario maestro de imágenes pendientes — Web Crux

Catálogo completo de todas las ilustraciones pendientes de generar para la web, ordenadas por prioridad e indicando ruta de guardado, proporción y concepto visual coherente con la estética de Crux (óleo clásico / grabado editorial oscuro, iluminación dorada cálida, paletas sobrias `#0e0e12`–`#1a1814` con acentos bronce/oro, sin texto ni marcas de agua dentro del arte).

> **Flujo de optimización:** Guarda las fuentes en `src/assets/imgs/...` (formato `.jpg`/`.png`) y ejecuta `node scripts/optimize-images.mjs` para generar automáticamente los `.webp` publicados en `public/img/...`.

---

## Resumen cuantitativo

| Prioridad | Bloque | Cantidad | Aspecto recomendado |
|---|---|---:|---|
| **P1** | Subcategorías de Fundamentos | **9** | `16:9` (`1600×900`) |
| **P2** | Escenas de vida faltantes de Personajes (13 fichas) | **46** | `16:9` (`1600×900`) |
| **P3** | Concilios Ecuménicos (`content/concilios.json`) | **8** | `16:9` (`1600×900`) |
| **P4** | Fascículos de Apologética (`3` activos + `6` próximos) | **9** | `16:9` (`1600×900`) |
| **P5** | Cabeceras de categorías, Turrettini y portada Tomo IV | **6** | `16:9` (`1600×900`) |
| **Total** | | **78** | |

---

## Prioridad 1 — Subcategorías de Fundamentos (9 imágenes)

Actualmente [EstudioDetalle.jsx](file:///c:/Users/PC/Downloads/Portafolio/Web%20Crux/src/pages/EstudioDetalle.jsx) mapea estas 9 subcategorías a los 4 banners existentes (`bloque-1` a `bloque-4`) para evitar errores 404. Al generar cada archivo, se actualiza `SUBCATEGORY_COVER_MAP` con su ruta dedicada.

1. **`sub-cristo.webp`** → `src/assets/imgs/Fundamentos/sub-cristo.jpg` → `public/img/estudios/fundamentos/sub-cristo.webp`
   - **Concepto:** Cordero vencedor junto a un rollo abierto con el monograma griego `ΧΡ` en relieve dorado sobre piedra antigua, luz cenital rompiendo la penumbra.
2. **`sub-dios-trinidad.webp`** → `src/assets/imgs/Fundamentos/sub-dios-trinidad.jpg` → `public/img/estudios/fundamentos/sub-dios-trinidad.webp`
   - **Concepto:** Arquitectura sagrada monumental bañada por tres haces convergentes de luz cálida sobre altar de piedra y códice abierto, solemnidad trinitaria sin antropomorfismo directo del Padre.
3. **`sub-espiritu-santo.webp`** → `src/assets/imgs/Fundamentos/sub-espiritu-santo.jpg` → `public/img/estudios/fundamentos/sub-espiritu-santo.webp`
   - **Concepto:** Lámpara de aceite encendida junto a una corriente de agua cristalina y brasas vivas sobre mesa de madera tallada en aposento oscuro.
4. **`sub-la-escritura.webp`** → `src/assets/imgs/Fundamentos/sub-la-escritura.jpg` → `public/img/estudios/fundamentos/sub-la-escritura.webp`
   - **Concepto:** Antiguo scriptorium con rollos de pergamino hebreos abiertos, tintero de bronce y pluma bajo lámpara de aceite cálida.
5. **`sub-la-iglesia.webp`** → `src/assets/imgs/Fundamentos/sub-la-iglesia.jpg` → `public/img/estudios/fundamentos/sub-la-iglesia.webp`
   - **Concepto:** Mesa sencilla de comunión con pan partido y copa de vino rodeada de piedras vivas iluminadas dentro de una asamblea antigua del siglo I.
6. **`sub-ultimos-tiempos.webp`** → `src/assets/imgs/Fundamentos/sub-ultimos-tiempos.jpg` → `public/img/estudios/fundamentos/sub-ultimos-tiempos.webp`
   - **Concepto:** Horizonte amaneciendo sobre la Nueva Jerusalén dorada descendiendo tras un cielo tormentoso que se despeja, corona de victoria y trompeta en primer plano.
7. **`sub-ser-humano.webp`** → `src/assets/imgs/Fundamentos/sub-ser-humano.jpg` → `public/img/estudios/fundamentos/sub-ser-humano.webp`
   - **Concepto:** Escultura clásica inacabada en barro y luz dorada reflejando la *Imago Dei*, junto a cadenas rotas y pergamino de la conciencia moral.
8. **`sub-mundo-espiritual.webp`** → `src/assets/imgs/Fundamentos/sub-mundo-espiritual.jpg` → `public/img/estudios/fundamentos/sub-mundo-espiritual.webp`
   - **Concepto:** Contraste dramático claroscuro entre espada envuelta en luz dorada y sombras abismales derrotadas al pie de una columna de piedra.
9. **`sub-soberania-mision.webp`** → `src/assets/imgs/Fundamentos/sub-soberania-mision.jpg` → `public/img/estudios/fundamentos/sub-soberania-mision.webp`
   - **Concepto:** Antiguo astrolabio de latón, mapa marítimo del Mediterráneo sobre escritorio oscuro y cayado de peregrino apuntando hacia el horizonte.

---

## Prioridad 2 — Escenas de vida faltantes de Personajes (46 imágenes)

Las 4 fichas completas (`apostol-pablo`, `apostol-pedro`, `juan-crisostomo`, `san-jeronimo`) ya cuentan con todas sus escenas. A continuación se listan únicamente los **13 personajes incompletos** con cada escena derivada exactamente de su `timeline[]` oficial en `content/personajes/*.json` (`public/img/personajes/<Carpeta>/Escenas_de_Vida/`).

### A. Juan el Bautista (`JuanBautista` — faltan 4 de 6; ya existen Nacimiento y Predicación)
1. `JuanBautistaBautismo.jpg` (`28 d. C.`): Bautismo de Jesús en el río Jordán con el cielo abriéndose en luz vertical (`Mt 3, 16-17`).
2. `JuanBautistaMenguar.jpg` (`28-29 d. C.`): Juan señalando humildemente hacia Jesús entre discípulos junto al agua (`Jn 3, 30`).
3. `JuanBautistaMaqueronte.jpg` (`29-30 d. C.`): En la celda de piedra de la fortaleza de Maqueronte ante la denuncia del pecado de Herodes (`Mt 14, 3-4`).
4. `JuanBautistaMartirio.jpg` (`≈30 d. C.`): Discípulos de Juan recogiendo con reverencia su cuerpo al amanecer junto a los muros de la fortaleza (`Mt 14, 10-12`).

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

## Prioridad 3 — Concilios Ecuménicos (`8` imágenes)

Guardar en `src/assets/imgs/Concilios/` → `public/img/concilios/` (`16:9`, `1600×900`) para ilustrar las tarjetas y modales de `/concilios/`.

1. **`jerusalen.webp`** (`c. 48–50 d. C.`): Apóstoles y ancianos reunidos en casa sencilla de Jerusalén redactando una carta sobre pergamino abierto sin templo suntuoso (`Hch 15`).
2. **`nicea.webp`** (`325 d. C.`): Asamblea solemne de obispos en sala basilical imperial con códice evangélico abierto en el centro frente a obispos orientales debatiendo el *homoousios*.
3. **`constantinopla-i.webp`** (`381 d. C.`): Basílica bizantina temprana bajo luz dorada vertical simbolizando la confesión del Espíritu Santo «Señor y dador de vida».
4. **`efeso.webp`** (`431 d. C.`): Asamblea nocturna iluminada por antorchas y cirios en iglesia de Éfeso defendiendo la unidad de la Persona de Cristo.
5. **`calcedonia.webp`** (`451 d. C.`): Interior pétreo junto al Bósforo con doble lámpara encendida y manuscrito abierto simbolizando las dos naturalezas sin confusión ni división.
6. **`constantinopla-ii.webp`** (`553 d. C.`): Concilio bajo cúpulas justinianeas tempranas examinando legajos doctrinales del siglo V sobre mosaicos oscuros.
7. **`constantinopla-iii.webp`** (`680–681 d. C.`): Salón abovedado con clero leyendo manuscritos griegos y latinos sobre la doble voluntad de Cristo en el palacio imperial.
8. **`nicea-ii.webp`** (`787 d. C.`): Concilio presidido ante la nave basilical debatiendo un códice abierto junto a un icono de Cristo bajo luz tenue.

---

## Prioridad 4 — Fascículos de Apologética (`9` imágenes)

Guardar en `src/assets/imgs/Apologetica/` → `public/img/apologetica/` (`16:9`, `1600×900`).

### Activos hoy (3)
1. **`shincheonji.webp`**: Códice griego abierto al lado de siete candeleros de oro y una falsa puerta cerrada por sombras oscuras (`Ap 2–3` frente a secta moderna).
2. **`adventismo.webp`**: Santuario celestial luminoso con un único altar dorado abierto frente a reloj de arena roto y tablas de la ley en sombra (`He 9:12`).
3. **`dispensacionalismo.webp`**: Dos pilares unidos por un mismo arco dorado (doce tribus y doce apóstoles en un muro único, `Ef 2:14–20` y `Ap 21:12–14`) sobre ruinas del templo herodiano del 70 d. C.

### Próximos (6)
4. **`catolicismo-romano.webp`**: Cruz desnuda de madera austera y Biblia abierta frente a tiara dorada y llaves pesadas en la penumbra (`1 Ti 2:5`).
5. **`testigos-de-jehova.webp`**: Papiro griego de Juan 1:1 iluminado con lupa de latón y códice uncial junto a corona real de Cristo.
6. **`mormonismo.webp`**: Canon cerrado de sesenta y seis rollos sellados en biblioteca antigua junto a lámpara solitaria frente al desierto nocturno.
7. **`islam.webp`**: Antiguos códices cristianos de los Evangelios en pergamino intacto frente a creciente distante en cielo nocturno silencioso.
8. **`gnosticos.webp`**: Pan y copa materiales iluminados sobre mesa de piedra en clara refutación de amuletos místicos escondidos en la sombra (Ireneo).
9. **`judaizantes.webp`**: Carta de Gálatas desenrollada sobre ruinas del velo rasgado, luz solar revelando el cumplimiento en Cristo frente a rollos ceremoniales.

---

## Prioridad 5 — Categorías, Turrettini y Portada Tomo IV (`6` imágenes)

Guardar en `src/assets/imgs/Categorias/` → `public/img/estudios/categorias/` (`16:9`, `1600×900`):

1. **`apocalipsis-banner.webp`**: Rollos sellados abiertos junto al león y cordero de bronce esculpido en relieve dorado sobre fondo nocturno editorial.
2. **`doctrinas-banner.webp`**: Columnata clásica sobria y tratados teológicos encuadernados en cuero oscuro iluminados por luz lateral dorada.
3. **`parabolas-banner.webp`**: Semillas de trigo doradas cayendo sobre tierra fértil y lámpara de barro encendida al atardecer en Galilea.
4. **`herramientas-banner.webp`**: Compás antiguo de bronce, léxico griego-hebreo abierto y pluma sobre escritorio de estudio oscuro.
5. **`turrettini-resumen-banner.webp`**: Escritorio académico del siglo XVII en Ginebra con infolio abierto en latín junto a Biblia griega y reloj de péndulo en penumbra cálida (`16:9` panorámica para complementar la portada vertical `3:4` en `/estudio/06-apologetica--resumen-disputacion-septima-turrettini/`).
6. **`public/img/teologia/tomo-4-critica-apologetica.webp`** (fuente `src/assets/imgs/Teologia/tomo-4-critica-apologetica.jpg`): Balanza de bronce clásico junto a cuatro pergaminos proféticos sellados y códice griego abierto bajo luz cenital dorada sobre mesa de piedra oscura (portada dedicada para el Tomo IV en `/teologia/`).
