import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { EN_BOOK_NAMES, loadPassageData } from '../lib/bibleRefs';
import './ScriptureDrawer.css';

const TABS = {
  es: [
    { id: 'paralelo', label: 'Paralelo' },
    { id: 'ntv', label: 'Español (NTV)' },
    { id: 'original', label: 'Original' }
  ],
  en: [
    { id: 'paralelo', label: 'Parallel' },
    { id: 'ntv', label: 'English (WEB)' },
    { id: 'original', label: 'Original' }
  ]
};

function formatPassageHeading(ref, lang = 'es') {
  const bookLabel = lang === 'en' ? EN_BOOK_NAMES[ref.bookId] || ref.bookName : ref.bookName;
  if (ref.endChapter && ref.endVerse) {
    return `${bookLabel} ${ref.chapter}:${ref.verses?.[0] || 1}–${ref.endChapter}:${ref.endVerse}`;
  }
  if (ref.endChapter) {
    return lang === 'en'
      ? `${bookLabel} ${ref.chapter}–${ref.endChapter} (showing ch. ${ref.chapter})`
      : `${bookLabel} ${ref.chapter}–${ref.endChapter} (mostrando cap. ${ref.chapter})`;
  }
  if (ref.verses?.length) {
    const first = ref.verses[0];
    const last = ref.verses[ref.verses.length - 1];
    return `${bookLabel} ${ref.chapter}:${ref.verses.length > 1 ? `${first}–${last}` : first}`;
  }
  return lang === 'en' ? `${bookLabel} ${ref.chapter} (full chapter)` : `${bookLabel} ${ref.chapter} (capítulo completo)`;
}

/**
 * Cajón lateral / modal exegético que muestra el texto bíblico real de cualquier
 * referencia bíblica pulsada en el estudio (NTV/WEB + Codex Sinaiticus griego o WLC hebreo).
 */
export default function ScriptureDrawer({ passageRef, onClose, lang = 'es' }) {
  const isEn = lang === 'en';
  const [mode, setMode] = useState('paralelo');
  const [state, setState] = useState({ status: 'idle', data: null, error: null });
  const [expandedChapter, setExpandedChapter] = useState(false);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!passageRef) return;
    let alive = true;
    setExpandedChapter(false);
    setState({ status: 'loading', data: null, error: null });
    loadPassageData(passageRef, { lang })
      .then(data => {
        if (alive) setState({ status: 'ready', data, error: null });
      })
      .catch(err => {
        if (alive) {
          setState({
            status: 'error',
            data: null,
            error: err?.message || (isEn ? 'Could not load passage.' : 'No se pudo cargar el pasaje.')
          });
        }
      });
    return () => {
      alive = false;
    };
  }, [passageRef, lang, isEn]);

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
  const transHref = isEn
    ? `/en/bible/?book=${passageRef.bookId}&ch=${passageRef.chapter}`
    : `/biblia/ntv?libro=${passageRef.bookId}&cap=${passageRef.chapter}`;
  const tabs = TABS[lang] || TABS.es;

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
              {formatPassageHeading(passageRef, lang)}
            </h2>
            {data && (
              <p className="teo-drawer__meta">
                {isEn
                  ? data.hasNtv ? 'WEB (Public Domain)' : 'No WEB text'
                  : data.hasNtv ? 'NTV' : 'Sin NTV'}
                {data.hasGreek ? (isEn ? ' · Codex Sinaiticus (Koine Greek)' : ' · Codex Sinaiticus (griego koiné)') : ''}
                {data.hasHebrew ? (isEn ? ' · WLC / OSHB (Hebrew/Aramaic)' : ' · WLC / OSHB (hebreo/arameo)') : ''}
              </p>
            )}
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="teo-drawer__close"
            onClick={onClose}
            aria-label={isEn ? 'Close Scripture viewer' : 'Cerrar visor bíblico'}
          >
            ✕
          </button>
        </div>

        <div className="teo-drawer__tabs" role="tablist" aria-label={isEn ? 'Passage view' : 'Vista del pasaje'}>
          {tabs.map(tab => (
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
            <p className="teo-drawer__status">
              {isEn ? 'Loading textual witnesses…' : 'Abriendo testigos textuales…'}
            </p>
          )}

          {state.status === 'error' && (
            <p className="teo-drawer__status teo-drawer__status--err">{state.error}</p>
          )}

          {state.status === 'ready' && data && visibleItems.length === 0 && (
            <p className="teo-drawer__status">
              {isEn
                ? 'This exact verse range was not found in the local book file. Open the full chapter in the readers linked below.'
                : 'No se encontró este rango exacto en el archivo local del libro. Puedes abrir el capítulo completo en los lectores enlazados abajo.'}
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
                        {item.ntv || (
                          <span className="teo-drawer__muted">
                            {isEn ? 'No WEB text for this entry.' : 'Sin texto NTV en esta entrada.'}
                          </span>
                        )}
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
                            {isEn
                              ? 'This chapter is not preserved in the digital Codex Sinaiticus transcription.'
                              : 'Este capítulo no se conserva en la transcripción digital del Codex.'}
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
                  {isEn
                    ? `Show remaining ${allItems.length - 12} verses`
                    : `Mostrar los ${allItems.length - 12} versículos restantes`}
                </button>
              )}
            </>
          )}
        </div>

        <footer className="teo-drawer__foot">
          <div className="teo-drawer__links">
            <Link to={transHref} className="teo-drawer__link">
              {isEn ? 'Read in WEB Bible →' : 'Leer en Biblia NTV →'}
            </Link>
            <Link to={exegesisHref} className="teo-drawer__link">
              {data?.book?.testament === 'AT' && !data?.hasGreek
                ? isEn ? 'Open in Hebrew WLC →' : 'Abrir en Hebreo WLC →'
                : isEn ? 'Open in Parallel Reader (ES) →' : 'Abrir en Lectura Paralela →'}
            </Link>
          </div>
          <p className="teo-drawer__credit">
            {isEn
              ? 'World English Bible (Public Domain) · Greek: Codex Sinaiticus Project (CC BY-NC-SA 3.0)'
              : 'Texto NTV © Tyndale House Foundation · Griego: Codex Sinaiticus Project (CC BY-NC-SA 3.0)'}
          </p>
        </footer>
      </aside>
    </div>
  );
}
