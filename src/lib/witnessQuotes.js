import { CONCILIOS_WITNESSES, CONCILIOS_WITNESSES_EN } from '../data/conciliosWitnesses';
import { assetUrl } from './assets';

/**
 * Reglas de detección para transformar citas en bloque (`<blockquote>`) que
 * atribuyen explícitamente una cita a un testigo histórico, Padre de la Iglesia
 * o teólogo reformado registrado en `CONCILIOS_WITNESSES`.
 */
const AUTHOR_RULES = [
  {
    id: 'turrettini',
    match: /\b(?:turrettini|turretini|disputatio\s+(?:octava|xxv|septima)|institutio\s+theologiae)\b/i
  },
  {
    id: 'didaje',
    match: /\b(?:didaj[eé]|didach[eé])\b/i
  },
  {
    id: 'ignacio',
    match: /\b(?:ignacio(?:\s+de\s+antioqu[ií]a)?|ignatius(?:\s+of\s+antioch)?|a\s+los\s+magnesios|to\s+the\s+magnesians|to\s+the\s+smyrnaeans|to\s+polycarp|a\s+los\s+filadelfios|a\s+los\s+esmirnios|carta\s+a\s+policarpo|magn\.|filad\.|philad\.)\b/i
  },
  {
    id: 'bernabe',
    match: /\b(?:ep[ií]stola\s+de\s+bernab[eé]|bernab[eé]\s+\d|epistle\s+of\s+barnabas)\b/i
  },
  {
    id: 'diogneto',
    match: /\b(?:diogneto|diognetus)\b/i
  },
  {
    id: 'justino',
    match: /\b(?:justino(?:\s+m[aá]rtir)?|justin(?:\s+martyr)?|primera\s+apolog[ií]a|first\s+apology|1\s*apol\.|di[aá]logo\s+con\s+trif[oó]n|dialogue\s+with\s+trypho)\b/i
  },
  {
    id: 'ireneo',
    match: /\b(?:ireneo(?:\s+de\s+lyon)?|irenaeus(?:\s+of\s+lyons)?|contra\s+(?:las\s+)?herej[ií]as|against\s+heresies|adversus\s+haereses|adv\.\s*haer\.)\b/i
  },
  {
    id: 'tertuliano',
    match: /\b(?:tertuliano|tertullian|apologeticum|de\s+pudicitia|adversus\s+judaeos|adv\.\s*jud\.|de\s+praescriptione|prescripci[oó]n|prescription\s+against)\b/i
  },
  {
    id: 'eusebio',
    match: /\b(?:eusebio(?:\s+de\s+cesarea)?|eusebius(?:\s+of\s+caesarea)?|viena\s+y\s+lyon|m[aá]rtir\s+b[ií]blis|historia\s+eclesi[aá]stica|ecclesiastical\s+history)\b/i
  },
  {
    id: 'crisostomo',
    match: /\b(?:cris[oó]stomo|chrysostom|homil[ií]as\s+sobre|homilies\s+on)\b/i
  },
  {
    id: 'agustin',
    match: /\b(?:agust[ií]n(?:\s+de\s+hipona)?|augustine(?:\s+of\s+hippo)?|contra\s+fausto|against\s+faustus|de\s+civitate\s+dei|city\s+of\s+god|in\s+psal\.)\b/i
  },
  {
    id: 'josefo',
    match: /\b(?:flavio\s+josefo|flavius\s+josephus|josephus|antig[üu]edades\s+jud[ií]as|antiquities)\b/i
  },
  {
    id: 'filon',
    match: /\b(?:fil[oó]n\s+de\s+alejandr[ií]a|philo(?:\s+of\s+alexandria)?|specialibus\s+legibus)\b/i
  }
];

function detectWitness(text, lang = 'es') {
  if (!text) return null;
  const map = lang === 'en' ? CONCILIOS_WITNESSES_EN : CONCILIOS_WITNESSES;
  for (const rule of AUTHOR_RULES) {
    if (rule.match.test(text)) {
      return map[rule.id] || CONCILIOS_WITNESSES[rule.id] || null;
    }
  }
  return null;
}

/**
 * Recorre los `<blockquote>` de un documento HTML ya parseado y envuelve los
 * que citan a un testigo histórico/patrístico/reformado registrado en una
 * tarjeta editorial con retrato (`.witness-quote-card`), sin alterar el Markdown
 * original ni el round-trip de `/admin`.
 *
 * @param {ParentNode} rootElement
 * @param {{ lang?: 'es'|'en' }} [options]
 */
export function enhanceAuthorQuotes(rootElement, { lang = 'es' } = {}) {
  if (!rootElement || typeof rootElement.querySelectorAll !== 'function') return;
  const doc = rootElement.ownerDocument;
  if (!doc) return;

  const quotes = [...rootElement.querySelectorAll('blockquote')];
  for (const bq of quotes) {
    if (bq.closest('.witness-quote-card') || bq.classList.contains('con-thesis')) continue;
    const rawText = (bq.textContent || '').replace(/\s+/g, ' ').trim();
    if (!rawText) continue;

    // Prioriza coincidencia en la atribución final (últimos 140 caracteres) o al inicio;
    // evita capturar notas editoriales breves que solo mencionen a muchos autores juntos.
    const tail = rawText.slice(-160);
    const head = rawText.slice(0, 90);
    const witness = detectWitness(tail, lang) || detectWitness(head, lang);
    if (!witness) continue;

    // No envolver bloques que sean citas bíblicas directas tipo "**Gálatas 1:6-9 (NTV)**" o "**2 Corinthians 4:2 (WEB)**"
    if (
      /^\s*(?:[1-3]\s+)?(?:Hechos|Acts|G[aá]latas|Galatians|Romanos|Romans|Corintios|Corinthians|Efesios|Ephesians|Colosenses|Colossians|Marcos|Mark|Mateo|Matthew|Lucas|Luke|Juan|John|Hebreos|Hebrews|Deuteronomio|Deuteronomy|Lev[ií]tico|Leviticus|Isa[ií]as|Isaiah|Ezequiel|Ezekiel|Timoteo|Timothy|Pedro|Peter|Judas|Jude|Apocalipsis|Revelation)\s+\d/i.test(
        head
      )
    ) {
      continue;
    }

    const figure = doc.createElement('figure');
    figure.className = 'witness-quote-card';
    figure.dataset.witness = witness.id;

    const media = doc.createElement('div');
    media.className = 'witness-quote-card__media';
    if (witness.portrait) {
      const img = doc.createElement('img');
      img.src = assetUrl(witness.portrait);
      img.alt = witness.alt || witness.name;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.width = 96;
      img.height = 128;
      media.appendChild(img);
    } else {
      const mono = doc.createElement('div');
      mono.className = 'witness-quote-card__monogram';
      mono.setAttribute('aria-label', witness.alt || witness.name);
      mono.textContent = witness.monogram || witness.name.slice(0, 2).toUpperCase();
      media.appendChild(mono);
    }

    const body = doc.createElement('div');
    body.className = 'witness-quote-card__body';

    const header = doc.createElement('figcaption');
    header.className = 'witness-quote-card__head';

    const nameSpan = doc.createElement('span');
    nameSpan.className = 'witness-quote-card__name';
    nameSpan.textContent = witness.name;

    const metaSpan = doc.createElement('span');
    metaSpan.className = 'witness-quote-card__meta';
    metaSpan.textContent = [witness.era, witness.dates].filter(Boolean).join(' · ');

    header.appendChild(nameSpan);
    header.appendChild(metaSpan);

    bq.classList.add('witness-quote-card__quote');

    const parent = bq.parentNode;
    if (!parent) continue;
    parent.insertBefore(figure, bq);
    body.appendChild(header);
    body.appendChild(bq);
    figure.appendChild(media);
    figure.appendChild(body);
  }
}
