import { useEffect, useMemo, useState } from 'react';
import { cleanCodexText, cleanNtvText } from '../lib/bibleRefs';
import { loadWitnessBook } from '../lib/exegesisTexts';

const PERICOPE_UNITS = [
  {
    id: 'pregunta',
    label: '1. Pregunta y escenario',
    note: 'Las dos preguntas de los discípulos tras la profecía sobre las piedras del Templo (30 d. C.).',
    cols: [
      { id: 'mateo', title: 'Mateo 24:1–3', chapter: 24, from: 1, to: 3 },
      { id: 'marcos', title: 'Marcos 13:1–4', chapter: 13, from: 1, to: 4 },
      { id: 'lucas', title: 'Lucas 21:5–7', chapter: 21, from: 5, to: 7 }
    ]
  },
  {
    id: 'dolores',
    label: '2. Principio de dolores',
    note: 'Señales generales previas: falsos mesías, guerras, hambres y terremotos — «aún no es el fin».',
    cols: [
      { id: 'mateo', title: 'Mateo 24:4–8', chapter: 24, from: 4, to: 8 },
      { id: 'marcos', title: 'Marcos 13:5–8', chapter: 13, from: 5, to: 8 },
      { id: 'lucas', title: 'Lucas 21:8–11', chapter: 21, from: 8, to: 11 }
    ]
  },
  {
    id: 'testimonio',
    label: '3. Tribulación apostólica',
    note: 'Persecución ante sanedrines y gobernadores, apostasía interna y predicación al mundo romano (oikouménē).',
    cols: [
      { id: 'mateo', title: 'Mateo 24:9–14', chapter: 24, from: 9, to: 14 },
      { id: 'marcos', title: 'Marcos 13:9–13', chapter: 13, from: 9, to: 13 },
      { id: 'lucas', title: 'Lucas 21:12–19', chapter: 21, from: 12, to: 19 }
    ]
  },
  {
    id: 'rosetta',
    label: '4. Piedra de Rosetta (70 d. C.)',
    note: 'Lucas traduce el hebraísmo de Daniel («abominación desoladora») a audiencia gentil: Jerusalén rodeada de ejércitos.',
    cols: [
      { id: 'mateo', title: 'Mateo 24:15–22', chapter: 24, from: 15, to: 22 },
      { id: 'marcos', title: 'Marcos 13:14–20', chapter: 13, from: 14, to: 20 },
      { id: 'lucas', title: 'Lucas 21:20–24', chapter: 21, from: 20, to: 24 }
    ]
  },
  {
    id: 'generacion',
    label: '5. Juicio y «esta generación»',
    note: 'Lenguaje cósmico veterotestamentario (Is 13:10; Ez 32:7) y límite temporal taxativo en boca de Jesús.',
    cols: [
      { id: 'mateo', title: 'Mateo 24:29–35', chapter: 24, from: 29, to: 35 },
      { id: 'marcos', title: 'Marcos 13:24–31', chapter: 13, from: 24, to: 31 },
      { id: 'lucas', title: 'Lucas 21:25–33', chapter: 21, from: 25, to: 33 }
    ]
  },
  {
    id: 'bisagra',
    label: '6. Bisagra Perì dè',
    note: 'Contraste entre «todas estas cosas» (70 d. C., con señales previas) y «aquel día» (Parusía final sin fecha).',
    cols: [
      { id: 'mateo', title: 'Mateo 24:36–44', chapter: 24, from: 36, to: 44 },
      { id: 'marcos', title: 'Marcos 13:32–37', chapter: 13, from: 32, to: 37 },
      { id: 'lucas', title: 'Lucas 21:34–36', chapter: 21, from: 34, to: 36 }
    ]
  }
];

function defaultUnitForSlug(slug) {
  if (!slug) return 'rosetta';
  if (slug.startsWith('01')) return 'pregunta';
  if (slug.startsWith('02')) return 'dolores';
  if (slug.startsWith('03')) return 'rosetta';
  if (slug.startsWith('04')) return 'generacion';
  if (slug.startsWith('05')) return 'bisagra';
  return 'rosetta';
}

/**
 * Comparador sinóptico paralelo en vivo (Mateo 24 | Marcos 13 | Lucas 21) con alternancia
 * entre la NTV y el texto griego del Codex Sinaiticus.
 */
export default function SynopticComparator({ chapterSlug }) {
  const [unitId, setUnitId] = useState(() => defaultUnitForSlug(chapterSlug));
  const [lang, setLang] = useState('ntv');
  const [corpus, setCorpus] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setUnitId(defaultUnitForSlug(chapterSlug));
  }, [chapterSlug]);

  useEffect(() => {
    let alive = true;
    const witness = lang === 'codex' ? 'codex' : 'ntv';
    Promise.all([
      loadWitnessBook(witness, 'mateo'),
      loadWitnessBook(witness, 'marcos'),
      loadWitnessBook(witness, 'lucas')
    ])
      .then(([mateo, marcos, lucas]) => {
        if (alive) {
          setCorpus({ witness, books: { mateo, marcos, lucas } });
          setError(null);
        }
      })
      .catch(err => {
        if (alive) setError(err?.message || 'Error al cargar los evangelios sinópticos.');
      });
    return () => {
      alive = false;
    };
  }, [lang]);

  const activeUnit = useMemo(
    () => PERICOPE_UNITS.find(u => u.id === unitId) || PERICOPE_UNITS[3],
    [unitId]
  );

  return (
    <section className="teo-synoptic" aria-labelledby="teo-synoptic-title">
      <div className="teo-synoptic__head">
        <div>
          <h2 id="teo-synoptic-title" className="teo-synoptic__title">
            Comparador Sinóptico en Vivo
          </h2>
          <p className="teo-synoptic__subtitle">{activeUnit.note}</p>
        </div>
        <div className="teo-synoptic__lang" role="group" aria-label="Idioma del comparador">
          <button
            type="button"
            className={`teo-synoptic__lang-btn ${lang === 'ntv' ? 'is-active' : ''}`}
            aria-pressed={lang === 'ntv'}
            onClick={() => setLang('ntv')}
          >
            Español (NTV)
          </button>
          <button
            type="button"
            className={`teo-synoptic__lang-btn ${lang === 'codex' ? 'is-active' : ''}`}
            aria-pressed={lang === 'codex'}
            onClick={() => setLang('codex')}
          >
            Griego (Codex)
          </button>
        </div>
      </div>

      <div className="teo-synoptic__pills" role="tablist" aria-label="Perícopas paralelas">
        {PERICOPE_UNITS.map(unit => (
          <button
            key={unit.id}
            type="button"
            role="tab"
            aria-selected={unit.id === unitId}
            className={`teo-synoptic__pill ${unit.id === unitId ? 'is-active' : ''}`}
            onClick={() => setUnitId(unit.id)}
          >
            {unit.label}
          </button>
        ))}
      </div>

      {error && <p className="teo-synoptic__status">{error}</p>}

      {!corpus && !error && (
        <p className="teo-synoptic__status">Cargando textos paralelos de Mateo, Marcos y Lucas…</p>
      )}

      {corpus && (
        <div className="teo-synoptic__grid">
          {activeUnit.cols.map(col => {
            const book = corpus.books[col.id];
            const ch = book?.chapters?.find(c => c.num === col.chapter);
            const verses = (ch?.verses || []).filter(v => v.n >= col.from && v.n <= col.to);
            return (
              <article key={col.id} className="teo-synoptic__col">
                <header className="teo-synoptic__col-head">
                  <h3>{col.title}</h3>
                  <span className="teo-synoptic__badge">
                    {corpus.witness === 'codex' ? 'Sinaiticus' : 'NTV'}
                  </span>
                </header>
                <ol className="teo-synoptic__verses">
                  {verses.map(v => (
                    <li key={v.n} className="teo-synoptic__verse">
                      <span className="teo-synoptic__vnum">{v.n}</span>
                      <span
                        className={corpus.witness === 'codex' ? 'teo-synoptic__grc' : 'teo-synoptic__txt'}
                        lang={corpus.witness === 'codex' ? 'el' : 'es'}
                      >
                        {corpus.witness === 'codex' ? cleanCodexText(v.grc) : cleanNtvText(v.text)}
                      </span>
                    </li>
                  ))}
                </ol>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
