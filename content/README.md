# content/: datos del sitio, un archivo por entrada

Los datos de artistas, lanzamientos, videos, fechas de gira y piezas del journal viven aquí, cada entrada en su propio JSON. El sitio no los lee del disco en tiempo de ejecución: los cinco índices de `content/generated/` los importan de forma estática y los módulos de `lib/` los exponen con la misma API de siempre (`artists`, `releases`, `videos`, `events`, `journalPieces`, `getRelease`, `releaseVideo`…). La lógica (ordenar, filtrar, fechas, etiquetas) sigue en `lib/`.

| Colección | Carpeta | Tipo en `lib/` | Lleva `order` |
|---|---|---|---|
| Artistas | `content/artists/<slug>.json` | `Artist` (`lib/artists.ts`) | sí |
| Lanzamientos | `content/releases/<slug>.json` | `Release` (`lib/releases.ts`) | sí |
| Videos | `content/videos/<slug>.json` | `Video` (`lib/videos.ts`) | no |
| Fechas de gira | `content/events/<slug>.json` | `Event` (`lib/events.ts`) | no |
| Journal | `content/journal/<slug>.json` | `JournalPiece` (`lib/journal.ts`) | no |

Comandos:

- `pnpm content:index` regenera `content/generated/*.ts` desde las carpetas. Hace falta al **crear, borrar o renombrar** un archivo; editar uno que ya existe no lo requiere. El build (`pnpm build`) lo corre y después valida todo con `test:content` antes de `next build`: **un JSON inválido o mal formateado hace fallar el deploy** (Vercel deja publicada la versión anterior).
- `pnpm test:content` valida cada JSON contra su esquema y comprueba que los índices estén al día.
- `node scripts/content-index.mjs --check` solo comprueba los índices, sin escribir.

## Reglas comunes

- **Nombre del archivo:** el slug en kebab-case (`^[a-z0-9]+(-[a-z0-9]+)*\.json$`). El campo `slug` va dentro del JSON y tiene que ser igual al nombre del archivo.
- **Formato:** `JSON.stringify(entrada, null, 2)` más un salto de línea final, en UTF-8 y sin escapar tildes. Claves: `slug` primero, después `order` (si va) y después el resto en el orden del archivo que se copia (las entradas migradas conservan el del literal original). El orden de las claves no cambia lo publicado ni lo revisa `test:content`; el formato sí (C6): un fragmento escrito en una sola línea falla, así que después de editar conviene reescribir el archivo con `node -e 'const f=process.argv[1],fs=require("fs");fs.writeFileSync(f,JSON.stringify(JSON.parse(fs.readFileSync(f,"utf8")),null,2)+"\n")' content/<colección>/<slug>.json`.
- **Opcionales:** un campo opcional sin valor **no se escribe**. Nunca `null`, `""` ni arreglos de relleno.
- **Textos largos** (`bio`, `description`): los párrafos se separan con una línea en blanco (`\n\n` dentro del string JSON).
- **Rutas e imágenes:** `cover` es una ruta local (`/releases/<slug>.jpg`, archivo en `public/`) o una URL `https://`. Los enlaces (`href`, `smartLink`, `ticketsUrl`, `sameAs`) son URLs `https://`.
- No se escriben datos personales, precios ni material interno: todo lo que está aquí se publica en el sitio.

## Fechas

| Campo | Formato | Regla |
|---|---|---|
| `releaseDate` (lanzamientos) | `AAAA`, `AAAA-MM` o `AAAA-MM-DD` | Fecha de Santiago. Un día completo sale a las 00:00 America/Santiago de ese día; una fecha parcial cuenta como publicada solo al terminar el período (`"2026-12"` desde el 1 de enero, `"2027"` desde el 1 de enero de 2028). Ver `releaseLiveMs` en `lib/release-date.ts`. |
| `date` (videos) | `AAAA-MM-DD` (`AAAA-MM` tolerado) | Fecha de publicación en YouTube. Con `AAAA-MM-DD`, el video aparece a las 00:00 de Santiago de ese día; con `AAAA-MM`, desde el día 1 del mes siguiente (`releaseLiveMs`). |
| `date` (fechas de gira) | `AAAA-MM-DD` | Día del concierto en su ciudad. Una fecha `scheduled` pasa al archivo de la gira desde el día siguiente (hora de Santiago); una `tentative` vencida deja de mostrarse y una `cancelled` no se muestra nunca (`getUpcomingEvents` / `getPastEvents`). |
| `publishAt` (journal) | `AAAA-MM-DDTHH:MM[:SS]-03:00` o `-04:00` | Hora de Santiago con su offset real: -03:00 de septiembre a abril, -04:00 de abril a septiembre. Un valor sin offset o imposible deja la pieza sin publicar. |

## `order` (artistas y lanzamientos)

Entero único dentro de su colección, con huecos de 10 (10, 20, 30…). Los módulos de `lib/` ordenan por `order` ascendente y lo quitan antes de exportar: nunca llega a las páginas.

- **artists:** es la secuencia del roster en el JSON-LD de miembros, la FAQ, /llms.txt y /artistas. Hoy: newen-afrobeat 10, ecamhi 20, con-fusion 30, klaus-b 40, rosario-lircay 50. La portada (`roster` en `components/landing/integrations-section.tsx`) y el footer (`footer.links.artists` en `lib/i18n/footer.ts`, EN y ES) son copias a mano: al cambiar `order` o al agregar o quitar un artista se editan en la misma secuencia (`pnpm test:roster` lo exige). El press kit tiene su propio orden (`PRESS_KIT_ORDER` en `app/[lang]/press-kit/page.tsx`).
- **releases:** el sitemap y el catálogo recorren los lanzamientos en este orden, y los empates de fecha se resuelven por posición (Gaviotas antes que Laruz, ambos del 2022-11-09). Va agrupado por artista.
- Para insertar entre dos entradas se usa un número libre entre ambas; para agregar al final, el máximo más 10.

Videos, fechas de gira y journal no llevan `order`: `lib/videos.ts` ordena por fecha descendente y título, `lib/events.ts` por fecha, y el journal por `publishAt`.

## artists

| Campo | Tipo | Obligatorio | Regla |
|---|---|---|---|
| `slug` | texto | sí | Igual al nombre del archivo; es la URL `/artistas/<slug>`. |
| `order` | entero | sí | Posición en el roster (ver arriba). |
| `name` | texto | sí | Nombre artístico tal como se muestra. |
| `alternateName` | lista de textos | no | Otros nombres con que se le busca (JSON-LD `alternateName`). |
| `aliases` | lista de textos | no | Otros nombres con que se le acredita en los lanzamientos (ecamhi = "Enrique Camhi"). No van al JSON-LD; `pnpm test:seo` exige que el `<title>` de cada ficha de lanzamiento nombre al artista del roster por `name`, `alternateName` o `aliases`. |
| `genres` | lista de textos | sí | En español; sirven para los dos idiomas si no hay `genresEn`. |
| `genresEn` | lista de textos | no | Solo si algún género se escribe distinto en inglés. |
| `origin` | texto | sí | "Ciudad, País" y, si corresponde, " · año de formación". |
| `role` | `{ es, en }` | sí | Formación o instrumento principal ("Datos clave" de la ficha). |
| `bio` | `{ es, en }` | sí | La primera oración dice quién es, de dónde y desde cuándo (`pnpm test:roster`). |
| `links` | lista de `{ label, href }` | sí | Perfiles en el orden Spotify · Apple Music · Deezer · YouTube · Bandcamp · SoundCloud · Instagram · TikTok · Discogs, con esas etiquetas. |
| `sameAs` | lista de URLs | no | MusicBrainz y Wikidata, solo coincidencias inequívocas. |
| `releases` | lista de objetos | no | Solo lanzamientos **sin** ficha propia: `{ year, title, format?, label?, notes?, href?, hrefKind?: "buy" o "listen", cover? }`. `year` es texto ("2026-06", "in production"). |
| `stats` | `{ spotifyFollowers?, monthlyListeners?, youtubeSubs? }` | no | Enteros. |

## releases

| Campo | Tipo | Obligatorio | Regla |
|---|---|---|---|
| `slug` | texto | sí | `<slug del artista>-<título en kebab>`; es la URL `/releases/<slug>`. |
| `order` | entero | sí | Ver arriba. |
| `title` | texto | sí | |
| `artistSlug` | texto | sí | Slug de un artista de `content/artists/`. |
| `artistName` | texto | sí | Como se acredita (puede incluir " feat. …"). |
| `releaseDate` | texto | sí | Ver "Fechas". |
| `year` | entero | sí | Año del lanzamiento. |
| `type` | `album`, `ep`, `single`, `live`, `mixtape` o `compilation` | sí | |
| `format` | texto | sí | Legible, p. ej. "Single · digital". |
| `label` | texto | no | "PHŌNÉ Records" cuando el sello lo edita. |
| `description` | `{ es, en }` | sí | Sin frases que caduquen al pasar la fecha (`pnpm test:releases`, guardia TEMPORAL). |
| `tracklist` | lista de `{ n, title, duration?, composer?, guests? }` | no | `n` entero; `duration` "m:ss". |
| `credits` | lista de `{ role, name }` | no | |
| `links` | lista de `{ label, href }` | no | `label` en español o nombre de plataforma; las etiquetas en español necesitan su traducción en `LINK_LABEL_EN` (`lib/releases.ts`). |
| `cover` | texto | no | `/releases/<slug>.jpg`. |
| `featuredArtistSlugs` | lista de textos | no | Artistas del roster coacreditados: la ficha sale también en "Participaciones" de sus páginas y en "Aparece en" de /artistas. |
| `coArtistSlugs` | lista de textos | no | Otros artistas del roster que firman como artistas principales junto a `artistSlug` (coprincipales): la ficha cuenta como obra propia también en sus páginas. No lleva `participation` (09-12-2026). |
| `participation` | `true` | no | El artista de `artistSlug` solo participa (feat., productor o invitado) en la obra de un artista principal fuera del roster: va en "Participaciones" de su ficha y no en la discografía propia. Si firma como artista principal junto a otros ("Mathias Kero & Con.fusión"), es obra propia y se omite (09-12-2026). |
| `smartLink` | URL | no | Pre-save o enlace a todas las plataformas: maneja el botón principal de la ficha. |

El video de la ficha no se escribe aquí: sale de `content/videos/` por `releaseSlug` (`releaseVideo`).

## videos

| Campo | Tipo | Obligatorio | Regla |
|---|---|---|---|
| `slug` | texto | sí | `<slug del artista>-<título en kebab>`; es la URL `/videos/<slug>`. |
| `youtubeId` | texto | sí | 11 caracteres. |
| `title` | texto | sí | Título oficial, tal como está en YouTube. |
| `displayTitle` | texto o `{ es, en }` | no | Título limpio para tarjetas y h1, sin el artista ni etiquetas ("Video Oficial"…). Objeto solo si cambia por idioma. |
| `artistSlug` | texto | sí | Slug de un artista de `content/artists/`. |
| `artistName` | texto | sí | |
| `kind` | `videoclip`, `sesion`, `en-vivo`, `lyric`, `visualizer`, `documental`, `entrevista` o `disco` (disco completo en un solo video) | sí | |
| `date` | texto | sí | Ver "Fechas". |
| `recordedYear` | entero | no | Solo si consta y difiere del año de publicación. |
| `durationSec` | entero | no | Duración en segundos. |
| `releaseSlug` | texto | no | Slug de `content/releases/` si el video corresponde a una ficha. |
| `description` | `{ es, en }` | sí | Texto propio, 80–160 palabras, párrafos separados por `\n\n`. |
| `credits` | lista de `{ role, name }` | no | Solo lo que consta en la descripción oficial o en la ficha. |
| `featured` | `true` | no | Va primero en la ficha del artista (máximo 6 por artista). Si no, se omite. |
| `featuredArtistSlugs` | lista de textos | no | Otros artistas del roster que participan (invitado, músico, productor): el video sale en "Participaciones en video" de sus fichas. Nunca incluye `artistSlug`. |
| `participation` | `true` | no | El artista de `artistSlug` participa en el video de otro artista principal (fuera del roster): va en "Participaciones en video" y no en "Videos". `artistName` sigue siendo el del roster; el autor va en `displayTitle` ("Final de Temporada (de Joaquín Álvarez)"). Un coprincipal no es participación. |
| `thumb` | `"hqdefault"` | no | Solo si YouTube no tiene `maxresdefault` para ese video (comprobado con `curl -I`). |

## events

| Campo | Tipo | Obligatorio | Regla |
|---|---|---|---|
| `slug` | texto | sí | `<prefijo del artista>-<AAAA-MM-DD>-<ciudad en inglés, kebab>`, p. ej. `newen-2026-08-20-innsbruck`. El prefijo de Newen Afrobeat es `newen`; para otro artista, su slug. No aparece en ninguna URL: es la clave estable de la fila. Debe contener su `date` (C12 de `test:content`). |
| `date` | texto | sí | Ver "Fechas". Día real. |
| `previousDate` | texto | no | Solo si la fecha se reprogramó: la fecha original, `AAAA-MM-DD`, día real anterior a `date`. /eventos muestra "Reprogramado · antes: …" junto a la fecha y el `MusicEvent` lleva `EventRescheduled` y `previousStartDate`. No cambia próximas ni pasadas: manda `date`. |
| `artistSlug` | texto | sí | |
| `artistName` | texto | sí | |
| `venue` | texto | sí | |
| `city` | texto | sí | En español, como se muestra. |
| `country` | texto | sí | En español, como se muestra. |
| `countryCode` | texto | sí | ISO-3166 alfa-2 en mayúsculas. |
| `status` | `scheduled`, `tentative` o `cancelled` | sí | Lo que se publica, no la planificación interna. |
| `ticketsUrl` | URL | no | |
| `notes` | `{ es?, en? }` | no | Solo lo que confirma la página del local, sin precios. |

**Reprogramar una fecha.** Antes de archivar una fecha pasada, revisar la página de entradas: puede haberse movido. Si se reprogramó: `git mv content/events/<slug viejo>.json content/events/<slug con la fecha nueva>.json`, cambiar `slug` y `date` a la fecha nueva, escribir `previousDate` con la anterior, dejar en `notes` solo lo que confirma la página nueva y correr `pnpm content:index` (cambió el nombre del archivo). Si se cancela, `status: "cancelled"`: la fecha deja de mostrarse.

## journal

| Campo | Tipo | Obligatorio | Regla |
|---|---|---|---|
| `slug` | texto | sí | El mismo en ES y EN; es la URL `/journal/<slug>`. |
| `title` | `{ es, en }` | sí | 60 caracteres como máximo. |
| `excerpt` | `{ es, en }` | sí | 140–160 caracteres ideal, 200 como máximo. |
| `body` | `{ es: bloques, en: bloques }` | sí | Cada bloque lleva `type`: `paragraph { text }`, `heading { text }`, `quote { text, cite? }`, `image { alt, caption?, src, width, height, credit }`, `video { youtubeId, title, thumb? }` o `release { slug }`. |
| `publishAt` | texto | sí | Ver "Fechas". |
| `author` | texto | sí | "PHŌNÉ Records" firma como el sello. |
| `artists` | lista de textos | sí | Al menos un slug de `content/artists/`. |
| `releases` | lista de textos | sí | Slugs de `content/releases/` (puede ir vacía). |
| `cover` | objeto | sí | `{ src, width, height, credit, alt: { es, en }, position?, mobile?: { src, width, height } }`; imágenes en `public/journal/<slug>/`. |
| `format` | `cronica`, `track-by-track`, `entrevista`, `archivo` o `detras-del-disco` | sí | |

`pnpm test:journal` valida además las imágenes, los offsets de `publishAt` y las relaciones.

## Agregar una entrada a mano

1. Copiar un JSON parecido de la misma carpeta y guardarlo como `content/<colección>/<slug>.json`, con el mismo slug en el campo `slug`.
2. Completar los campos según la tabla de la colección. Si es un artista o un lanzamiento, darle un `order` libre. Un artista nuevo además: las dos copias del roster (portada y footer) y `PRESS_KIT_ORDER`; `lib/artist-media.ts` si tiene retrato o hero; y su PDF (`scripts/generate-press-pdfs.sh`) con el tamaño en `lib/press-kits.ts` (`test:roster` R6).
3. `pnpm content:index` (solo al crear, borrar o renombrar archivos).
4. `pnpm test:content` y después las suites que leen content/: `pnpm test:releases && pnpm test:videos && pnpm test:roster && pnpm test:share && pnpm test:banners && pnpm test:seo && pnpm test:journal && pnpm test:servicios` (`test:releases` aplica la guardia `TEMPORAL` también a las descripciones de video y a las bios; `test:banners` cruza el smart link; `test:share`, el orden de enlaces: Bandcamp · Discogs · Apple Music · Spotify · YouTube).
5. Commit del JSON junto con el `content/generated/<colección>.ts` que cambió.

Editar un campo de un archivo existente (por ejemplo, agregar el enlace de Spotify el día del estreno) es el paso 4, con el formato canónico. Si el cambio toca la discografía o una bio, regenerar además los PDF del press kit y actualizar `PRESS_KIT_BYTES` (`test:roster` R6).

El carrusel de la portada no vive aquí: sigue en `lib/banner.ts`.

## Notas de verificación

Procedencia de algunos datos, que antes iba como comentario junto al literal en `lib/`.

| Archivo | Nota |
|---|---|
| `artists/newen-afrobeat.json` | Enlace de Discogs: de las relaciones de MusicBrainz y de Wikidata (P1953), verificado el 29-10-2026. |
| `artists/newen-afrobeat.json` | `sameAs`: MusicBrainz (Group, CL, afrobeat; mismo canal de YouTube y Bandcamp) y Wikidata (P434 = ese MBID). |
| `releases/rosario-lircay-en-vela.json` | Spotify: del smartlink; verificado con el oEmbed de Spotify (título "En Vela") el 24-10 y el 26-10-2026. |
| `releases/newen-afrobeat-la-fuerza.json` | Apple Music verificado con iTunes Lookup el 29-10-2026 ("La Fuerza - Single", Newen Afrobeat, 2026-10-30, 1 tema). Spotify: álbum 7pDBGQqk3zOhnKhjz95SUZ, verificado con el oEmbed (título "La Fuerza") el 27 y el 28-11-2026; reemplazó a "Spotify (artista)". Bandcamp verificado el 28-11-2026. |
| `releases/klaus-b-un-rezo.json` | Apple Music verificado con iTunes Lookup el 29-10-2026 ("Un Rezo - Single", Klaus B, 2026-11-05, 1 tema). Spotify del single: album/7eNPTAr9k85YI4SD5Cka0Q (oEmbed "Un Rezo", 02-12-2026; reemplaza el puente al tema del álbum, track/2bBKYQUdBbwPscBSnqS1Ou). |
| `releases/klaus-b-una-cuota-de-caos.json` | Apple Music 6831806325 (iTunes Lookup: 12 temas, 2026-11-20, ℗ Phoné Records/ONErpm), Spotify álbum 6vRSFFPSx4FQzSfcqX669K (oEmbed) y Bandcamp (JSON-LD: tracklist, créditos y descripción), verificados el 27 y el 28-11-2026. `smartLink` onerpm.link/753190526191 (200, `<title>Una Cuota de Caos</title>`, 02-12-2026); el CTA del slide del álbum en la portada es el mismo (test:banners, regla 4). El 02-12-2026 se quitó a Enrique Camhi de créditos y descripción: Claudio confirmó que el disco no lo menciona. |
| `releases/klaus-b-destellos-de-ti.json` | Spotify: del smartlink; verificado con el oEmbed de Spotify (título "Destellos de Ti") el 24-10 y el 26-10-2026. |
| `releases/con-fusion-cuantas-veces.json` | Enlaces en el orden estándar (Bandcamp · Discogs · Apple Music · Spotify · YouTube). Spotify sin verificar todavía (no hay smartlink y la API pública de song.link ya no responde). |
| `videos/newen-afrobeat-no-les-creere.json` | `thumb`: sin maxresdefault (curl -I, 21-10-2026). |
| `videos/klaus-b-quisiera-entender.json` | `thumb`: sin maxresdefault (curl -I, 21-10-2026). |
| `videos/con-fusion-tiny-plants.json` | `thumb`: sin maxresdefault (curl -I, 21-10-2026). |
| `videos/ecamhi-planet-earth.json` | `thumb`: sin maxresdefault (curl -I, 21-10-2026). |
| `events/newen-2027-08-11-london.json` | Entradas: https://thejazzcafe.com/event/newen-afrobeat/ (200; wp-json event 470: event_date 20270811, "Newen Afrobeat"), verificado el 28-12-2026. Reemplaza a /event/newen-afrobeat-3/, que daba 404. |
| `releases/klaus-b-la-receta-del-caldo.json` | Spotify: álbum 2YXMNDBGLHzPHVIPt4lRUD, verificado el 28-12-2026 con el oEmbed (título "La Receta del Caldo"); la página acredita a Klaus B (53A3Tz7xYVj0n3LlEwSmyw) y a ecamhi (6dUvYBGnjpf2emwATOIP4c). |
| `releases/ecamhi-nova-single.json` | Bandcamp: ecamhi.bandcamp.com/track/nova ("NOVA, by ecamhi", released May 6, 2025), verificado el 28-12-2026. La fecha de la ficha (25-04-2025) queda pendiente de decisión (D13). |
| `events/newen-2027-01-14-valparaiso.json` | VAM 2027. Portaldisc (newenafrobeatvam2027, 200): jueves 14-01-2027, Club Segundo Piso (Av. Brasil 1395, Valparaíso), puertas 20:30, inicio de los showcases 21:30, solo +18, con Alma Pájara y María Morgade; vam.la lista a Newen. Verificado el 28-12-2026. Sin precios. |
| `events/klaus-b-2027-01-15-valparaiso.json` | VAM 2027. Portaldisc (vam2027duoc15enero, 200): viernes 15-01-2027, Edificio Cousiño (Duoc UC, Errázuriz 1020, Valparaíso), puertas 18:00, inicio 19:00, entrada liberada sujeta a aforo, con Olivia García; vam.la lista a Klaus B. Verificado el 28-12-2026. |
| `events/newen-2027-04-25-santiago.json` | GAM (gam.cl, 200): JSON-LD startDate 2027-04-25T19:00:00, Sala A1; venta de entradas aún no abierta el 28-12-2026. Sin precios. |
| `journal/klaus-b-una-cuota-de-caos-detras-del-disco.json` | 28-12-2026. Datos del disco: ficha del repo, iTunes Lookup 6831806325 (12 temas, suma de duraciones 2784,6 s), oEmbed de Spotify, Deezer y JSON-LD de Bandcamp (temas del disco). Sesión del 22-06-2026 "un día antes de entrar a grabar su disco": descripción oficial de YoT_tWbf7q8 (yt-dlp); no hay fuente pública de la fecha en que terminó la grabación, por eso no se da. "Elévame": "Vivo en Estudio Vinilo" (mismo estudio; no consta que sea la misma sala). Singles: Bandcamp de Destellos de ti (datePublished 21-10-2026), Deezer (22-10), yt-dlp de zEfVXTYtuo8 (23-10) y Uxm5TbDcvME (09-11). Primera escucha del 19-11 en Ri.Co. Hi-Fi: ya publicada en /press-kit. Prensa (200 y citas literales comprobadas el 28-12-2026): Sunderbeats 20-11, La Hora 23-11, Futuro y City Magazine 24-11, Rockaxis 25-11, ADN Radio y Rock Legacy 26-11, Aldea Local 07-12 y Stereofox 24-11 (nota breve sobre "Sereno", no sobre el álbum; el sitio no dice desde qué ciudad escribe, por eso no se da). "Cada toma es única…": las notas se la atribuyen a Klaus B ("destaca el músico", ADN; "comenta Klaus B", La Hora y City). Fuera: nombre legal, anuncios sin fecha y cifras del comunicado; créditos de Bandcamp que no calzan con la ficha. Imágenes: portada (saxo alto, t≈0:40) y `sala-estudio-vinilo.jpg` (t≈0:01,5), cuadros 4K (itag 401) de la sesión YoT_tWbf7q8, en B/N; `videoclip-destellos-de-ti.jpg`, cuadro en t=2:00 del master del videoclip en el disco del sello, por eso el crédito no dice "(YouTube)". Los cuadros de la sesión se acreditan a sus dos cámaras según los créditos oficiales (Matías Burgos, dirección y cámara; Gonzalo Azócar, cámara 2), porque no se sabe cuál tomó cada cuadro. Ninguna foto del registro de junio ni del press kit (X11). |
| `journal/klaus-b-en-femenina-fm.json`, `journal/klaus-b-en-radio-la-clave.json` (portadas) | 28-12-2026, tras la auditoría de fotos: Femenina FM pasa del logo de Disco Club al arte del álbum (Seven Estudio; original de 3000×3000 del press kit; para el 16:9, la franja superior de medias esferas, sin la línea de texto, para que no choque con el título del hero ni quede cortada en la imagen OG; para el 4:5, el arte completo con relleno; a color por ser arte de lanzamiento). Radio La Clave pasa del cuadro con el rótulo de la radio y un 4:5 ampliado 1,39× a un cuadro 4K de la sesión YoT_tWbf7q8 (t≈0:52,5, B/N, crédito a las dos cámaras de la sesión). Los archivos anteriores se borraron (sin referencias). Newen (Circuito Nacional): la miniatura con títulos y logos del podcast pasa a un cuadro 1080p del propio episodio s_D_Qa4Pihs (t=300 s, B/N, +12 brillo; el video no ofrece más de 1080p), con el mismo crédito; sin recorte 4:5 porque los dos invitados no caben. La pieza "Detrás del disco" usa de portada el cuadro 4K t≈0:40 de YoT_tWbf7q8 (saxo alto; quién toca se dice según los créditos de la sesión, no por la cara) y la sala al comienzo de la sesión pasa al cuerpo. yt-dlp de Homebrew (2026.03.17) recibía 403; funcionó el zipapp 2026.12.12. |

## CMS

El esquema calza con colecciones de Keystatic (`path: "content/<colección>/*"`, `format: { data: "json" }`, `slugField: "slug"`), pero Keystatic **no está instalado**: depende de la GitHub App (X13), y un `/keystatic` en modo local no puede quedar expuesto en producción. La configuración equivalente y lo que falta probar están en el reporte del carril S del p19.
| `releases/con-fusion-7791.json`, `con-fusion-tren-058.json`, `con-fusion-movimiento.json`, `con-fusion-lumbre.json` | Spotify (álbumes 0YoWsC2Uh0tmrdKdIuJxpG, 5mvp6ilQ0brHObCqFu8J0w, 24i7hi4okToT01LqHwz0Ka y 5wnLdRqxgBwkKu8mxCUOup), verificados el 28-12-2026 con el oEmbed; cada página acredita al perfil de Con.fusión del roster. Lumbre: edición single (℗ 2019 Terrible). |
| `artists/*.json` (stats) | Cifras al 28-12-2026: oyentes mensuales del og:description de la página de artista en Spotify (redondeado por Spotify) y suscriptores de YouTube de `/channel/<id>/about` (subscriberCountText). Seguidores de Spotify sin cambio (no se leen sin la API). |
| `events/` (gira 2026) | Las 6 fechas tentativas de Newen de agosto y septiembre de 2026 (Innsbruck, Frick, Frankfurt, Ginebra, Viena, Nápoles) se borraron el 28-12-2026 por decisión del sello; Manchester (cancelada) se mantiene. |
| `releases/ecamhi-nova.json` (borrada), `artists/con-fusion.json` (discografía) | 28-12-2026, regla de no publicar adelantos: sale la ficha del EP "Nova" (2027, en producción, sin anuncio público) con redirección 308 a /artistas/ecamhi, y la entrada "Tulpa" (álbum en producción) de la discografía de Con.fusión; también las menciones en `videos/ecamhi-planet-earth.json` y `releases/ecamhi-nova-single.json`. "La Piel" de Rosario Lircay se mantiene: ya está anunciado con tres singles publicados como adelantos y el detrás de cámara público. |
| `videos/*-entrevista-*.json` (3) y `journal/*.json` (3) | 28-12-2026: entrevistas de terceros en YouTube (Circuito Nacional s_D_Qa4Pihs, Femenina FM HMHYg-Eulxg, Radio La Clave BDVuJ9px6SI). Metadatos con yt-dlp y texto contrastado con los subtítulos automáticos; se omitió todo lo no anunciado (disco nuevo de Newen, conciertos de enero en Santiago), nombres legales, finanzas, salud y política. Portadas: fotogramas o miniaturas oficiales de cada canal, con crédito al canal (la de La Clave recortada sin el WhatsApp de la radio). |
