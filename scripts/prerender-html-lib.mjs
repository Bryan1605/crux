/**
 * Generadores de HTML semántico inicial (`<div id="root">...</div>`) para
 * `plugins/prerender.mjs` durante `npm run build`.
 *
 * El navegador sigue montando la SPA React (`createRoot` reemplaza `#root`), pero
 * los rastreadores sin JS y la primera ola de rastreo de Googlebot reciben el
 * contenido completo, los encabezados y todos los enlaces internos desde el HTML
 * estático sin esperar al renderizado JS.
 */
import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';

export const escapeHtml = value =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const withSlash = p => {
  const s = String(p || '/').trim();
  if (!s || s === '/') return '/';
  const [pathOnly, q] = s.split('?');
  const normalized = pathOnly.endsWith('/') ? pathOnly : `${pathOnly}/`;
  return q ? `${normalized}?${q}` : normalized;
};

const stripFrontmatter = md => String(md || '').replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---\r?\n*/, '');

const stripInlineMd = s => String(s || '').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');

export function renderHomePrerender({ site, destacado, teoIdx, apologetica = [], tratados = [], concilios = [] }) {
  const origen = site?.home?.origen || null;
  const blocks = [];

  blocks.push(
    `<header class="hero"><div class="container"><h1>Estudiar la Biblia desde el texto original, sin recortes</h1><p class="lead">${escapeHtml(
      site?.seo?.description || ''
    )}</p><nav aria-label="Secciones principales"><ul><li><a href="/estudio/">Fichas de estudio bíblico</a></li><li><a href="/apologetica/shincheonji/">100 preguntas a Shincheonji respondidas solo con la Biblia</a></li><li><a href="/apologetica/adventismo/">Adventismo: 100 preguntas solo con la Biblia</a></li><li><a href="/apologetica/dispensacionalismo/">Dispensacionalismo: 60 preguntas solo con la Biblia</a></li><li><a href="/apologetica/judaizantes/">Judaizantes y Raíces Hebreas: 100 preguntas con la Biblia</a></li><li><a href="/teologia/">Teología Sistemática del Preterismo Parcial</a></li><li><a href="/tratados/ley-de-cristo/">Tratado exegético: La Ley de Cristo</a></li><li><a href="/concilios/jerusalen/">Monografía: Concilio de Jerusalén</a></li><li><a href="/biblia/">Biblia Patrística</a></li><li><a href="/biblia/libros/">Los 73 libros de la Biblia y fuentes</a></li><li><a href="/exegesis/">Lectura paralela: Codex Sinaiticus y NTV</a></li><li><a href="/autor/">Sobre el autor y el método</a></li></ul></nav></div></header>`
  );

  if (apologetica.length) {
    const cards = apologetica
      .filter(a => a.href)
      .map(
        a =>
          `<article><h3><a href="${escapeHtml(withSlash(a.href))}">${escapeHtml(a.nombre)} — ${escapeHtml(
            a.cta || a.tag || ''
          )}</a></h3><p>${escapeHtml(a.desc || '')}</p></article>`
      )
      .join('');
    if (cards) {
      blocks.push(
        `<section class="section" aria-labelledby="apologetica-home-title"><div class="container"><h2 id="apologetica-home-title">Preguntas con la Biblia</h2>${cards}<p><a href="/estudio/06-apologetica--judaizantes/">Refutación bíblica a los judaizantes y Raíces Hebreas</a> · <a href="/estudio/?cat=06-apologetica">Todos los estudios de apologética</a></p></div></section>`
      );
    }
  }

  if (destacado) {
    const tituloDest = destacado.h1Busqueda || destacado.title;
    blocks.push(
      `<section class="section section--alt home-destacado" aria-labelledby="destacado-title"><div class="container"><div><p class="eyebrow">Lectura destacada de la semana</p><h2 id="destacado-title">${escapeHtml(
        tituloDest
      )}</h2><p class="lead">${escapeHtml(destacado.description || '')}</p></div><a href="/estudio/${escapeHtml(
        destacado.slug
      )}/">Leer estudio: ${escapeHtml(tituloDest)}</a></div></section>`
    );
  }

  if (teoIdx?.tomos?.length) {
    const tomoLinks = teoIdx.tomos
      .map(
        t =>
          `<li><a href="/teologia/?tomo=${escapeHtml(t.id)}">${escapeHtml(
            t.shortLabel || t.title
          )} (${t.chapterCount} capítulos)</a></li>`
      )
      .join('');
    blocks.push(
      `<section class="section teo-home" aria-labelledby="teologia-home-title"><div class="container"><h2 id="teologia-home-title">Teología Sistemática del Preterismo Parcial</h2><p class="lead">${
        teoIdx.totals?.volumes || 4
      } tomos y ${teoIdx.totals?.chapters || 47} capítulos de exégesis pactual.</p><ul>${tomoLinks}</ul><a href="/teologia/">Explorar los 4 tomos de Teología Sistemática</a></div></section>`
    );
  }

  if (tratados.length) {
    const tLinks = tratados
      .map(
        t =>
          `<li><a href="/tratados/${escapeHtml(t.id)}/">${escapeHtml(t.nombre)}</a> (${t.chapterCount} capítulos)</li>`
      )
      .join('');
    blocks.push(`<section class="section"><h2>Tratados Exegéticos</h2><ul>${tLinks}</ul></section>`);
  }

  if (concilios.length) {
    const cLinks = concilios
      .slice(0, 8)
      .map(c => `<li>${escapeHtml(c.nombre)} (${escapeHtml(c.anio_label || c.anio || '')})</li>`)
      .join('');
    blocks.push(
      `<section class="section"><h2>Concilios y herejías</h2><ul>${cLinks}</ul><p><a href="/concilios/">Ver todos los concilios</a> · <a href="/concilios/jerusalen/">Monografía del Concilio de Jerusalén</a></p></section>`
    );
  }

  if (origen) {
    const oriP = (origen.parrafos || []).map(p => `<p>${escapeHtml(p)}</p>`).join('');
    blocks.push(
      `<section class="section section--alt home-origen" aria-labelledby="origen-title"><div class="container"><h2 id="origen-title">${escapeHtml(
        origen.titulo || ''
      )}</h2>${oriP}<p><a href="/autor/">Sobre el autor y el método</a></p></div></section>`
    );
  }

  return `<main id="main" class="home">${blocks.join('')}</main>`;
}

export function renderFasciculoHubPrerender(f, fData, hubSeo) {
  const isEn = f.lang === 'en';
  const lang = f.lang || 'es';
  const bloques = fData?.bloques || [];
  const altPath = f.alternateSlug === 'shincheonji-en' ? '/en/apologetics/shincheonji/' : f.alternateSlug === 'shincheonji' ? '/apologetica/shincheonji/' : '';
  const hasDoc = Boolean(f.doctrinaFile || f.doctrinaMonografiaDir);
  const tratSeg = f.tratadoSegment || 'tratado';
  const tratUrl = f.tratadoMonografiaDir ? `${f.path}/${tratSeg}/` : '';
  const guideUrl = f.guideSegment ? `${f.path}/${f.guideSegment}/` : '';
  const extraLinks = [
    hasDoc ? `<a href="${escapeHtml(`${f.path}/${f.doctrineSegment}/`)}">${escapeHtml(f.doctrinaTitle)}</a>` : '',
    tratUrl
      ? `<a href="${escapeHtml(tratUrl)}">${
          isEn
            ? 'Full Apologetic Treatise (6 chapters &amp; 2 trifolds)'
            : 'Tratado apologético integral (6 capítulos y 2 trípticos)'
        }</a>`
      : '',
    guideUrl ? `<a href="${escapeHtml(guideUrl)}">Plain-Language Study Guide</a>` : '',
    altPath ? `<a href="${escapeHtml(altPath)}">${isEn ? 'Leer en español' : 'Read in English'}</a>` : ''
  ].filter(Boolean);
  const docLink = extraLinks.length ? `<p>${extraLinks.join(' · ')}</p>` : '';

  const blockSections = bloques
    .map(b => {
      const bSlug = String(b.id || '').toLowerCase();
      const bPath = `${f.path}/${f.questionsSegment}/${bSlug}/`;
      const qList = (b.preguntas || [])
        .map(q => {
          const refs = (q.refs || []).map(r => r.label).filter(Boolean).join(', ');
          const ans = q.clave ? ` — ${escapeHtml(q.clave)}` : '';
          const refText = refs ? ` (${escapeHtml(refs)})` : '';
          return `<li><strong>${escapeHtml(q.n)}. ${escapeHtml(q.texto)}</strong>${ans}${refText}</li>`;
        })
        .join('');
      return `<section aria-labelledby="blk-${escapeHtml(bSlug)}"><h2 id="blk-${escapeHtml(bSlug)}"><a href="${escapeHtml(
        bPath
      )}">${escapeHtml(b.id)}. ${escapeHtml(b.titulo)} (${escapeHtml(b.desde)}–${escapeHtml(
        b.hasta
      )})</a></h2><ol>${qList}</ol></section>`;
    })
    .join('');

  return `<main id="main" class="scj-page scj-page--folio" lang="${escapeHtml(
    lang
  )}"><header class="scj-head scj-head--hub"><div class="container"><h1>${escapeHtml(
    hubSeo.title
  )}</h1><p class="lead">${escapeHtml(hubSeo.description)}</p>${docLink}</div></header><div class="container">${blockSections}</div></main>`;
}

export function renderFasciculoBloquePrerender(f, fData, b, bloqueSeo) {
  const isEn = f.lang === 'en';
  const lang = f.lang || 'es';
  const bloques = fData?.bloques || [];
  const idx = bloques.findIndex(x => String(x.id) === String(b.id));
  const prev = idx > 0 ? bloques[idx - 1] : null;
  const next = idx >= 0 && idx < bloques.length - 1 ? bloques[idx + 1] : null;

  const tratSeg = f.tratadoSegment || 'tratado';
  const tratLink = f.tratadoMonografiaDir
    ? `<a href="${escapeHtml(`${f.path}/${tratSeg}/`)}">${
        isEn ? 'Full Apologetic Treatise' : 'Tratado apologético integral'
      }</a>`
    : '';

  const navLinks = [
    `<a href="${escapeHtml(`${f.path}/`)}">${escapeHtml(f.movementName)} — ${
      isEn ? 'All question blocks' : 'Todos los bloques'
    }</a>`,
    (f.doctrinaFile || f.doctrinaMonografiaDir)
      ? `<a href="${escapeHtml(`${f.path}/${f.doctrineSegment}/`)}">${escapeHtml(f.doctrinaTitle)}</a>`
      : '',
    tratLink,
    prev
      ? `<a href="${escapeHtml(`${f.path}/${f.questionsSegment}/${String(prev.id).toLowerCase()}/`)}">${
          isEn ? 'Previous:' : 'Anterior:'
        } ${escapeHtml(prev.id)}. ${escapeHtml(prev.titulo)}</a>`
      : '',
    next
      ? `<a href="${escapeHtml(`${f.path}/${f.questionsSegment}/${String(next.id).toLowerCase()}/`)}">${
          isEn ? 'Next:' : 'Siguiente:'
        } ${escapeHtml(next.id)}. ${escapeHtml(next.titulo)}</a>`
      : ''
  ]
    .filter(Boolean)
    .join(' · ');

  const questionsHtml = (b.preguntas || [])
    .map(q => {
      const passages = (q.refs || [])
        .map(r => {
          const verses = (r.ntv || r.web || []).map(v => `${v.n} ${v.text}`).join(' ');
          return verses
            ? `<p><strong>${escapeHtml(r.label)}:</strong> ${escapeHtml(verses)}</p>`
            : `<p><strong>${escapeHtml(r.label)}</strong></p>`;
        })
        .join('');
      const refs = (q.refs || []).map(r => r.label).filter(Boolean).join(', ');
      return `<article id="p-${escapeHtml(q.n)}"><h2>${escapeHtml(q.n)}. ${escapeHtml(
        q.texto
      )}</h2>${passages}<p><strong>${
        isEn ? 'What the text says:' : 'Lo que dice el texto:'
      }</strong> ${escapeHtml(q.clave || '')}${refs ? ` (${escapeHtml(refs)})` : ''}</p></article>`;
    })
    .join('');

  return `<main id="main" class="scj-page scj-page--folio" lang="${escapeHtml(
    lang
  )}"><header class="scj-head"><div class="container"><h1>${escapeHtml(
    bloqueSeo.title
  )}</h1><p class="lead">${escapeHtml(bloqueSeo.description)}</p><nav aria-label="${
    isEn ? 'Question navigation' : 'Navegación de bloques'
  }">${navLinks}</nav></div></header><div class="container">${questionsHtml}</div></main>`;
}

export function renderFasciculoDoctrinaPrerender(f, docData, docSeo) {
  const isEn = f.lang === 'en';
  const lang = f.lang || 'es';
  const partes = (docData?.partes || [])
    .map(p => {
      const quotes = (p.lee || p.citas || [])
        .map(q => {
          const text = q.es || q.en || '';
          const pags = Array.isArray(q.paginas) && q.paginas.length ? ` (p. ${q.paginas.join(', ')})` : '';
          return text ? `<blockquote><p>${escapeHtml(text)}${escapeHtml(pags)}</p></blockquote>` : '';
        })
        .join('');
      const sigPuntos = (p.significa?.puntos || []).map(pt => `<li>${escapeHtml(pt)}</li>`).join('');
      const signif = p.significa
        ? `<p>${escapeHtml(p.significa.texto || '')}</p>${sigPuntos ? `<ul>${sigPuntos}</ul>` : ''}`
        : '';
      const patList = (p.patristica?.citas || [])
        .map(c => `<li><strong>${escapeHtml(c.autor || '')}</strong>: ${escapeHtml(c.cita || '')}</li>`)
        .join('');
      const patHtml = patList ? `<h3>${escapeHtml(p.patristica.titulo || '')}</h3><ul>${patList}</ul>` : '';
      const bibCita = p.biblia?.cita
        ? `<p><strong>${escapeHtml(p.biblia.cita.ref)}:</strong> ${escapeHtml(p.biblia.cita.texto)}</p>`
        : '';
      const bibPuntos = (p.biblia?.puntos || [])
        .map(pt => `<li><strong>${escapeHtml(pt.ref || '')}:</strong> ${escapeHtml(pt.texto || '')}</li>`)
        .join('');
      const preguntas = (p.preguntas || [])
        .map(q => `<li><strong>${escapeHtml(q.texto || '')}</strong> (${escapeHtml(q.cita || q.ref || '')})</li>`)
        .join('');
      return `<section id="parte-${escapeHtml(p.id)}"><h2>${escapeHtml(p.id)}. ${escapeHtml(
        p.titulo
      )}</h2>${quotes}${signif}${patHtml}${bibCita}${bibPuntos ? `<ul>${bibPuntos}</ul>` : ''}${
        preguntas ? `<ol>${preguntas}</ol>` : ''
      }</section>`;
    })
    .join('');

  const tratSeg = f.tratadoSegment || 'tratado';
  const tratDocLink = f.tratadoMonografiaDir
    ? ` · <a href="${escapeHtml(`${f.path}/${tratSeg}/`)}">${
        isEn
          ? 'Full Apologetic Treatise (6 chapters &amp; 2 trifolds)'
          : 'Tratado apologético integral (6 capítulos y 2 trípticos)'
      }</a>`
    : '';

  return `<main id="main" class="scj-page scj-page--folio" lang="${escapeHtml(
    lang
  )}"><header class="scj-head"><div class="container"><h1>${escapeHtml(
    docSeo.title
  )}</h1><p class="lead">${escapeHtml(docSeo.description)}</p><p><a href="${escapeHtml(
    `${f.path}/`
  )}">${escapeHtml(isEn ? 'Back to the Bible questions' : 'Volver a las preguntas bíblicas')}</a>${tratDocLink}</p>${
    docData?.equidad ? `<p>${escapeHtml(docData.equidad)}</p>` : ''
  }</div></header><div class="container">${partes}</div></main>`;
}

export function renderFasciculoDoctrinaMonografiaIndexPrerender(f, monograph, docSeo, segment = f.doctrineSegment) {
  const isEn = f.lang === 'en';
  const lang = f.lang || 'es';
  const chaptersHtml = (monograph?.chapters || [])
    .map(
      c =>
        `<li><a href="${escapeHtml(`${f.path}/${segment}/${c.urlSlug}/`)}">${escapeHtml(
          `${c.code}. ${c.title}`
        )}</a> — ${escapeHtml(c.thesis || c.subtitle || '')}</li>`
    )
    .join('');
  const guideLink = f.guideSegment
    ? ` · <a href="${escapeHtml(`${f.path}/${f.guideSegment}/`)}">Plain-Language Study Guide</a>`
    : '';
  return `<main id="main" class="tr-page" lang="${escapeHtml(lang)}"><article class="container"><header><h1>${escapeHtml(
    monograph?.nombre || docSeo.title
  )}</h1><p class="lead">${escapeHtml(monograph?.summary || docSeo.description || '')}</p><p><a href="${escapeHtml(
    `${f.path}/`
  )}">${
    isEn
      ? `Open the ${escapeHtml(f.expectedCount || 100)} Bible questions`
      : `Abrir las ${escapeHtml(f.expectedCount || 100)} preguntas con la Biblia`
  }</a>${guideLink}</p></header><nav aria-label="${
    isEn ? 'Treatise chapters' : 'Capítulos del tratado doctrinal'
  }"><ol>${chaptersHtml}</ol></nav></article></main>`;
}

export function renderStudyPrerender(study, contentDir) {
  const file = path.join(contentDir, 'estudios', `${study.slug}.md`);
  const heading = study.h1Busqueda || study.title || study.slug;
  let bodyHtml = '';
  if (fs.existsSync(file)) {
    const raw = fs.readFileSync(file, 'utf8');
    const bodyMd = stripFrontmatter(raw);
    bodyHtml = marked.parse(bodyMd, { async: false });
  }
  return `<main id="main" class="study-detail"><article class="container"><header class="study-head"><h1>${escapeHtml(
    heading
  )}</h1><p class="lead">${escapeHtml(study.description || '')}</p><p><a href="/estudio/?cat=${escapeHtml(
    study.category
  )}">${escapeHtml(study.categoryLabel || 'Estudio')}</a></p></header><div class="study-prose">${bodyHtml}</div></article></main>`;
}

export function renderLibroPrerender(libro) {
  const sectionsHtml = (libro.sections || [])
    .map(s => {
      const text = String(s.body || '').replace(/\[(Texto|Estudio|Tradición|Fuente)\]\s*/g, '');
      return `<section id="${escapeHtml(s.id || '')}"><h2>${escapeHtml(s.title)}</h2><p>${escapeHtml(
        text
      )}</p></section>`;
    })
    .join('');
  const debatesHtml = (libro.debates || [])
    .map(d => {
      const pos = (d.positions || [])
        .map(p => `<p><strong>${escapeHtml(p.label)}:</strong> ${escapeHtml(p.body)}</p>`)
        .join('');
      return `<article><h3>${escapeHtml(d.question)}</h3>${pos}</article>`;
    })
    .join('');

  return `<main id="main" class="libro-page"><article class="container"><header><h1>${escapeHtml(
    libro.title
  )} (${escapeHtml(libro.abbr)})</h1><p class="lead">${escapeHtml(libro.summary || '')}</p><p>${escapeHtml(
    libro.language || ''
  )} · ${escapeHtml(libro.date?.composition || '')}</p><p><a href="/biblia/libros/">Todos los libros bíblicos</a> · <a href="/biblia/ntv/?libro=${escapeHtml(
    libro.id
  )}&cap=1">Leer en Biblia NTV</a> · <a href="/exegesis/">Lectura paralela Sinaiticus</a></p></header>${sectionsHtml}${
    debatesHtml ? `<section><h2>Debates académicos e interpretativos</h2>${debatesHtml}</section>` : ''
  }</article></main>`;
}

export function renderPersonajePrerender(p) {
  const bioHtml = (p.bio || []).map(par => `<p>${escapeHtml(par)}</p>`).join('');
  const tlHtml = (p.timeline || [])
    .map(item => `<li><strong>${escapeHtml(item.anio)}:</strong> ${escapeHtml(item.evento)}</li>`)
    .join('');
  const estudioLink = p.estudio
    ? `<p><a href="/estudio/${escapeHtml(p.estudio)}/">Leer ficha de estudio completa de ${escapeHtml(
        p.nombre
      )}</a></p>`
    : '';
  return `<main id="main" class="personaje-page"><article class="container"><header><h1>${escapeHtml(
    p.nombre
  )}</h1><p>${escapeHtml(p.rol || '')} · ${escapeHtml(p.epoca || '')}</p><p class="lead">${escapeHtml(
    p.resumen || ''
  )}</p>${estudioLink}</header>${bioHtml}${
    tlHtml ? `<section><h2>Cronología histórica</h2><ol>${tlHtml}</ol></section>` : ''
  }</article></main>`;
}

export function renderIndexPrerender({ heading, description, lang = 'es', paragraphs = [], sections = [] }) {
  const parasHtml = paragraphs.map(p => `<p>${escapeHtml(stripInlineMd(p))}</p>`).join('');
  const secsHtml = sections
    .map(sec => {
      const list = (sec.links || [])
        .map(
          l =>
            `<li><a href="${escapeHtml(withSlash(l.to))}">${escapeHtml(l.label)}</a>${
              l.desc ? ` — ${escapeHtml(l.desc)}` : ''
            }</li>`
        )
        .join('');
      return `<section>${sec.title ? `<h2>${escapeHtml(sec.title)}</h2>` : ''}${
        list ? `<ul>${list}</ul>` : ''
      }</section>`;
    })
    .join('');
  return `<main id="main" lang="${escapeHtml(lang)}"><div class="container"><header><h1>${escapeHtml(
    heading
  )}</h1><p class="lead">${escapeHtml(description || '')}</p>${parasHtml}</header>${secsHtml}</div></main>`;
}
