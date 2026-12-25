import { useEffect, useState } from 'react';
import { assetUrl } from '../lib/assets';
import { cleanCodexText, cleanNtvText } from '../lib/bibleRefs';
import { loadWebBook, loadWitnessBook } from '../lib/exegesisTexts';
import ChapterAudio from './ChapterAudio';

/**
 * Chapter multimedia stage inside the editorial reader:
 * 1) Narrated Bible audio player (with selector on synoptic chapters; Spanish audio labeled clearly when in English)
 * 2) Expandable full-chapter text viewer (NTV/WEB vs. Codex Sinaiticus Greek)
 * 3) Illustrative video (e.g. Theophany of Revelation 1)
 * 4) Carousel of historical and apocalyptic scenes
 */
export default function ChapterMediaStage({ media, lang = 'es' }) {
  const isEn = lang === 'en';
  const [audioIdx, setAudioIdx] = useState(0);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [showText, setShowText] = useState(false);
  const [textLang, setTextLang] = useState('vernacular');
  const [chapterText, setChapterText] = useState({ status: 'idle', items: [], notice: null });

  const audios = media?.audios || [];
  const scenes = media?.scenes || [];
  const video = media?.video || null;

  useEffect(() => {
    setAudioIdx(0);
    setSceneIdx(0);
    setShowText(false);
    setChapterText({ status: 'idle', items: [], notice: null });
  }, [media]);

  const activeAudio = audios[audioIdx] || audios[0] || null;
  const activeBook = activeAudio?.book;
  const activeChapter = activeAudio?.chapter;

  useEffect(() => {
    if (!showText || !activeBook || !activeChapter) return undefined;
    let alive = true;
    setChapterText(prev => ({ ...prev, status: 'loading' }));
    const witness = textLang === 'codex' ? 'codex' : isEn ? 'web' : 'ntv';
    const loader =
      witness === 'web'
        ? loadWebBook(activeBook)
        : loadWitnessBook(witness, activeBook);

    loader
      .then(bookData => {
        if (!alive) return;
        const ch = bookData?.chapters?.find(c => c.num === activeChapter);
        const items = (ch?.verses || []).map(v => ({
          n: v.n,
          text: witness === 'codex' ? cleanCodexText(v.grc) : cleanNtvText(v.text)
        }));
        setChapterText({ status: 'ready', items, notice: null });
      })
      .catch(() => {
        if (alive) setChapterText({ status: 'error', items: [], notice: null });
      });
    return () => {
      alive = false;
    };
  }, [showText, activeBook, activeChapter, textLang, isEn]);

  if (!audios.length && !video && !scenes.length) return null;

  const activeScene = scenes[sceneIdx] || scenes[0] || null;

  return (
    <section
      className="teo-media"
      aria-label={isEn ? 'Narrated Bible and chapter illustrations' : 'Biblia narrada e ilustraciones del capítulo'}
    >
      {audios.length > 0 && (
        <div className="teo-media__audio-box">
          <div className="teo-media__audio-bar">
            {audios.length > 1 ? (
              <div
                className="teo-media__audio-tabs"
                role="tablist"
                aria-label={isEn ? 'Audio Bible chapter' : 'Capítulo bíblico en audio'}
              >
                {audios.map((item, idx) => (
                  <button
                    key={`${item.book}-${item.chapter}`}
                    type="button"
                    role="tab"
                    aria-selected={idx === audioIdx}
                    className={`teo-media__tab ${idx === audioIdx ? 'is-active' : ''}`}
                    onClick={() => setAudioIdx(idx)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            ) : (
              <span className="teo-media__audio-label">
                {isEn ? `Narrated Bible (Spanish audio) · ${activeAudio.label}` : `Biblia Narrada · ${activeAudio.label}`}
              </span>
            )}

            <button
              type="button"
              className={`teo-media__read-btn ${showText ? 'is-active' : ''}`}
              aria-expanded={showText}
              onClick={() => setShowText(v => !v)}
            >
              {showText
                ? isEn
                  ? 'Hide passage'
                  : 'Ocultar pasaje'
                : isEn
                  ? `Read ${activeAudio.label}`
                  : `Leer ${activeAudio.label}`}
            </button>
          </div>

          <ChapterAudio key={activeAudio.narracion.id} narracion={activeAudio.narracion} />

          {showText && (
            <div className="teo-media__passage" aria-live="polite">
              <div className="teo-media__passage-head">
                <strong>
                  {activeAudio.label} · {textLang === 'codex' ? 'Codex Sinaiticus' : isEn ? 'WEB' : 'NTV'}
                </strong>
                <div className="teo-media__lang-switch">
                  <button
                    type="button"
                    className={`teo-media__lang-btn ${textLang === 'vernacular' ? 'is-active' : ''}`}
                    aria-pressed={textLang === 'vernacular'}
                    onClick={() => setTextLang('vernacular')}
                  >
                    {isEn ? 'English (WEB)' : 'Español (NTV)'}
                  </button>
                  <button
                    type="button"
                    className={`teo-media__lang-btn ${textLang === 'codex' ? 'is-active' : ''}`}
                    aria-pressed={textLang === 'codex'}
                    onClick={() => setTextLang('codex')}
                  >
                    {isEn ? 'Greek (Codex)' : 'Griego (Codex)'}
                  </button>
                </div>
              </div>

              {chapterText.status === 'loading' && (
                <p className="teo-media__status">
                  {isEn ? 'Loading chapter verses...' : 'Cargando versículos del capítulo…'}
                </p>
              )}
              {chapterText.status === 'error' && (
                <p className="teo-media__status">
                  {isEn
                    ? 'Could not load the text in this language.'
                    : 'No se pudo cargar el texto en este idioma.'}
                </p>
              )}
              {chapterText.status === 'ready' && (
                <ol className="teo-media__verses">
                  {chapterText.items.map(v => (
                    <li key={v.n} className="teo-media__verse">
                      <span className="teo-media__vnum">{v.n}</span>
                      <span lang={textLang === 'codex' ? 'el' : isEn ? 'en' : 'es'}>{v.text}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}
        </div>
      )}

      {(video || activeScene) && (
        <div className="teo-media__visuals">
          {video && (
            <figure className="teo-media__figure teo-media__figure--video">
              <video
                className="teo-media__video"
                controls
                playsInline
                preload="metadata"
                poster={assetUrl(video.poster)}
              >
                <source src={assetUrl(video.src)} type="video/mp4" />
              </video>
              <figcaption className="teo-media__caption">
                <strong>{video.title}</strong> — {video.caption}
              </figcaption>
            </figure>
          )}

          {activeScene && (
            <figure className="teo-media__figure">
              <div className="teo-media__img-frame">
                <img
                  src={assetUrl(activeScene.src)}
                  alt={activeScene.caption}
                  loading="lazy"
                />
              </div>
              <figcaption className="teo-media__caption">{activeScene.caption}</figcaption>
              {scenes.length > 1 && (
                <div
                  className="teo-media__thumbs"
                  role="tablist"
                  aria-label={isEn ? 'Chapter scenes' : 'Escenas del capítulo'}
                >
                  {scenes.map((sc, idx) => (
                    <button
                      key={sc.src}
                      type="button"
                      role="tab"
                      aria-selected={idx === sceneIdx}
                      aria-label={isEn ? `Scene ${idx + 1}` : `Escena ${idx + 1}`}
                      className={`teo-media__thumb ${idx === sceneIdx ? 'is-active' : ''}`}
                      onClick={() => setSceneIdx(idx)}
                    >
                      <img src={assetUrl(sc.src)} alt="" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </figure>
          )}
        </div>
      )}
    </section>
  );
}
