// Prueba del SEO técnico (pendiente 17, carril H):
//   node --import ./scripts/ts-resolve-hook.mjs scripts/test-seo.mjs
// Comprueba (FAIL):
//   pageMetadata: canonical absoluta, hreflang es/en/x-default, og:url, og:locale y
//     alternateLocale por idioma, imagen OG y Twitter, noindex, títulos ≤ 60 con la
//     plantilla (y `absolute` cuando no caben o traen la marca).
//   Las 7 páginas (catalogo, contacto, eventos, manifiesto, privacidad, sello, videos):
//     usan pageMetadata( y no traen `alternates:`; títulos con plantilla ≤ 60.
//     lib/site-metadata.ts (metadata de los root layouts) sin es_CL, alternates ni canonical.
//   organizationJsonLd: un solo @id (= ORG_ID) en ES y EN, tipo Organization (sin
//     MusicLabel), miembros = lib/artists.ts en orden y con artistId(slug), sameAs con los
//     canales del sello, email publicado en /press-kit, sin calle ni foundingDate; sin
//     slugs literales en lib/schema.ts; WebSite sin potentialAction; portada y /sello
//     usan la entidad de lib/schema.ts.
//   robots: grupo general intacto y un grupo por buscador de IA que repite /api/; sin
//     bots de entrenamiento nombrados.
//   exactPastDate / latestDate: día completo, real y ya alcanzado (00:00 Santiago).
//   sitemap(): lastmod solo YYYY-MM-DD verdadero y no futuro, /eventos solo con fechas
//     próximas, portada con el máximo, lanzamientos y artistas con la fecha esperada.
//   /eventos con fecha fija (p20, carril V; eventos-data.ts): metadata indexable con fechas
//     (título "Próximas fechas" ≤ 60, descripción ≤ 160), MusicEvent por fecha próxima con
//     EventRescheduled + previousStartDate si se reprogramó, archivo por año sin las próximas,
//     sitemap con /eventos sin lastmod y que sale cuando no quedan fechas.
//   GET /llms.txt: 200 text/plain, H1, resumen ">", "## English", secciones solo en H2
//     (las de inglés con "English · "), artistas en ES y EN,
//     solo lanzamientos ℗ PHŌNÉ publicados (todos), URLs absolutas.
//   htmlLimitedBots (si next.config.mjs lo define): lista por defecto de Next + 9 bots de IA.
// Avisos (WARN): htmlLimitedBots aún sin definir; /press-kit aún sin pageMetadata
//   (ambos los aplica el integrador).
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import {
  pageMetadata,
  exactPastDate,
  latestDate,
  templatedTitle,
  titleLength,
  TITLE_MAX,
} from "../lib/seo.ts";
import {
  SITE,
  ORG_ID,
  WEBSITE_ID,
  LABEL_SAME_AS,
  LABEL_EMAIL,
  artistId,
  organizationJsonLd,
  websiteJsonLd,
  toJsonLd,
} from "../lib/schema.ts";
import { artists } from "../lib/artists.ts";
import { releases } from "../lib/releases.ts";
import { isReleased, releaseStartMs } from "../lib/release-date.ts";
import { getPublishedVideos } from "../lib/videos.ts";
import { getUpcomingEvents } from "../lib/events.ts";
import { getArtistEntries } from "../lib/catalog.ts";
import * as robotsModule from "../app/robots.ts";
import * as sitemapModule from "../app/sitemap.ts";
import * as llmsModule from "../app/llms.txt/route.ts";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const src = (rel) => readFileSync(path.join(ROOT, rel), "utf8");

let ok = true;
const report = (label, pass, detail) => {
  ok &&= pass;
  console.log(`${pass ? "OK  " : "FAIL"} ${label}${detail ? " -> " + detail : ""}`);
};
const warn = (label, detail) => console.log(`WARN ${label}${detail ? " -> " + detail : ""}`);
const list = (arr) => (arr.length ? arr.join(", ") : "");
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const LANGS = ["es", "en"];
const OG_LOCALE = { es: "es_CL", en: "en_US" };
const other = (l) => (l === "es" ? "en" : "es");

// ── pageMetadata ──
for (const lang of LANGS) {
  const m = pageMetadata({ lang, path: "/catalogo", title: "Catálogo", description: "Descripción." });
  const canonical = `${SITE}/${lang}/catalogo`;
  report(`[${lang}] canonical absoluta`, m.alternates?.canonical === canonical, m.alternates?.canonical);
  report(
    `[${lang}] hreflang es/en/x-default`,
    same(m.alternates?.languages, {
      es: `${SITE}/es/catalogo`,
      en: `${SITE}/en/catalogo`,
      "x-default": `${SITE}/es/catalogo`,
    }),
  );
  const og = m.openGraph ?? {};
  report(`[${lang}] og:url = canonical`, og.url === canonical, og.url);
  report(
    `[${lang}] og:locale ${OG_LOCALE[lang]} y alternateLocale ${OG_LOCALE[other(lang)]}`,
    og.locale === OG_LOCALE[lang] && same(og.alternateLocale, [OG_LOCALE[other(lang)]]),
    `${og.locale} / ${og.alternateLocale}`,
  );
  report(`[${lang}] og:type website y siteName`, og.type === "website" && og.siteName === "PHŌNÉ Records");
  const img = og.images?.[0];
  report(
    `[${lang}] imagen OG por idioma 1200×630`,
    img?.url === `${SITE}/${lang}/opengraph-image` && img?.width === 1200 && img?.height === 630 && Boolean(img?.alt),
    img?.url,
  );
  report(
    `[${lang}] og:title con la plantilla`,
    og.title === "Catálogo — PHŌNÉ Records" && og.description === "Descripción.",
    og.title,
  );
  const tw = m.twitter ?? {};
  report(
    `[${lang}] twitter summary_large_image con título, descripción e imagen`,
    tw.card === "summary_large_image" && tw.title === og.title && tw.description === "Descripción." && same(tw.images, [img?.url]),
  );
  report(`[${lang}] título corto usa la plantilla`, m.title === "Catálogo", JSON.stringify(m.title));
  report(`[${lang}] sin robots si no hay noindex`, !("robots" in m));
}
{
  const m = pageMetadata({ lang: "en", path: "/eventos", title: "Events", description: "d", noindex: true });
  report("noindex → robots { index: false, follow: true }", same(m.robots, { index: false, follow: true }));
  const home = pageMetadata({ lang: "es", path: "", title: "Inicio", description: "d" });
  report("portada: canonical /es", home.alternates?.canonical === `${SITE}/es`);
  const fr = pageMetadata({ lang: "fr", path: "/sello", title: "x", description: "d" });
  report("idioma desconocido → es", fr.alternates?.canonical === `${SITE}/es/sello` && fr.openGraph?.locale === "es_CL");
  const longTitle = "Un título bastante largo que no cabe con la plantilla";
  const long = pageMetadata({ lang: "es", path: "/x", title: longTitle, description: "d" });
  report(
    "título que no cabe con la plantilla → absolute",
    titleLength(templatedTitle(longTitle)) > TITLE_MAX && same(long.title, { absolute: longTitle }) && long.openGraph?.title === longTitle,
  );
  const branded = pageMetadata({ lang: "es", path: "/x", title: "PHŌNÉ Records en vivo", description: "d" });
  report("título con la marca → absolute (sin marca duplicada)", same(branded.title, { absolute: "PHŌNÉ Records en vivo" }));
  const own = { url: `${SITE}/es/x.jpg`, width: 800, height: 800, alt: "x" };
  const custom = pageMetadata({ lang: "es", path: "/x", title: "x", description: "d", image: own });
  report("imagen propia respetada en OG y Twitter", same(custom.openGraph?.images, [own]) && same(custom.twitter?.images, [own.url]));
  report('titleLength cuenta "Ō" y "É" como un carácter', titleLength("PHŌNÉ") === 5 && titleLength("PHŌNÉ".normalize("NFD")) === 5);
}

// ── Las 7 páginas y el layout ──
const PAGES = ["catalogo", "contacto", "eventos", "manifiesto", "privacidad", "sello", "videos"];
// Todos los literales de la línea `title:` de la llamada (también el título condicional de /eventos).
const titlesOf = (call) => {
  const line = /title:[^\n]*/.exec(call)?.[0] ?? "";
  return [...line.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
};
// /eventos arma su metadata en eventos-data.ts (p20, carril V): se lee junto con la página.
const EVENTOS_DATA = "app/[lang]/eventos/eventos-data.ts";
for (const p of PAGES) {
  const file = `app/[lang]/${p}/page.tsx`;
  const s = p === "eventos" ? src(file) + "\n" + src(EVENTOS_DATA) : src(file);
  report(`${p}: usa pageMetadata(`, s.includes("pageMetadata("));
  report(`${p}: sin alternates:`, !s.includes("alternates:"));
  const call = s.slice(s.indexOf("pageMetadata("));
  const titles = titlesOf(call);
  const tooLong = titles.filter((t) => titleLength(templatedTitle(t)) > TITLE_MAX);
  report(
    `${p}: títulos ≤ ${TITLE_MAX} con la plantilla`,
    titles.length > 0 && tooLong.length === 0,
    titles.map((t) => `${templatedTitle(t)} (${titleLength(templatedTitle(t))})`).join(" | "),
  );
}
// Carril R (p19): el índice /artistas y el journal, con las mismas tres comprobaciones y sin APIs
// de petición (estáticas o ISR; los comentarios se ignoran).
const NEW_PAGES = ["artistas", "journal"];
for (const p of NEW_PAGES) {
  const file = `app/[lang]/${p}/page.tsx`;
  const s = src(file);
  report(`${p}: usa pageMetadata(`, s.includes("pageMetadata("));
  report(`${p}: sin alternates:`, !s.includes("alternates:"));
  const titles = titlesOf(s.slice(s.indexOf("pageMetadata(")));
  const tooLong = titles.filter((t) => titleLength(templatedTitle(t)) > TITLE_MAX);
  report(
    `${p}: títulos ≤ ${TITLE_MAX} con la plantilla`,
    titles.length > 0 && tooLong.length === 0,
    titles.map((t) => `${templatedTitle(t)} (${titleLength(templatedTitle(t))})`).join(" | "),
  );
  const codeOnly = s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const dyn = ["headers(", "cookies(", "searchParams", "force-dynamic", "next/headers"].filter((d) => codeOnly.includes(d));
  report(`${p}: sin headers(), cookies(), searchParams ni force-dynamic`, dyn.length === 0, list(dyn));
}
{
  const layout = src("lib/site-metadata.ts");
  const bad = ["es_CL", "alternates", "canonical", "alternateLocale"].filter((k) => layout.includes(k));
  report("lib/site-metadata.ts sin es_CL, alternates ni canonical", bad.length === 0, list(bad));
  const evPage = src("app/[lang]/eventos/page.tsx");
  const evData = src(EVENTOS_DATA);
  const evTitles = titlesOf(evData.slice(evData.indexOf("pageMetadata(")));
  report(
    "eventos: noindex, título \"Próximas fechas\" (sin gira) y estado vacío ES/EN con booking",
    evData.includes("noindex: !hasDates") &&
      same(evTitles, ["Eventos · Próximas fechas", "Events · Upcoming dates", "Eventos", "Events"]) &&
      evData.includes("No hay fechas anunciadas por ahora.") &&
      evData.includes("No dates announced at the moment.") &&
      evPage.includes("contacto?topic=booking") &&
      evPage.includes("eventosMetadata(lang)") &&
      !evPage.includes("pageMetadata("),
    list(evTitles),
  );
  const pk = src("app/[lang]/press-kit/page.tsx");
  if (!pk.includes("pageMetadata(")) warn("press-kit aún sin pageMetadata (fragmento en carrilH-report.md, lo aplica el integrador)");
}

// ── Entidad del sello ──
const schemaSrc = src("lib/schema.ts");
for (const lang of LANGS) {
  const org = organizationJsonLd(lang);
  const json = JSON.stringify(org);
  report(`[${lang}] Organization con @id ORG_ID`, org["@type"] === "Organization" && org["@id"] === ORG_ID);
  report(`[${lang}] sin MusicLabel, foundingDate ni calle`, !json.includes("MusicLabel") && !("foundingDate" in org) && !("streetAddress" in (org.address ?? {})));
  report(
    `[${lang}] dirección Ñuñoa · Región Metropolitana · CL`,
    org.address?.addressLocality === "Ñuñoa" && org.address?.addressRegion === "Región Metropolitana" && org.address?.addressCountry === "CL",
  );
  const missingSameAs = LABEL_SAME_AS.filter((u) => !org.sameAs?.includes(u));
  report(`[${lang}] sameAs con Instagram y YouTube del sello`, missingSameAs.length === 0, list(missingSameAs));
  const members = org.member ?? [];
  const badMembers = artists.filter(
    (a, i) =>
      members[i]?.["@type"] !== "MusicGroup" ||
      members[i]?.["@id"] !== artistId(a.slug) ||
      members[i]?.name !== a.name ||
      members[i]?.url !== `${SITE}/${lang}/artistas/${a.slug}`,
  );
  report(
    `[${lang}] miembros = lib/artists.ts (orden, @id, nombre y URL)`,
    members.length === artists.length && badMembers.length === 0,
    list(badMembers.map((a) => a.slug)),
  );
}
{
  const es = organizationJsonLd("es");
  const en = organizationJsonLd("en");
  report("@id de la organización y de los miembros no cambia con el idioma", es["@id"] === en["@id"] && same(es.member.map((m) => m["@id"]), en.member.map((m) => m["@id"])));
  report("email del sello ya publicado en /press-kit", es.email === LABEL_EMAIL && src("app/[lang]/press-kit/page.tsx").includes(LABEL_EMAIL));
  const literal = artists.map((a) => a.slug).filter((s) => schemaSrc.includes(s));
  report("lib/schema.ts sin slugs de artista literales", literal.length === 0 && !/brantmayer/i.test(schemaSrc), list(literal));
  const site = websiteJsonLd();
  report(
    "WebSite con publisher ORG_ID y sin potentialAction",
    site["@type"] === "WebSite" && site["@id"] === WEBSITE_ID && site.publisher?.["@id"] === ORG_ID && !("potentialAction" in site),
  );
  report("toJsonLd escapa <", !toJsonLd({ a: "</script>" }).includes("<"));
  const ids = [es, site].map((n) => n["@id"]);
  report("grafo de portada con @id distintos", new Set(ids).size === ids.length);
  for (const file of ["app/[lang]/page.tsx", "app/[lang]/sello/page.tsx"]) {
    const s = src(file);
    report(
      `${file}: organización de lib/schema.ts (sin #organization ni MusicLabel literales)`,
      s.includes("organizationJsonLd(lang)") && !s.includes("/#organization") && !s.includes("MusicLabel"),
    );
  }
}

// ── @id de lanzamiento sin idioma (17i, carril O) ──
// Importes dinámicos para no tocar la cabecera (la comparte el carril N). Sin build: el @id se
// comprueba en lib/schema.ts y en el código de las fichas; el curl del integrador lo confirma
// en el HTML de ES y EN.
{
  const { releaseId } = await import("../lib/schema.ts");
  const { readdirSync, statSync } = await import("node:fs");
  report("releaseId recibe solo el slug (no puede variar con el idioma)", typeof releaseId === "function" && releaseId.length === 1);
  const rids = releases.map((r) => releaseId(r.slug));
  const badRid = releases.filter((r, i) => rids[i] !== `${SITE}/#release-${r.slug}` || /\/(es|en)\//.test(rids[i])).map((r) => r.slug);
  report(`releaseId(slug) = ${SITE}/#release-<slug>, sin /es/ ni /en/ (${rids.length} fichas)`, badRid.length === 0, list(badRid));
  report("releaseId único por ficha", new Set(rids).size === rids.length);
  const clash = rids.filter((id) => id === ORG_ID || id === WEBSITE_ID || artists.some((a) => artistId(a.slug) === id));
  report("releaseId distinto de ORG_ID, WEBSITE_ID y de todo artistId", clash.length === 0, list(clash));
  for (const file of ["app/[lang]/releases/[slug]/page.tsx", "app/[lang]/videos/[slug]/page.tsx"]) {
    const s = src(file);
    const uses = [...s.matchAll(/"@id":\s*releaseId\(([^)]*)\)/g)].map((m) => m[1]);
    report(
      `${file}: un "@id": releaseId(<slug>) sin lang y sin #album`,
      uses.length === 1 && !/lang/i.test(uses[0]) && !s.includes("#album"),
      uses.length === 1 ? `releaseId(${uses[0]})` : `${uses.length} usos`,
    );
  }
  const walk = (dir) =>
    readdirSync(path.join(ROOT, dir)).flatMap((name) => {
      const rel = path.join(dir, name);
      return statSync(path.join(ROOT, rel)).isDirectory() ? walk(rel) : /\.(ts|tsx)$/.test(name) ? [rel] : [];
    });
  const ARTIST_PAGE = path.join("app", "[lang]", "artistas", "[slug]", "page.tsx");
  const album = ["app", "components"].flatMap(walk).filter((f) => src(f).includes("#album"));
  report("ningún #album en app/ ni components/ (salvo la ficha de artista)", album.every((f) => f === ARTIST_PAGE), list(album.filter((f) => f !== ARTIST_PAGE)));
  if (album.includes(ARTIST_PAGE)) warn(`${ARTIST_PAGE} aún usa #album`, "lo cambia el integrador por releaseId(e.releaseSlug)");
}

// ── <title> de la ficha de lanzamiento: nombra al artista del roster (informe SEO/UX #7) ──
// En las participaciones el artista acreditado es otro ("La Receta del Caldo — GESTOSIMPLE"): el
// título tiene que nombrar al del roster (`artistSlug`) por su `name`, `alternateName` o `aliases`
// de content/artists, con la plantilla o sin ella, y en los dos idiomas. Importe dinámico: no toca
// la cabecera.
{
  const { releaseTitle, TITLE_SUFFIX } = await import("../lib/releases.ts");
  const bySlug = new Map(artists.map((a) => [a.slug, a]));
  const unnamed = [];
  const long = [];
  const attributed = [];
  for (const lang of LANGS) {
    for (const r of releases) {
      const a = bySlug.get(r.artistSlug);
      const t = releaseTitle(r, lang);
      const shown = t.absolute ? t.text : t.text + TITLE_SUFFIX;
      const names = a ? [a.name, ...(a.alternateName ?? []), ...(a.aliases ?? [])] : [];
      if (!names.some((n) => shown.toLowerCase().includes(n.toLowerCase()))) unnamed.push(`${lang}/${r.slug}: "${shown}"`);
      if (titleLength(shown) > TITLE_MAX) long.push(`${lang}/${r.slug} (${titleLength(shown)})`);
      // Participación: el roster no va como crédito único "título — <roster>" (va "con/with").
      if (r.participation && a && t.text.endsWith(` — ${a.name}`)) attributed.push(`${lang}/${r.slug}: "${shown}"`);
    }
  }
  report(`releaseTitle nombra al artista del roster o a un alias (${releases.length} fichas × ES y EN)`, unnamed.length === 0, list(unnamed));
  report(`releaseTitle ≤ ${TITLE_MAX} caracteres en ES y EN`, long.length === 0, list(long));
  report("releaseTitle de una participación no acredita la obra solo al roster («título — <roster>»)", attributed.length === 0, list(attributed));
  const page = src("app/[lang]/releases/[slug]/page.tsx");
  report(
    "la ficha de lanzamiento usa releaseTitle(release, <idioma>) para el <title>",
    /releaseTitle\(release,\s*[^)]*(?:isEs|lang)[^)]*\)/.test(page),
  );
}

// ── robots ──
{
  report("app/robots.ts solo exporta default", same(Object.keys(robotsModule).sort(), ["default"]));
  const r = robotsModule.default();
  const rules = Array.isArray(r.rules) ? r.rules : [r.rules];
  const uas = (g) => (Array.isArray(g.userAgent) ? g.userAgent : [g.userAgent]);
  const dis = (g) => (Array.isArray(g.disallow) ? g.disallow : [g.disallow]);
  const star = rules.filter((g) => uas(g).includes("*"));
  report("grupo general: allow / y disallow /api/", star.length === 1 && star[0].allow === "/" && dis(star[0]).includes("/api/"));
  const AI_SEARCH = ["OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Perplexity-User", "Claude-SearchBot", "Claude-User"];
  for (const bot of AI_SEARCH) {
    const groups = rules.filter((g) => uas(g).includes(bot));
    report(`${bot}: grupo propio con allow / y disallow /api/`, groups.length === 1 && groups[0].allow === "/" && dis(groups[0]).includes("/api/"));
  }
  const TRAINING = ["GPTBot", "ClaudeBot", "CCBot", "Google-Extended"];
  const named = TRAINING.filter((b) => rules.some((g) => uas(g).includes(b)));
  report("bots de entrenamiento sin grupo propio (X27)", named.length === 0, list(named));
  report("7 grupos, sitemap y host", rules.length === 7 && r.sitemap === `${SITE}/sitemap.xml` && r.host === SITE, `${rules.length} grupos`);
}

// ── exactPastDate / latestDate ──
{
  const start = releaseStartMs("2026-10-22");
  report("exactPastDate: el día de salida desde 00:00 Santiago", exactPastDate("2026-10-22", start) === "2026-10-22");
  report("exactPastDate: un ms antes → undefined", exactPastDate("2026-10-22", start - 1) === undefined);
  const now = Date.UTC(2026, 9, 26);
  const rejected = ["2027", "2025-11", "in production", "2026-06-00", "0000-00-00", "2025-02-31", "2025-02-29", "2026-13-01", "2099-01-01"].filter(
    (d) => exactPastDate(d, now) !== undefined,
  );
  report("exactPastDate rechaza parciales, texto, -00, días imposibles y futuras", rejected.length === 0, list(rejected));
  report("exactPastDate acepta 29 de febrero bisiesto", exactPastDate("2024-02-29", now) === "2024-02-29");
  report("latestDate", latestDate(["2025-01-01", undefined, "2026-10-01", "2024-12-31"]) === "2026-10-01" && latestDate([]) === undefined);
}

// ── sitemap ──
{
  report("app/sitemap.ts exporta default y dynamic", same(Object.keys(sitemapModule).sort(), ["default", "dynamic"]));
  const now = Date.now();
  const sm = sitemapModule.default();
  const byUrl = new Map(sm.map((e) => [e.url, e]));
  const badUrl = sm.filter((e) => !e.url.startsWith(`${SITE}/`));
  report("URLs absolutas", badUrl.length === 0, list(badUrl.map((e) => e.url)));
  const badLm = sm.filter((e) => e.lastModified !== undefined && (typeof e.lastModified !== "string" || exactPastDate(e.lastModified, now) !== e.lastModified));
  report("lastmod solo YYYY-MM-DD verdadero y no futuro", badLm.length === 0, list(badLm.map((e) => `${e.url}:${e.lastModified}`)));
  const hasEvents = getUpcomingEvents(new Date(now)).length > 0;
  const eventos = sm.filter((e) => e.url.endsWith("/eventos"));
  report(`/eventos ${hasEvents ? "presente (hay fechas)" : "fuera (sin fechas próximas)"}`, hasEvents ? eventos.length === 2 : eventos.length === 0);
  const max = latestDate(sm.map((e) => e.lastModified));
  report("portada con el lastmod máximo", LANGS.every((l) => byUrl.get(`${SITE}/${l}`)?.lastModified === max), max);
  const badRel = releases.filter((r) =>
    LANGS.some((l) => byUrl.get(`${SITE}/${l}/releases/${r.slug}`)?.lastModified !== exactPastDate(r.releaseDate, now)),
  );
  report("lanzamientos: su fecha si ya salió; futuros o parciales sin lastmod", badRel.length === 0, list(badRel.map((r) => r.slug)));
  const published = getPublishedVideos(now);
  const badArtist = artists.filter((a) => {
    const expected = latestDate([
      ...getArtistEntries(a.slug).map((e) => exactPastDate(e.releaseDate, now)),
      ...published.filter((v) => v.artistSlug === a.slug).map((v) => exactPastDate(v.date, now)),
    ]);
    return LANGS.some((l) => byUrl.get(`${SITE}/${l}/artistas/${a.slug}`)?.lastModified !== expected);
  });
  report("artistas: lo más reciente entre discografía y videos publicados", badArtist.length === 0, list(badArtist.map((a) => a.slug)));
  const unpaired = sm.filter((e) => !byUrl.has(e.url.replace(/^(https:\/\/[^/]+\/)(es|en)/, (_, h, l) => `${h}${other(l)}`)));
  report("cada URL tiene su par en el otro idioma", unpaired.length === 0, list(unpaired.map((e) => e.url)));
}

// ── /eventos con fecha fija (p20, carril V) ──
// Con una fecha próxima (Londres, reprogramada al 2027-08-11) y el archivo de 2026: metadata sin
// noindex, título y descripción, MusicEvent con EventRescheduled y previousStartDate, archivo
// por año y sitemap. Las expectativas salen de los datos; FIXED solo fija el "hoy". Imports
// dinámicos para no tocar la cabecera.
{
  const FIXED = Date.parse("2026-11-28T12:00:00-03:00");
  const { getPastEvents } = await import("../lib/events.ts");
  const { eventosMetadata, eventsJsonLd, archiveGroups, upcomingDescription, cityName, shortDate, EMPTY } = await import(
    "../app/[lang]/eventos/eventos-data.ts"
  );
  const up = getUpcomingEvents(new Date(FIXED));
  const moved = up.filter((ev) => ev.previousDate);
  // 1
  report(
    "/eventos (28-11-2026): al menos una fecha próxima y una reprogramada",
    up.length >= 1 && moved.length >= 1,
    `${up.length} próximas · ${moved.map((ev) => `${ev.slug} (antes ${ev.previousDate})`).join(", ")}`,
  );
  const TITLE = { es: "Eventos · Próximas fechas", en: "Events · Upcoming dates" };
  for (const lang of LANGS) {
    const isEs = lang === "es";
    // 2
    const m = eventosMetadata(lang, new Date(FIXED));
    report(`[${lang}] /eventos con fechas: sin robots (indexable)`, !("robots" in m), JSON.stringify(m.robots));
    report(
      `[${lang}] /eventos con fechas: título "${TITLE[lang]}" ≤ ${TITLE_MAX} con la plantilla`,
      m.title === TITLE[lang] && titleLength(templatedTitle(TITLE[lang])) <= TITLE_MAX,
      `${JSON.stringify(m.title)} (${titleLength(templatedTitle(String(m.title)))})`,
    );
    const d = String(m.description ?? "");
    const single = up.length === 1 ? up[0] : null;
    report(
      `[${lang}] /eventos con fechas: descripción ≤ 160${single ? " con la sala y la ciudad de la única fecha" : ""}`,
      titleLength(d) <= 160 && d.length > 0 && (!single || (d.includes(single.venue) && d.includes(cityName(single, isEs)))),
      `${titleLength(d)} · ${d}`,
    );
    // 3
    const doc = eventsJsonLd(up, lang);
    const music = (doc["@graph"] ?? []).filter((n) => n["@type"] === "MusicEvent");
    const badEv = up.filter((ev, i) => {
      const me = music[i] ?? {};
      const statusOk = ev.previousDate
        ? me.eventStatus === "https://schema.org/EventRescheduled" && me.previousStartDate === ev.previousDate
        : me.eventStatus === "https://schema.org/EventScheduled" && !("previousStartDate" in me);
      const offersOk = ev.ticketsUrl ? me.offers?.url === ev.ticketsUrl : !("offers" in me);
      return (
        me.startDate !== ev.date ||
        !statusOk ||
        me.performer?.["@id"] !== artistId(ev.artistSlug) ||
        !offersOk ||
        me.location?.address?.addressLocality !== cityName(ev, isEs)
      );
    });
    report(
      `[${lang}] /eventos: un MusicEvent por fecha próxima (startDate, EventRescheduled + previousStartDate si se reprogramó, @id del artista, entradas, ciudad)`,
      music.length === up.length && badEv.length === 0,
      `${music.length} MusicEvent · ${list(badEv.map((ev) => ev.slug))}`,
    );
    const london = up.find((ev) => ev.city === "Londres");
    if (london) {
      const me = music[up.indexOf(london)];
      report(
        `[${lang}] /eventos: Londres como ${isEs ? "Londres" : "London"}, EventRescheduled y previousStartDate ${london.previousDate}`,
        me?.location?.address?.addressLocality === (isEs ? "Londres" : "London") &&
          me?.eventStatus === "https://schema.org/EventRescheduled" &&
          me?.previousStartDate === london.previousDate,
        `${me?.location?.address?.addressLocality} · ${me?.previousStartDate}`,
      );
    }
    // Propiedades que Google recomienda para eventos: description
    // con sala y ciudad (y el año original si se reprogramó) e image con archivos que existen en public/.
    const badExtra = up.filter((ev, i) => {
      const me = music[i] ?? {};
      const desc = typeof me.description === "string" ? me.description : "";
      const imgs = Array.isArray(me.image) ? me.image : [];
      return (
        // Sin organizer: el sello no organiza las fechas de la gira y ninguna fuente nombra al organizador.
        "organizer" in me ||
        !desc.includes(ev.venue) ||
        !desc.includes(cityName(ev, isEs)) ||
        (ev.previousDate && !desc.includes(ev.previousDate.slice(0, 4))) ||
        // Sin fotos del artista (artist-media) el MusicEvent va sin image: Google la recomienda, no la exige.
        imgs.some((u) => !u.startsWith(`${SITE}/`) || !existsSync(path.join(ROOT, "public", u.slice(SITE.length))))
      );
    });
    report(
      `[${lang}] /eventos: MusicEvent sin organizer, con description (sala, ciudad, fecha original) e image del sitio`,
      badExtra.length === 0,
      badExtra.length ? list(badExtra.map((ev) => ev.slug)) : `${music[0]?.description} · ${(music[0]?.image ?? []).length} imágenes`,
    );
    report(`[${lang}] /eventos: JSON-LD sin "<" literal tras toJsonLd`, !toJsonLd(doc).includes("<"));
    // Sintético: la misma fecha sin previousDate vuelve a EventScheduled, sin previousStartDate.
    const plain = { ...structuredClone(up[0]) };
    delete plain.previousDate;
    const mePlain = eventsJsonLd([plain], lang)["@graph"][0];
    report(
      `[${lang}] /eventos: una fecha sin previousDate → EventScheduled y sin previousStartDate`,
      mePlain.eventStatus === "https://schema.org/EventScheduled" && !("previousStartDate" in mePlain),
    );
    // 4
    // Tres fechas sintéticas, de preferencia en ciudades que cambian en inglés (Ginebra, Viena…).
    const pool = getPastEvents(new Date(FIXED));
    const translated = pool.filter((ev) => cityName(ev, false) !== ev.city);
    const base3 = (translated.length >= 3 ? translated : pool).slice(0, 3);
    const three = ["2030-03-01", "2030-03-02", "2030-03-03"].map((date, i) => {
      const ev = { ...structuredClone(base3[i] ?? up[0]), date };
      delete ev.previousDate;
      return ev;
    });
    const dThree = upcomingDescription(three, isEs);
    const cities = [...new Set(three.map((ev) => cityName(ev, isEs)))];
    report(
      `[${lang}] /eventos: con 3 fechas la descripción lista las ciudades (≤ 160)`,
      dThree.startsWith(isEs ? "Próximas fechas de los artistas de PHŌNÉ Records: " : "Upcoming dates for PHŌNÉ Records artists: ") &&
        cities.every((c) => dThree.includes(c)) &&
        titleLength(dThree) <= 160,
      dThree,
    );
    const longVenue = { ...structuredClone(up[0]), venue: "Sala ".repeat(40).trim() };
    const dLong = upcomingDescription([longVenue], isEs);
    report(
      `[${lang}] /eventos: una descripción de más de 160 cae a la frase genérica`,
      dLong === (isEs ? "Próximas fechas de los artistas de PHŌNÉ Records." : "Upcoming dates for PHŌNÉ Records artists."),
      dLong,
    );
    const LATER = new Date("2030-01-01T12:00:00-03:00");
    const mLater = eventosMetadata(lang, LATER);
    const emptyLater = getUpcomingEvents(LATER).length === 0;
    report(
      `[${lang}] /eventos el 01-01-2030: noindex ⇔ sin fechas próximas (${emptyLater ? "sin fechas" : "con fechas"})`,
      emptyLater
        ? same(mLater.robots, { index: false, follow: true }) && mLater.title === (isEs ? "Eventos" : "Events") && mLater.description === EMPTY[lang].description
        : !("robots" in mLater),
      JSON.stringify(mLater.robots),
    );
    // 5
    const past = getPastEvents(new Date(FIXED));
    const groups = archiveGroups(past, isEs);
    const years = [...new Set(past.map((ev) => ev.date.slice(0, 4)))].sort((a, b) => b.localeCompare(a));
    const upSlugs = new Set(up.map((ev) => ev.slug));
    const g2026 = groups.find((g) => g.year === "2026");
    const rows = g2026?.list ?? [];
    // P0-6 (02-12-2026): las 7 fechas de Europa 2026 pasaron a `tentative` (6) y `cancelled` (Manchester),
    // así que el archivo real queda vacío y la sección no se muestra. Si alguna vuelve a `scheduled`,
    // la regla original (grupo 2026 con su título) vuelve a exigirse.
    if (past.length === 0) {
      report(`[${lang}] /eventos: sin fechas tocadas confirmadas, archivo vacío`, groups.length === 0, `${groups.length} grupos`);
    } else report(
      `[${lang}] /eventos: archivo ${years.join(", ")} con "${isEs ? "Archivo · Europa 2026" : "Archive · Europe 2026"}", filas ascendentes y sin fechas próximas`,
      same(groups.map((g) => g.year), ["2026"]) &&
        g2026?.title === (isEs ? "Archivo · Europa 2026" : "Archive · Europe 2026") &&
        rows.length === past.filter((ev) => ev.date.startsWith("2026")).length &&
        rows.every((ev, i) => i === 0 || rows[i - 1].date <= ev.date) &&
        groups.every((g) => g.list.every((ev) => !upSlugs.has(ev.slug))),
      `${groups.map((g) => `${g.title} (${g.list.length})`).join(" | ")}`,
    );
  }
  // 6
  const sitemapAt = (ms) => {
    const realNow = Date.now;
    Date.now = () => ms;
    try {
      return sitemapModule.default();
    } finally {
      Date.now = realNow;
    }
  };
  {
    const sm = sitemapAt(FIXED);
    const rows = LANGS.map((l) => sm.find((e) => e.url === `${SITE}/${l}/eventos`));
    const alt = { es: `${SITE}/es/eventos`, en: `${SITE}/en/eventos`, "x-default": `${SITE}/es/eventos` };
    report(
      "sitemap (28-11-2026): /es/eventos y /en/eventos con alternates es/en/x-default y sin lastModified",
      rows.every((e) => e && same(e.alternates?.languages, alt) && !("lastModified" in e)),
      rows.map((e) => (e ? `${e.url}${"lastModified" in e ? ` lastmod ${e.lastModified}` : ""}` : "falta")).join(" | "),
    );
    const AFTER = Date.parse("2027-08-12T12:00:00-04:00");
    const smAfter = sitemapAt(AFTER);
    const hasAfter = getUpcomingEvents(new Date(AFTER)).length > 0;
    const evAfter = smAfter.filter((e) => e.url.endsWith("/eventos"));
    report(
      `sitemap (12-08-2027): /eventos ${hasAfter ? "presente" : "fuera"} según getUpcomingEvents`,
      hasAfter ? evAfter.length === 2 : evAfter.length === 0,
      `${evAfter.length} entradas`,
    );
  }
  // 7
  const page = src("app/[lang]/eventos/page.tsx");
  const data = src(EVENTOS_DATA);
  // El enlace de entradas completo (de <a hasta </a>), ubicado por su href.
  const tickets = /<a\b[^>]*href=\{ev\.ticketsUrl\}[\s\S]*?<\/a>/.exec(page)?.[0] ?? "";
  report(
    "eventos/page.tsx: <time dateTime={ev.previousDate}>, toJsonLd( y LINK_FOCUS en el botón de entradas",
    page.includes("dateTime={ev.previousDate}") && page.includes("toJsonLd(") && !page.includes("JSON.stringify(") && tickets.includes("${LINK_FOCUS}"),
  );
  report(
    "eventos/page.tsx: el botón de entradas (target=_blank) lleva {t.tickets}, el aviso sr-only {t.newTab} y ArrowUpRight aria-hidden",
    tickets.includes('target="_blank"') &&
      tickets.includes("{t.tickets}") &&
      /<span className="sr-only">\{t\.newTab\}<\/span>/.test(tickets) &&
      /<ArrowUpRight\b[^>]*aria-hidden/.test(tickets) &&
      !/>\s*Tickets\s*</.test(tickets),
    tickets.replace(/\s+/g, " ").slice(0, 160),
  );
  // Contraste AA (WCAG 1.4.3): muted-foreground al 80 % da 3,55:1 en 12 px; el token entero, 5,39:1.
  const artistLink = /<Link\b[^>]*href=\{`\/\$\{lang\}\/artistas\/\$\{ev\.artistSlug\}`\}[^>]*>/.exec(page)?.[0] ?? "";
  report(
    "eventos/page.tsx: sin text-muted-foreground/80 (contraste AA) y LINK_FOCUS en el enlace al artista de la fila próxima",
    !page.includes("text-muted-foreground/80") && artistLink.includes("${LINK_FOCUS}"),
    artistLink ? "" : "no se encontró el enlace al artista",
  );
  report(
    'eventos-data.ts: "Reprogramado · antes:" / "Rescheduled · originally" y entradas "Entradas" / "Tickets" con el aviso de pestaña nueva del sitio',
    data.includes('"Reprogramado · antes:"') &&
      data.includes('"Rescheduled · originally"') &&
      data.includes('tickets: "Entradas"') &&
      data.includes('tickets: "Tickets"') &&
      data.includes('newTab: " (se abre en pestaña nueva)"') &&
      data.includes('newTab: " (opens in new tab)"'),
  );
  // "Mismo formato que el archivo" se comprueba en la página: las dos fechas pasan por shortDate.
  // El valor se compara contra la forma esperada (día sin cero, mes abreviado, año, sin coma y sin
  // correrse al día anterior por la zona horaria), no contra un Intl armado con las mismas opciones.
  const shortOk = (l) => /^9 \p{L}+\.? 2026$/u.test(shortDate("2026-09-09", l));
  report(
    "fecha original y filas del archivo con el mismo shortDate; \"9 <mes> 2026\" en es y en (UTC)",
    page.includes("shortDate(ev.previousDate, locale)") && page.includes("shortDate(ev.date, locale)") && LANGS.every(shortOk),
    LANGS.map((l) => shortDate("2026-09-09", l)).join(" | "),
  );
  const codeOnly = data.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const impure = ['"@/', "use client", "headers(", "cookies(", "next/headers"].filter((k) => codeOnly.includes(k));
  report("eventos-data.ts sin @/, \"use client\", headers() ni cookies()", impure.length === 0, list(impure));
}

// ── Índice /artistas (M13, carril R del p19) ──
// getAppearances ("Aparece en"), JSON-LD del índice, description y entrada del sitemap. Import
// dinámico para no tocar la cabecera.
{
  const { getAppearances, rosterJsonLd, rosterDescription, appearanceDate } = await import("../app/[lang]/artistas/roster-index.ts");
  const ap = getAppearances();
  const bySlug = new Map(ap.map((a) => [a.artist.slug, a.releases.map((r) => r.slug)]));
  // Regla, en las dos direcciones: r aparece bajo s ⇔ (s está en r.featuredArtistSlugs y s ≠ r.artistSlug)
  // o (s = r.artistSlug y r.participation), 02-12-2026.
  const expected = new Map();
  for (const r of releases) {
    if (r.participation) expected.set(r.artistSlug, [...(expected.get(r.artistSlug) ?? []), r.slug]);
    for (const s of r.featuredArtistSlugs ?? []) {
      if (s === r.artistSlug) continue;
      expected.set(s, [...(expected.get(s) ?? []), r.slug]);
    }
  }
  const missing = [...expected].flatMap(([s, slugs]) => slugs.filter((x) => !bySlug.get(s)?.includes(x)).map((x) => `${s}:${x}`));
  const extra = ap.flatMap((a) =>
    a.releases
      .filter((r) => (r.artistSlug === a.artist.slug ? !r.participation : !(r.featuredArtistSlugs ?? []).includes(a.artist.slug)))
      .map((r) => `${a.artist.slug}:${r.slug}`),
  );
  report("getAppearances: featuredArtistSlugs y participation en las dos direcciones, sin obra propia", missing.length === 0 && extra.length === 0, list([...missing, ...extra]));
  const unsorted = ap.filter((a) => a.releases.some((r, i) => i > 0 && a.releases[i - 1].releaseDate < r.releaseDate)).map((a) => a.artist.slug);
  report("getAppearances: de la más reciente a la más antigua", unsorted.length === 0, list(unsorted));
  const order = ap.map((a) => artists.findIndex((x) => x.slug === a.artist.slug));
  report("getAppearances: en el orden de lib/artists.ts y sin artistas vacíos", order.every((n, i) => n >= 0 && (i === 0 || n > order[i - 1])) && ap.every((a) => a.releases.length > 0));
  console.log(`INFO "Aparece en" -> ${ap.map((a) => `${a.artist.slug} ${a.releases.length}`).join(", ") || "sin apariciones"}`);

  for (const lang of LANGS) {
    const doc = rosterJsonLd(lang);
    const graph = doc["@graph"] ?? [];
    const page = graph.find((n) => n["@type"] === "CollectionPage") ?? {};
    const url = `${SITE}/${lang}/artistas`;
    const items = page.mainEntity?.itemListElement ?? [];
    const members = organizationJsonLd(lang).member;
    const badItems = artists.filter((a, i) => {
      const it = items[i];
      return (
        it?.position !== i + 1 ||
        it?.item?.["@type"] !== "MusicGroup" ||
        it.item["@id"] !== artistId(a.slug) ||
        it.item["@id"] !== members[i]?.["@id"] ||
        it.item.name !== a.name ||
        it.item.url !== `${SITE}/${lang}/artistas/${a.slug}` ||
        /\/(es|en)\//.test(it.item["@id"])
      );
    });
    report(
      `[${lang}] /artistas: CollectionPage + ItemList de MusicGroup (artistId = member de la organización, orden de artists)`,
      page["@id"] === url &&
        page.url === url &&
        page.isPartOf?.["@id"] === WEBSITE_ID &&
        page.mainEntity?.["@type"] === "ItemList" &&
        page.mainEntity.numberOfItems === artists.length &&
        items.length === artists.length &&
        badItems.length === 0,
      list(badItems.map((a) => a.slug)),
    );
    const crumbs = graph.find((n) => n["@type"] === "BreadcrumbList")?.itemListElement ?? [];
    report(
      `[${lang}] /artistas: miga de 2 niveles (Inicio → Artistas)`,
      crumbs.length === 2 && crumbs[0].item === `${SITE}/${lang}` && crumbs[1].item === url && crumbs.every((c, i) => c.position === i + 1),
    );
    const d = rosterDescription(lang);
    const unnamed = artists.filter((a) => !d.includes(a.name)).map((a) => a.slug);
    report(`[${lang}] /artistas: description ≤ 160 con todo el roster`, titleLength(d) <= 160 && unnamed.length === 0, `${titleLength(d)} · ${list(unnamed)}`);
    report(`[${lang}] /artistas: JSON-LD sin "<" literal tras toJsonLd`, !toJsonLd(doc).includes("<"));
  }

  const now = Date.now();
  const sm = sitemapModule.default();
  const rows = LANGS.map((l) => sm.find((e) => e.url === `${SITE}/${l}/artistas`));
  report(
    "sitemap: /es/artistas y /en/artistas con el mismo lastmod verdadero",
    rows.every((e) => e && typeof e.lastModified === "string" && exactPastDate(e.lastModified, now) === e.lastModified) &&
      rows[0].lastModified === rows[1].lastModified,
    rows.map((e) => e?.lastModified).join(" | "),
  );
  // La página es estática: su lastmod es solo STATIC_LASTMOD. Una fecha de "Aparece en" lo haría
  // saltar cuando pasa el día de una colaboración futura, sin que la página haya cambiado.
  const smCode = src("app/sitemap.ts").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  report("sitemap: /artistas sin fechas de \"Aparece en\" (solo STATIC_LASTMOD)", !smCode.includes("getAppearances") && !smCode.includes("roster-index"));

  // "Aparece en" en una página estática: el año si ya salió; la fecha (no "Próximamente") si es futuro.
  const t0 = Date.UTC(2026, 9, 29, 15);
  const cases = [
    [{ releaseDate: "2026-10-01", year: 2026 }, "es", "2026"],
    [{ releaseDate: "2026-11-10", year: 2026 }, "es", "10 de noviembre de 2026"],
    [{ releaseDate: "2026-11-10", year: 2026 }, "en", "November 10, 2026"],
    [{ releaseDate: "2023", year: 2023 }, "en", "2023"],
  ];
  const badDates = cases
    .map(([r, l, want]) => [appearanceDate(r, l, t0), want])
    .filter(([got, want]) => got !== want)
    .map(([got, want]) => `«${got}»≠«${want}»`);
  report("\"Aparece en\": año si ya salió, fecha completa si es futuro (sin \"Próximamente\")", badDates.length === 0, list(badDates));
}

// ── /llms.txt ──
{
  report("app/llms.txt/route.ts solo exporta GET y revalidate", same(Object.keys(llmsModule).sort(), ["GET", "revalidate"]) && llmsModule.revalidate === 3600);
  const now = Date.now();
  const res = llmsModule.GET();
  report("GET /llms.txt → 200", res.status === 200, String(res.status));
  report("content-type text/plain; charset=utf-8", res.headers.get("content-type") === "text/plain; charset=utf-8", res.headers.get("content-type"));
  const text = await res.text();
  report("H1 # PHŌNÉ Records, resumen > y ## English", text.startsWith("# PHŌNÉ Records\n") && /^> \S.+$/m.test(text) && /^## English$/m.test(text));
  const h3 = text.match(/^#{3,} .*$/gm) ?? [];
  report("secciones en H2, sin ### (llmstxt.org)", h3.length === 0, list(h3));
  report("secciones de inglés con el prefijo English ·", /^## English · About$/m.test(text) && /^## English · Artists$/m.test(text));
  const [esPart = "", enPart = ""] = text.split(/^## English$/m);
  const missingEs = artists.filter((a) => !esPart.includes(`](${SITE}/es/artistas/${a.slug}):`));
  const missingEn = artists.filter((a) => !enPart.includes(`](${SITE}/en/artistas/${a.slug}):`));
  report("todos los artistas en ES y EN", missingEs.length === 0 && missingEn.length === 0, list([...missingEs, ...missingEn].map((a) => a.slug)));
  const listed = [...text.matchAll(/\/releases\/([a-z0-9-]+)\)/g)].map((m) => m[1]);
  const isLabelReleased = (r) => r.label === "PHŌNÉ Records" && releaseStartMs(r.releaseDate) !== null && isReleased(r.releaseDate, now);
  const wrong = listed.filter((slug) => {
    const r = releases.find((x) => x.slug === slug);
    return !r || !isLabelReleased(r);
  });
  report("solo lanzamientos ℗ PHŌNÉ ya publicados", wrong.length === 0, list(wrong));
  const expected = releases.filter(isLabelReleased);
  const missingRel = expected.filter((r) => !esPart.includes(`/es/releases/${r.slug})`) || !enPart.includes(`/en/releases/${r.slug})`));
  report(`todos los lanzamientos ℗ PHŌNÉ publicados (${expected.length}) en ES y EN`, missingRel.length === 0, list(missingRel.map((r) => r.slug)));
  const relative = [...text.matchAll(/\]\((?!https:\/\/)([^)]*)\)/g)].map((m) => m[1]);
  report("URLs absolutas https", relative.length === 0, list(relative));
  report("enlace a /videos con la cantidad publicada", text.includes(`](${SITE}/es/videos): ${getPublishedVideos(now).length} `));
  report(
    "/servicios y su motivo de contacto en ES y EN (pendiente 18)",
    ["es", "en"].every((l) => text.includes(`](${SITE}/${l}/servicios):`) && text.includes(`](${SITE}/${l}/contacto?topic=servicios):`)),
  );
}

// ── htmlLimitedBots (next.config.mjs, lo aplica el integrador) ──
{
  const require = createRequire(import.meta.url);
  const { HTML_LIMITED_BOT_UA_RE } = require("next/dist/shared/lib/router/utils/html-bots.js");
  const cfgPath = path.join(ROOT, "next.config.mjs");
  const cfg = existsSync(cfgPath) ? (await import(pathToFileURL(cfgPath).href)).default : {};
  const AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Perplexity-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "CCBot"];
  const re = cfg.htmlLimitedBots;
  if (!re) {
    warn("htmlLimitedBots sin definir en next.config.mjs (fragmento en carrilH-report.md, lo aplica el integrador)");
  } else {
    const defaults = HTML_LIMITED_BOT_UA_RE.source.split("|");
    const mine = re instanceof RegExp ? re.source.split("|") : [];
    const lost = defaults.filter((d) => !mine.includes(d));
    report("htmlLimitedBots conserva la lista por defecto de Next", re instanceof RegExp && lost.length === 0, list(lost));
    const missing = AI_BOTS.filter((b) => !(re instanceof RegExp) || !re.test(`Mozilla/5.0 (compatible; ${b}/1.0; +https://example.com/bot)`));
    report("htmlLimitedBots incluye los 9 bots de IA", missing.length === 0, list(missing));
    if (re instanceof RegExp && !re.flags.includes("i")) warn("htmlLimitedBots sin flag i (Next igual la evalúa sin distinguir mayúsculas)");
  }
}

// ── Carril N: preguntas frecuentes ──
// /sello y /press-kit (pendiente 17h): 5–7 preguntas por página e idioma con respuestas del
// contenido del sitio, sin año de fundación (X27) ni valores; FAQPage con los mismos textos.
{
  const { FAQ, faqMainEntity, faqPlainAnswer } = await import("../lib/faq.ts");
  const FAQ_PAGES = { sello: "app/[lang]/sello/page.tsx", pressKit: "app/[lang]/press-kit/page.tsx" };
  const YEAR_RE = /\b(19|20)\d{2}\b/;
  const MONEY_RE = /[$€]|\bCLP\b|\bUSD\b|\bUF\b|\d{1,3}([.,]\d{3})+/;
  const segText = (s) => (typeof s === "string" ? s : s.text);
  for (const [page, file] of Object.entries(FAQ_PAGES)) {
    const ids = {};
    for (const lang of LANGS) {
      const items = FAQ[page]?.[lang] ?? [];
      ids[lang] = items.map((i) => i.id);
      // S1
      report(`S1 [${lang}] ${page}: entre 5 y 7 preguntas`, items.length >= 5 && items.length <= 7, String(items.length));
      // S2
      const badQ = items.filter((i) => !i.q.trim().endsWith("?") || (lang === "es" && !i.q.trim().startsWith("¿"))).map((i) => i.id);
      report(`S2 [${lang}] ${page}: preguntas con ${lang === "es" ? "¿…?" : "…?"}`, badQ.length === 0, list(badQ));
      // S3
      const texts = items.flatMap((i) => [i.q, ...i.a.map(segText)]);
      const years = texts.filter((t) => YEAR_RE.test(t));
      const money = texts.filter((t) => MONEY_RE.test(t));
      report(`S3 [${lang}] ${page}: sin años (X27) ni valores`, years.length === 0 && money.length === 0, list([...years, ...money].map((t) => `«${t.slice(0, 50)}»`)));
      // S4
      const hrefs = items.flatMap((i) => i.a.filter((s) => typeof s !== "string").map((s) => s.href));
      const badHref = hrefs.filter((h) => !h.startsWith("/") || /^\/(es|en)(\/|$)/.test(h));
      report(`S4 [${lang}] ${page}: enlaces internos sin idioma`, hrefs.length > 0 && badHref.length === 0, list(badHref));
      if (page === "sello") {
        const need = ["topic=propuesta", "topic=booking", "/servicios", "/press-kit"];
        const missing = need.filter((n) => !hrefs.some((h) => h.includes(n)));
        report(`S4 [${lang}] sello enlaza a propuesta, booking, /servicios y /press-kit`, missing.length === 0, list(missing));
      }
      // S5
      const roster = items.find((i) => i.id === "artistas");
      const rosterText = roster ? faqPlainAnswer(roster.a) : "";
      const unnamed = artists.filter((a) => !rosterText.includes(a.name)).map((a) => a.slug);
      report(`S5 [${lang}] ${page}: la respuesta "artistas" nombra a todo el roster`, Boolean(roster) && unnamed.length === 0, list(unnamed));
      // S6
      const entity = faqMainEntity(page, lang);
      const badEntity = items.filter((it, n) => {
        const e = entity[n];
        return (
          !e ||
          e["@type"] !== "Question" ||
          e.name !== it.q ||
          e.acceptedAnswer?.["@type"] !== "Answer" ||
          e.acceptedAnswer.text !== faqPlainAnswer(it.a) ||
          e.acceptedAnswer.text.includes("<")
        );
      });
      report(
        `S6 [${lang}] ${page}: FAQPage = preguntas y respuestas visibles`,
        entity.length === items.length && badEntity.length === 0 && same(JSON.parse(toJsonLd(entity)), entity),
        list(badEntity.map((i) => i.id)),
      );
    }
    report(`S1 ${page}: ES y EN con los mismos id en el mismo orden`, same(ids.es, ids.en), `${list(ids.es)} | ${list(ids.en)}`);
    // S7
    const code = src(file);
    report(
      `S7 ${file}: FAQPage, faqMainEntity("${page}" y <FaqList`,
      code.includes('"FAQPage"') && code.includes(`faqMainEntity("${page}"`) && code.includes("<FaqList"),
    );
    if (page === "pressKit") {
      const section = /<section[^>]*aria-labelledby="faq-heading"[^>]*>/.exec(code)?.[0] ?? "";
      report("S7 la sección de preguntas de /press-kit lleva print:hidden (el PDF no cambia)", section.includes("print:hidden"), section);
    }
  }
}

process.exit(ok ? 0 : 1);
