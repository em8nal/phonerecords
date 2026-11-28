/**
 * Banners de la portada (carrusel). Se eligen por fechas: `getActiveBanners()`
 * devuelve todas las entradas con `startsAt <= now < endsAt`, ordenadas por
 * `priority` ascendente y luego por `startsAt` descendente. `getActiveBanner()`
 * devuelve la primera (compatibilidad).
 *
 * Para agregar un lanzamiento: añadir una entrada a BANNER_ENTRIES con su
 * `priority` (1 = primero en el carrusel).
 *
 * Prueba: `pnpm test:banners` (usa scripts/ts-resolve-hook.mjs para resolver `./release-date`).
 */

import { isReleased as isReleasedOn } from "./release-date";

export type Localized = { es: string; en: string };

export type BannerEntry = {
  slug: string;
  /** Orden en el carrusel: menor = antes. */
  priority: number;
  artist: string;
  title: Localized;
  eyebrow?: Localized;
  /** Fecha de lanzamiento, "YYYY-MM-DD", en hora de Chile (America/Santiago). */
  releaseDate: string;
  /** Inicio de la ventana del banner (ISO con offset). */
  startsAt: string;
  /** Fin de la ventana (exclusivo). Sin valor = no expira. */
  endsAt?: string;
  image: {
    /** >= 768px, 16:9 */
    desktop: string;
    /** < 768px, 4:5 */
    mobile: string;
    alt: Localized;
  };
  cta: {
    /** Absoluto (https://...) o relativo sin idioma (se prefija /es o /en). */
    href: string;
    /** Si es true, se abre en pestaña nueva. Por defecto se infiere (href absoluto = externo). */
    external?: boolean;
    beforeRelease: Localized;
    afterRelease: Localized;
  };
  /** Ruta relativa sin prefijo de idioma, p. ej. "/releases/slug". */
  secondaryHref: string;
};

const IMAGE = {
  desktop: "/media/klaus-b/destellos-hero.jpg",
  mobile: "/media/klaus-b/destellos-hero-mobile.jpg",
  alt: {
    // Neutro a propósito: la foto desktop lleva flauta y la móvil saxofón.
    es: "Klaus B, retrato en blanco y negro",
    en: "Klaus B, black and white portrait",
  },
} as const;

// Portada provisional como hero (la banda aún no envía foto; X17). Arte oficial del single.
const LA_FUERZA_IMAGE = {
  desktop: "/media/newen-afrobeat/la-fuerza-hero.jpg",
  mobile: "/media/newen-afrobeat/la-fuerza-hero-mobile.jpg",
  alt: {
    es: "Portada de La Fuerza: ilustración de una montaña nevada, un desierto rojo y una laguna con flamencos",
    en: "La Fuerza cover art: illustration of a snow-capped mountain, a red desert and a lagoon with flamingos",
  },
};

const EN_VELA_IMAGE = {
  desktop: "/media/rosario-lircay/en-vela-hero.jpg",
  mobile: "/media/rosario-lircay/en-vela-hero-mobile.jpg",
  alt: {
    es: "Rosario Lircay, retrato nocturno en la calle",
    en: "Rosario Lircay, night portrait on the street",
  },
};

// Foto de prensa "KLAUS B 1" (31-10) en B/N: la única horizontal de la serie. Distinta de IMAGE para
// que los dos slides de Klaus B de diciembre no repitan foto. El recorte móvil va alineado a la
// derecha (el perfil de la izquierda queda fuera), así que el alt no nombra el perfil.
const UN_REZO_VIDEO_IMAGE = {
  desktop: "/media/klaus-b/un-rezo-hero.jpg",
  mobile: "/media/klaus-b/un-rezo-hero-mobile.jpg",
  alt: {
    es: "Klaus B en una foto de exposición múltiple: su rostro se repite varias veces mientras gira la cabeza; camisa oscura sobre fondo negro, en blanco y negro",
    en: "Klaus B in a multiple-exposure photo: his face repeats several times as he turns his head; dark shirt against a black background, in black and white",
  },
};

export const BANNER_ENTRIES: BannerEntry[] = [
  {
    // En Vela (Rosario Lircay) · segundo tras Destellos hasta su salida (va antes que La Fuerza por orden de estreno)
    slug: "rosario-lircay-en-vela",
    priority: 2,
    artist: "Rosario Lircay",
    title: { es: "En Vela", en: "En Vela" },
    eyebrow: { es: "Nuevo single · 23 de octubre", en: "New single · October 23" },
    releaseDate: "2026-10-23",
    startsAt: "2026-10-21T00:00:00-03:00",
    endsAt: "2026-10-23T00:00:00-03:00",
    image: EN_VELA_IMAGE,
    cta: {
      href: "https://onerpm.link/105010589210",
      beforeRelease: { es: "Pre-save", en: "Pre-save" },
      afterRelease: { es: "Escuchar", en: "Listen" },
    },
    secondaryHref: "/releases/rosario-lircay-en-vela",
  },
  {
    // En Vela (Rosario Lircay) · ya publicado: tras La Fuerza y Klaus B (Destellos hasta el 31-10,
    // luego Un Rezo en pre-save; Un Rezo va antes por startsAt más reciente)
    slug: "rosario-lircay-en-vela",
    priority: 2,
    artist: "Rosario Lircay",
    title: { es: "En Vela", en: "En Vela" },
    eyebrow: { es: "Nuevo single · 23 de octubre", en: "New single · October 23" },
    releaseDate: "2026-10-23",
    startsAt: "2026-10-23T00:00:00-03:00",
    endsAt: "2026-11-05T00:00:00-03:00",
    image: EN_VELA_IMAGE,
    cta: {
      href: "https://onerpm.link/105010589210",
      beforeRelease: { es: "Pre-save", en: "Pre-save" },
      afterRelease: { es: "Escuchar", en: "Listen" },
    },
    secondaryHref: "/releases/rosario-lircay-en-vela",
  },
  {
    // La Fuerza (Newen) · hasta el estreno de Destellos va segundo
    slug: "newen-afrobeat-la-fuerza",
    priority: 2,
    artist: "Newen Afrobeat",
    title: { es: "La Fuerza", en: "La Fuerza" },
    eyebrow: { es: "Nuevo single · 30 de octubre", en: "New single · October 30" },
    releaseDate: "2026-10-30",
    startsAt: "2026-10-21T00:00:00-03:00",
    endsAt: "2026-10-23T00:00:00-03:00",
    image: LA_FUERZA_IMAGE,
    cta: {
      href: "https://orcd.co/npk70nb",
      beforeRelease: { es: "Pre-save", en: "Pre-save" },
      afterRelease: { es: "Escuchar", en: "Listen" },
    },
    secondaryHref: "/releases/newen-afrobeat-la-fuerza",
  },
  {
    // La Fuerza (Newen) · primero hasta que salga Un Rezo. Del 31-10 al 05-11 el estreno más próximo
    // es Un Rezo, pero por decisión de Claudio (29-10) La Fuerza sigue primera en su semana de estreno.
    slug: "newen-afrobeat-la-fuerza",
    priority: 1,
    artist: "Newen Afrobeat",
    title: { es: "La Fuerza", en: "La Fuerza" },
    eyebrow: { es: "Nuevo single · 30 de octubre", en: "New single · October 30" },
    releaseDate: "2026-10-30",
    startsAt: "2026-10-23T00:00:00-03:00",
    endsAt: "2026-11-05T00:00:00-03:00",
    image: LA_FUERZA_IMAGE,
    cta: {
      href: "https://orcd.co/npk70nb",
      beforeRelease: { es: "Pre-save", en: "Pre-save" },
      afterRelease: { es: "Escuchar", en: "Listen" },
    },
    secondaryHref: "/releases/newen-afrobeat-la-fuerza",
  },
  {
    // La Fuerza (Newen) · ya publicado: segundo tras Klaus B y, en diciembre, tercero tras el
    // álbum y el videoclip de Un Rezo (p20: hasta el 31-12)
    slug: "newen-afrobeat-la-fuerza",
    priority: 2,
    artist: "Newen Afrobeat",
    title: { es: "La Fuerza", en: "La Fuerza" },
    eyebrow: { es: "Nuevo single · 30 de octubre", en: "New single · October 30" },
    releaseDate: "2026-10-30",
    startsAt: "2026-11-05T00:00:00-03:00",
    endsAt: "2027-01-01T00:00:00-03:00",
    image: LA_FUERZA_IMAGE,
    cta: {
      href: "https://orcd.co/npk70nb",
      beforeRelease: { es: "Pre-save", en: "Pre-save" },
      afterRelease: { es: "Escuchar", en: "Listen" },
    },
    secondaryHref: "/releases/newen-afrobeat-la-fuerza",
  },
  {
    // Destellos de ti (Klaus B) · hasta el 31-10: Klaus B conserva un solo lugar y desde ahí lo
    // ocupa el pre-save de Un Rezo (máx. 4 slides).
    slug: "klaus-b-destellos-de-ti",
    priority: 1,
    artist: "Klaus B",
    title: { es: "Destellos de ti", en: "Destellos de ti" },
    eyebrow: { es: "Nuevo single · 22 de octubre", en: "New single · October 22" },
    releaseDate: "2026-10-22",
    startsAt: "2026-10-20T00:00:00-03:00",
    endsAt: "2026-10-31T00:00:00-03:00",
    image: IMAGE,
    cta: {
      href: "https://onerpm.link/102211016130",
      beforeRelease: { es: "Pre-save", en: "Pre-save" },
      afterRelease: { es: "Escuchar", en: "Listen" },
    },
    secondaryHref: "/releases/klaus-b-destellos-de-ti",
  },
  {
    // Un Rezo (Klaus B) · pre-save del 31-10 al estreno, segundo tras La Fuerza. Misma foto que la
    // entrada del 05-11: la portada es cuadrada y el recorte 16:9 / 4:5 le cortaría el título, y
    // Destellos sale del carrusel en el mismo instante, así que la foto no se repite.
    slug: "klaus-b-un-rezo",
    priority: 2,
    artist: "Klaus B",
    title: { es: "Un Rezo", en: "Un Rezo" },
    eyebrow: { es: "Nuevo single · 5 de noviembre", en: "New single · November 5" },
    releaseDate: "2026-11-05",
    startsAt: "2026-10-31T00:00:00-03:00",
    endsAt: "2026-11-05T00:00:00-03:00",
    image: IMAGE,
    cta: {
      href: "https://onerpm.link/106214256083",
      beforeRelease: { es: "Pre-save", en: "Pre-save" },
      afterRelease: { es: "Escuchar", en: "Listen" },
    },
    secondaryHref: "/releases/klaus-b-un-rezo",
  },
  {
    // Un Rezo (Klaus B) · publicado: primero hasta el álbum
    slug: "klaus-b-un-rezo",
    priority: 1,
    artist: "Klaus B",
    title: { es: "Un Rezo", en: "Un Rezo" },
    eyebrow: { es: "Nuevo single · 5 de noviembre", en: "New single · November 5" },
    releaseDate: "2026-11-05",
    startsAt: "2026-11-05T00:00:00-03:00",
    endsAt: "2026-11-20T00:00:00-03:00",
    // No hay foto propia aún: se reutiliza la de Destellos de ti.
    image: IMAGE,
    cta: {
      href: "https://onerpm.link/106214256083",
      beforeRelease: { es: "Pre-save", en: "Pre-save" },
      afterRelease: { es: "Escuchar", en: "Listen" },
    },
    secondaryHref: "/releases/klaus-b-un-rezo",
  },
  {
    // Una Cuota De Caos (Klaus B) · primero desde el 20-11, sin fin. La portada no va como imagen:
    // su título choca con el h2, el recorte 4:5 la corta y la regla del sitio es B/N.
    slug: "klaus-b-una-cuota-de-caos",
    priority: 1,
    artist: "Klaus B",
    title: { es: "Una Cuota De Caos", en: "Una Cuota De Caos" },
    eyebrow: { es: "Álbum · 20 de noviembre", en: "Album · November 20" },
    releaseDate: "2026-11-20",
    startsAt: "2026-11-20T00:00:00-03:00",
    image: IMAGE,
    cta: {
      // Relativo (se prefija el idioma): la ficha del álbum, que lleva a las plataformas. Si la
      // ficha suma un smartLink (ONErpm), este href pasa a ser ese smartLink (test:banners, regla 4).
      href: "/releases/klaus-b-una-cuota-de-caos",
      beforeRelease: { es: "Escuchar el álbum", en: "Listen to the album" },
      afterRelease: { es: "Escuchar el álbum", en: "Listen to the album" },
    },
    secondaryHref: "/releases/klaus-b-una-cuota-de-caos",
  },
  {
    // Videoclip de Un Rezo (Klaus B, subido el 09-11) · segundo en diciembre, tras el álbum y antes
    // de La Fuerza (misma prioridad; va antes por startsAt más reciente). Es el único caso de dos
    // slides del mismo artista a la vez (test:banners, SAME_ARTIST_OK). releaseDate = día del video,
    // que valida el eyebrow.
    slug: "klaus-b-un-rezo-videoclip",
    priority: 2,
    artist: "Klaus B",
    title: { es: "Un Rezo", en: "Un Rezo" },
    eyebrow: { es: "Videoclip · 9 de noviembre", en: "Music video · November 9" },
    releaseDate: "2026-11-09",
    startsAt: "2026-12-01T00:00:00-03:00",
    endsAt: "2027-01-01T00:00:00-03:00",
    image: UN_REZO_VIDEO_IMAGE,
    cta: {
      // Relativo: la ficha del video en el sitio (se prefija el idioma).
      href: "/videos/klaus-b-un-rezo",
      beforeRelease: { es: "Ver el videoclip", en: "Watch the video" },
      afterRelease: { es: "Ver el videoclip", en: "Watch the video" },
    },
    secondaryHref: "/releases/klaus-b-un-rezo",
  },
  {
    slug: "con-fusion-cuantas-veces",
    priority: 3, // 21-10: baja un puesto para dejar primero lo que está por salir
    artist: "Con.fusión",
    title: { es: "Cuántas veces", en: "Cuántas veces" },
    eyebrow: {
      es: "Nuevo single · feat. NuVee · prod. ecamhi",
      en: "New single · feat. NuVee · prod. ecamhi",
    },
    releaseDate: "2026-10-01",
    startsAt: "2026-10-20T00:00:00-03:00",
    endsAt: "2026-12-01T00:00:00-03:00",
    image: {
      desktop: "/media/con-fusion/cuantas-veces-hero.jpg",
      mobile: "/media/con-fusion/cuantas-veces-hero-mobile.jpg",
      alt: {
        es: "Con.fusión (Catalina Aguilera) en una azotea de Santiago, cielo cubierto y edificios al fondo; foto en blanco y negro",
        en: "Con.fusión (Catalina Aguilera) on a Santiago rooftop, overcast sky and buildings behind; black-and-white photo",
      },
    },
    cta: {
      href: "https://www.youtube.com/watch?v=lPXsqrH4SU4",
      external: true,
      beforeRelease: { es: "Ver video", en: "Watch video" },
      afterRelease: { es: "Ver video", en: "Watch video" },
    },
    secondaryHref: "/releases/con-fusion-cuantas-veces",
  },
  {
    slug: "con-fusion-la-banca",
    priority: 3,
    artist: "Con.fusión",
    title: { es: "La Banca · Oído Alterno", en: "La Banca · Oído Alterno" },
    eyebrow: {
      es: "Sesión en vivo · con Matiah Chinaski, Búfalo Dit y DJ Pérez",
      en: "Live session · with Matiah Chinaski, Búfalo Dit & DJ Pérez",
    },
    releaseDate: "2026-09-12",
    startsAt: "2026-10-20T00:00:00-03:00",
    endsAt: "2026-10-21T00:00:00-03:00", // retirado del carrusel el 21-10 (máx. 4 slides); sigue en el catálogo
    image: {
      desktop: "/media/con-fusion/la-banca-hero.jpg",
      mobile: "/media/con-fusion/la-banca-hero-mobile.jpg",
      alt: {
        es: "Con.fusión cantando en la sesión La Banca",
        en: "Con.fusión singing at the La Banca session",
      },
    },
    cta: {
      href: "https://www.youtube.com/watch?v=QZ4IAyPVfP0",
      external: true,
      beforeRelease: { es: "Ver sesión", en: "Watch session" },
      afterRelease: { es: "Ver sesión", en: "Watch session" },
    },
    secondaryHref: "/artistas/con-fusion",
  },
];

/**
 * El lanzamiento se considera cumplido desde las 00:00 (America/Santiago) del
 * `releaseDate`. Delegado a `lib/release-date.ts` (única fuente de la regla).
 */
export function isReleased(entry: Pick<BannerEntry, "releaseDate">, now: Date = new Date()): boolean {
  return isReleasedOn(entry.releaseDate, now.getTime());
}

/** Todas las entradas activas en `now`, por prioridad y luego la más reciente primero. */
export function getActiveBanners(now: Date = new Date()): BannerEntry[] {
  const t = now.getTime();
  return BANNER_ENTRIES.filter((entry) => {
    const start = Date.parse(entry.startsAt);
    const end = entry.endsAt ? Date.parse(entry.endsAt) : Infinity;
    return start <= t && t < end;
  }).sort(
    (a, b) => a.priority - b.priority || Date.parse(b.startsAt) - Date.parse(a.startsAt),
  );
}

export function getActiveBanner(now: Date = new Date()): BannerEntry | null {
  return getActiveBanners(now)[0] ?? null;
}
