import { Suspense, lazy } from 'react';
import { useParams } from 'react-router-dom';

import NotFound from './NotFound';

/*
 * Enrutador perezoso por fascículo de apologética: conserva la carga diferida
 * de cada JSON (~30–50 KB por fascículo) y evita declarar 3 rutas nuevas en
 * `src/App.jsx` cada vez que se publique un nuevo estudio comparado.
 */
const LAZY_FASCICULOS = {
  'es:shincheonji': lazy(() => import('./Shincheonji')),
  'es:adventismo': lazy(() => import('./Adventismo')),
  'es:dispensacionalismo': lazy(() => import('./Dispensacionalismo')),
  'es:judaizantes': lazy(() => import('./Judaizantes')),
  'en:shincheonji': lazy(() => import('./ShincheonjiEn'))
};

export default function ApologeticaRuta({ lang = 'es', routeMode = 'auto' }) {
  const { fasciculo } = useParams();
  const key = `${lang}:${String(fasciculo || '').toLowerCase()}`;
  const Component = LAZY_FASCICULOS[key];
  if (!Component) return <NotFound />;
  return (
    <Suspense fallback={<main id="main" className="page-loading" aria-busy="true" />}>
      <Component routeMode={routeMode} />
    </Suspense>
  );
}
