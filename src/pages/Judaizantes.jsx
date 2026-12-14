import { Suspense, lazy } from 'react';
import { Link, useParams } from 'react-router-dom';

import data from '../../content/apologetica/judaizantes-preguntas.json';
import clavesData from '../../content/apologetica/judaizantes-claves.json';
import ApologeticaFasciculo from './ApologeticaFasciculo';

const JudaizantesDoctrina = lazy(() => import('./JudaizantesDoctrina'));

const ESTUDIO_JUDAIZANTES = '/estudio/06-apologetica--judaizantes/';
const CONCILIO_JERUSALEN = '/concilios/jerusalen/';
const TRATADO_LEY_CRISTO = '/tratados/ley-de-cristo/';

const DOCTRINA_MONOGRAFIA = {
  chapters: 6,
  words: 12339,
  label: 'Tratado de 6 capítulos',
  cta: 'Leer el tratado doctrinal de 6 capítulos',
  quote: {
    fuente: 'Didajé 6:2–3 · Ignacio, Magnesios 10:3 (c. 90–110 d. C.)',
    pag: 'Antes de Constantino',
    texto:
      'Es absurdo profesar a Jesucristo y judaizar. Pues el cristianismo no abrazó el judaísmo, sino el judaísmo el cristianismo.',
    nota: 'Testimonio histórico preniceno que desmonta el mito de la «paganización constantiniana» y armoniza Gálatas 2:14 con Hechos 15.'
  }
};

const COPY = {
  eyebrow: 'Para creyentes en Raíces Hebreas y estudio apologético',
  h1Line1: 'Judaizantes y Raíces Hebreas:',
  h1Line2: '100 preguntas con la Biblia',
  lead:
    'Muchos creyentes sinceros se sienten atraídos por el movimiento de Raíces Hebreas creyendo volver a la fe apostólica. Aquí tienes 100 preguntas directas en 10 bloques —Torá y Sinaí, Ley de Cristo, Gálatas 1–5, Hechos 15, sábado, dieta kashrut, fiestas de Levítico 23, Nombre Sagrado, Dos Casas y Cábala— leídas en el griego del Codex Sinaiticus y en la NTV, junto a un tratado doctrinal de seis capítulos con citas literales.',
  step1: 'Son 100 preguntas en 10 bloques. Elige un tema y examina el texto bíblico sin prisas.',
  tabPreguntas: '100 preguntas con la Biblia',
  tabDoctrina: 'Tratado doctrinal y refutación',
  doctrinaLead:
    'Monografía apologética de seis capítulos (12.339 palabras) con citas literales verificadas de fuentes hispanas de Raíces Hebreas (Dan Ben Avraham, Sefer haShub, Dérej Hashem, Zumárraga Novelo, Solberg y Winiecki), exégesis del Codex Sinaiticus, patrística de los siglos I–IV y síntesis reformada de Turrettini.',
  bereaExtra: (
    <p className="scj-berea">
      Puedes profundizar el Decreto apostólico, el código del Nuevo Pacto y el resumen general en{' '}
      <Link to={CONCILIO_JERUSALEN}>Monografía del Concilio de Jerusalén</Link>,{' '}
      <Link to={TRATADO_LEY_CRISTO}>Tratado La Ley de Cristo</Link> y{' '}
      <Link to={ESTUDIO_JUDAIZANTES}>Refutación bíblica a los judaizantes</Link>.
    </p>
  ),
  fuenteExtra: (
    <p>
      <strong>Estudios relacionados en Crux:</strong> amplía Hechos 15, Gálatas y Levítico 17–18 en{' '}
      <Link to="/apologetica/judaizantes/doctrina/">¿Qué enseñan los Judaizantes y Raíces Hebreas?</Link>,{' '}
      <Link to={CONCILIO_JERUSALEN}>Concilio de Jerusalén</Link> y{' '}
      <Link to={TRATADO_LEY_CRISTO}>La Ley de Cristo</Link>.
    </p>
  )
};

export default function Judaizantes({ routeMode = 'auto' }) {
  const { bloque, capSlug } = useParams();

  if (routeMode === 'doctrina') {
    return (
      <Suspense fallback={<main id="main" className="page-loading" aria-busy="true" />}>
        <JudaizantesDoctrina capSlug={capSlug || ''} />
      </Suspense>
    );
  }

  return (
    <ApologeticaFasciculo
      slug="judaizantes"
      data={data}
      clavesData={clavesData}
      doctrinaMonografia={DOCTRINA_MONOGRAFIA}
      copy={COPY}
      splitMode
      bloqueParam={bloque || ''}
    />
  );
}
