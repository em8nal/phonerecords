// Listas de nombres para textos visibles, sin datos: lo importan componentes cliente (catálogo) y
// server components (cabecera de la ficha, "Más lanzamientos"). Conjunciones en lib/i18n/releases.ts.
import { translations, type Language } from "./translations";

/** "Klaus B", "Klaus B y ecamhi", "A, B y C" / "A, B and C". */
export function joinNames(names: readonly string[], lang: Language): string {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} ${translations[lang].releases.and} ${names[names.length - 1]}`;
}

/** Línea de participación del catálogo: "con Klaus B y ecamhi" / "with Klaus B and ecamhi". */
export function withNames(names: readonly string[], lang: Language): string {
  return `${translations[lang].releases.with} ${joinNames(names, lang)}`;
}
