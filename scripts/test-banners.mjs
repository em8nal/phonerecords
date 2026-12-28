// Prueba de ventanas del carrusel: pnpm test:banners  (node --import ./scripts/ts-resolve-hook.mjs scripts/test-banners.mjs)
// Comprueba (FAIL):
//   1. el orden exacto de slides en instantes clave (hora de Santiago: -03:00 de octubre a enero);
//   2. el CTA de La Fuerza y Un Rezo: Pre-save hasta el último segundo antes del estreno y Escuchar
//      desde las 00:00; el del álbum ("Escuchar disco"), el del videoclip de Un Rezo ("Ver video") y
//      el de La Fuerza en diciembre ("Escuchar single");
//   3. invariantes con barrido horario del 20-10-2026 al 17-01-2027 más ±1 s en cada borde
//      (ventanas y estrenos): entre 1 y 4 slides, sin slug repetido, ninguna imagen (desktop o
//      mobile) repetida entre los slides activos y, desde el 21-10, una entrada por artista, salvo
//      los pares exactos de SAME_ARTIST_OK dentro de su ventana (álbum + videoclip de Un Rezo en
//      diciembre);
//   4. por entrada: ventana no vacía; las imágenes existen en public/; las ventanas de pre-save
//      (endsAt ≤ estreno) empiezan antes del estreno y dicen "Pre-save"; las ventanas de un mismo
//      slug son contiguas (sin huecos ni solapes); si secondaryHref es /releases/<slug>, la ficha
//      existe y es la del mismo slug (o el slug del banner es "<slug>-videoclip"), y si la ficha
//      tiene smartLink y el CTA no es YouTube ni una ficha de video del sitio (/videos/…),
//      cta.href === smartLink; si el eyebrow lleva fecha, la lleva en los dos idiomas ("22 de
//      octubre" / "October 22", nunca "22 October") y es el día de releaseDate.
//   5. regla de fechas (lib/release-date.ts): un día completo se publica a las 00:00 de Santiago;
//      una fecha parcial ("YYYY" / "YYYY-MM") solo cuando su período terminó, nunca por el reloj
//      mientras siga en curso o en el futuro; las parciales pasadas siguen publicadas.
//   6. eventos (lib/events.ts): próximas y pasadas se reparten por el día de hoy en Santiago, sin
//      solaparse; el archivo va en orden ascendente.
// Con --dias imprime el carrusel de cada día del 29-10 al 16-01 (a las 12:00) para el reporte:
//   node --import ./scripts/ts-resolve-hook.mjs scripts/test-banners.mjs --dias
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { BANNER_ENTRIES, getActiveBanners, isReleased } from "../lib/banner.ts";
import { releases } from "../lib/releases.ts";
import { getVideo } from "../lib/videos.ts";
import { events, getPastEvents, getUpcomingEvents } from "../lib/events.ts";
import { isReleased as isReleasedDate, isUpcoming, releaseLiveMs, releaseStartMs } from "../lib/release-date.ts";

let ok = true;
const report = (label, pass, detail) => {
  ok &&= pass;
  console.log(`${pass ? "OK  " : "FAIL"} ${label}${detail ? " -> " + detail : ""}`);
};

const LF = "newen-afrobeat-la-fuerza";
const DT = "klaus-b-destellos-de-ti";
const EV = "rosario-lircay-en-vela";
const CV = "con-fusion-cuantas-veces";
const UR = "klaus-b-un-rezo";
const UC = "klaus-b-una-cuota-de-caos";
const URV = "klaus-b-un-rezo-videoclip";
const RC = "klaus-b-la-receta-del-caldo";
const VAM = "vam-2027";

// --- 1. Orden por instante ---------------------------------------------------------------
const cases = [
  ["2026-10-21T12:00:00-03:00", [DT, EV, LF, CV]],
  ["2026-10-22T12:00:00-03:00", [DT, EV, LF, CV]],
  ["2026-10-23T12:00:00-03:00", [LF, DT, EV, CV]],
  ["2026-10-30T12:00:00-03:00", [LF, DT, EV, CV]],
  ["2026-11-05T12:00:00-03:00", [UR, LF, CV]],
  ["2026-11-20T12:00:00-03:00", [UC, LF, CV]],
  // P20: La Fuerza sigue hasta el 31-12 y desde el 01-12 entra el videoclip de Un Rezo, segundo.
  ["2026-11-30T12:00:00-03:00", [UC, LF, CV]],
  ["2026-11-30T23:59:59-03:00", [UC, LF, CV]],
  ["2026-12-01T00:00:00-03:00", [UC, URV, LF]],
  ["2026-12-01T12:00:00-03:00", [UC, URV, LF]],
  // 09-12 (pedido de Claudio): La Receta del Caldo segunda, hasta el 12-01.
  ["2026-12-08T23:59:59-03:00", [UC, URV, LF]],
  ["2026-12-09T00:00:00-03:00", [UC, RC, URV, LF]],
  ["2026-12-31T23:59:59-03:00", [UC, RC, URV, LF]],
  // 28-12 (decisión de Claudio): desde el 01-01 entra VAM 2027, segundo (startsAt más reciente que
  // La Receta), hasta el fin del 15-01.
  ["2027-01-01T00:00:00-03:00", [UC, VAM, RC]],
  ["2027-01-01T12:00:00-03:00", [UC, VAM, RC]],
  ["2027-01-12T23:59:59-03:00", [UC, VAM, RC]],
  ["2027-01-13T00:00:00-03:00", [UC, VAM]],
  ["2027-01-15T23:59:59-03:00", [UC, VAM]],
  ["2027-01-16T00:00:00-03:00", [UC]],
  // P19: Destellos de ti deja su lugar al pre-save de Un Rezo el 31-10; La Fuerza sigue primera.
  ["2026-10-29T12:00:00-03:00", [LF, DT, EV, CV]],
  ["2026-10-30T00:00:00-03:00", [LF, DT, EV, CV]],
  ["2026-10-30T23:59:59-03:00", [LF, DT, EV, CV]],
  ["2026-10-31T00:00:00-03:00", [LF, UR, EV, CV]],
  ["2026-10-31T12:00:00-03:00", [LF, UR, EV, CV]],
  ["2026-11-04T12:00:00-03:00", [LF, UR, EV, CV]],
  ["2026-11-04T23:59:59-03:00", [LF, UR, EV, CV]],
  ["2026-11-05T00:00:00-03:00", [UR, LF, CV]],
];
for (const [iso, expected] of cases) {
  const got = getActiveBanners(new Date(iso)).map((b) => b.slug);
  report(iso, JSON.stringify(got) === JSON.stringify(expected), got.join(" > "));
}

// --- 2. Estado del CTA -------------------------------------------------------------------
/** Texto del CTA de `slug` en `iso` (es/en), o null si no está en el carrusel. */
function ctaAt(slug, iso) {
  const now = new Date(iso);
  const b = getActiveBanners(now).find((x) => x.slug === slug);
  if (!b) return null;
  return isReleased(b, now) ? b.cta.afterRelease : b.cta.beforeRelease;
}
const PRE = { es: "Pre-save", en: "Pre-save" };
const LISTEN = { es: "Escuchar", en: "Listen" };
const ctaCases = [
  [LF, "2026-10-29T12:00:00-03:00", PRE],
  [LF, "2026-10-29T23:59:59-03:00", PRE],
  [LF, "2026-10-30T00:00:00-03:00", LISTEN],
  [UR, "2026-10-31T00:00:00-03:00", PRE],
  [UR, "2026-11-04T23:59:59-03:00", PRE],
  [UR, "2026-11-05T00:00:00-03:00", LISTEN],
  [UC, "2026-11-20T00:00:00-03:00", { es: "Escuchar disco", en: "Listen to the album" }],
  [URV, "2026-12-01T00:00:00-03:00", { es: "Ver video", en: "Watch video" }],
  // 02-12 (pedido de Claudio): "Escuchar disco", "Ver video" o "Escuchar single", según corresponda.
  [LF, "2026-12-02T12:00:00-03:00", { es: "Escuchar single", en: "Listen to the single" }],
  [RC, "2026-12-11T23:59:59-03:00", PRE],
  [RC, "2026-12-12T00:00:00-03:00", { es: "Escuchar disco", en: "Listen to the album" }],
  [VAM, "2027-01-01T00:00:00-03:00", { es: "Ver fechas", en: "See dates" }],
  [VAM, "2027-01-15T12:00:00-03:00", { es: "Ver fechas", en: "See dates" }],
];
for (const [slug, iso, expected] of ctaCases) {
  const got = ctaAt(slug, iso);
  report(`CTA ${slug} ${iso}`, JSON.stringify(got) === JSON.stringify(expected), got ? `${got.es} / ${got.en}` : "no está en el carrusel");
}

// --- 3. Invariantes en el tiempo -----------------------------------------------------------
const SWEEP_FROM = Date.parse("2026-10-20T00:00:00-03:00");
const SWEEP_TO = Date.parse("2027-01-17T00:00:00-03:00"); // 28-12: cubre el fin de La Receta (13-01) y de VAM 2027 (16-01)
const ONE_ARTIST_FROM = Date.parse("2026-10-21T00:00:00-03:00");
// Únicas excepciones a "una entrada por artista": pares exactos de slugs, solo dentro de [from, to).
// P20: en diciembre el álbum de Klaus B y el videoclip de Un Rezo van juntos (con fotos distintas).
const SAME_ARTIST_OK = [
  { slugs: [UC, URV], from: Date.parse("2026-12-01T00:00:00-03:00"), to: Date.parse("2027-01-01T00:00:00-03:00") },
];
const instants = new Set();
for (let t = SWEEP_FROM; t <= SWEEP_TO; t += 3_600_000) instants.add(t);
const borders = BANNER_ENTRIES.flatMap((b) => [Date.parse(b.startsAt), b.endsAt ? Date.parse(b.endsAt) : null, releaseLiveMs(b.releaseDate)]);
for (const t of borders) {
  if (t === null) continue;
  for (const d of [-1000, 0, 1000]) if (t + d >= SWEEP_FROM && t + d <= SWEEP_TO) instants.add(t + d);
}
const violations = [];
for (const t of [...instants].sort((a, b) => a - b)) {
  const active = getActiveBanners(new Date(t));
  const at = new Date(t).toISOString();
  if (active.length < 1 || active.length > 4) violations.push(`${at}: ${active.length} slides`);
  const slugs = active.map((b) => b.slug);
  if (new Set(slugs).size !== slugs.length) violations.push(`${at}: slug repetido (${slugs.join(", ")})`);
  if (t >= ONE_ARTIST_FROM) {
    const byArtist = new Map();
    for (const b of active) byArtist.set(b.artist, [...(byArtist.get(b.artist) ?? []), b.slug]);
    for (const [artist, group] of byArtist) {
      if (group.length < 2) continue;
      const allowed = SAME_ARTIST_OK.some(
        (p) => t >= p.from && t < p.to && group.length === p.slugs.length && p.slugs.every((s) => group.includes(s)),
      );
      if (!allowed) violations.push(`${at}: artista repetido (${artist}: ${group.join(", ")})`);
    }
  }
  const images = active.flatMap((b) => [b.image.desktop, b.image.mobile]);
  if (new Set(images).size !== images.length) violations.push(`${at}: imagen repetida (${slugs.join(", ")})`);
}
report(
  `invariantes en ${instants.size} instantes (20-10 → 17-01, cada hora y ±1 s en cada borde): 1–4 slides, sin slug ni imagen repetidos, una entrada por artista desde el 21-10 (salvo SAME_ARTIST_OK)`,
  violations.length === 0,
  violations.slice(0, 5).join(" · ") + (violations.length > 5 ? ` (+${violations.length - 5})` : ""),
);

// --- 4. Reglas por entrada ---------------------------------------------------------------
const releaseBySlug = new Map(releases.map((r) => [r.slug, r]));
const PUBLIC_DIR = fileURLToPath(new URL("../public", import.meta.url));
const entryProblems = [];
for (const b of BANNER_ENTRIES) {
  const id = `${b.slug}@${b.startsAt}`;
  const start = Date.parse(b.startsAt);
  const end = b.endsAt ? Date.parse(b.endsAt) : Infinity;
  if (!(start < end)) entryProblems.push(`${id}: ventana vacía`);
  for (const src of [b.image.desktop, b.image.mobile, ...(b.cover ? [b.cover.src] : [])]) {
    if (!existsSync(PUBLIC_DIR + src)) entryProblems.push(`${id}: falta public${src}`);
  }
  if (b.cover && (!b.cover.alt.es || !b.cover.alt.en)) entryProblems.push(`${id}: portada sin alt en los dos idiomas`);
  // CTA a una ficha de video del sitio: el video existe y ya está publicado cuando empieza el slide.
  const vm = /^\/videos\/([^/?#]+)$/.exec(b.cta.href);
  if (vm) {
    const v = getVideo(vm[1]);
    if (!v) entryProblems.push(`${id}: cta.href a un video que no existe (${vm[1]})`);
    else if (!(releaseLiveMs(v.date) <= start)) entryProblems.push(`${id}: el video ${vm[1]} (${v.date}) sale después del inicio del slide`);
  }
  const releaseAt = releaseLiveMs(b.releaseDate);
  if (releaseAt !== null && end <= releaseAt) {
    if (!(start < releaseAt)) entryProblems.push(`${id}: ventana de pre-save que no empieza antes del estreno`);
    if (b.cta.beforeRelease.es !== "Pre-save" || b.cta.beforeRelease.en !== "Pre-save") entryProblems.push(`${id}: ventana de pre-save sin CTA "Pre-save"`);
  }
  const m = /^\/releases\/([^/?#]+)$/.exec(b.secondaryHref);
  if (m) {
    const r = releaseBySlug.get(m[1]);
    if (!r) entryProblems.push(`${id}: secondaryHref a una ficha que no existe (${m[1]})`);
    else {
      // Misma ficha: el slug del banner, o "<slug>-videoclip" (slide del video de esa ficha).
      if (m[1] !== b.slug && b.slug !== `${m[1]}-videoclip`) entryProblems.push(`${id}: secondaryHref a otra ficha (${m[1]})`);
      if (vm && getVideo(vm[1]) && getVideo(vm[1]).releaseSlug !== m[1]) {
        entryProblems.push(`${id}: el video ${vm[1]} no es de la ficha ${m[1]}`);
      }
      // El smart link manda salvo que el CTA lleve a un video (YouTube o la ficha del video en el sitio).
      // La ficha del video en el sitio solo vale para el slide "<ficha>-videoclip".
      const toVideo =
        /youtube\.com|youtu\.be/.test(b.cta.href) || (b.cta.href.startsWith("/videos/") && b.slug === `${m[1]}-videoclip`);
      if (r.smartLink && !toVideo && b.cta.href !== r.smartLink) {
        entryProblems.push(`${id}: cta.href ${b.cta.href} ≠ smartLink ${r.smartLink}`);
      }
    }
  }
}
// Fecha del eyebrow: "D de <mes>" en ES y "<Month> D" en EN, igual a releaseDate.
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const esDateRe = new RegExp(`\\b(\\d{1,2}) de (${MESES.join("|")})\\b`);
const enDateRe = new RegExp(`\\b(${MONTHS.join("|")}) (\\d{1,2})\\b`);
const enDayFirstRe = new RegExp(`\\b\\d{1,2} (?:${MONTHS.join("|")})\\b`);
for (const b of BANNER_ENTRIES) {
  if (!b.eyebrow) continue;
  const id = `${b.slug}@${b.startsAt}`;
  const es = esDateRe.exec(b.eyebrow.es);
  const en = enDateRe.exec(b.eyebrow.en);
  if (enDayFirstRe.test(b.eyebrow.en)) entryProblems.push(`${id}: eyebrow en «${b.eyebrow.en}» con el día antes del mes`);
  if (!!es !== !!en) entryProblems.push(`${id}: eyebrow con fecha en un solo idioma («${b.eyebrow.es}» / «${b.eyebrow.en}»)`);
  const [, mm, dd] = /^\d{4}-(\d{2})-(\d{2})$/.exec(b.releaseDate) ?? [];
  if (es && mm && (Number(es[1]) !== Number(dd) || MESES.indexOf(es[2]) + 1 !== Number(mm))) {
    entryProblems.push(`${id}: eyebrow es «${b.eyebrow.es}» ≠ releaseDate ${b.releaseDate}`);
  }
  if (en && mm && (Number(en[2]) !== Number(dd) || MONTHS.indexOf(en[1]) + 1 !== Number(mm))) {
    entryProblems.push(`${id}: eyebrow en «${b.eyebrow.en}» ≠ releaseDate ${b.releaseDate}`);
  }
}
const bySlug = new Map();
for (const b of BANNER_ENTRIES) bySlug.set(b.slug, [...(bySlug.get(b.slug) ?? []), b]);
for (const [slug, entries] of bySlug) {
  const sorted = [...entries].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  for (let i = 1; i < sorted.length; i++) {
    const prevEnd = sorted[i - 1].endsAt ? Date.parse(sorted[i - 1].endsAt) : Infinity;
    const nextStart = Date.parse(sorted[i].startsAt);
    if (prevEnd !== nextStart) entryProblems.push(`${slug}: ${sorted[i - 1].endsAt ?? "sin fin"} → ${sorted[i].startsAt} (${prevEnd < nextStart ? "hueco" : "solape"})`);
  }
}
report(
  `reglas por entrada (${BANNER_ENTRIES.length}): ventanas no vacías, imágenes en public/, video del CTA publicado, pre-save antes del estreno, ventanas contiguas por slug, ficha, smart link y fecha del eyebrow`,
  entryProblems.length === 0,
  entryProblems.join(" · "),
);

// --- 5. Regla de fechas (lib/release-date.ts) --------------------------------------------
{
  const P = (iso) => Date.parse(iso);
  const TODAY = P("2026-10-29T12:00:00-03:00");
  /** [fecha, instante, esperado] */
  const dateCases = [
    // "2027": ni el 01-01-2027 ni el último segundo del año la publican; sí el 01-01-2028.
    ["2027", TODAY, false],
    ["2027", P("2027-01-01T00:00:00-03:00"), false],
    ["2027", P("2027-12-31T23:59:59-03:00"), false],
    ["2027", P("2028-01-01T00:00:00-03:00") - 1, false],
    ["2027", P("2028-01-01T00:00:00-03:00"), true],
    // Mes en curso = futuro; el mes siguiente a las 00:00 de Santiago lo publica.
    ["2026-10", TODAY, false],
    ["2026-10", P("2026-11-01T00:00:00-03:00") - 1, false],
    ["2026-10", P("2026-11-01T00:00:00-03:00"), true],
    ["2026-12", P("2027-01-01T00:00:00-03:00") - 1, false],
    ["2026-12", P("2027-01-01T00:00:00-03:00"), true],
    // Septiembre arranca en horario de invierno (-04:00).
    ["2026-08", P("2026-09-01T00:00:00-04:00") - 1, false],
    ["2026-08", P("2026-09-01T00:00:00-04:00"), true],
    // Parciales pasadas, también con "00" (entradas livianas del catálogo).
    ["2023", TODAY, true],
    ["2026-06", TODAY, true],
    ["2020-10", TODAY, true],
    ["2026-06-00", TODAY, true],
    ["2023-00-00", TODAY, true],
    // Día completo: sin cambios (00:00 de Santiago de ese día).
    ["2026-11-05", P("2026-11-04T23:59:59-03:00"), false],
    ["2026-11-05", P("2026-11-05T00:00:00-03:00"), true],
    // No-fechas: siempre publicadas.
    ["in production", TODAY, true],
    ["0000-00-00", TODAY, true],
  ];
  const bad = [];
  for (const [d, t, expected] of dateCases) {
    const got = isReleasedDate(d, t);
    if (got !== expected) bad.push(`${d} @ ${new Date(t).toISOString()}: ${got} (esperado ${expected})`);
    if (isUpcoming(d, t) !== !got) bad.push(`${d} @ ${new Date(t).toISOString()}: isUpcoming ≠ !isReleased`);
  }
  report(`regla de fechas: ${dateCases.length} casos (parciales futuras y en curso sin publicar, pasadas publicadas)`, bad.length === 0, bad.join(" · "));
  report(
    "día completo: releaseLiveMs === releaseStartMs",
    releaseLiveMs("2026-11-05") === releaseStartMs("2026-11-05") && releaseLiveMs("2026-10-30") === releaseStartMs("2026-10-30"),
  );
  report(
    "no-fechas: releaseLiveMs null",
    releaseLiveMs("in production") === null && releaseLiveMs("0000-00-00") === null,
  );
  const enViaje = releases.find((r) => r.slug === "ecamhi-nova");
  report(
    'datos: ecamhi-nova ("2027") sigue próximo el 15-06-2027',
    Boolean(enViaje) && isUpcoming(enViaje.releaseDate, P("2027-06-15T12:00:00-04:00")),
    enViaje?.releaseDate,
  );
}

// --- 6. Eventos: próximas y archivo (lib/events.ts) ----------------------------------------
// Sin conteos fijos: las expectativas salen de los datos de lib/events.ts, así la prueba sigue
// valiendo cuando otro carril agrega, mueve o quita fechas.
{
  const slugs = (list) => list.map((e) => e.slug);
  const sameSet = (a, b) => a.length === b.length && a.every((s) => b.includes(s));
  const SANTIAGO = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Santiago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  /** Instante de `date` a la hora `hhmm` en Santiago (-03:00 o -04:00); null si esa hora no existe. */
  const santiagoAt = (date, hhmm) => {
    for (const off of ["-03:00", "-04:00"]) {
      const t = new Date(`${date}T${hhmm}:00${off}`);
      const p = Object.fromEntries(SANTIAGO.formatToParts(t).map((x) => [x.type, x.value]));
      if (`${p.year}-${p.month}-${p.day}` === date && `${p.hour}:${p.minute}` === hhmm) return t;
    }
    return null;
  };
  const nextDay = (date) => new Date(Date.parse(`${date}T12:00:00Z`) + 86_400_000).toISOString().slice(0, 10);

  // Cada fecha confirmada: a las 22:00 de su día en Santiago (ya el día siguiente en UTC) sigue
  // próxima; desde el primer instante del día siguiente (00:00, o 01:00 si el cambio de hora se
  // salta la medianoche) pasa al archivo.
  const scheduled = events.filter((e) => e.status === "scheduled");
  const edgeBad = [];
  for (const ev of scheduled) {
    const late = santiagoAt(ev.date, "22:00");
    const next = santiagoAt(nextDay(ev.date), "00:00") ?? santiagoAt(nextDay(ev.date), "01:00");
    if (!late || !next) {
      edgeBad.push(`${ev.slug}: sin instante en Santiago`);
      continue;
    }
    if (!slugs(getUpcomingEvents(late)).includes(ev.slug) || slugs(getPastEvents(late)).includes(ev.slug))
      edgeBad.push(`${ev.slug} a las 22:00 de su día`);
    if (slugs(getUpcomingEvents(next)).includes(ev.slug) || !slugs(getPastEvents(next)).includes(ev.slug))
      edgeBad.push(`${ev.slug} a las 00:00 del día siguiente`);
  }
  report(
    `bordes por el día de Santiago: ${scheduled.length} fechas confirmadas (próxima a las 22:00, archivo desde las 00:00 siguientes)`,
    edgeBad.length === 0,
    edgeBad.join(" · "),
  );

  const today = new Date("2026-10-29T12:00:00-03:00");
  const TODAY_STR = "2026-10-29";
  const past = getPastEvents(today);
  const upcoming = getUpcomingEvents(today);
  const dates = past.map((e) => e.date);
  const expectedPast = events.filter((e) => e.status === "scheduled" && e.date < TODAY_STR).map((e) => e.slug);
  const expectedUp = events.filter((e) => e.status !== "cancelled" && e.date >= TODAY_STR).map((e) => e.slug);
  report(
    "29-10-2026: archivo = confirmadas anteriores a hoy, en orden ascendente; próximas = no canceladas desde hoy",
    sameSet(slugs(past), expectedPast) &&
      dates.every((d, i) => i === 0 || dates[i - 1] <= d) &&
      sameSet(slugs(upcoming), expectedUp),
    `${past.length} pasadas · ${upcoming.length} próximas`,
  );
  const overlaps = [];
  const instantsEv = [today, ...events.flatMap((e) => [santiagoAt(e.date, "22:00"), new Date(`${e.date}T12:00:00-03:00`)])].filter(Boolean);
  for (const t of instantsEv) {
    const up = new Set(slugs(getUpcomingEvents(t)));
    for (const s of slugs(getPastEvents(t))) if (up.has(s)) overlaps.push(`${t.toISOString()}: ${s}`);
  }
  report(`ningún evento en las dos listas (${instantsEv.length} instantes)`, overlaps.length === 0, overlaps.join(" · "));
}

// --- Tabla por día (--dias) --------------------------------------------------------------
if (process.argv.includes("--dias")) {
  const first = Date.parse("2026-10-29T12:00:00-03:00");
  const last = Date.parse("2027-01-16T12:00:00-03:00");
  console.log("\nCarrusel por día (12:00, hora de Santiago):");
  for (let t = first; t <= last; t += 86_400_000) {
    const now = new Date(t);
    // dd-mm del día en Santiago (-03:00 en todo el rango).
    const label = new Date(t - 3 * 3_600_000).toISOString().slice(5, 10).split("-").reverse().join("-");
    const row = getActiveBanners(now)
      .map((b) => `${b.title.es} [${(isReleased(b, now) ? b.cta.afterRelease : b.cta.beforeRelease).es}]`)
      .join(" > ");
    console.log(`  ${label}  ${row}`);
  }
}

process.exit(ok ? 0 : 1);
