import { useEffect } from 'react';

/**
 * Monta un único bloque `<script type="application/ld+json">` en `<head>`,
 * reutilizando el emitido por el prerender cuando ya existe para no duplicar.
 */
export default function JsonLd({ data }) {
  useEffect(() => {
    if (!data) return undefined;
    let script = document.querySelector('script[type="application/ld+json"]');
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(data);
    return undefined;
  }, [data]);

  return null;
}
