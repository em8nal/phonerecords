// Módulo puro, sin datos: lo importan las páginas, el catálogo (cliente) y scripts/test-content.mjs.

/**
 * Formato único de los lanzamientos (09-12-2026, pedido de Claudio): "Tipo · N temas · soporte".
 * Tipo: Single, EP, EP en vivo, Álbum, Álbum en vivo, Mixtape o Compilado. El número de temas se
 * omite en los singles. Soporte: digital, vinilo + digital, CD + digital, vinilo, CD o "en
 * producción". Lo demás (debut, edición limitada, agotado) va en la descripción. `test:content`
 * exige el patrón en las fichas y en los lanzamientos sin ficha de cada artista.
 */
export const RELEASE_FORMAT_RE =
  /^(Single|EP|EP en vivo|Álbum|Álbum en vivo|Mixtape|Compilado)( · [1-9]\d* temas?)? · (digital|vinilo \+ digital|CD \+ digital|vinilo|CD|en producción)$/;

const FORMAT_EN: [RegExp, string][] = [
  [/^EP en vivo/, "Live EP"],
  [/^Álbum en vivo/, "Live album"],
  [/^Álbum/, "Album"],
  [/^Compilado/, "Compilation"],
  [/(\d+) temas\b/, "$1 tracks"],
  [/(\d+) tema\b/, "$1 track"],
  [/\bvinilo\b/, "vinyl"],
  [/en producción$/, "in production"],
];

/** Formato visible en el idioma de la página: el dato está en español y /en lo traduce. */
export function releaseFormatLabel(format: string, lang: string): string {
  return lang === "en" ? FORMAT_EN.reduce((acc, [re, en]) => acc.replace(re, en), format) : format;
}
