import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';

import autor from '../../content/autor.json';
import AuthorByline from '../components/AuthorByline';
import Breadcrumb from '../components/Breadcrumb';
import JsonLd from '../components/JsonLd';
import { serieBySlug } from '../data/series';
import { ogImageForRoute } from '../lib/og';
import { AUTHOR_ID, articleSchema, breadcrumbSchema, pageGraphSchema } from '../lib/schema';
import { seriesSeo } from '../lib/seriesSeo';
import { SITE_URL, useSeo, useSite } from '../lib/site';
import NotFound from './NotFound';

import './SerieDetalle.css';

export default function SerieDetalle() {
  const { slug } = useParams();
  const site = useSite();
  const serie = serieBySlug(slug);
  const seoMeta = serie ? seriesSeo(serie, site.marca.nombre) : { title: `${site.marca.nombre} — Serie`, description: site.seo.description };
  const ogImg = serie ? ogImageForRoute(`/series/${serie.slug}`) : site.seo.ogImage;

  useSeo({
    title: seoMeta.title,
    description: seoMeta.description,
    ogImage: ogImg,
    type: 'article',
    noIndex: !serie
  });

  const crumbs = useMemo(
    () =>
      serie
        ? [
            { label: 'Inicio', to: '/' },
            { label: 'Temas', to: '/temas/' },
            { label: serie.title, to: `/series/${serie.slug}/` }
          ]
        : [],
    [serie]
  );

  const jsonLd = useMemo(() => {
    if (!serie) return null;
    const url = `${SITE_URL}/series/${serie.slug}/`;
    const listNode = {
      '@type': 'ItemList',
      '@id': `${url}#itemlist`,
      name: serie.title,
      numberOfItems: serie.items.length,
      itemListElement: serie.items.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${SITE_URL}/estudio/${item.slug}/`,
        name: item.h1Busqueda || item.title
      }))
    };
    return pageGraphSchema({
      site,
      autor,
      extra: [
        articleSchema({
          titulo: seoMeta.title,
          descripcion: seoMeta.description,
          url,
          imagen: ogImg,
          publicado: serie.published,
          actualizado: serie.updated,
          autorId: AUTHOR_ID
        }),
        breadcrumbSchema(crumbs, url),
        listNode
      ]
    });
  }, [serie, site, seoMeta, ogImg, crumbs]);

  if (!serie) return <NotFound />;

  return (
    <main id="main" className="serie-page">
      <JsonLd data={jsonLd} />
      <div className="container">
        <Breadcrumb items={crumbs} />

        <header className="serie-head">
          <p className="eyebrow">Serie de estudio · {serie.items.length} fichas</p>
          <h1>{serie.title}</h1>
          <p className="lead">{serie.intro}</p>
          <AuthorByline published={serie.published} updated={serie.updated} />
        </header>

        <ol className="serie-list" aria-label={`Fichas de la serie ${serie.title}`}>
          {serie.items.map((item, i) => (
            <li key={item.slug}>
              <Link className="serie-step" to={`/estudio/${item.slug}/`}>
                <span className="serie-step__num" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="serie-step__body">
                  <span className="serie-step__title">{item.h1Busqueda || item.title}</span>
                  <span className="serie-step__desc">{item.description}</span>
                  <span className="serie-step__meta">
                    {item.categoryLabel}
                    {item.passage ? ` · ${item.passage}` : ''}
                  </span>
                </span>
                <span className="serie-step__arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
