/**
 * Metadatos SEO compartidos de la página de contacto (`/contacto/`).
 * Lo importan `src/pages/Contacto.jsx` y `scripts/routes-lib.mjs` para garantizar
 * coincidencia literal entre `useSeo()` y el prerender.
 */
export const CONTACTO_DATES = {
  published: '2026-12-06',
  updated: '2026-12-06'
};

export function contactoSeo(brand = 'Crux') {
  return {
    title: `Contacto — ${brand}`,
    description: `Contacta con el autor de ${brand} por correo (bryandacolsan@gmail.com) o Instagram (@cruxbiblico) para dudas bíblicas, erratas textuales o consultas editoriales.`
  };
}
