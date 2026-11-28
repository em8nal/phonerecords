import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Navigation } from "@/components/landing/navigation";
import { PageHero } from "@/components/phone/page-hero";
import { FooterSection } from "@/components/landing/footer-section";
import { getPastEvents, getUpcomingEvents } from "@/lib/events";
import { toJsonLd, toLang } from "@/lib/schema";
import {
  EMPTY,
  UPCOMING,
  archiveGroups,
  cityName,
  countryName,
  eventosMetadata,
  eventsJsonLd,
  longDate,
  shortDate,
} from "./eventos-data";

type LangParams = { lang: string };

// Las fechas pasan solas de "próximas" al archivo (getUpcomingEvents / getPastEvents comparan
// con el día de hoy en Santiago): la ruta es estática con ISR (H2) y se regenera cada hora, así
// el estado vacío y el archivo no quedan congelados.
export const revalidate = 3600;

// Solo el anillo de foco, sin `rounded-*`: con `rounded-full` en la misma lista, Tailwind 4
// emite `.rounded-sm` después y gana (--radius-sm = 0), y la píldora quedaba con esquinas rectas.
const LINK_FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";

// Textos, metadata, archivo y JSON-LD viven en ./eventos-data.ts (módulo puro que prueba
// scripts/test-seo.mjs con una fecha fija).
export async function generateMetadata(
  { params }: { params: Promise<LangParams> }
): Promise<Metadata> {
  const { lang } = await params;
  return eventosMetadata(lang);
}

export default async function EventosPage({
  params,
}: {
  params: Promise<LangParams>;
}) {
  const { lang } = await params;
  // Mismo criterio que la metadata y el JSON-LD (toLang): un idioma desconocido cae a español.
  const locale = toLang(lang);
  const isEs = locale === "es";
  const events = getUpcomingEvents();
  const hasDates = events.length > 0;
  const empty = EMPTY[locale];
  const t = UPCOMING[locale];

  // Archivo: fechas pasadas agrupadas por año (el más reciente primero), filas en orden de fecha.
  const archive = archiveGroups(getPastEvents(), isEs);

  return (
    <>
      <Navigation />
      <main id="contenido" tabIndex={-1} className="relative min-h-screen overflow-x-hidden noise-overlay">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toJsonLd(eventsJsonLd(events, lang)) }}
        />
        <PageHero
          image={{
            desktop: "/media/con-fusion/la-banca-hero.jpg",
            mobile: "/media/con-fusion/la-banca-hero-mobile.jpg",
            alt: { es: "Con.fusión y artistas invitados en la sesión La Banca", en: "Con.fusión and guest artists at the La Banca session" },
          }}
          title={empty.headline}
          eyebrow={empty.eyebrow}
          lang={locale}
        />

        <article className="max-w-[1100px] mx-auto px-6 lg:px-12 pt-12 lg:pt-16 pb-24">
          <Link
            href={`/${lang}`}
            className={`inline-flex min-h-6 items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-12 group ${LINK_FOCUS}`}
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            {t.backHome}
          </Link>

          {hasDates ? (
            <>
              <header className="mb-16 lg:mb-24 max-w-3xl">
                <p className="text-xl text-foreground/85 leading-relaxed">{t.intro}</p>
              </header>

              {/* Próximas fechas */}
              <section className="mb-16">
                <div className="border-t border-foreground/10">
                  {events.map((ev) => (
                    <div
                      key={ev.slug}
                      className="grid grid-cols-12 gap-4 lg:gap-8 py-8 border-b border-foreground/10"
                    >
                      <div className="col-span-12 sm:col-span-3">
                        <div className="font-mono text-xs uppercase tracking-widest text-muted-foreground mb-1">
                          <time dateTime={ev.date}>{longDate(ev.date, locale)}</time>
                        </div>
                        {/* Fecha reprogramada: la original, en el formato corto del archivo. */}
                        {ev.previousDate && (
                          <p className="text-xs text-muted-foreground mb-1">
                            {t.rescheduled}{" "}
                            <time dateTime={ev.previousDate} className="whitespace-nowrap">
                              {shortDate(ev.previousDate, locale)}
                            </time>
                          </p>
                        )}
                        <div className="text-lg font-display">{cityName(ev, isEs)}</div>
                        <div className="text-sm text-muted-foreground">{countryName(ev, locale)}</div>
                      </div>
                      <div className="col-span-12 sm:col-span-6">
                        <div className="text-2xl font-display tracking-tight">{ev.venue}</div>
                        <Link
                          href={`/${lang}/artistas/${ev.artistSlug}`}
                          className={`text-sm text-muted-foreground hover:text-foreground transition-colors mt-1 inline-block ${LINK_FOCUS}`}
                        >
                          {ev.artistName}
                        </Link>
                        {/* Nota con el token entero (5,39:1 sobre el fondo): al 80 % bajaba a 3,55:1 en
                            12 px, bajo el 4,5:1 de WCAG 1.4.3. */}
                        {ev.notes?.[locale] && (
                          <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                            {ev.notes[locale]}
                          </p>
                        )}
                      </div>
                      <div className="col-span-12 sm:col-span-3 self-center text-right">
                        {ev.ticketsUrl ? (
                          <a
                            href={ev.ticketsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-2 px-4 h-10 text-sm rounded-full bg-foreground text-background hover:bg-foreground/90 transition-colors ${LINK_FOCUS}`}
                          >
                            {t.tickets}
                            <span className="sr-only">{t.newTab}</span>
                            <ArrowUpRight className="w-4 h-4" aria-hidden />
                          </a>
                        ) : (
                          <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                            {ev.status === "scheduled" ? (isEs ? "Confirmado" : "Confirmed") : ev.status}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-8 text-sm text-muted-foreground italic">{t.addedDates}</p>
              </section>

              {/* Booking CTA */}
              <section className="pt-12 border-t border-foreground/10">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                  <div>
                    <h2 className="text-2xl lg:text-3xl font-display tracking-tight mb-2">
                      {t.booking}
                    </h2>
                    {/* Ludwig Sound es el booking europeo de todo el sello (/sello, /contacto, /press-kit,
                        lib/faq.ts), no el de una gira concreta: vale para cualquier fecha próxima. */}
                    <p className="text-sm text-muted-foreground">PHŌNÉ Records · Ludwig Sound (EU)</p>
                  </div>
                  <Link
                    href={`/${lang}/contacto?topic=booking`}
                    className={`inline-flex items-center justify-center px-8 h-12 text-sm rounded-full bg-foreground text-background hover:bg-foreground/90 transition-colors ${LINK_FOCUS}`}
                  >
                    {t.cta}
                  </Link>
                </div>
              </section>
            </>
          ) : (
            /* Sin fechas próximas: estado vacío corto, con salida a booking. */
            <div className="max-w-3xl">
              <p className="text-xl text-foreground/85 leading-relaxed mb-10">{empty.body}</p>
              <Link
                href={`/${lang}/contacto?topic=booking`}
                className={`inline-flex items-center justify-center px-8 h-12 text-sm rounded-full bg-foreground text-background hover:bg-foreground/90 transition-colors ${LINK_FOCUS}`}
              >
                {empty.booking}
              </Link>
            </div>
          )}

          {/* Archivo: fechas ya tocadas. Lista compacta con fecha, ciudad y sala; sin notas (traen
              precios y textos de venta vencidos), sin entradas y sin estado. */}
          {archive.map((group) => (
            <section
              key={group.year}
              aria-labelledby={`archivo-${group.year}`}
              className="mt-20 pt-12 border-t border-foreground/10"
            >
              <h2
                id={`archivo-${group.year}`}
                className="text-2xl lg:text-3xl font-display tracking-tight mb-2"
              >
                {group.title}
              </h2>
              <p className="text-sm text-muted-foreground mb-6">{group.artists}</p>
              <ol role="list" className="border-t border-foreground/10">
                {group.list.map((ev) => (
                  <li
                    key={ev.slug}
                    className="grid grid-cols-[7rem_1fr] sm:grid-cols-[8rem_1fr_1fr] gap-x-4 gap-y-0.5 py-3 border-b border-foreground/10 text-sm"
                  >
                    <time
                      dateTime={ev.date}
                      className="font-mono text-xs uppercase tracking-widest text-muted-foreground pt-0.5"
                    >
                      {shortDate(ev.date, locale)}
                    </time>
                    <span>
                      {cityName(ev, isEs)}, {countryName(ev, locale)}
                    </span>
                    <span className="col-start-2 sm:col-start-auto text-muted-foreground">{ev.venue}</span>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </article>
      </main>
      <FooterSection />
    </>
  );
}
