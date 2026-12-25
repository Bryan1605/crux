import { useEffect, useId, useMemo, useState } from 'react';

import { assetUrl } from '../../lib/assets';

import './ConcilioWitnessChamber.css';

const ERA_FILTERS = {
  es: [
    { id: 'all', label: 'Todos' },
    { id: 'siglo-1', label: 'Siglo I' },
    { id: 'apostolicos', label: 'Padres Apostólicos' },
    { id: 'siglos-2-3', label: 'Siglos II–III' },
    { id: 'siglos-4-5', label: 'Siglos IV–V' },
    { id: 'reforma', label: 'Reforma' }
  ],
  en: [
    { id: 'all', label: 'All' },
    { id: 'siglo-1', label: '1st Century' },
    { id: 'apostolicos', label: 'Apostolic Fathers' },
    { id: 'siglos-2-3', label: '2nd–3rd c.' },
    { id: 'siglos-4-5', label: '4th–5th c.' },
    { id: 'reforma', label: 'Reformation' }
  ]
};

const SESSION_INTERVAL_MS = 7000;

/**
 * Cámara interactiva del Concilio en sesión: presenta a los testigos históricos,
 * patrísticos y reformados dispuestos en hemiciclo cronológico con atril vivo,
 * filtro por época y recorrido guiado paso a paso.
 */
export default function ConcilioWitnessChamber({
  witnesses = [],
  lang = 'es',
  title = 'Cámara de Testigos en Sesión',
  subtitle = 'Recorre en orden cronológico las voces históricas, patrísticas y reformadas que atestiguan la libertad gentil de Hechos 15.',
  eyebrowLabel,
  verdictLabel
}) {
  const isEn = lang === 'en';
  const resolvedEyebrow = eyebrowLabel || (isEn ? 'Council in session' : 'Concilio en sesión');
  const resolvedVerdict = verdictLabel || (isEn ? 'Testimony before Scripture:' : 'Dictamen ante el Concilio:');
  const titleId = useId();
  const [era, setEra] = useState('all');
  const [activeId, setActiveId] = useState(() => witnesses[0]?.id || '');
  const [playing, setPlaying] = useState(false);

  const availableEras = useMemo(() => {
    const groups = new Set(witnesses.map(w => w.eraGroup).filter(Boolean));
    return (ERA_FILTERS[lang] || ERA_FILTERS.es).filter(f => f.id === 'all' || groups.has(f.id));
  }, [witnesses, lang]);

  const filtered = useMemo(() => {
    if (era === 'all') return witnesses;
    return witnesses.filter(w => w.eraGroup === era);
  }, [witnesses, era]);

  useEffect(() => {
    if (!filtered.length) return;
    if (!filtered.some(w => w.id === activeId)) {
      setActiveId(filtered[0].id);
    }
  }, [filtered, activeId]);

  useEffect(() => {
    if (!playing || filtered.length < 2) return undefined;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPlaying(false);
      return undefined;
    }
    const timer = window.setInterval(() => {
      setActiveId(prev => {
        const idx = filtered.findIndex(w => w.id === prev);
        const nextIdx = idx >= 0 ? (idx + 1) % filtered.length : 0;
        return filtered[nextIdx].id;
      });
    }, SESSION_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [playing, filtered]);

  if (!witnesses || !witnesses.length) return null;

  const activeIdx = Math.max(0, filtered.findIndex(w => w.id === activeId));
  const current = filtered[activeIdx] || filtered[0];

  const selectSeat = id => {
    setPlaying(false);
    setActiveId(id);
  };

  const stepSeat = delta => {
    if (!filtered.length) return;
    setPlaying(false);
    const nextIdx = (activeIdx + delta + filtered.length) % filtered.length;
    setActiveId(filtered[nextIdx].id);
  };

  const selectEra = nextEra => {
    setPlaying(false);
    setEra(nextEra);
  };

  return (
    <section className="chamber" aria-labelledby={titleId}>
      <header className="chamber__head">
        <div>
          <p className="chamber__eyebrow">
            <span className="chamber__pulse" aria-hidden="true" />
            {isEn
              ? `${resolvedEyebrow} · ${filtered.length} ${filtered.length === 1 ? 'witness' : 'witnesses'}`
              : `${resolvedEyebrow} · ${filtered.length} ${filtered.length === 1 ? 'testigo' : 'testigos'}`}
          </p>
          <h2 id={titleId} className="chamber__title">
            {title}
          </h2>
          <p className="chamber__subtitle">{subtitle}</p>
        </div>

        <div className="chamber__controls" role="group" aria-label={isEn ? 'Witness session controls' : 'Controles de sesión de testigos'}>
          <button
            type="button"
            className="chamber__btn"
            onClick={() => stepSeat(-1)}
            disabled={filtered.length < 2}
            aria-label={isEn ? 'Previous witness' : 'Testigo anterior'}
          >
            {isEn ? '← Previous' : '← Anterior'}
          </button>
          <button
            type="button"
            className={`chamber__btn chamber__btn--play${playing ? ' is-playing' : ''}`}
            onClick={() => setPlaying(p => !p)}
            disabled={filtered.length < 2}
            aria-pressed={playing}
          >
            {playing
              ? (isEn ? '⏸ Pause tour' : '⏸ Pausar sesión')
              : (isEn ? '▶ Auto-tour' : '▶ Recorrer sesión')}
          </button>
          <button
            type="button"
            className="chamber__btn"
            onClick={() => stepSeat(1)}
            disabled={filtered.length < 2}
            aria-label={isEn ? 'Next witness' : 'Siguiente testigo'}
          >
            {isEn ? 'Next →' : 'Siguiente →'}
          </button>
        </div>
      </header>

      {availableEras.length > 2 && (
        <div className="chamber__eras" role="group" aria-label={isEn ? 'Filter witnesses by era' : 'Filtrar testigos por época'}>
          {availableEras.map(item => (
            <button
              key={item.id}
              type="button"
              className={`chamber__era${era === item.id ? ' is-active' : ''}`}
              aria-pressed={era === item.id}
              onClick={() => selectEra(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      <div className="chamber__hemicycle" role="tablist" aria-label={isEn ? 'Witness seats' : 'Escaños de testigos'}>
        {filtered.map((w, idx) => {
          const isActive = w.id === current.id;
          const total = filtered.length;
          const norm = total > 1 ? idx / (total - 1) - 0.5 : 0;
          const arcLift = Math.round((0.25 - norm * norm) * 44);
          return (
            <button
              key={w.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`${titleId}-rostrum`}
              className={`chamber__seat${isActive ? ' is-active' : ''}`}
              style={{ '--seat-lift': `${arcLift}px` }}
              onClick={() => selectSeat(w.id)}
            >
              <span className="chamber__avatar">
                {w.portrait ? (
                  <img
                    src={assetUrl(w.portrait)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    width="64"
                    height="64"
                  />
                ) : (
                  <span className="chamber__avatar-mono" aria-hidden="true">
                    {w.monogram || w.name.slice(0, 2).toUpperCase()}
                  </span>
                )}
              </span>
              <span className="chamber__seat-label">{w.seatLabel || w.name}</span>
            </button>
          );
        })}
      </div>

      <article
        id={`${titleId}-rostrum`}
        className="chamber__rostrum"
        role="tabpanel"
        aria-live="polite"
      >
        <div className="chamber__portrait">
          {current.portrait ? (
            <img
              src={assetUrl(current.portrait)}
              alt={current.alt || current.name}
              width="240"
              height="320"
              decoding="async"
            />
          ) : (
            <div className="chamber__monogram" aria-label={current.alt || current.name}>
              <span>{current.monogram || current.name.slice(0, 2).toUpperCase()}</span>
            </div>
          )}
        </div>

        <div className="chamber__speech">
          <div className="chamber__speech-top">
            <span className="chamber__turn">
              {isEn
                ? `Witness ${activeIdx + 1} of ${filtered.length}`
                : `Intervención ${activeIdx + 1} de ${filtered.length}`}
              {current.era ? ` · ${current.era}` : ''}
            </span>
            <span className="chamber__dates">{current.dates}</span>
          </div>

          <h3 className="chamber__speaker">{current.name}</h3>
          <p className="chamber__role">{current.role}</p>

          <blockquote className="chamber__quote">
            <p>{current.quote}</p>
            <footer className="chamber__work">{current.work}</footer>
          </blockquote>

          {current.verdict && (
            <p className="chamber__verdict">
              <strong>{resolvedVerdict}</strong> {current.verdict}
            </p>
          )}
          <p className="chamber__note">{current.note}</p>
        </div>
      </article>
    </section>
  );
}
