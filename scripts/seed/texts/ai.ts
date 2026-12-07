/**
 * A stand-in for the Gemini call of the personal-content generators. It answers each
 * generator's real prompt in the exact format its parser expects (labels / JSON), with
 * hand-written German and English texts. The generators themselves (card draws, scores,
 * period fields, v1 row shape) run unchanged, so the stored documents are exactly what
 * the app would have produced.
 */
import { tarotDeck } from '../../../src/core/data/tarotDeck'
import { getCardName } from '../../../src/features/personal/generators/dailyTarotAstroFusion'
import type { AiChat, AiRequest } from '../../../src/features/personal/generators/types'
import type { Locale } from '../../../src/routes/locales'

export const DEMO_MODEL = 'gemini-2.5-flash'

type Lang = 'de' | 'en'
const langOf = (l: Locale): Lang => (l === 'de' ? 'de' : 'en')
const at = <T>(list: T[], slot: number) => list[((slot % list.length) + list.length) % list.length]

// ---- Daily horoscope ------------------------------------------------------------------

const DAILY: Record<Lang, { theme: string; challenges: string; opportunities: string; advice: string }[]> = {
  de: [
    {
      theme: 'Heute geht es darum, deinem ersten Impuls zu vertrauen und ihn trotzdem mit Feingefühl umzusetzen. Deine Energie ist hoch, und ein Gespräch, das du lange vor dir hergeschoben hast, will endlich geführt werden.',
      challenges: 'Ungeduld kann dich dazu verleiten, Dinge zu schnell zu entscheiden. Achte darauf, dass du anderen genug Raum lässt, ihre Sicht zu schildern. Nicht jede Verzögerung ist ein Hindernis.',
      opportunities: 'Deine Offenheit wirkt heute ansteckend. Wenn du ehrlich sagst, was du dir wünschst, erhältst du überraschend viel Unterstützung – besonders von Menschen, mit denen du zuletzt weniger Kontakt hattest.',
      advice: 'Formuliere eine klare Bitte, statt zu hoffen, dass andere sie erraten. Und gönn dir am Abend zehn Minuten Stille, um den Tag nachklingen zu lassen.',
    },
    {
      theme: 'Der Tag lädt dich ein, das Tempo herauszunehmen und genauer hinzuspüren. Was sich in den letzten Tagen leise angekündigt hat, wird nun deutlicher – vor allem in deinen Beziehungen.',
      challenges: 'Du nimmst Stimmungen anderer heute besonders stark auf. Pass auf, dass du nicht Verantwortung für Gefühle übernimmst, die nicht deine sind. Ein Nein ist manchmal die freundlichste Antwort.',
      opportunities: 'Kreative Ideen fließen leichter als sonst. Ein Spaziergang, Musik oder ein paar Zeilen im Tagebuch können eine Lösung hervorbringen, nach der du schon länger suchst.',
      advice: 'Plane heute bewusst eine Pause ohne Bildschirm ein. Die Antwort, die du suchst, zeigt sich eher in der Ruhe als im Grübeln.',
    },
    {
      theme: 'Heute stehen Klarheit und Ordnung im Vordergrund. Ein kleiner Schritt, den du jetzt gehst, schafft Platz für etwas Größeres, das sich in den kommenden Wochen entwickeln möchte.',
      challenges: 'Perfektionismus könnte dich bremsen. Du musst nicht alles auf einmal lösen – und nicht jede Aufgabe verdient dieselbe Sorgfalt. Erlaube dir, auch einmal „gut genug“ abzugeben.',
      opportunities: 'Organisatorisches gelingt dir mühelos. Nutze den Tag, um liegengebliebene Mails, Rechnungen oder Absprachen zu erledigen. Das Gefühl von Leichtigkeit danach trägt dich weit.',
      advice: 'Schreibe drei Dinge auf, die du heute abschließen willst, und streiche sie mit Genuss durch. Alles Weitere darf bis morgen warten.',
    },
    {
      theme: 'Begegnungen bringen heute frischen Wind. Ein Austausch – vielleicht ganz zufällig – erinnert dich daran, was dir wirklich wichtig ist und wofür du deine Energie einsetzen möchtest.',
      challenges: 'Achte darauf, dich nicht zu verzetteln. Viele Einladungen und Möglichkeiten klingen verlockend, doch nicht alle passen zu deinem eigentlichen Ziel.',
      opportunities: 'Dein Charme öffnet Türen. Wenn du eine Idee vorstellen oder ein Anliegen vorbringen möchtest, ist heute ein günstiger Tag, um Verbündete zu gewinnen.',
      advice: 'Sag heute zu einer Sache bewusst Ja und zu einer anderen bewusst Nein. So bleibt deine Energie bei dem, was dich wirklich nährt.',
    },
    {
      theme: 'Gefühle, die du länger beiseitegeschoben hast, melden sich zu Wort. Das ist kein Rückschritt, sondern eine Einladung, ehrlich zu dir selbst zu sein und etwas Altes loszulassen.',
      challenges: 'Vielleicht reagierst du empfindlicher als sonst auf Kritik. Nimm dir Zeit, bevor du antwortest, und unterscheide zwischen dem, was gesagt wurde, und dem, was du gehört hast.',
      opportunities: 'Heilung geschieht heute in kleinen Gesten: eine Entschuldigung, ein Danke, eine Umarmung. Du kannst eine Beziehung spürbar entspannen, wenn du den ersten Schritt machst.',
      advice: 'Schreibe einen Brief an dich selbst, den du nicht abschicken musst. Was du zu Papier bringst, verliert an Schwere.',
    },
    {
      theme: 'Heute darfst du dich zeigen. Deine Ideen und deine Persönlichkeit wollen gesehen werden – im Beruf ebenso wie im Freundeskreis. Mut wird belohnt, wenn er von Herzen kommt.',
      challenges: 'Der Wunsch nach Anerkennung kann dich dazu bringen, mehr zu versprechen, als du halten möchtest. Prüfe, ob deine Zusagen wirklich zu deinem Kalender und deiner Kraft passen.',
      opportunities: 'Eine Gelegenheit, dich weiterzuentwickeln, liegt näher, als du denkst. Ein Kurs, ein Gespräch mit einer Mentorin oder ein neues Projekt könnten jetzt genau richtig sein.',
      advice: 'Erzähle heute jemandem von einem Ziel, das dir am Herzen liegt. Ausgesprochene Wünsche gewinnen an Kraft.',
    },
    {
      theme: 'Der Tag steht im Zeichen von Erdung und Selbstfürsorge. Nach intensiven Tagen braucht dein System Ruhe, gutes Essen und Zeit in der Natur, um wieder in Balance zu kommen.',
      challenges: 'Ein schlechtes Gewissen könnte dich antreiben, trotzdem „produktiv“ zu sein. Erinnere dich daran, dass Erholung keine verlorene Zeit ist, sondern die Grundlage für alles Weitere.',
      opportunities: 'Kleine Rituale wirken heute besonders stark: eine Tasse Tee in Ruhe, eine Tageskarte, ein bewusster Atemzug am offenen Fenster. Du spürst schnell, wie sich innere Anspannung löst.',
      advice: 'Geh heute ohne Ziel spazieren und lass dein Handy zu Hause. Dein Körper weiß oft früher als dein Kopf, was dir guttut.',
    },
  ],
  en: [
    {
      theme: 'Today is about trusting your enthusiasm while staying grounded in what is realistic. A plan you have been playing with is ready for its first concrete step.',
      challenges: 'Restlessness may tempt you to start three things at once. Choose one priority and give it your full attention before you move on.',
      opportunities: 'Your honesty opens doors. A frank conversation – at work or at home – can clear the air and bring you closer to someone whose support matters.',
      advice: 'Write down the one thing that would make today feel successful and do it before lunch. Then let the rest of the day be lighter.',
    },
    {
      theme: 'A quieter, more reflective energy shapes your day. You are invited to listen to what your body and your feelings have been trying to tell you.',
      challenges: 'You may feel pulled between other people’s expectations and your own needs. Notice where you say yes out of habit rather than conviction.',
      opportunities: 'Creative or spiritual practices are especially rewarding today. Even a few minutes of journaling or drawing a single tarot card can bring surprising clarity.',
      advice: 'Give yourself a proper break without screens this afternoon. The answer you are looking for is more likely to arrive in stillness.',
    },
  ],
}

// ---- Morning impulse ------------------------------------------------------------------

const MORNING: Record<Lang, { message: string; focus: string; affirmation: string }[]> = {
  de: [
    { message: 'Dieser Morgen gehört dir. Bevor die Welt nach dir ruft, nimm dir einen Atemzug lang Zeit für die Frage, wie du dich heute fühlen möchtest. Alles Weitere darf sich daran ausrichten.', focus: 'Klarheit', affirmation: 'Ich gehe meinen Tag mit ruhigem Herzen und wachem Blick an.' },
    { message: 'Du musst heute nicht alles schaffen. Wähle eine Sache, die dir wirklich wichtig ist, und schenke ihr deine volle Aufmerksamkeit – der Rest ordnet sich leichter, als du denkst.', focus: 'Fokus', affirmation: 'Ich vertraue darauf, dass ein Schritt nach dem anderen genügt.' },
    { message: 'Etwas in dir ist bereit für einen Neuanfang. Lass die Zweifel von gestern dort, wo sie hingehören, und begegne dem Tag mit Neugier statt mit Erwartungen.', focus: 'Mut', affirmation: 'Ich bin offen für das Neue, das heute zu mir kommen möchte.' },
    { message: 'Sei heute freundlich zu dir – besonders dann, wenn etwas nicht nach Plan läuft. Deine Sanftheit ist keine Schwäche, sondern die Quelle deiner Kraft.', focus: 'Sanftheit', affirmation: 'Ich behandle mich selbst so liebevoll, wie ich andere behandle.' },
    { message: 'Deine Intuition ist heute besonders wach. Achte auf kleine Zeichen: ein Lied, ein Satz, ein Gefühl im Bauch. Sie zeigen dir den Weg, wenn du ihnen Raum gibst.', focus: 'Vertrauen', affirmation: 'Ich höre auf meine innere Stimme und folge ihr mit Zuversicht.' },
    { message: 'Der Tag lädt dich ein, Verbindung zu suchen. Ein ehrliches Wort, ein Lächeln oder eine Nachricht an jemanden, an den du lange gedacht hast, kann heute viel bewegen.', focus: 'Verbundenheit', affirmation: 'Ich öffne mein Herz für echte Begegnungen.' },
    { message: 'Atme tief ein und spüre den Boden unter deinen Füßen. Du stehst sicherer, als es sich manchmal anfühlt – und von hier aus kannst du heute gelassen handeln.', focus: 'Erdung', affirmation: 'Ich bin geerdet, geschützt und bereit für diesen Tag.' },
  ],
  en: [
    { message: 'This morning is a fresh page. Before the day starts asking things of you, take one slow breath and decide how you want to feel – then let your choices follow that feeling.', focus: 'Intention', affirmation: 'I meet this day with a calm mind and an open heart.' },
    { message: 'You do not have to carry everything today. Pick the one task that truly matters, give it your best attention and trust that the rest will find its place.', focus: 'Focus', affirmation: 'One step at a time is enough for me today.' },
  ],
}

// ---- Life-area horoscope (today) ------------------------------------------------------

const LIFE_AREA: Record<Lang, Record<string, { theme: string; current_energy: string; opportunities: string; challenges: string; advice: string }>> = {
  de: {
    love: {
      theme: 'In der Liebe zählt heute Ehrlichkeit mehr als Perfektion.',
      current_energy: 'Die Energie ist warm und gesprächsbereit. Gefühle, die sonst unausgesprochen bleiben, finden heute leichter Worte. Singles spüren eine neue Offenheit für Begegnungen.',
      opportunities: 'Ein kleines Zeichen der Zuneigung – eine Nachricht, ein gemeinsames Essen – stärkt die Verbindung spürbar. Wer frei ist, kann bei einem spontanen Treffen jemanden kennenlernen, der überrascht.',
      challenges: 'Vermeide es, alte Verletzungen in ein aktuelles Gespräch zu tragen. Bleib beim Heute.',
      advice: 'Sag deinem Gegenüber heute konkret, was du an ihm oder ihr schätzt.',
    },
    career: {
      theme: 'Beruflich ist heute ein guter Tag, um Sichtbarkeit zu zeigen.',
      current_energy: 'Dein Durchsetzungsvermögen ist stark, und du denkst schnell. Aufgaben, die Initiative verlangen, gehen dir leicht von der Hand. Im Team bist du heute die treibende Kraft.',
      opportunities: 'Eine Idee, die du einbringst, findet Gehör. Nutze ein Meeting oder eine Mail, um einen Vorschlag zu platzieren, der dir schon länger am Herzen liegt.',
      challenges: 'Ungeduld mit langsameren Kolleginnen und Kollegen kann Reibung erzeugen.',
      advice: 'Bereite deinen wichtigsten Termin mit drei klaren Kernaussagen vor.',
    },
    finance: {
      theme: 'Finanziell lohnt sich heute ein nüchterner Blick auf deine Gewohnheiten.',
      current_energy: 'Die Energie unterstützt Planung und Struktur. Du erkennst, wo kleine Ausgaben sich summieren und wo du mit wenig Aufwand mehr Spielraum gewinnst.',
      opportunities: 'Ein Abo kündigen, einen Sparplan anpassen oder eine offene Rechnung stellen – heute fällt es dir leichter als sonst, solche Dinge anzupacken.',
      challenges: 'Frustkäufe könnten verlockend wirken, wenn der Tag anstrengend wird.',
      advice: 'Warte mit größeren Anschaffungen 48 Stunden und prüfe dann, ob der Wunsch bleibt.',
    },
    health: {
      theme: 'Dein Körper wünscht sich heute Bewegung und Ruhe in gutem Wechsel.',
      current_energy: 'Du hast viel Antrieb, neigst aber dazu, Signale von Müdigkeit zu überhören. Dein Nervensystem freut sich über klare Pausen und frische Luft.',
      opportunities: 'Ein zügiger Spaziergang, Yoga oder ein paar Minuten bewusstes Atmen bringen dich schnell in deine Mitte. Auch früh schlafen zu gehen wirkt heute Wunder.',
      challenges: 'Zu viel Kaffee und zu wenig Wasser könnten dich nachmittags ausbremsen.',
      advice: 'Stell dir einen Wecker für drei kurze Bewegungspausen über den Tag verteilt.',
    },
  },
  en: {
    love: {
      theme: 'In love, honesty matters more than perfection today.',
      current_energy: 'The energy is warm and talkative. Feelings that usually stay unspoken find words more easily, and singles feel a new openness to meeting someone.',
      opportunities: 'A small gesture – a message, a shared meal – noticeably strengthens your bond.',
      challenges: 'Avoid bringing old hurts into today’s conversation.',
      advice: 'Tell your partner one specific thing you appreciate about them.',
    },
    career: {
      theme: 'Professionally, today is a good day to be visible.',
      current_energy: 'You think quickly and act decisively; tasks that need initiative come easily.',
      opportunities: 'An idea you share is likely to be heard – use a meeting to put it forward.',
      challenges: 'Impatience with slower colleagues could cause friction.',
      advice: 'Prepare your most important meeting with three clear key points.',
    },
    finance: {
      theme: 'Take a calm, practical look at your spending habits.',
      current_energy: 'The energy supports planning and structure.',
      opportunities: 'Cancel an unused subscription or set up a small savings goal.',
      challenges: 'Comfort shopping may tempt you after a long day.',
      advice: 'Wait 48 hours before any larger purchase.',
    },
    health: {
      theme: 'Your body asks for a healthy rhythm of movement and rest.',
      current_energy: 'You have plenty of drive but may ignore signs of tiredness.',
      opportunities: 'A brisk walk or a few minutes of conscious breathing quickly re-centres you.',
      challenges: 'Too much coffee and too little water could slow you down.',
      advice: 'Set reminders for three short movement breaks today.',
    },
  },
}

// ---- Weekly horoscope / weekly energy --------------------------------------------------

const WEEKLY_HOROSCOPE: Record<Lang, string[]> = {
  de: [
    `THEMA: Diese Woche steht im Zeichen von Neuausrichtung. Du spürst deutlich, welche Verpflichtungen dich nähren und welche dich nur noch Kraft kosten. Es ist eine gute Zeit, Prioritäten neu zu sortieren.
HERAUSFORDERUNGEN: Dein Wunsch, schnell Ergebnisse zu sehen, trifft auf Menschen, die mehr Zeit brauchen. Das kann Spannungen erzeugen, besonders zur Wochenmitte. Achte darauf, deine Ungeduld nicht an denen auszulassen, die dir nahestehen. Ein klärendes Gespräch wirkt besser als stiller Groll.
CHANCEN: Deine Begeisterung steckt andere an. Projekte, die du jetzt anstößt, gewinnen schnell Unterstützer. Auch im Privaten entsteht Nähe, wenn du ehrlich zeigst, was dich bewegt. Ein Wochenende in der Natur schenkt dir neue Ideen.
RATSCHLAG: Plane bewusst zwei Abende ohne Termine ein. In der Ruhe sortiert sich, was im Trubel des Alltags untergeht.
GÜNSTIGE_TAGE: Dienstag, Freitag
FOKUS: Kommunikation, Selbstfürsorge`,
    `THEMA: Eine sanftere, nach innen gerichtete Woche liegt vor dir. Gefühle und Träume werden lebhafter und zeigen dir, was du dir eigentlich wünschst. Vertraue diesen Bildern.
HERAUSFORDERUNGEN: Du könntest dazu neigen, dich zu sehr nach anderen zu richten. Wenn du ständig vermittelst, bleibt deine eigene Stimme auf der Strecke. Am Donnerstag lohnt es sich, eine klare Grenze zu ziehen. Es ist in Ordnung, nicht für alle verfügbar zu sein.
CHANCEN: Kreative Vorhaben gedeihen. Ob du malst, schreibst, kochst oder deine Wohnung neu gestaltest – alles, was du mit Hingabe tust, gibt dir Energie zurück. Eine Freundschaft kann sich in dieser Woche vertiefen.
RATSCHLAG: Führe ein kleines Traumtagebuch. Die Bilder der Nacht enthalten Hinweise, die dein Verstand tagsüber übersieht.
GÜNSTIGE_TAGE: Montag, Mittwoch, Sonntag
FOKUS: Kreativität, Beziehungen`,
  ],
  en: [
    `THEME: This week is about realigning with what truly matters. You will notice clearly which commitments energise you and which only drain you.
CHALLENGES: Your wish for quick results may clash with people who need more time. Try not to let impatience spill over onto those closest to you.
OPPORTUNITIES: Your enthusiasm is contagious. Projects you start now quickly attract supporters, and honest conversations bring you closer to the people you love.
ADVICE: Keep two evenings free of plans. Stillness will sort out what everyday noise hides.
LUCKY_DAYS: Tuesday, Friday
FOCUS: Communication, self-care`,
  ],
}

const WEEKLY_ENERGY_DE = [
  (card: string) => `ÜBERBLICK: Die Woche beginnt ruhig und baut sich bis zum Donnerstag zu einem echten Kraftzentrum auf. Du hast die Chance, ein Thema abzuschließen, das dich seit Wochen begleitet. Zum Wochenende hin wird die Energie weicher und lädt zu Begegnungen und Erholung ein. Plane anspruchsvolle Aufgaben in die Wochenmitte und gönne dir am Sonntag bewusst Leerlauf.
AKTIONSTAGE: Dienstag: ideal für klärende Gespräche
Donnerstag: perfekt, um ein neues Projekt anzustoßen
Freitag: gut für Netzwerken und Verabredungen
RUHETAGE: Montag: sanfter Start, kein Druck
Sonntag: Zeit für Rückzug und Reflexion
FOKUSBEREICH: Diese Woche lohnt es sich, deine Energie in eine einzige Herzensangelegenheit zu bündeln, statt sie auf viele Baustellen zu verteilen.
TAGESWERTE: Mo:58:Ankommen|Di:74:Gesprächig|Mi:79:Konzentriert|Do:88:Kraftvoll|Fr:76:Gesellig|Sa:64:Entspannt|So:52:Besinnlich
TAROTKARTE: ${card} ist dein Leitmotiv dieser Woche. Die Karte erinnert dich daran, dass du nicht alles kontrollieren musst, um voranzukommen. Lass dich von ihrer Energie tragen, wenn du an einem Punkt zögerst.`,
  (card: string) => `ÜBERBLICK: Eine Woche mit wechselnden Gezeiten: Phasen hoher Konzentration wechseln sich mit Momenten ab, in denen du eher nach innen gehst. Das ist kein Widerspruch, sondern ein gesunder Rhythmus. Wenn du ihm folgst, erreichst du mehr, als wenn du dich durchgehend antreibst. Vor allem am Mittwoch bieten sich wichtige Weichenstellungen an.
AKTIONSTAGE: Mittwoch: stark für Entscheidungen und Verhandlungen
Samstag: wunderbar für kreative Projekte und Ausflüge
RUHETAGE: Dienstag: Energie sammeln, wenig Termine
FOKUSBEREICH: Im Mittelpunkt steht dein Umgang mit Grenzen – wo darfst du großzügiger sein, und wo ist ein klares Nein überfällig?
TAGESWERTE: Mo:66:Wach|Di:54:Ruhig|Mi:86:Entschlossen|Do:72:Produktiv|Fr:69:Offen|Sa:81:Kreativ|So:57:Erholsam
TAROTKARTE: ${card} begleitet dich als Fokuskarte und lädt dich ein, ehrlich hinzuschauen, was du wirklich willst. Nimm dir einen Abend, um ihre Symbolik zu betrachten und eine Frage an die Woche zu formulieren.`,
]

// ---- Weekly impulse / monthly message ----------------------------------------------------

const WEEKLY_IMPULSE: Record<Lang, ((card: string, reversed: boolean) => { message: string; impulse: string })[]> = {
  de: [
    (c, r) => ({ message: `${c}${r ? ' erscheint umgekehrt und' : ''} lädt dich diese Woche ein, in deinen Beziehungen ehrlicher zu werden – zuerst mit dir selbst. Welche Erwartung trägst du an andere heran, die du dir eigentlich selbst erfüllen könntest? Liebe beginnt dort, wo du dich nicht mehr verbiegst.`, impulse: 'Nimm dir einen Abend und schreibe auf, was du in einer Partnerschaft wirklich brauchst. Teile einen Punkt davon mit einem Menschen, dem du vertraust.' }),
    (c, r) => ({ message: `Mit ${c}${r ? ' in umgekehrter Lage' : ''} rückt die Frage in den Vordergrund, wie viel Nähe dir guttut. Vielleicht spürst du den Wunsch nach mehr Verbundenheit, vielleicht nach mehr Raum. Beides ist erlaubt – wichtig ist, dass du es aussprichst.`, impulse: 'Plane in dieser Woche eine bewusste Zeit zu zweit ohne Handy – oder, wenn du Single bist, ein Date mit dir selbst.' }),
    (c, r) => ({ message: `${c} spricht diese Woche von Mut im Herzen. ${r ? 'Umgekehrt zeigt die Karte, dass alte Ängste dich noch zurückhalten.' : 'Die Karte ermutigt dich, deine Gefühle zu zeigen, auch wenn das verletzlich macht.'} Wahre Nähe entsteht nicht durch Perfektion, sondern durch Echtheit.`, impulse: 'Sag einem Menschen in dieser Woche etwas Liebevolles, das du schon lange denkst, aber nie ausgesprochen hast.' }),
    (c, r) => ({ message: `Die Energie von ${c}${r ? ' (umgekehrt)' : ''} erinnert dich daran, dass Selbstliebe kein Luxus ist. Wenn du gut für dich sorgst, kannst du dich in Beziehungen freier und großzügiger zeigen. Achte darauf, wo du dich aus Gewohnheit zurückstellst.`, impulse: 'Reserviere dir zwei feste Termine nur für dich – und behandle sie so verbindlich wie ein Treffen mit einem lieben Menschen.' }),
    (c, r) => ({ message: `${c} zeigt dir${r ? ', in umgekehrter Lage,' : ''} eine Phase des Loslassens. Vielleicht verabschiedest du dich von einer Vorstellung, wie Liebe auszusehen hat. Was dann frei wird, ist Platz für eine Verbindung, die wirklich zu dir passt.`, impulse: 'Räume einen Gegenstand weg, der dich an eine vergangene Beziehung bindet, und spüre bewusst, wie sich der Raum verändert.' }),
    (c, r) => ({ message: `Diese Woche steht ${c}${r ? ' umgekehrt' : ''} für Ausgleich zwischen Geben und Nehmen. Bemerkst du, wo das Gleichgewicht in deinen Beziehungen gerade kippt? Kleine Korrekturen genügen oft, um wieder in Harmonie zu kommen.`, impulse: 'Bitte in dieser Woche einmal bewusst um Unterstützung, statt alles allein zu stemmen.' }),
    (c, r) => ({ message: `${c} bringt eine verspielte, leichte Energie in deine Woche${r ? ', auch wenn sie umgekehrt noch etwas gebremst wirkt' : ''}. Erlaube dir, Liebe nicht immer so ernst zu nehmen. Lachen, Neugier und gemeinsame Abenteuer verbinden oft tiefer als lange Gespräche.`, impulse: 'Schlage etwas Ungewöhnliches vor: einen Tanzkurs, ein Picknick im Herbstlaub oder einen spontanen Ausflug.' }),
    (c, r) => ({ message: `Mit ${c}${r ? ' in umgekehrter Lage' : ''} lädt dich die Woche ein, deinem Bauchgefühl in Herzensdingen zu vertrauen. Du weißt oft mehr, als du dir eingestehst. Hör hin, wenn eine leise Stimme dir etwas zuflüstert.`, impulse: 'Ziehe am Sonntagabend eine Karte zu der Frage: „Was braucht mein Herz in der kommenden Woche?“ und notiere deine erste Assoziation.' }),
  ],
  en: [
    (c, r) => ({ message: `${c}${r ? ' appears reversed and' : ''} invites you this week to be more honest in your relationships – starting with yourself. Which expectation do you place on others that you could actually meet yourself?`, impulse: 'Write down three things you truly need from the people closest to you and share one of them this week.' }),
  ],
}

const MONTHLY_MESSAGE_DE = [
  (f: string, c: string) => ({
    message: `${f} prägt diesen Monat als deine Fokuskarte. Sie lädt dich ein, deinem Weg mit mehr Selbstvertrauen zu folgen und Entscheidungen nicht länger aufzuschieben. ${c} zeigt dir zugleich, wo du wachsen darfst: Vielleicht hältst du an einer Sicherheit fest, die dich inzwischen eher einengt als schützt. Wenn du beide Energien zusammenbringst, entsteht eine Zeit, in der du mutig handelst und dabei achtsam mit deinen Gefühlen umgehst.`,
    focus: `Setze dir zu Beginn des Monats ein klares Herzensziel und schreibe es dorthin, wo du es täglich siehst.`,
    challenge: `Frage dich bei jeder größeren Entscheidung: Wähle ich gerade aus Angst oder aus Vertrauen?`,
  }),
  (f: string, c: string) => ({
    message: `Mit ${f} steht dieser Monat unter dem Zeichen von Verbindung. Beziehungen, die dir wichtig sind, bekommen neue Tiefe, wenn du ehrlich zeigst, was in dir vorgeht. ${c} als Herausforderungskarte erinnert dich daran, dass Nähe auch Grenzen braucht. Nicht jede Bitte verdient ein Ja, und nicht jede Stille muss gefüllt werden.`,
    focus: `Verabrede dich in den nächsten zwei Wochen mit einem Menschen, der dir guttut, und sprich über etwas, das dich wirklich bewegt.`,
    challenge: `Übe, freundlich Nein zu sagen – einmal pro Woche ganz bewusst.`,
  }),
  (f: string, c: string) => ({
    message: `${f} bringt Bewegung in deinen Monat. Was lange stillstand, kommt in Fluss, und du spürst neue Lust auf Veränderung. ${c} zeigt die Kehrseite: Ungeduld oder alte Zweifel könnten dich bremsen, gerade wenn es spannend wird. Vertraue darauf, dass du nicht alles sofort wissen musst – der Weg zeigt sich beim Gehen.`,
    focus: `Gehe in diesem Monat einen konkreten ersten Schritt in Richtung des Wunsches, der dich am meisten begeistert.`,
    challenge: `Wenn Zweifel auftauchen, notiere sie und schreibe daneben einen Satz, der dich ermutigt.`,
  }),
  (f: string, c: string) => ({
    message: `In diesem Monat begleitet dich ${f} als Einladung zu innerer Klarheit. Du darfst sortieren, was dir wichtig ist, und dich von Ballast trennen. ${c} fordert dich heraus, dabei nicht zu streng mit dir zu sein. Wachstum geschieht nicht durch Druck, sondern durch Geduld und Freundlichkeit dir selbst gegenüber.`,
    focus: `Miste einen Bereich deines Lebens bewusst aus – einen Schrank, deinen Kalender oder deine Kontaktliste.`,
    challenge: `Ersetze einen kritischen Gedanken über dich jeden Tag durch einen wohlwollenden.`,
  }),
  (f: string, c: string) => ({
    message: `${f} schenkt dir diesen Monat Zugang zu deiner Intuition. Träume, Zufälle und spontane Eingebungen tragen Botschaften, die du ernst nehmen darfst. ${c} lädt dich ein, diese Eingebungen auch umzusetzen, statt sie nur zu bewundern. Spiritualität wird dann lebendig, wenn sie im Alltag sichtbar wird.`,
    focus: `Beginne jeden Morgen mit einer Tageskarte und einem Satz dazu in deinem Notizbuch.`,
    challenge: `Wähle eine Eingebung dieses Monats aus und setze sie innerhalb von drei Tagen in die Tat um.`,
  }),
]

// ---- Monthly outlook --------------------------------------------------------------------

const MONTHLY_OUTLOOK_DE = [
  (month: string) => `ÜBERBLICK: Der ${month} bringt eine Mischung aus Abschluss und Aufbruch. In der ersten Monatshälfte bündelst du deine Kräfte, um Begonnenes zu Ende zu führen – berufliche Projekte ebenso wie offene Gespräche im Privaten. Ab der Monatsmitte öffnet sich ein Fenster für neue Ideen, Begegnungen und Pläne. Deine Intuition ist in diesem Monat ein verlässlicher Kompass, besonders bei Entscheidungen, die dein Herz betreffen. Achte darauf, zwischen all der Aktivität genügend Ruhephasen einzuplanen.
SCHLÜSSELDATEN: 4. ${month}: Guter Tag, um Bilanz zu ziehen und Prioritäten zu setzen
12. ${month}: Offene Gespräche gelingen besonders gut
20. ${month}: Ideal für einen mutigen Neuanfang
27. ${month}: Zeit für Dankbarkeit und Rückschau
HERAUSFORDERUNGEN: Die Versuchung, zu viel gleichzeitig zu wollen, ist groß. Wenn du dich verzettelst, verlierst du den Blick für das Wesentliche. Auch alte Unsicherheiten können sich melden, wenn du Neues wagst.
CHANCEN: Deine Ausstrahlung ist in diesem Monat besonders stark. Menschen kommen auf dich zu, bieten Unterstützung an oder öffnen dir Türen. Kreative und spirituelle Projekte stehen unter einem günstigen Stern.
RATSCHLAG: Wähle für diesen Monat ein Wort, das dich begleiten soll, und schreibe es sichtbar auf. Kehre immer wieder zu diesem Wort zurück, wenn du dich zwischen zu vielen Möglichkeiten verlierst.`,
  (month: string) => `ÜBERBLICK: Im ${month} steht deine innere Stabilität im Mittelpunkt. Nach bewegten Wochen sehnt sich dein System nach Struktur, Verlässlichkeit und Momenten der Stille. Diese Ruhe ist kein Stillstand: Sie bereitet den Boden für Entwicklungen, die sich im nächsten Monat zeigen werden. Beziehungen gewinnen an Tiefe, wenn du dir Zeit für echte Gespräche nimmst. Beruflich lohnt sich Sorgfalt mehr als Tempo.
SCHLÜSSELDATEN: 2. ${month}: Neumondenergie für stille Wünsche
9. ${month}: Klärung in einer beruflichen Frage
18. ${month}: Schöne Begegnung oder Wiedersehen
HERAUSFORDERUNGEN: Rückzug kann sich in Isolation verwandeln, wenn du dich zu sehr abschottest. Achte auch darauf, nicht aus Pflichtgefühl Aufgaben zu übernehmen, die nicht zu dir gehören.
CHANCEN: Du findest leichter als sonst Zugang zu deinen Bedürfnissen. Das ist die perfekte Zeit, um Routinen zu etablieren, die dir langfristig guttun – Bewegung, Schlaf, Rituale.
RATSCHLAG: Plane jede Woche einen festen Termin nur für dich ein und halte ihn so verlässlich wie ein Treffen mit einem lieben Menschen.`,
]

// ---- Annual reading -----------------------------------------------------------------------

const ANNUAL_IMPULSE_DE = [
  (c: string) => `${c} eröffnet dein Jahr mit einer Einladung zu Klarheit. Lege fest, was du in diesem Jahr wirklich nähren möchtest, und lass bewusst los, was dich nur noch beschwert.`,
  (c: string) => `Im Februar zeigt ${c}, wie viel Kraft in Geduld liegt. Nicht alles muss sofort geschehen – vertraue darauf, dass Samen unter der Erde bereits keimen.`,
  (c: string) => `${c} bringt Frühlingsenergie in deinen März. Ein Projekt oder eine Begegnung kann jetzt Fahrt aufnehmen, wenn du mutig den ersten Schritt machst.`,
  (c: string) => `Der April steht unter dem Zeichen von ${c}. Achte auf dein Gleichgewicht zwischen Geben und Nehmen und sprich offen an, was dir fehlt.`,
  (c: string) => `Mit ${c} wird der Mai zu einem Monat des Wachstums. Lerne etwas Neues, reise oder öffne dich für Perspektiven, die dich überraschen.`,
  (c: string) => `${c} lädt dich im Juni ein, deine Beziehungen zu pflegen. Echte Nähe entsteht in diesem Monat durch Zeit, Aufmerksamkeit und kleine Gesten.`,
  (c: string) => `Im Juli begleitet dich ${c}. Gönn dir Pausen und Sommerleichtigkeit – Erholung ist jetzt die Grundlage für alles, was im Herbst kommt.`,
  (c: string) => `${c} fordert dich im August heraus, ehrlich hinzusehen. Welche Gewohnheit hält dich klein? Eine bewusste Entscheidung kann viel verändern.`,
  (c: string) => `Der September bringt mit ${c} Struktur und Ernte. Du siehst Ergebnisse deiner Arbeit und darfst stolz auf das sein, was du aufgebaut hast.`,
  (c: string) => `${c} öffnet im Oktober den Raum für Wandlung. Lass Altes gehen wie die Bäume ihr Laub und vertraue auf das, was danach Platz findet.`,
  (c: string) => `Im November schenkt dir ${c} Zugang zu deiner Intuition. Rituale, Kerzenlicht und stille Abende helfen dir, deine innere Stimme zu hören.`,
  (c: string) => `${c} rundet dein Jahr im Dezember ab. Blicke dankbar zurück, feiere deine Entwicklung und formuliere einen Wunsch für das kommende Jahr.`,
]

// ---- Personal summary -----------------------------------------------------------------

const SUMMARY_DE = {
  narrative:
    'Liebe Lena, in deinen Karten und Sternen zeigt sich gerade ein deutliches Muster: Dein Widder-Feuer drängt nach vorn, während dein Fische-Mond nach Tiefe und Bedeutung sucht. Die Karten, die in deinen Legungen immer wieder auftauchen, spiegeln genau diese Bewegung – sie sprechen von Mut, von Herzensentscheidungen und von der Bereitschaft, Altes loszulassen.\n\nDeine Morgenimpulse und dein Tageshoroskop betonen in diesen Tagen Klarheit und ehrliche Kommunikation. In der Wochenenergie siehst du einen kraftvollen Donnerstag, und der Monatsausblick lädt dich ein, Begonnenes abzuschließen, bevor du Neues beginnst. Zusammen ergibt das ein Bild: Du stehst an einer Schwelle, und der nächste Schritt gelingt, wenn du ihn nicht aus Ungeduld, sondern aus innerer Überzeugung gehst.\n\nDein Jahresthema erinnert dich daran, dass Wachstum Zeit braucht. Du musst nicht alles sofort lösen. Vertraue dem Rhythmus aus Handeln und Innehalten, den du gerade entdeckst – er ist dein persönlicher Weg zu mehr Leichtigkeit.',
  focusPoints: [
    'Sprich in deiner Beziehung einen Wunsch offen aus, statt darauf zu warten, dass er erraten wird.',
    'Plane deine wichtigsten Vorhaben auf die energiereichen Tage der Woche und halte den Sonntag frei.',
    'Beginne jeden Morgen mit einer Tageskarte und einem Satz in deinem Notizbuch.',
  ],
  reflectionQuestion: 'Wo in deinem Leben wartest du noch auf Erlaubnis – und was würdest du tun, wenn du sie dir heute selbst gibst?',
}

// ---- Fusion ---------------------------------------------------------------------------------

const GERMAN_BY_ENGLISH = new Map(tarotDeck.map((c) => [getCardName(c.id), c.name]))

const HARMONY_DE: Record<string, string> = {
  identical: 'Zwischen dem Element der Karte und deinem Sternzeichen herrscht heute eine fast vollkommene Resonanz',
  supportive: 'Das Element der Karte unterstützt die Energie deiner Sternzeichen auf harmonische Weise',
  neutral: 'Karte und Sternzeichen begegnen sich heute auf neutralem Boden',
  challenging: 'Zwischen Karte und Sternzeichen entsteht heute eine produktive, transformierende Spannung',
}

function fusionDe(card: string, reversed: boolean, harmony: string, slot: number) {
  const closings = [
    'Lass dich davon tragen, statt gegen den Strom zu schwimmen. Kleine bewusste Entscheidungen haben heute große Wirkung, besonders in Gesprächen mit Menschen, die dir wichtig sind.',
    'Diese Spannung ist kein Hindernis, sondern ein Motor: Sie zeigt dir, wo du über alte Gewohnheiten hinauswachsen darfst. Nimm dir Zeit, bevor du reagierst, und handle dann klar.',
    'Achte auf leise Zeichen, die dir im Laufe des Tages begegnen. Sie verbinden die Botschaft der Karte mit deiner eigenen Erfahrung und machen sie greifbar.',
  ]
  const narrative = [
    `${card}${reversed ? ' erscheint heute in umgekehrter Lage und' : ''} bildet das Herz deiner heutigen Tarot-Astro-Fusion.`,
    `${HARMONY_DE[harmony] ?? HARMONY_DE.neutral}. Dein feuriges Sonnenzeichen sucht nach Bewegung und Ausdruck, während dein Mondzeichen nach innerer Stimmigkeit fragt.`,
    reversed
      ? 'Die umgekehrte Karte deutet darauf hin, dass ein Thema nach innen gewendet werden möchte: Bevor du nach außen handelst, lohnt sich ein ehrlicher Blick auf deine Motive.'
      : 'Die aufrechte Karte verstärkt deinen Wunsch, sichtbar zu werden und deine Ideen in die Welt zu bringen.',
    'Die aktuelle Mondphase unterstützt dich dabei, Absichten zu klären und Überflüssiges loszulassen.',
    at(closings, slot),
  ].join(' ')
  const advice = at(
    [
      `Schreibe heute einen Satz auf, den ${card} dir sagen würde, und lies ihn am Abend noch einmal.`,
      'Nimm dir vor einer wichtigen Entscheidung drei bewusste Atemzüge und frage dich, was dein Bauch dazu sagt.',
      'Plane heute eine kleine Handlung, die deinen Mut stärkt – und eine, die deiner Seele Ruhe schenkt.',
    ],
    slot,
  )
  return { fusion_narrative: narrative, advice }
}

function fusionEn(card: string, reversed: boolean) {
  return {
    fusion_narrative: `${card}${reversed ? ', appearing reversed,' : ''} sits at the heart of today’s tarot-astro fusion. Your fiery Sun sign longs for movement and expression, while your Moon sign quietly asks whether each step feels right. The card bridges these two voices: it encourages you to act, but from a place of inner alignment rather than restlessness. Today’s moon phase supports clarifying intentions and releasing what no longer serves you. Pay attention to small signs and conversations – they translate the card’s message into everyday choices.`,
    advice: 'Before an important decision today, take three slow breaths and ask what your gut is telling you.',
  }
}

// ---- The stand-in -----------------------------------------------------------------------

const match = (text: string, re: RegExp) => text.match(re)?.[1]?.trim() ?? ''
/** German card titles are quoted („Der Turm“), so they read well after prepositions. */
const q = (name: string) => `„${name}“`

/**
 * `slot` varies the text between periods (day / week / month index), so a week of
 * horoscopes does not repeat itself.
 */
export function demoAi(locale: Locale, slot: number): AiChat {
  const lang = langOf(locale)
  return async (req: AiRequest) => {
    const prompt = `${req.system ?? ''}\n${req.user}`
    const reply = (content: string) => ({ content, model: DEMO_MODEL })

    if (prompt.includes('FOKUSWORT:')) {
      const m = at(MORNING[lang], slot)
      return reply(`BOTSCHAFT: ${m.message}\nFOKUSWORT: ${m.focus}\nAFFIRMATION: ${m.affirmation}`)
    }
    if (prompt.includes('TAGESWERTE:')) {
      const card = match(req.user, /focus card for this week is: (.+?) \((?:upright|reversed)\)/)
      return reply(at(WEEKLY_ENERGY_DE, slot)(q(card)))
    }
    if (prompt.includes('SCHLÜSSELDATEN:')) {
      const month = match(req.user, /for (\S+) \d{4}\./)
      return reply(at(MONTHLY_OUTLOOK_DE, slot)(month))
    }
    if (prompt.includes('FOKUS_IMPULS:')) {
      const focus = match(req.user, /Focus card: "(.+?)"/)
      const challenge = match(req.user, /Challenge card: "(.+?)"/)
      const m = at(MONTHLY_MESSAGE_DE, slot)(q(focus), q(challenge))
      return reply(`BOTSCHAFT: ${m.message}\nFOKUS_IMPULS: ${m.focus}\nHERAUSFORDERUNGS_IMPULS: ${m.challenge}`)
    }
    if (prompt.includes('IMPULS:') && prompt.includes('weekly impulse')) {
      const card = match(req.user, /Tarot card "(.+?)"/)
      const reversed = /\(reversed\)/.test(req.user)
      const m = at(WEEKLY_IMPULSE[lang], slot)(lang === 'de' ? q(card) : card, reversed)
      return reply(`BOTSCHAFT: ${m.message}\nIMPULS: ${m.impulse}`)
    }
    if (prompt.includes('JAHRESTHEMA')) {
      const cards = [...req.user.matchAll(/^- [^:]+: (.+) \((?:aufrecht|umgekehrt)\)$/gm)].map((x) => x[1])
      const labels = ['JANUAR', 'FEBRUAR', 'MAERZ', 'APRIL', 'MAI', 'JUNI', 'JULI', 'AUGUST', 'SEPTEMBER', 'OKTOBER', 'NOVEMBER', 'DEZEMBER']
      const lines = labels.map((l, i) => `${l}_IMPULS: ${ANNUAL_IMPULSE_DE[i](cards[i] ? q(cards[i]) : 'Die Karte')}`)
      lines.push('JAHRESTHEMA: Dein Jahr der mutigen Herzensentscheidungen – du lernst, Feuer und Gefühl zu verbinden und deinem eigenen Rhythmus zu vertrauen.')
      lines.push('JAHRESRAT: Ziehe zu Beginn jedes Monats deine Karte erneut und frage dich, wie sie sich gerade in deinem Leben zeigt. Feiere kleine Fortschritte. Und erinnere dich: Du darfst langsamer gehen, ohne vom Weg abzukommen.')
      return reply(lines.join('\n'))
    }
    if (prompt.includes('fusion_narrative')) {
      const englishName = match(req.user, /(?:KARTE|CARD): (.+?)(?: \((?:umgekehrt|reversed)\))?\n/)
      const reversed = /\((?:umgekehrt|reversed)\)/.test(req.user)
      const harmony = match(req.user, /(?:ELEMENT-HARMONIE|ELEMENT HARMONY): (\w+)/)
      const body = lang === 'de' ? fusionDe(q(GERMAN_BY_ENGLISH.get(englishName) ?? englishName), reversed, harmony, slot) : fusionEn(englishName, reversed)
      return reply(JSON.stringify(body))
    }
    if (prompt.includes('current_energy')) {
      const area = (['love', 'career', 'finance', 'health'] as const).find((a) =>
        req.user.includes({ love: 'Liebe, Beziehungen', career: 'Beruf, Karriere', finance: 'Finanzen, Wohlstand', health: 'Gesundheit, Vitalität' }[a]),
      )
      return reply(JSON.stringify(LIFE_AREA[lang][area ?? 'love']))
    }
    if (prompt.includes('weekly horoscopes')) return reply(at(WEEKLY_HOROSCOPE[lang], slot))
    if (prompt.includes('HERAUSFORDERUNGEN:') && prompt.includes('RATSCHLAG:')) {
      const d = at(DAILY[lang], slot)
      return reply(`THEMA: ${d.theme}\nHERAUSFORDERUNGEN: ${d.challenges}\nCHANCEN: ${d.opportunities}\nRATSCHLAG: ${d.advice}`)
    }
    if (prompt.includes('focusPoints')) return reply(JSON.stringify(SUMMARY_DE))
    throw new Error(`[seed] the demo AI has no answer for this prompt: ${req.user.slice(0, 120)}`)
  }
}
