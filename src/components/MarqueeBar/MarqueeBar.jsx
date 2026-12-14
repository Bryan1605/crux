import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import anunciosStatic from '../../../content/anuncios.json';
import versiculosStatic from '../../../content/versiculos.json';
import { useSite } from '../../lib/site';

import './MarqueeBar.css';

const BAR_HEIGHT = 34;

/**
 * Barra superior fija sobre la navegación con avisos editoriales y un versículo.
 * Importa los datos de forma síncrona para montar desde el primer pintado con
 * `--marquee-h: 34px` (cero salto vertical CLS), calcula dinámicamente el número
 * de repeticiones para evitar huecos vacíos en pantallas anchas y conserva el
 * desplazamiento continuo al navegar entre rutas.
 */
export default function MarqueeBar() {
  const { marquee } = useSite();
  const barRef = useRef(null);
  const viewportRef = useRef(null);
  const probeRef = useRef(null);

  const [anuncios, setAnuncios] = useState(anunciosStatic);
  const [versiculos, setVersiculos] = useState(versiculosStatic);
  const [closed, setClosed] = useState(false);
  const [copies, setCopies] = useState(4);
  const [durationSec, setDurationSec] = useState(32);

  // Versículo fijo por sesión de carga (no reinicia al navegar entre páginas).
  const [verseSlot] = useState(() => {
    if (!Array.isArray(versiculosStatic) || versiculosStatic.length === 0) return 0;
    return Math.floor(Math.random() * versiculosStatic.length);
  });

  // En desarrollo refresca sin desmontar la barra si se edita desde /admin.
  useEffect(() => {
    if (!import.meta.env.DEV) return undefined;
    let alive = true;
    Promise.all([fetch('/api/content/anuncios'), fetch('/api/content/versiculos')])
      .then(async ([aRes, vRes]) => {
        if (!alive) return;
        const aData = await aRes.json();
        const vData = await vRes.json();
        if (!alive) return;
        setAnuncios(JSON.parse(aData.raw || '{}'));
        setVersiculos(JSON.parse(vData.raw || '[]'));
      })
      .catch(() => {
        /* mantiene la importación estática */
      });
    return () => {
      alive = false;
    };
  }, []);

  const enabled = anuncios?.enabled !== false && marquee.enabled;
  const dismissable = anuncios?.dismissable !== false && marquee.dismissable;
  const rawSep = String(marquee.separator || '✝').trim();
  const separator = `\u00A0\u00A0${rawSep}\u00A0\u00A0`;
  const speed = Number(marquee.speed) > 0 ? Number(marquee.speed) : 42;

  const activeVerse =
    Array.isArray(versiculos) && versiculos.length > 0
      ? versiculos[verseSlot % versiculos.length]
      : '';

  const phrase = useMemo(() => {
    const announce = Array.isArray(anuncios?.items) ? anuncios.items.filter(Boolean) : [];
    return [...announce, activeVerse].filter(Boolean).join(separator) || 'Crux';
  }, [anuncios, activeVerse, separator]);

  const run = `${phrase}${separator}`;
  const visible = enabled && !closed && phrase.length > 0;

  // Reserva inmediata de altura en el DOM para evitar CLS y redistribución forzada.
  useLayoutEffect(() => {
    if (!visible) {
      document.body.classList.add('marquee-closed');
      document.body.classList.remove('has-marquee');
      document.body.style.paddingTop = '';
      document.documentElement.style.removeProperty('--marquee-h');
      return undefined;
    }

    document.body.classList.remove('marquee-closed');
    document.body.classList.add('has-marquee');
    document.body.style.paddingTop = `${BAR_HEIGHT}px`;
    document.documentElement.style.setProperty('--marquee-h', `${BAR_HEIGHT}px`);

    return () => {
      document.body.classList.remove('has-marquee');
      document.body.style.paddingTop = '';
      document.documentElement.style.removeProperty('--marquee-h');
    };
  }, [visible]);

  // Mide una única unidad fuera del commit inicial para evitar forced reflow.
  useEffect(() => {
    if (!visible) return undefined;

    let rafId = 0;
    const measure = () => {
      const vp = viewportRef.current;
      const probe = probeRef.current;
      if (!vp || !probe) return;
      const stageW = vp.clientWidth;
      const unitW = probe.getBoundingClientRect().width;
      if (!stageW || !unitW) return;

      const nextCopies = Math.max(2, Math.ceil((stageW + 240) / Math.max(120, unitW)));
      const halfW = unitW * nextCopies;
      const nextDuration = Math.max(8, Number((halfW / speed).toFixed(2)));

      setCopies(prev => (prev === nextCopies ? prev : nextCopies));
      setDurationSec(prev => (prev === nextDuration ? prev : nextDuration));
    };

    const scheduleMeasure = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(measure);
    };

    scheduleMeasure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleMeasure) : null;
    if (ro && viewportRef.current) ro.observe(viewportRef.current);
    if (document.fonts?.ready) document.fonts.ready.then(scheduleMeasure).catch(() => {});

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [visible, run, speed]);

  if (!visible) return null;

  const units = Array.from({ length: copies }, (_, i) => i);

  return (
    <aside className="marquee-bar" ref={barRef} aria-label="Avisos y versículo">
      <p className="sr-only">{phrase}</p>

      <div className="marquee-bar__viewport" ref={viewportRef} aria-hidden="true">
        <span className="marquee-bar__probe" ref={probeRef}>
          {run}
        </span>

        <div
          className="marquee-bar__track"
          style={{ '--mb-duration': `${durationSec}s` }}
        >
          <div className="marquee-bar__half">
            {units.map(idx => (
              <span className="marquee-bar__unit" key={`a-${idx}`}>
                {run}
              </span>
            ))}
          </div>
          <div className="marquee-bar__half">
            {units.map(idx => (
              <span className="marquee-bar__unit" key={`b-${idx}`}>
                {run}
              </span>
            ))}
          </div>
        </div>

        <p className="marquee-bar__static">{phrase}</p>
      </div>

      {dismissable && (
        <button
          type="button"
          className="marquee-bar__close"
          aria-label="Cerrar aviso"
          onClick={() => setClosed(true)}
        >
          <span aria-hidden="true">✕</span>
        </button>
      )}
    </aside>
  );
}
