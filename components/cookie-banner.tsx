import { useEffect, useRef } from "react";
import Link from "next/link";

type Props = {
  lang: "es" | "en";
  onAccept: () => void;
  onReject: () => void;
};

// Texts live here (ES/EN by `lang`), not in lib/translations.ts.
const COPY = {
  es: {
    label: "Consentimiento de cookies",
    text:
      "Usamos analítica (Google y Vercel) y reproductores de Spotify. Si aceptas, se activan sus cookies y los reproductores se cargan sin clic adicional. Si rechazas, no se guardan cookies de medición.",
    more: "Privacidad",
    accept: "Aceptar",
    reject: "Rechazar",
  },
  en: {
    label: "Cookie consent",
    text:
      "We use analytics (Google and Vercel) and Spotify players. If you accept, their cookies are enabled and players load without an extra click. If you decline, no measurement cookies are stored.",
    more: "Privacy",
    accept: "Accept",
    reject: "Reject",
  },
} as const;

/**
 * Presentational consent banner. Rendered by ConsentManager only while the
 * visitor has no phone_consent decision. It mounts on the client after the
 * cookie is read, so it is not in the HTML; it is fixed, so it causes no
 * layout shift. Accept and Reject carry the same size/weight on purpose
 * (refusing must be as easy as accepting).
 */
export function CookieBanner({ lang, onAccept, onReject }: Props) {
  const c = COPY[lang];
  const ref = useRef<HTMLDivElement>(null);

  // Mientras está visible, reserva su alto al final de la página (WCAG 2.4.11): pone
  // data-cookie-banner en <html> y --cookie-banner-h = del borde superior del banner al borde
  // inferior de la ventana. globals.css lo usa como padding-bottom del body y scroll-padding-bottom,
  // así el pie («Privacidad y cookies», ©) y el foco no quedan tapados. Al decidir, el banner se
  // desmonta y se quitan los dos.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    const update = () => {
      const rect = el.getBoundingClientRect();
      // Oculto (menú móvil abierto): no reserva nada.
      const h = rect.height > 0 ? Math.ceil(window.innerHeight - rect.top) : 0;
      root.style.setProperty("--cookie-banner-h", `${Math.max(h, 0)}px`);
    };
    root.setAttribute("data-cookie-banner", "");
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
      root.removeAttribute("data-cookie-banner");
      root.style.removeProperty("--cookie-banner-h");
    };
  }, []);

  return (
    <div
      ref={ref}
      role="region"
      aria-label={c.label}
      className="fixed bottom-2 left-2 right-2 z-[60] md:bottom-4 md:left-auto md:right-4 md:max-w-sm print:hidden [html[data-menu-open]_&]:hidden"
    >
      {/* Oculto mientras el menú móvil está abierto (navigation.tsx pone data-menu-open en <html>):
          no lo tapa y la decisión pendiente se conserva. Compacto a propósito (≈20 palabras): en móvil no debe tapar el CTA del hero. */}
      <div className="bg-background/95 backdrop-blur-xl border border-foreground/15 rounded-xl shadow-lg px-4 py-3 md:p-4">
        <p className="text-xs md:text-sm text-foreground/85 leading-snug">
          {c.text}{" "}
          <Link
            href={`/${lang}/privacidad`}
            className="underline underline-offset-4 hover:text-foreground transition-colors"
          >
            {c.more}
          </Link>
          .
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onAccept}
            className="inline-flex items-center px-4 h-8 text-xs md:text-sm rounded-full border border-foreground bg-foreground text-background hover:bg-foreground/90 transition-colors"
          >
            {c.accept}
          </button>
          <button
            type="button"
            onClick={onReject}
            className="inline-flex items-center px-4 h-8 text-xs md:text-sm rounded-full border border-foreground text-foreground hover:bg-foreground/10 transition-colors"
          >
            {c.reject}
          </button>
        </div>
      </div>
    </div>
  );
}
