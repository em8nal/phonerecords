// Prueba de la política de privacidad v2 (Ley 21.719) y de la salida del proveedor de analítica
// retirado el 28-11-2026 (p20, carril W):
//   node --import ./scripts/ts-resolve-hook.mjs scripts/test-privacidad.mjs
// La página es .tsx (no se importa): se lee como texto y el objeto `copy` se evalúa aparte, con
// LABEL_EMAIL y POLICY_VERSION sacados de sus fuentes.
// Comprueba (FAIL):
//   A1 el nombre del proveedor retirado no aparece en app/, components/ ni lib/ (contenido y nombres
//      de archivo, sin distinguir mayúsculas). Se arma por partes para que este archivo tampoco lo
//      contenga: `git grep -i <nombre>` fuera de *.md y pnpm-lock.yaml debe dar 0.
//   A2 ningún archivo de texto del repo (fuera de node_modules, .next, .git, .claude, .agents, *.md y
//      pnpm-lock.yaml) carga su script (analytics.<nombre>.com).
//   P1 la página nombra la Ley 21.719 y la Ley 19.628 en ES ("Ley …") y en EN ("Law …").
//   P2 §7 dice "hasta 14 meses" (ES) y "up to 14 months" (EN) para GA4, y conserva "hasta 2 años" /
//      "up to 2 years" para las cookies de Google.
//   P3 sin marcadores de pendiente en todo el archivo, comentarios incluidos: TODO, FIXME, XXX ni
//      "BLOQUEA" (en mayúsculas: "bloquea" en minúsculas es español corriente).
//   P4 LAST_UPDATED es "AAAA-MM-DD", una fecha real y no posterior a hoy + 1 día (hoy = el momento en
//      que corre la prueba, normalmente el build).
//   P5 cada `new Intl.DateTimeFormat(` de la página lleva timeZone: "UTC" (hay al menos uno).
//   P6 ES y EN tienen las mismas secciones numeradas, y ningún bloque deja una lista de un solo
//      elemento (una sola línea "— " seguida: se redacta como párrafo).
//   D1 en la página y en los dos componentes del consentimiento: ni el apellido que vigila el brief
//      (se compara por SHA-256 sobre ventanas de 5 letras en minúsculas; el nombre no se escribe aquí)
//      ni un RUT con formato (\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]).
//   Autocontrol: cada regla pura detecta su muestra y deja pasar una muestra limpia.
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const PAGE = "app/[lang]/privacidad/page.tsx";
const CONSENT_FILES = ["components/consent/consent-manager.tsx", "components/cookie-banner.tsx"];

let ok = true;
const report = (label, pass, detail) => {
  ok &&= pass;
  console.log(`${pass ? "OK  " : "FAIL"} ${label}${detail ? " -> " + detail : ""}`);
};
const list = (arr) => (arr.length ? arr.join(", ") : "");
const src = (rel) => readFileSync(path.join(ROOT, rel), "utf8");
const sha256 = (text) => createHash("sha256").update(text).digest("hex");

// ── Reglas puras ──
const RETIRED = ["ah", "refs"].join("");
const RETIRED_SCRIPT_HOST = `analytics.${RETIRED}.com`;
const PENDING_RE = new RegExp(`\\b(?:${["TO", "DO"].join("")}|${["FIX", "ME"].join("")}|XXX)\\b|${["BLO", "QUEA"].join("")}`);
const RUT_RE = /\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]/;
// SHA-256 del apellido en minúsculas (5 letras). Quedó fuera de /sello y /privacidad en 8d012dd.
const SURNAME_SHA256 = "5043f62d571dee17980468e70c0f1a8b57172f7dbbe4ecc19acef394c41a6d44";
const SURNAME_LEN = 5;

/** ¿Alguna ventana de `len` caracteres de `text` (en minúsculas) tiene ese SHA-256? */
function hasHashedSubstring(text, hash, len) {
  const t = text.normalize("NFC").toLowerCase();
  for (let i = 0; i + len <= t.length; i++) if (sha256(t.slice(i, i + len)) === hash) return true;
  return false;
}

/** null si LAST_UPDATED vale; si no, el motivo. `nowMs`: el momento de referencia (build). */
function lastUpdatedProblem(value, nowMs) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? "");
  if (!m) return `"${value}" no es AAAA-MM-DD`;
  const [y, mo, d] = m.slice(1).map(Number);
  const ms = Date.UTC(y, mo - 1, d);
  const back = new Date(ms);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) return `"${value}" no es una fecha real`;
  const DAY = 24 * 60 * 60 * 1000;
  if (ms > nowMs + DAY) return `"${value}" está en el futuro (hoy ${new Date(nowMs).toISOString().slice(0, 10)}, tolerancia 1 día)`;
  return null;
}

/** Cada `new Intl.DateTimeFormat(…)` con su argumento de opciones (hasta el paréntesis que cierra). */
function dateFormatterCalls(code) {
  const calls = [];
  const needle = "new Intl.DateTimeFormat(";
  for (let at = code.indexOf(needle); at !== -1; at = code.indexOf(needle, at + 1)) {
    let depth = 0;
    let end = at + needle.length - 1;
    for (; end < code.length; end++) {
      if (code[end] === "(") depth++;
      else if (code[end] === ")" && --depth === 0) break;
    }
    calls.push(code.slice(at, end + 1));
  }
  return calls;
}
const UTC_RE = /timeZone:\s*["']UTC["']/;

/** Bloques (separados por línea en blanco) con una lista de un solo elemento, igual que TextBlock. */
const LIST_MARK = "— ";
function singleItemLists(body) {
  const found = [];
  for (const block of body.split(/\n{2,}/)) {
    const groups = [];
    for (const line of block.split("\n")) {
      const isList = line.startsWith(LIST_MARK);
      const last = groups.at(-1);
      if (last && last.list === isList) last.lines.push(line);
      else groups.push({ list: isList, lines: [line] });
    }
    for (const g of groups) if (g.list && g.lines.length === 1) found.push(g.lines[0].slice(0, 60));
  }
  return found;
}

// ── Autocontrol ──
{
  const control = sha256("rueba");
  report(
    "autocontrol: ventanas con hash (detecta sin importar mayúsculas, no inventa)",
    hasHashedSubstring("una PRUEBA x", control, 5) && !hasHashedSubstring("una prueva x", control, 5),
  );
  report("autocontrol: SURNAME_SHA256 es un SHA-256 en hex", /^[0-9a-f]{64}$/.test(SURNAME_SHA256));
  const rut = [["12", "345", "678"].join("."), "K"].join("-");
  const rutPlain = ["12345678", "9"].join("-");
  report("autocontrol: RUT con y sin puntos, y una fecha que no es RUT", RUT_RE.test(rut) && RUT_RE.test(rutPlain) && !RUT_RE.test("2026-11-28"));
  const pending = ["// ", "TO", "DO(integrador) · ", "BLO", "QUEA"].join("");
  report(
    "autocontrol: marcadores de pendiente (y \"bloquea\" en minúsculas pasa)",
    PENDING_RE.test(pending) && PENDING_RE.test(["FIX", "ME"].join("")) && !PENDING_RE.test("el navegador bloquea la cookie"),
  );
  const now = Date.UTC(2026, 10, 28, 12);
  report(
    "autocontrol: LAST_UPDATED (formato, fecha real, futuro con tolerancia de 1 día)",
    lastUpdatedProblem("2026-11-28", now) === null &&
      lastUpdatedProblem("2026-11-29", now) === null &&
      lastUpdatedProblem("2026-11-30", now) !== null &&
      lastUpdatedProblem("2026-02-30", now) !== null &&
      lastUpdatedProblem("28-11-2026", now) !== null,
  );
  report(
    "autocontrol: formateador sin timeZone detectado",
    dateFormatterCalls('new Intl.DateTimeFormat("es-CL", { day: "numeric" })').every((c) => !UTC_RE.test(c)) &&
      dateFormatterCalls('new Intl.DateTimeFormat(f(x), { timeZone: "UTC" })').every((c) => UTC_RE.test(c)),
  );
  report(
    "autocontrol: lista de un solo elemento detectada; dos elementos pasan",
    singleItemLists("Intro:\n— uno\n\nOtra:\n— a\n— b").length === 1,
  );
}

// ── A · El proveedor retirado ──
const SKIP_DIRS = new Set(["node_modules", ".next", ".git", ".claude", ".agents", ".vercel", ".turbo", ".superpowers", "graphify-out"]);
const TEXT_EXT = /\.(?:[cm]?[jt]sx?|json|html?|txt|xml|css|ya?ml|svg|webmanifest|sh)$/i;
function walk(rel) {
  const out = [];
  for (const e of readdirSync(path.join(ROOT, rel), { withFileTypes: true })) {
    const child = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) {
      if (!SKIP_DIRS.has(e.name)) out.push(...walk(child));
    } else if (e.isFile()) out.push(child);
  }
  return out;
}
{
  const hits = [];
  for (const dir of ["app", "components", "lib"]) {
    for (const f of walk(dir)) {
      if (f.toLowerCase().includes(RETIRED)) hits.push(`${f} (nombre)`);
      else if (TEXT_EXT.test(f) && src(f).toLowerCase().includes(RETIRED)) hits.push(f);
    }
  }
  report("A1 el proveedor retirado no aparece en app/, components/ ni lib/", hits.length === 0, list(hits));

  const loaders = walk("")
    .filter((f) => TEXT_EXT.test(f) && !f.endsWith(".md") && f !== "pnpm-lock.yaml")
    .filter((f) => src(f).toLowerCase().includes(RETIRED_SCRIPT_HOST));
  report("A2 ningún archivo del repo carga su script de analítica", loaders.length === 0, list(loaders));
}

// ── P · La página de privacidad ──
const page = src(PAGE);
const labelEmail = /export const LABEL_EMAIL = "([^"]+)"/.exec(src("lib/schema.ts"))?.[1];
const policyVersion = /const POLICY_VERSION = "([^"]+)"/.exec(page)?.[1];
let copy = null;
{
  const start = page.indexOf("const copy = {");
  const close = start === -1 ? null : /\n\}(?:\s+as const)?;\n/.exec(page.slice(start));
  try {
    if (!close) throw new Error("no se encontró `const copy = { … };`");
    const literal = page.slice(start + "const copy = ".length, start + close.index + 2);
    copy = new Function("LABEL_EMAIL", "POLICY_VERSION", `return (${literal});`)(labelEmail, policyVersion);
  } catch (err) {
    copy = null;
    report("P0 el objeto copy de la página se puede evaluar", false, String(err?.message ?? err));
  }
  if (copy) report("P0 el objeto copy de la página se puede evaluar (con LABEL_EMAIL y POLICY_VERSION)", Boolean(labelEmail && policyVersion));
}

if (copy) {
  const text = (lang) => [copy[lang].intro, ...copy[lang].sections.flatMap((s) => [s.title, s.body])].join("\n");
  const es = text("es");
  const en = text("en");
  report(
    "P1 nombra la Ley 21.719 y la Ley 19.628 (ES: Ley, EN: Law)",
    es.includes("Ley 21.719") && es.includes("Ley 19.628") && en.includes("Law 21.719") && en.includes("Law 19.628"),
  );

  const s7 = (lang) => copy[lang].sections.find((s) => /^7 · /.test(s.title))?.body ?? "";
  const ga4 = (lang) => s7(lang).split("\n").find((l) => l.includes("Google Analytics 4")) ?? "";
  report('P2 §7 ES: GA4 "hasta 14 meses"', ga4("es").includes("hasta 14 meses"), ga4("es").slice(0, 80));
  report('P2 §7 EN: GA4 "up to 14 months"', ga4("en").includes("up to 14 months"), ga4("en").slice(0, 80));
  report(
    'P2 §7: cookies de Google "hasta 2 años" / "up to 2 years"',
    s7("es").includes("hasta 2 años") && s7("en").includes("up to 2 years"),
  );

  const numbers = (lang) => copy[lang].sections.map((s) => /^(\d+) · /.exec(s.title)?.[1] ?? "?").join(",");
  report("P6 ES y EN con las mismas secciones numeradas", numbers("es") === numbers("en") && !numbers("es").includes("?"), `${numbers("es")} | ${numbers("en")}`);
  const singles = ["es", "en"].flatMap((lang) =>
    copy[lang].sections.flatMap((s) => singleItemLists(s.body).map((l) => `[${lang}] ${s.title}: "${l}…"`)),
  );
  report("P6 ninguna lista de un solo elemento", singles.length === 0, list(singles));
}

{
  const lines = page.split("\n").map((l, i) => [i + 1, l]).filter(([, l]) => PENDING_RE.test(l));
  report("P3 sin marcadores de pendiente", lines.length === 0, list(lines.map(([n, l]) => `${n}: ${l.trim().slice(0, 70)}`)));

  const lastUpdated = /const LAST_UPDATED = "([^"]*)"/.exec(page)?.[1];
  const problem = lastUpdatedProblem(lastUpdated, Date.now());
  report(`P4 LAST_UPDATED válido y no futuro (${lastUpdated})`, problem === null, problem ?? "");
  // P6 (integración p20): el lastmod de /privacidad en el sitemap es la misma fecha de actualización.
  const smLastmod = /"\/privacidad":\s*"(\d{4}-\d{2}-\d{2})"/.exec(src("app/sitemap.ts"))?.[1];
  report(`P6 sitemap: lastmod de /privacidad = LAST_UPDATED (${smLastmod} · ${lastUpdated})`, smLastmod === lastUpdated);

  const calls = dateFormatterCalls(page);
  const noUtc = calls.filter((c) => !UTC_RE.test(c));
  report(`P5 Intl.DateTimeFormat con timeZone: "UTC" (${calls.length})`, calls.length > 0 && noUtc.length === 0, list(noUtc.map((c) => c.slice(0, 60))));
}

// ── D · Datos personales ──
for (const f of [PAGE, ...CONSENT_FILES]) {
  const t = src(f);
  report(`D1 ${f}: sin el apellido vigilado`, !hasHashedSubstring(t, SURNAME_SHA256, SURNAME_LEN));
  report(`D1 ${f}: sin RUT con formato`, !RUT_RE.test(t), RUT_RE.exec(t)?.[0] ?? "");
}

process.exit(ok ? 0 : 1);
