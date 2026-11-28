// Datos de /[lang]/eventos (p20, carril V): textos, metadata, archivo por año y JSON-LD.
//
// Módulo puro junto a la página, como artistas/roster-index.ts. Imports relativos e `import type`:
// lo carga scripts/test-seo.mjs desde Node, sin el alias @/.
import type { Metadata } from "next";
import { getUpcomingEvents, type Event } from "../../../lib/events";
import { pageMetadata } from "../../../lib/seo";
import { getArtistHero, getArtistPortrait } from "../../../lib/artist-media";
import { LABEL_NAME, ORG_ID, SITE, absUrl, artistId, toLang } from "../../../lib/schema";

type Locale = "es" | "en";

/** Estado vacío (M19): sin fechas próximas no se anuncia una gira que ya pasó. */
export const EMPTY = {
  es: {
    eyebrow: "Eventos",
    headline: "Próximas fechas",
    body: "No hay fechas anunciadas por ahora.",
    booking: "Booking y conciertos",
    description:
      "Próximas fechas de los artistas de PHŌNÉ Records. No hay fechas anunciadas por ahora.",
  },
  en: {
    eyebrow: "Events",
    headline: "Upcoming dates",
    body: "No dates announced at the moment.",
    booking: "Booking and concerts",
    description: "Upcoming dates for PHŌNÉ Records artists. No dates announced at the moment.",
  },
} as const;

/** Textos con fechas próximas: genéricos, sin describir una gira concreta. */
export const UPCOMING = {
  es: {
    intro: "Fechas confirmadas de los artistas de PHŌNÉ Records.",
    backHome: "Volver al inicio",
    booking: "Consultas de booking",
    addedDates: "Más fechas se sumarán al calendario.",
    cta: "Escríbenos",
    // Junto a una fecha con previousDate, seguido de la fecha original en formato corto.
    rescheduled: "Reprogramado · antes:",
    // Botón de entradas (enlace externo): texto visible y aviso solo para lectores de pantalla,
    // con el mismo texto que el resto del sitio (releases/[slug], release-status, artistas/[slug]).
    tickets: "Entradas",
    newTab: " (se abre en pestaña nueva)",
  },
  en: {
    intro: "Confirmed dates for PHŌNÉ Records artists.",
    backHome: "Back to home",
    booking: "Booking inquiries",
    addedDates: "More dates will be added to the calendar.",
    cta: "Get in touch",
    rescheduled: "Rescheduled · originally",
    tickets: "Tickets",
    newTab: " (opens in new tab)",
  },
} as const;

// Países de Europa (ISO 3166-1 alfa-2). Rusia y Turquía quedan fuera a propósito: con una fecha
// allí el título cae a "Archivo · <año>" en vez de afirmar "Europa".
const EUROPE = new Set([
  "AD", "AL", "AT", "BA", "BE", "BG", "BY", "CH", "CY", "CZ", "DE", "DK", "EE", "ES", "FI", "FR",
  "GB", "GR", "HR", "HU", "IE", "IS", "IT", "LI", "LT", "LU", "LV", "MC", "MD", "ME", "MK", "MT",
  "NL", "NO", "PL", "PT", "RO", "RS", "SE", "SI", "SK", "SM", "UA", "VA", "XK",
]);

/**
 * Título del archivo de un año, a partir de los datos: "Archivo · Europa <año>" solo si todas sus
 * fechas son en Europa; si no, "Archivo · <año>". Así no queda un título fijo que deje de ser cierto
 * cuando lib/events.ts sume una fecha en otro continente.
 */
export function archiveTitle(year: string, list: Event[], isEs: boolean): string {
  const inEurope = list.length > 0 && list.every((ev) => EUROPE.has(ev.countryCode.toUpperCase()));
  if (isEs) return inEurope ? `Archivo · Europa ${year}` : `Archivo · ${year}`;
  return inEurope ? `Archive · Europe ${year}` : `Archive · ${year}`;
}

// Hasta que lib/events.ts traiga la ciudad por idioma, las ciudades en español con nombre
// propio en inglés se traducen aquí. El resto (Innsbruck, Frick…) es igual en los dos idiomas.
const CITY_EN: Record<string, string> = {
  Ginebra: "Geneva",
  Viena: "Vienna",
  Londres: "London",
  Nápoles: "Naples",
};

export function cityName(ev: Event, isEs: boolean): string {
  return isEs ? ev.city : (CITY_EN[ev.city] ?? ev.city);
}

/** País en el idioma de la página a partir del código ISO; si no se puede, la etiqueta de los datos. */
export function countryName(ev: Event, lang: Locale): string {
  try {
    return new Intl.DisplayNames([lang], { type: "region" }).of(ev.countryCode) ?? ev.country;
  } catch {
    return ev.country;
  }
}

// Las fechas "YYYY-MM-DD" se leen como medianoche UTC: se formatean en UTC para no mostrar el día
// anterior con la hora de Santiago. es-CL y en-GB, como el resto de la página.
const INTL_LOCALE: Record<Locale, string> = { es: "es-CL", en: "en-GB" };
const LONG: Intl.DateTimeFormatOptions = { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" };
const SHORT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" };
const DESCRIPTION: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" };
const fmt = (date: string, locale: Locale, options: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat(INTL_LOCALE[locale], options).format(new Date(date));

/** Fecha de una fila próxima: "11 de agosto de 2027" / "11 August 2027". */
export const longDate = (date: string, locale: Locale): string => fmt(date, locale, LONG);

/** Fecha del archivo y de la fecha original: "9 sept 2026" / "9 Sept 2026". */
export const shortDate = (date: string, locale: Locale): string => fmt(date, locale, SHORT);

/**
 * Descripción con fechas próximas. Con una sola fecha la nombra entera (artista, sala, ciudad y
 * día); con dos o más, las ciudades sin repetir en orden de fecha. Si pasa de 160 caracteres, la
 * frase genérica.
 */
export function upcomingDescription(events: Event[], isEs: boolean): string {
  const locale: Locale = isEs ? "es" : "en";
  let full: string;
  if (events.length === 1) {
    const [ev] = events;
    const where = `${ev.venue} (${cityName(ev, isEs)}), ${fmt(ev.date, locale, DESCRIPTION)}`;
    full = isEs
      ? `Próxima fecha de los artistas de PHŌNÉ Records: ${ev.artistName} en ${where}.`
      : `Next date for PHŌNÉ Records artists: ${ev.artistName} at ${where}.`;
  } else {
    const cities = [...new Set(events.map((ev) => cityName(ev, isEs)))];
    const list = new Intl.ListFormat(locale, { type: "conjunction" }).format(cities);
    full = isEs
      ? `Próximas fechas de los artistas de PHŌNÉ Records: ${list}.`
      : `Upcoming dates for PHŌNÉ Records artists: ${list}.`;
  }
  if ([...full].length <= 160) return full;
  return isEs ? "Próximas fechas de los artistas de PHŌNÉ Records." : "Upcoming dates for PHŌNÉ Records artists.";
}

/**
 * Metadata de /eventos con las fechas próximas a `now`. Con fechas, el título dice "Próximas
 * fechas", como el h1 (una sola fecha no es una "gira"); sin fechas, ni el título anuncia nada.
 */
export function eventosMetadata(lang: string, now: Date = new Date()): Metadata {
  const locale = toLang(lang);
  const isEs = locale === "es";
  const upcoming = getUpcomingEvents(now);
  const hasDates = upcoming.length > 0;
  return pageMetadata({
    lang,
    path: "/eventos",
    title: hasDates ? (isEs ? "Eventos · Próximas fechas" : "Events · Upcoming dates") : isEs ? "Eventos" : "Events",
    description: hasDates ? upcomingDescription(upcoming, isEs) : EMPTY[locale].description,
    // Sin fechas próximas la página no se indexa (y sale del sitemap, app/sitemap.ts). El archivo
    // de fechas pasadas no cambia esa regla: son pocas filas y la función de la página es anunciar
    // lo que viene (decisión del carril Q, lote 4).
    noindex: !hasDates,
  });
}

export type ArchiveGroup = { year: string; title: string; artists: string; list: Event[] };

/** Archivo: fechas pasadas agrupadas por año (el más reciente primero), filas en orden de fecha. */
export function archiveGroups(past: Event[], isEs: boolean): ArchiveGroup[] {
  return [...new Set(past.map((ev) => ev.date.slice(0, 4)))]
    .sort((a, b) => b.localeCompare(a))
    .map((year) => {
      const list = past.filter((ev) => ev.date.startsWith(year)).sort((a, b) => a.date.localeCompare(b.date));
      return {
        year,
        title: archiveTitle(year, list, isEs),
        artists: [...new Set(list.map((ev) => ev.artistName))].join(" · "),
        list,
      };
    });
}

/**
 * Descripción de un MusicEvent, armada solo con los datos de la fecha (sin `notes`, que en el
 * archivo traen precios y textos de venta): "Newen Afrobeat en vivo en The Jazz Cafe (Londres,
 * Reino Unido)." y, si se reprogramó, la fecha original.
 */
export function eventDescription(ev: Event, isEs: boolean): string {
  const locale: Locale = isEs ? "es" : "en";
  const place = `${ev.venue} (${cityName(ev, isEs)}, ${countryName(ev, locale)})`;
  const base = isEs ? `${ev.artistName} en vivo en ${place}.` : `${ev.artistName} live at ${place}.`;
  if (!ev.previousDate) return base;
  const before = fmt(ev.previousDate, locale, DESCRIPTION);
  return isEs ? `${base} Fecha reprogramada; la original era el ${before}.` : `${base} Rescheduled from ${before}.`;
}

/** Imágenes del artista para el MusicEvent: hero 16:9 y retrato 1:1 (Google pide varias proporciones). */
function eventImages(ev: Event): string[] {
  return [getArtistHero(ev.artistSlug)?.desktop, getArtistPortrait(ev.artistSlug)]
    .filter((src): src is string => Boolean(src))
    .map(absUrl);
}

/**
 * JSON-LD de /eventos: un MusicEvent por fecha próxima y la BreadcrumbList. Las fechas del archivo
 * no llevan MusicEvent (ya pasaron). Una fecha reprogramada (previousDate) va como
 * EventRescheduled con previousStartDate; el resto, EventScheduled. El intérprete usa el `@id`
 * único del artista (artistId), el mismo de la ficha, y el organizador el `@id` del sello
 * (ORG_ID). Sin `endDate` ni hora en `startDate`: Event no trae la hora (mejora pendiente).
 */
export function eventsJsonLd(events: Event[], lang: string) {
  const locale = toLang(lang);
  const isEs = locale === "es";
  return {
    "@context": "https://schema.org",
    "@graph": [
      ...events.map((ev) => {
        const image = eventImages(ev);
        return {
          "@type": "MusicEvent",
          name: `${ev.artistName} · ${ev.venue}`,
          description: eventDescription(ev, isEs),
          ...(image.length > 0 ? { image } : {}),
          startDate: ev.date,
          ...(ev.previousDate ? { previousStartDate: ev.previousDate } : {}),
          eventStatus: ev.previousDate ? "https://schema.org/EventRescheduled" : "https://schema.org/EventScheduled",
          eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
          location: {
            "@type": "Place",
            name: ev.venue,
            address: {
              "@type": "PostalAddress",
              addressLocality: cityName(ev, isEs),
              addressCountry: ev.countryCode,
            },
          },
          performer: {
            "@type": "MusicGroup",
            "@id": artistId(ev.artistSlug),
            name: ev.artistName,
            url: `${SITE}/${locale}/artistas/${ev.artistSlug}`,
          },
          organizer: {
            "@type": "Organization",
            "@id": ORG_ID,
            name: LABEL_NAME,
            url: SITE,
          },
          ...(ev.ticketsUrl
            ? {
                offers: {
                  "@type": "Offer",
                  url: ev.ticketsUrl,
                  availability: "https://schema.org/InStock",
                },
              }
            : {}),
        };
      }),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: LABEL_NAME, item: `${SITE}/${locale}` },
          { "@type": "ListItem", position: 2, name: isEs ? "Eventos" : "Events", item: `${SITE}/${locale}/eventos` },
        ],
      },
    ],
  };
}
