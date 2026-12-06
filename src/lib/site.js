/**
 * Configuración del sitio: content/site.json + valores por defecto.
 * El admin (solo en dev) puede recargar y notificar a los componentes suscritos.
 */
import { useEffect, useState } from 'react';

import siteData from '../../content/site.json';
import { assetUrl } from './assets';
import { ogImageForRoute } from './og';
import { SITE_URL } from './siteUrl';

export { SITE_URL };

// --- valores por defecto (los textos originales hardcodeados) ---
const DEFAULTS = {
  marca: {
    nombre: 'Crux',
    logo: '/img/cruxlogoBlanco.png',
    tagline: 'Estudios, videos y notas para aprender la Escritura con fundamento.'
  },
  contacto: {
    email: 'bryandacolsan@gmail.com'
  },
  redes: [
    { nombre: 'Instagram', url: 'https://www.instagram.com/cruxbiblico/' }
  ],
  nav: [
    {
      label: 'Estudio',
      bgColor: '#1b1b21',
      textColor: '#f4f4f5',
      links: [
        { label: 'Fundamentos', href: '/estudio/?cat=01-fundamentos', ariaLabel: 'Estudios de fundamentos doctrinales' },
        { label: 'Parábolas', href: '/estudio/?cat=09-parabolas', ariaLabel: 'Estudios de las parábolas de Jesús' },
        { label: 'Apologética', href: '/estudio/?cat=06-apologetica', ariaLabel: 'Estudios de apologética' }
      ]
    },
    {
      label: 'Biblia',
      bgColor: '#141824',
      textColor: '#f4f4f5',
      links: [
        { label: 'Biblia Patrística', href: '/biblia', ariaLabel: 'Leer la Biblia Patrística completa' },
        { label: 'Biblia NTV', href: '/biblia/ntv', ariaLabel: 'Leer la Biblia NTV capítulo a capítulo' },
        { label: 'Lectura Paralela: Sinaiticus y NTV', href: '/exegesis', ariaLabel: 'Lectura Paralela: el Codex Sinaiticus y la NTV, versículo a versículo' }
      ]
    },
    {
      label: 'Explorar',
      bgColor: '#121216',
      textColor: '#f4f4f5',
      links: [
        { label: 'Concilios', href: '/concilios', ariaLabel: 'Concilios y herejías de la historia de la Iglesia' },
        { label: 'Temas', href: '/temas', ariaLabel: 'Explorar todos los temas del estudio' },
        { label: 'Buscar', href: '/buscar', ariaLabel: 'Buscar en todo el sitio' },
        { label: 'Autor', href: '/autor/', ariaLabel: 'Sobre el autor y editor de Crux' },
        { label: 'Contacto', href: '/contacto/', ariaLabel: 'Escribir o contactar con Crux' }
      ]
    }
  ],
  footer: {
    tagline: 'Estudios, videos y notas para aprender con fundamento.',
    links: [
      { label: 'Inicio', href: '/' },
      { label: 'Estudio', href: '/estudio' },
      { label: 'Concilios', href: '/concilios' },
      { label: 'Temas', href: '/temas' },
      { label: 'Buscar', href: '/buscar' },
      { label: 'Biblia Patrística', href: '/biblia' },
      { label: 'Biblia NTV', href: '/biblia/ntv' },
      { label: 'Lectura Paralela: Sinaiticus y NTV', href: '/exegesis/' },
      { label: 'Autor', href: '/autor/' },
      { label: 'Contacto', href: '/contacto/' }
    ],
    copyright: '© {year} Crux',
    note: 'Estudios bíblicos, exégesis y recursos abiertos para leer la Escritura con contexto.'
  },
  home: {
    hero: {
      eyebrow: 'Crux',
      title: 'La fe se estudia, no se improvisa',
      lead: 'Estudios, videos y notas reunidos en un solo lugar para abrir la Escritura con tiempo, método y contexto.',
      ctaPrimary: { label: 'Explorar el estudio', href: '/estudio/' },
      ctaSecondary: { label: 'Leer la Biblia NTV', href: '/biblia/ntv/' }
    },
    origen: {
      eyebrow: 'Por qué existe Crux',
      titulo: 'Estudiar la Biblia desde el texto original, sin recortes',
      parrafos: [
        'Empecé Crux como investigador autodidacta para cerrar la brecha entre la exégesis bíblica profunda y el lector hispanohablante, sin depender de citas sueltas ni de resúmenes fuera de contexto.',
        'Dedico mi trabajo a reunir, traducir del griego, latín e inglés y cotejar directamente las fuentes primarias —desde el texto bíblico hasta la Didajé, los Padres de la Iglesia y los historiadores del primer siglo— bajo un método histórico-gramatical consistente.',
        'Cada ficha, cada pasaje paralelo del Codex Sinaiticus y cada cita histórica está abierta de manera gratuita para que tú mismo examines las fuentes y puedas presentar defensa de tu fe con rigor (1 Pedro 3:15).'
      ]
    },
    manifesto: [
      'Crux es el punto de partida: una sola cruz, y debajo todo lo que he aprendido estudiando la Biblia.',
      'Cada ficha resume un tema completo: pasaje clave, contexto, exégesis y aplicación, lista para leer en diez minutos o para estudiar con calma.',
      'Y los textos originales acompañan lo que la página enseña, línea a línea.'
    ],
    banner: {
      kicker: 'Del banner al estudio',
      cta: { label: 'Empezar por los fundamentos', href: '/estudio/?cat=01-fundamentos' }
    },
    bridges: {
      eyebrow: 'La biblioteca',
      title: 'Tres puertas a la Biblia',
      cards: [
        {
          meta1: 'Padres de la Iglesia',
          meta2: 'siglos I–VIII',
          title: 'Biblia Patrística',
          desc: 'Las cartas, homilías y tratados de los Padres de la Iglesia, parte por parte, con su folio y su contexto.',
          cta: 'Abrir la Patrística'
        },
        {
          meta1: '66 libros',
          meta2: '39 AT + 27 NT',
          title: 'Biblia NTV',
          desc: 'La Nueva Traducción Viviente completa, versículo a versículo, con las notas del traductor y el audio dramatizado donde existe.',
          cta: 'Leer la NTV'
        },
        {
          meta1: 'Codex Sinaiticus',
          meta2: 'frente a la NTV',
          title: 'Lectura Paralela: Sinaiticus y NTV',
          desc: 'El texto griego del Codex Sinaiticus con su aparato crítico, puesto al lado de la traducción, versículo a versículo.',
          cta: 'Comparar los textos'
        }
      ]
    }
  },
  marquee: {
    enabled: true,
    dismissable: true,
    speed: 42,
    separator: ' ✝ '
  },
  seo: {
    title: 'Crux — Estudios bíblicos y videos',
    description: 'Crux: estudios bíblicos, videos y recursos para aprender la Escritura con fundamento.',
    ogImage: '/img/banners/herobanner1.webp'
  },
  apariencia: {
    accent: '',
    showManifesto: true,
    showBanner: true,
    showBridges: true,
    showApologetica: true
  },
  personajesCategoryId: '03-personajes'
};

// --- merge profundo ---
function isObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function deepMerge(target, source) {
  const out = { ...target };
  for (const key of Object.keys(source)) {
    if (isObject(source[key]) && isObject(target[key])) {
      out[key] = deepMerge(target[key], source[key]);
    } else {
      out[key] = source[key];
    }
  }
  return out;
}

// Aplica BASE_URL a las rutas de imagen configurables.
function normalizeAssets(site) {
  return {
    ...site,
    marca: { ...site.marca, logo: assetUrl(site.marca.logo) },
    seo: { ...site.seo, ogImage: assetUrl(site.seo.ogImage) }
  };
}

function buildSite(raw) {
  return normalizeAssets(deepMerge(DEFAULTS, raw || {}));
}

function applySiteTheme(site) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const accent = String(site?.apariencia?.accent || '').trim();
  if (accent) {
    root.style.setProperty('--site-accent', accent);
    root.dataset.siteAccent = 'custom';
  } else {
    root.style.removeProperty('--site-accent');
    delete root.dataset.siteAccent;
  }
}

let SITE = buildSite(siteData);
applySiteTheme(SITE);

export function getSite() {
  return SITE;
}

/**
 * Recarga site.json desde el servidor de desarrollo (solo en `npm run dev`).
 */
export async function reloadSite() {
  if (import.meta.env.DEV) {
    try {
      const res = await fetch('/api/content/site');
      if (res.ok) {
        const { raw } = await res.json();
        SITE = buildSite(JSON.parse(raw));
        applySiteTheme(SITE);
        window.dispatchEvent(new CustomEvent('crux:site-updated', { detail: SITE }));
        return SITE;
      }
    } catch {
      // ignorar
    }
  }
  return SITE;
}

/**
 * Hook para suscribirse a cambios de site (solo en dev).
 */
export function useSite() {
  const [site, setSite] = useState(SITE);
  useEffect(() => {
    applySiteTheme(site);
  }, [site]);
  useEffect(() => {
    if (!import.meta.env.DEV) return undefined;
    const handler = e => setSite(e.detail);
    window.addEventListener('crux:site-updated', handler);
    return () => window.removeEventListener('crux:site-updated', handler);
  }, []);
  return site;
}

/**
 * SEO por página: título, descripción, canonical, OG y Twitter sobre SITE_URL.
 */
export function useSeo({ title, description, ogImage, type = 'website' }) {
  const site = useSite();
  useEffect(() => {
    const t = typeof title === 'function' ? title(site) : title;
    const d = typeof description === 'function' ? description(site) : description;
    const img = typeof ogImage === 'function' ? ogImage(site) : ogImage;

    if (t) document.title = t;

    const setMetaName = (name, content) => {
      if (!content) return;
      let el = document.querySelector(`meta[name="${name}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute('name', name);
        document.head.appendChild(el);
      }
      el.content = content;
    };
    const setOG = (prop, content) => {
      if (!content) return;
      let el = document.querySelector(`meta[property="${prop}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute('property', prop);
        document.head.appendChild(el);
      }
      el.content = content;
    };

    const stripBase = pathname => {
      const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
      if (base && pathname.startsWith(base)) {
        const rest = pathname.slice(base.length);
        return rest.startsWith('/') ? rest : `/${rest}`;
      }
      return pathname;
    };
    const rawPath = stripBase(typeof window !== 'undefined' ? window.location.pathname : '/');
    const canonicalPath = rawPath === '/' ? '/' : rawPath.endsWith('/') ? rawPath : `${rawPath}/`;
    const canonicalUrl = `${SITE_URL}${canonicalPath}`;

    const absolute = value => {
      const s = String(value || '');
      if (/^https?:\/\//i.test(s)) return s;
      const clean = stripBase(s.startsWith('/') ? s : `/${s}`);
      return `${SITE_URL}${clean}`;
    };
    const image = absolute(img || ogImageForRoute(rawPath));

    let linkCanonical = document.querySelector('link[rel="canonical"]');
    if (!linkCanonical) {
      linkCanonical = document.createElement('link');
      linkCanonical.setAttribute('rel', 'canonical');
      document.head.appendChild(linkCanonical);
    }
    linkCanonical.href = canonicalUrl;

    setMetaName('description', d);
    setOG('og:title', t);
    setOG('og:description', d);
    setOG('og:url', canonicalUrl);
    setOG('og:image', image);
    setOG('og:type', type);
    setMetaName('twitter:card', 'summary_large_image');
    setMetaName('twitter:title', t);
    setMetaName('twitter:description', d);
    setMetaName('twitter:image', image);
  }, [site, title, description, ogImage, type]);
}

export default SITE;
