import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Navigation } from "@/components/landing/navigation";
import { PageHero } from "@/components/phone/page-hero";
import { FooterSection } from "@/components/landing/footer-section";
import { PressKitDownloads } from "@/components/phone/press-kit-downloads";
import { TrackedLink } from "@/components/tracked-link";
import { PRESS_KIT_LANGS, pressKitDownloadName, pressKitHref } from "@/lib/press-kits";
import { artistGenres, artists } from "@/lib/artists";
import { getArtistEntries } from "@/lib/catalog";
import { getUpcomingEvents } from "@/lib/events";
import { cityName, countryName } from "@/app/[lang]/eventos/eventos-data";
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
      ? "Press kit de PHŌNÉ Records: el sello, el equipo, el roster, la circulación y la prensa, con el press kit en PDF en español e inglés."
      : "PHŌNÉ Records press kit: the label, the team, the roster, touring and press, with the press kit as a PDF in Spanish and English.",
  });
}

// Textos del sello: solo información ya pública y sin cifras que caduquen.
const PRESS_LINKS = [
  {
    outlet: "ADN Radio",
    title: "Klaus B da el salto solista con “Una cuota de caos”",
    href: "https://www.adnradio.cl/2026/11/26/klaus-b-da-el-salto-solista-con-una-cuota-de-caos-el-disco-chileno-de-nu-jazz-que-promete-conquistar-el-groove/",
  },
  {
    outlet: "Futuro",
    title: "Klaus B debuta en solitario con “Una cuota de caos”",
    href: "https://www.futuro.cl/2026/11/klaus-b-debuta-en-solitario-con-una-cuota-de-caos-12-canciones-para-celebrar-el-valor-de-estar-vivos/",
  },
  {
    outlet: "La Hora",
    title: "Klaus B presenta “Una cuota de caos”",
    href: "https://lahora.cl/entretencion/2026/11/23/klaus-b-presenta-una-cuota-de-caos-un-viaje-de-nu-jazz-que-celebra-el-valor-de-estar-vivos/",
  },
  {
    outlet: "City Magazine",
    title: "Un viaje de nu jazz que celebra el valor de estar vivos",
    href: "https://citymagazine.cl/klaus-b-presenta-una-cuota-de-caos-un-viaje-de-nu-jazz-que-celebra-el-valor-de-estar-vivos/",
  },
  {
    outlet: "Rockaxis",
    title: "Nuevos sonidos chilenos",
    href: "https://www.rockaxis.com/chile/noticia/52787/nuevos-sonidos-chilenos-amigo-pestana-dimmok!-jimmy-galard-y-mas/",
  },
] as const;

const CASE_RELEASE_SLUG = "klaus-b-una-cuota-de-caos";

const LABEL_EMAIL = "contacto@phonerecords.cl";
const INSTAGRAM_URL = "https://www.instagram.com/phone_records/";

// Fila de contacto: el valor puede llevar un enlace (correo, Instagram o el sitio).
type ContactRow = {
  label: string;
  value: string;
  /** Texto antes del enlace, p. ej. «Ludwig Sound — ». */
  prefix?: string;
  href?: string;
  external?: boolean;
};

// Enlaces en línea del press kit. En la impresión (globals.css) quedan en negro y sin subrayado.
const INLINE_LINK =
  "underline underline-offset-4 decoration-foreground/30 hover:decoration-foreground transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const copy = {
  es: {
    eyebrow: "Press kit",
    headline: "PHŌNÉ Records",
    intro:
      "Creamos las condiciones para que la música exista, circule y permanezca. Sello cultural independiente: editamos, producimos y hacemos circular música chilena hacia escenarios del mundo.",
    backHome: "Volver al inicio",
    sections: {
      label: "Sobre el sello",
      areas: "Qué hacemos",
      team: "Equipo",
      policy: "Política Nacional de la Música 2025–2030",
      case: "Caso: Una Cuota De Caos",
      circulation: "Circulación",
      roster: "Roster",
      releases: "Lanzamientos destacados",
      contact: "Contacto",
    },
    labelBody:
      "PHŌNÉ Records es un sello cultural independiente de Santiago de Chile, activo desde 2023. Trabaja en música, gestión cultural y conservación de bienes culturales: registra, archiva y pone en valor la obra de sus artistas, con el vinilo como soporte. Su roster —Newen Afrobeat, Klaus B, ecamhi, Con.fusión y Rosario Lircay— abarca afrobeat, nu jazz, neo soul, hip hop, R&B y composición experimental, y el sello mantiene vínculos con el sello francés OfficeHome Records y con la agencia de booking Ludwig Sound (Heidelberg).",
    areas: [
      { title: "Sello", body: "Edición en vinilo y digital, catálogo curado con dirección de arte y distribución con ONErpm." },
      { title: "Gestión de artistas", body: "Planificación estratégica, booking, finanzas y acompañamiento en las decisiones clave." },
      { title: "Producción", body: "Producción musical, dirección creativa, sesiones en vivo y lanzamientos interdisciplinarios." },
      { title: "Giras y circulación", body: "Conciertos, showcases y giras, con booking en Europa a cargo de Ludwig Sound (Heidelberg)." },
    ],
    team: [
      {
        name: "Enrique Camhi",
        role: "Manager · gestor cultural · booking",
        body: "Presenta los proyectos del sello en ferias y mercados de la industria y está a cargo de la gestión, el booking y la planificación estratégica de los recursos de las bandas. Fue tour manager de la gira europea 2025 de Newen Afrobeat.",
      },
      {
        name: "Catalina Aguilera",
        role: "Gestora cultural · directora creativa",
        body: "Define y baja la identidad visual de cada proyecto y acompaña a los artistas en lo cultural y en la gestión. Es actriz, cantante y diseñadora sonora.",
      },
      {
        name: "Claudio Solís",
        role: "Diseño digital · difusión",
        body: "Está a cargo del área digital y la difusión del sello: sitio web, piezas gráficas y digitales de cada lanzamiento y comunicación en plataformas.",
      },
    ],
    policyIntro:
      "La Política Nacional de la Música 2025–2030 entiende la música como bien público y pone el foco en la profesionalización, la circulación y la proyección internacional. El trabajo del sello responde a esos mismos objetivos.",
    policy: [
      { title: "Posicionar la música nacional en el contexto internacional", body: "Giras y ferias de industria: la gira Europe & UK Tour 2025 de Newen Afrobeat, MIC Chile y Pulsar." },
      { title: "Difusión de la música nacional en medios y plataformas", body: "Gestión de prensa y campañas digitales: Una Cuota De Caos, de Klaus B, llegó a medios nacionales como ADN Radio, Futuro y Rockaxis." },
      { title: "Herramientas para la comercialización e inserción en el mercado", body: "Management, booking y planificación estratégica de los recursos de cada proyecto." },
      { title: "Formalización y profesionalización del sector", body: "Un equipo estable desde 2023, con áreas definidas de gestión, dirección creativa y difusión." },
      { title: "Asociatividad y vínculo entre sociedad civil y Estado", body: "La política nombra a los sellos independientes. Alianzas con Ri.Co. Hi-Fi y Ludwig Sound (Heidelberg)." },
      { title: "Memorias, identidades y patrimonio musical", body: "Registro, archivo y vinilo: el catálogo como patrimonio de la música chilena." },
      { title: "Acceso de la ciudadanía a la oferta musical", body: "Conciertos y sesiones en vivo en Santiago." },
      { title: "Valor de las diversidades culturales", body: "Un roster diverso: afrobeat, nu jazz, hip hop, neo soul y R&B, con artistas mujeres en primera línea." },
    ],
    policySource: "Fuente: Ministerio de las Culturas, las Artes y el Patrimonio, Política Nacional de la Música 2025–2030.",
    caseBody:
      "Álbum de Klaus B publicado el 20 de noviembre de 2026. El sello estuvo a cargo de la producción del lanzamiento, la dirección creativa, la campaña digital con ONErpm y la gestión de prensa. La primera escucha del disco fue el 19 de noviembre de 2026 en Ri.Co. Hi-Fi (Ritmo Colectivo), listening bar con tienda de vinilos y aliado del sello.",
    casePress: "Prensa",
    newTab: " (se abre en pestaña nueva)",
    caseRelease: "Ver el disco",
    fairsTitle: "Ferias de industria",
    fairs: [
      { name: "MIC Chile 2025", who: "Catalina Aguilera" },
      { name: "Pulsar 2026", who: "Enrique Camhi" },
    ],
    timelineTitle: "Giras",
    upcomingTitle: "Próximas fechas",
    timeline: [
      {
        when: "13 jun – 5 ago 2025",
        title: "Europe & UK Tour 2025 · Newen Afrobeat",
        body: "22 fechas en 8 países: España, Reino Unido, Países Bajos, Suecia, Italia, Alemania, Hungría y Francia, con tres noches en Glastonbury (Shangri-La) y fechas en Londres, Barcelona, Madrid, Manchester, Budapest y Florencia. Producción y tour management de PHŌNÉ.",
      },
    ],
    contactRows: [
      { label: "Prensa · Booking · General", value: LABEL_EMAIL, href: `mailto:${LABEL_EMAIL}` },
      { label: "Booking EU", prefix: "Ludwig Sound — ", value: "info@ludwigsound.com", href: "mailto:info@ludwigsound.com" },
      { label: "Instagram", value: "@phone_records", href: INSTAGRAM_URL, external: true },
      { label: "Web", value: "phonerecords.cl", href: `${SITE}/es` },
      { label: "Sede", value: "Ñuñoa · Santiago de Chile" },
    ] satisfies ContactRow[],
    contactNote:
      "Booking europeo gestionado por Ludwig Sound Booking Agency (Heidelberg, Alemania). Para Latinoamérica y resto del mundo: PHŌNÉ Records.",
    individualPress: (name: string) => `Ver press kit de ${name}:`,
    webVersion: "Versión web",
    pdfLangName: { es: "en español", en: "en inglés" },
    seeRelease: "Ver lanzamiento",
    artistInside: "artistas en el ecosistema",
    // Espacios duros: en el PDF la línea de géneros no deja el número solo al final.
    releaseCount: (n: number) =>
      n === 1 ? `${n}\u00a0lanzamiento\u00a0publicado` : `${n}\u00a0lanzamientos\u00a0publicados`,
    totalReleases: (n: number) => (n === 1 ? `${n} lanzamiento` : `${n} lanzamientos`),
  },
  en: {
    eyebrow: "Press kit",
    headline: "PHŌNÉ Records",
    intro:
      "We create the conditions for music to exist, circulate and endure. An independent cultural label: we release, produce and take Chilean music to stages around the world.",
    backHome: "Back to home",
    sections: {
      label: "About the label",
      areas: "What we do",
      team: "Team",
      policy: "Chile's National Music Policy 2025–2030",
      case: "Case: Una Cuota De Caos",
      circulation: "Touring and circulation",
      roster: "Roster",
      releases: "Featured releases",
      contact: "Contact",
    },
    labelBody:
      "PHŌNÉ Records is an independent cultural label from Santiago de Chile, active since 2023. It works in music, cultural management and the conservation of cultural assets: it records, archives and promotes its artists' work, with vinyl as its medium. Its roster —Newen Afrobeat, Klaus B, ecamhi, Con.fusión and Rosario Lircay— spans afrobeat, nu jazz, neo soul, hip hop, R&B and experimental composition, and the label keeps ties with the French label OfficeHome Records and with the booking agency Ludwig Sound (Heidelberg).",
    areas: [
      { title: "Label", body: "Vinyl and digital releases, a curated catalogue with art direction, and distribution through ONErpm." },
      { title: "Artist management", body: "Strategic planning, booking, finances and support in key decisions." },
      { title: "Production", body: "Music production, creative direction, live sessions and interdisciplinary releases." },
      { title: "Touring and circulation", body: "Concerts, showcases and tours, with European booking by Ludwig Sound (Heidelberg)." },
    ],
    team: [
      {
        name: "Enrique Camhi",
        role: "Artist manager · cultural producer · booking",
        body: "Presents the label's projects at industry fairs and markets and handles management, booking and strategic planning of the bands' resources. Tour manager of Newen Afrobeat's 2025 European tour.",
      },
      {
        name: "Catalina Aguilera",
        role: "Cultural producer · creative director",
        body: "Defines and develops each project's visual identity and supports the artists in cultural and management matters. Also an actress, singer and sound designer.",
      },
      {
        name: "Claudio Solís",
        role: "Digital design · outreach",
        body: "Runs the label's digital area and outreach: website, graphic and digital assets for each release, and communication on platforms.",
      },
    ],
    policyIntro:
      "Chile's National Music Policy 2025–2030 treats music as a public good and focuses on professionalisation, circulation and international projection. The label works towards those same goals.",
    policy: [
      { title: "Positioning national music internationally", body: "Tours and industry fairs: Newen Afrobeat's Europe & UK Tour 2025, MIC Chile and Pulsar." },
      { title: "Spreading national music in media and on platforms", body: "Press and digital campaigns: Klaus B's Una Cuota De Caos reached national media such as ADN Radio, Futuro and Rockaxis." },
      { title: "Tools for commercialisation and market access", body: "Management, booking and strategic planning of each project's resources." },
      { title: "Formalisation and professionalisation of the sector", body: "A stable team since 2023, with defined areas for management, creative direction and outreach." },
      { title: "Partnerships and links between civil society and the State", body: "The policy names independent labels. Partnerships with Ri.Co. Hi-Fi and Ludwig Sound (Heidelberg)." },
      { title: "Musical memory, identity and heritage", body: "Recording, archiving and vinyl: the catalogue as heritage of Chilean music." },
      { title: "Public access to music", body: "Concerts and live sessions in Santiago." },
      { title: "The value of cultural diversity", body: "A diverse roster: afrobeat, nu jazz, hip hop, neo soul and R&B, with women artists at the forefront." },
    ],
    policySource: "Source: Chile's Ministry of Cultures, Arts and Heritage, Política Nacional de la Música 2025–2030.",
    caseBody:
      "Klaus B's album, released on 20 November 2026. The label handled the release production, creative direction, the digital campaign with ONErpm and press. The album's first listening session took place on 19 November 2026 at Ri.Co. Hi-Fi (Ritmo Colectivo), a listening bar and vinyl shop allied with the label.",
    casePress: "Press (in Spanish)",
    newTab: " (opens in new tab)",
    caseRelease: "View the album",
    fairsTitle: "Industry fairs",
    fairs: [
      { name: "MIC Chile 2025", who: "Catalina Aguilera" },
      { name: "Pulsar 2026", who: "Enrique Camhi" },
    ],
    timelineTitle: "Tours",
    upcomingTitle: "Upcoming dates",
    timeline: [
      {
        when: "13 Jun – 5 Aug 2025",
        title: "Europe & UK Tour 2025 · Newen Afrobeat",
        body: "22 dates in 8 countries: Spain, the United Kingdom, the Netherlands, Sweden, Italy, Germany, Hungary and France, with three nights at Glastonbury (Shangri-La) and dates in London, Barcelona, Madrid, Manchester, Budapest and Florence. Production and tour management by PHŌNÉ.",
      },
    ],
    contactRows: [
      { label: "Press · Booking · General", value: LABEL_EMAIL, href: `mailto:${LABEL_EMAIL}` },
      { label: "EU Booking", prefix: "Ludwig Sound — ", value: "info@ludwigsound.com", href: "mailto:info@ludwigsound.com" },
      { label: "Instagram", value: "@phone_records", href: INSTAGRAM_URL, external: true },
      { label: "Web", value: "phonerecords.cl", href: `${SITE}/en` },
      { label: "Based in", value: "Ñuñoa · Santiago de Chile" },
    ] satisfies ContactRow[],
    contactNote:
      "European booking handled by Ludwig Sound Booking Agency (Heidelberg, Germany). For Latin America and the rest of the world: PHŌNÉ Records.",
    individualPress: (name: string) => `${name} press kit:`,
    webVersion: "Web version",
    pdfLangName: { es: "in Spanish", en: "in English" },
    seeRelease: "View release",
    artistInside: "artists in the ecosystem",
    releaseCount: (n: number) =>
      n === 1 ? `${n}\u00a0release\u00a0published` : `${n}\u00a0releases\u00a0published`,
    totalReleases: (n: number) => (n === 1 ? `${n} release` : `${n} releases`),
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

  // Próximas fechas del roster: la misma fuente que /eventos (sin canceladas ni pasadas).
  const upcoming = getUpcomingEvents().map((e) => {
    const note = (isEs ? e.notes?.es : e.notes?.en) ?? "";
    return {
      key: e.slug,
      when: new Date(`${e.date}T12:00:00Z`).toLocaleDateString(isEs ? "es-CL" : "en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }),
      title: `${e.artistName} · ${e.venue}`,
      body: [note.match(/^VAM \d{4}/)?.[0], `${cityName(e, isEs)}, ${countryName(e, uiLang)}`].filter(Boolean).join(" · "),
    };
  });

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
          <section className="press-flow mb-16 grid lg:grid-cols-12 gap-6 lg:gap-12">
            <h2 className="lg:col-span-4 text-2xl lg:text-3xl font-display tracking-tight text-foreground/70">
              {c.sections.label}
            </h2>
            <div className="lg:col-span-8 text-base leading-relaxed text-foreground/90">
              {c.labelBody}
            </div>
          </section>

          {/* Qué hacemos: las cuatro áreas del sello */}
          <section className="press-flow mb-16 grid lg:grid-cols-12 gap-6 lg:gap-12">
            <h2 className="lg:col-span-4 text-2xl lg:text-3xl font-display tracking-tight text-foreground/70">
              {c.sections.areas}
            </h2>
            <ul className="lg:col-span-8 grid sm:grid-cols-2 gap-x-8 gap-y-6">
              {c.areas.map((a, i) => (
                <li key={a.title}>
                  <span className="font-mono text-xs text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-1 text-lg font-display tracking-tight">{a.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-foreground/80">{a.body}</p>
                </li>
              ))}
            </ul>
          </section>

          {/* Equipo */}
          <section className="press-flow mb-16 grid lg:grid-cols-12 gap-6 lg:gap-12">
            <h2 className="lg:col-span-4 text-2xl lg:text-3xl font-display tracking-tight text-foreground/70">
              {c.sections.team}
            </h2>
            <ul className="lg:col-span-8 divide-y divide-foreground/10 border-y border-foreground/10">
              {c.team.map((m) => (
                <li key={m.name} className="py-5 press-avoid">
                  <h3 className="text-xl font-display tracking-tight">{m.name}</h3>
                  <p className="mt-1 font-mono text-xs uppercase tracking-widest text-muted-foreground">{m.role}</p>
                  <p className="mt-2 text-sm lg:text-base leading-relaxed text-foreground/85">{m.body}</p>
                </li>
              ))}
            </ul>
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
                      {/* PDF ES · PDF EN · Versión web. URL absolutas (ver arriba); py-2 da ≥ 24 px
                          de área táctil y en la impresión se quita para no agrandar la fila. */}
                      <div className="flex flex-wrap items-center gap-x-2 pt-1 text-sm text-muted-foreground">
                        <span>{c.individualPress(r.name)}</span>
                        <ul className="flex flex-wrap items-center gap-x-2">
                          {PRESS_KIT_LANGS.map((l) => (
                            <li key={l} className="flex items-center gap-x-2">
                              <TrackedLink
                                event="pdf_download"
                                params={{ artist: r.slug, lang: l }}
                                href={`${SITE}${pressKitHref(r.slug, l)}`}
                                hrefLang={l}
                                type="application/pdf"
                                download={pressKitDownloadName(r.slug, l)}
                                className={`inline-block py-2 print:py-0 text-foreground/80 hover:text-foreground ${INLINE_LINK}`}
                              >
                                PDF {l.toUpperCase()}
                                <span className="sr-only"> — {r.name}, {c.pdfLangName[l]}</span>
                              </TrackedLink>
                              <span aria-hidden>·</span>
                            </li>
                          ))}
                          <li>
                            <Link
                              href={`${SITE}/press/${lang}/${r.slug}`}
                              className={`inline-block py-2 print:py-0 text-foreground/80 hover:text-foreground ${INLINE_LINK}`}
                            >
                              {c.webVersion}
                              <span className="sr-only"> — {r.name}</span>
                            </Link>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Caso: Una Cuota De Caos (Klaus B) */}
          <section className="press-flow mb-16 grid lg:grid-cols-12 gap-6 lg:gap-12">
            <h2 className="lg:col-span-4 text-2xl lg:text-3xl font-display tracking-tight text-foreground/70">
              {c.sections.case}
            </h2>
            <div className="lg:col-span-8 text-base leading-relaxed text-foreground/90">
              <p>{c.caseBody}</p>
              <p className="mt-3">
                <Link
                  href={`${SITE}/${lang}/releases/${CASE_RELEASE_SLUG}`}
                  className="text-sm underline underline-offset-4 text-foreground/80 hover:text-foreground transition-colors"
                >
                  {c.caseRelease}
                </Link>
              </p>
              <h3 className="mt-8 mb-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">{c.casePress}</h3>
              <ul className="divide-y divide-foreground/10 border-y border-foreground/10">
                {PRESS_LINKS.map((p) => (
                  <li key={p.href} className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-3 press-avoid">
                    <span className="sm:col-span-4 font-mono text-xs uppercase tracking-widest text-muted-foreground">{p.outlet}</span>
                    <a
                      href={p.href}
                      hrefLang="es"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sm:col-span-8 inline-flex items-start gap-2 text-foreground/90 underline-offset-4 hover:underline rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background group"
                    >
                      <span>{p.title}</span>
                      <span className="sr-only">{c.newTab}</span>
                      <ArrowUpRight className="mt-1 w-3 h-3 shrink-0 opacity-50 group-hover:opacity-100 transition-opacity" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Circulación: ferias de industria, giras y conciertos */}
          <section className="press-flow mb-16 grid lg:grid-cols-12 gap-6 lg:gap-12">
            <h2 className="lg:col-span-4 text-2xl lg:text-3xl font-display tracking-tight text-foreground/70">
              {c.sections.circulation}
            </h2>
            <div className="lg:col-span-8">
              <h3 className="mb-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">{c.fairsTitle}</h3>
              <dl className="press-avoid divide-y divide-foreground/10 border-y border-foreground/10 mb-10">
                {c.fairs.map((f) => (
                  <div key={f.name} className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-3">
                    <dt className="sm:col-span-4 text-foreground/90">{f.name}</dt>
                    <dd className="sm:col-span-8 text-foreground/70">{f.who}</dd>
                  </div>
                ))}
              </dl>
              <h3 className="mb-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">{c.timelineTitle}</h3>
              <ol className="divide-y divide-foreground/10 border-y border-foreground/10">
                {c.timeline.map((t) => (
                  <li key={`${t.when}-${t.title}`} className="py-4 press-avoid">
                    <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">{t.when}</span>
                    <h4 className="mt-1 text-lg font-display tracking-tight">{t.title}</h4>
                    <p className="mt-1 text-sm leading-relaxed text-foreground/80">{t.body}</p>
                  </li>
                ))}
              </ol>
              {upcoming.length > 0 && (
                <>
                  <h3 className="mt-10 mb-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">{c.upcomingTitle}</h3>
                  <dl className="press-avoid divide-y divide-foreground/10 border-y border-foreground/10">
                    {upcoming.map((u) => (
                      <div key={u.key} className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-3">
                        <dt className="sm:col-span-4 font-mono text-xs uppercase tracking-widest text-muted-foreground sm:pt-1">{u.when}</dt>
                        <dd className="sm:col-span-8">
                          <span className="text-foreground/90">{u.title}</span>
                          <span className="block text-sm text-foreground/70">{u.body}</span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </>
              )}
            </div>
          </section>

          {/* Política Nacional de la Música 2025–2030 */}
          <section className="mb-16 press-policy-section">
            <h2 className="text-2xl lg:text-3xl font-display tracking-tight mb-4">{c.sections.policy}</h2>
            <p className="press-avoid max-w-3xl text-base leading-relaxed text-foreground/85 mb-8">{c.policyIntro}</p>
            <ul className="grid md:grid-cols-2 gap-x-10 press-policy-grid">
              {c.policy.map((o) => (
                <li key={o.title} className="py-5 border-t border-foreground/15 press-avoid">
                  <h3 className="text-lg font-display tracking-tight">{o.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-foreground/80">{o.body}</p>
                </li>
              ))}
            </ul>
            <p className="mt-4 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">{c.policySource}</p>
          </section>

          {/* Section: contact */}
          <section className="press-flow mb-16 grid lg:grid-cols-12 gap-6 lg:gap-12 press-contact-section">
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
                    <dd className="sm:col-span-8 text-foreground/90">
                      {"prefix" in row && row.prefix}
                      {"href" in row && row.href ? (
                        "external" in row && row.external ? (
                          <a href={row.href} target="_blank" rel="noopener noreferrer" className={INLINE_LINK}>
                            {row.value}
                            <span className="sr-only">{c.newTab}</span>
                          </a>
                        ) : (
                          <a href={row.href} className={INLINE_LINK}>
                            {row.value}
                          </a>
                        )
                      ) : (
                        row.value
                      )}
                    </dd>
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

          <div className="press-footer-line font-mono text-xs uppercase tracking-widest text-muted-foreground/60 pt-8 border-t border-foreground/10">
            phonerecords.cl · {c.totalReleases(totalReleases)} · {new Date().getFullYear()}
          </div>
        </article>
      </main>
      <FooterSection />
    </>
  );
}
