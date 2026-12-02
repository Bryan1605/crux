import { Fragment } from 'react';
import { Link } from 'react-router-dom';

/** Migas de pan visibles a partir del mismo array usado en `breadcrumbSchema()`. */
export default function Breadcrumb({ items = [] }) {
  if (!items.length) return null;
  return (
    <nav className="breadcrumb" aria-label="Migas de pan">
      {items.map((c, i) => (
        <Fragment key={`${c.to}-${i}`}>
          {i > 0 && <span aria-hidden="true">/</span>}
          {c.current ? (
            <span aria-current="page">{c.label}</span>
          ) : (
            <Link to={c.to}>{c.label}</Link>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
