import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { Navigation } from "@/components/landing/navigation";
import { PageHero } from "@/components/phone/page-hero";
import { FooterSection } from "@/components/landing/footer-section";
import { PressKitDownloads } from "@/components/phone/press-kit-downloads";
import { artistGenres, artists } from "@/lib/artists";
import { getArtistEntries } from "@/lib/catalog";
import { ARTIST_PORTRAIT } from "@/lib/artist-media";
import { pageMetadata } from "@/lib/seo";
import type { Language } from "@/lib/translations";
import { ORG_ID, SITE, WEBSITE_ID, toJsonLd } from "@/lib/schema";
import { FAQ, faqMainEntity } from "@/lib/faq";
import { FaqList } from "@/components/phone/faq-list";

type LangParams = { lang: string };

// ISR (H2): la discografía marca lo que está por salir y el pie lleva el año en curso.
// Basta con regenerar cada hora.
export const revalidate = 3600;

// Orden del press kit impreso (Newen, Klaus B, ecamhi, Con.fusión, Rosario
// Lircay). Independiente del orden del roster de portada en lib/artists.ts;
// un artista que no esté aquí va al final.
const PRESS_KIT_ORDER = [
  "newen-afrobeat",
  "klaus-b",
  "ecamhi",
  "con-fusion",
  "rosario-lircay",
];

export async function generateMetadata(
  { params }: { params: Promise<LangParams> },
): Promise<Metadata> {
  const { lang } = await params;
  const isEs = lang === "es";
  return pageMetadata({
    lang,
    path: "/press-kit",
    title: "Press Kit",
    description: isEs
      ? "Press kit PHŌNÉ Records: bio del sello, roster, releases destacados, contacto."
      : "PHŌNÉ Records press kit: label bio, roster, featured releases, contact.",
  });
}

const copy = {
  es: {
    eyebrow: "Press kit",
    headline: "PHŌNÉ Records",
    intro:
      "Sello cultural independiente con dirección autoral. Producción integral, management y curaduría de música independiente latinoamericana en diálogo con circuitos europeos y globales.",
    backHome: "Volver al inicio",
    sections: {
      label: "Sobre el sello",
      roster: "Roster",
      releases: "Releases destacados",
      contact: "Contacto",
    },
    labelBody:
      "Fundado en Santiago de Chile, PHŌNÉ Records produce condiciones de existencia para la música independiente: marco editorial, dirección de arte, prensaje en vinilo y distribución digital. El sello opera como infraestructura para un roster latinoamericano —Newen Afrobeat, Klaus B, ecamhi, Con.fusión y Rosario Lircay— y construye puentes editoriales con sellos europeos (OfficeHome Records, Aquarians) y agencias de booking (Ludwig Sound, Heidelberg). El catálogo abarca afrobeat, nu-jazz, neo-soul, hip hop, R&B y composición experimental.",
    contactRows: [
      { label: "Prensa · Booking · General", value: "contacto@phonerecords.cl" },
      { label: "Booking EU", value: "Ludwig Sound — info@ludwigsound.com" },
      { label: "Instagram", value: "@phone_records" },
      { label: "Web", value: "phonerecords.cl" },
      { label: "Sede", value: "Ñuñoa · Santiago de Chile" },
    ],
    contactNote:
      "Booking europeo gestionado por Ludwig Sound Booking Agency (Heidelberg, Alemania). Para Latinoamérica y resto del mundo: PHŌNÉ Records.",
    individualPress: "Press kit individual:",
    seeRelease: "Ver release",
    artistInside: "artistas en el ecosistema",
    releaseCount: (n: number) =>
      n === 1 ? `${n} release publicado` : `${n} releases publicados`,
  },
  en: {
    eyebrow: "Press kit",
    headline: "PHŌNÉ Records",
    intro:
      "Independent cultural label with strong authorial direction. Integral production, management and curation of independent Latin American music in dialogue with European and global circuits.",
    backHome: "Back to home",
    sections: {
      label: "About the label",
      roster: "Roster",
      releases: "Featured releases",
      contact: "Contact",
    },
    labelBody:
      "Founded in Santiago de Chile, PHŌNÉ Records produces conditions of existence for independent music: editorial frame, art direction, vinyl pressing and digital distribution. The label operates as infrastructure for a Latin American roster —Newen Afrobeat, Klaus B, ecamhi, Con.fusión and Rosario Lircay— and builds editorial bridges with European labels (OfficeHome Records, Aquarians) and booking agencies (Ludwig Sound, Heidelberg). The catalogue spans afrobeat, nu-jazz, neo-soul, hip hop, R&B and experimental composition.",
    contactRows: [
      { label: "Press · Booking · General", value: "contacto@phonerecords.cl" },
      { label: "EU Booking", value: "Ludwig Sound — info@ludwigsound.com" },
      { label: "Instagram", value: "@phone_records" },
      { label: "Web", value: "phonerecords.cl" },
      { label: "Based in", value: "Ñuñoa · Santiago de Chile" },
    ],
    contactNote:
      "European booking handled by Ludwig Sound Booking Agency (Heidelberg, Germany). For Latin America and the rest of the world: PHŌNÉ Records.",
    individualPress: "Individual press kit:",
    seeRelease: "View release",
    artistInside: "artists in the ecosystem",
    releaseCount: (n: number) =>
      n === 1 ? `${n} release published` : `${n} releases published`,
  },
} as const;

export default async function PressKitPage({
  params,
}: {
  params: Promise<LangParams>;
}) {
  const { lang } = await params;
  const isEs = lang === "es";
  const c = isEs ? copy.es : copy.en;
  const uiLang: Language = isEs ? "es" : "en";

  // For each artist, compute counts and pick a representative release (with cover if any).
  const orderedArtists = [...artists].sort((a, b) => {
    const ai = PRESS_KIT_ORDER.indexOf(a.slug);
    const bi = PRESS_KIT_ORDER.indexOf(b.slug);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });
  const rosterRows = orderedArtists.map((a) => {
    const entries = getArtistEntries(a.slug);
    const sample = entries.find((e) => e.cover) ?? entries[0];
    return {
      slug: a.slug,
      name: a.name,
      genres: artistGenres(a, isEs ? "es" : "en"),
      origin: a.origin,
      bio: isEs ? a.bio.es : a.bio.en,
      links: a.links,
      releaseCount: entries.length,
      sampleCover: sample?.cover,
      sampleTitle: sample?.title,
    };
  });

  // Lanzamientos únicos del roster: una colaboración entre dos artistas cuenta una sola vez.
  const totalReleases = new Set(orderedArtists.flatMap((a) => getArtistEntries(a.slug).map((e) => e.key))).size;

  // La página trata sobre el sello (`about`), es parte del sitio (`isPartOf`, un CreativeWork)
  // y es un FAQPage: `mainEntity` lleva las preguntas frecuentes visibles (lib/faq.ts).
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["AboutPage", "FAQPage"],
        "@id": `https://phonerecords.cl/${lang}/press-kit`,
        url: `https://phonerecords.cl/${lang}/press-kit`,
        name: "Press Kit — PHŌNÉ Records",
        inLanguage: isEs ? "es-CL" : "en-US",
        about: { "@id": ORG_ID },
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: faqMainEntity("pressKit", lang),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "PHŌNÉ Records", item: `https://phonerecords.cl/${lang}` },
          { "@type": "ListItem", position: 2, name: "Press kit", item: `https://phonerecords.cl/${lang}/press-kit` },
        ],
      },
    ],
  };

  return (
    <>
      <Navigation />
      <main id="contenido" tabIndex={-1} className="relative min-h-screen overflow-x-hidden noise-overlay print:noise-overlay-none">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
        />
        <PageHero
          image={{
            desktop: "/media/ecamhi/ecamhi-hero.jpg",
            mobile: "/media/ecamhi/ecamhi-hero-mobile.jpg",
            alt: { es: "ecamhi tocando trompeta frente a una proyección", en: "ecamhi playing trumpet in front of a projection" },
          }}
          title={c.headline}
          eyebrow={c.eyebrow}
          lang={lang === "es" ? "es" : "en"}
          titleClassName="text-5xl lg:text-7xl"
        />

        <article className="max-w-[1100px] mx-auto px-6 lg:px-12 pt-12 lg:pt-16 pb-24 print:pt-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-12 print:hidden">
            <Link
              href={`/${lang}`}
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              {c.backHome}
            </Link>
            {/* Los dos PDF desde cualquier idioma (11c) */}
            <PressKitDownloads slug={null} uiLang={uiLang} layout="row" />
          </div>

          {/* Header */}
          <header className="mb-16 lg:mb-20 max-w-3xl">
            <p className="text-lg lg:text-xl text-foreground/85 leading-relaxed">
              {c.intro}
            </p>
          </header>

          {/* Section: label */}
          <section className="mb-16 grid lg:grid-cols-12 gap-6 lg:gap-12">
            <h2 className="lg:col-span-4 text-2xl lg:text-3xl font-display tracking-tight text-foreground/70">
              {c.sections.label}
            </h2>
            <div className="lg:col-span-8 text-base leading-relaxed text-foreground/90">
              {c.labelBody}
            </div>
          </section>

          {/* Section: roster */}
          <section className="mb-16 press-roster-section">
            <div className="flex items-baseline justify-between mb-10">
              <h2 className="text-2xl lg:text-3xl font-display tracking-tight">
                {c.sections.roster}
              </h2>
              <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                {rosterRows.length} {c.artistInside}
              </span>
            </div>
            <div className="space-y-12 press-roster">
              {rosterRows.map((r) => {
                const introLine =
                  r.bio.split("\n").find((line) => line.trim().length > 0) ?? "";
                return (
                  <div
                    key={r.slug}
                    className="press-roster-row grid lg:grid-cols-12 gap-6 lg:gap-10 pb-12 border-b border-foreground/10 last:border-0"
                  >
                    <div className="lg:col-span-3">
                      <div className="relative aspect-square bg-foreground/5 overflow-hidden rounded">
                        {ARTIST_PORTRAIT.has(r.slug) ? (
                          <Image
                            src={`/artists/${r.slug}.jpg`}
                            alt={r.name}
                            fill
                            sizes="(min-width: 1024px) 25vw, 100vw"
                            className="object-cover"
                          />
                        ) : r.sampleCover ? (
                          <Image
                            src={r.sampleCover}
                            alt={`${r.name} — ${r.sampleTitle}`}
                            fill
                            sizes="(min-width: 1024px) 25vw, 100vw"
                            className="object-cover"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground/40 font-display text-3xl tracking-widest">
                            PHŌNÉ
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="lg:col-span-9 space-y-3">
                      <div className="flex items-baseline gap-4 flex-wrap">
                        <h3 className="text-2xl lg:text-3xl font-display tracking-tight">
                          {/* URL absolutas: esta página se imprime al PDF del sello desde localhost
                              (scripts/generate-press-pdfs.sh) y un href relativo quedaba como
                              http://localhost:3108/… en los enlaces del PDF. */}
                          <Link
                            href={`${SITE}/${lang}/artistas/${r.slug}`}
                            className="hover:text-foreground/70 transition-colors"
                          >
                            {r.name}
                          </Link>
                        </h3>
                        <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                          {r.origin}
                        </span>
                      </div>
                      <div className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                        {r.genres.join(" · ")} · {c.releaseCount(r.releaseCount)}
                      </div>
                      <p className="text-sm lg:text-base leading-relaxed text-foreground/90">
                        {introLine}
                      </p>
                      <div className="flex flex-wrap gap-3 pt-2 text-xs font-mono uppercase tracking-widest text-muted-foreground">
                        <span>{c.individualPress}</span>
                        <Link
                          href={`${SITE}/press/${lang}/${r.slug}`}
                          className="text-foreground/80 hover:text-foreground transition-colors underline underline-offset-4"
                        >
                          /press/{lang}/{r.slug}
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Section: contact */}
          <section className="mb-16 grid lg:grid-cols-12 gap-6 lg:gap-12 press-contact-section">
            <h2 className="lg:col-span-4 text-2xl lg:text-3xl font-display tracking-tight text-foreground/70">
              {c.sections.contact}
            </h2>
            <div className="lg:col-span-8 text-base leading-relaxed text-foreground/90">
              <dl className="divide-y divide-foreground/10 border-y border-foreground/10">
                {c.contactRows.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 py-3"
                  >
                    <dt className="sm:col-span-4 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                      {row.label}
                    </dt>
                    <dd className="sm:col-span-8 text-foreground/90">{row.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-6 text-sm italic text-foreground/70">{c.contactNote}</p>
            </div>
          </section>

          {/* Preguntas frecuentes (fuera del PDF, que se imprime desde esta página); los mismos
              textos van al FAQPage del JSON-LD */}
          <section aria-labelledby="faq-heading" className="mb-16 grid lg:grid-cols-12 gap-6 lg:gap-12 print:hidden">
            <h2 id="faq-heading" className="lg:col-span-4 text-2xl lg:text-3xl font-display tracking-tight text-foreground/70">
              {isEs ? "Preguntas frecuentes" : "Frequently asked questions"}
            </h2>
            <div className="lg:col-span-8">
              <FaqList items={FAQ.pressKit[uiLang]} lang={uiLang} />
            </div>
          </section>

          <div className="font-mono text-xs uppercase tracking-widest text-muted-foreground/60 pt-8 border-t border-foreground/10">
            phonerecords.cl · {totalReleases} releases · {new Date().getFullYear()}
          </div>
        </article>
      </main>
      <FooterSection />
    </>
  );
}
