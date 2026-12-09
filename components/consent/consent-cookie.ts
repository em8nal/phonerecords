// Compartido por el snippet del <head> (nombre de la cookie) y los componentes
// cliente de consentimiento, que leen la decisión al montar y la escriben al
// elegir. El servidor ya no la lee: así el layout no usa cookies() y las páginas
// pueden ser estáticas (H2). Módulo plano: sin "use client" ni "server-only".

export const CONSENT_COOKIE = "phone_consent";
export const CONSENT_MAX_AGE = 60 * 60 * 24 * 365; // one year
export const LEGACY_CONSENT_COOKIE = "phone_cookie_consent"; // old "Entendido" notice

export type ConsentDecision = "granted" | "denied";

/**
 * Evento de window que avisa un cambio de decisión en la misma página (detail: decisión o null).
 * Lo escuchan los reproductores que cargan solos con consentimiento (Spotify, 09-12-2026).
 */
export const CONSENT_EVENT = "phone-consent";

function announce(decision: ConsentDecision | null) {
  try {
    window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: decision }));
  } catch {
    /* navegadores sin CustomEvent: la próxima carga lee la cookie */
  }
}

export function parseConsent(value: string | undefined | null): ConsentDecision | null {
  return value === "granted" || value === "denied" ? value : null;
}

// `window.dataLayer` is already typed (Object[]) by @next/third-parties.
declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/** "; secure" on https (production); omitted on http://localhost so dev still works. */
function secureAttr() {
  return window.location.protocol === "https:" ? "; secure" : "";
}

/**
 * Decisión guardada en phone_consent (solo cliente; null si no hay o no se puede leer).
 * Mismo criterio que el snippet de consent-default-script.tsx: separa por "; " y
 * busca el nombre exacto.
 */
export function readConsentCookie(): ConsentDecision | null {
  try {
    const prefix = `${CONSENT_COOKIE}=`;
    const entry = document.cookie.split("; ").find((c) => c.startsWith(prefix));
    return parseConsent(entry?.slice(prefix.length));
  } catch {
    return null;
  }
}

/** Persist the visitor's decision (client only). */
export function writeConsentCookie(decision: ConsentDecision) {
  document.cookie = `${CONSENT_COOKIE}=${decision}; max-age=${CONSENT_MAX_AGE}; path=/; samesite=lax${secureAttr()}`;
  // The old notice only recorded "seen it"; drop it so it can't be mistaken for a choice.
  document.cookie = `${LEGACY_CONSENT_COOKIE}=; max-age=0; path=/; samesite=lax`;
  announce(decision);
}

/** Forget the decision (client only) so the banner shows again on next load. */
export function clearConsentCookie() {
  document.cookie = `${CONSENT_COOKIE}=; max-age=0; path=/; samesite=lax${secureAttr()}`;
  announce(null);
}

/** Push a gtag() command; falls back to dataLayer if the head snippet is missing. */
export function gtagCommand(...args: unknown[]) {
  if (typeof window.gtag === "function") {
    window.gtag(...args);
    return;
  }
  window.dataLayer = window.dataLayer || [];
  // gtag.js / GTM only recognise `arguments` objects, not plain arrays.
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}
