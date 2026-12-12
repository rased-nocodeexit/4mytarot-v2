import type { PrivacyExtra } from './types'

export const de: PrivacyExtra = {
  address: ['Sägeweg 9', '2545 Selzach', 'Schweiz'],
  enteredItems: [
    'Kontodaten bei der Registrierung: E-Mail-Adresse, Anzeigename und dein Passwort (nur als sicherer Hash gespeichert, nie im Klartext)',
    'E-Mail-Adresse für den Newsletter oder das tägliche Horoskop, wenn du ihn abonnierst',
  ],
  legalBases: {
    title: 'Rechtsgrundlagen',
    intro: 'Wir verarbeiten deine Daten auf folgenden Grundlagen (Art. 6 Abs. 1 DSGVO):',
    items: [
      'Einwilligung (lit. a): Analyse- und Marketing-Cookies, Newsletter und tägliches Horoskop per E-Mail. Du kannst sie jederzeit für die Zukunft widerrufen.',
      'Vertrag (lit. b): Benutzerkonto, Abonnements, Käufe und die Erstellung deiner Deutungen.',
      'Rechtliche Pflicht (lit. c): Aufbewahrung von Buchhaltungs- und Zahlungsbelegen.',
      'Berechtigtes Interesse (lit. f): sicherer und stabiler Betrieb der Website, Schutz vor Missbrauch und Server-Protokolle.',
    ],
    swiss: 'Für Personen in der Schweiz gilt zusätzlich das Schweizer Datenschutzgesetz (DSG).',
  },
  providers: [
    {
      name: 'Hosting – Hostinger International Ltd. (Zypern)',
      text: 'Website und Datenbank laufen auf einem gemieteten Server in einem Rechenzentrum in der EU. E-Mails versenden wir über diesen eigenen Server, ohne externen Versanddienst.',
    },
    {
      name: 'Zahlungen – Stripe Payments Europe Ltd. (Irland)',
      text: 'Stripe wickelt Abonnements und Käufe ab. Deine Zahlungsdaten (z. B. Kartennummer, Google Pay oder Apple Pay) gibst du direkt bei Stripe ein; wir erhalten nur Zahlungsstatus, Betrag, Währung und eine Kunden-ID.',
    },
    {
      name: 'KI-Texte – Google (Gemini API), Google Ireland Ltd. / Google LLC',
      text: 'Für persönliche Deutungen und Horoskope senden wir die dafür nötigen Angaben – deine Frage, die gezogenen Karten und, falls angegeben, deine Geburtsdaten – an den KI-Dienst, der daraus den Text erstellt. Name und E-Mail-Adresse werden dabei nicht übermittelt.',
    },
    {
      name: 'Webanalyse – Google Tag Manager und Google Analytics 4, Google Ireland Ltd.',
      text: 'Nur mit deiner Einwilligung in Analyse-Cookies. Google Analytics 4 läuft ausschliesslich über den Google Tag Manager. Ohne Einwilligung ist der Google Consent Mode aktiv: Es werden keine Analyse-Cookies gesetzt und Google erhält nur cookielose, zusammengefasste Signale ohne Kennung.',
    },
    {
      name: 'Messung von Werbeanzeigen in ChatGPT – OpenAI Measurement Pixel und Conversions API, OpenAI OpCo, LLC (USA)',
      text: 'Nur mit deiner Einwilligung in Marketing-Cookies. Der Pixel speichert eine zufällige Browser-Kennung (Cookie __obref) und – wenn du über eine Anzeige in ChatGPT zu uns kommst – deren Klick-Kennung (__oppref). Schliesst du ein Abo ab, melden dein Browser und unser Server dasselbe Ereignis mit derselben Ereignis-ID an OpenAI (Abo-Art, Betrag, Währung, Seiten-URL und die beiden Kennungen), damit es nur einmal gezählt wird. Wir übermitteln weder deinen Namen noch deine E-Mail-Adresse oder Inhalte deiner Tarot-Legungen. Ohne Einwilligung wird weder der Pixel geladen noch ein Server-Ereignis gesendet.',
    },
    {
      name: 'Ortssuche – Nominatim, OpenStreetMap Foundation (Grossbritannien)',
      text: 'Gibst du für den Aszendenten oder dein Astro-Profil einen Geburtsort ein, sendet dein Browser den Ortsnamen an Nominatim, um die Koordinaten zu ermitteln. Dabei sieht der Dienst deine IP-Adresse.',
    },
    {
      name: 'Passwortprüfung – Pwned Passwords (Have I Been Pwned)',
      text: 'Beim Festlegen eines Passworts prüfen wir, ob es in bekannten Datenlecks vorkommt. Übermittelt werden nur die ersten fünf Zeichen eines Hash-Werts, nie das Passwort selbst.',
    },
  ],
  cookies: {
    categoriesTitle: 'Cookie-Kategorien',
    categories: [
      {
        name: 'Notwendig',
        text: 'Anmeldung und Sitzung, Speicherung deiner Cookie-Auswahl (4mytarot_cookie_consent, 12 Monate) und die Zahlungsabwicklung. Diese Cookies sind immer aktiv.',
      },
      {
        name: 'Analyse',
        text: 'Google Analytics 4 über den Google Tag Manager (Cookies _ga und _ga_*, bis zu 2 Jahre). Nur mit deiner Einwilligung.',
      },
      {
        name: 'Marketing',
        text: 'OpenAI Measurement Pixel für Anzeigen in ChatGPT (Cookies __oppref und __obref) und die zugehörige Conversions API. Nur mit deiner Einwilligung.',
      },
    ],
    consentText:
      'Beim ersten Besuch fragen wir nach deiner Einwilligung. Du kannst deine Auswahl jederzeit über den Link „Cookie-Einstellungen“ in der Fusszeile ändern oder widerrufen; ein Widerruf gilt für die Zukunft.',
  },
  transfers: {
    title: 'Übermittlung in Drittstaaten',
    text: 'Einige Dienstleister (Google, Stripe, OpenAI) können Daten auch in die USA übermitteln. Grundlage dafür ist das EU-US Data Privacy Framework bzw. das Swiss-US Data Privacy Framework, soweit der Anbieter zertifiziert ist, sowie die Standardvertragsklauseln der EU-Kommission.',
  },
  retention: {
    title: 'Speicherdauer',
    items: [
      'Kontodaten: bis du dein Konto löschst.',
      'Zahlungs- und Buchhaltungsbelege: 10 Jahre (gesetzliche Aufbewahrungspflicht).',
      'Server-Protokolle: 14 Tage.',
      'Deine Cookie-Auswahl: 12 Monate.',
      'Newsletter und tägliches Horoskop: bis du dich abmeldest.',
      'Kontaktanfragen: so lange, wie es für die Bearbeitung nötig ist.',
    ],
  },
  complaintRight:
    'Beschwerderecht: Du kannst dich bei einer Datenschutz-Aufsichtsbehörde beschweren – in der Schweiz beim Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB), in der EU bei der Behörde deines Wohnsitzlandes.',
}
