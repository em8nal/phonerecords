// Unified catalog view: rich releases (lib/releases.ts) + lightweight artist
// release entries declared inline in lib/artists.ts.
//
// Lightweight entries don't have detail pages; the catalog card links to the
// artist page instead.

import { releases, participationArtists } from "./releases";
import { artists } from "./artists";
import { isUpcoming } from "./release-date";

export type CatalogEntry = {
  key: string;
  title: string;
  artistSlug: string;
  artistName: string;
  /** Artist slugs the entry should match when filtering (primary + featured). */
  matchArtistSlugs: string[];
  releaseDate: string; // YYYY[-MM[-DD]] — used for sorting
  year: string; // display label ("2026", "in production", etc.)
  format: string;
  label?: string;
  notes?: string;
  cover?: string;
  /** Slug if the entry has a /releases/[slug] detail page; otherwise undefined. */
  releaseSlug?: string;
  /** `artistSlug` solo participa (Release.participation): en su ficha va en "Participaciones". */
  participation?: boolean;
  /** Otros artistas del roster que firman como principales (Release.coArtistSlugs): obra propia para ellos. */
  coArtistSlugs?: string[];
  /**
   * Participación: artistas del roster que `artistName` no nombra ya (participationArtists). La
   * tarjeta los muestra en una línea gris "con …" bajo el artista principal.
   */
  withArtistNames?: string[];
  /** External storefront/streaming URL for lightweight entries (no detail page). */
  externalHref?: string;
  externalKind?: "buy" | "listen";
  /**
   * True when releaseDate (full or partial: "YYYY", "YYYY-MM") is still in the future
   * (00:00 America/Santiago), evaluated when the page is generated. Client components use it as the initial
   * value of the "Próximamente" badge and then re-check the clock themselves.
   */
  upcoming: boolean;
};

function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function normalizeDateForSort(raw: string): string {
  // Accept "YYYY", "YYYY-MM", "YYYY-MM-DD", "in production", "2026 (in process)"
  const m = raw.match(/(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/);
  if (!m) return "0000-00-00"; // "in production", "TBA" → sort to bottom
  const y = m[1];
  const mo = m[2] ?? "00";
  const d = m[3] ?? "00";
  return `${y}-${mo}-${d}`;
}

/** Regla opcional por artista principal para filtrar sus entradas del catálogo público. */
type CatalogRule = { keep?: (entry: CatalogEntry) => boolean };

const CATALOG_RULES: Record<string, CatalogRule> = {};

function applyCatalogRules(entries: CatalogEntry[]): CatalogEntry[] {
  return entries.filter((e) => {
    // Apply the rule of the PRIMARY artist only — featured collabs ride along
    // with the rule of the primary artist.
    const rule = CATALOG_RULES[e.artistSlug];
    if (!rule?.keep) return true;
    return rule.keep(e);
  });
}

/** `withArtistNames` de una participación, o nada si todos ya figuran en `artistName`. */
function withArtistNames(r: (typeof releases)[number]): Pick<CatalogEntry, "withArtistNames"> {
  const names = participationArtists(r).filter((a) => !a.credit).map((a) => a.name);
  return names.length ? { withArtistNames: names } : {};
}

function buildAllEntries(): CatalogEntry[] {
  const rich: CatalogEntry[] = releases.map((r) => ({
    key: r.slug,
    title: r.title,
    artistSlug: r.artistSlug,
    artistName: r.artistName,
    matchArtistSlugs: [r.artistSlug, ...(r.coArtistSlugs ?? []), ...(r.featuredArtistSlugs ?? [])],
    releaseDate: r.releaseDate,
    year: String(r.year),
    format: r.format,
    label: r.label,
    cover: r.cover,
    releaseSlug: r.slug,
    ...(r.participation ? { participation: true } : {}),
    ...(r.coArtistSlugs?.length ? { coArtistSlugs: r.coArtistSlugs } : {}),
    ...withArtistNames(r),
    upcoming: isUpcoming(r.releaseDate),
  }));

  const seen = new Set(rich.map((r) => `${r.artistSlug}::${r.title.toLowerCase()}`));

  const lightweight: CatalogEntry[] = artists.flatMap((a) =>
    (a.releases ?? [])
      .filter((r) => !seen.has(`${a.slug}::${r.title.toLowerCase()}`))
      .map((r) => ({
        key: `${a.slug}-${slugify(r.title)}-${slugify(r.year)}`,
        title: r.title,
        artistSlug: a.slug,
        artistName: a.name,
        matchArtistSlugs: [a.slug],
        releaseDate: normalizeDateForSort(r.year),
        year: r.year,
        format: r.format ?? "—",
        label: r.label,
        notes: r.notes,
        cover: r.cover,
        releaseSlug: undefined,
        externalHref: r.href,
        externalKind: r.hrefKind ?? (r.href ? "buy" : undefined),
        upcoming: isUpcoming(normalizeDateForSort(r.year)),
      })),
  );

  return [...rich, ...lightweight].sort((a, b) =>
    b.releaseDate.localeCompare(a.releaseDate),
  );
}

/**
 * Entries shown on the public /catalogo page — per-artist curation applied and
 * only releases WITH cover art (Claudio, 21-10: the grid is visual; entries
 * without a cover stay on the artist pages via getArtistEntries).
 */
export function getCatalogEntries(): CatalogEntry[] {
  return applyCatalogRules(buildAllEntries()).filter((e) => Boolean(e.cover));
}

/** Entries shown on an artist profile page — no curation, full discography. */
export function getArtistEntries(slug: string): CatalogEntry[] {
  return buildAllEntries().filter((e) => e.matchArtistSlugs.includes(slug));
}

export function getCatalogArtists() {
  const nameBySlug = new Map<string, string>();
  for (const a of artists) nameBySlug.set(a.slug, a.name);

  // Counts reflect what's actually visible in /catalogo (post-rule).
  const counts = new Map<string, number>();
  for (const entry of getCatalogEntries()) {
    for (const slug of entry.matchArtistSlugs) {
      counts.set(slug, (counts.get(slug) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    // Solo artistas con ficha propia: colaboradores sin perfil no son filtro.
    .filter(([slug]) => nameBySlug.has(slug))
    .map(([slug, count]) => ({ slug, name: nameBySlug.get(slug)!, count }))
    .sort((a, b) => b.count - a.count);
}
