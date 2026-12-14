/**
 * Testigos históricos del Segundo Templo, Padres de la Iglesia (siglos I–V)
 * y teología reformada (siglo XVII) vinculados a la monografía del Concilio
 * de Jerusalén y a la apologética frente a judaizantes.
 *
 * Todos los retratos señalados con `portrait` apuntan a activos `.webp`
 * verificados en `public/img/testigos/` y `public/img/obras/`.
 */

export const CONCILIOS_WITNESSES = {
  filon: {
    id: 'filon',
    name: 'Filón de Alejandría',
    dates: 'c. 20 a. C. – c. 50 d. C.',
    era: 'Siglo I · Diáspora judía',
    eraGroup: 'siglo-1',
    seatLabel: 'Filón · c. 40',
    role: 'Filósofo y exegeta judío alejandrino',
    portrait: '/img/testigos/filon.webp',
    monogram: 'ΦΑ',
    alt: 'Retrato editorial de Filón de Alejandría',
    work: 'De Specialibus Legibus IV.122 · De Virtutibus 102–104',
    quote:
      '«Rechaza la carne estrangulada sin desangrar porque el alma vital habita en la sangre, y enseña que el extranjero que abandona los ídolos alcanza la ciudadanía moral del pueblo de Dios.»',
    verdict: 'Documenta en la diáspora del siglo I el rechazo a lo ahogado y la admisión ética de gentiles devotos.',
    note: 'Contemporáneo exacto de Pablo que ilustra la sensibilidad judía helenística previa al Decreto de Jerusalén.'
  },
  josefo: {
    id: 'josefo',
    name: 'Flavio Josefo',
    dates: '37 – c. 100 d. C.',
    era: 'Siglo I · Historiografía judeo-romana',
    eraGroup: 'siglo-1',
    seatLabel: 'Josefo · c. 93',
    role: 'Historiador judeo-romano del siglo I',
    portrait: '/img/testigos/josefo.webp',
    alt: 'Retrato editorial de Flavio Josefo',
    work: 'Antigüedades judías 20.34–48 · Guerra 7.43–45',
    quote:
      '«Ananías enseñó al rey Izates que podía adorar rectamente a Dios sin circuncidarse, mientras Eleazar insistió en que leer la Ley sin circuncisión constituía impiedad.»',
    verdict: 'Corrobora la disyuntiva histórica exacta entre adoración sin circuncisión y legalismo fariseo.',
    note: 'Sitúa en la década del 40 d. C. el mismo debate intra-judío que estalló en Antioquía y Jerusalén (Hch 15:1, 5).'
  },
  didaje: {
    id: 'didaje',
    name: 'Didajé (Enseñanza de los Doce)',
    dates: 'c. 70 – 110 d. C.',
    era: 'Siglos I–II · Padres Apostólicos',
    eraGroup: 'apostolicos',
    seatLabel: 'Didajé · c. 90',
    role: 'Catecismo apostólico temprano para gentiles',
    portrait: '/img/obras/1-1-didache.webp',
    alt: 'Ilustración editorial de la Didajé',
    work: 'Didajé 6:2–3 · 14:1',
    quote:
      '«En cuanto a la comida, soporta lo que puedas; pero guárdate especialmente de lo ofrecido a los ídolos, porque es culto a dioses muertos... Reuníos cada día del Señor para partir el pan y dar gracias.»',
    verdict: 'Libertad dietética general unida a rechazo estricto de idolotitos y culto congregacional en Día del Señor.',
    note: 'Refleja directamente el vocabulario de Hechos 15:28–29 (εἰδωλόθυτον y «yugo») sin imponer la Torá mosaica.'
  },
  ignacio: {
    id: 'ignacio',
    name: 'Ignacio de Antioquía',
    dates: 'c. 35 – c. 110 d. C.',
    era: 'Siglos I–II · Padres Apostólicos',
    eraGroup: 'apostolicos',
    seatLabel: 'Ignacio · c. 110',
    role: 'Obispo de Antioquía de Siria · Mártir',
    portrait: '/img/obras/1-3-ignacio-de-antioquia.webp',
    alt: 'Ilustración editorial de Ignacio de Antioquía',
    work: 'A los Magnesios 8:1; 9:1; 10:3 · A los Filadelfios 6:1',
    quote:
      '«Si todavía vivimos según la ley judía, confesamos que no hemos recibido la gracia... Es absurdo profesar a Jesucristo y judaizar. Pues el cristianismo no abrazó el judaísmo, sino el judaísmo el cristianismo.»',
    verdict: 'En la propia Antioquía, traza una frontera incompatible entre el Evangelio y judaizar.',
    note: 'Testigo directo de la iglesia donde surgió la crisis de Hechos 15, confirmando además la observancia del Día del Señor (Magn. 9:1).'
  },
  bernabe: {
    id: 'bernabe',
    name: 'Epístola de Bernabé',
    dates: 'c. 70 – 130 d. C.',
    era: 'Siglos I–II · Padres Apostólicos',
    eraGroup: 'apostolicos',
    seatLabel: 'Bernabé · c. 115',
    role: 'Tratado cristiano primitivo alejandrino',
    portrait: '/img/obras/1-5-epistola-de-bernabe.webp',
    alt: 'Ilustración editorial de la Epístola de Bernabé',
    work: 'Epístola de Bernabé 2:6 · 9:4 · 15:8–9',
    quote:
      '«Ha abolido, pues, estas cosas, para que la nueva ley de nuestro Señor Jesucristo, que está libre del yugo de la necesidad, tenga una oblación humana... Por eso también celebramos con alegría el día octavo, día también en que Jesús resucitó de entre los muertos.»',
    verdict: 'Los sacrificios, la circuncisión de carne y el sábado mosaico fueron abolidos como yugo ceremonial en Cristo.',
    note: 'Testimonia en la generación posapostólica la lectura pactual del fin del orden levítico y la celebración del día octavo.'
  },
  diogneto: {
    id: 'diogneto',
    name: 'Epístola a Diogneto',
    dates: 'c. 130 – 200 d. C.',
    era: 'Siglo II · Apologistas Griegos',
    eraGroup: 'siglos-2-3',
    seatLabel: 'Diogneto · c. 160',
    role: 'Apología cristiana temprana a un dignatario pagano',
    portrait: '/img/obras/1-7-epistola-a-diogneto.webp',
    alt: 'Ilustración editorial de la Epístola a Diogneto',
    work: 'Epístola a Diogneto 4:1–6',
    quote:
      '«En cuanto a su escrupulosidad respecto de los alimentos, a su superstición acerca de los sábados, a su jactancia por la circuncisión y a sus fantasías sobre el ayuno y las lunas nuevas, cosas totalmente ridículas e indignas de atención... los cristianos se abstienen con razón de la vana jactancia de los judíos.»',
    verdict: 'Distingue ante el mundo grecorromano la adoración cristiana en Cristo frente a dieta, sábados y lunas nuevas.',
    note: 'Desmonta tempranamente toda obligación de observancias dietéticas o calendáricas mosaicas para la Iglesia.'
  },
  justino: {
    id: 'justino',
    name: 'Justino Mártir',
    dates: 'c. 100 – 165 d. C.',
    era: 'Siglo II · Apologistas Griegos',
    eraGroup: 'siglos-2-3',
    seatLabel: 'Justino · c. 155',
    role: 'Filósofo cristiano y apologista',
    portrait: '/img/obras/2-1-justino-martir.webp',
    alt: 'Ilustración editorial de Justino Mártir',
    work: 'Primera Apología 67 · Diálogo con Trifón 11, 19, 34–35, 46–47',
    quote:
      '«En el día llamado domingo, todos los que viven en las ciudades o en el campo se reúnen en un mismo lugar, y se leen las memorias de los apóstoles o los escritos de los profetas.»',
    verdict: 'Culto dominical apostólico en el siglo II y exención de circuncisión y sábado como en los patriarcas previos a Moisés.',
    note: 'Frente a Trifón el judío, prueba que los creyentes gentiles prefieren morir antes que comer idolotitos sin guardar la Ley mosaica.'
  },
  eusebio: {
    id: 'eusebio',
    name: 'Eusebio de Cesarea',
    dates: 'c. 260 – 339 d. C.',
    era: 'Siglo II–IV · Mártires de Lyon y Cesarea',
    eraGroup: 'siglos-2-3',
    seatLabel: 'Viena y Lyon · 177',
    role: 'Historiador eclesiástico · Carta de Viena y Lyon (177 d. C.)',
    portrait: '/img/testigos/eusebio.webp',
    alt: 'Retrato editorial de Eusebio de Cesarea',
    work: 'Historia Eclesiástica V.1.26 (Mártir Bíblis)',
    quote:
      '«¿Cómo habrían de devorar niños tales hombres, cuando ni siquiera les es lícito comer la sangre de animales irracionales?»',
    verdict: 'Acredita en el año 177 d. C. la observancia práctica de no consumir sangre animal en las iglesias gentiles de Galia.',
    note: 'Conserva la respuesta histórica de la mártir Bíblis ante el tribunal romano bajo el decreto de Hechos 15.'
  },
  ireneo: {
    id: 'ireneo',
    name: 'Ireneo de Lyon',
    dates: 'c. 130 – 202 d. C.',
    era: 'Siglo II · Padres Antenicenos',
    eraGroup: 'siglos-2-3',
    seatLabel: 'Ireneo · c. 180',
    role: 'Obispo de Lyon · Discípulo de Policarpo',
    portrait: '/img/obras/3-1-ireneo-de-lyon.webp',
    alt: 'Ilustración editorial de Ireneo de Lyon',
    work: 'Contra las Herejías III.12.14 · III.13.3 · IV.13–16',
    quote:
      '«De todos estos pasajes, pues, es evidente que no enseñaron la existencia de otro Padre, sino que dieron el nuevo pacto de libertad a los que habían creído últimamente en Dios por el Espíritu Santo.»',
    verdict: 'Hechos 15 sella el «nuevo pacto de libertad» del mismo Dios Creador, armonizado con Gálatas 2.',
    note: 'Distingue el Decálogo moral eterno (ley natural) de las ceremonias temporales de servidumbre mosaica (Adv. Haer. IV.13–16).'
  },
  tertuliano: {
    id: 'tertuliano',
    name: 'Tertuliano de Cartago',
    dates: 'c. 155 – 220 d. C.',
    era: 'Siglos II–III · Norte de África',
    eraGroup: 'siglos-2-3',
    seatLabel: 'Tertuliano · c. 197',
    role: 'Apologista y jurista norteafricano',
    portrait: '/img/obras/4-1-tertuliano-de-cartago.webp',
    alt: 'Ilustración editorial de Tertuliano de Cartago',
    work: 'Apologeticum 9.13 · De Pudicitia 12 · Adversus Judaeos 2–4',
    quote:
      '«Antes de la Ley de Moisés, escrita en tablas de piedra, sostengo que hubo una ley no escrita, que habitualmente se entendía naturalmente... Avergonzaos ante los cristianos, que nos abstenemos de cosas estranguladas y que mueren muerte natural.»',
    verdict: 'La circuncisión y el sábado fueron signos temporales posteriores a los patriarcas justos; el Decreto apostólico libera del yugo.',
    note: 'Confirma en Cartago la abstención de sangre y animales ahogados junto con la abrogación pactual de las ceremonias mosaicas.'
  },
  crisostomo: {
    id: 'crisostomo',
    name: 'Juan Crisóstomo',
    dates: 'c. 347 – 407 d. C.',
    era: 'Siglos IV–V · Exégesis Antioquena',
    eraGroup: 'siglos-4-5',
    seatLabel: 'Crisóstomo · c. 400',
    role: 'Arzobispo de Constantinopla · Exégeta antioqueno',
    portrait: '/img/testigos/crisostomo.webp',
    alt: 'Retrato editorial de San Juan Crisóstomo',
    work: 'Homilías sobre los Hechos de los Apóstoles 32–33',
    quote:
      'Expone en Constantinopla que Jacobo invoca Hechos 15:21 no para someter a los gentiles a la Torá semanal de las sinagogas, sino para disipar recelos y evitar el escándalo pastoral mientras Moisés se leía en cada ciudad.',
    verdict: 'Hechos 15:21 justifica la concesión fraterna de los cuatro puntos precisamente para preservar la libertad gentil.',
    note: 'Lectura sintáctica clásica del γάρ en Hch 15:21 como fundamento de caridad, nunca como catecumenado judaizante.'
  },
  agustin: {
    id: 'agustin',
    name: 'Agustín de Hipona',
    dates: '354 – 430 d. C.',
    era: 'Siglos IV–V · Síntesis Occidental',
    eraGroup: 'siglos-4-5',
    seatLabel: 'Agustín · c. 400',
    role: 'Obispo de Hipona · Padre latino occidental',
    portrait: '/img/testigos/agustin.webp',
    alt: 'Retrato editorial de San Agustín de Hipona',
    work: 'Contra Fausto el Maniqueo 32.13 · Epístola 82 (a Jerónimo)',
    quote:
      'Sostiene que las cláusulas sobre sangre y animales estrangulados fueron una norma disciplinar transitoria para unir la Iglesia de judíos y gentiles en la era apostólica, cesando su obligatoriedad dietética cuando la distinción entre ambos pueblos se integró plenamente.',
    verdict: 'Distingue las leyes morales perpetuas de las disposiciones dietéticas históricas de transición.',
    note: 'Síntesis occidental adoptada posteriormente por la Reforma frente a los intentos de reintroducir la Torá ceremonial.'
  },
  turrettini: {
    id: 'turrettini',
    name: 'François Turrettini',
    dates: '1623 – 1687',
    era: 'Siglo XVII · Escolástica Reformada',
    eraGroup: 'reforma',
    seatLabel: 'Turrettini · 1687',
    role: 'Profesor de Teología en la Academia de Ginebra',
    portrait: '/img/testigos/turrettini.webp',
    alt: 'Retrato editorial de François Turrettini',
    work: 'Disputatio Octava § XXIX · Disputatio XXV § IX, XXXIV (Opera, Tomo IV)',
    quote:
      '«Aquellas ceremonias, aunque ya estaban abrogadas de derecho (de jure) por la muerte de Cristo, todavía no lo estaban de hecho (de facto)... En el primero debían retenerse; en el segundo podían emplearse por caridad; en el tercero es sacrilegio servirse ya de ellas.»',
    verdict: 'Sistematiza los tres tiempos de las ceremonias (Timoteo vs. Tito) y la imposibilidad de unir méritos de la Ley con el Evangelio.',
    note: 'Resuelve desde la teología reformada clásica tanto la conducta misionera de Pablo (Hch 16:3; 21:26) como la exclusividad de Gálatas 1–5.'
  }
};

export const CONCILIOS_WITNESSES_EN = {
  josefo: {
    id: 'josefo',
    name: 'Flavius Josephus',
    dates: '37 – c. AD 100',
    era: '1st Century · Judeo-Roman Historiography',
    eraGroup: 'siglo-1',
    seatLabel: 'Josephus · c. 93',
    role: '1st-century Judeo-Roman historian',
    portrait: '/img/testigos/josefo.webp',
    alt: 'Editorial portrait of Flavius Josephus',
    work: 'Antiquities of the Jews 20.34–48 · War 7.43–45',
    quote:
      '“Ananias taught King Izates that he could worship God rightly without circumcision, while Eleazar insisted that reading the Law without circumcision was impiety.”',
    verdict: 'Documents 1st-century historical events in Judea and Syria that corroborate the near fulfillment of Christ’s Olivet warnings in AD 70.',
    note: 'Firsthand historical witness grounding 1st-century prophetic fulfillment against modern Korean allegorizations.'
  },
  didaje: {
    id: 'didaje',
    name: 'Didache (Teaching of the Twelve)',
    dates: 'c. AD 70 – 110',
    era: '1st–2nd c. · Apostolic Fathers',
    eraGroup: 'apostolicos',
    seatLabel: 'Didache · c. 90',
    role: 'Early apostolic catechism for Gentile churches',
    portrait: '/img/obras/1-1-didache.webp',
    alt: 'Editorial illustration of the Didache',
    work: 'Didache 6:2–3 · 7:1–4 · 14:1',
    quote:
      '“Concerning food, bear what you can; but strictly avoid what is offered to idols, for it is worship of dead gods… Gather every Lord’s Day to break bread and give thanks.”',
    verdict: 'Demonstrates unbroken apostolic liturgy, Trinitarian baptism, and Lord’s Day worship right after the apostolic age.',
    note: 'Refutes Shincheonji’s claim that the Christian church fell into total apostasy immediately after the apostles.'
  },
  ignacio: {
    id: 'ignacio',
    name: 'Ignatius of Antioch',
    dates: 'c. 35 – c. AD 110',
    era: '1st–2nd c. · Apostolic Fathers',
    eraGroup: 'apostolicos',
    seatLabel: 'Ignatius · c. 110',
    role: 'Bishop of Antioch of Syria · Martyr',
    portrait: '/img/obras/1-3-ignacio-de-antioquia.webp',
    alt: 'Editorial illustration of Ignatius of Antioch',
    work: 'To the Smyrnaeans 1–3 · To the Magnesians 6–8 · To Polycarp 2–3',
    quote:
      '“For I know that after His resurrection also He was still possessed of flesh, and I believe that He is so now. When, for instance, He came to those who were with Peter, He said to them, ‘Lay hold, handle Me, and see that I am not an incorporeal spirit.’”',
    verdict: 'Directly refutes docetic denials of Christ’s bodily resurrection and demands open pastoral concord without secrecy.',
    note: 'Testifies within one generation of the apostles to one Christ in flesh and spirit, uniting true deity and true humanity.'
  },
  justino: {
    id: 'justino',
    name: 'Justin Martyr',
    dates: 'c. 100 – AD 165',
    era: '2nd Century · Greek Apologists',
    eraGroup: 'siglos-2-3',
    seatLabel: 'Justin · c. 155',
    role: 'Christian philosopher and apologist',
    portrait: '/img/obras/2-1-justino-martir.webp',
    alt: 'Editorial illustration of Justin Martyr',
    work: 'First Apology 67 · Dialogue with Trypho 11, 46–47',
    quote:
      '“On the day called Sunday, all who live in cities or in the country gather together to one place, and the memoirs of the apostles or the writings of the prophets are read.”',
    verdict: 'Confirms public reading of Scripture across 2nd-century churches and devotion to the one crucified Mediator.',
    note: 'Public Christian assemblies openly examined Scripture—the exact opposite of Moryak secret recruitment.'
  },
  eusebio: {
    id: 'eusebio',
    name: 'Eusebius of Caesarea',
    dates: 'c. 260 – AD 339',
    era: '2nd–4th c. · Church Historiography',
    eraGroup: 'siglos-2-3',
    seatLabel: 'Eusebius · c. 324',
    role: 'Church Historian',
    portrait: '/img/testigos/eusebio.webp',
    alt: 'Editorial portrait of Eusebius of Caesarea',
    work: 'Ecclesiastical History III.32.7–8 · V.14–18',
    quote:
      '“For some persons, like venomous reptiles, crept over Asia and Phrygia, boasting that Montanus was the Paraclete, and that the women who followed him, Priscilla and Maximilla, were prophetesses of Montanus.”',
    verdict: 'Records the Church’s rejection of 2nd-century Montanism—the exact ancient blueprint of claiming a human Paraclete and relocation of New Jerusalem.',
    note: 'Simultaneously documents faithful continuity of the apostolic church from the apostles down through the persecution era.'
  },
  ireneo: {
    id: 'ireneo',
    name: 'Irenaeus of Lyons',
    dates: 'c. 130 – AD 202',
    era: '2nd Century · Ante-Nicene Fathers',
    eraGroup: 'siglos-2-3',
    seatLabel: 'Irenaeus · c. 180',
    role: 'Bishop of Lyons · Disciple of Polycarp',
    portrait: '/img/obras/3-1-ireneo-de-lyon.webp',
    alt: 'Editorial illustration of Irenaeus of Lyons',
    work: 'Against Heresies I.8.1 · I.26.1 · III.3.1 · IV.26.2',
    quote:
      '“They disregard the order and the connection of the Scriptures, and so far as in them lies, dismember and destroy the truth… as if one should take a beautiful image of a king constructed out of precious jewels and rearrange those gems to make the form of a dog or of a fox.”',
    verdict: 'Exposes both arbitrary verse-pairing (jjak) and Cerinthus’s separation of Jesus from a descending Christ-spirit.',
    note: 'Confirms that the apostles entrusted all saving truth openly to the churches without hidden oral codes.'
  },
  tertuliano: {
    id: 'tertuliano',
    name: 'Tertullian of Carthage',
    dates: 'c. 155 – AD 220',
    era: '2nd–3rd c. · North Africa',
    eraGroup: 'siglos-2-3',
    seatLabel: 'Tertullian · c. 200',
    role: 'North African jurist and apologist',
    portrait: '/img/obras/4-1-tertuliano-de-cartago.webp',
    alt: 'Editorial illustration of Tertullian of Carthage',
    work: 'De Praescriptione Haereticorum 7, 21, 32',
    quote:
      '“Every doctrine which agrees with the apostolic churches—those molds and original sources of the faith—must be reckoned for truth, as undoubtedly containing that which the said churches received from the apostles, the apostles from Christ, Christ from God.”',
    verdict: 'Establishes the legal rule of priority: whatever originates centuries after Christ and the apostles is by definition false novelty.',
    note: 'A 1984 Korean movement claiming Christianity disappeared for 1,900 years falls immediately under Tertullian’s rule.'
  },
  crisostomo: {
    id: 'crisostomo',
    name: 'John Chrysostom',
    dates: 'c. 347 – AD 407',
    era: '4th–5th c. · Antiochene Exegesis',
    eraGroup: 'siglos-4-5',
    seatLabel: 'Chrysostom · c. 400',
    role: 'Archbishop of Constantinople · Antiochene exegete',
    portrait: '/img/testigos/crisostomo.webp',
    alt: 'Editorial portrait of St. John Chrysostom',
    work: 'Homilies on Matthew · Homilies on 2 Timothy 6',
    quote:
      'Teaches within the Antiochene exegetical tradition that whenever Scripture employs parables or figurative speech, its own context and clear parallel passages provide the key, and pastors must refute error with gentleness and open Scripture.',
    verdict: 'Upheld contextual historical-grammatical reading and compassionate pastoral patience.',
    note: 'Refutes forced secret allegories and coercive authoritarian instruction.'
  },
  agustin: {
    id: 'agustin',
    name: 'Augustine of Hippo',
    dates: '354 – AD 430',
    era: '4th–5th c. · Western Synthesis',
    eraGroup: 'siglos-4-5',
    seatLabel: 'Augustine · c. 400',
    role: 'Bishop of Hippo · Latin Church Father',
    portrait: '/img/testigos/agustin.webp',
    alt: 'Editorial portrait of St. Augustine of Hippo',
    work: 'The City of God XXI.17–24 · Against Faustus',
    quote:
      'Reaffirms the unanimous biblical teaching against post-mortem evangelization or second probation in the realm of the dead: after physical death an unbridgeable gulf remains, and Christ’s saving grace must be received by faith in this life.',
    verdict: 'Refutes Shincheonji’s doctrine of preaching to spirits in Hades and upholds Sola Gratia.',
    note: 'Grounds eternal security directly in Luke 16:26 and Hebrews 9:27.'
  },
  turrettini: {
    id: 'turrettini',
    name: 'François Turrettini',
    dates: '1623 – 1687',
    era: '17th Century · Reformed Scholasticism',
    eraGroup: 'reforma',
    seatLabel: 'Turrettini · 1687',
    role: 'Professor of Theology at the Academy of Geneva',
    portrait: '/img/testigos/turrettini.webp',
    alt: 'Editorial portrait of François Turrettini',
    work: 'Institutio Theologiae Elencticae Locus II, XVIII · Disputatio Septima § III, XLVII',
    quote:
      '“Both meanings must hold here. For in this Antichrist shows himself the great adversary of Christ: insofar as he equals himself to Christ as a rival (aemulus) and professes to hold the place of Christ on earth as Christ’s vicar (vicarius).”',
    verdict: 'Exposes the pattern of any religious figure claiming to act as Christ’s indispensable earthly vicar and defends the perspicuity of Scripture.',
    note: 'Demonstrates from Locus II & XVIII that every believer can understand the way of salvation in Scripture without an infallible Korean oracle.'
  }
};

export function witnessesForIds(ids = [], lang = 'es') {
  const map = lang === 'en' ? CONCILIOS_WITNESSES_EN : CONCILIOS_WITNESSES;
  return ids.map(id => map[id] || CONCILIOS_WITNESSES[id]).filter(Boolean);
}

export function witnessesForConcilioChapter(ids = [], lang = 'es') {
  return witnessesForIds(ids, lang);
}
