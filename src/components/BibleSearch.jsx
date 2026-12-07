import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { CODEX_EXTRA_BOOKS, NT_BOOKS, OT_BOOKS, refLabel } from '../data/exegesis';
import { recordsFromIndex, runSearch, snippet } from '../lib/bibleSearch';
import { loadSearchIndex } from '../lib/exegesisTexts';

import './BibleSearch.css';

const MIN_CHARS = 3;
const TESTAMENT_LABEL = {
  es: { AT: 'Antiguo Testamento', NT: 'Nuevo Testamento' },
  en: { AT: 'Old Testament', NT: 'New Testament' }
};
const AT_SEARCH_BOOKS = [...OT_BOOKS, ...CODEX_EXTRA_BOOKS];

const COPY = {
  es: {
    placeholder: 'Buscar por palabras…',
    clear: 'Borrar la búsqueda',
    searchIn: s => `Buscar en ${s}`,
    allScope: t => `Todo el ${t}`,
    verse: 'versículo',
    verses: 'versículos',
    noResults: 'Sin resultados para',
    inWord: 'en',
    theWord: 'el',
    preparing: 'Preparando el índice…',
    searchAll: t => `Buscar en todo el ${t}`,
    searchOther: t => `Buscar en el ${t}`,
    searchAlso: t => `Buscar también en el ${t}`,
    showing: (shown, total) => `Se muestran los primeros ${shown} de ${total}.`
  },
  en: {
    placeholder: 'Search by words…',
    clear: 'Clear search',
    searchIn: s => `Search in ${s}`,
    allScope: t => `All of the ${t}`,
    verse: 'verse',
    verses: 'verses',
    noResults: 'No results for',
    inWord: 'in',
    theWord: 'the',
    preparing: 'Preparing index…',
    searchAll: t => `Search all of the ${t}`,
    searchOther: t => `Search the ${t}`,
    searchAlso: t => `Also search the ${t}`,
    showing: (shown, total) => `Showing the first ${shown} of ${total}.`
  }
};

/**
 * Buscador por palabras compartido por los lectores (`/biblia/ntv` y
 * `/exegesis`).
 *
 * Busca primero en los registros que la página ya tiene en memoria (el libro
 * abierto) y, si no hay suerte, ofrece ampliar la búsqueda a todo el testamento
 * del libro abierto. Los índices del AT y del NT están partidos: solo se
 * descarga el que hace falta, y desde el pie se puede saltar al otro.
 *
 * @param {{
 *   localRecords: Array<object>,
 *   scopeLabel: string,
 *   testament?: 'AT'|'NT',
 *   includeCodexOnly?: boolean,
 *   onPick: (record: object) => void,
 *   id?: string,
 *   compact?: boolean
 * }} props
 */
export default function BibleSearch({
  localRecords,
  scopeLabel,
  testament = 'NT',
  includeCodexOnly = false,
  onPick,
  id = 'bsearch',
  compact = false,
  lang = 'es',
  loadGlobalIndex = loadSearchIndex,
  booksByTestament = null,
  formatRef = null
}) {
  const copy = COPY[lang === 'en' ? 'en' : 'es'];
  const tLabels = TESTAMENT_LABEL[lang === 'en' ? 'en' : 'es'];
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [global, setGlobal] = useState({ status: 'idle', records: [], testament: null });

  const wrapRef = useRef(null);
  const listRef = useRef(null);

  const useGlobal = global.status === 'ok';
  const scope = useGlobal ? global.records : localRecords;
  const globalTestament = global.testament || testament;
  const searching = query.trim().length >= MIN_CHARS;
  const { terms, hits, total } = useMemo(
    () => runSearch(scope, searching ? query : ''),
    [scope, query, searching]
  );

  const searchAll = useCallback(
    scopeId => {
      if (global.status === 'loading') return;
      if (global.status === 'ok' && global.testament === scopeId) return;
      setGlobal({ status: 'loading', records: [], testament: scopeId });
      const scopeBooks =
        booksByTestament?.[scopeId] ||
        (scopeId === 'AT'
          ? includeCodexOnly
            ? AT_SEARCH_BOOKS
            : OT_BOOKS
          : NT_BOOKS);
      loadGlobalIndex(scopeId)
        .then(index =>
          setGlobal({
            status: 'ok',
            records: recordsFromIndex(index, scopeBooks),
            testament: scopeId
          })
        )
        .catch(() => setGlobal({ status: 'error', records: [], testament: scopeId }));
    },
    [global.status, global.testament, includeCodexOnly, loadGlobalIndex, booksByTestament]
  );

  const pick = useCallback(
    record => {
      if (!record) return;
      onPick(record);
      setOpen(false);
      setQuery('');
    },
    [onPick]
  );

  const reset = useCallback(() => {
    setQuery('');
    setGlobal({ status: 'idle', records: [], testament: null });
    setActive(0);
  }, []);

  // Al cambiar de testamento (por ejemplo al abrir un libro del AT desde un
  // resultado) el índice global anterior deja de ser el ámbito correcto.
  useEffect(() => {
    setGlobal({ status: 'idle', records: [], testament: null });
    setActive(0);
  }, [testament]);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = event => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown, true);
    return () => document.removeEventListener('mousedown', onDown, true);
  }, [open]);

  // La opción activa se mantiene a la vista dentro de la lista.
  useEffect(() => {
    const list = listRef.current;
    const option = list?.children?.[active];
    if (!list || !option) return;
    const top = option.offsetTop;
    const bottom = top + option.offsetHeight;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
  }, [active, hits]);

  const onKeyDown = event => {
    if (event.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (!searching || !hits.length) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive(a => Math.min(hits.length - 1, a + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive(a => Math.max(0, a - 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      pick(hits[active]);
    }
  };

  const expanded = open && searching;

  return (
    <div className={`bsearch${compact ? ' bsearch--compact' : ''}`} ref={wrapRef}>
      <div className="bsearch__field">
        <span className="bsearch__icon" aria-hidden="true">
          ⌕
        </span>
        <input
          id={id}
          type="search"
          className="bsearch__input"
          placeholder={copy.placeholder}
          value={query}
          autoComplete="off"
          aria-label={copy.searchIn(scopeLabel)}
          onChange={event => {
            setQuery(event.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
        {query && (
          <button type="button" className="bsearch__clear" onClick={reset} aria-label={copy.clear}>
            ×
          </button>
        )}
      </div>

      {expanded && (
        <div className="bsearch__panel">
          <p className="bsearch__scope" aria-live="polite">
            <span>{useGlobal ? copy.allScope(tLabels[globalTestament]) : scopeLabel}</span>
            <span>
              {total} {total === 1 ? copy.verse : copy.verses}
            </span>
          </p>

          {hits.length === 0 ? (
            <div className="bsearch__empty">
              <p>
                {copy.noResults} <b>{terms.join(' · ') || query}</b> {copy.inWord}{' '}
                {useGlobal ? `${copy.theWord} ${tLabels[globalTestament]}` : scopeLabel}.
              </p>
              {!useGlobal && (
                <button
                  type="button"
                  className="bsearch__more"
                  onClick={() => searchAll(testament)}
                  disabled={global.status === 'loading'}
                >
                  {global.status === 'loading' ? copy.preparing : copy.searchAll(tLabels[testament])}
                </button>
              )}
              {useGlobal && (
                <button
                  type="button"
                  className="bsearch__more"
                  onClick={() => searchAll(globalTestament === 'AT' ? 'NT' : 'AT')}
                  disabled={global.status === 'loading'}
                >
                  {copy.searchOther(tLabels[globalTestament === 'AT' ? 'NT' : 'AT'])}
                </button>
              )}
            </div>
          ) : (
            <>
              <ul className="bsearch__list" ref={listRef}>
                {hits.map((hit, i) => (
                  <li key={`${hit.witness}.${hit.bookId}.${hit.chapter}.${hit.verse}`}>
                    <button
                      type="button"
                      className={`bsearch__hit${i === active ? ' is-active' : ''}`}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => pick(hit)}
                    >
                      <span className="bsearch__ref">
                        {formatRef
                          ? formatRef(hit.bookId, hit.chapter, hit.verse)
                          : refLabel(hit.bookId, hit.chapter, hit.verse)}
                      </span>
                      <span className={`bsearch__wit bsearch__wit--${hit.witness}`}>
                        {hit.witness === 'codex' ? 'Codex' : hit.witness === 'web' ? 'WEB' : 'NTV'}
                      </span>
                      <span className="bsearch__text">
                        {snippet(hit.text, query).map((seg, k) =>
                          seg.hit ? <mark key={k}>{seg.text}</mark> : <span key={k}>{seg.text}</span>
                        )}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              {!useGlobal ? (
                <button
                  type="button"
                  className="bsearch__more"
                  onClick={() => searchAll(testament)}
                  disabled={global.status === 'loading'}
                >
                  {global.status === 'loading' ? copy.preparing : copy.searchAll(tLabels[testament])}
                </button>
              ) : (
                <button
                  type="button"
                  className="bsearch__more"
                  onClick={() => searchAll(globalTestament === 'AT' ? 'NT' : 'AT')}
                  disabled={global.status === 'loading'}
                >
                  {copy.searchAlso(tLabels[globalTestament === 'AT' ? 'NT' : 'AT'])}
                </button>
              )}
              {useGlobal && total > hits.length && (
                <p className="bsearch__foot">{copy.showing(hits.length, total)}</p>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
