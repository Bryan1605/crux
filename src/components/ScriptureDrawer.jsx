import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { loadPassageData } from '../lib/bibleRefs';
import './ScriptureDrawer.css';

const TABS = [
  { id: 'paralelo', label: 'Paralelo' },
  { id: 'ntv', label: 'Español (NTV)' },
  { id: 'original', label: 'Original' }
];

function formatPassageHeading(ref) {
  if (ref.endChapter && ref.endVerse) {
    return `${ref.bookName} ${ref.chapter}:${ref.verses?.[0] || 1}–${ref.endChapter}:${ref.endVerse}`;
  }
  if (ref.endChapter) {
    return `${ref.bookName} ${ref.chapter}–${ref.endChapter} (mostrando cap. ${ref.chapter})`;
  }
  if (ref.verses?.length) {
    const first = ref.verses[0];
    const last = ref.verses[ref.verses.length - 1];
    return `${ref.bookName} ${ref.chapter}:${ref.verses.length > 1 ? `${first}–${last}` : first}`;
  }
  return `${ref.bookName} ${ref.chapter} (capítulo completo)`;
}

/**
 * Cajón lateral / modal exegético que muestra el texto bíblico real de cualquier
 * referencia bíblica pulsada en el estudio (NTV + Codex Sinaiticus griego o WLC hebreo).
 */
export default function ScriptureDrawer({ passageRef, onClose }) {
  const [mode, setMode] = useState('paralelo');
  const [state, setState] = useState({ status: 'idle', data: null, error: null });
  const [expandedChapter, setExpandedChapter] = useState(false);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!passageRef) return;
    let alive = true;
    setExpandedChapter(false);
    setState({ status: 'loading', data: null, error: null });
    loadPassageData(passageRef)
      .then(data => {
        if (alive) setState({ status: 'ready', data, error: null });
      })
      .catch(err => {
        if (alive) setState({ status: 'error', data: null, error: err?.message || 'No se pudo cargar el pasaje.' });
      });
    return () => {
      alive = false;
    };
  }, [passageRef]);

  useEffect(() => {
    if (!passageRef) return undefined;
    closeBtnRef.current?.focus();
    const onKey = e => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [passageRef, onClose]);

  if (!passageRef) return null;

  const { data } = state;
  const allItems = data?.items || [];
  const isFullChapter = !passageRef.verses;
  const visibleItems = isFullChapter && !expandedChapter ? allItems.slice(0, 12) : allItems;
  const exegesisHref = data?.book?.testament === 'AT' && !data?.hasGreek
    ? `/biblia/hebreo?libro=${passageRef.bookId}&cap=${passageRef.chapter}`
    : `/exegesis?libro=${passageRef.bookId}&cap=${passageRef.chapter}`;
  const ntvHref = `/biblia/ntv?libro=${passageRef.bookId}&cap=${passageRef.chapter}`;

  return (
    <div
      className="teo-drawer-backdrop"
      role="presentation"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        className="teo-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="teo-drawer-title"
      >
        <div className="teo-drawer__head">
          <div>
            <h2 id="teo-drawer-title" className="teo-drawer__title">
              {formatPassageHeading(passageRef)}
            </h2>
            {data && (
              <p className="teo-drawer__meta">
                {data.hasNtv ? 'NTV' : 'Sin NTV'}
                {data.hasGreek ? ' · Codex Sinaiticus (griego koiné)' : ''}
                {data.hasHebrew ? ' · WLC / OSHB (hebreo/arameo)' : ''}
              </p>
            )}
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="teo-drawer__close"
            onClick={onClose}
            aria-label="Cerrar visor bíblico"
          >
            ✕
          </button>
        </div>

        <div className="teo-drawer__tabs" role="tablist" aria-label="Vista del pasaje">
          {TABS.map(tab => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mode === tab.id}
              className={`teo-drawer__tab ${mode === tab.id ? 'is-active' : ''}`}
              onClick={() => setMode(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="teo-drawer__body">
          {state.status === 'loading' && (
            <p className="teo-drawer__status">Abriendo testigos textuales…</p>
          )}

          {state.status === 'error' && (
            <p className="teo-drawer__status teo-drawer__status--err">{state.error}</p>
          )}

          {state.status === 'ready' && data && visibleItems.length === 0 && (
            <p className="teo-drawer__status">
              No se encontró este rango exacto en el archivo local del libro. Puedes abrir el capítulo completo en los lectores enlazados abajo.
            </p>
          )}

          {state.status === 'ready' && data && visibleItems.length > 0 && (
            <>
              {data.notice && <p className="teo-drawer__notice">{data.notice}</p>}
              <ol className={`teo-drawer__verses teo-drawer__verses--${mode}`}>
                {visibleItems.map((item, idx) => (
                  <li key={`${item.label || item.n}-${idx}`} className="teo-drawer__verse">
                    <span className="teo-drawer__vnum">{item.label || item.n}</span>
                    {(mode === 'paralelo' || mode === 'ntv') && (
                      <div className="teo-drawer__ntv">
                        {item.ntv || <span className="teo-drawer__muted">Sin texto NTV en esta entrada.</span>}
                      </div>
                    )}
                    {(mode === 'paralelo' || mode === 'original') && (
                      <div className="teo-drawer__orig">
                        {item.grc && (
                          <p className="teo-drawer__greek" lang="el">
                            {item.grc}
                          </p>
                        )}
                        {item.heb && (
                          <p className="teo-drawer__hebrew" lang="he" dir="rtl">
                            {item.heb}
                          </p>
                        )}
                        {!item.grc && !item.heb && (
                          <p className="teo-drawer__muted">
                            Este capítulo no se conserva en la transcripción digital del Codex.
                          </p>
                        )}
                      </div>
                    )}
                  </li>
                ))}
              </ol>

              {isFullChapter && allItems.length > 12 && !expandedChapter && (
                <button
                  type="button"
                  className="teo-drawer__more"
                  onClick={() => setExpandedChapter(true)}
                >
                  Mostrar los {allItems.length - 12} versículos restantes
                </button>
              )}
            </>
          )}
        </div>

        <footer className="teo-drawer__foot">
          <div className="teo-drawer__links">
            <Link to={ntvHref} className="teo-drawer__link">
              Leer en Biblia NTV →
            </Link>
            <Link to={exegesisHref} className="teo-drawer__link">
              {data?.book?.testament === 'AT' && !data?.hasGreek
                ? 'Abrir en Hebreo WLC →'
                : 'Abrir en Lectura Paralela →'}
            </Link>
          </div>
          <p className="teo-drawer__credit">
            Texto NTV © Tyndale House Foundation · Griego: Codex Sinaiticus Project (CC BY-NC-SA 3.0)
          </p>
        </footer>
      </aside>
    </div>
  );
}
