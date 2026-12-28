import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Navigation } from "@/components/landing/navigation";
import { FooterSection } from "@/components/landing/footer-section";
import { ConsentResetButton } from "@/components/consent/consent-reset-button";
import { pageMetadata } from "@/lib/seo";
import { LABEL_EMAIL } from "@/lib/schema";

type LangParams = { lang: string };

// Versión 2: lo que la Ley 21.719 exige informar (redactada en el lote 4; la Ley 21.855, DO 23-11-2026,
// movió su entrada en vigor al 15-10-2027, corregido el 02-12-2026;
// carril Q; publicable desde el p20, carril W). Confirmado el 28-11-2026: GA4 conserva los datos
// 14 meses y es la única analítica que pide consentimiento. LAST_UPDATED es el día en que se
// publica esta versión (AAAA-MM-DD, medianoche UTC); `test-privacidad.mjs` exige que no esté en el
// futuro. Lo que queda para la revisión legal está en carrilQ-report.md y carrilW-report.md.
const LAST_UPDATED = "2026-12-09";
const POLICY_VERSION = "2";

export async function generateMetadata(
  { params }: { params: Promise<LangParams> }
): Promise<Metadata> {
  const { lang } = await params;
  const isEs = lang === "es";
  return pageMetadata({
    lang,
    path: "/privacidad",
    title: isEs ? "Política de privacidad" : "Privacy policy",
    description: isEs
      ? "Qué datos tratamos, para qué y tus derechos según la Ley 19.628, con las modificaciones de la Ley 21.719, que rigen desde el 15 de octubre de 2027."
      : "What data PHŌNÉ Records processes, why, and your rights under Chile's Law 19.628 as amended by Law 21.719 (in force from 15 October 2027) and the GDPR.",
  });
}

const copy = {
  es: {
    eyebrow: "Política de privacidad",
    headline: "Datos personales,\nde forma transparente.",
    intro: `Esta política explica qué datos personales tratamos cuando visitas phonerecords.cl o nos escribes, para qué y con qué base, cuánto tiempo los guardamos y cómo ejercer tus derechos. Sigue la Ley 19.628 de Chile, con las modificaciones de la Ley 21.719 (rigen desde el 15 de octubre de 2027, según la Ley 21.855), y el Reglamento General de Protección de Datos (RGPD) de la Unión Europea cuando aplique.`,
    backHome: "Volver al inicio",
    version: "Versión",
    lastUpdated: "Última actualización",
    sections: [
      {
        title: "1 · Responsable",
        body: `PHŌNÉ Records · Ñuñoa, Región Metropolitana, Chile.

Para cualquier asunto de privacidad o para ejercer tus derechos, escríbenos a ${LABEL_EMAIL} o usa el formulario de phonerecords.cl/es/contacto.`,
      },
      {
        title: "2 · Qué datos tratamos y de quién",
        body: `Tratamos datos de tres grupos de personas: quienes visitan el sitio, quienes nos escriben por el formulario de contacto y quienes se suscriben al newsletter.

— Visitantes: tu preferencia de idioma, tu decisión sobre cookies y datos técnicos de navegación (página visitada, origen del tráfico, tipo de dispositivo y navegador); solo si aceptas la analítica, también identificadores de analítica.
— Contacto: nombre, correo, asunto, mensaje y el idioma del sitio desde el que escribes (ES o EN). Con una propuesta de artista, también los enlaces y la ciudad que indiques; con una consulta por servicios de dirección creativa, diseño y prensa, los servicios que te interesan, el tipo de proyecto, la fecha estimada de lanzamiento y los enlaces que compartas.
— Newsletter: tu correo, tu idioma (ES o EN), el origen de la suscripción (portada, contacto, pie de página o formulario de contacto), la fecha y el texto exacto del consentimiento que aceptaste y un hash (huella irreversible) de tu dirección IP combinado con una sal que cambia cada día. No guardamos tu IP.

Origen de los datos: los entregas tú o los genera tu navegador al visitar el sitio. No obtenemos datos de fuentes de acceso público ni de terceros.`,
      },
      {
        title: "3 · Para qué los usamos y con qué base",
        body: `— Responder consultas de booking, propuestas de artista y consultas por servicios: lo hacemos porque nos pediste una respuesta antes de un posible acuerdo (medidas precontractuales a tu solicitud).
— Responder mensajes generales, de prensa o sobre el sello: nuestro interés legítimo en contestar lo que nos escribes.
— Enviarte el newsletter con novedades de PHŌNÉ Records (lanzamientos, conciertos y journal) y guardar el respaldo de tu suscripción: tu consentimiento.
— Conservar tu correo marcado como "dado de baja" después de que retires tu consentimiento al newsletter: nuestro interés legítimo en respetar tu baja y no volver a escribirte.
— Analítica completa con cookies (Google Analytics 4): tu consentimiento.
— Analítica sin cookies (Vercel Web Analytics y Speed Insights), Google en modo de consentimiento denegado y las cookies técnicas "phone_lang" y "phone_consent": nuestro interés legítimo en medir el uso agregado y la velocidad del sitio, y en recordar tu idioma y tu decisión sobre cookies.

No vendemos ni alquilamos tus datos, no los usamos para publicidad ni los compartimos con terceros para marketing.`,
      },
      {
        title: "4 · Cookies y tu decisión",
        body: `Cuando visitas el sitio sin enviarnos formularios, no activamos cookies de analítica ni otros identificadores de analítica sin tu consentimiento.

Siempre, sin necesidad de consentimiento:
— Una cookie técnica llamada "phone_lang" para recordar tu preferencia de idioma (ES o EN). Esta cookie vive un año y se elimina cuando borras las cookies de tu navegador.
— Una cookie técnica llamada "phone_consent" que guarda tu decisión sobre la analítica y los reproductores de Spotify ("granted" si aceptas, "denied" si rechazas) para no volver a preguntarte. Misma duración.
— Vercel Web Analytics, que cuenta visitas sin almacenar la dirección IP, sin huella digital, sin cookies de seguimiento. No usa cookies.
— Vercel Speed Insights, que mide rendimiento de carga (LCP, INP, CLS) sin cookies.

Sin tu consentimiento (si rechazas o aún no decides), Google Tag Manager y Google Analytics 4 se cargan igualmente, pero en modo de consentimiento (Consent Mode de Google) con el almacenamiento de analítica denegado: no guardan cookies ni identificadores de analítica y solo reciben datos técnicos, sin cookies ni identificadores persistentes; Google puede recibir datos técnicos como la página visitada.

Solo con tu consentimiento (si aceptas en el banner de cookies), Google Analytics 4, cargado mediante Google Tag Manager, activa cookies e identificadores de analítica (por ejemplo "_ga" y "_ga_*") para medir cómo se usa el sitio (páginas vistas, origen del tráfico, tipo de dispositivo). Con tu consentimiento, además, los reproductores de Spotify se cargan solos al mostrarse en la página, sin esperar a que pulses "Escuchar en Spotify", y Spotify puede establecer sus propias cookies.

Cómo cambiar tu decisión: puedes borrar las cookies de este sitio en tu navegador o usar el botón al final de esta sección, que elimina "phone_consent" y vuelve a mostrar el banner. Retirar el consentimiento no afecta lo que tratamos antes con tu consentimiento.`,
        consentButton: "Cambiar mi decisión de cookies",
      },
      {
        title: "5 · Con quién los compartimos",
        body: `Estos proveedores reciben datos del sitio, cada uno bajo sus propios términos:
— Vercel (vercel.com): aloja el sitio y sus funciones y presta Web Analytics y Speed Insights. Política: vercel.com/legal/privacy-policy.
— Neon (a través de Vercel): la base de datos Postgres donde se guardan las suscripciones al newsletter.
— Zoho: el correo por el que recibimos los mensajes del formulario de contacto y el respaldo de las suscripciones.
— Google: Google Tag Manager y Google Analytics 4 (con cookies solo si aceptas), y YouTube cuando cargas un video. Política: policies.google.com/privacy.
— Spotify: los reproductores de las fichas de artista y de lanzamiento cargan contenido directamente desde Spotify al mostrarse el reproductor si aceptaste las cookies, o cuando interactúas con ellos si no las aceptaste, y Spotify puede establecer sus propias cookies. Política: spotify.com/legal/privacy-policy.

Los videos de YouTube se insertan con el dominio de privacidad mejorada (youtube-nocookie.com) y el reproductor se carga solo cuando pulsas reproducir. Desde ese momento YouTube/Google recibe datos técnicos y, si reproduces el video, puede guardar cookies o almacenamiento local.

Envío del newsletter: hoy no usamos ningún proveedor externo de envío; cuando elijamos uno, actualizaremos esta sección antes de usarlo.

No utilizamos Meta Pixel ni publicidad de terceros.`,
      },
      {
        title: "6 · Transferencias internacionales",
        body: `Estos proveedores pueden tratar los datos fuera de Chile, principalmente en Estados Unidos; las funciones del sitio corren en São Paulo (Brasil).

La Agencia de Protección de Datos Personales aún no publica su listado de países con un nivel adecuado de protección, así que hoy no podemos indicarte si Estados Unidos o Brasil lo tienen según la ley chilena. Mientras tanto, nos amparamos en los términos de tratamiento de datos de cada proveedor, y revisaremos esta sección cuando la Agencia publique ese listado y sus cláusulas modelo.`,
      },
      {
        title: "7 · Cuánto tiempo los guardamos",
        // Art. 14 ter i (plazos concretos), según la documentación de Google y Vercel (carrilQ-report.md).
        // GA4: la propiedad conserva 14 meses (confirmado el 28-11-2026). Cookies de Google: la
        // duración predeterminada, 2 años; no consta que se haya cambiado en la etiqueta. Si cambia
        // alguno de los dos, se corrige aquí y en EN.
        body: `— Cookies técnicas ("phone_lang", "phone_consent"): 1 año desde que se establecen, salvo que borres las cookies de tu navegador.
— Cookies de analítica de Google ("_ga" y "_ga_*", solo con consentimiento): hasta 2 años desde tu última visita, la duración predeterminada de Google; algunos navegadores la acortan, y puedes eliminarlas en cualquier momento borrando las cookies del sitio.
— Datos de Google Analytics 4 asociados a esas cookies: hasta 14 meses; después, Google los elimina. Los informes con totales agregados no tienen ese límite.
— Vercel Web Analytics: el identificador de cada visita (un hash de la petición, sin cookies ni IP) se descarta a las 24 horas; lo que queda son estadísticas agregadas que no te identifican. Vercel Speed Insights no asocia sus mediciones a ningún visitante ni dirección IP.
— Mensajes del formulario de contacto: mientras tenga sentido para mantener la conversación; máximo 5 años.
— Newsletter: mientras estés suscrito. Si te das de baja, conservamos tu correo marcado como "dado de baja" para no volver a escribirte, hasta que pidas su eliminación.`,
      },
      {
        title: "8 · Tus derechos y cómo ejercerlos",
        body: `Tienes derecho de acceso, rectificación, supresión, oposición, portabilidad y bloqueo de tus datos personales:
— Acceso: saber si tratamos datos tuyos y obtener una copia.
— Rectificación: corregir datos inexactos, desactualizados o incompletos.
— Supresión: pedir que eliminemos tus datos.
— Oposición: oponerte a un tratamiento, por ejemplo al que hacemos por interés legítimo.
— Portabilidad: recibir tus datos en un formato estructurado y de uso común.
— Bloqueo: pedir que suspendamos temporalmente el tratamiento mientras resolvemos una solicitud de rectificación, supresión u oposición.
— Retirar el consentimiento: en cualquier momento y sin dar razones. Para la analítica, con el botón de la sección 4; para el newsletter, respondiendo a cualquier correo del newsletter o escribiéndonos (la baja con un enlace en cada correo llegará más adelante).

Cómo pedirlo: escríbenos a ${LABEL_EMAIL} o por el formulario de phonerecords.cl/es/contacto, indicando tu nombre, dónde quieres que te respondamos, a qué datos te refieres y qué derecho ejerces.

Plazos: acusamos recibo de tu solicitud y te respondemos dentro de 30 días corridos desde que la recibimos. Si hace falta, ese plazo puede prorrogarse una sola vez por otros 30 días corridos. Una solicitud de bloqueo la respondemos dentro de 2 días hábiles.

Gratuidad: la rectificación, la supresión y la oposición son siempre gratuitas; el acceso es gratuito al menos una vez por trimestre.`,
      },
      {
        title: "9 · Agencia de Protección de Datos Personales",
        body: `Desde el 15 de octubre de 2027, cuando rigen las modificaciones de la Ley 21.719, si rechazamos tu solicitud o no te respondemos dentro del plazo, puedes reclamar ante la Agencia de Protección de Datos Personales dentro de 30 días hábiles desde que recibas nuestra respuesta negativa o desde que venza el plazo para responder.`,
      },
      {
        title: "10 · Seguridad",
        body: `El sitio se sirve solo por HTTPS, con TLS 1.3 en los navegadores actuales y HSTS. No almacenamos información sensible (tarjetas de crédito, credenciales) en este sitio.

No guardamos tu dirección IP: del newsletter solo conservamos el hash con sal diaria descrito en la sección 2. Vercel, que aloja el sitio, registra la dirección IP de cada petición en sus registros técnicos, que conserva por poco tiempo según su política. Los registros de errores del servidor no llevan tus mensajes ni tu correo completo, y tu navegador nunca recibe detalles internos de un error.`,
      },
      {
        title: "11 · Decisiones automatizadas y menores de edad",
        body: `No tomamos decisiones automatizadas ni elaboramos perfiles que produzcan efectos sobre ti.

El sitio no está dirigido a menores de 14 años. Si sabemos que recibimos datos de un menor de 14 años sin el consentimiento de su madre, padre o representante legal, los eliminaremos.`,
      },
      {
        title: "12 · Cambios a esta política",
        body: `Esta es la versión ${POLICY_VERSION} de la política, con la fecha de actualización indicada al inicio. Si la cambiamos, publicaremos la nueva versión en esta misma URL, con un número de versión y una fecha nuevos. Si un cambio requiere tu consentimiento, te lo pediremos antes de aplicarlo.`,
      },
    ],
  },
  en: {
    eyebrow: "Privacy policy",
    headline: "Personal data,\ntransparently.",
    intro: `This policy explains what personal data we process when you visit phonerecords.cl or write to us, why and on what legal basis, how long we keep it and how to exercise your rights. It follows Chile's Law 19.628, as amended by Law 21.719 (in force from 15 October 2027, under Law 21.855), and the European Union's General Data Protection Regulation (GDPR) where applicable.`,
    backHome: "Back to home",
    version: "Version",
    lastUpdated: "Last updated",
    sections: [
      {
        title: "1 · Data controller",
        body: `PHŌNÉ Records · Ñuñoa, Región Metropolitana, Chile.

For any privacy matter or to exercise your rights, write to ${LABEL_EMAIL} or use the form at phonerecords.cl/en/contacto.`,
      },
      {
        title: "2 · What data we process and whose",
        body: `We process data from three groups of people: those who visit the site, those who write to us through the contact form and those who subscribe to the newsletter.

— Visitors: your language preference, your cookie decision and technical browsing data (page visited, traffic source, device type and browser); only if you accept analytics, also analytics identifiers.
— Contact: name, email, topic, message and the language of the site you write from (ES or EN). With an artist proposal, also the links and the city you provide; with an inquiry about creative direction, design and press services, the services you're interested in, the project type, the estimated release date and any links you share.
— Newsletter: your email, your language (ES or EN), the source of the subscription (home page, contact page, footer or contact form), the date and exact text of the consent you accepted, and a hash (irreversible fingerprint) of your IP address combined with a salt that changes daily. We do not store your IP.

Source of the data: you provide it or your browser generates it when you visit the site. We do not obtain data from publicly accessible sources or from third parties.`,
      },
      {
        title: "3 · Why we use it and on what basis",
        body: `— Answering booking inquiries, artist proposals and services inquiries: because you asked us for an answer before a possible agreement (pre-contractual steps at your request).
— Answering general, press or label messages: our legitimate interest in replying to what you write to us.
— Sending you the newsletter with PHŌNÉ Records news (releases, concerts and journal) and keeping the backup of your subscription: your consent.
— Keeping your email flagged as "unsubscribed" after you withdraw your newsletter consent: our legitimate interest in respecting your unsubscribe and not writing to you again.
— Full analytics with cookies (Google Analytics 4): your consent.
— Cookieless analytics (Vercel Web Analytics and Speed Insights), Google in denied consent mode and the technical cookies "phone_lang" and "phone_consent": our legitimate interest in measuring aggregate use and site speed, and in remembering your language and your cookie decision.

We do not sell or rent your data, use it for advertising or share it with third parties for marketing.`,
      },
      {
        title: "4 · Cookies and your choice",
        body: `When you visit the site without sending us forms, we do not activate analytics cookies or identifiers without your consent.

Always, no consent needed:
— A technical cookie called "phone_lang" to remember your language preference (ES or EN). This cookie lives one year and is deleted when you clear your browser cookies.
— A technical cookie called "phone_consent" that stores your decision on analytics and the Spotify players ("granted" if you accept, "denied" if you reject) so we don't ask again. Same duration.
— Vercel Web Analytics, which counts visits without storing the IP address, without fingerprinting, without tracking cookies. It uses no cookies.
— Vercel Speed Insights, which measures load performance (LCP, INP, CLS) without cookies.

Without your consent (if you reject or haven't decided yet), Google Tag Manager and Google Analytics 4 still load, but in consent mode (Google Consent Mode) with analytics storage denied: they do not store analytics cookies or identifiers and only receive technical data, without cookies or persistent identifiers; Google may receive technical data such as the page visited.

Only with your consent (if you accept in the cookie banner), Google Analytics 4, loaded through Google Tag Manager, activates analytics cookies and identifiers (for example "_ga" and "_ga_*") to measure how the site is used (page views, traffic source, device type). With your consent, the Spotify players also load on their own when they appear on the page, without waiting for you to press "Listen on Spotify", and Spotify may set its own cookies.

How to change your decision: you can clear this site's cookies in your browser or use the button at the end of this section, which removes "phone_consent" and shows the banner again. Withdrawing consent does not affect what we processed earlier with your consent.`,
        consentButton: "Change my cookie choice",
      },
      {
        title: "5 · Who we share it with",
        body: `These providers receive data from the site, each under its own terms:
— Vercel (vercel.com): hosts the site and its functions and provides Web Analytics and Speed Insights. Policy: vercel.com/legal/privacy-policy.
— Neon (through Vercel): the Postgres database where newsletter subscriptions are stored.
— Zoho: the email service through which we receive contact form messages and the backup of subscriptions.
— Google: Google Tag Manager and Google Analytics 4 (with cookies only if you accept), and YouTube when you load a video. Policy: policies.google.com/privacy.
— Spotify: the players on artist and release pages load content directly from Spotify when the player appears if you accepted cookies, or when you interact with them if you did not, and Spotify may set its own cookies. Policy: spotify.com/legal/privacy-policy.

YouTube videos are embedded using the privacy-enhanced domain (youtube-nocookie.com) and the player loads only when you press play. From then on YouTube/Google receives technical data and, if you play the video, may store cookies or local storage.

Newsletter delivery: today we do not use any external sending provider; when we choose one, we will update this section before using it.

We do not use Meta Pixel or third-party advertising.`,
      },
      {
        title: "6 · International transfers",
        body: `These providers may process data outside Chile, mainly in the United States; the site's functions run in São Paulo (Brazil).

The Personal Data Protection Agency (Agencia de Protección de Datos Personales) has not yet published its list of countries with an adequate level of protection, so today we cannot tell you whether the United States or Brazil has one under Chilean law. Meanwhile, we rely on each provider's data processing terms, and we will review this section when the Agency publishes that list and its model clauses.`,
      },
      {
        title: "7 · How long we keep it",
        // Los mismos plazos que la §7 en español.
        body: `— Technical cookies ("phone_lang", "phone_consent"): 1 year from being set, unless you clear your browser cookies.
— Google analytics cookies ("_ga" and "_ga_*", only with consent): up to 2 years from your last visit, Google's default duration; some browsers shorten it, and you can remove them at any time by clearing the site's cookies.
— Google Analytics 4 data linked to those cookies: up to 14 months; after that, Google deletes it. Reports with aggregated totals are not subject to that limit.
— Vercel Web Analytics: the identifier of each visit (a hash of the request, with no cookies or IP) is discarded after 24 hours; what remains is aggregated statistics that do not identify you. Vercel Speed Insights does not link its measurements to any visitor or IP address.
— Contact form messages: while it makes sense to keep the conversation going; maximum 5 years.
— Newsletter: while you remain subscribed. If you unsubscribe, we keep your email flagged as "unsubscribed" so we don't write to you again, until you ask for its deletion.`,
      },
      {
        title: "8 · Your rights and how to exercise them",
        body: `You have the right of access, rectification, erasure, objection, portability and blocking of your personal data:
— Access: to know whether we process your data and get a copy.
— Rectification: to correct inaccurate, outdated or incomplete data.
— Erasure: to ask us to delete your data.
— Objection: to object to a processing activity, for example one based on our legitimate interest.
— Portability: to receive your data in a structured, commonly used format.
— Blocking: to ask us to temporarily suspend processing while we resolve a rectification, erasure or objection request.
— Withdrawing consent: at any time and without giving reasons. For analytics, with the button in section 4; for the newsletter, by replying to any newsletter email or writing to us (unsubscribing with a link in every email will come later).

How to ask: write to ${LABEL_EMAIL} or use the form at phonerecords.cl/en/contacto, stating your name, where you want us to reply, which data you mean and which right you are exercising.

Deadlines: we acknowledge receipt of your request and reply within 30 calendar days of receiving it. If needed, that period may be extended once by another 30 calendar days. We reply to a blocking request within 2 business days.

No charge: rectification, erasure and objection are always free; access is free at least once per quarter.`,
      },
      {
        title: "9 · Personal Data Protection Agency",
        body: `From 15 October 2027, when the Law 21.719 amendments take effect, if we reject your request or do not reply in time, you can file a complaint with the Personal Data Protection Agency (Agencia de Protección de Datos Personales) within 30 business days of receiving our negative answer or of the deadline to reply expiring.`,
      },
      {
        title: "10 · Security",
        body: `The site is served only over HTTPS, with TLS 1.3 on current browsers and HSTS. We do not store sensitive information (credit cards, credentials) on this site.

We do not store your IP address: for the newsletter we only keep the daily-salted hash described in section 2. Vercel, which hosts the site, records the IP address of each request in its technical logs, which it keeps for a short time under its own policy. Server error logs do not include your messages or your full email address, and your browser never receives internal error details.`,
      },
      {
        title: "11 · Automated decisions and minors",
        body: `We do not make automated decisions or build profiles that produce effects on you.

The site is not aimed at children under 14. If we learn that we received data from a child under 14 without the consent of their parent or legal representative, we will delete it.`,
      },
      {
        title: "12 · Changes to this policy",
        body: `This is version ${POLICY_VERSION} of the policy, with the update date shown at the top. If we change it, we will publish the new version at this same URL, with a new version number and date. If a change requires your consent, we will ask for it before applying it.`,
      },
    ],
  },
};

// El correo del sello, la URL del formulario y la mención del botón de la §4 (en la §8) se
// vuelven enlaces dentro del texto.
const EMAIL_PATTERN = LABEL_EMAIL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const CONSENT_BUTTON_ID = "decision-cookies";
const CONSENT_BUTTON_REF = /^(?:el botón de la sección 4|the button in section 4)$/;
const INLINE_LINK_RE = new RegExp(
  `(${EMAIL_PATTERN}|phonerecords\\.cl/(?:es|en)/contacto|el botón de la sección 4|the button in section 4)`,
  "g",
);
const INLINE_LINK_CLASS = "underline underline-offset-4 decoration-foreground/30 hover:decoration-foreground";

function withLinks(text: string, lang: string): ReactNode[] {
  return text.split(INLINE_LINK_RE).map((part, i) => {
    if (part === LABEL_EMAIL) {
      return (
        <a key={i} href={`mailto:${LABEL_EMAIL}`} className={INLINE_LINK_CLASS}>
          {part}
        </a>
      );
    }
    if (/^phonerecords\.cl\/(?:es|en)\/contacto$/.test(part)) {
      return (
        <Link key={i} href={`/${lang === "es" ? "es" : "en"}/contacto`} prefetch={false} className={INLINE_LINK_CLASS}>
          {part}
        </Link>
      );
    }
    if (CONSENT_BUTTON_REF.test(part)) {
      // Ancla nativa: el navegador lleva el punto de partida del Tab al contenedor del botón.
      return (
        <a key={i} href={`#${CONSENT_BUTTON_ID}`} className={INLINE_LINK_CLASS}>
          {part}
        </a>
      );
    }
    return part;
  });
}

const LIST_MARK = "— ";

/**
 * Un bloque del texto (separado por línea en blanco). Las líneas que empiezan con "— " se agrupan en
 * un <ul> para que el lector de pantalla anuncie la lista y cuántos elementos tiene; la raya queda
 * visible pero oculta al lector, así que el aspecto es el mismo que con el <p> en pre-line.
 */
function TextBlock({ text, lang }: { text: string; lang: string }) {
  const groups: { list: boolean; lines: string[] }[] = [];
  for (const line of text.split("\n")) {
    const list = line.startsWith(LIST_MARK);
    const last = groups.at(-1);
    if (last && last.list === list) last.lines.push(line);
    else groups.push({ list, lines: [line] });
  }
  return (
    <div>
      {groups.map((g, j) =>
        g.list ? (
          <ul key={j}>
            {g.lines.map((line, k) => (
              <li key={k}>
                <span aria-hidden="true">{LIST_MARK}</span>
                {withLinks(line.slice(LIST_MARK.length), lang)}
              </li>
            ))}
          </ul>
        ) : (
          <p key={j} className="whitespace-pre-line">
            {withLinks(g.lines.join("\n"), lang)}
          </p>
        ),
      )}
    </div>
  );
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<LangParams>;
}) {
  const { lang } = await params;
  const c = lang === "es" ? copy.es : copy.en;
  // LAST_UPDATED es medianoche UTC: sin timeZone, un build con la hora de Santiago mostraba el día anterior.
  const dateFormatter = new Intl.DateTimeFormat(lang === "es" ? "es-CL" : "en-GB", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
  const lastUpdatedFmt = dateFormatter.format(new Date(LAST_UPDATED));
  const isEs = lang === "es";

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `https://phonerecords.cl/${lang}/privacidad`,
        name: isEs ? "Política de privacidad" : "Privacy policy",
        inLanguage: isEs ? "es-CL" : "en-US",
        isPartOf: { "@id": "https://phonerecords.cl/#organization" },
        dateModified: LAST_UPDATED,
        version: POLICY_VERSION,
        about: { "@type": "Organization", "@id": "https://phonerecords.cl/#organization" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "PHŌNÉ Records", item: `https://phonerecords.cl/${lang}` },
          { "@type": "ListItem", position: 2, name: isEs ? "Privacidad" : "Privacy", item: `https://phonerecords.cl/${lang}/privacidad` },
        ],
      },
    ],
  };

  return (
    <>
      <Navigation />
      <main id="contenido" tabIndex={-1} className="relative min-h-screen overflow-x-hidden noise-overlay">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />

        <article className="max-w-[1000px] mx-auto px-6 lg:px-12 pt-32 lg:pt-40 pb-24">
          <Link
            href={`/${lang}`}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-12 group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            {c.backHome}
          </Link>

          <header className="mb-20 lg:mb-24">
            <span className="inline-flex items-center gap-3 text-sm font-mono text-muted-foreground mb-8">
              <span className="w-8 h-px bg-foreground/30" />
              {c.eyebrow}
            </span>
            <h1 className="text-5xl lg:text-7xl font-display tracking-tight leading-[0.95] whitespace-pre-line mb-10">
              {c.headline}
            </h1>
            <p className="text-lg lg:text-xl text-foreground/85 leading-relaxed max-w-3xl">
              {c.intro}
            </p>
            <p className="mt-8 font-mono text-xs uppercase tracking-widest text-muted-foreground">
              {c.version} {POLICY_VERSION} · {c.lastUpdated}:{" "}
              <time dateTime={LAST_UPDATED}>{lastUpdatedFmt}</time>
            </p>
          </header>

          <div className="space-y-16 lg:space-y-20">
            {c.sections.map((section) => (
              <section key={section.title} className="grid lg:grid-cols-12 gap-6 lg:gap-12">
                <h2 className="lg:col-span-4 text-xl lg:text-2xl font-display tracking-tight text-foreground/70">
                  {section.title}
                </h2>
                <div className="lg:col-span-8 space-y-5 text-base leading-relaxed text-foreground/90">
                  {section.body.split(/\n{2,}/).map((block, i) => (
                    <TextBlock key={i} text={block} lang={lang} />
                  ))}
                  {section.consentButton && (
                    // Destino del enlace "el botón de la sección 4" de la §8 y del pie; scroll-mt se suma al scroll-padding-top global (5rem, globals.css): 128 px bajo el borde.
                    <div id={CONSENT_BUTTON_ID} className="scroll-mt-12">
                      <ConsentResetButton label={section.consentButton} />
                    </div>
                  )}
                </div>
              </section>
            ))}
          </div>
        </article>
      </main>
      <FooterSection />
    </>
  );
}
