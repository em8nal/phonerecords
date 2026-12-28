// Standalone data for /catalogo and /releases/[slug] pages.
// Each release has its own slug for SEO-rich individual pages.
// Datos: un archivo por ficha en content/releases/<slug>.json (esquema en content/README.md), que
// llegan por el índice generado content/generated/releases.ts (pnpm content:index).
// Fuentes de los datos: informacion.md, Bandcamp y las listas de créditos.
import { releaseEntries } from "../content/generated/releases";
import { getArtist, artistCreditNames } from "./artists";
import { translations, type Language } from "./translations";

export type ReleaseCredit = { role: string; name: string };

export type Track = {
  n: number;
  title: string;
  duration?: string; // mm:ss
  composer?: string;
  guests?: string[];
};

export type Release = {
  slug: string;
  title: string;
  artistSlug: string;
  artistName: string;
  releaseDate: string; // ISO yyyy-mm-dd, yyyy-mm or yyyy (fecha parcial si no se conoce el día)
  year: number;
  type: "album" | "ep" | "single" | "live" | "mixtape" | "compilation";
  format: string; // human-readable (e.g. "LP · vinilo + digital")
  label?: string;
  description: { es: string; en: string };
  tracklist?: Track[];
  credits?: ReleaseCredit[];
  /** `label` en español o nombre de plataforma; /en la traduce con releaseLinkLabel (LINK_LABEL_EN). */
  links?: { label: string; href: string }[];
  cover?: string;
  /** Co-credited roster artists; release appears under their filter too. */
  featuredArtistSlugs?: string[];
  /**
   * Otros artistas del roster que firman como artistas principales junto a `artistSlug` (p. ej.
   * "Ziervo, Con.fusión & Rosario Lircay"): la obra cuenta como propia también en sus fichas, no
   * como participación (decisión del 09-12-2026). No repite `artistSlug` ni `featuredArtistSlugs`.
   */
  coArtistSlugs?: string[];
  /**
   * El artista de `artistSlug` participa (feat., productor o invitado) en una obra cuyo
   * artista principal no es del roster. Si firma como artista principal junto a otros (coprincipal),
   * es obra propia y no lleva este campo (09-12-2026) (p. ej. "Diego de la Noche feat. Enrique Camhi"). En su ficha
   * va en "Participaciones" y no en la discografía propia (02-12-2026). Sin valor = obra propia.
   */
  participation?: true;
  /** Pre-save / listen smart link (e.g. ONErpm). Drives the primary button on the release page. */
  smartLink?: string;
  // Sin campo `video`: el video de la ficha sale de lib/videos.ts (releaseVideo, 16c).
};

/** La entrada tal cual, sin el campo `order` de content/ (solo sirve para ordenar). */
function withoutOrder<T extends { order: number }>(e: T): Omit<T, "order"> {
  const c: Partial<T> = { ...e };
  delete c.order;
  return c as Omit<T, "order">;
}

/**
 * Fichas en el orden de `order` de content/releases/*.json. La posición importa: el sitemap las
 * recorre así y los sorts por fecha (catálogo, getReleasesByArtist, "Aparece en") desempatan por ella.
 */
export const releases: Release[] = (releaseEntries as (Release & { order: number })[])
  .slice()
  .sort((a, b) => a.order - b.order)
  .map(withoutOrder);

export const releaseSlugs = releases.map((r) => r.slug);

export function getRelease(slug: string): Release | undefined {
  return releases.find((r) => r.slug === slug);
}

export function getReleasesByArtist(artistSlug: string): Release[] {
  return releases
    .filter((r) => r.artistSlug === artistSlug)
    .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));
}

export function getAllReleasesSorted(): Release[] {
  return [...releases].sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));
}

/** Recurso de Spotify que la ficha de lanzamiento puede embeber. */
export type SpotifyRef = { kind: "album" | "track" | "playlist"; id: string };

const SPOTIFY_REF_RE =
  /open\.spotify\.com\/(?:intl-[a-z]{2}\/)?(album|track|playlist)\/([A-Za-z0-9]{22})(?![A-Za-z0-9])/;

/**
 * Primer enlace de `links` que apunta a un álbum, una canción o una lista de
 * Spotify (los perfiles /artist/ no cuentan). Vive en lib y no en
 * components/spotify-embed.tsx porque un server component no puede llamar
 * funciones de un módulo "use client".
 */
export function spotifyRefFromLinks(links?: { href: string }[]): SpotifyRef | null {
  for (const l of links ?? []) {
    const m = SPOTIFY_REF_RE.exec(l.href);
    if (m) return { kind: m[1] as SpotifyRef["kind"], id: m[2] };
  }
  return null;
}

/**
 * Etiquetas de `links` escritas en español que cambian en /en. Las demás son nombres de
 * plataforma ("Spotify", "Apple Music", "Qobuz (hi-res)"…) y se muestran igual en ambos idiomas.
 * "Todas las plataformas" nombra el smart link por su destino, no por una acción: "Pre-save" es
 * falso después del estreno y "Escuchar", antes. `pnpm test:releases` exige que cada etiqueta sea
 * una clave de este mapa o un nombre de plataforma conocido.
 */
export const LINK_LABEL_EN: Record<string, string> = {
  "Todas las plataformas": "All platforms",
  "Spotify (artista)": "Spotify (artist)",
};

/** Etiqueta de un enlace de la ficha en el idioma de la página. */
export function releaseLinkLabel(label: string, lang: string): string {
  if (lang === "es") return label;
  return Object.hasOwn(LINK_LABEL_EN, label) ? LINK_LABEL_EN[label] : label;
}

// Formato único (09-12-2026): patrón y etiqueta EN en un módulo sin datos, apto para componentes cliente.
export { RELEASE_FORMAT_RE, releaseFormatLabel } from "./release-format";

/** Nombre del sello tal como aparece en `label` cuando PHŌNÉ edita el lanzamiento. */
export const PHONE_LABEL = "PHŌNÉ Records";

/** True cuando el lanzamiento lo edita PHŌNÉ (`label === PHONE_LABEL`), no solo lo distribuye. */
export function isPhoneRelease(r: Pick<Release, "label">): boolean {
  return r.label === PHONE_LABEL;
}

/**
 * Sufijo que agrega la plantilla de título de lib/site-metadata.ts (`'%s — PHŌNÉ Records'`).
 * `pnpm test:releases` comprueba que ambos coincidan.
 */
export const TITLE_SUFFIX = " — PHŌNÉ Records";

/** Tope de caracteres del <title> de una ficha de lanzamiento. */
export const MAX_TITLE_LENGTH = 60;

const FEAT_RE = /\s+(?:feat\.|ft\.|featuring)\s.*$/i;

/** True si `text` nombra al artista por alguno de `names` (minúsculas, sin plegar tildes). */
function namesArtist(text: string, names: readonly string[]): boolean {
  const t = text.toLowerCase();
  return names.some((n) => t.includes(n.toLowerCase()));
}

/**
 * Título de la ficha de lanzamiento, de ≤ 60 caracteres con el sufijo del sitio, que siempre
 * nombra al artista del roster (`artistSlug`) por su nombre, `alternateName` o `aliases`.
 * Cuando el artista acreditado no es del roster (participaciones y coprincipales con el nombre
 * largo), se agrega "con <roster>" / "with <roster>". La condición es el `artistSlug`, no
 * `participation`.
 * Candidatos por grupos, en orden: 1) "título — artista" y "título — artista sin el feat. …",
 * cada uno con "con <roster>" si no lo nombra; 2) el título solo, si ya nombra al roster;
 * 3) "título — <roster>" para la obra propia o de coprincipal; en las participaciones (o si
 * `artistName` no nombra al roster) "título, con <roster>" / "título, with <roster>", para no
 * atribuirle la obra ajena. En cada grupo se prueban primero todos con el sufijo
 * (`absolute: false`) y después sin él (`absolute: true`): la marca gana al "feat. …", pero el
 * artista principal gana a la marca. Si nada cabe, el título cortado + "… — <roster>" (o
 * "…, con <roster>").
 */
export function releaseTitle(
  r: Pick<Release, "title" | "artistName" | "artistSlug" | "participation">,
  lang: Language = "es",
): { text: string; absolute: boolean } {
  const artist = getArtist(r.artistSlug);
  const roster = artist?.name ?? r.artistName;
  const names = artist ? artistCreditNames(artist) : [r.artistName];
  const withWord = translations[lang].releases.with;
  // "título — crédito" tal cual si ya nombra al roster; si no, con "con <roster>" al final.
  const withRoster = (credit: string) => {
    const base = `${r.title} — ${credit}`;
    return namesArtist(base, names) ? base : `${base} ${withWord} ${roster}`;
  };
  // Último grupo: "— <roster>" solo si la obra es del roster (propia o de coprincipal).
  const tail =
    r.participation || !namesArtist(r.artistName, names) ? `, ${withWord} ${roster}` : ` — ${roster}`;
  // Por grupos y en orden; dentro de cada grupo, primero con sufijo y después sin él.
  const tiers = [
    [...new Set([withRoster(r.artistName), withRoster(r.artistName.replace(FEAT_RE, ""))])],
    namesArtist(r.title, names) ? [r.title] : [],
    [`${r.title}${tail}`],
  ];
  for (const tier of tiers) {
    const withSuffix = tier.find((c) => c.length + TITLE_SUFFIX.length <= MAX_TITLE_LENGTH);
    if (withSuffix) return { text: withSuffix, absolute: false };
    const alone = tier.find((c) => c.length <= MAX_TITLE_LENGTH);
    if (alone) return { text: alone, absolute: true };
  }
  return { text: `${r.title.slice(0, MAX_TITLE_LENGTH - tail.length - 1).trimEnd()}…${tail}`, absolute: true };
}

/** Artista del roster que participa en la obra de otro, y dónde lo nombra `artistName`. */
export type ParticipationArtist = {
  slug: string;
  /** Nombre del roster (`name` de content/artists). */
  name: string;
  /** Posición y texto con que `artistName` ya lo nombra (`name`, `alternateName` o `aliases`). */
  credit?: { index: number; text: string };
};

/**
 * Artistas del roster de una participación (`participation`): `artistSlug` y los de
 * `featuredArtistSlugs` que tienen ficha, sin repetir. Vacío si la obra es propia. La cabecera
 * de la ficha enlaza cada uno donde `artistName` ya lo nombra ("Low Criss feat. Rosario Lircay")
 * y agrega "con …" para el resto; el catálogo y "Más lanzamientos" muestran solo ese resto.
 */
export function participationArtists(
  r: Pick<Release, "artistSlug" | "artistName" | "featuredArtistSlugs" | "participation">,
): ParticipationArtist[] {
  if (!r.participation) return [];
  const lower = r.artistName.toLowerCase();
  const taken: [number, number][] = [];
  return [...new Set([r.artistSlug, ...(r.featuredArtistSlugs ?? [])])].flatMap((slug) => {
    const a = getArtist(slug);
    if (!a) return [];
    // Primera mención que no se cruza con la de otro artista ya ubicado.
    // De mayor a menor largo: "Klaus Brantmayer" antes que su prefijo "Klaus B".
    for (const n of [...artistCreditNames(a)].sort((x, y) => y.length - x.length)) {
      const index = lower.indexOf(n.toLowerCase());
      const end = index + n.length;
      if (index >= 0 && taken.every(([s, e]) => end <= s || index >= e)) {
        taken.push([index, end]);
        return [{ slug, name: a.name, credit: { index, text: r.artistName.slice(index, end) } }];
      }
    }
    return [{ slug, name: a.name }];
  });
}
