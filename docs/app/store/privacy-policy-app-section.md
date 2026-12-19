# Privacy policy: section for the apps (DRAFT for the client)

**Status: draft, not live.** The website's privacy policy (`/de/datenschutz/` and its five
translations) describes the website only. App Review and Google Play compare the store privacy
answers (`privacy-apple.md`, `data-safety-google.md`) with it, so before the first store
submission it needs a section about the iOS and Android apps. Below is that section in all six
languages, written from what the app and the server actually do (milestones 1–5). It is meant
to be inserted as a new numbered section (after "Collection and storage of personal data") or as
a sub-section of it; the numbering inside follows the existing policy's style.

**Please check before publishing (TODO(client)):**

1. Legal review: the legal bases named (Art. 6(1)(b) GDPR contract, (a) consent, (f) legitimate
   interest) and the Swiss FADP wording follow the existing policy; confirm with your adviser.
2. Service providers: RevenueCat, Inc. (USA), Expo / 650 Industries, Inc. (USA, push delivery
   via Apple Push Notification service and Firebase Cloud Messaging), Google (Gemini API, Google
   sign-in), Apple (Sign in with Apple, App Store), OpenStreetMap Foundation (Nominatim place
   search). Confirm that data processing agreements / standard contractual clauses are in place
   where the existing policy says so for other US providers.
3. Gemini: if the paid Gemini API tier is used (Google does not use prompts for training there),
   you may add that sentence; the draft does not claim it.
4. Whether `REVENUECAT_SECRET_API_KEY` is set in production: only then is the RevenueCat customer
   deleted with the account (the text below says so; otherwise change that sentence).
5. Analytics: the apps contain no analytics, advertising or crash-reporting SDK today. If one is
   ever added, this section and the store answers must change first.
6. The section is not shown in the apps until it is live on the website: the apps load the legal
   pages from the website (`GET /api/app/v1/legal/{lang}/privacy`), so publishing it there is
   enough.

Facts used (for the reviewer of this draft): `docs/app/store/privacy-apple.md`,
`docs/app/store/data-safety-google.md`, `docs/app/API.md`, `mobile/README.md`; code in
`mobile/src/api`, `mobile/src/notifications`, `mobile/src/purchases`, `mobile/src/lib/aiConsent.ts`,
`src/features/member/account.ts`, `src/features/legal/accountDeletion.ts`.

---

## English

### X. Our apps for iOS and Android

The 4mytarot apps for iPhone/iPad (App Store) and Android (Google Play) offer the same content
as 4mytarot.com. This section explains what is different in the apps. Everything else in this
privacy policy (controller, your rights, data security, retention) applies to the apps as well.

**X.1 Use without an account.** You can use the apps without an account. The daily card, the
spreads, the tools, the lexicon and your journal then stay on your device: readings you draw,
your notes and moods, your settings (language, appearance, reminder time) and, if you enter
them, your birth data are stored only in the app's storage on your phone. They do not reach us.
Texts such as horoscopes, articles and legal pages are loaded from our server; the server sees
your IP address and the requested page, as for any visit to the website (server logs, deleted
after 14 days).

**X.2 Account and sign-in.** If you create an account or sign in, the app uses the same account
as the website. We process your e-mail address, an optional display name, your password (stored
only as a hash), your language and, if you save them, your readings, notes, moods and birth data
(astro profile), to provide the service (Art. 6(1)(b) GDPR). Your sign-in is kept in the secure
storage of your device (iOS Keychain / Android Keystore). You can also sign in with Apple or with
Google: Apple or Google then confirms your identity and passes us your e-mail address (with Apple,
possibly a private relay address) and, if you allow it, your name. We receive no password from
them. If you sign in with Apple, we keep an Apple token (encrypted) so we can revoke the
connection to Apple when you delete your account.

**X.3 Purchases in the app.** Premium can be bought in the app as a subscription through Apple's
App Store or Google Play. Payment is handled entirely by Apple or Google; we receive no payment
or card data. To manage subscriptions we use RevenueCat (RevenueCat, Inc., USA) as our processor:
RevenueCat receives the purchase information from the store together with the account ID we use
for you (not your e-mail address) and informs our server, which unlocks Premium in your account
(Art. 6(1)(b) GDPR). RevenueCat may derive your country from your IP address to show prices in
your currency. When you delete your account, we also ask RevenueCat to delete its record of you.
Subscriptions are cancelled in your App Store or Google Play settings.

**X.4 Daily reminder (push notifications).** The reminder is optional and only switched on if you
choose it; the app asks for permission first. Without an account it is a local notification on
your device. If you are signed in and have allowed notifications, your device's push token is
sent to our server together with the platform, language, time zone and the chosen time (or that
no reminder is wanted), so that we can send the reminder at that time; it is delivered via Expo
(650 Industries, Inc., USA) and Apple Push Notification service or Firebase Cloud Messaging
(Google). When you switch the reminder off, we stop sending; the push token is deleted when you
sign out or delete your account (Art. 6(1)(a) GDPR, consent; you can withdraw it at any time in
the app's settings or your phone's settings).

**X.5 Personal AI interpretation.** The personal interpretation of a reading and the personal
texts in "For you" are written by an AI. Before the first interpretation the app tells you what
is sent and asks for your consent. For an interpretation we send your question (if you wrote
one), the topic and the drawn cards to our server, which has the text written by Google's Gemini
model (Google, as our processor); for the personal texts in "For you" we use your sun, moon and
rising sign and the cards drawn for you, plus, for the synthesis, a summary of your saved
readings. No name or e-mail address is sent to Google. A copy of the
interpretation is kept on our server for 7 days so it does not have to be written again; if you
save the reading, the interpretation is stored with it in your journal. Legal basis: your consent
(Art. 6(1)(a) GDPR), which you can withdraw at any time in the app's settings; without it, the
app shows the general meanings of the cards.

**X.6 Rising sign and place search.** To calculate your rising sign, the app looks up the
coordinates of your place of birth: only the place name you typed is sent from your phone to
OpenStreetMap Nominatim (OpenStreetMap Foundation, UK), and only when you tap "Find place". Date,
time and coordinates are then sent to our server for the calculation and are not stored there
unless you save them in your astro profile.

**X.7 No tracking, no advertising.** The apps contain no advertising, no analytics or tracking
tools and no crash-reporting service. We do not use the advertising ID of your device and do not
combine app data with data from other companies.

**X.8 Links and sharing.** Links to 4mytarot.com open the matching screen of the app when it is
installed; this happens on your device and sends us nothing beyond loading that page's content.
If you share a reading or a card as a picture or PDF, the app creates the file on your device and
hands it to the sharing function of your phone; we do not receive it.

**X.9 Deleting your data.** You can delete single readings in the journal at any time. You can
delete your account in the app (Settings → Account information → Delete account) or on our website at
https://4mytarot.com/en/delete-account/. This deletes your account, your readings, notes, moods,
astro profile, push tokens and stored interpretations; we also revoke an Apple sign-in and delete
your RevenueCat record. What we must keep (accounting records, store purchase records at Apple or
Google) is described on that page. Data stored only on your device are removed when you uninstall
the app.

---

<!-- Translations below: de, es, fr, it, tr. -->

## Deutsch

### X. Unsere Apps für iOS und Android

Die 4mytarot-Apps für iPhone/iPad (App Store) und Android (Google Play) bieten dieselben Inhalte
wie 4mytarot.com. Dieser Abschnitt erklärt, was in den Apps anders ist. Alles andere in dieser
Datenschutzerklärung (verantwortliche Stelle, deine Rechte, Datensicherheit, Speicherdauer)
gilt auch für die Apps.

**X.1 Nutzung ohne Konto.** Du kannst die Apps ohne Konto nutzen. Die Tageskarte, die Legungen,
die Tools, das Lexikon und dein Tagebuch bleiben dann auf deinem Gerät: Legungen, die du ziehst,
deine Notizen und Stimmungen, deine Einstellungen (Sprache, Darstellung, Erinnerungszeit) und,
falls du sie eingibst, deine Geburtsdaten werden nur im Speicher der App auf deinem Telefon
gespeichert. Sie erreichen uns nicht. Texte wie Horoskope, Artikel und rechtliche Seiten werden
von unserem Server geladen; der Server sieht dabei deine IP-Adresse und die angefragte Seite,
wie bei jedem Besuch der Website (Server-Protokolle, nach 14 Tagen gelöscht).

**X.2 Konto und Anmeldung.** Wenn du ein Konto erstellst oder dich anmeldest, nutzt die
App dasselbe Konto wie die Website. Wir verarbeiten deine E-Mail-Adresse, einen optionalen
Anzeigenamen, dein Passwort (nur als Hash gespeichert), deine Sprache und, falls du sie speicherst,
deine Legungen, Notizen, Stimmungen und Geburtsdaten (Astro-Profil), um den Dienst zu erbringen
(Art. 6 Abs. 1 lit. b DSGVO). Deine Anmeldung wird im sicheren Speicher deines Geräts aufbewahrt
(iOS Keychain / Android Keystore). Du kannst dich auch mit Apple oder mit Google anmelden:
Apple bzw. Google bestätigt dann deine Identität und übermittelt uns deine E-Mail-Adresse
(bei Apple eventuell eine private Weiterleitungsadresse) und, wenn du es erlaubst, deinen
Namen. Wir erhalten von ihnen kein Passwort. Wenn du dich mit Apple anmeldest, speichern wir
ein Apple-Token (verschlüsselt), damit wir die Verbindung zu Apple widerrufen können, wenn
du dein Konto löschst.

**X.3 Käufe in der App.** Premium kann in der App als Abonnement über den App Store von Apple
oder über Google Play gekauft werden. Die Zahlung wird vollständig von Apple oder Google
abgewickelt; wir erhalten keine Zahlungs- oder Kartendaten. Zur Verwaltung der Abonnements
setzen wir RevenueCat (RevenueCat, Inc., USA) als Auftragsverarbeiter ein: RevenueCat erhält die
Kaufinformationen vom Store zusammen mit unserer Konto-ID für dich (nicht deine E-Mail-Adresse)
und informiert unseren Server, der Premium in deinem Konto freischaltet (Art. 6 Abs. 1 lit. b
DSGVO). RevenueCat kann aus deiner IP-Adresse dein Land ableiten, um Preise in deiner Währung
anzuzeigen. Wenn du dein Konto löschst, bitten wir auch RevenueCat, seinen Datensatz über dich
zu löschen. Abonnements kündigst du in deinen Einstellungen im App Store oder bei Google Play.

**X.4 Tägliche Erinnerung (Push-Mitteilungen).** Die Erinnerung ist freiwillig und wird nur
eingeschaltet, wenn du sie wählst; die App fragt vorher um Erlaubnis. Ohne Konto ist sie eine
lokale Mitteilung auf deinem Gerät. Wenn du angemeldet bist und Mitteilungen erlaubt hast, wird
das Push-Token deines Geräts zusammen mit Plattform, Sprache, Zeitzone und der gewählten Uhrzeit
(oder der Angabe, dass keine Erinnerung gewünscht ist) an unseren Server gesendet, damit wir
die Erinnerung zu dieser Zeit senden können; zugestellt wird sie über Expo (650 Industries,
Inc., USA) und den Apple Push Notification service oder Firebase Cloud Messaging (Google). Wenn
du die Erinnerung ausschaltest, senden wir keine mehr; das Push-Token wird gelöscht, wenn du
dich abmeldest oder dein Konto löschst (Art. 6 Abs. 1 lit. a DSGVO, Einwilligung; du kannst
sie jederzeit in den Einstellungen der App oder deines Telefons widerrufen).

**X.5 Persönliche KI-Deutung.** Die persönliche Deutung einer Legung und die persönlichen Texte
in „Für dich“ werden von einer KI geschrieben. Vor der ersten Deutung sagt dir die App,
was gesendet wird, und bittet um deine Einwilligung. Für eine Deutung senden wir deine Frage
(falls du eine geschrieben hast), das Thema und die gezogenen Karten an unseren Server, der den
Text vom Modell Gemini von Google schreiben lässt (Google als unser Auftragsverarbeiter); für
die persönlichen Texte in „Für dich“ verwenden wir dein Sonnenzeichen, dein Mondzeichen
und deinen Aszendenten und die für dich gezogenen Karten sowie, für die Synthese, eine
Zusammenfassung deiner gespeicherten Legungen. Weder ein Name noch eine E-Mail-Adresse wird an
Google gesendet. Eine Kopie der Deutung wird 7 Tage lang auf unserem Server aufbewahrt, damit sie
nicht neu geschrieben werden muss; wenn du die Legung speicherst, wird die Deutung mit ihr in
deinem Tagebuch gespeichert. Rechtsgrundlage: deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO),
die du jederzeit in den Einstellungen der App widerrufen kannst; ohne sie zeigt die App die
allgemeinen Bedeutungen der Karten.

**X.6 Aszendent und Ortssuche.** Um deinen Aszendenten zu berechnen, ermittelt die App die
Koordinaten deines Geburtsorts: Nur der Ortsname, den du eingegeben hast, wird von deinem
Telefon an OpenStreetMap Nominatim (OpenStreetMap Foundation, Grossbritannien) gesendet, und
nur, wenn du auf „Ort suchen“ tippst. Datum, Uhrzeit und Koordinaten werden dann für die
Berechnung an unseren Server gesendet und dort nicht gespeichert, es sei denn, du speicherst
sie in deinem Astro-Profil.

**X.7 Kein Tracking, keine Werbung.** Die Apps enthalten keine Werbung, keine Analyse- oder
Tracking-Tools und keinen Dienst für Absturzberichte. Wir verwenden die Werbe-ID deines Geräts
nicht und verknüpfen App-Daten nicht mit Daten anderer Unternehmen.

**X.8 Links und Teilen.** Links auf 4mytarot.com öffnen den passenden Bildschirm der App,
wenn sie installiert ist; das geschieht auf deinem Gerät und sendet uns nichts ausser dem
Laden des Inhalts dieser Seite. Wenn du eine Legung oder eine Karte als Bild oder PDF teilst,
erstellt die App die Datei auf deinem Gerät und übergibt sie an die Teilen-Funktion deines
Telefons; wir erhalten sie nicht.

**X.9 Löschen deiner Daten.** Einzelne Legungen kannst du jederzeit im Tagebuch löschen. Dein
Konto kannst du in der App löschen (Einstellungen → Kontoinformationen → Konto löschen)
oder auf unserer Website unter https://4mytarot.com/de/konto-loeschen/. Dabei werden dein Konto,
deine Legungen, Notizen, Stimmungen, dein Astro-Profil, deine Push-Tokens und gespeicherte
Deutungen gelöscht; ausserdem widerrufen wir eine Anmeldung mit Apple und löschen deinen
Datensatz bei RevenueCat. Was wir aufbewahren müssen (Buchhaltungsbelege, Kaufbelege der
Stores bei Apple oder Google), ist auf dieser Seite beschrieben. Daten, die nur auf deinem
Gerät gespeichert sind, werden entfernt, wenn du die App deinstallierst.

---

## Español

### X. Nuestras apps para iOS y Android

Las apps de 4mytarot para iPhone/iPad (App Store) y Android (Google Play) ofrecen el mismo
contenido que 4mytarot.com. Esta sección explica qué es diferente en las apps. Todo lo demás
de esta política de privacidad (responsable del tratamiento, tus derechos, seguridad de los
datos, plazo de conservación) se aplica también a las apps.

**X.1 Uso sin cuenta.** Puedes usar las apps sin cuenta. En ese caso, la carta del día, las
tiradas, las herramientas, el significado de las cartas y tu diario se quedan en tu dispositivo:
las tiradas que haces, tus notas y estados de ánimo, tus ajustes (idioma, apariencia, hora del
recordatorio) y, si los introduces, tus datos de nacimiento se guardan solo en el almacenamiento
de la app en tu teléfono. No nos llegan. Los textos como horóscopos, artículos y páginas
legales se cargan desde nuestro servidor; el servidor ve tu dirección IP y la página solicitada,
como en cualquier visita al sitio web (registros del servidor, que se eliminan a los 14 días).

**X.2 Cuenta e inicio de sesión.** Si creas una cuenta o inicias sesión, la app usa la misma
cuenta que el sitio web. Tratamos tu dirección de correo electrónico, un nombre visible
opcional, tu contraseña (almacenada solo como hash), tu idioma y, si los guardas, tus tiradas,
notas, estados de ánimo y datos de nacimiento (perfil astrológico), para prestar el servicio
(art. 6.1.b RGPD). Tu sesión se guarda en el almacenamiento seguro de tu dispositivo (iOS
Keychain / Android Keystore). También puedes iniciar sesión con Apple o con Google: en ese
caso, Apple o Google confirma tu identidad y nos transmite tu dirección de correo electrónico
(con Apple, posiblemente una dirección de reenvío privada) y, si lo permites, tu nombre. No
recibimos ninguna contraseña de ellos. Si inicias sesión con Apple, conservamos un token de
Apple (cifrado) para poder revocar la conexión con Apple cuando elimines tu cuenta.

**X.3 Compras en la app.** Premium puede comprarse en la app como suscripción a través de
la App Store de Apple o de Google Play. El pago lo gestionan íntegramente Apple o Google; no
recibimos datos de pago ni de tarjeta. Para gestionar las suscripciones utilizamos RevenueCat
(RevenueCat, Inc., EE. UU.) como encargado del tratamiento: RevenueCat recibe de la tienda
la información de compra junto con nuestro ID de cuenta para ti (no tu dirección de correo
electrónico) e informa a nuestro servidor, que desbloquea Premium en tu cuenta (art. 6.1.b
RGPD). RevenueCat puede deducir tu país a partir de tu dirección IP para mostrar los precios
en tu moneda. Cuando eliminas tu cuenta, también pedimos a RevenueCat que elimine su registro
sobre ti. Las suscripciones se cancelan en los ajustes de la App Store o de Google Play.

**X.4 Recordatorio diario (notificaciones push).** El recordatorio es opcional y solo se
activa si tú lo eliges; la app te pide permiso antes. Sin cuenta, es una notificación local
en tu dispositivo. Si has iniciado sesión y has permitido las notificaciones, el token push
de tu dispositivo se envía a nuestro servidor junto con la plataforma, el idioma, la zona
horaria y la hora elegida (o la indicación de que no deseas ningún recordatorio), para que
podamos enviar el recordatorio a esa hora; se entrega a través de Expo (650 Industries, Inc.,
EE. UU.) y Apple Push Notification service o Firebase Cloud Messaging (Google). Cuando desactivas
el recordatorio, dejamos de enviarlo; el token push se elimina cuando cierras sesión o eliminas
tu cuenta (art. 6.1.a RGPD, consentimiento; puedes retirarlo en cualquier momento en los ajustes
de la app o de tu teléfono).

**X.5 Interpretación personal con IA.** La interpretación personal de una tirada y los textos
personales de «Para ti» los escribe una IA. Antes de la primera interpretación, la app te
dice qué se envía y te pide tu consentimiento. Para una interpretación enviamos tu pregunta
(si escribiste una), el tema y las cartas que has sacado a nuestro servidor, que encarga el
texto al modelo Gemini de Google (Google, como nuestro encargado del tratamiento); para los
textos personales de «Para ti» usamos tu signo solar, tu signo lunar y tu ascendente y las
cartas sacadas para ti, además de, para la síntesis, un resumen de tus tiradas guardadas. No
se envía a Google ningún nombre ni ninguna dirección de correo electrónico. Se conserva una
copia de la interpretación en nuestro servidor durante 7 días para que no tenga que redactarse
de nuevo; si guardas la tirada, la interpretación se almacena con ella en tu diario. Base
jurídica: tu consentimiento (art. 6.1.a RGPD), que puedes retirar en cualquier momento en los
ajustes de la app; sin él, la app muestra los significados generales de las cartas.

**X.6 Ascendente y búsqueda de lugares.** Para calcular tu ascendente, la app busca las
coordenadas de tu lugar de nacimiento: desde tu teléfono solo se envía a OpenStreetMap Nominatim
(OpenStreetMap Foundation, Reino Unido) el nombre del lugar que has escrito, y solo cuando tocas
«Buscar lugar». Después, la fecha, la hora y las coordenadas se envían a nuestro servidor
para el cálculo y no se guardan allí, salvo que las guardes en tu perfil astrológico.

**X.7 Sin seguimiento ni publicidad.** Las apps no contienen publicidad, ni herramientas de
análisis o seguimiento, ni ningún servicio de informes de fallos. No usamos el identificador
de publicidad de tu dispositivo ni combinamos los datos de la app con datos de otras empresas.

**X.8 Enlaces y compartir.** Los enlaces a 4mytarot.com abren la pantalla correspondiente de
la app si está instalada; esto ocurre en tu dispositivo y no nos envía nada más allá de
la carga del contenido de esa página. Si compartes una tirada o una carta como imagen o PDF,
la app crea el archivo en tu dispositivo y lo pasa a la función de compartir de tu teléfono;
nosotros no lo recibimos.

**X.9 Eliminar tus datos.** Puedes eliminar tiradas individuales en el diario en cualquier
momento. Puedes eliminar tu cuenta en la app (Ajustes → Información de la cuenta → Eliminar
cuenta) o en nuestro sitio web, en https://4mytarot.com/es/eliminar-cuenta/. Así se eliminan
tu cuenta, tus tiradas, notas, estados de ánimo, tu perfil astrológico, tus tokens push y las
interpretaciones guardadas; además, revocamos un inicio de sesión con Apple y eliminamos tu
registro en RevenueCat. Lo que debemos conservar (justificantes contables, registros de compra
de las tiendas en Apple o Google) se describe en esa página. Los datos guardados solo en tu
dispositivo se eliminan cuando desinstalas la app.

---

## Français

### X. Nos apps pour iOS et Android

Les apps 4mytarot pour iPhone/iPad (App Store) et Android (Google Play) proposent le même
contenu que 4mytarot.com. Cette section explique ce qui est différent dans les apps. Tout le
reste de cette politique de confidentialité (responsable du traitement, tes droits, sécurité
des données, durée de conservation) s’applique aussi aux apps.

**X.1 Utilisation sans compte.** Tu peux utiliser les apps sans compte. La carte du jour, les
tirages, les outils, le lexique et ton journal restent alors sur ton appareil : les tirages que
tu fais, tes notes et humeurs, tes réglages (langue, apparence, heure du rappel) et, si tu les
saisis, tes données de naissance sont enregistrés uniquement dans le stockage de l’app sur
ton téléphone. Ils ne nous parviennent pas. Les textes comme les horoscopes, les articles et
les pages juridiques sont chargés depuis notre serveur ; le serveur voit ton adresse IP et la
page demandée, comme pour toute visite du site (journaux du serveur, supprimés après 14 jours).

**X.2 Compte et connexion.** Si tu crées un compte ou te connectes, l’app utilise le même
compte que le site. Nous traitons ton adresse e-mail, un nom d’affichage facultatif, ton
mot de passe (stocké uniquement sous forme de hash), ta langue et, si tu les enregistres, tes
tirages, notes, humeurs et données de naissance (profil astral), afin de fournir le service
(art. 6, par. 1, let. b, RGPD). Ta connexion est conservée dans le stockage sécurisé de
ton appareil (iOS Keychain / Android Keystore). Tu peux aussi te connecter avec Apple ou avec
Google : Apple ou Google confirme alors ton identité et nous transmet ton adresse e-mail (avec
Apple, éventuellement une adresse de relais privée) et, si tu l’autorises, ton nom. Nous
ne recevons d’eux aucun mot de passe. Si tu te connectes avec Apple, nous conservons un jeton
Apple (chiffré) afin de pouvoir révoquer la connexion à Apple lorsque tu supprimes ton compte.

**X.3 Achats dans l’app.** Premium peut être acheté dans l’app sous forme d’abonnement
via l’App Store d’Apple ou Google Play. Le paiement est entièrement traité par Apple ou
Google ; nous ne recevons aucune donnée de paiement ni de carte. Pour gérer les abonnements,
nous faisons appel à RevenueCat (RevenueCat, Inc., États-Unis) en tant que sous-traitant :
RevenueCat reçoit de la boutique les informations d’achat avec notre identifiant de compte
pour toi (pas ton adresse e-mail) et informe notre serveur, qui active Premium dans ton compte
(art. 6, par. 1, let. b, RGPD). RevenueCat peut déduire ton pays de ton adresse IP pour afficher
les prix dans ta devise. Lorsque tu supprimes ton compte, nous demandons aussi à RevenueCat
de supprimer ses données te concernant. Les abonnements se résilient dans tes réglages de
l’App Store ou de Google Play.

**X.4 Rappel quotidien (notifications push).** Le rappel est facultatif et n’est activé que
si tu le choisis ; l’app te demande d’abord l’autorisation. Sans compte, il s’agit
d’une notification locale sur ton appareil. Si tu as ouvert une session et autorisé les
notifications, le jeton push de ton appareil est envoyé à notre serveur avec la plateforme,
la langue, le fuseau horaire et l’heure choisie (ou l’indication qu’aucun rappel n’est
souhaité), afin que nous puissions envoyer le rappel à cette heure ; il est délivré via
Expo (650 Industries, Inc., États-Unis) et Apple Push Notification service ou Firebase Cloud
Messaging (Google). Lorsque tu désactives le rappel, nous cessons de l’envoyer ; le jeton
push est supprimé lorsque tu te déconnectes ou supprimes ton compte (art. 6, par. 1, let. a,
RGPD, consentement ; tu peux le retirer à tout moment dans les réglages de l’app ou de
ton téléphone).

**X.5 Interprétation personnelle par IA.** L’interprétation personnelle d’un tirage
et les textes personnels de « Pour toi » sont rédigés par une IA. Avant la première
interprétation, l’app t’indique ce qui est envoyé et te demande ton consentement. Pour une
interprétation, nous envoyons ta question (si tu en as écrit une), le thème et les cartes
tirées à notre serveur, qui fait rédiger le texte par le modèle Gemini de Google (Google,
en tant que notre sous-traitant) ; pour les textes personnels de « Pour toi », nous utilisons
ton signe solaire, ton signe lunaire et ton ascendant ainsi que les cartes tirées pour toi et,
pour la synthèse, un résumé de tes tirages enregistrés. Aucun nom ni aucune adresse e-mail
n’est envoyé à Google. Une copie de l’interprétation est conservée sur notre serveur
pendant 7 jours afin qu’elle n’ait pas à être rédigée à nouveau ; si tu enregistres
le tirage, l’interprétation est enregistrée avec lui dans ton journal. Base juridique :
ton consentement (art. 6, par. 1, let. a, RGPD), que tu peux retirer à tout moment dans les
réglages de l’app ; sans lui, l’app affiche les significations générales des cartes.

**X.6 Ascendant et recherche de lieu.** Pour calculer ton ascendant, l’app recherche
les coordonnées de ton lieu de naissance : seul le nom du lieu que tu as saisi est envoyé
depuis ton téléphone à OpenStreetMap Nominatim (OpenStreetMap Foundation, Royaume-Uni), et
uniquement lorsque tu touches « Chercher le lieu ». La date, l’heure et les coordonnées
sont ensuite envoyées à notre serveur pour le calcul et n’y sont pas enregistrées, sauf
si tu les enregistres dans ton profil astral.

**X.7 Pas de suivi, pas de publicité.** Les apps ne contiennent ni publicité, ni outils de
mesure d’audience ou de suivi, ni service de rapports de plantage. Nous n’utilisons pas
l’identifiant publicitaire de ton appareil et ne combinons pas les données de l’app avec
des données d’autres entreprises.

**X.8 Liens et partage.** Les liens vers 4mytarot.com ouvrent l’écran correspondant de l’app
lorsqu’elle est installée ; cela se passe sur ton appareil et ne nous envoie rien d’autre
que le chargement du contenu de cette page. Si tu partages un tirage ou une carte sous forme
d’image ou de PDF, l’app crée le fichier sur ton appareil et le transmet à la fonction
de partage de ton téléphone ; nous ne le recevons pas.

**X.9 Suppression de tes données.** Tu peux supprimer à tout moment des tirages
individuels dans le journal. Tu peux supprimer ton compte dans l’app (Réglages
→ Informations du compte → Supprimer le compte) ou sur notre site, à l’adresse
https://4mytarot.com/fr/supprimer-compte/. Cela supprime ton compte, tes tirages, notes, humeurs,
ton profil astral, tes jetons push et les interprétations enregistrées ; nous révoquons
aussi une connexion avec Apple et supprimons tes données chez RevenueCat. Ce que nous devons
conserver (pièces comptables, justificatifs d’achat des boutiques chez Apple ou Google) est
décrit sur cette page. Les données enregistrées uniquement sur ton appareil sont supprimées
lorsque tu désinstalles l’app.

---

## Italiano

### X. Le nostre app per iOS e Android

Le app 4mytarot per iPhone/iPad (App Store) e Android (Google Play) offrono gli stessi contenuti
di 4mytarot.com. Questa sezione spiega cosa cambia nelle app. Tutto il resto della presente
informativa sulla privacy (titolare del trattamento, i tuoi diritti, sicurezza dei dati,
periodo di conservazione) vale anche per le app.

**X.1 Uso senza account.** Puoi usare le app senza account. In questo caso la carta del giorno,
le stese, gli strumenti, il lessico e il tuo diario restano sul tuo dispositivo: le stese
che fai, le tue note e i tuoi stati d’animo, le tue impostazioni (lingua, aspetto, orario
del promemoria) e, se li inserisci, i tuoi dati di nascita vengono salvati solo nella memoria
dell’app sul tuo telefono. Non arrivano a noi. I testi come oroscopi, articoli e pagine legali
vengono caricati dal nostro server; il server vede il tuo indirizzo IP e la pagina richiesta,
come per qualsiasi visita al sito (log del server, cancellati dopo 14 giorni).

**X.2 Account e accesso.** Se crei un account o accedi, l’app usa lo stesso account del
sito. Trattiamo il tuo indirizzo e-mail, un nome visualizzato facoltativo, la tua password
(conservata solo come hash), la tua lingua e, se li salvi, le tue stese, note, stati d’animo
e dati di nascita (profilo astrologico), per fornire il servizio (art. 6, par. 1, lett. b,
GDPR). Il tuo accesso viene conservato nella memoria sicura del tuo dispositivo (iOS Keychain /
Android Keystore). Puoi anche accedere con Apple o con Google: in questo caso Apple o Google
conferma la tua identità e ci trasmette il tuo indirizzo e-mail (con Apple, eventualmente
un indirizzo di inoltro privato) e, se lo consenti, il tuo nome. Da loro non riceviamo alcuna
password. Se accedi con Apple, conserviamo un token Apple (crittografato) per poter revocare
il collegamento con Apple quando elimini il tuo account.

**X.3 Acquisti nell’app.** Premium può essere acquistato nell’app come abbonamento tramite
l’App Store di Apple o Google Play. Il pagamento è gestito interamente da Apple o Google;
non riceviamo dati di pagamento né della carta. Per gestire gli abbonamenti ci avvaliamo
di RevenueCat (RevenueCat, Inc., Stati Uniti) come responsabile del trattamento: RevenueCat
riceve dallo store le informazioni sull’acquisto insieme al nostro ID account che ti riguarda
(non il tuo indirizzo e-mail) e informa il nostro server, che sblocca Premium nel tuo account
(art. 6, par. 1, lett. b, GDPR). RevenueCat può ricavare il tuo paese dal tuo indirizzo IP per
mostrare i prezzi nella tua valuta. Quando elimini il tuo account, chiediamo anche a RevenueCat
di cancellare i dati che conserva su di te. Gli abbonamenti si disdicono nelle impostazioni
dell’App Store o di Google Play.

**X.4 Promemoria giornaliero (notifiche push).** Il promemoria è facoltativo e viene attivato
solo se lo scegli; l’app ti chiede prima l’autorizzazione. Senza account è una notifica
locale sul tuo dispositivo. Se hai effettuato l’accesso e hai consentito le notifiche,
il token push del tuo dispositivo viene inviato al nostro server insieme a piattaforma,
lingua, fuso orario e orario scelto (o all’indicazione che non desideri alcun promemoria),
così che possiamo inviare il promemoria a quell’ora; viene recapitato tramite Expo (650
Industries, Inc., Stati Uniti) e Apple Push Notification service o Firebase Cloud Messaging
(Google). Quando disattivi il promemoria, smettiamo di inviarlo; il token push viene cancellato
quando esci dall’account o elimini il tuo account (art. 6, par. 1, lett. a, GDPR, consenso;
puoi revocarlo in qualsiasi momento nelle impostazioni dell’app o del tuo telefono).

**X.5 Interpretazione personale con IA.** L’interpretazione personale di una stesa e i testi
personali in «Per te» sono scritti da un’IA. Prima della tua prima interpretazione l’app ti
spiega cosa viene inviato e ti chiede il consenso. Per un’interpretazione inviamo la tua domanda
(se ne hai scritta una), il tema e le carte estratte al nostro server, che fa scrivere il testo
al modello Gemini di Google (Google, in qualità di nostro responsabile del trattamento); per i
testi personali in «Per te» usiamo il tuo segno solare, il tuo segno lunare e il tuo ascendente
e le carte estratte per te, oltre, per la sintesi, a un riepilogo delle tue stese salvate. A
Google non vengono inviati né nomi né indirizzi e-mail. Una copia dell’interpretazione
viene conservata sul nostro server per 7 giorni, così da non doverla scrivere di nuovo; se
salvi la stesa, l’interpretazione viene salvata insieme a essa nel tuo diario. Base giuridica:
il tuo consenso (art. 6, par. 1, lett. a, GDPR), che puoi revocare in qualsiasi momento nelle
impostazioni dell’app; senza di esso, l’app mostra i significati generali delle carte.

**X.6 Ascendente e ricerca del luogo.** Per calcolare il tuo ascendente, l’app cerca le
coordinate del tuo luogo di nascita: dal tuo telefono viene inviato a OpenStreetMap Nominatim
(OpenStreetMap Foundation, Regno Unito) solo il nome del luogo che hai digitato, e solo quando
tocchi «Cerca il luogo». Data, ora e coordinate vengono poi inviate al nostro server per il
calcolo e non vi vengono conservate, a meno che tu non le salvi nel tuo profilo astrologico.

**X.7 Nessun tracciamento, nessuna pubblicità.** Le app non contengono pubblicità, strumenti
di analisi o di tracciamento né servizi di segnalazione degli arresti anomali. Non usiamo l’ID
pubblicitario del tuo dispositivo e non combiniamo i dati dell’app con dati di altre aziende.

**X.8 Link e condivisione.** I link a 4mytarot.com aprono la schermata corrispondente dell’app,
se è installata; questo avviene sul tuo dispositivo e non ci invia nulla oltre al caricamento
del contenuto di quella pagina. Se condividi una stesa o una carta come immagine o PDF, l’app
crea il file sul tuo dispositivo e lo passa alla funzione di condivisione del tuo telefono;
noi non lo riceviamo.

**X.9 Eliminazione dei tuoi dati.** Puoi eliminare in qualsiasi momento singole stese nel
diario. Puoi eliminare il tuo account nell’app (Impostazioni → Informazioni account →
Elimina account) o sul nostro sito, all’indirizzo https://4mytarot.com/it/elimina-account/. In
questo modo vengono cancellati il tuo account, le tue stese, note, stati d’animo, il tuo profilo
astrologico, i tuoi token push e le interpretazioni salvate; inoltre revochiamo un accesso con
Apple e cancelliamo i tuoi dati presso RevenueCat. Ciò che dobbiamo conservare (documenti
contabili, registrazioni degli acquisti negli store presso Apple o Google) è descritto in
quella pagina. I dati salvati solo sul tuo dispositivo vengono rimossi quando disinstalli l’app.

---

## Türkçe

### X. iOS ve Android Uygulamalarımız

iPhone/iPad (App Store) ve Android (Google Play) için 4mytarot uygulamaları, 4mytarot.com
ile aynı içerikleri sunar. Bu bölüm, uygulamalarda neyin farklı olduğunu açıklar. Bu
gizlilik politikasındaki diğer her şey (sorumlu kuruluş, hakların, veri güvenliği,
saklama süresi) uygulamalar için de geçerlidir.

**X.1 Hesap olmadan kullanım.** Uygulamaları hesap olmadan kullanabilirsin. Bu durumda
günün kartı, açılımlar, araçlar, sözlük ve günlüğün cihazında kalır: Çektiğin
açılımlar, notların ve ruh hâllerin, ayarların (dil, görünüm, hatırlatma saati) ve
girersen doğum bilgilerin yalnızca telefonundaki uygulama depolama alanında saklanır. Bize
ulaşmazlar. Burç yorumları, makaleler ve yasal sayfalar gibi metinler sunucumuzdan yüklenir;
sunucu, web sitesine yapılan her ziyarette olduğu gibi IP adresini ve istenen sayfayı görür
(sunucu kayıtları, 14 gün sonra silinir).

**X.2 Hesap ve oturum açma.** Bir hesap oluşturursan veya oturum açarsan, uygulama web sitesiyle
aynı hesabı kullanır. Hizmeti sunmak için e-posta adresini, isteğe bağlı bir görünen adı,
şifreni (yalnızca hash olarak saklanır), dilini ve kaydedersen açılımlarını, notlarını,
ruh hâllerini ve doğum bilgilerini (astro profil) işleriz (GDPR md. 6/1-b). Oturumun,
cihazının güvenli depolama alanında tutulur (iOS Keychain / Android Keystore). Apple veya
Google ile de oturum açabilirsin: Bu durumda Apple veya Google kimliğini doğrular ve bize
e-posta adresini (Apple'da muhtemelen özel bir yönlendirme adresi) ve izin verirsen adını
iletir. Onlardan hiçbir şifre almayız. Apple ile oturum açarsan, hesabını sildiğinde
Apple ile bağlantıyı iptal edebilmek için bir Apple token'ı (şifrelenmiş olarak) saklarız.

**X.3 Uygulama içi satın almalar.** Premium, uygulamada Apple'ın App Store'u veya Google Play
üzerinden abonelik olarak satın alınabilir. Ödeme tamamen Apple veya Google tarafından
yürütülür; hiçbir ödeme veya kart bilgisi almayız. Abonelikleri yönetmek için veri
işleyen olarak RevenueCat'i (RevenueCat, Inc., ABD) kullanıyoruz: RevenueCat, satın alma
bilgilerini mağazadan, senin için kullandığımız hesap kimliğiyle (e-posta adresinle
değil) birlikte alır ve hesabında Premium'u etkinleştiren sunucumuzu bilgilendirir (GDPR
md. 6/1-b). RevenueCat, fiyatları senin para biriminde gösterebilmek için IP adresinden
ülkeni çıkarabilir. Hesabını sildiğinde, RevenueCat'ten de seninle ilgili kaydını
silmesini isteriz. Abonelikler, App Store veya Google Play ayarlarından iptal edilir.

**X.4 Günlük hatırlatma (push bildirimleri).** Hatırlatma isteğe bağlıdır ve yalnızca
sen seçersen açılır; uygulama önce izin ister. Hesap olmadan, cihazında yerel bir
bildirimdir. Oturum açtıysan ve bildirimlere izin verdiysen, hatırlatmayı seçilen saatte
gönderebilmemiz için cihazının push token'ı platform, dil, saat dilimi ve seçilen saatle
(veya hatırlatma istenmediği bilgisiyle) birlikte sunucumuza gönderilir; hatırlatma Expo (650
Industries, Inc., ABD) ve Apple Push Notification service veya Firebase Cloud Messaging (Google)
üzerinden iletilir. Hatırlatmayı kapattığında göndermeyi bırakırız; push token'ı,
oturumu kapattığında veya hesabını sildiğinde silinir (GDPR md. 6/1-a, rıza; rızanı
istediğin zaman uygulamanın ayarlarından veya telefonunun ayarlarından geri alabilirsin).

**X.5 Kişisel yapay zekâ yorumu.** Bir açılımın kişisel yorumu ve “Sana özel”
sekmesindeki kişisel metinler yapay zekâ tarafından yazılır. İlk yorumdan önce uygulama
sana neyin gönderildiğini söyler ve onayını ister. Bir yorum için sorunu (yazdıysan),
konuyu ve çekilen kartları sunucumuza göndeririz; sunucumuz metni Google'ın Gemini modeline
yazdırır (Google, veri işleyenimiz olarak). “Sana özel” sekmesindeki kişisel metinler
için güneş burcunu, ay burcunu ve yükselen burcunu, senin için çekilen kartları ve
sentez için de kaydettiğin açılımların bir özetini kullanırız. Google'a hiçbir ad
veya e-posta adresi gönderilmez. Yorumun bir kopyası, yeniden yazılması gerekmesin diye 7
gün boyunca sunucumuzda tutulur; açılımı kaydedersen yorum, onunla birlikte günlüğünde
saklanır. Hukuki dayanak: rızan (GDPR md. 6/1-a); rızanı istediğin zaman uygulamanın
ayarlarından geri alabilirsin. Rıza olmadan uygulama, kartların genel anlamlarını gösterir.

**X.6 Yükselen burç ve yer arama.** Yükselen burcunu hesaplamak için uygulama doğum yerinin
koordinatlarını arar: Telefonundan OpenStreetMap Nominatim'e (OpenStreetMap Foundation,
Birleşik Krallık) yalnızca yazdığın yer adı gönderilir, o da yalnızca “Yeri bul”
düğmesine dokunduğunda. Ardından tarih, saat ve koordinatlar hesaplama için sunucumuza
gönderilir ve astro profiline kaydetmediğin sürece orada saklanmaz.

**X.7 Takip yok, reklam yok.** Uygulamalarda reklam, analiz veya takip aracı ve çökme
raporlama hizmeti bulunmaz. Cihazının reklam kimliğini kullanmayız ve uygulama verilerini
başka şirketlerin verileriyle birleştirmeyiz.

**X.8 Bağlantılar ve paylaşım.** 4mytarot.com bağlantıları, uygulama yüklüyse
uygulamanın ilgili ekranını açar; bu, cihazında gerçekleşir ve bize o sayfanın
içeriğinin yüklenmesi dışında hiçbir şey göndermez. Bir açılımı veya kartı resim
ya da PDF olarak paylaşırsan, uygulama dosyayı cihazında oluşturur ve telefonunun paylaşım
işlevine iletir; dosya bize ulaşmaz.

**X.9 Verilerini silme.** Günlükteki açılımları tek tek istediğin zaman
silebilirsin. Hesabını uygulamada (Ayarlar → Hesap Bilgileri → Hesabı sil) veya web
sitemizde https://4mytarot.com/tr/hesap-silme/ adresinden silebilirsin. Böylece hesabın,
açılımların, notların, ruh hâllerin, astro profilin, push token'ların ve saklanan yorumlar
silinir; ayrıca Apple ile oturum açma bağlantısını iptal eder ve RevenueCat'teki kaydını
sileriz. Saklamak zorunda olduklarımız (muhasebe kayıtları, Apple veya Google'daki mağaza
satın alma kayıtları) o sayfada açıklanmıştır. Yalnızca cihazında saklanan veriler,
uygulamayı kaldırdığında silinir.
