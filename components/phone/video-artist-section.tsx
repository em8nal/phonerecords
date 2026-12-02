import Link from "next/link";
import { YouTubeEmbed, YouTubeSectionNotice } from "@/components/youtube-embed";
import { pickArtistParticipationVideos, pickArtistVideos, videoDisplayTitle, VIDEO_KIND_LABEL } from "@/lib/videos";
import { translations, type Language } from "@/lib/translations";

type Props = {
  artistSlug: string;
  lang: Language;
  /**
   * "own" (por defecto): sus videos propios. "appearances": sus participaciones en videos de otros
   * artistas (Video.participation o featuredArtistSlugs), sin enlace "Ver más" (02-12-2026).
   */
  mode?: "own" | "appearances";
};

const APPEARANCES_HEADING: Record<Language, string> = {
  es: "Participaciones en video",
  en: "Video appearances",
};

const LINK_FOCUS =
  "rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";


/**
 * Sección "Videos" de la ficha de artista, justo después de la discografía:
 * hasta 6 videos ya publicados (destacados primero), cada uno como facade de
 * YouTube (sin iframe hasta el clic) con título enlazado a su ficha y un pie
 * "tipo · año", más el enlace "Ver más videos" al catálogo filtrado por artista.
 * Un solo aviso de YouTube bajo el encabezado; cada facade lo referencia con
 * `sharedNoticeId` en vez de repetirlo bajo su miniatura (16d).
 * Server component. No se renderiza si el artista no tiene videos. Sin `priority`:
 * el LCP de la ficha es el hero o el retrato.
 */
export function ArtistVideosSection({ artistSlug, lang, mode = "own" }: Props) {
  const own = mode === "own";
  const picks = own ? pickArtistVideos(artistSlug) : pickArtistParticipationVideos(artistSlug);
  if (picks.length === 0) return null;
  // Aviso de YouTube común a todas las facades de la sección (16d): uno solo, no uno por video.
  const NOTICE_ID = own ? "artist-videos-notice" : "artist-appearances-notice";
  const headingId = own ? "videos-heading" : "video-appearances-heading";
  const t = translations[lang].videos;
  const kindLabel = VIDEO_KIND_LABEL[lang];

  return (
    <section aria-labelledby={headingId} className="mb-20">
      <div className="flex items-baseline justify-between">
        <h2 id={headingId} className="text-3xl lg:text-5xl font-display tracking-tight">
          {own ? "Videos" : APPEARANCES_HEADING[lang]}
        </h2>
        {own && (
        <Link
          href={`/${lang}/videos?artist=${artistSlug}`}
          className={`inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors ${LINK_FOCUS}`}
        >
          {t.more} →
        </Link>
        )}
      </div>
      {/* Aviso compacto: con su mt-2 y este mb-8, encabezado y grilla quedan a ~50 px, como antes. */}
      <div className="mb-8">
        <YouTubeSectionNotice id={NOTICE_ID} lang={lang} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {picks.map((v) => (
          <div key={v.slug}>
            <YouTubeEmbed
              youtubeId={v.youtubeId}
              title={videoDisplayTitle(v, lang)}
              lang={lang}
              sizes="(min-width: 1200px) 370px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              initialThumb={v.thumb ?? "maxresdefault"}
              sharedNoticeId={NOTICE_ID}
            />
            <h3 className="mt-3 font-display text-lg tracking-tight">
              <Link
                href={`/${lang}/videos/${v.slug}`}
                className={`hover:text-muted-foreground transition-colors ${LINK_FOCUS}`}
              >
                {videoDisplayTitle(v, lang)}
              </Link>
            </h3>
            <p className="mt-1 font-mono text-xs uppercase tracking-widest text-muted-foreground">
              {kindLabel[v.kind]} · {v.recordedYear ?? v.date.slice(0, 4)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
