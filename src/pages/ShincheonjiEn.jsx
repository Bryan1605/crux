import { Link, useParams } from 'react-router-dom';

import data from '../../content/apologetica/shincheonji-preguntas-en.json';
import clavesData from '../../content/apologetica/shincheonji-claves-en.json';
import doctrina from '../../content/apologetica/shincheonji-doctrina-en.json';
import ApologeticaFasciculo from './ApologeticaFasciculo';
import ShincheonjiGuideEn from './ShincheonjiGuideEn';
import ShincheonjiTratado from './ShincheonjiTratado';

/*
 * «100 questions for Shincheonji, only with the Bible» (/en/apologetics/shincheonji/)
 * + 63 verbatim quotes (/doctrine/) + 6-chapter treatise (/treatise/) + plain-language guide (/guide/).
 */
const COPY = {
  eyebrow: 'For Shincheonji members and Bible students',
  h1Line1: '100 questions for Shincheonji',
  h1Line2: 'answered only with the Bible',
  lead:
    'Shincheonji invites people to a public 100-question test on the book of Revelation. Here are 100 different questions, and they are answered in one way: by reading the verse itself. You have it right here—in the Greek it was written in and in English—to check for yourself.',
  step1: 'There are 100 questions across 10 topics. You do not need to finish all of them at once: pick one topic and take your time.',
  tabPreguntas: '100 questions',
  tabDoctrina: 'What Does Shincheonji Believe?',
  doctrinaLead:
    'Documentary analysis of Shincheonji teachings across 9 topics: 63 verbatim quotes (with page numbers) from Lee Man-hee’s The Creation of Heaven and Earth examined against Scripture and historic Christian creeds.',
  libroCredito: (
    <p>
      <strong>Lee Man-hee:</strong> <em>The Creation of Heaven and Earth</em>, Shincheonji Press, 2nd English edition,
      2014 (Korean edition, 2007). Short passages are quoted verbatim with page numbers for direct verification.
    </p>
  ),
  credosCredito: (
    <p>
      <strong>Creeds and confessions:</strong> Apostles’ Creed, Nicene-Constantinopolitan Creed (381), Definition of
      Chalcedon (451), Heidelberg Catechism (1563), and Westminster Confession of Faith (1646).
    </p>
  ),
  fuenteExtra: (
    <p>
      <strong>Full Treatise, Plain-Language Guide &amp; Printable Trifolds:</strong> For extended
      historical documentation on Lee Man-hee (1957–1984), Hebrew analysis of Isaiah 34:16, Church Fathers
      (Irenaeus, Ignatius, Eusebius, Tertullian), Francis Turrettini, and two print-ready trifolds, see
      the <Link to="/en/apologetics/shincheonji/treatise/">Apologetic Treatise (6 Chapters)</Link> or
      the <Link to="/en/apologetics/shincheonji/guide/">Plain-Language Study Guide</Link>.
    </p>
  )
};

const TRATADO_EXTRA = {
  to: '/en/apologetics/shincheonji/treatise/',
  heroCta: 'Full Apologetic Treatise (6 chapters + trifolds)',
  chip: 'Full treatise & trifolds →',
  title: 'Full Apologetic Treatise and 2 Printable Trifolds',
  summary:
    'Systematic 6-chapter refutation covering real Korean history (1957–1984), Isaiah 34:16 in Hebrew, patristic parallels with Montanus and Cerinthus, Revelation through Partial Preterism and Francis Turrettini, plus 2 double-sided printable trifolds.',
  bannerCta: 'Open 6-chapter treatise →',
  fichaTo: '/en/apologetics/shincheonji/guide/',
  fichaCta: 'Read plain-language study guide →'
};

export default function ShincheonjiEn({ routeMode = 'auto' }) {
  const { bloque, capSlug } = useParams();
  if (routeMode === 'tratado') {
    return <ShincheonjiTratado capSlug={capSlug || ''} lang="en" />;
  }
  if (routeMode === 'guide') {
    return <ShincheonjiGuideEn />;
  }
  return (
    <ApologeticaFasciculo
      slug="shincheonji-en"
      data={data}
      clavesData={clavesData}
      doctrina={doctrina}
      tratadoExtra={TRATADO_EXTRA}
      copy={COPY}
      lang="en"
      altLang={{ label: 'Leer en español', to: '/apologetica/shincheonji/' }}
      splitMode
      bloqueParam={bloque || ''}
      doctrinaRoute={routeMode === 'doctrina'}
    />
  );
}
