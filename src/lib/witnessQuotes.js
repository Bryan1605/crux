import { CONCILIOS_WITNESSES } from '../data/conciliosWitnesses';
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
    match: /\b(?:ignacio(?:\s+de\s+antioqu[ií]a)?|a\s+los\s+magnesios|a\s+los\s+filadelfios|magn\.|filad\.|philad\.)\b/i
  },
  {
    id: 'bernabe',
    match: /\b(?:ep[ií]stola\s+de\s+bernab[eé]|bernab[eé]\s+\d)\b/i
  },
  {
    id: 'diogneto',
    match: /\b(?:diogneto)\b/i
  },
  {
    id: 'justino',
    match: /\b(?:justino(?:\s+m[aá]rtir)?|primera\s+apolog[ií]a|1\s*apol\.|di[aá]logo\s+con\s+trif[oó]n)\b/i
  },
  {
    id: 'ireneo',
    match: /\b(?:ireneo(?:\s+de\s+lyon)?|contra\s+(?:las\s+)?herej[ií]as|adversus\s+haereses|adv\.\s*haer\.)\b/i
  },
  {
    id: 'tertuliano',
    match: /\b(?:tertuliano|apologeticum|de\s+pudicitia|adversus\s+judaeos|adv\.\s*jud\.|de\s+praescriptione|prescripci[oó]n)\b/i
  },
  {
    id: 'eusebio',
    match: /\b(?:eusebio(?:\s+de\s+cesarea)?|viena\s+y\s+lyon|m[aá]rtir\s+b[ií]blis|historia\s+eclesi[aá]stica)\b/i
  },
  {
    id: 'crisostomo',
    match: /\b(?:cris[oó]stomo|homil[ií]as\s+sobre\s+(?:los\s+)?hechos)\b/i
  },
  {
    id: 'agustin',
    match: /\b(?:agust[ií]n(?:\s+de\s+hipona)?|contra\s+fausto|de\s+civitate\s+dei|in\s+psal\.)\b/i
  },
  {
    id: 'josefo',
    match: /\b(?:flavio\s+josefo|antig[üu]edades\s+jud[ií]as)\b/i
  },
  {
    id: 'filon',
    match: /\b(?:fil[oó]n\s+de\s+alejandr[ií]a|specialibus\s+legibus)\b/i
  }
];

function detectWitness(text) {
  if (!text) return null;
  for (const rule of AUTHOR_RULES) {
    if (rule.match.test(text)) {
      return CONCILIOS_WITNESSES[rule.id] || null;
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
 */
export function enhanceAuthorQuotes(rootElement) {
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
    const witness = detectWitness(tail) || detectWitness(head);
    if (!witness) continue;

    // No envolver bloques que sean citas bíblicas directas tipo "**Gálatas 1:6-9 (NTV)**"
    if (/^\s*(?:Hechos|G[aá]latas|Romanos|Marcos|Mateo|Lucas|Juan|Hebreos|Colosenses|Deuteronomio|Lev[ií]tico|Isa[ií]as|Ezequiel)\s+\d/i.test(head)) {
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
