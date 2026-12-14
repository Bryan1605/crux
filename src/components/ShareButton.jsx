import { useEffect, useState } from 'react';

import { SITE_URL } from '../lib/site';
import './ShareButton.css';

function shareUrlForPath(path) {
  const clean = String(path || '/').replace(/\/+$/, '');
  const norm = clean ? `${clean.startsWith('/') ? clean : `/${clean}`}/` : '/';
  return `${SITE_URL}${norm}`;
}

export default function ShareButton({ path, title, label = 'Compartir', lang = 'es', className = '' }) {
  const [status, setStatus] = useState('');
  const isEn = lang === 'en';

  useEffect(() => {
    if (!status) return undefined;
    const t = window.setTimeout(() => setStatus(''), 2600);
    return () => window.clearTimeout(t);
  }, [status]);

  const onShare = async () => {
    const url = shareUrlForPath(path);
    const shareTitle = String(title || 'Crux');

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: shareTitle, url });
        setStatus(isEn ? 'Link shared' : 'Enlace copiado');
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    let copied = false;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied && typeof document !== 'undefined') {
      try {
        const ta = document.createElement('textarea');
        ta.value = url;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        copied = false;
      }
    }

    setStatus(copied ? (isEn ? 'Link copied' : 'Enlace copiado') : url);
  };

  return (
    <div className={`share-control${className ? ` ${className}` : ''}`}>
      <button type="button" className="share-btn" onClick={onShare}>
        <span aria-hidden="true">↗</span> {label}
      </button>
      <span className="share-btn__status" role="status" aria-live="polite">
        {status}
      </span>
    </div>
  );
}
