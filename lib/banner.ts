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
  /**
   * Portada del lanzamiento (cuadrada, en color: la única excepción a la regla B/N del sitio es el
   * arte de los lanzamientos). Se muestra junto al título para que el slide se lea como el disco y
   * no como un single con la misma foto. Opcional.
   */
  cover?: { src: string; alt: Localized };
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

// Mismo arte que La Fuerza, con un alt que explica por qué aparece en el slide de VAM.
const VAM_2027_IMAGE = {
  ...LA_FUERZA_IMAGE,
  alt: {
    es: "Arte de La Fuerza, de Newen Afrobeat: ilustración de una montaña nevada, un desierto rojo y una laguna con flamencos",
    en: "Art from La Fuerza by Newen Afrobeat: illustration of a snow-capped mountain, a red desert and a lagoon with flamingos",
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

// Cuadro oficial del videoclip de Un Rezo (dir. Matías Burgos), en B/N, desde el 02-12. Reemplaza la
// foto de prensa usada hasta el 01-12. El recorte móvil 4:5 va centrado en la bailarina. Sin nombre en el alt: no se identifica a nadie por la cara.
const UN_REZO_VIDEO_IMAGE = {
  desktop: "/media/klaus-b/un-rezo-video-hero.jpg",
  mobile: "/media/klaus-b/un-rezo-video-hero-mobile.jpg",
  alt: {
    es: "Cuadro del videoclip de Un Rezo: una bailarina con vestido largo entre los árboles de un bosque, en blanco y negro",
    en: "Still from the Un Rezo music video: a dancer in a long dress among the trees of a forest, in black and white",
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
    eyebrow: { es: "Single · 30 de octubre", en: "Single · October 30" },
    releaseDate: "2026-10-30",
    startsAt: "2026-11-05T00:00:00-03:00",
    endsAt: "2027-01-01T00:00:00-03:00",
    image: LA_FUERZA_IMAGE,
    cta: {
      href: "https://orcd.co/npk70nb",
      beforeRelease: { es: "Pre-save", en: "Pre-save" },
      afterRelease: { es: "Escuchar single", en: "Listen to the single" },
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
    // Una Cuota De Caos (Klaus B) · primero desde el 20-11, sin fin. La portada no va de fondo (su
    // título choca con el h2 y el recorte 4:5 la corta): desde el 02-12 va chica junto al título (`cover`).
    slug: "klaus-b-una-cuota-de-caos",
    priority: 1,
    artist: "Klaus B",
    title: { es: "Una Cuota De Caos", en: "Una Cuota De Caos" },
    eyebrow: { es: "Álbum · 20 de noviembre de 2026", en: "Album · November 20, 2026" },
    releaseDate: "2026-11-20",
    startsAt: "2026-11-20T00:00:00-03:00",
    image: IMAGE,
    cta: {
      // Smart link de ONErpm del álbum (P0-3, 02-12), igual al `smartLink` de la ficha (test:banners, regla 4).
      href: "https://onerpm.link/753190526191",
      beforeRelease: { es: "Escuchar disco", en: "Listen to the album" },
      afterRelease: { es: "Escuchar disco", en: "Listen to the album" },
    },
    secondaryHref: "/releases/klaus-b-una-cuota-de-caos",
    cover: {
      src: "/releases/klaus-b-una-cuota-de-caos.jpg",
      alt: { es: "Portada del álbum Una Cuota De Caos", en: "Una Cuota De Caos album cover" },
    },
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
      beforeRelease: { es: "Ver video", en: "Watch video" },
      afterRelease: { es: "Ver video", en: "Watch video" },
    },
    secondaryHref: "/releases/klaus-b-un-rezo",
  },
  {
    // La Receta del Caldo (GESTOSIMPLE, con Klaus B y ecamhi) · pedido de Claudio del 09-12. Segundo
    // tras el álbum de Klaus B (misma prioridad que el videoclip y La Fuerza; va antes por startsAt).
    // Fondo: la portada desenfocada y oscurecida (arte del lanzamiento, en color); la portada nítida
    // va chica junto al título (`cover`). `artist` es el principal, así que no repite artista con Klaus B.
    slug: "klaus-b-la-receta-del-caldo",
    priority: 2,
    artist: "GESTOSIMPLE · feat. Klaus B & ecamhi",
    title: { es: "La Receta del Caldo", en: "La Receta del Caldo" },
    eyebrow: { es: "Álbum · 12 de diciembre de 2026", en: "Album · December 12, 2026" },
    releaseDate: "2026-12-12",
    startsAt: "2026-12-09T00:00:00-03:00",
    endsAt: "2027-01-13T00:00:00-03:00",
    image: {
      desktop: "/media/gestosimple/la-receta-del-caldo-hero.jpg",
      mobile: "/media/gestosimple/la-receta-del-caldo-hero-mobile.jpg",
      alt: {
        es: "Portada de La Receta del Caldo, desenfocada",
        en: "La Receta del Caldo cover art, blurred",
      },
    },
    cta: {
      // Spotify desde el 28-12 (decisión de Claudio); antes, Apple Music. La ficha no tiene smartLink.
      href: "https://open.spotify.com/album/2YXMNDBGLHzPHVIPt4lRUD",
      beforeRelease: { es: "Pre-save", en: "Pre-save" },
      afterRelease: { es: "Escuchar disco", en: "Listen to the album" },
    },
    secondaryHref: "/releases/klaus-b-la-receta-del-caldo",
    cover: {
      src: "/releases/klaus-b-la-receta-del-caldo.jpg",
      alt: { es: "Portada del álbum La Receta del Caldo", en: "La Receta del Caldo album cover" },
    },
  },
  {
    // VAM 2027 (Valparaíso): Newen Afrobeat el 14-01 y Klaus B el 15-01, anunciados por vam.la y
    // Portaldisc. Decisión de Claudio del 28-12: slide del 01-01 al 15-01 que lleva a /eventos. Imagen:
    // el arte de La Fuerza, que Newen presenta en VAM (su slide termina el mismo 01-01, sin solaparse).
    // Sin fecha en el eyebrow (la regla 4 la compara con releaseDate); releaseDate = primer concierto.
    slug: "vam-2027",
    priority: 2,
    artist: "Newen Afrobeat · Klaus B",
    title: { es: "VAM 2027", en: "VAM 2027" },
    eyebrow: { es: "En vivo · Valparaíso", en: "Live · Valparaíso" },
    releaseDate: "2027-01-14",
    startsAt: "2027-01-01T00:00:00-03:00",
    endsAt: "2027-01-16T00:00:00-03:00",
    image: VAM_2027_IMAGE,
    cta: {
      href: "/eventos",
      beforeRelease: { es: "Ver fechas", en: "See dates" },
      afterRelease: { es: "Ver fechas", en: "See dates" },
    },
    secondaryHref: "/eventos",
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
