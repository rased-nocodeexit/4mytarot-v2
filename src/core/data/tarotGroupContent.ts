/**
 * Copy for the card-group hubs (/de/tarotkarten/kelche/ …). Card-level content comes from
 * the card tables (src/data/tarotTranslations); this file holds the hand-written parts:
 * names, titles, intros, suit facts and FAQs, in all six languages.
 *
 * Structure follows the research blueprint for "kelche tarot bedeutung", "große arkana
 * bedeutung", "hofkarten tarot" etc.: what the group means → all cards at a glance →
 * every card → reversed cards → FAQ.
 */
import type { Language } from '../i18n/types'
import type { TarotGroup } from './tarotGroups'

export const TAROT_GROUP_NAMES: Record<Language, Record<TarotGroup, string>> = {
  de: { major: 'Große Arkana', minor: 'Kleine Arkana', wands: 'Stäbe', cups: 'Kelche', swords: 'Schwerter', pentacles: 'Münzen', court: 'Hofkarten' },
  en: { major: 'Major Arcana', minor: 'Minor Arcana', wands: 'Wands', cups: 'Cups', swords: 'Swords', pentacles: 'Pentacles', court: 'Court Cards' },
  es: { major: 'Arcanos Mayores', minor: 'Arcanos Menores', wands: 'Bastos', cups: 'Copas', swords: 'Espadas', pentacles: 'Oros', court: 'Figuras de la corte' },
  it: { major: 'Arcani Maggiori', minor: 'Arcani Minori', wands: 'Bastoni', cups: 'Coppe', swords: 'Spade', pentacles: 'Denari', court: 'Figure di corte' },
  fr: { major: 'Arcanes Majeurs', minor: 'Arcanes Mineurs', wands: 'Bâtons', cups: 'Coupes', swords: 'Épées', pentacles: 'Deniers', court: 'Cartes de cour' },
  tr: { major: 'Büyük Arkana', minor: 'Küçük Arkana', wands: 'Asalar', cups: 'Kupalar', swords: 'Kılıçlar', pentacles: 'Tılsımlar', court: 'Saray Kartları' },
}

export interface GroupCopy {
  title: string
  description: string
  h1: string
  intro: string[]
  /** Element, zodiac signs, playing-card suit — suits only. */
  facts?: { label: string; value: string }[]
  faq: { q: string; a: string }[]
}

type Copy = Record<TarotGroup, GroupCopy>

const de: Copy = {
  major: {
    title: 'Große Arkana Bedeutung: alle 22 Karten erklärt',
    description: 'Vom Narren bis zur Welt: die 22 Karten der Großen Arkana mit Kernbedeutung, umgekehrter Bedeutung, Liebe und Ja/Nein – plus die Reise des Narren.',
    h1: 'Große Arkana: Die 22 Trumpfkarten und ihre Bedeutung',
    intro: [
      'Die Große Arkana besteht aus 22 Karten, nummeriert von 0 (Der Narr) bis XXI (Die Welt). Sie stehen nicht für Alltagsereignisse, sondern für grosse Lebensthemen und Archetypen: Aufbruch, Liebe, Verlust, Neubeginn, Reife. Taucht eine Karte der Großen Arkana in einer Legung auf, lohnt es sich, genauer hinzusehen – sie zeigt ein Thema, das über den Moment hinausweist.',
      'Viele lesen die 22 Karten als „Reise des Narren“: In der ersten Reihe (I–VII) lernt der Narr die Welt und sich selbst kennen, in der zweiten (VIII–XIV) begegnet er inneren Kräften, Grenzen und Wandel, in der dritten (XV–XXI) stellt er sich Schatten, Krisen und schliesslich der Ganzheit. Diese Lesart hilft, jede Karte als Etappe eines Entwicklungsweges zu verstehen – und nicht als festes Schicksal.',
      'Bei 4mytarot nutzen wir die Karten als Impulse zur Selbstreflexion. Jede Karte unten ist mit ihrer ausführlichen Lexikon-Seite und ihrer Deutung für Liebe, Beruf, Spiritualität und Entscheidungen verlinkt.',
    ],
    faq: [
      { q: 'Wie viele Karten hat die Große Arkana?', a: 'Die Große Arkana hat 22 Karten, von 0 (Der Narr) bis XXI (Die Welt). Zusammen mit den 56 Karten der Kleinen Arkana ergibt das ein vollständiges Deck mit 78 Karten.' },
      { q: 'Was ist der Unterschied zwischen Großer und Kleiner Arkana?', a: 'Die Große Arkana zeigt grosse Lebensthemen und Archetypen, die Kleine Arkana beschreibt alltägliche Situationen, Gefühle und Handlungen in den vier Farben Stäbe, Kelche, Schwerter und Münzen.' },
      { q: 'Was bedeuten viele Karten der Großen Arkana in einer Legung?', a: 'Liegen viele Trumpfkarten, geht es um ein wichtiges, prägendes Thema. Die Situation ist weniger von Zufällen bestimmt als von einer inneren Entwicklung, die gerade ansteht.' },
      { q: 'Ist Der Tod eine schlechte Karte?', a: 'Nein. Der Tod steht im Tarot fast nie für den körperlichen Tod, sondern für ein Ende, das Platz für Neues macht – etwa das Abschliessen einer Lebensphase.' },
    ],
  },
  minor: {
    title: 'Kleine Arkana: 56 Tarotkarten in 4 Farben erklärt',
    description: 'Die Kleine Arkana mit Stäben, Kelchen, Schwertern und Münzen: Element, Bedeutung der Zahlen 1–10, Hofkarten und alle 56 Karten auf einen Blick.',
    h1: 'Kleine Arkana: Die 56 Karten der vier Tarot-Farben',
    intro: [
      'Die Kleine Arkana umfasst 56 Karten in vier Farben: Stäbe (Feuer), Kelche (Wasser), Schwerter (Luft) und Münzen (Erde). Jede Farbe hat zehn Zahlenkarten vom Ass bis zur Zehn und vier Hofkarten – Bube, Ritter, Königin und König. Während die Große Arkana grosse Lebensthemen zeigt, beschreibt die Kleine Arkana den Alltag: Gefühle, Gedanken, Handlungen und materielle Fragen.',
      'Zum Deuten hilft ein einfacher Schlüssel: Die Farbe sagt, um welchen Lebensbereich es geht, die Zahl, in welcher Phase sich etwas befindet. Ein Ass ist ein Anfang, eine Fünf ein Konflikt oder Verlust, eine Zehn ein Abschluss. So lässt sich auch eine unbekannte Karte schnell einordnen.',
    ],
    faq: [
      { q: 'Wie viele Karten hat die Kleine Arkana?', a: 'Die Kleine Arkana hat 56 Karten: vier Farben mit je zehn Zahlenkarten (Ass bis Zehn) und vier Hofkarten (Bube, Ritter, Königin, König).' },
      { q: 'Welches Element gehört zu welcher Farbe?', a: 'Stäbe gehören zum Feuer, Kelche zum Wasser, Schwerter zur Luft und Münzen (auch Pentakel oder Scheiben genannt) zur Erde.' },
      { q: 'Was bedeuten die Zahlen in der Kleinen Arkana?', a: 'Ass: Anfang und Potenzial. Zwei: Wahl und Partnerschaft. Drei: Wachstum. Vier: Stabilität. Fünf: Konflikt. Sechs: Ausgleich. Sieben: Prüfung. Acht: Bewegung. Neun: Fast-Vollendung. Zehn: Abschluss und Übergang.' },
    ],
  },
  wands: {
    title: 'Stäbe Tarot Bedeutung: alle 14 Karten erklärt',
    description: 'Element Feuer, Energie & Tatkraft: alle 14 Stab-Karten vom Ass bis zum König – aufrecht, umgekehrt, in der Liebe und als Ja/Nein-Antwort.',
    h1: 'Stäbe im Tarot: Bedeutung aller 14 Stab-Karten',
    intro: [
      'Die Stäbe sind die Farbe des Feuers. Sie stehen für Energie, Leidenschaft, Initiative, Kreativität und den Mut, etwas anzupacken. Liegen Stab-Karten, geht es oft um Projekte, Ziele, Motivation – und um die Frage, wofür du brennst.',
      'Aufrecht zeigen die Stäbe Schwung und Wachstum, umgekehrt eher blockierte oder verpuffte Energie: Ungeduld, Überforderung oder ein Feuer, das gerade keinen Brennstoff findet.',
    ],
    facts: [
      { label: 'Element', value: 'Feuer' },
      { label: 'Sternzeichen', value: 'Widder, Löwe, Schütze' },
      { label: 'Spielkarten-Farbe', value: 'Kreuz' },
      { label: 'Themen', value: 'Energie, Leidenschaft, Projekte, Mut, Kreativität' },
    ],
    faq: [
      { q: 'Welches Element haben die Stäbe?', a: 'Die Stäbe gehören zum Element Feuer und zu den Feuerzeichen Widder, Löwe und Schütze.' },
      { q: 'Was bedeuten viele Stäbe in einer Legung?', a: 'Viele Stäbe zeigen eine Phase voller Antrieb und Bewegung. Es geht ums Handeln – achte aber darauf, deine Energie nicht auf zu viele Projekte zu verteilen.' },
      { q: 'Was bedeuten Stäbe umgekehrt?', a: 'Umgekehrte Stäbe deuten auf gebremste oder fehlgeleitete Energie hin: Aufschieben, Ungeduld, Erschöpfung oder Konflikte, weil Tatkraft keinen klaren Kanal hat.' },
    ],
  },
  cups: {
    title: 'Kelche Tarot Bedeutung: alle 14 Karten erklärt',
    description: 'Element Wasser, Gefühle & Beziehungen: alle 14 Kelch-Karten vom Ass bis zum König – aufrecht, umgekehrt, in der Liebe und als Ja/Nein-Antwort.',
    h1: 'Kelche im Tarot: Bedeutung aller 14 Kelch-Karten',
    intro: [
      'Die Kelche sind die Farbe des Wassers. Sie sprechen von Gefühlen, Liebe, Freundschaft, Intuition und allem, was dich innerlich berührt. Kelch-Karten tauchen häufig bei Beziehungsfragen auf und zeigen, wie es um dein emotionales Gleichgewicht steht.',
      'Aufrecht stehen die Kelche für fliessende, verbundene Gefühle, umgekehrt für blockierte Emotionen, Enttäuschung oder Rückzug. Die Neun der Kelche gilt traditionell als „Wunschkarte“.',
    ],
    facts: [
      { label: 'Element', value: 'Wasser' },
      { label: 'Sternzeichen', value: 'Krebs, Skorpion, Fische' },
      { label: 'Spielkarten-Farbe', value: 'Herz' },
      { label: 'Themen', value: 'Gefühle, Liebe, Beziehungen, Intuition, Kreativität' },
    ],
    faq: [
      { q: 'Welches Element haben die Kelche?', a: 'Die Kelche gehören zum Element Wasser und zu den Wasserzeichen Krebs, Skorpion und Fische.' },
      { q: 'Welche Kelch-Karte steht für Liebe?', a: 'Vor allem das Ass der Kelche (neue Liebe), die Zwei der Kelche (Verbindung zweier Menschen) und die Zehn der Kelche (erfülltes Familienglück).' },
      { q: 'Was bedeuten viele Kelche in einer Legung?', a: 'Viele Kelche zeigen, dass deine Frage vor allem eine Gefühlsfrage ist. Höre auf deine Intuition – und prüfe, welche Bedürfnisse hinter der Situation stehen.' },
      { q: 'Was bedeuten Kelche umgekehrt?', a: 'Umgekehrt weisen die Kelche auf zurückgehaltene Gefühle, Enttäuschung, Sehnsucht oder emotionale Abhängigkeit hin.' },
    ],
  },
  swords: {
    title: 'Schwerter Tarot Bedeutung: alle 14 Karten erklärt',
    description: 'Element Luft, Gedanken & Klarheit: alle 14 Schwert-Karten vom Ass bis zum König – aufrecht, umgekehrt, in der Liebe und als Ja/Nein-Antwort.',
    h1: 'Schwerter im Tarot: Bedeutung aller 14 Schwert-Karten',
    intro: [
      'Die Schwerter sind die Farbe der Luft. Sie stehen für Gedanken, Worte, Wahrheit, Entscheidungen und Konflikte. Weil der Verstand sowohl klären als auch verletzen kann, wirken viele Schwert-Karten auf den ersten Blick schwer – sie zeigen aber vor allem, wo Klarheit nötig ist.',
      'Aufrecht bringen die Schwerter Erkenntnis und Ehrlichkeit, umgekehrt Grübeln, Selbstzweifel oder unausgesprochene Spannungen.',
    ],
    facts: [
      { label: 'Element', value: 'Luft' },
      { label: 'Sternzeichen', value: 'Zwillinge, Waage, Wassermann' },
      { label: 'Spielkarten-Farbe', value: 'Pik' },
      { label: 'Themen', value: 'Gedanken, Kommunikation, Wahrheit, Konflikte, Entscheidungen' },
    ],
    faq: [
      { q: 'Welches Element haben die Schwerter?', a: 'Die Schwerter gehören zum Element Luft und zu den Luftzeichen Zwillinge, Waage und Wassermann.' },
      { q: 'Sind Schwert-Karten immer negativ?', a: 'Nein. Sie zeigen Spannungen, aber auch den Weg hinaus: Ehrlichkeit, klare Worte und eine bewusste Entscheidung. Das Ass der Schwerter etwa steht für einen Durchbruch an Klarheit.' },
      { q: 'Was bedeuten viele Schwerter in einer Legung?', a: 'Viele Schwerter zeigen, dass der Kopf gerade sehr beschäftigt ist. Es geht um Gedanken, Gespräche oder eine Entscheidung – und darum, dich nicht im Grübeln zu verlieren.' },
    ],
  },
  pentacles: {
    title: 'Münzen Tarot Bedeutung: alle 14 Karten erklärt',
    description: 'Element Erde, Geld & Sicherheit: alle 14 Münz-Karten (Pentakel) vom Ass bis zum König – aufrecht, umgekehrt, im Beruf und als Ja/Nein-Antwort.',
    h1: 'Münzen im Tarot: Bedeutung aller 14 Münz-Karten',
    intro: [
      'Die Münzen – in manchen Decks Pentakel oder Scheiben – sind die Farbe der Erde. Sie stehen für Geld, Arbeit, Körper, Sicherheit und alles, was greifbar ist. Münz-Karten zeigen, wie du Ressourcen aufbaust, pflegst und einsetzt.',
      'Aufrecht stehen die Münzen für Stabilität, Wachstum und Bodenhaftung, umgekehrt für Unsicherheit, Festhalten oder ein Ungleichgewicht zwischen Arbeit und Leben.',
    ],
    facts: [
      { label: 'Element', value: 'Erde' },
      { label: 'Sternzeichen', value: 'Stier, Jungfrau, Steinbock' },
      { label: 'Spielkarten-Farbe', value: 'Karo' },
      { label: 'Themen', value: 'Geld, Beruf, Sicherheit, Körper, Natur' },
    ],
    faq: [
      { q: 'Welches Element haben die Münzen?', a: 'Die Münzen gehören zum Element Erde und zu den Erdzeichen Stier, Jungfrau und Steinbock.' },
      { q: 'Sind Münzen und Pentakel dasselbe?', a: 'Ja. Je nach Deck heisst diese Farbe Münzen, Pentakel oder Scheiben – die Bedeutung ist dieselbe.' },
      { q: 'Welche Münz-Karte steht für Geld?', a: 'Besonders das Ass der Münzen (neue finanzielle Chance), die Neun (Wohlstand aus eigener Kraft) und die Zehn der Münzen (dauerhafte Sicherheit).' },
    ],
  },
  court: {
    title: 'Hofkarten Tarot: alle 16 Karten verständlich erklärt',
    description: 'Person, Charakterzug oder Situation? So deutest du die 16 Hofkarten – Bube, Ritter, Königin, König – mit Rängen, Elementen und allen Karten im Überblick.',
    h1: 'Hofkarten im Tarot: Bube, Ritter, Königin und König verstehen',
    intro: [
      'Die 16 Hofkarten sind die „Personen“ des Tarots: In jeder der vier Farben gibt es einen Buben (auch Page), einen Ritter, eine Königin und einen König. Sie gelten als schwierig zu deuten, weil sie drei Dinge zeigen können: eine konkrete Person, eine Eigenschaft in dir selbst oder die Art, wie eine Situation angegangen wird.',
      'Ein einfacher Schlüssel hilft: Der Rang zeigt die Reife, die Farbe das Element. Der Bube lernt und bringt Botschaften, der Ritter bewegt und handelt, die Königin wirkt nach innen und nährt, der König führt nach aussen und übernimmt Verantwortung. Die Königin der Kelche ist so etwa „die nach innen gewandte Reife des Wassers“ – einfühlsam, intuitiv, fürsorglich.',
    ],
    facts: [
      { label: 'Bube / Page', value: 'Lernen, Neugier, Botschaften' },
      { label: 'Ritter', value: 'Bewegung, Handlung, Extreme' },
      { label: 'Königin', value: 'Innere Reife, Fürsorge, Intuition' },
      { label: 'König', value: 'Äussere Führung, Verantwortung, Kontrolle' },
    ],
    faq: [
      { q: 'Stehen Hofkarten immer für eine Person?', a: 'Nicht immer. Eine Hofkarte kann eine Person in deinem Umfeld zeigen, eine Eigenschaft, die du gerade brauchst, oder die Haltung, mit der eine Situation angegangen wird. Der Zusammenhang der Legung entscheidet.' },
      { q: 'Was ist der Unterschied zwischen Bube und Page?', a: 'Keiner – es sind zwei Namen für dieselbe Karte. In manchen Decks (etwa Thoth) heisst sie auch Prinzessin.' },
      { q: 'Was bedeuten mehrere Hofkarten in einer Legung?', a: 'Mehrere Hofkarten zeigen, dass andere Menschen oder unterschiedliche Rollen in dir eine grosse Rolle spielen. Frage dich, wer oder welcher Teil von dir gerade „mitredet“.' },
    ],
  },
}

const en: Copy = {
  major: {
    title: 'Major Arcana Meanings: All 22 Cards Explained',
    description: 'From The Fool to The World: the 22 Major Arcana cards with upright and reversed meanings, love and yes or no – plus the Fool’s journey.',
    h1: 'Major Arcana: The 22 Trump Cards and Their Meaning',
    intro: [
      'The Major Arcana consists of 22 cards numbered from 0 (The Fool) to XXI (The World). They don’t describe everyday events but big life themes and archetypes: setting out, love, loss, renewal, maturity. When a Major Arcana card appears in a reading, it points to a theme that reaches beyond the moment.',
      'Many readers see the 22 cards as the “Fool’s journey”: in the first row (I–VII) the Fool gets to know the world and himself, in the second (VIII–XIV) he meets inner forces, limits and change, and in the third (XV–XXI) he faces shadow, crisis and finally wholeness. Read this way, each card is a stage of growth rather than a fixed fate.',
      'At 4mytarot we use the cards as prompts for self-reflection. Every card below links to its full lexicon entry and its meaning for love, career, spirituality and decisions.',
    ],
    faq: [
      { q: 'How many cards are in the Major Arcana?', a: 'The Major Arcana has 22 cards, from 0 (The Fool) to XXI (The World). Together with the 56 Minor Arcana cards they form a full 78-card deck.' },
      { q: 'What is the difference between the Major and Minor Arcana?', a: 'The Major Arcana shows big life themes and archetypes; the Minor Arcana describes everyday situations, feelings and actions in the four suits of Wands, Cups, Swords and Pentacles.' },
      { q: 'What does it mean when many Major Arcana cards appear?', a: 'Many trump cards point to an important, formative theme. The situation is shaped less by chance than by an inner development whose time has come.' },
      { q: 'Is the Death card bad?', a: 'No. In tarot, Death almost never means physical death but an ending that makes room for something new, such as closing a chapter of life.' },
    ],
  },
  minor: {
    title: 'Minor Arcana: 56 Tarot Cards in 4 Suits Explained',
    description: 'The Minor Arcana with Wands, Cups, Swords and Pentacles: elements, the meaning of numbers 1–10, court cards and all 56 cards at a glance.',
    h1: 'Minor Arcana: The 56 Cards of the Four Tarot Suits',
    intro: [
      'The Minor Arcana contains 56 cards in four suits: Wands (fire), Cups (water), Swords (air) and Pentacles (earth). Each suit has ten numbered cards from Ace to Ten and four court cards – Page, Knight, Queen and King. While the Major Arcana shows big life themes, the Minor Arcana describes daily life: feelings, thoughts, actions and material questions.',
      'A simple key helps: the suit tells you which area of life is involved, the number tells you the stage. An Ace is a beginning, a Five a conflict or loss, a Ten a completion. That way even an unfamiliar card can be placed quickly.',
    ],
    faq: [
      { q: 'How many cards are in the Minor Arcana?', a: 'The Minor Arcana has 56 cards: four suits with ten numbered cards (Ace to Ten) and four court cards (Page, Knight, Queen, King) each.' },
      { q: 'Which element belongs to which suit?', a: 'Wands belong to fire, Cups to water, Swords to air and Pentacles (also called Coins or Disks) to earth.' },
      { q: 'What do the numbers mean in the Minor Arcana?', a: 'Ace: beginning and potential. Two: choice and partnership. Three: growth. Four: stability. Five: conflict. Six: balance. Seven: challenge. Eight: movement. Nine: near completion. Ten: completion and transition.' },
    ],
  },
  wands: {
    title: 'Wands Tarot Meaning: All 14 Cards Explained',
    description: 'Fire, energy and drive: all 14 Wands cards from Ace to King – upright, reversed, in love and as a yes/no answer.',
    h1: 'Wands in Tarot: The Meaning of All 14 Wands Cards',
    intro: [
      'Wands are the suit of fire. They stand for energy, passion, initiative, creativity and the courage to take things on. When Wands appear, the reading is often about projects, goals and motivation – and about what you are burning to do.',
      'Upright, Wands show momentum and growth; reversed, they point to blocked or scattered energy: impatience, overload, or a fire that has nothing to feed on right now.',
    ],
    facts: [
      { label: 'Element', value: 'Fire' },
      { label: 'Zodiac signs', value: 'Aries, Leo, Sagittarius' },
      { label: 'Playing-card suit', value: 'Clubs' },
      { label: 'Themes', value: 'Energy, passion, projects, courage, creativity' },
    ],
    faq: [
      { q: 'What element are the Wands?', a: 'Wands belong to the element of fire and to the fire signs Aries, Leo and Sagittarius.' },
      { q: 'What do many Wands in a reading mean?', a: 'Many Wands show a phase full of drive and movement. It is time to act – but take care not to spread your energy across too many projects.' },
      { q: 'What do reversed Wands mean?', a: 'Reversed Wands point to stalled or misdirected energy: procrastination, impatience, exhaustion or conflict because drive has no clear channel.' },
    ],
  },
  cups: {
    title: 'Cups Tarot Meaning: All 14 Cards Explained',
    description: 'Water, feelings and relationships: all 14 Cups cards from Ace to King – upright, reversed, in love and as a yes/no answer.',
    h1: 'Cups in Tarot: The Meaning of All 14 Cups Cards',
    intro: [
      'Cups are the suit of water. They speak of feelings, love, friendship, intuition and everything that touches you inside. Cups often appear in relationship questions and show the state of your emotional balance.',
      'Upright, Cups stand for flowing, connected feelings; reversed, for blocked emotions, disappointment or withdrawal. The Nine of Cups is traditionally called the “wish card”.',
    ],
    facts: [
      { label: 'Element', value: 'Water' },
      { label: 'Zodiac signs', value: 'Cancer, Scorpio, Pisces' },
      { label: 'Playing-card suit', value: 'Hearts' },
      { label: 'Themes', value: 'Feelings, love, relationships, intuition, creativity' },
    ],
    faq: [
      { q: 'What element are the Cups?', a: 'Cups belong to the element of water and to the water signs Cancer, Scorpio and Pisces.' },
      { q: 'Which Cups card stands for love?', a: 'Above all the Ace of Cups (new love), the Two of Cups (two people connecting) and the Ten of Cups (fulfilled family happiness).' },
      { q: 'What do many Cups in a reading mean?', a: 'Many Cups show that your question is mainly an emotional one. Listen to your intuition – and look at the needs behind the situation.' },
      { q: 'What do reversed Cups mean?', a: 'Reversed Cups point to held-back feelings, disappointment, longing or emotional dependence.' },
    ],
  },
  swords: {
    title: 'Swords Tarot Meaning: All 14 Cards Explained',
    description: 'Air, thoughts and clarity: all 14 Swords cards from Ace to King – upright, reversed, in love and as a yes/no answer.',
    h1: 'Swords in Tarot: The Meaning of All 14 Swords Cards',
    intro: [
      'Swords are the suit of air. They stand for thoughts, words, truth, decisions and conflict. Because the mind can both clarify and wound, many Swords look heavy at first – but above all they show where clarity is needed.',
      'Upright, Swords bring insight and honesty; reversed, they point to overthinking, self-doubt or unspoken tension.',
    ],
    facts: [
      { label: 'Element', value: 'Air' },
      { label: 'Zodiac signs', value: 'Gemini, Libra, Aquarius' },
      { label: 'Playing-card suit', value: 'Spades' },
      { label: 'Themes', value: 'Thoughts, communication, truth, conflict, decisions' },
    ],
    faq: [
      { q: 'What element are the Swords?', a: 'Swords belong to the element of air and to the air signs Gemini, Libra and Aquarius.' },
      { q: 'Are Swords cards always negative?', a: 'No. They show tension, but also the way out: honesty, clear words and a conscious decision. The Ace of Swords, for example, stands for a breakthrough of clarity.' },
      { q: 'What do many Swords in a reading mean?', a: 'Many Swords show that your mind is very busy. The reading is about thoughts, conversations or a decision – and about not getting lost in overthinking.' },
    ],
  },
  pentacles: {
    title: 'Pentacles Tarot Meaning: All 14 Cards Explained',
    description: 'Earth, money and security: all 14 Pentacles cards from Ace to King – upright, reversed, at work and as a yes/no answer.',
    h1: 'Pentacles in Tarot: The Meaning of All 14 Pentacles Cards',
    intro: [
      'Pentacles – called Coins or Disks in some decks – are the suit of earth. They stand for money, work, the body, security and everything tangible. Pentacles show how you build, care for and use your resources.',
      'Upright, Pentacles stand for stability, growth and being grounded; reversed, for insecurity, holding on too tightly or an imbalance between work and life.',
    ],
    facts: [
      { label: 'Element', value: 'Earth' },
      { label: 'Zodiac signs', value: 'Taurus, Virgo, Capricorn' },
      { label: 'Playing-card suit', value: 'Diamonds' },
      { label: 'Themes', value: 'Money, career, security, body, nature' },
    ],
    faq: [
      { q: 'What element are the Pentacles?', a: 'Pentacles belong to the element of earth and to the earth signs Taurus, Virgo and Capricorn.' },
      { q: 'Are Pentacles and Coins the same?', a: 'Yes. Depending on the deck this suit is called Pentacles, Coins or Disks – the meaning is the same.' },
      { q: 'Which Pentacles card stands for money?', a: 'Especially the Ace of Pentacles (a new financial opportunity), the Nine (self-made abundance) and the Ten of Pentacles (lasting security).' },
    ],
  },
  court: {
    title: 'Tarot Court Cards: All 16 Cards Explained',
    description: 'A person, a trait or a situation? How to read the 16 court cards – Page, Knight, Queen, King – with ranks, elements and every card at a glance.',
    h1: 'Tarot Court Cards: Understanding Page, Knight, Queen and King',
    intro: [
      'The 16 court cards are the “people” of tarot: each of the four suits has a Page, a Knight, a Queen and a King. They are considered hard to read because they can show three things: a specific person, a quality within you, or the way a situation is being approached.',
      'A simple key helps: the rank shows maturity, the suit shows the element. The Page learns and brings messages, the Knight moves and acts, the Queen works inwardly and nurtures, the King leads outwardly and takes responsibility. The Queen of Cups, for instance, is “the inward maturity of water” – empathic, intuitive and caring.',
    ],
    facts: [
      { label: 'Page', value: 'Learning, curiosity, messages' },
      { label: 'Knight', value: 'Movement, action, extremes' },
      { label: 'Queen', value: 'Inner maturity, care, intuition' },
      { label: 'King', value: 'Outer leadership, responsibility, control' },
    ],
    faq: [
      { q: 'Do court cards always represent a person?', a: 'Not always. A court card can show a person around you, a quality you need right now, or the attitude with which a situation is approached. The context of the reading decides.' },
      { q: 'What is the difference between a Page and a Princess?', a: 'They are the same card under different names. The Rider-Waite-Smith deck uses Page; some decks, such as the Thoth deck, use Princess.' },
      { q: 'What do several court cards in a reading mean?', a: 'Several court cards show that other people – or different roles within you – play a big part. Ask yourself who, or which part of you, is having a say right now.' },
    ],
  },
}

/**
 * es/it/fr/tr: shorter hand-written intros and FAQs in the same structure. The card
 * sections below them come from the full card tables in each language.
 */
const es: Copy = {
  major: { title: 'Arcanos Mayores: significado de las 22 cartas', description: 'Del Loco al Mundo: las 22 cartas de los Arcanos Mayores con su significado, invertidas, en el amor y como respuesta de sí o no.', h1: 'Arcanos Mayores: las 22 cartas y su significado',
    intro: ['Los Arcanos Mayores son 22 cartas numeradas del 0 (El Loco) al XXI (El Mundo). No describen sucesos cotidianos, sino grandes temas vitales y arquetipos: comienzo, amor, pérdida, renovación y madurez.', 'Muchas personas los leen como el «viaje del Loco»: cada carta es una etapa de crecimiento y no un destino fijo. En 4mytarot usamos las cartas como impulso para la reflexión personal; cada una enlaza con su entrada del léxico y su significado en el amor, el trabajo, la espiritualidad y las decisiones.'],
    faq: [{ q: '¿Cuántas cartas tienen los Arcanos Mayores?', a: 'Tienen 22 cartas, del 0 (El Loco) al XXI (El Mundo). Con los 56 Arcanos Menores forman la baraja completa de 78 cartas.' }, { q: '¿Qué diferencia hay entre Arcanos Mayores y Menores?', a: 'Los Mayores muestran grandes temas vitales; los Menores describen situaciones cotidianas en los palos de Bastos, Copas, Espadas y Oros.' }, { q: '¿La Muerte es una carta mala?', a: 'No. En el tarot casi nunca significa muerte física, sino un final que deja espacio a algo nuevo.' }] },
  minor: { title: 'Arcanos Menores: las 56 cartas en 4 palos', description: 'Bastos, Copas, Espadas y Oros: elementos, significado de los números 1–10, figuras de la corte y las 56 cartas de un vistazo.', h1: 'Arcanos Menores: las 56 cartas de los cuatro palos',
    intro: ['Los Arcanos Menores tienen 56 cartas en cuatro palos: Bastos (fuego), Copas (agua), Espadas (aire) y Oros (tierra). Cada palo tiene diez cartas numeradas, del As al Diez, y cuatro figuras: Sota, Caballero, Reina y Rey.', 'Una clave sencilla: el palo indica el área de la vida y el número, la etapa. El As es un comienzo, el Cinco un conflicto y el Diez una culminación.'],
    faq: [{ q: '¿Cuántas cartas tienen los Arcanos Menores?', a: '56: cuatro palos con diez cartas numeradas y cuatro figuras cada uno.' }, { q: '¿Qué elemento corresponde a cada palo?', a: 'Bastos al fuego, Copas al agua, Espadas al aire y Oros a la tierra.' }] },
  wands: { title: 'Bastos en el tarot: significado de las 14 cartas', description: 'Fuego, energía e iniciativa: las 14 cartas de Bastos del As al Rey, al derecho, invertidas, en el amor y como sí o no.', h1: 'Bastos en el tarot: significado de las 14 cartas',
    intro: ['Los Bastos son el palo del fuego: energía, pasión, iniciativa, creatividad y valentía. Suelen aparecer en preguntas sobre proyectos, metas y motivación.', 'Al derecho muestran impulso y crecimiento; invertidos, energía bloqueada, impaciencia o agotamiento.'],
    facts: [{ label: 'Elemento', value: 'Fuego' }, { label: 'Signos', value: 'Aries, Leo, Sagitario' }, { label: 'Temas', value: 'Energía, pasión, proyectos, valentía' }],
    faq: [{ q: '¿Qué elemento tienen los Bastos?', a: 'El fuego, y los signos de fuego Aries, Leo y Sagitario.' }, { q: '¿Qué significan muchos Bastos en una tirada?', a: 'Una fase de mucho impulso: es momento de actuar sin dispersar la energía.' }, { q: '¿Bastos y Varas son lo mismo?', a: 'Sí. Según la baraja, este palo se llama Bastos o Varas; en 4mytarot lo llamamos siempre Bastos.' }] },
  cups: { title: 'Copas en el tarot: significado de las 14 cartas', description: 'Agua, emociones y relaciones: las 14 cartas de Copas del As al Rey, al derecho, invertidas, en el amor y como sí o no.', h1: 'Copas en el tarot: significado de las 14 cartas',
    intro: ['Las Copas son el palo del agua: sentimientos, amor, amistad e intuición. Aparecen a menudo en preguntas de pareja y muestran tu equilibrio emocional.', 'Al derecho hablan de emociones que fluyen; invertidas, de sentimientos bloqueados o decepción. El Nueve de Copas es la tradicional «carta de los deseos».'],
    facts: [{ label: 'Elemento', value: 'Agua' }, { label: 'Signos', value: 'Cáncer, Escorpio, Piscis' }, { label: 'Temas', value: 'Emociones, amor, relaciones, intuición' }],
    faq: [{ q: '¿Qué elemento tienen las Copas?', a: 'El agua, y los signos de agua Cáncer, Escorpio y Piscis.' }, { q: '¿Qué carta de Copas habla de amor?', a: 'Sobre todo el As (amor nuevo), el Dos (unión de dos personas) y el Diez de Copas (felicidad familiar).' }] },
  swords: { title: 'Espadas en el tarot: significado de las 14 cartas', description: 'Aire, pensamientos y claridad: las 14 cartas de Espadas del As al Rey, al derecho, invertidas, en el amor y como sí o no.', h1: 'Espadas en el tarot: significado de las 14 cartas',
    intro: ['Las Espadas son el palo del aire: pensamientos, palabras, verdad, decisiones y conflictos. Aunque parezcan duras, muestran sobre todo dónde hace falta claridad.', 'Al derecho traen lucidez y honestidad; invertidas, pensamientos en bucle, dudas o tensiones no dichas.'],
    facts: [{ label: 'Elemento', value: 'Aire' }, { label: 'Signos', value: 'Géminis, Libra, Acuario' }, { label: 'Temas', value: 'Pensamientos, comunicación, verdad, decisiones' }],
    faq: [{ q: '¿Qué elemento tienen las Espadas?', a: 'El aire, y los signos de aire Géminis, Libra y Acuario.' }, { q: '¿Las Espadas son siempre negativas?', a: 'No: muestran tensiones, pero también la salida mediante la honestidad y una decisión consciente.' }] },
  pentacles: { title: 'Oros en el tarot: significado de las 14 cartas', description: 'Tierra, dinero y seguridad: las 14 cartas de Oros del As al Rey, al derecho, invertidas, en el trabajo y como sí o no.', h1: 'Oros en el tarot: significado de las 14 cartas',
    intro: ['Los Oros (o Pentáculos) son el palo de la tierra: dinero, trabajo, cuerpo y seguridad. Muestran cómo construyes y cuidas tus recursos.', 'Al derecho hablan de estabilidad y crecimiento; invertidos, de inseguridad o de aferrarse demasiado.'],
    facts: [{ label: 'Elemento', value: 'Tierra' }, { label: 'Signos', value: 'Tauro, Virgo, Capricornio' }, { label: 'Temas', value: 'Dinero, trabajo, seguridad, cuerpo' }],
    faq: [{ q: '¿Qué elemento tienen los Oros?', a: 'La tierra, y los signos de tierra Tauro, Virgo y Capricornio.' }, { q: '¿Oros y Pentáculos son lo mismo?', a: 'Sí, según la baraja este palo se llama Oros, Pentáculos o Discos.' }] },
  court: { title: 'Figuras de la corte del tarot: las 16 cartas', description: '¿Persona, rasgo o situación? Cómo leer las 16 figuras de la corte (Sota, Caballero, Reina y Rey) según su rango y su elemento.', h1: 'Figuras de la corte: Sota, Caballero, Reina y Rey',
    intro: ['Las 16 figuras de la corte son las «personas» del tarot: cada palo tiene Sota, Caballero, Reina y Rey. Pueden mostrar a una persona concreta, una cualidad tuya o la manera de afrontar una situación.', 'Clave: el rango indica la madurez y el palo, el elemento. La Sota aprende, el Caballero actúa, la Reina cuida desde dentro y el Rey dirige hacia fuera.'],
    facts: [{ label: 'Sota', value: 'Aprendizaje, curiosidad, mensajes' }, { label: 'Caballero', value: 'Movimiento, acción' }, { label: 'Reina', value: 'Madurez interior, intuición' }, { label: 'Rey', value: 'Liderazgo, responsabilidad' }],
    faq: [{ q: '¿Las figuras siempre representan a una persona?', a: 'No siempre: también pueden ser una cualidad o una actitud. El contexto de la tirada decide.' }] },
}

const it: Copy = {
  major: { title: 'Arcani Maggiori: significato delle 22 carte', description: 'Dal Matto al Mondo: le 22 carte degli Arcani Maggiori con significato, rovesciate, in amore e come risposta sì o no.', h1: 'Arcani Maggiori: le 22 carte e il loro significato',
    intro: ['Gli Arcani Maggiori sono 22 carte numerate da 0 (Il Matto) a XXI (Il Mondo). Non descrivono eventi quotidiani ma grandi temi della vita e archetipi: inizio, amore, perdita, rinascita, maturità.', 'Molti li leggono come il «viaggio del Matto»: ogni carta è una tappa di crescita, non un destino fisso. Su 4mytarot usiamo le carte come spunto di riflessione; ognuna rimanda alla sua voce del lessico e al suo significato in amore, lavoro, spiritualità e decisioni.'],
    faq: [{ q: 'Quante carte hanno gli Arcani Maggiori?', a: '22 carte, da 0 (Il Matto) a XXI (Il Mondo). Con i 56 Arcani Minori formano il mazzo completo di 78 carte.' }, { q: 'La Morte è una carta negativa?', a: 'No. Nei tarocchi indica quasi sempre una fine che lascia spazio al nuovo.' }] },
  minor: { title: 'Arcani Minori: le 56 carte nei 4 semi', description: 'Bastoni, Coppe, Spade e Denari: elementi, significato dei numeri 1–10, figure di corte e tutte le 56 carte.', h1: 'Arcani Minori: le 56 carte dei quattro semi',
    intro: ['Gli Arcani Minori hanno 56 carte in quattro semi: Bastoni (fuoco), Coppe (acqua), Spade (aria) e Denari (terra). Ogni seme ha dieci carte numerate e quattro figure: Fante, Cavaliere, Regina e Re.', 'Chiave semplice: il seme indica l’ambito, il numero la fase. L’Asso è un inizio, il Cinque un conflitto, il Dieci un compimento.'],
    faq: [{ q: 'Quante carte hanno gli Arcani Minori?', a: '56: quattro semi con dieci carte numerate e quattro figure ciascuno.' }, { q: 'A quale elemento corrisponde ogni seme?', a: 'Bastoni al fuoco, Coppe all’acqua, Spade all’aria e Denari alla terra.' }] },
  wands: { title: 'Bastoni nei tarocchi: significato delle 14 carte', description: 'Fuoco, energia e iniziativa: le 14 carte di Bastoni dall’Asso al Re, dritte, rovesciate, in amore e come sì o no.', h1: 'Bastoni nei tarocchi: significato delle 14 carte',
    intro: ['I Bastoni sono il seme del fuoco: energia, passione, iniziativa e coraggio. Compaiono spesso in domande su progetti, obiettivi e motivazione.', 'Dritti mostrano slancio e crescita; rovesciati, energia bloccata, impazienza o stanchezza.'],
    facts: [{ label: 'Elemento', value: 'Fuoco' }, { label: 'Segni', value: 'Ariete, Leone, Sagittario' }, { label: 'Temi', value: 'Energia, passione, progetti, coraggio' }],
    faq: [{ q: 'A quale elemento corrispondono i Bastoni?', a: 'Il fuoco, con i segni Ariete, Leone e Sagittario.' }] },
  cups: { title: 'Coppe nei tarocchi: significato delle 14 carte', description: 'Acqua, emozioni e relazioni: le 14 carte di Coppe dall’Asso al Re, dritte, rovesciate, in amore e come sì o no.', h1: 'Coppe nei tarocchi: significato delle 14 carte',
    intro: ['Le Coppe sono il seme dell’acqua: sentimenti, amore, amicizia e intuizione. Appaiono spesso nelle domande di coppia.', 'Dritte parlano di emozioni che scorrono; rovesciate, di sentimenti bloccati o delusione. Il Nove di Coppe è la tradizionale «carta dei desideri».'],
    facts: [{ label: 'Elemento', value: 'Acqua' }, { label: 'Segni', value: 'Cancro, Scorpione, Pesci' }, { label: 'Temi', value: 'Emozioni, amore, relazioni, intuizione' }],
    faq: [{ q: 'A quale elemento corrispondono le Coppe?', a: 'L’acqua, con i segni Cancro, Scorpione e Pesci.' }] },
  swords: { title: 'Spade nei tarocchi: significato delle 14 carte', description: 'Aria, pensieri e chiarezza: le 14 carte di Spade dall’Asso al Re, dritte, rovesciate, in amore e come sì o no.', h1: 'Spade nei tarocchi: significato delle 14 carte',
    intro: ['Le Spade sono il seme dell’aria: pensieri, parole, verità, decisioni e conflitti. Mostrano soprattutto dove serve chiarezza.', 'Dritte portano lucidità e onestà; rovesciate, rimuginio e dubbi.'],
    facts: [{ label: 'Elemento', value: 'Aria' }, { label: 'Segni', value: 'Gemelli, Bilancia, Acquario' }, { label: 'Temi', value: 'Pensieri, comunicazione, verità, decisioni' }],
    faq: [{ q: 'Le Spade sono sempre negative?', a: 'No: mostrano tensioni ma anche la via d’uscita, con onestà e una scelta consapevole.' }] },
  pentacles: { title: 'Denari nei tarocchi: significato delle 14 carte', description: 'Terra, denaro e sicurezza: le 14 carte di Denari dall’Asso al Re, dritte, rovesciate, nel lavoro e come sì o no.', h1: 'Denari nei tarocchi: significato delle 14 carte',
    intro: ['I Denari (o Pentacoli) sono il seme della terra: denaro, lavoro, corpo e sicurezza. Mostrano come costruisci e curi le tue risorse.', 'Dritti indicano stabilità e crescita; rovesciati, insicurezza o attaccamento.'],
    facts: [{ label: 'Elemento', value: 'Terra' }, { label: 'Segni', value: 'Toro, Vergine, Capricorno' }, { label: 'Temi', value: 'Denaro, lavoro, sicurezza, corpo' }],
    faq: [{ q: 'Denari e Pentacoli sono la stessa cosa?', a: 'Sì, a seconda del mazzo questo seme si chiama Denari, Pentacoli o Dischi.' }] },
  court: { title: 'Figure di corte dei tarocchi: le 16 carte', description: 'Persona, tratto o situazione? Come leggere le 16 figure di corte – Fante, Cavaliere, Regina, Re – con ranghi ed elementi.', h1: 'Figure di corte: Fante, Cavaliere, Regina e Re',
    intro: ['Le 16 figure di corte sono le «persone» dei tarocchi: ogni seme ha Fante, Cavaliere, Regina e Re. Possono indicare una persona, una tua qualità o il modo di affrontare una situazione.', 'Chiave: il rango indica la maturità, il seme l’elemento. Il Fante impara, il Cavaliere agisce, la Regina nutre dall’interno, il Re guida verso l’esterno.'],
    facts: [{ label: 'Fante', value: 'Apprendimento, messaggi' }, { label: 'Cavaliere', value: 'Movimento, azione' }, { label: 'Regina', value: 'Maturità interiore, intuizione' }, { label: 'Re', value: 'Guida, responsabilità' }],
    faq: [{ q: 'Le figure di corte indicano sempre una persona?', a: 'Non sempre: possono essere una qualità o un atteggiamento. Lo decide il contesto della stesa.' }] },
}

const fr: Copy = {
  major: { title: 'Arcanes Majeurs : signification des 22 cartes', description: 'Du Mat au Monde : les 22 Arcanes Majeurs du tarot et leur signification, à l’endroit et inversés, en amour et en réponse oui ou non.', h1: 'Arcanes Majeurs : les 22 cartes et leur signification',
    intro: ['Les Arcanes Majeurs sont 22 cartes numérotées de 0 (Le Mat) à XXI (Le Monde). Ils ne décrivent pas le quotidien mais les grands thèmes de la vie et des archétypes : départ, amour, perte, renouveau, maturité.', 'On les lit souvent comme le « voyage du Mat » : chaque carte est une étape de croissance, pas un destin figé. Sur 4mytarot, les cartes servent de pistes de réflexion ; chacune renvoie à sa fiche du lexique et à sa signification en amour, au travail, en spiritualité et pour les décisions.'],
    faq: [{ q: 'Combien de cartes comptent les Arcanes Majeurs ?', a: '22 cartes, de 0 (Le Mat) à XXI (Le Monde). Avec les 56 Arcanes Mineurs, elles forment le jeu complet de 78 cartes.' }, { q: 'La Mort (l’Arcane sans nom) est-elle négative ?', a: 'Non. Elle parle presque toujours d’une fin qui laisse place à du nouveau.' }] },
  minor: { title: 'Arcanes Mineurs : les 56 cartes en 4 couleurs', description: 'Bâtons, Coupes, Épées et Deniers : les 56 Arcanes Mineurs du tarot, leurs éléments, le sens des nombres de 1 à 10 et les cartes de cour.', h1: 'Arcanes Mineurs : les 56 cartes des quatre couleurs',
    intro: ['Les Arcanes Mineurs comptent 56 cartes en quatre couleurs : Bâtons (feu), Coupes (eau), Épées (air) et Deniers (terre). Chaque couleur a dix cartes numérotées et quatre cartes de cour : Page, Cavalier, Reine et Roi.', 'Clé simple : la couleur indique le domaine, le nombre l’étape. L’As est un début, le Cinq un conflit, le Dix un aboutissement.'],
    faq: [{ q: 'Combien de cartes comptent les Arcanes Mineurs ?', a: '56 : quatre couleurs de dix cartes numérotées et quatre cartes de cour chacune.' }, { q: 'Quel élément pour chaque couleur ?', a: 'Bâtons : feu. Coupes : eau. Épées : air. Deniers : terre.' }] },
  wands: { title: 'Bâtons au tarot : signification des 14 cartes', description: 'Feu, énergie et initiative : la signification des 14 cartes de Bâtons, de l’As au Roi, à l’endroit et inversées, en amour et en oui ou non.', h1: 'Bâtons au tarot : signification des 14 cartes',
    intro: ['Les Bâtons sont la couleur du feu : énergie, passion, initiative et courage. Ils sortent souvent dans les questions de projets, d’objectifs et de motivation.', 'À l’endroit, élan et croissance ; à l’envers, énergie bloquée, impatience ou fatigue.'],
    facts: [{ label: 'Élément', value: 'Feu' }, { label: 'Signes', value: 'Bélier, Lion, Sagittaire' }, { label: 'Thèmes', value: 'Énergie, passion, projets, courage' }],
    faq: [{ q: 'Quel est l’élément des Bâtons ?', a: 'Le feu, avec les signes Bélier, Lion et Sagittaire.' }] },
  cups: { title: 'Coupes au tarot : signification des 14 cartes', description: 'Eau, émotions et relations : la signification des 14 cartes de Coupes, de l’As au Roi, à l’endroit et inversées, en amour et en oui ou non.', h1: 'Coupes au tarot : signification des 14 cartes',
    intro: ['Les Coupes sont la couleur de l’eau : sentiments, amour, amitié et intuition. Elles sortent souvent dans les questions de couple.', 'À l’endroit, des émotions qui circulent ; à l’envers, des sentiments bloqués ou une déception. Le Neuf de Coupes est la traditionnelle « carte des vœux ».'],
    facts: [{ label: 'Élément', value: 'Eau' }, { label: 'Signes', value: 'Cancer, Scorpion, Poissons' }, { label: 'Thèmes', value: 'Émotions, amour, relations, intuition' }],
    faq: [{ q: 'Quel est l’élément des Coupes ?', a: 'L’eau, avec les signes Cancer, Scorpion et Poissons.' }] },
  swords: { title: 'Épées au tarot : signification des 14 cartes', description: 'Air, pensées et clarté : la signification des 14 cartes d’Épées, de l’As au Roi, à l’endroit et inversées, en amour et en oui ou non.', h1: 'Épées au tarot : signification des 14 cartes',
    intro: ['Les Épées sont la couleur de l’air : pensées, paroles, vérité, décisions et conflits. Elles montrent surtout où la clarté est nécessaire.', 'À l’endroit, lucidité et honnêteté ; à l’envers, ruminations et doutes.'],
    facts: [{ label: 'Élément', value: 'Air' }, { label: 'Signes', value: 'Gémeaux, Balance, Verseau' }, { label: 'Thèmes', value: 'Pensées, communication, vérité, décisions' }],
    faq: [{ q: 'Les Épées sont-elles toujours négatives ?', a: 'Non : elles montrent des tensions, mais aussi l’issue, par l’honnêteté et une décision consciente.' }] },
  pentacles: { title: 'Deniers au tarot : signification des 14 cartes', description: 'Terre, argent et sécurité : la signification des 14 cartes de Deniers, de l’As au Roi, à l’endroit et inversées, au travail et en oui ou non.', h1: 'Deniers au tarot : signification des 14 cartes',
    intro: ['Les Deniers sont la couleur de la terre : argent, travail, corps et sécurité. Ils montrent comment tu construis et entretiens tes ressources.', 'À l’endroit, stabilité et croissance ; à l’envers, insécurité ou attachement excessif.'],
    facts: [{ label: 'Élément', value: 'Terre' }, { label: 'Signes', value: 'Taureau, Vierge, Capricorne' }, { label: 'Thèmes', value: 'Argent, travail, sécurité, corps' }],
    faq: [{ q: 'Deniers et Pentacles, c’est pareil ?', a: 'Oui. Selon le jeu, cette couleur s’appelle Deniers, Pentacles ou Disques ; sur 4mytarot, nous disons toujours Deniers.' }] },
  court: { title: 'Cartes de cour du tarot : les 16 cartes', description: 'Une personne, un trait ou une situation ? Comment lire les 16 cartes de cour du tarot – Page, Cavalier, Reine, Roi – selon leur rang et leur élément.', h1: 'Cartes de cour : Page, Cavalier, Reine et Roi',
    intro: ['Les 16 cartes de cour sont les « personnages » du tarot : chaque couleur a un Page, un Cavalier, une Reine et un Roi. Elles peuvent désigner une personne, une qualité en toi ou la façon d’aborder une situation.', 'Clé : le rang indique la maturité, la couleur l’élément. Le Page apprend, le Cavalier agit, la Reine nourrit de l’intérieur, le Roi dirige vers l’extérieur.'],
    facts: [{ label: 'Page', value: 'Apprentissage, messages' }, { label: 'Cavalier', value: 'Mouvement, action' }, { label: 'Reine', value: 'Maturité intérieure, intuition' }, { label: 'Roi', value: 'Direction, responsabilité' }],
    faq: [{ q: 'Une carte de cour représente-t-elle toujours une personne ?', a: 'Pas toujours : ce peut être une qualité ou une attitude. C’est le contexte du tirage qui tranche.' }] },
}

const tr: Copy = {
  major: { title: 'Büyük Arkana Anlamları: 22 Kartın Tamamı', description: 'Deli’den Dünya’ya Büyük Arkana’nın 22 kartı: her kartın düz ve ters anlamı, aşktaki yorumu ve evet/hayır cevabı. Deli’nin yolculuğunu da keşfet.', h1: 'Büyük Arkana: 22 Kart ve Anlamları',
    intro: ['Büyük Arkana, 0 (Deli) ile XXI (Dünya) arasında numaralandırılmış 22 karttan oluşur. Günlük olayları değil, büyük yaşam temalarını ve arketipleri anlatır: başlangıç, aşk, kayıp, yenilenme, olgunluk.', 'Pek çok kişi bu kartları “Deli’nin yolculuğu” olarak okur: her kart sabit bir kader değil, bir gelişim aşamasıdır. 4mytarot’ta kartları, kendin üzerine düşünmen için birer ipucu olarak kullanıyoruz. Aşağıdaki her kart, ayrıntılı sözlük sayfasına ve aşk, kariyer, maneviyat ve kararlardaki anlamına bağlantı verir.'],
    faq: [{ q: 'Büyük Arkana kaç karttan oluşur?', a: '22 karttan: 0 (Deli) ile XXI (Dünya) arası. 56 Küçük Arkana kartıyla birlikte 78 kartlık desteyi oluşturur.' }, { q: 'Ölüm kartı kötü mü?', a: 'Hayır. Tarotta neredeyse her zaman yeniye yer açan bir sonu anlatır.' }] },
  minor: { title: 'Küçük Arkana: 4 Seride 56 Kart', description: 'Asalar, Kupalar, Kılıçlar ve Tılsımlar: elementler, 1–10 sayılarının anlamı, saray kartları ve 56 kartın tamamı.', h1: 'Küçük Arkana: Dört Serinin 56 Kartı',
    intro: ['Küçük Arkana dört seride 56 karttan oluşur: Asalar (ateş), Kupalar (su), Kılıçlar (hava) ve Tılsımlar (toprak). Her seride As’tan Onlu’ya on sayı kartı ve dört saray kartı vardır: Prens, Şövalye, Kraliçe ve Kral.', 'Kısaca: seri yaşam alanını, sayı ise gelişim aşamasını gösterir. As bir başlangıç, Beşli bir çatışma, Onlu bir tamamlanmadır.'],
    faq: [{ q: 'Küçük Arkana kaç karttan oluşur?', a: '56 karttan: her biri on sayı kartı ve dört saray kartından oluşan dört seri.' }, { q: 'Hangi seri hangi elemente ait?', a: 'Asalar ateşe, Kupalar suya, Kılıçlar havaya, Tılsımlar toprağa aittir.' }] },
  wands: { title: 'Asalar Tarot Anlamı: 14 Kartın Tamamı', description: 'Ateş, enerji ve girişim: As’tan Kral’a 14 Asa kartının düz ve ters anlamı, aşktaki yorumu ve evet/hayır cevabı tek sayfada.', h1: 'Tarotta Asalar: 14 Asa Kartının Anlamı',
    intro: ['Asalar ateşin serisidir: enerji, tutku, girişim ve cesaret. Projeler, hedefler ve motivasyonla ilgili sorularda sık görünür.', 'Düz geldiğinde ivme ve büyüme, ters geldiğinde tıkanmış enerji, sabırsızlık veya yorgunluk anlatır.'],
    facts: [{ label: 'Element', value: 'Ateş' }, { label: 'Burçlar', value: 'Koç, Aslan, Yay' }, { label: 'Temalar', value: 'Enerji, tutku, projeler, cesaret' }],
    faq: [{ q: 'Asaların elementi nedir?', a: 'Ateş; ateş burçları Koç, Aslan ve Yay ile ilişkilidir.' }] },
  cups: { title: 'Kupalar Tarot Anlamı: 14 Kartın Tamamı', description: 'Su, duygular ve ilişkiler: As’tan Kral’a 14 Kupa kartının düz ve ters anlamı, aşktaki yorumu ve evet/hayır cevabı tek sayfada.', h1: 'Tarotta Kupalar: 14 Kupa Kartının Anlamı',
    intro: ['Kupalar suyun serisidir: duygular, aşk, dostluk ve sezgi. İlişki sorularında sıkça görünür.', 'Düz geldiğinde akan duyguları, ters geldiğinde tıkanmış duyguları veya hayal kırıklığını anlatır. Kupaların Dokuzlusu geleneksel olarak “dilek kartı”dır.'],
    facts: [{ label: 'Element', value: 'Su' }, { label: 'Burçlar', value: 'Yengeç, Akrep, Balık' }, { label: 'Temalar', value: 'Duygular, aşk, ilişkiler, sezgi' }],
    faq: [{ q: 'Kupaların elementi nedir?', a: 'Su; su burçları Yengeç, Akrep ve Balık ile ilişkilidir.' }] },
  swords: { title: 'Kılıçlar Tarot Anlamı: 14 Kartın Tamamı', description: 'Hava, düşünceler ve netlik: As’tan Kral’a 14 Kılıç kartının düz ve ters anlamı, aşktaki yorumu ve evet/hayır cevabı tek sayfada.', h1: 'Tarotta Kılıçlar: 14 Kılıç Kartının Anlamı',
    intro: ['Kılıçlar havanın serisidir: düşünceler, sözler, gerçek, kararlar ve çatışmalar. En çok netliğe nerede ihtiyaç olduğunu gösterir.', 'Düz geldiğinde içgörü ve dürüstlük, ters geldiğinde kuruntu ve şüphe anlatır.'],
    facts: [{ label: 'Element', value: 'Hava' }, { label: 'Burçlar', value: 'İkizler, Terazi, Kova' }, { label: 'Temalar', value: 'Düşünceler, iletişim, gerçek, kararlar' }],
    faq: [{ q: 'Kılıç kartları hep olumsuz mu?', a: 'Hayır. Gerginliği gösterirler, ama dürüstlük ve bilinçli bir kararla bulunacak çıkış yolunu da.' }] },
  pentacles: { title: 'Tılsımlar Tarot Anlamı: 14 Kartın Tamamı', description: 'Toprak, para ve güven: As’tan Kral’a 14 Tılsım kartının düz ve ters anlamı, kariyerdeki yorumu ve evet/hayır cevabı tek sayfada.', h1: 'Tarotta Tılsımlar: 14 Tılsım Kartının Anlamı',
    intro: ['Tılsımlar (Pentagramlar) toprağın serisidir: para, iş, beden ve güven. Kaynaklarını nasıl kurduğunu ve koruduğunu gösterir.', 'Düz geldiğinde istikrar ve büyüme, ters geldiğinde güvensizlik veya aşırı tutunma anlatır.'],
    facts: [{ label: 'Element', value: 'Toprak' }, { label: 'Burçlar', value: 'Boğa, Başak, Oğlak' }, { label: 'Temalar', value: 'Para, kariyer, güven, beden' }],
    faq: [{ q: 'Tılsımların elementi nedir?', a: 'Toprak; toprak burçları Boğa, Başak ve Oğlak ile ilişkilidir.' }] },
  court: { title: 'Tarot Saray Kartları: 16 Kartın Tamamı', description: 'Bir kişi mi, bir özellik mi, bir durum mu? 16 saray kartını (Prens, Şövalye, Kraliçe, Kral) nasıl okuyacağını öğren.', h1: 'Saray Kartları: Prens, Şövalye, Kraliçe ve Kral',
    intro: ['16 saray kartı tarotun “kişileridir”: her seride Prens, Şövalye, Kraliçe ve Kral bulunur. Belirli bir kişiyi, sendeki bir özelliği veya bir duruma yaklaşım biçimini gösterebilir.', 'Kısaca: rütbe olgunluk düzeyini, seri elementi gösterir. Prens öğrenir, Şövalye harekete geçer, Kraliçe içten besler, Kral dışarıya yön verir.'],
    facts: [{ label: 'Prens', value: 'Öğrenme, mesajlar' }, { label: 'Şövalye', value: 'Hareket, eylem' }, { label: 'Kraliçe', value: 'İç olgunluk, sezgi' }, { label: 'Kral', value: 'Liderlik, sorumluluk' }],
    faq: [{ q: 'Saray kartları her zaman bir kişiyi mi gösterir?', a: 'Her zaman değil: bir özellik veya tutum da olabilir. Açılımın bağlamı belirler.' }] },
}

export const TAROT_GROUP_COPY: Record<Language, Copy> = { de, en, es, it, fr, tr }

/** Section headings and labels of the hub page template. */
export const GROUP_PAGE_LABELS: Record<
  Language,
  { atAGlance: string; card: string; keywords: string; answer: string; meaning: string; upright: string; reversed: string; love: string; readMore: string; faq: string; otherGroups: string; yesCards: (g: string) => string; yesAnswer: (list: string) => string; reversedTitle: string; reversedText: string }
> = {
  de: { atAGlance: 'Alle Karten auf einen Blick', card: 'Karte', keywords: 'Schlüsselwörter', answer: 'Ja/Nein', meaning: 'Bedeutung', upright: 'Aufrecht', reversed: 'Umgekehrt', love: 'Liebe', readMore: 'Ausführliche Bedeutung', faq: 'Häufige Fragen', otherGroups: 'Weitere Kartengruppen', yesCards: (g) => `Welche Karten der ${g} bedeuten Ja?`, yesAnswer: (l) => `Als klares Ja gelten: ${l}.`, reversedTitle: 'Umgekehrte Karten deuten', reversedText: 'Liegt eine Karte umgekehrt, ist ihre Energie nicht ins Gegenteil verkehrt, sondern gebremst, nach innen gerichtet oder noch nicht ausgereift. Frage dich: Was hindert dieses Thema gerade daran, sich zu entfalten?' },
  en: { atAGlance: 'All cards at a glance', card: 'Card', keywords: 'Keywords', answer: 'Yes/No', meaning: 'Meaning', upright: 'Upright', reversed: 'Reversed', love: 'Love', readMore: 'Full meaning', faq: 'Frequently asked questions', otherGroups: 'Other card groups', yesCards: (g) => `Which ${g} cards mean yes?`, yesAnswer: (l) => `These count as a clear yes: ${l}.`, reversedTitle: 'Reading reversed cards', reversedText: 'A reversed card does not turn into its opposite; its energy is slowed, turned inward or not yet mature. Ask yourself: what is keeping this theme from unfolding right now?' },
  es: { atAGlance: 'Todas las cartas de un vistazo', card: 'Carta', keywords: 'Palabras clave', answer: 'Sí/No', meaning: 'Significado', upright: 'Al derecho', reversed: 'Invertida', love: 'Amor', readMore: 'Significado completo', faq: 'Preguntas frecuentes', otherGroups: 'Otros grupos de cartas', yesCards: (g) => `¿Qué cartas de ${g} significan sí?`, yesAnswer: (l) => `Cuentan como un sí claro: ${l}.`, reversedTitle: 'Cartas invertidas', reversedText: 'Una carta invertida no se convierte en lo contrario: su energía está frenada, vuelta hacia dentro o aún no madura. Pregúntate qué impide que este tema se desarrolle ahora.' },
  it: { atAGlance: 'Tutte le carte in sintesi', card: 'Carta', keywords: 'Parole chiave', answer: 'Sì/No', meaning: 'Significato', upright: 'Dritta', reversed: 'Rovesciata', love: 'Amore', readMore: 'Significato completo', faq: 'Domande frequenti', otherGroups: 'Altri gruppi di carte', yesCards: (g) => `Quali carte di ${g} significano sì?`, yesAnswer: (l) => `Valgono come un sì chiaro: ${l}.`, reversedTitle: 'Carte rovesciate', reversedText: 'Una carta rovesciata non diventa il suo opposto: la sua energia è frenata, rivolta all’interno o non ancora matura. Chiediti cosa impedisce a questo tema di svilupparsi ora.' },
  fr: { atAGlance: 'Toutes les cartes en un coup d’œil', card: 'Carte', keywords: 'Mots-clés', answer: 'Oui/Non', meaning: 'Signification', upright: 'À l’endroit', reversed: 'À l’envers', love: 'Amour', readMore: 'Signification complète', faq: 'Questions fréquentes', otherGroups: 'Autres groupes de cartes', yesCards: (g) => `Quelles cartes des ${g} signifient oui ?`, yesAnswer: (l) => `Elles comptent comme un oui clair : ${l}.`, reversedTitle: 'Lire les cartes à l’envers', reversedText: 'Une carte à l’envers ne devient pas son contraire : son énergie est freinée, tournée vers l’intérieur ou pas encore mûre. Demande-toi ce qui empêche ce thème de s’épanouir maintenant.' },
  tr: { atAGlance: 'Tüm kartlara genel bakış', card: 'Kart', keywords: 'Anahtar kelimeler', answer: 'Evet/Hayır', meaning: 'Anlam', upright: 'Düz', reversed: 'Ters', love: 'Aşk', readMore: 'Ayrıntılı anlam', faq: 'Sık sorulan sorular', otherGroups: 'Diğer kart grupları', yesCards: (g) => `${g} serisinde hangi kartlar evet anlamına gelir?`, yesAnswer: (l) => `Açık bir evet sayılanlar: ${l}.`, reversedTitle: 'Ters kartları okumak', reversedText: 'Ters gelen bir kart zıt anlamına dönüşmez; enerjisi yavaşlamış, içe dönmüş veya henüz olgunlaşmamıştır. Kendine sor: Bu temanın şu an gelişmesini ne engelliyor?' },
}
