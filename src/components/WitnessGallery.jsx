import { assetUrl } from '../lib/assets';

/**
 * Editorial gallery of historians and Church Fathers relevant to the chapter.
 */
export default function WitnessGallery({ witnesses, lang = 'es' }) {
  if (!witnesses || !witnesses.length) return null;
  const isEn = lang === 'en';

  return (
    <section className="teo-witnesses" aria-labelledby="teo-witnesses-title">
      <header className="teo-witnesses__head">
        <h2 id="teo-witnesses-title" className="teo-witnesses__title">
          {isEn ? 'Historical & Patristic Witnesses' : 'Testigos Históricos y Patrísticos'}
        </h2>
        <p className="teo-witnesses__subtitle">
          {isEn
            ? 'Primary contemporary and patristic documentary sources connected to the exegesis of this chapter.'
            : 'Fuentes documentales primarias contemporáneas y patrísticas vinculadas a la exégesis de este capítulo.'}
        </p>
      </header>

      <div className="teo-witnesses__grid">
        {witnesses.map(w => (
          <article key={w.id} className="teo-witness">
            <div className="teo-witness__portrait">
              {w.portrait ? (
                <img
                  src={assetUrl(w.portrait)}
                  alt={w.alt}
                  loading="lazy"
                  width="300"
                  height="400"
                />
              ) : (
                <div className="teo-witness__monogram" aria-label={w.alt}>
                  <span>{w.monogram || w.name.slice(0, 2).toUpperCase()}</span>
                </div>
              )}
            </div>
            <div className="teo-witness__body">
              <div className="teo-witness__top">
                <h3 className="teo-witness__name">{w.name}</h3>
                <span className="teo-witness__dates">{w.dates}</span>
              </div>
              <p className="teo-witness__role">{w.role}</p>
              <blockquote className="teo-witness__quote">
                <p>{w.quote}</p>
                <footer className="teo-witness__work">{w.work}</footer>
              </blockquote>
              <p className="teo-witness__note">{w.note}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
