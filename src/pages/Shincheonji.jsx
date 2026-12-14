import { useParams } from 'react-router-dom';

import data from '../../content/apologetica/shincheonji-preguntas.json';
import clavesData from '../../content/apologetica/shincheonji-claves.json';
import doctrina from '../../content/apologetica/shincheonji-doctrina.json';
import ApologeticaFasciculo from './ApologeticaFasciculo';
import ShincheonjiTratado from './ShincheonjiTratado';

/*
 * «100 preguntas, solo con la Biblia» (/apologetica/shincheonji)
 * + Dossier de 63 citas (/doctrina/) + Tratado integral en 6 capítulos (/tratado/).
 */
const COPY = {
  eyebrow: 'Para miembros y estudiantes de Shincheonji',
  h1Line1: '100 preguntas a Shincheonji',
  h1Line2: 'respondidas solo con la Biblia',
  lead:
    'Shincheonji invita a un examen público de 100 preguntas sobre el Apocalipsis. Aquí tienes otras 100, y se responden de una sola manera: leyendo el versículo. Lo tienes delante, en el griego en que se escribió y en español, para que lo compruebes tú.',
  step1: 'Son 100, en 10 temas. No hace falta hacerlas todas: elige un tema y ve despacio.',
  tabPreguntas: '100 preguntas',
  tabDoctrina: '¿Qué cree Shincheonji?',
  doctrinaLead:
    'Análisis documental de lo que enseña Shincheonji: 9 temas y 63 citas literales (texto inglés original, traducción y número de página) de The Creation of Heaven and Earth de Lee Man-hee contrastadas con la Escritura y los credos históricos.',
  libroCredito: (
    <p>
      <strong>Lee Man-hee:</strong> <em>The Creation of Heaven and Earth</em>, Shincheonji Press, 2.ª edición inglesa,
      2014 (edición coreana 2007). Se citan fragmentos breves, con su página, para comentarlos; el inglés es literal y el
      español es traducción de Crux.
    </p>
  ),
  credosCredito: (
    <p>
      <strong>Credos y confesiones:</strong> Credo de los Apóstoles, Credo Niceno-Constantinopolitano (381), Definición
      de Calcedonia (451), Catecismo de Heidelberg (1563) y Confesión de Fe de Westminster (1646).
    </p>
  )
};

const TRATADO_EXTRA = {
  to: '/apologetica/shincheonji/tratado/',
  heroCta: 'Tratado apologético (6 capítulos + trípticos)',
  chip: 'Tratado integral y trípticos →',
  title: 'Tratado apologético integral y 2 trípticos imprimibles',
  summary:
    'Refutación sistemática en 6 capítulos con la historia coreana real (1957–1984), el desmonte hebreo de Isaías 34:16, los paralelos patrísticos con Montano y Cerinto, Apocalipsis desde el Preterismo Parcial y François Turrettini, más 2 trípticos listos para imprimir.',
  bannerCta: 'Abrir tratado de 6 capítulos →',
  fichaTo: '/estudio/06-apologetica--shincheonji/',
  fichaCta: 'Leer guía clara en palabras simples →'
};

export default function Shincheonji({ routeMode = 'auto' }) {
  const { bloque, capSlug } = useParams();
  if (routeMode === 'tratado') {
    return <ShincheonjiTratado capSlug={capSlug || ''} />;
  }
  return (
    <ApologeticaFasciculo
      slug="shincheonji"
      data={data}
      clavesData={clavesData}
      doctrina={doctrina}
      tratadoExtra={TRATADO_EXTRA}
      copy={COPY}
      altLang={{ label: 'Read in English', to: '/en/apologetics/shincheonji/' }}
      splitMode
      bloqueParam={bloque || ''}
      doctrinaRoute={routeMode === 'doctrina'}
    />
  );
}
