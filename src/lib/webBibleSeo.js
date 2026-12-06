/**
 * Shared SEO metadata for the World English Bible reader (`/en/bible/`).
 */
export const WEB_BIBLE_DATES = {
  published: '2026-12-06',
  updated: '2026-12-06'
};

export const webBibleSeo = (brand = 'Crux') => ({
  title: `World English Bible (WEB) — ${brand}`,
  description:
    'Read the complete World English Bible (WEB, Public Domain) chapter by chapter: 39 Old Testament and 27 New Testament books with verse lookup and Codex links.'
});
