import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';

import autor from '../../content/autor.json';
import { assetUrl } from '../lib/assets';
import { BOOK_BY_ID, WITNESS_ATTRIBUTION, exegesisPath, hebreoPath, ntvPath, webPath } from '../data/exegesis';
import {
  FASCICULO_BY_SLUG,
  apologeticaSeo,
  fasciculoBloqueSeo,
  fasciculoDoctrinaSeo
} from '../lib/apologeticaSeo';
import AuthorByline from '../components/AuthorByline';
import Breadcrumb from '../components/Breadcrumb';
import JsonLd from '../components/JsonLd';
import {
  markBlockVisited,
  nextSuggestedBlock,
  readVisitedBlocks,
  toggleBlockVisited
} from '../lib/apologeticaProgress';
import { greekMarks, spanishMarks } from '../lib/claves';
import { splitOverline } from '../lib/greek';
import { ogImageForRoute } from '../lib/og';
import { AUTHOR_ID, articleSchema, breadcrumbSchema, faqPageSchema, pageGraphSchema } from '../lib/schema';
import { SITE_URL, useSeo, useSite } from '../lib/site';
import ApologeticaDoctrina from './ApologeticaDoctrina';
import NotFound from './NotFound';

import './Shincheonji.css';

/*
 * Plantilla común para los fascículos de apologética («Preguntas con la Biblia»):
 * cada pregunta trae el versículo completo en el griego del Codex Sinaiticus y
 * en la NTV/WEB, y la respuesta («Lo que dice el texto») se abre aparte para pensar
 * antes. Opcionalmente incluye una ruta doctrinal con citas literales.
 */

const DEFAULT_CHIPS = {
  es: ['Sin libros de nadie: solo el texto', 'Versículos completos, sin recortes', 'Puedes ver el manuscrito'],
  en: ['No extra-biblical books: only the text', 'Full verses, uncut', 'Verify the original manuscript']
};

const UI = {
  es: {
    crumbHome: 'Inicio',
    crumbApologetics: 'Apologética',
    quire: (q, f) => `cuaderno ${q} · f. ${f}`,
    grcOt: 'Griego · Septuaginta (Codex Sinaiticus)',
    grcNt: 'Griego · Codex Sinaiticus',
    codexMissing: 'El Codex Sinaiticus no conserva este pasaje.',
    otNote:
      'El Antiguo Testamento se escribió en hebreo; aquí se muestra su traducción griega antigua (Septuaginta). Puedes abrir el texto hebreo masorético (WLC / OSHB) abajo.',
    transCol: 'Español · NTV',
    readChapter: 'Leer el capítulo',
    viewExegesis: 'Ver en Exégesis',
    viewHebrew: 'Biblia Hebrea (WLC)',
    manuscript: 'Manuscrito',
    questionPrefix: 'Pregunta',
    think: '¿Qué responderías tú, con el texto delante?',
    keySummary: 'Lo que dice el texto',
    readAlso: 'Lee también:',
    copied: 'Enlace copiado',
    shareBtn: 'Compartir esta pregunta',
    navTopicsAria: 'Temas de las preguntas',
    questionsRange: (a, b) => `Preguntas ${a}–${b}`,
    chipsAria: 'Cómo está hecha esta página',
    howTitle: 'Qué vas a hacer aquí',
    step1Label: 'Lee la pregunta',
    step2Label: 'Lee el versículo',
    step2Body:
      'A un lado, el texto griego tal como se copió a mano hace más de 1.600 años; al otro, la traducción al español.',
    step3Label: 'Responde tú, y luego compara',
    step3Body: 'Piensa tu respuesta con el texto delante. Después abre «Lo que dice el texto» y compara.',
    bereaPre: 'Es lo que hacían los de Berea: «día tras día examinaban las Escrituras para ver si Pablo y Silas enseñaban la verdad» (',
    bereaRef: 'Hechos 17:11',
    bereaHref: 'Hechos 17:11',
    rulesTitle: 'Las reglas del examen',
    codexTitle: '¿Qué es el Codex Sinaiticus?',
    codexLeadBefore: 'Es uno de los manuscritos de la Biblia más antiguos que se conservan, y el más antiguo con el ',
    codexLeadStrong: 'Nuevo Testamento completo',
    codexLeadAfter: '. Lo copiaron a mano, en griego y sobre pergamino, a mediados del siglo IV.',
    fact1Dt: 's. IV',
    fact1Dd: 'copiado a mano',
    fact2Dt: 'Griego',
    fact2Dd: 'el idioma del Nuevo Testamento',
    fact3Dt: 'En línea',
    fact3Dd: 'cada página fotografiada',
    codexLinkBefore: 'Lo usamos para que veas que la traducción no cambia lo que dice el original: con el enlace «Manuscrito» abres la página del códice en ',
    codexLinkAfter: ' y la comparas tú.',
    legendTitle: 'Cómo leer el griego',
    legend1: 'Está escrito como en el manuscrito: sin tildes ni mayúsculas.',
    legendGod: 'Dios',
    legendJesus: 'Jesús',
    legendSpirit: 'Espíritu',
    legendSacraPrefix: 'Los nombres sagrados van abreviados con una raya encima:',
    legendSigmaBefore: 'La letra ',
    legendSigmaAfter: ' es la s griega (sigma).',
    legendOverlineBefore: 'Una raya sobre una sola letra es una abreviatura del copista: suele faltar una n (',
    legendOverlineAfter: ' = πάντα, «todos»).',
    legendDiaeresisBefore: 'Los dos puntos sobre la ',
    legendDiaeresisMid: ' o la ',
    legendDiaeresisAfter: ' son marcas de lectura del copista; no cambian la palabra.',
    tabsAria: 'Secciones de la página',
    sourcesTitle: 'Fuentes',
    codexSourceLead: 'Codex Sinaiticus:',
    codexSourceText: ' transcripción del ',
    codexSourceAfter:
      ', propiedad de la British Library, la Universidad de Leipzig, el Monasterio de Santa Catalina (Sinaí) y la Biblioteca Nacional de Rusia. Uso personal, educativo y no comercial, con atribución.',
    codexBoxSourceLead: 'Datos del recuadro «¿Qué es el Codex Sinaiticus?»:',
    codexBoxLinkText: '«About Codex Sinaiticus»',
    codexBoxConsulted: ' (consultado el 13 de noviembre de 2026).',
    bibleCreditLabel: 'NTV:',
    bibleCreditBody: ' Nueva Traducción Viviente. Las preguntas y las respuestas son de Crux',
    bibleCreditUpdated: d => ` (revisadas el ${d})`,
    backTop: 'Volver arriba',
    startBlock: id => `Empezar por el bloque ${id} →`,
    quotesCount: n => `${n} citas`,
    heroMeta: (total, blocksCount, trans) =>
      `${total} preguntas · ${blocksCount} bloques · Codex Sinaiticus (s. IV) ↔ ${trans}`,
    specimenAria: label => `Muestra viva: ${label}`,
    specimenTag: n => `Muestra · Pregunta ${n}`,
    openBlock: (id, a, b) => `Abrir bloque ${id} (${a}–${b}) →`,
    uncut: 'Sin recortes',
    subnavAria: name => `Navegación del examen · ${name}`,
    backToHub: '← Todas las preguntas (hub)',
    goToBlock: (id, a, b) => `Ir al bloque ${id} (${a}–${b}) →`,
    blockEyebrow: (id, total, a, b, prep) => `Bloque ${id} de ${total} · Preguntas ${a}–${b} ${prep}`,
    blockH1: (id, title, a, b, prep) => `${id}. ${title} — Preguntas ${a}–${b} ${prep}`,
    blockLead: (a, b, title, trans) =>
      `Preguntas ${a}–${b} sobre ${title}, respondidas solo con la Biblia en el griego del Codex Sinaiticus y en ${trans}, sin recortes.`,
    doctrinaEyebrow: name => `Análisis doctrinal · ${name}`,
    doctrinaFallbackLead: (parts, quotes, source) =>
      `Análisis documental en ${parts} temas y ${quotes} citas de ${source} contrastadas directamente con la Escritura y los credos históricos.`,
    folioHeading: (blocksCount, total) => `Los ${blocksCount} bloques de preguntas (1–${total})`,
    folioSub: trans =>
      `Cada bloque reúne preguntas verificables en el griego del Codex Sinaiticus y en ${trans}.`,
    progressAria: 'Progreso del examen',
    progressLabel: 'Tu recorrido',
    progressCount: (v, t) => `${v}/${t} bloques`,
    progressBarAria: 'Bloques visitados',
    startAt: id => `Empezar en ${id} →`,
    continueAt: id => `Continuar en ${id} →`,
    completed: 'Recorrido completo ✓',
    visitedTitle: 'Bloque visitado',
    visitedAria: 'Leído',
    readAction: 'Leer →',
    openDoctrinaBtn: (parts, quotes) => `Abrir los ${parts} temas y ${quotes} citas →`,
    quoteSpecimenAria: 'Cita documental de muestra',
    partLabel: (source, id) => `${source} · Parte ${id}`,
    markVisited: id => `Marcar bloque ${id} como leído`,
    unmarkVisited: id => `✓ Bloque ${id} marcado como leído (desmarcar)`,
    progressMeta: (v, t) => `${v}/${t} bloques en tu recorrido`,
    pagerAria: 'Bloque anterior y siguiente',
    prevBlockDir: '← Bloque anterior',
    nextBlockDir: 'Bloque siguiente →',
    indexDir: '← Índice',
    indexTitle: n => `Los ${n} bloques y muestra del manuscrito`,
    nextReadingDir: 'Siguiente lectura →',
    returnDir: 'Volver →',
    fascicleIndex: 'Índice del fascículo'
  },
  en: {
    crumbHome: 'Home',
    crumbApologetics: 'Apologetics',
    quire: (q, f) => `quire ${q} · f. ${f}`,
    grcOt: 'Greek · Septuagint (Codex Sinaiticus)',
    grcNt: 'Greek · Codex Sinaiticus',
    codexMissing: 'Codex Sinaiticus does not preserve this passage.',
    otNote:
      'The Old Testament was originally written in Hebrew; this is its ancient Greek translation (Septuagint). You can inspect the Hebrew text (WLC / OSHB) via the link below.',
    transCol: 'English · WEB',
    readChapter: 'Read chapter',
    viewExegesis: 'View in Exegesis',
    viewHebrew: 'Hebrew Bible (WLC)',
    manuscript: 'Manuscript',
    questionPrefix: 'Question',
    think: 'What would you answer, with the text in front of you?',
    keySummary: 'What the text says',
    readAlso: 'Read also:',
    copied: 'Link copied',
    shareBtn: 'Share this question',
    navTopicsAria: 'Question topics',
    questionsRange: (a, b) => `Questions ${a}–${b}`,
    chipsAria: 'How this page is built',
    howTitle: 'How to use this page',
    step1Label: 'Read the question',
    step2Label: 'Read the verse',
    step2Body:
      'On one side, the Greek text just as it was copied by hand over 1,600 years ago; on the other, the English translation.',
    step3Label: 'Answer first, then compare',
    step3Body: 'Think through your own answer with the text in front of you. Then open “What the text says” and compare.',
    bereaPre: 'Just like the Bereans, who “received the word with all readiness of mind, examining the Scriptures daily to see whether these things were so” (',
    bereaRef: 'Acts 17:11',
    bereaHref: 'Hechos 17:11',
    rulesTitle: 'Rules of the test',
    codexTitle: 'What is Codex Sinaiticus?',
    codexLeadBefore: 'It is one of the oldest surviving Bible manuscripts, and the oldest manuscript containing the ',
    codexLeadStrong: 'entire New Testament',
    codexLeadAfter: '. It was copied by hand, in Greek on parchment, in the mid-fourth century.',
    fact1Dt: '4th c.',
    fact1Dd: 'copied by hand',
    fact2Dt: 'Greek',
    fact2Dd: 'original NT language',
    fact3Dt: 'Online',
    fact3Dd: 'every page photographed',
    codexLinkBefore: 'We include it so you can see that translation does not change what the original says: with the “Manuscript” link you can open the codex page at ',
    codexLinkAfter: ' and verify it yourself.',
    legendTitle: 'How to read the Greek text',
    legend1: 'Written just as in the manuscript: no accents and no lowercase/uppercase distinctions.',
    legendGod: 'God',
    legendJesus: 'Jesus',
    legendSpirit: 'Spirit',
    legendSacraPrefix: 'Sacred names (nomina sacra) are abbreviated with an overline:',
    legendSigmaBefore: 'The letter ',
    legendSigmaAfter: ' is the lunate Greek s (sigma).',
    legendOverlineBefore: 'An overline over a single letter marks a scribal abbreviation, usually an omitted n (',
    legendOverlineAfter: ' = πάντα, “all”).',
    legendDiaeresisBefore: 'Two dots above ',
    legendDiaeresisMid: ' or ',
    legendDiaeresisAfter: ' are scribal reading marks (diaeresis); they do not change the word.',
    tabsAria: 'Page sections',
    sourcesTitle: 'Sources',
    codexSourceLead: 'Codex Sinaiticus:',
    codexSourceText: ' transcription from the ',
    codexSourceAfter:
      ', held by the British Library, Leipzig University Library, St Catherine’s Monastery (Sinai), and the National Library of Russia. Personal, educational, non-commercial use with attribution.',
    codexBoxSourceLead: 'Data in the “What is Codex Sinaiticus?” box:',
    codexBoxLinkText: '“About Codex Sinaiticus”',
    codexBoxConsulted: ' (accessed November 13, 2026).',
    bibleCreditLabel: 'WEB:',
    bibleCreditBody: ' World English Bible (public domain). Questions and answers by Crux',
    bibleCreditUpdated: d => ` (updated ${d})`,
    backTop: 'Back to top',
    startBlock: id => `Start with Block ${id} →`,
    quotesCount: n => `${n} quotes`,
    heroMeta: (total, blocksCount, trans) =>
      `${total} questions · ${blocksCount} blocks · Codex Sinaiticus (4th c.) ↔ ${trans}`,
    specimenAria: label => `Live sample: ${label}`,
    specimenTag: n => `Sample · Question ${n}`,
    openBlock: (id, a, b) => `Open Block ${id} (${a}–${b}) →`,
    uncut: 'Uncut',
    subnavAria: name => `Test navigation · ${name}`,
    backToHub: '← All questions (hub)',
    goToBlock: (id, a, b) => `Go to Block ${id} (${a}–${b}) →`,
    blockEyebrow: (id, total, a, b, prep) => `Block ${id} of ${total} · Questions ${a}–${b} ${prep}`,
    blockH1: (id, title, a, b, prep) => `${id}. ${title} — Questions ${a}–${b} ${prep}`,
    blockLead: (a, b, title, trans) =>
      `Questions ${a}–${b} on ${title}, answered only from Scripture in Codex Sinaiticus Greek and ${trans}, without cuts.`,
    doctrinaEyebrow: name => `Doctrinal analysis · ${name}`,
    doctrinaFallbackLead: (parts, quotes, source) =>
      `Documentary analysis across ${parts} topics and ${quotes} quotes from ${source}, examined directly against Scripture and historic Christian creeds.`,
    folioHeading: (blocksCount, total) => `All ${blocksCount} question blocks (1–${total})`,
    folioSub: trans => `Each block gathers questions verifiable in Codex Sinaiticus Greek and in ${trans}.`,
    progressAria: 'Reading progress',
    progressLabel: 'Your progress',
    progressCount: (v, t) => `${v}/${t} blocks`,
    progressBarAria: 'Visited blocks',
    startAt: id => `Start at ${id} →`,
    continueAt: id => `Continue at ${id} →`,
    completed: 'All blocks complete ✓',
    visitedTitle: 'Block visited',
    visitedAria: 'Read',
    readAction: 'Read →',
    openDoctrinaBtn: (parts, quotes) => `Open all ${parts} topics & ${quotes} quotes →`,
    quoteSpecimenAria: 'Sample documentary quote',
    partLabel: (source, id) => `${source} · Part ${id}`,
    markVisited: id => `Mark Block ${id} as read`,
    unmarkVisited: id => `✓ Block ${id} marked as read (unmark)`,
    progressMeta: (v, t) => `${v}/${t} blocks in your progress`,
    pagerAria: 'Previous and next block',
    prevBlockDir: '← Previous block',
    nextBlockDir: 'Next block →',
    indexDir: '← Index',
    indexTitle: n => `All ${n} blocks & manuscript sample`,
    nextReadingDir: 'Next reading →',
    returnDir: 'Back →',
    fascicleIndex: 'Fascicle index'
  }
};

/** «76.2r» → «cuaderno 76 · f. 2r» / «quire 76 · f. 2r». */
const pageLabel = (page, ui) => {
  const m = /^(\d+)\.(\d+[rv])$/.exec(page || '');
  return m ? ui.quire(m[1], m[2]) : '';
};

/** Texto del Codex tal como se copió: nomina sacra con raya encima, sin las anclas del aparato. */
function GreekWord({ v }) {
  return splitOverline(v).map((part, j) =>
    part.overline ? (
      <span key={j} className="scj-ns">
        {part.text}
      </span>
    ) : (
      <span key={j}>{part.text}</span>
    )
  );
}

/**
 * Texto del Codex tal como se copió: nomina sacra con raya encima, sin las
 * anclas del aparato. Las palabras clave seguidas van en un solo <mark>.
 */
function Greek({ text, specs }) {
  const { tokens, marked } = greekMarks(text, specs);
  const words = tokens.map((t, i) => (t.k === 'w' ? i : -1)).filter(i => i >= 0);
  // Un espacio o signo entre dos palabras resaltadas también va dentro del resalte.
  const inMark = tokens.map((t, i) => {
    if (t.k === 'w') return marked.has(i);
    const prev = words.filter(w => w < i).pop();
    const next = words.find(w => w > i);
    return prev !== undefined && next !== undefined && marked.has(prev) && marked.has(next);
  });
  const out = [];
  let run = [];
  const flush = key => {
    if (run.length) out.push(<mark key={`m${key}`}>{run}</mark>);
    run = [];
  };
  tokens.forEach((t, i) => {
    if (t.k === 'sigil' || t.k === 'mark') return;
    const node = t.k === 'w' ? <GreekWord key={i} v={t.v} /> : <span key={i}>{t.v}</span>;
    if (inMark[i]) run.push(node);
    else {
      flush(i);
      out.push(node);
    }
  });
  flush('end');
  return out;
}

/** NTV o WEB con las frases clave resaltadas. */
function Spanish({ text, specs }) {
  return spanishMarks(text, specs).parts.map((p, i) => (p.mark ? <mark key={i}>{p.text}</mark> : <span key={i}>{p.text}</span>));
}

/** Un pasaje: griego del Codex (o aviso) al lado de la NTV o WEB. */
function Passage({ r, clave, ui, lang }) {
  const book = BOOK_BY_ID.get(r.libro);
  const ot = book?.testament === 'AT';
  const g = r.codex ? { ...r, ...r.codex } : r;
  const grc = r.grc || [];
  const trans = r.web || r.ntv || [];
  const exgRef = r.esLabel || r.label;
  const facsimil =
    book?.codexNo && grc.length
      ? `https://www.codexsinaiticus.org/en/manuscript.aspx?book=${book.codexNo}&chapter=${g.cap}&verse=${g.desde}`
      : null;

  return (
    <div className="scj-pair">
      <div className="scj-col scj-col--grc" lang="grc">
        <p className="scj-lab">
          <span>{ot ? ui.grcOt : ui.grcNt}</span>
          <span>{r.pagina ? pageLabel(r.pagina, ui) : r.label}</span>
        </p>
        {grc.length > 0 ? (
          <p className="scj-grc">
            {grc.map(v => (
              <span key={v.n}>
                {grc.length > 1 && <sup>{v.n}</sup>}
                <Greek text={v.grc} specs={clave?.grc} />{' '}
              </span>
            ))}
          </p>
        ) : (
          <p className="scj-note">{ui.codexMissing}</p>
        )}
        {r.nota && <p className="scj-note">{r.nota}</p>}
        {ot && <p className="scj-note">{ui.otNote}</p>}
      </div>
      <div className="scj-col scj-col--es" lang={lang}>
        <p className="scj-lab">
          <span>{ui.transCol}</span>
          <span>{r.label}</span>
        </p>
        <p className="scj-es">
          {trans.map(v => (
            <span key={v.n}>
              {trans.length > 1 && <sup>{v.n}</sup>}
              <Spanish text={v.text} specs={clave?.en || clave?.es} />{' '}
            </span>
          ))}
        </p>
        <p className="scj-mini-links">
          <Link to={lang === 'en' ? webPath(exgRef) : ntvPath(exgRef)}>{ui.readChapter}</Link>
          {lang !== 'en' && <Link to={exegesisPath(exgRef)}>{ui.viewExegesis}</Link>}
          {ot && !book?.codexOnly && <Link to={hebreoPath(exgRef)}>{ui.viewHebrew}</Link>}
          {facsimil && (
            <a href={facsimil} target="_blank" rel="noopener noreferrer">
              {ui.manuscript} <span aria-hidden="true">↗</span>
            </a>
          )}
        </p>
      </div>
    </div>
  );
}

function Question({ p, claveLista, ui, lang }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}#p-${p.n}`;
    try {
      if (navigator.share) await navigator.share({ title: `${ui.questionPrefix} ${p.n}`, text: p.texto, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      }
    } catch {
      /* compartir cancelado */
    }
  };

  return (
    <article className="scj-q" id={`p-${p.n}`} aria-labelledby={`p-${p.n}-t`}>
      <div className="scj-q__head">
        <span className="scj-q__num" aria-hidden="true">
          {String(p.n).padStart(2, '0')}
        </span>
        <h3 className="scj-q__text" id={`p-${p.n}-t`}>
          <span className="sr-only">{ui.questionPrefix} {p.n}. </span>
          {p.texto}
        </h3>
      </div>

      {p.refs.map(r => (
        <Passage key={r.label} r={r} clave={claveLista?.find(c => c.ref === r.label)} ui={ui} lang={lang} />
      ))}

      <p className="scj-think">{ui.think}</p>
      <details className="scj-key">
        <summary>{ui.keySummary}</summary>
        <p>{p.clave}</p>
        {p.claveRefs.length > 0 && (
          <p className="scj-key__refs">
            {ui.readAlso}{' '}
            {p.claveRefs.map((r, i) => (
              <span key={r.label}>
                {i > 0 && ' · '}
                <Link to={lang === 'en' ? webPath(r.esLabel || r.label) : exegesisPath(r.esLabel || r.label)}>
                  {r.label}
                </Link>
              </span>
            ))}
          </p>
        )}
      </details>

      <div className="scj-q__foot">
        <button type="button" className="scj-chip" onClick={share}>
          {copied ? ui.copied : ui.shareBtn}
        </button>
      </div>
    </article>
  );
}

export default function ApologeticaFasciculo({
  slug,
  data,
  clavesData,
  doctrina = null,
  doctrinaMonografia = null,
  tratadoExtra = null,
  copy,
  lang = 'es',
  altLang = null,
  splitMode = false,
  bloqueParam = '',
  doctrinaRoute = false
}) {
  const site = useSite();
  const [params, setParams] = useSearchParams();
  const blocks = data.bloques || [];
  const totalQuestions =
    data.total ||
    blocks.reduce((acc, b) => acc + (b.preguntas?.length || 0), 0) ||
    100;

  const isSplitHub = splitMode && !bloqueParam && !doctrinaRoute;
  const isSplitBlock = splitMode && Boolean(bloqueParam);
  const isSplitDoctrina = splitMode && doctrinaRoute;
  const activeIndex = isSplitBlock
    ? blocks.findIndex(b => b.id.toLowerCase() === String(bloqueParam).toLowerCase())
    : -1;
  const activeBlock = activeIndex >= 0 ? blocks[activeIndex] : null;
  const invalidSplitBlock = isSplitBlock && !activeBlock;

  const fasc = FASCICULO_BY_SLUG.get(slug);
  const baseHubPath = fasc?.path || (lang === 'en' ? `/en/apologetics/${slug.replace(/-en$/, '')}` : `/apologetica/${slug}`);
  const qSeg = fasc?.questionsSegment || (lang === 'en' ? 'questions' : 'preguntas');
  const dSeg = fasc?.doctrineSegment || (lang === 'en' ? 'doctrine' : 'doctrina');
  const movementName = fasc?.movementName || copy.movementName || slug;
  const movementPrep = fasc?.movementPreposition || copy.movementPreposition || movementName;
  const transShort = fasc?.transShort || (lang === 'en' ? 'English (WEB)' : 'la NTV');
  const transColShort = fasc?.transColShort || (lang === 'en' ? 'WEB' : 'NTV');
  const docSourceLabel = fasc?.docSourceLabel || doctrina?.libro?.autor || movementName;
  const docHeading = copy.tabDoctrina || fasc?.doctrinaTitle || movementName;

  const baseSeo = apologeticaSeo(slug, site.marca.nombre);
  const seoMeta = isSplitDoctrina
    ? fasciculoDoctrinaSeo(fasc || slug)
    : activeBlock
      ? fasciculoBloqueSeo(fasc || slug, activeBlock)
      : baseSeo;

  const pubDate = fasc?.published || data.fuente?.actualizado || '';
  const updDate = data.fuente?.actualizado || fasc?.updated || pubDate;
  const pagePath = seoMeta.path || baseHubPath;
  const ogImg = seoMeta.ogImage || ogImageForRoute(pagePath);

  const ui = UI[lang] || UI.es;

  const crumbs = useMemo(() => {
    if (!splitMode) return null;
    const baseCrumbs = [
      { label: ui.crumbHome, to: '/' },
      { label: ui.crumbApologetics, to: '/estudio/?cat=06-apologetica' },
      { label: movementName, to: `${baseHubPath}/` }
    ];
    if (activeBlock) {
      return [...baseCrumbs, { label: `${activeBlock.id}. ${activeBlock.titulo}`, to: `${pagePath}/` }];
    }
    if (isSplitDoctrina) {
      return [...baseCrumbs, { label: docHeading, to: `${baseHubPath}/${dSeg}/` }];
    }
    return baseCrumbs;
  }, [splitMode, ui, movementName, baseHubPath, activeBlock, pagePath, isSplitDoctrina, docHeading, dSeg]);

  useSeo({ type: 'article', ...seoMeta, ogImage: ogImg, noIndex: invalidSplitBlock });
  const jsonLd = useMemo(() => {
    if (invalidSplitBlock) return null;
    const url = `${SITE_URL}${pagePath}/`;
    const extra = [
      articleSchema({
        titulo: seoMeta.title,
        descripcion: seoMeta.description,
        url,
        imagen: ogImg,
        publicado: pubDate,
        actualizado: updDate,
        autorId: AUTHOR_ID,
        inLanguage: lang
      })
    ];
    if (crumbs?.length) extra.push(breadcrumbSchema(crumbs, url));
    if (activeBlock?.preguntas?.length) {
      extra.push(faqPageSchema(activeBlock.preguntas, url, { inLanguage: lang }));
    }
    return pageGraphSchema({ site, autor, lang, extra });
  }, [invalidSplitBlock, site, lang, pagePath, seoMeta, ogImg, pubDate, updDate, crumbs, activeBlock]);

  const hasDoctrina = Boolean(doctrina || doctrinaMonografia);
  const vista = hasDoctrina && params.get('vista') === 'doctrina' ? 'doctrina' : 'preguntas';
  const claves = clavesData.claves || {};
  const chips = copy.chips || DEFAULT_CHIPS[lang] || DEFAULT_CHIPS.es;
  const [visitedBlocks, setVisitedBlocks] = useState(() => new Set());

  useEffect(() => {
    const prev = document.documentElement.lang;
    document.documentElement.lang = lang;
    return () => {
      document.documentElement.lang = prev || 'es';
    };
  }, [lang]);

  useEffect(() => {
    if (!splitMode) return undefined;
    const sync = () => {
      if (isSplitBlock && activeBlock) {
        setVisitedBlocks(new Set(markBlockVisited(slug, activeBlock.id)));
      } else {
        setVisitedBlocks(readVisitedBlocks(slug));
      }
    };
    sync();
    window.addEventListener('focus', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('focus', sync);
      window.removeEventListener('storage', sync);
    };
  }, [splitMode, isSplitBlock, activeBlock, slug]);

  const setVista = next => {
    const q = new URLSearchParams(params);
    if (next === 'doctrina') q.set('vista', 'doctrina');
    else q.delete('vista');
    setParams(q);
    const tabs = document.getElementById('scj-tabs');
    if (tabs && tabs.getBoundingClientRect().top < 0) tabs.scrollIntoView({ block: 'start' });
  };

  // Al entrar con #p-12, #bloque-III o #parte-II, ir allí cuando ya está pintado
  // (y abrir la pestaña que lo contiene).
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    if (!splitMode && hasDoctrina) {
      const enDoctrina = /^(parte-|preguntas-)/.test(id);
      if (enDoctrina !== (vista === 'doctrina')) {
        setVista(enDoctrina ? 'doctrina' : 'preguntas');
      }
    }
    const el = document.getElementById(id);
    if (el) window.setTimeout(() => el.scrollIntoView({ block: 'start' }), 80);
    // Solo al entrar en la página.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (isSplitHub && hasDoctrina && params.get('vista') === 'doctrina') {
    return <Navigate to={`${baseHubPath}/${dSeg}/`} replace />;
  }
  if (invalidSplitBlock) {
    return <NotFound />;
  }

  const keyNav = e => {
    if (!hasDoctrina) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = vista === 'preguntas' ? 'doctrina' : 'preguntas';
      setVista(next);
      document.getElementById(`scj-tab-${next}`)?.focus();
    }
  };

  const prevBlock = isSplitBlock && activeIndex > 0 ? blocks[activeIndex - 1] : null;
  const nextBlock =
    isSplitBlock && activeIndex >= 0 && activeIndex < blocks.length - 1 ? blocks[activeIndex + 1] : null;

  const firstBlock = blocks[0] || null;
  const specimenQ =
    (fasc?.specimenQuestion
      ? firstBlock?.preguntas?.find(q => q.n === fasc.specimenQuestion)
      : null) ||
    firstBlock?.preguntas?.find(q => q.refs?.some(r => r.grc?.length && (r.ntv?.length || r.web?.length))) ||
    firstBlock?.preguntas?.[0] ||
    null;
  const specimenRef =
    specimenQ?.refs?.find(r => r.grc?.length && (r.ntv?.length || r.web?.length)) ||
    specimenQ?.refs?.[0] ||
    null;
  const specimenRefIdx = specimenQ && specimenRef ? Math.max(0, specimenQ.refs.indexOf(specimenRef)) : 0;
  const specimenClave = specimenQ ? (claves[String(specimenQ.n)] || [])[specimenRefIdx] || null : null;
  const specimenGrc = specimenRef?.grc?.[0] || null;
  const specimenTrans = specimenRef?.ntv?.[0] || specimenRef?.web?.[0] || null;
  const specimenOt = specimenRef ? BOOK_BY_ID.get(specimenRef.libro)?.testament === 'AT' : false;

  const totalDoctrinaCitas = (doctrina?.partes || []).reduce(
    (n, p) => n + (p.lee || p.citas || []).length,
    0
  );
  const firstDocPart = doctrina?.partes?.[0] || null;
  const firstDocQuote = firstDocPart ? (firstDocPart.lee || firstDocPart.citas || [])[0] || null : null;

  const visitedCount = blocks.filter(b => visitedBlocks.has(b.id.toLowerCase())).length;
  const nextUnreadBlock = nextSuggestedBlock(blocks, visitedBlocks);
  const isCurrentVisited = activeBlock ? visitedBlocks.has(activeBlock.id.toLowerCase()) : false;
  const progressPct = blocks.length ? Math.round((visitedCount / blocks.length) * 100) : 0;

  const onToggleCurrentBlock = () => {
    if (!activeBlock) return;
    setVisitedBlocks(new Set(toggleBlockVisited(slug, activeBlock.id)));
  };

  const altFasc = fasc?.alternateSlug ? FASCICULO_BY_SLUG.get(fasc.alternateSlug) : null;
  const altHref = altLang
    ? altFasc
      ? isSplitBlock && activeBlock
        ? `${altFasc.path}/${altFasc.questionsSegment}/${activeBlock.id.toLowerCase()}/`
        : vista === 'doctrina' || isSplitDoctrina
          ? `${altFasc.path}/${altFasc.doctrineSegment}/`
          : `${altFasc.path}/`
      : vista === 'doctrina' || isSplitDoctrina
        ? `${altLang.to}?vista=doctrina`
        : altLang.to
    : null;

  const doctrinaSummary =
    copy.doctrinaLead ||
    ui.doctrinaFallbackLead((doctrina?.partes || []).length, totalDoctrinaCitas, docSourceLabel);

  const eyebrowText = activeBlock
    ? ui.blockEyebrow(activeBlock.id, blocks.length, activeBlock.desde, activeBlock.hasta, movementPrep)
    : isSplitDoctrina
      ? ui.doctrinaEyebrow(movementName)
      : copy.eyebrow;

  const leadText = activeBlock
    ? ui.blockLead(activeBlock.desde, activeBlock.hasta, activeBlock.titulo, transShort)
    : isSplitDoctrina
      ? doctrinaSummary
      : copy.lead;

  const preguntasContenido = !splitMode ? (
    <div className="scj-layout">
      <nav className="scj-side" aria-label={ui.navTopicsAria}>
        <ul>
          {blocks.map(b => (
            <li key={b.id}>
              <a href={`#bloque-${b.id}`}>
                <span>
                  {b.id}. {b.titulo}
                </span>
                <span className="scj-side__range">
                  {b.desde}–{b.hasta}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="scj-blocks">
        {blocks.map(b => (
          <section key={b.id} id={`bloque-${b.id}`} className="scj-block" aria-labelledby={`bloque-${b.id}-t`}>
            <h2 id={`bloque-${b.id}-t`}>
              {b.id}. {b.titulo}
            </h2>
            <p className="scj-block__count">{ui.questionsRange(b.desde, b.hasta)}</p>
            {b.preguntas.map(p => (
              <Question key={p.n} p={p} claveLista={claves[String(p.n)]} ui={ui} lang={lang} />
            ))}
          </section>
        ))}
      </div>
    </div>
  ) : null;

  const introCodexGrid = (extraClass = '') => (
    <div className={`scj-intro${extraClass ? ` ${extraClass}` : ''}`}>
      <section className="scj-card" aria-labelledby="scj-como">
        <h2 id="scj-como">{ui.howTitle}</h2>
        <ol className="scj-steps">
          <li>
            <span aria-hidden="true">1</span>
            <div>
              <strong>{ui.step1Label}</strong>
              {copy.step1}
            </div>
          </li>
          <li>
            <span aria-hidden="true">2</span>
            <div>
              <strong>{ui.step2Label}</strong>
              {ui.step2Body}
            </div>
          </li>
          <li>
            <span aria-hidden="true">3</span>
            <div>
              <strong>{ui.step3Label}</strong>
              {ui.step3Body}
            </div>
          </li>
        </ol>
        <p className="scj-berea">
          {ui.bereaPre}
          <Link to={lang === 'en' ? webPath(ui.bereaHref) : ntvPath(ui.bereaHref)}>{ui.bereaRef}</Link>).
        </p>
        {copy.bereaExtra}
        {data.reglas.length > 0 && (
          <div className="scj-rules">
            <h3>{ui.rulesTitle}</h3>
            <ol>
              {data.reglas.map(r => (
                <li key={r}>{r}</li>
              ))}
            </ol>
          </div>
        )}
      </section>

      <section className="scj-card scj-card--codex" aria-labelledby="scj-codex">
        <h2 id="scj-codex">{ui.codexTitle}</h2>
        <p>
          {ui.codexLeadBefore}
          <strong>{ui.codexLeadStrong}</strong>
          {ui.codexLeadAfter}
        </p>
        <dl className="scj-facts">
          <div>
            <dt>{ui.fact1Dt}</dt>
            <dd>{ui.fact1Dd}</dd>
          </div>
          <div>
            <dt>{ui.fact2Dt}</dt>
            <dd>{ui.fact2Dd}</dd>
          </div>
          <div>
            <dt>{ui.fact3Dt}</dt>
            <dd>{ui.fact3Dd}</dd>
          </div>
        </dl>
        <p>
          {ui.codexLinkBefore}
          <a href="https://www.codexsinaiticus.org/" target="_blank" rel="noopener noreferrer">
            codexsinaiticus.org
          </a>
          {ui.codexLinkAfter}
        </p>
        {isSplitHub ? (
          <details className="scj-legend-toggle">
            <summary>{ui.legendTitle}</summary>
            <div className="scj-legend">
              <ul>
                <li>{ui.legend1}</li>
                <li>
                  {ui.legendSacraPrefix}{' '}
                  <span lang="grc" className="scj-grc-inline">
                    <span className="scj-ns">θϲ</span>
                  </span>{' '}
                  = {ui.legendGod},{' '}
                  <span lang="grc" className="scj-grc-inline">
                    <span className="scj-ns">ιϲ</span>
                  </span>{' '}
                  = {ui.legendJesus},{' '}
                  <span lang="grc" className="scj-grc-inline">
                    <span className="scj-ns">πνα</span>
                  </span>{' '}
                  = {ui.legendSpirit}.
                </li>
                <li>
                  {ui.legendSigmaBefore}
                  <span lang="grc" className="scj-grc-inline">
                    ϲ
                  </span>
                  {ui.legendSigmaAfter}
                </li>
                <li>
                  {ui.legendOverlineBefore}
                  <span lang="grc" className="scj-grc-inline">
                    π<span className="scj-ns">α</span>τα
                  </span>
                  {ui.legendOverlineAfter}
                </li>
                <li>
                  {ui.legendDiaeresisBefore}
                  <span lang="grc" className="scj-grc-inline">
                    ι
                  </span>
                  {ui.legendDiaeresisMid}
                  <span lang="grc" className="scj-grc-inline">
                    υ
                  </span>{' '}
                  (
                  <span lang="grc" className="scj-grc-inline">
                    ϊ, ϋ
                  </span>
                  ){ui.legendDiaeresisAfter}
                </li>
              </ul>
            </div>
          </details>
        ) : (
          <div className="scj-legend">
            <h3>{ui.legendTitle}</h3>
            <ul>
              <li>{ui.legend1}</li>
              <li>
                {ui.legendSacraPrefix}{' '}
                <span lang="grc" className="scj-grc-inline">
                  <span className="scj-ns">θϲ</span>
                </span>{' '}
                = {ui.legendGod},{' '}
                <span lang="grc" className="scj-grc-inline">
                  <span className="scj-ns">ιϲ</span>
                </span>{' '}
                = {ui.legendJesus},{' '}
                <span lang="grc" className="scj-grc-inline">
                  <span className="scj-ns">πνα</span>
                </span>{' '}
                = {ui.legendSpirit}.
              </li>
              <li>
                {ui.legendSigmaBefore}
                <span lang="grc" className="scj-grc-inline">
                  ϲ
                </span>
                {ui.legendSigmaAfter}
              </li>
              <li>
                {ui.legendOverlineBefore}
                <span lang="grc" className="scj-grc-inline">
                  π<span className="scj-ns">α</span>τα
                </span>
                {ui.legendOverlineAfter}
              </li>
              <li>
                {ui.legendDiaeresisBefore}
                <span lang="grc" className="scj-grc-inline">
                  ι
                </span>
                {ui.legendDiaeresisMid}
                <span lang="grc" className="scj-grc-inline">
                  υ
                </span>{' '}
                (
                <span lang="grc" className="scj-grc-inline">
                  ϊ, ϋ
                </span>
                ){ui.legendDiaeresisAfter}
              </li>
            </ul>
          </div>
        )}
      </section>
    </div>
  );

  return (
    <main id="main" className={`scj-page${splitMode ? ' scj-page--folio' : ''}`} lang={lang}>
      <JsonLd data={jsonLd} />
      <header className={`scj-head${isSplitHub ? ' scj-head--hub' : ''}`}>
        <div className="container">
          {crumbs && <Breadcrumb items={crumbs} />}
          <div className="scj-head__top">
            <p className="eyebrow">{eyebrowText}</p>
            {altHref && (
              <nav className="scj-lang-group" aria-label={lang === 'en' ? 'Language' : 'Idioma'}>
                {lang === 'es' ? (
                  <span className="scj-lang-pill is-current" aria-current="page">ES</span>
                ) : (
                  <Link className="scj-lang-pill" to={altHref} hrefLang="es" title="Leer en español">
                    ES
                  </Link>
                )}
                <span aria-hidden="true" className="scj-lang-sep">|</span>
                {lang === 'en' ? (
                  <span className="scj-lang-pill is-current" aria-current="page">EN</span>
                ) : (
                  <Link className="scj-lang-pill" to={altHref} hrefLang="en" title="Read in English">
                    EN
                  </Link>
                )}
              </nav>
            )}
          </div>

          {isSplitHub ? (
            <div className="scj-hero-grid">
              <div className="scj-hero-copy">
                <h1>
                  {copy.h1Line1}{' '}
                  <br />
                  {copy.h1Line2}
                </h1>
                <p className="lead">{leadText}</p>
                <div className="scj-hero-actions">
                  {firstBlock && (
                    <Link
                      className="scj-cta-primary"
                      to={`${baseHubPath}/${qSeg}/${firstBlock.id.toLowerCase()}/`}
                    >
                      {ui.startBlock(firstBlock.id)}
                    </Link>
                  )}
                  {hasDoctrina && (
                    <Link className="scj-cta-secondary" to={`${baseHubPath}/${dSeg}/`}>
                      {doctrinaMonografia
                        ? `${docHeading} (${doctrinaMonografia.label})`
                        : `${docHeading} (${ui.quotesCount(totalDoctrinaCitas)})`}
                    </Link>
                  )}
                  {tratadoExtra && (
                    <Link className="scj-cta-secondary" to={tratadoExtra.to}>
                      {tratadoExtra.heroCta}
                    </Link>
                  )}
                </div>
                <div className="scj-hero-meta">
                  <span>{ui.heroMeta(totalQuestions, blocks.length, transColShort)}</span>
                  <AuthorByline published={pubDate} updated={updDate} lang={lang} />
                </div>
              </div>

              {(fasc?.cover || (specimenQ && specimenRef)) && (
                <div className="scj-hero-side">
                  {fasc?.cover && (
                    <figure className="scj-hub-art">
                      <img
                        src={assetUrl(fasc.cover)}
                        alt={(fasc.coverAlt || movementName).slice(0, 125)}
                        loading="eager"
                        decoding="async"
                      />
                    </figure>
                  )}
                  {specimenQ && specimenRef && (
                    <aside className="scj-specimen" aria-label={ui.specimenAria(specimenRef.label)}>
                      <div className="scj-specimen__top">
                        <span>{ui.specimenTag(specimenQ.n)}</span>
                        <strong>{specimenRef.label}</strong>
                      </div>
                      <p className="scj-specimen__q">{specimenQ.texto}</p>
                      <div className="scj-specimen__pair">
                        {specimenGrc && (
                          <div className="scj-specimen__col" lang="grc">
                            <span className="scj-specimen__lab">{specimenOt ? ui.grcOt : ui.grcNt}</span>
                            <p className="scj-specimen__grc">
                              <Greek text={specimenGrc.grc} specs={specimenClave?.grc} />
                            </p>
                          </div>
                        )}
                        {specimenTrans && (
                          <div className="scj-specimen__col" lang={lang}>
                            <span className="scj-specimen__lab">{ui.transCol}</span>
                            <p className="scj-specimen__es">
                              <Spanish text={specimenTrans.text} specs={specimenClave?.en || specimenClave?.es} />
                            </p>
                          </div>
                        )}
                      </div>
                      {firstBlock && (
                        <div className="scj-specimen__foot">
                          <Link
                            className="scj-specimen__link"
                            to={`${baseHubPath}/${qSeg}/${firstBlock.id.toLowerCase()}/`}
                          >
                            {ui.openBlock(firstBlock.id, firstBlock.desde, firstBlock.hasta)}
                          </Link>
                          <span>{ui.uncut}</span>
                        </div>
                      )}
                    </aside>
                  )}
                </div>
              )}
            </div>
          ) : (
            <>
              {activeBlock ? (
                <h1>
                  {ui.blockH1(activeBlock.id, activeBlock.titulo, activeBlock.desde, activeBlock.hasta, movementPrep)}
                </h1>
              ) : isSplitDoctrina ? (
                <h1>{docHeading}</h1>
              ) : (
                <h1>
                  {copy.h1Line1}{' '}
                  <br />
                  {copy.h1Line2}
                </h1>
              )}
              <p className="lead">{leadText}</p>
              <AuthorByline published={pubDate} updated={updDate} lang={lang} />
              {!splitMode && (
                <ul className="scj-chips" aria-label={ui.chipsAria}>
                  {chips.map(c => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              )}
              {(isSplitBlock || isSplitDoctrina) && (
                <nav className="scj-subnav" aria-label={ui.subnavAria(movementName)}>
                  <Link className="scj-chip" to={`${baseHubPath}/`}>
                    {ui.backToHub}
                  </Link>
                  {isSplitBlock && hasDoctrina && (
                    <Link className="scj-chip" to={`${baseHubPath}/${dSeg}/`}>
                      {docHeading}
                    </Link>
                  )}
                  {isSplitDoctrina && firstBlock && (
                    <Link
                      className="scj-chip"
                      to={`${baseHubPath}/${qSeg}/${firstBlock.id.toLowerCase()}/`}
                    >
                      {ui.goToBlock(firstBlock.id, firstBlock.desde, firstBlock.hasta)}
                    </Link>
                  )}
                  {tratadoExtra && (
                    <Link className="scj-chip" to={tratadoExtra.to}>
                      {tratadoExtra.chip}
                    </Link>
                  )}
                </nav>
              )}
            </>
          )}
        </div>
      </header>

      <div className="container">
        {!splitMode && introCodexGrid()}

        {isSplitHub ? (
          <>
            <section className="scj-folio-section" aria-labelledby="scj-index-t">
              <div className="scj-folio-head">
                <div className="scj-folio-head__copy">
                  <h2 id="scj-index-t">{ui.folioHeading(blocks.length, totalQuestions)}</h2>
                  <p className="scj-folio-sub">{ui.folioSub(transShort)}</p>
                </div>

                <div className="scj-progress-bar" aria-label={ui.progressAria}>
                  <div className="scj-progress-bar__info">
                    <div className="scj-progress-bar__labels">
                      <span>{ui.progressLabel}</span>
                      <strong>{ui.progressCount(visitedCount, blocks.length)}</strong>
                    </div>
                    <div
                      className="scj-progress-track"
                      role="progressbar"
                      aria-label={ui.progressBarAria}
                      aria-valuemin={0}
                      aria-valuemax={blocks.length}
                      aria-valuenow={visitedCount}
                    >
                      <div className="scj-progress-fill" style={{ width: `${progressPct}%` }} />
                    </div>
                  </div>
                  <Link
                    className="scj-progress-cta"
                    to={
                      nextUnreadBlock
                        ? `${baseHubPath}/${qSeg}/${nextUnreadBlock.id.toLowerCase()}/`
                        : hasDoctrina
                          ? `${baseHubPath}/${dSeg}/`
                          : `${baseHubPath}/${qSeg}/${blocks[0]?.id.toLowerCase() || 'i'}/`
                    }
                  >
                    {visitedCount === 0
                      ? ui.startAt(blocks[0]?.id || 'I')
                      : nextUnreadBlock
                        ? ui.continueAt(nextUnreadBlock.id)
                        : ui.completed}
                  </Link>
                </div>
              </div>

              <ol className="scj-folio-list">
                {blocks.map(b => {
                  const idLow = b.id.toLowerCase();
                  const isVisited = visitedBlocks.has(idLow);
                  const isNext = !isVisited && nextUnreadBlock?.id === b.id;
                  const verseRefs = [
                    ...new Set((b.preguntas || []).flatMap(q => (q.refs || []).map(r => r.label)).filter(Boolean))
                  ]
                    .slice(0, 2)
                    .join(' · ');
                  const hookText = b.preguntas?.[0]?.texto || '';
                  const hookQuote = lang === 'en' ? `“${hookText}”` : `«${hookText}»`;
                  return (
                    <li key={b.id} className="scj-folio-item">
                      <Link
                        className="scj-index__card scj-folio-row"
                        to={`${baseHubPath}/${qSeg}/${idLow}/`}
                        data-visited={isVisited ? 'true' : undefined}
                        data-next={isNext ? 'true' : undefined}
                      >
                        <span className="scj-folio-row__id">
                          {isVisited ? (
                            <span className="scj-folio-check" title={ui.visitedTitle} aria-label={ui.visitedAria}>
                              ✓
                            </span>
                          ) : isNext ? (
                            <span className="scj-folio-dot" aria-hidden="true" />
                          ) : (
                            <span className="scj-folio-pad" aria-hidden="true" />
                          )}
                          <span className="scj-folio-roman">{b.id}.</span>
                        </span>

                        <span className="scj-folio-row__main">
                          <strong className="scj-folio-title">{b.titulo}</strong>
                          <span className="scj-folio-meta">
                            {verseRefs ? `${verseRefs} · ` : ''}
                            {ui.questionsRange(b.desde, b.hasta)}
                          </span>
                        </span>

                        <span className="scj-folio-row__hook">{hookQuote}</span>

                        <span className="scj-folio-row__go">{ui.readAction}</span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </section>

            {hasDoctrina && (
              <section className="scj-doctrina-showcase" aria-labelledby="scj-doctrina-banner-t">
                <div className="scj-doctrina-showcase__copy">
                  <h2 id="scj-doctrina-banner-t">{docHeading}</h2>
                  <p>{doctrinaSummary}</p>
                  <Link className="scj-cta-secondary" to={`${baseHubPath}/${dSeg}/`}>
                    {doctrinaMonografia
                      ? `${doctrinaMonografia.cta || 'Abrir tratado doctrinal'} →`
                      : ui.openDoctrinaBtn((doctrina.partes || []).length, totalDoctrinaCitas)}
                  </Link>
                </div>

                {doctrinaMonografia?.quote ? (
                  <aside className="scj-quote-specimen" aria-label={ui.quoteSpecimenAria}>
                    <div className="scj-quote-specimen__top">
                      <span>{doctrinaMonografia.quote.fuente}</span>
                      <strong>{doctrinaMonografia.quote.pag}</strong>
                    </div>
                    <blockquote className="scj-quote-specimen__en">
                      «{doctrinaMonografia.quote.texto}»
                    </blockquote>
                    {doctrinaMonografia.quote.nota && (
                      <p className="scj-quote-specimen__es">{doctrinaMonografia.quote.nota}</p>
                    )}
                  </aside>
                ) : (
                  firstDocQuote && (() => {
                    const primaryQuote = firstDocQuote.en || firstDocQuote.es || '';
                    const qOpen = lang === 'en' || firstDocQuote.en ? '“' : '«';
                    const qClose = lang === 'en' || firstDocQuote.en ? '”' : '»';
                    return (
                      <aside className="scj-quote-specimen" aria-label={ui.quoteSpecimenAria}>
                        <div className="scj-quote-specimen__top">
                          <span>{ui.partLabel(docSourceLabel, firstDocPart.id)}</span>
                          <strong>
                            {firstDocQuote.paginas?.length > 1
                              ? `pp. ${firstDocQuote.paginas.join(', ')}`
                              : `p. ${firstDocQuote.paginas?.[0] || ''}`}
                          </strong>
                        </div>
                        <blockquote className="scj-quote-specimen__en">
                          {qOpen}
                          {primaryQuote}
                          {qClose}
                        </blockquote>
                        {lang !== 'en' && firstDocQuote.en && firstDocQuote.es && (
                          <p className="scj-quote-specimen__es">{firstDocQuote.es}</p>
                        )}
                      </aside>
                    );
                  })()
                )}
              </section>
            )}

            {tratadoExtra && (
              <section className="scj-doctrina-showcase" aria-labelledby="scj-tratado-banner-t">
                <div className="scj-doctrina-showcase__copy">
                  <h2 id="scj-tratado-banner-t">{tratadoExtra.title}</h2>
                  <p>{tratadoExtra.summary}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                    <Link className="scj-cta-secondary" to={tratadoExtra.to}>
                      {tratadoExtra.bannerCta}
                    </Link>
                    {tratadoExtra.fichaTo && (
                      <Link className="scj-cta-secondary" to={tratadoExtra.fichaTo}>
                        {tratadoExtra.fichaCta}
                      </Link>
                    )}
                  </div>
                </div>
              </section>
            )}

            {introCodexGrid('scj-intro--footer')}
          </>
        ) : isSplitBlock && activeBlock ? (
          <>
            <div id="scj-panel-preguntas" className="scj-layout">
              <nav className="scj-side" aria-label={ui.navTopicsAria}>
                <ul>
                  {blocks.map(b => {
                    const bVisited = visitedBlocks.has(b.id.toLowerCase());
                    return (
                      <li key={b.id}>
                        <Link
                          to={`${baseHubPath}/${qSeg}/${b.id.toLowerCase()}/`}
                          aria-current={b.id === activeBlock.id ? 'page' : undefined}
                        >
                          <span>
                            {b.id}. {b.titulo}
                          </span>
                          <span className="scj-side__range">
                            {bVisited && b.id !== activeBlock.id ? '✓ ' : ''}
                            {b.desde}–{b.hasta}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <div className="scj-blocks">
                <section id={`bloque-${activeBlock.id}`} className="scj-block" aria-labelledby={`bloque-${activeBlock.id}-t`}>
                  <h2 id={`bloque-${activeBlock.id}-t`}>
                    {activeBlock.id}. {activeBlock.titulo}
                  </h2>
                  <p className="scj-block__count">{ui.questionsRange(activeBlock.desde, activeBlock.hasta)}</p>
                  {activeBlock.preguntas.map(p => (
                    <Question key={p.n} p={p} claveLista={claves[String(p.n)]} ui={ui} lang={lang} />
                  ))}
                </section>

                <div className="scj-block-progress">
                  <button
                    type="button"
                    className={`scj-chip${isCurrentVisited ? ' is-visited' : ''}`}
                    aria-pressed={isCurrentVisited}
                    onClick={onToggleCurrentBlock}
                  >
                    {isCurrentVisited ? ui.unmarkVisited(activeBlock.id) : ui.markVisited(activeBlock.id)}
                  </button>
                  <span className="scj-block-progress__meta">{ui.progressMeta(visitedCount, blocks.length)}</span>
                </div>
              </div>
            </div>

            <nav className="scj-pager" aria-label={ui.pagerAria}>
              {prevBlock ? (
                <Link
                  className="scj-pager__link"
                  to={`${baseHubPath}/${qSeg}/${prevBlock.id.toLowerCase()}/`}
                >
                  <span className="scj-pager__dir">{ui.prevBlockDir}</span>
                  <strong>
                    {prevBlock.id}. {prevBlock.titulo}
                  </strong>
                  <span className="scj-index__range">{ui.questionsRange(prevBlock.desde, prevBlock.hasta)}</span>
                </Link>
              ) : (
                <Link className="scj-pager__link" to={`${baseHubPath}/`}>
                  <span className="scj-pager__dir">{ui.indexDir}</span>
                  <strong>{ui.indexTitle(blocks.length)}</strong>
                </Link>
              )}

              {nextBlock ? (
                <Link
                  className="scj-pager__link scj-pager__link--next"
                  to={`${baseHubPath}/${qSeg}/${nextBlock.id.toLowerCase()}/`}
                >
                  <span className="scj-pager__dir">{ui.nextBlockDir}</span>
                  <strong>
                    {nextBlock.id}. {nextBlock.titulo}
                  </strong>
                  <span className="scj-index__range">{ui.questionsRange(nextBlock.desde, nextBlock.hasta)}</span>
                </Link>
              ) : hasDoctrina ? (
                <Link className="scj-pager__link scj-pager__link--next" to={`${baseHubPath}/${dSeg}/`}>
                  <span className="scj-pager__dir">{ui.nextReadingDir}</span>
                  <strong>{docHeading}</strong>
                </Link>
              ) : (
                <Link className="scj-pager__link scj-pager__link--next" to={`${baseHubPath}/`}>
                  <span className="scj-pager__dir">{ui.returnDir}</span>
                  <strong>{ui.fascicleIndex}</strong>
                </Link>
              )}
            </nav>
          </>
        ) : isSplitDoctrina && hasDoctrina ? (
          <>
            <div id="scj-panel-doctrina">
              <ApologeticaDoctrina doctrina={doctrina} lang={lang} />
            </div>
            {tratadoExtra && (
              <section className="scj-doctrina-showcase" aria-labelledby="scj-tratado-doc-banner">
                <div className="scj-doctrina-showcase__copy">
                  <h2 id="scj-tratado-doc-banner">{tratadoExtra.title}</h2>
                  <p>{tratadoExtra.summary}</p>
                  <Link className="scj-cta-secondary" to={tratadoExtra.to}>
                    {tratadoExtra.bannerCta}
                  </Link>
                </div>
              </section>
            )}
          </>
        ) : hasDoctrina ? (
          <>
            <div className="scj-tabs" id="scj-tabs" role="tablist" aria-label={ui.tabsAria}>
              {[
                ['preguntas', copy.tabPreguntas || '100 preguntas'],
                ['doctrina', docHeading]
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  id={`scj-tab-${id}`}
                  aria-selected={vista === id}
                  aria-controls={`scj-panel-${id}`}
                  tabIndex={vista === id ? 0 : -1}
                  onClick={() => setVista(id)}
                  onKeyDown={keyNav}
                >
                  {label}
                </button>
              ))}
            </div>

            <div role="tabpanel" id="scj-panel-doctrina" aria-labelledby="scj-tab-doctrina" hidden={vista !== 'doctrina'}>
              <ApologeticaDoctrina doctrina={doctrina} lang={lang} />
            </div>

            <div role="tabpanel" id="scj-panel-preguntas" aria-labelledby="scj-tab-preguntas" hidden={vista !== 'preguntas'}>
              {preguntasContenido}
            </div>
          </>
        ) : (
          <div id="scj-panel-preguntas">{preguntasContenido}</div>
        )}

        <footer className="scj-credits" id="fuentes">
          <h2>{ui.sourcesTitle}</h2>
          <p>
            <strong>{ui.codexSourceLead}</strong>
            {ui.codexSourceText}
            <a href="https://www.codexsinaiticus.org/" target="_blank" rel="noopener noreferrer">
              Codex Sinaiticus Project
            </a>
            {ui.codexSourceAfter}
          </p>
          <p className="scj-license">{WITNESS_ATTRIBUTION}</p>
          <p>
            <strong>{ui.codexBoxSourceLead}</strong> Codex Sinaiticus Project,{' '}
            <a
              href="https://www.codexsinaiticus.org/en/codex/default.aspx"
              target="_blank"
              rel="noopener noreferrer"
            >
              {ui.codexBoxLinkText}
            </a>
            {ui.codexBoxConsulted}
          </p>
          {copy.libroCredito}
          {copy.credosCredito}
          {copy.fuenteExtra}
          <p>
            <strong>{ui.bibleCreditLabel}</strong>
            {ui.bibleCreditBody}
            {data.fuente?.actualizado ? ui.bibleCreditUpdated(data.fuente.actualizado) : ''}.
          </p>
          <p>
            <a href="#main">{ui.backTop}</a>
          </p>
        </footer>
      </div>
    </main>
  );
}
