import { Link } from 'react-router-dom';

import autor from '../../content/autor.json';

/**
 * Firma editorial visible en fichas de estudio, personajes, libros, guía y fascículos.
 * Enlaza siempre a `/autor/` y muestra las fechas `published` y `updated`.
 */
export default function AuthorByline({ published, updated, lang = 'es', className = '' }) {
  const isEn = lang === 'en';
  const pub = published || updated || '';
  const upd = updated || published || '';

  return (
    <p className={`author-byline${className ? ` ${className}` : ''}`}>
      <span>
        {isEn ? 'Written by ' : 'Escrito por '}
        <Link to="/autor/">{autor.nombre}</Link>
      </span>
      {pub && (
        <>
          <span aria-hidden="true"> · </span>
          <span>
            {isEn ? 'Published ' : 'Publicado el '}
            <time dateTime={pub}>{pub}</time>
          </span>
        </>
      )}
      {upd && (
        <>
          <span aria-hidden="true"> · </span>
          <span>
            {isEn ? 'Updated ' : 'Actualizado el '}
            <time dateTime={upd}>{upd}</time>
          </span>
        </>
      )}
    </p>
  );
}
