/**
 * Copy of the tarot year card page, per language. `{year}`, `{card}` and the worked example are
 * filled in at render time, so the page rolls over to the next year by itself
 * (see defaultYearCardYear in src/utils/yearCard.ts).
 */
import type { Language } from '../i18n/types'

export interface YearCardCopy {
  title: string
  description: string
  h1: string
  lead: string
  form: { day: string; month: string; year: string; submit: string }
  result: string
  again: string
  readMore: string
  universalTitle: string
  universalText: string
  howTitle: string
  how: string[]
  /** Worked example for a birthday on 14 March. {year}, {steps} (yearCardSteps), {card}. */
  example: string
  listTitle: string
  listIntro: string
  /** Which of the 22 cards can come up in the year (possibleYearCards). {year}, {count}. */
  listYear: string
  /** Heading of one card: people search "year card 16". {n}, {card}. */
  cardHeading: string
  /** The sums of day and month that lead to the card in the year. {year}, {sums}. */
  sums: string
  /** A card that cannot come up in the year. {year}. */
  notInYear: string
  /** One sentence per Major Arcana card (index = card id 0-21): the theme of a year under it. */
  themes: string[]
  workTitle: string
  work: string[]
  /** {year}; the first two also use {steps}, {card}, {count}, {cards}, {min} and {max}. */
  faq: { q: string; a: string }[]
}

const de: YearCardCopy = {
  title: 'Tarot-Jahreskarte {year} berechnen – kostenlos & sofort',
  description:
    'Berechne deine Tarot-Jahreskarte {year} aus deinem Geburtstag: kostenlos, ohne Anmeldung. Mit Bedeutung aller 22 Jahreskarten und der Karte des Jahres {year}.',
  h1: 'Tarot-Jahreskarte {year} berechnen',
  lead:
    'Deine Jahreskarte {year} ist eine der 22 Großen Arkana und steht für das Thema, das dich durch das Jahr begleitet. Gib deinen Geburtstag ein – die Karte wird nicht gezogen, sondern berechnet.',
  form: { day: 'Tag', month: 'Monat', year: 'Jahr', submit: 'Jahreskarte berechnen' },
  result: 'Deine Jahreskarte {year}',
  again: 'Andere Person berechnen',
  readMore: 'Mehr über {card} im Tarot-Lexikon',
  universalTitle: 'Die Karte des Jahres {year}: {card}',
  universalText:
    'Unabhängig vom Geburtstag hat auch jedes Jahr selbst eine Karte: Du bildest die Quersumme der Jahreszahl. Für {year} ergibt sich {card}. Sie beschreibt die Stimmung, die alle teilen, während deine persönliche Jahreskarte zeigt, wie du sie erlebst.',
  howTitle: 'So wird die Jahreskarte berechnet',
  how: [
    'Addiere deinen Geburtstag (Tag und Monat) zur Jahreszahl des Jahres, das dich interessiert. Das Geburtsjahr spielt keine Rolle.',
    'Bilde von der Summe die Quersumme und wiederhole das, bis die Zahl 22 oder kleiner ist. Die Zahl entspricht der Nummer einer Karte der Großen Arkana im Rider-Waite-Smith-Tarot; die 22 steht für den Narren (0).',
  ],
  example: 'Beispiel für {year}: Geburtstag am 14. März → {steps} → {card}.',
  listTitle: 'Alle 22 Jahreskarten und ihr Thema',
  listIntro:
    'Jede Jahreskarte setzt einen Schwerpunkt. Sie sagt nicht voraus, was passiert, sondern lädt dich ein, ein Thema bewusst durch das Jahr zu tragen.',
  listYear: '{year} können {count} der 22 Karten vorkommen. Bei jeder steht, welche Summe aus Tag und Monat deines Geburtstags zu ihr führt: Der 14. März ergibt zum Beispiel 14 + 3 = 17.',
  cardHeading: 'Jahreskarte {n}: {card}',
  sums: '{year}: Tag + Monat = {sums}',
  notInYear: 'Kommt {year} nicht vor',
  themes: [
    'Ein Jahr des Aufbruchs: Neues ausprobieren, ohne schon alles zu wissen.',
    'Ein Jahr der Umsetzung: Du hast mehr Werkzeuge, als du denkst – jetzt kommt es darauf an, sie zu nutzen.',
    'Ein Jahr der leisen Erkenntnis: Intuition, Rückzug und das, was zwischen den Zeilen steht.',
    'Ein Jahr des Wachstums: Fülle, Kreativität und Fürsorge für dich und andere.',
    'Ein Jahr der Struktur: klare Entscheidungen, Verantwortung und ein stabiles Fundament.',
    'Ein Jahr des Lernens: Werte prüfen, Wissen vertiefen, gute Lehrer finden – oder einer sein.',
    'Ein Jahr der Wahl: Beziehungen und Entscheidungen, hinter denen du mit ganzem Herzen stehst.',
    'Ein Jahr der Richtung: Ziele verfolgen und die Kräfte bündeln, die in verschiedene Richtungen ziehen.',
    'Ein Jahr der inneren Stärke: Geduld, Mut und ein liebevoller Umgang mit dir selbst.',
    'Ein Jahr der Besinnung: weniger Lärm, mehr Klarheit darüber, was dir wirklich wichtig ist.',
    'Ein Jahr der Wendepunkte: Zyklen schließen sich, neue beginnen – Beweglichkeit hilft.',
    'Ein Jahr des Ausgleichs: Ehrlichkeit, faire Entscheidungen und die Folgen eigenen Handelns.',
    'Ein Jahr des Perspektivwechsels: innehalten, loslassen und Dinge neu sehen.',
    'Ein Jahr der Verwandlung: Abschied von Altem, damit Platz für Neues entsteht.',
    'Ein Jahr der Balance: das richtige Maß finden und Gegensätze geduldig verbinden.',
    'Ein Jahr der Ehrlichkeit mit dir selbst: Muster erkennen, die dich festhalten, und sie lockern.',
    'Ein Jahr der Umbrüche: Was nicht trägt, zeigt sich – und macht Platz für Echtes.',
    'Ein Jahr der Hoffnung: Heilung, Vertrauen und ein Ziel, das dich leitet.',
    'Ein Jahr der Träume und Ahnungen: Unsicherheit aushalten und dem Gefühl Raum geben.',
    'Ein Jahr der Lebensfreude: Klarheit, Erfolg und Wärme, die du teilen kannst.',
    'Ein Jahr des Erwachens: Bilanz ziehen und einem inneren Ruf folgen.',
    'Ein Jahr des Abschlusses: Ein Kapitel rundet sich, und du siehst, wie weit du gekommen bist.',
  ],
  workTitle: 'So arbeitest du mit deiner Jahreskarte',
  work: [
    'Lies die Bedeutung deiner Karte im Lexikon und notiere die zwei, drei Stichworte, die dich ansprechen.',
    'Stell die Karte als Bild oder Notiz dorthin, wo du sie oft siehst – etwa in dein Tagebuch.',
    'Schau zu Beginn jedes Monats kurz zurück: Wo hat sich das Thema der Karte gezeigt?',
    'Ziehe zusätzlich eine Tageskarte, wenn du im Alltag einen konkreten Impuls suchst.',
  ],
  faq: [
    { q: 'Welche Jahreskarte habe ich {year}?', a: 'Das hängt nur von Tag und Monat deines Geburtstags ab. Zähle beides zu {year} hinzu und bilde die Quersumme, bis die Zahl höchstens 22 ist. Bei einem Geburtstag am 14. März: {steps}, also {card}. Der Rechner oben zeigt dir deine Karte mit einem Klick.' },
    { q: 'Welche Jahreskarten sind {year} möglich?', a: '{year} kommen {count} der 22 Karten vor: {cards}. Der Grund: Tag und Monat ergeben zusammen höchstens 43, die Rechnung startet also immer mit einer Zahl zwischen {min} und {max}.' },
    {
      q: 'Ist die Jahreskarte eine Vorhersage?',
      a: 'Nein. Die Jahreskarte beschreibt ein Thema, mit dem du dich im Jahr beschäftigen kannst. Was daraus wird, hängt von deinen Entscheidungen ab. Viele nutzen sie als Leitbild für das Jahr, ähnlich wie einen Vorsatz.',
    },
    {
      q: 'Warum zählt mein Geburtsjahr nicht?',
      a: 'Bei der Jahreskarte geht es um ein bestimmtes Kalenderjahr. Deshalb rechnest du deinen Geburtstag (Tag und Monat) mit der Jahreszahl dieses Jahres zusammen. Mit deinem Geburtsjahr berechnet man dagegen deine Lebens- oder Seelenkarte.',
    },
    {
      q: 'Gilt die Jahreskarte ab Neujahr oder ab meinem Geburtstag?',
      a: 'Beide Varianten sind verbreitet. Viele lassen die Karte am 1. Januar beginnen, andere ab dem eigenen Geburtstag. Wähle die Sichtweise, die sich für dich stimmiger anfühlt, und bleib dann dabei.',
    },
    {
      q: 'Warum ist die 11 im Marseille-Tarot die Kraft?',
      a: 'Wir rechnen mit der Nummerierung des Rider-Waite-Smith-Tarots: Dort ist die Gerechtigkeit Karte XI und die Kraft Karte VIII. Im Tarot de Marseille ist es umgekehrt, die Gerechtigkeit trägt die VIII und die Kraft die XI. Legst du mit einem Marseille-Deck und ergibt deine Rechnung 8 oder 11, lies deine Jahreskarte nach der Nummerierung deines Decks: Die Zahl bleibt gleich, nur die Karte wechselt.',
    },
    {
      q: 'Kann ich die Jahreskarte für andere Personen berechnen?',
      a: 'Ja, du brauchst nur Tag und Monat des Geburtstags. Die Rechnung ist für alle gleich und kostenlos; wir speichern keine eingegebenen Daten.',
    },
  ],
}

const en: YearCardCopy = {
  title: 'Tarot Year Card {year} Calculator – Free & Instant',
  description:
    'Calculate your tarot year card for {year} from your birthday – free, no sign-up. With the meaning of all 22 year cards and the card of the year {year}.',
  h1: 'Tarot Year Card {year}: Calculate Yours',
  lead:
    'Your {year} year card is one of the 22 Major Arcana and names the theme that travels with you through the year. Enter your birthday – the card is not drawn, it is calculated.',
  form: { day: 'Day', month: 'Month', year: 'Year', submit: 'Calculate year card' },
  result: 'Your year card for {year}',
  again: 'Calculate for someone else',
  readMore: 'More about {card} in the tarot lexicon',
  universalTitle: 'The card of the year {year}: {card}',
  universalText:
    'Every year also has a card of its own, regardless of birthdays: add up the digits of the year. For {year} that gives {card}. It describes the mood everyone shares, while your personal year card shows how you experience it.',
  howTitle: 'How the year card is calculated',
  how: [
    'Add your birthday (day and month) to the number of the year you are curious about. Your birth year does not count.',
    'Add up the digits of the result and repeat until the number is 22 or less. The result is the number of a Major Arcana card in the Rider-Waite-Smith tarot; 22 stands for The Fool (0).',
  ],
  example: 'Example for {year}: birthday on 14 March → {steps} → {card}.',
  listTitle: 'All 22 year cards and their themes',
  listIntro:
    'Each year card sets a focus. It does not predict what will happen; it invites you to carry one theme consciously through the year.',
  listYear: 'In {year}, {count} of the 22 cards can come up. Each one shows which sum of the day and month of your birthday leads to it: 14 March, for example, gives 14 + 3 = 17.',
  cardHeading: 'Year card {n}: {card}',
  sums: '{year}: day + month = {sums}',
  notInYear: 'Does not come up in {year}',
  themes: [
    'A year of setting out: trying new things before you know everything.',
    'A year of making things happen: you have more tools than you think – now use them.',
    'A year of quiet insight: intuition, retreat and what is said between the lines.',
    'A year of growth: abundance, creativity and care for yourself and others.',
    'A year of structure: clear decisions, responsibility and a stable foundation.',
    'A year of learning: questioning values, deepening knowledge, finding good teachers – or being one.',
    'A year of choice: relationships and decisions you can stand behind with your whole heart.',
    'A year of direction: pursuing goals and harnessing forces that pull in different directions.',
    'A year of inner strength: patience, courage and treating yourself with kindness.',
    'A year of reflection: less noise, more clarity about what really matters to you.',
    'A year of turning points: cycles close, new ones begin – flexibility helps.',
    'A year of balance: honesty, fair decisions and the consequences of your own actions.',
    'A year of new perspectives: pausing, letting go and seeing things differently.',
    'A year of transformation: saying goodbye to the old so the new has room.',
    'A year of moderation: finding the right measure and patiently bringing opposites together.',
    'A year of honesty with yourself: spotting patterns that hold you back and loosening them.',
    'A year of upheaval: what does not hold up comes to light – and makes room for what is real.',
    'A year of hope: healing, trust and a goal that guides you.',
    'A year of dreams and hunches: living with uncertainty and giving your feelings room.',
    'A year of joy: clarity, success and warmth you can share.',
    'A year of awakening: taking stock and following an inner calling.',
    'A year of completion: a chapter comes full circle and you see how far you have come.',
  ],
  workTitle: 'How to work with your year card',
  work: [
    'Read your card in the lexicon and note the two or three keywords that speak to you.',
    'Keep the card as an image or note where you see it often – in your journal, for example.',
    'At the start of each month, look back briefly: where did the card’s theme show up?',
    'Draw a card of the day as well when you want a concrete prompt for everyday life.',
  ],
  faq: [
    { q: 'What is my tarot year card for {year}?', a: 'It depends only on the day and month of your birthday. Add both to {year}, then add up the digits until the number is 22 or less. For a birthday on 14 March: {steps}, so {card}. The calculator above shows your card in one click.' },
    { q: 'Which year cards are possible in {year}?', a: 'In {year}, {count} of the 22 cards can come up: {cards}. The reason: day and month add up to 43 at most, so the calculation always starts with a number between {min} and {max}.' },
    {
      q: 'Is the year card a prediction?',
      a: 'No. The year card describes a theme you can work with during the year. What comes of it depends on your choices. Many people use it as a guiding theme for the year, much like a resolution.',
    },
    {
      q: 'Why doesn’t my birth year count?',
      a: 'The year card is about one particular calendar year, so you add your birthday (day and month) to the number of that year. Your birth year is used for different cards: your birth cards (personality and soul card).',
    },
    {
      q: 'Does the year card start on New Year’s Day or on my birthday?',
      a: 'Both views are common. Many people start the card on 1 January, others on their birthday. Choose the one that feels right to you and stick with it.',
    },
    {
      q: 'Why is 11 Strength in the Marseille tarot?',
      a: 'We calculate with the numbering of the Rider-Waite-Smith tarot, where Justice is card XI and Strength is card VIII. In the Tarot de Marseille it is the other way round: Justice is VIII and Strength is XI. If you read with a Marseille deck and your result is 8 or 11, take the card your deck gives that number: the number stays the same, only the card changes.',
    },
    {
      q: 'Can I calculate the year card for someone else?',
      a: 'Yes, you only need the day and month of their birthday. The calculation is the same for everyone and free; we do not store anything you enter.',
    },
  ],
}

const es: YearCardCopy = {
  title: 'Arcano del año {year}: calcula tu carta del tarot gratis',
  description:
    'Calcula gratis tu arcano del año {year}, la carta del año del tarot, con tu cumpleaños y sin registro. Con el significado de los 22 arcanos y el arcano de {year}.',
  h1: 'Calcula tu arcano del año {year}',
  lead:
    'Tu arcano del año {year}, también llamado arcano personal anual o carta del año, es uno de los 22 Arcanos Mayores y representa el tema que te acompaña durante todo el año. Introduce tu cumpleaños: la carta no se saca al azar, se calcula.',
  form: { day: 'Día', month: 'Mes', year: 'Año', submit: 'Calcular carta del año' },
  result: 'Tu carta del año {year}',
  again: 'Calcular para otra persona',
  readMore: 'Más sobre {card} en el léxico del tarot',
  universalTitle: 'La carta del año {year}: {card}',
  universalText:
    'Al margen de los cumpleaños, cada año tiene también su propia carta: basta con sumar las cifras del año. Para {year} el resultado es {card}. Describe el ambiente que todos compartimos, mientras que tu carta del año personal muestra cómo lo vives tú.',
  howTitle: 'Cómo se calcula la carta del año',
  how: [
    'Suma tu cumpleaños (día y mes) al número del año que te interesa. Tu año de nacimiento no cuenta.',
    'Suma las cifras del resultado y repite hasta que el número sea 22 o menor. Ese número corresponde a un Arcano Mayor del tarot Rider-Waite-Smith; el 22 representa a El Loco (0).',
  ],
  example: 'Ejemplo para {year}: cumpleaños el 14 de marzo → {steps} → {card}.',
  listTitle: 'Las 22 cartas del año y su tema',
  listIntro:
    'Cada carta del año marca un enfoque. No predice lo que va a pasar: te invita a llevar un tema de forma consciente a lo largo del año.',
  listYear: 'En {year} pueden salir {count} de las 22 cartas. En cada una ves qué suma del día y el mes de tu cumpleaños lleva a ella: el 14 de marzo, por ejemplo, da 14 + 3 = 17.',
  cardHeading: 'Carta del año {n}: {card}',
  sums: '{year}: día + mes = {sums}',
  notInYear: 'No sale en {year}',
  themes: [
    'Un año de comienzos: probar cosas nuevas sin saberlo todo de antemano.',
    'Un año para pasar a la acción: tienes más herramientas de las que crees; ahora toca usarlas.',
    'Un año de comprensión silenciosa: intuición, recogimiento y lo que se dice entre líneas.',
    'Un año de crecimiento: abundancia, creatividad y cuidado de ti y de los demás.',
    'Un año de estructura: decisiones claras, responsabilidad y una base estable.',
    'Un año de aprendizaje: revisar valores, profundizar conocimientos, encontrar buenos maestros… o serlo.',
    'Un año de elecciones: relaciones y decisiones con las que te comprometes de todo corazón.',
    'Un año de rumbo: perseguir metas y unir las fuerzas que tiran en direcciones distintas.',
    'Un año de fuerza interior: paciencia, valor y tratarte con cariño.',
    'Un año de introspección: menos ruido y más claridad sobre lo que de verdad te importa.',
    'Un año de puntos de inflexión: unos ciclos se cierran y otros empiezan; la flexibilidad ayuda.',
    'Un año de equilibrio: honestidad, decisiones justas y las consecuencias de tus propios actos.',
    'Un año de cambio de perspectiva: detenerte, soltar y ver las cosas de otra manera.',
    'Un año de transformación: despedirte de lo viejo para dejar espacio a lo nuevo.',
    'Un año de moderación: encontrar la medida justa y unir los opuestos con paciencia.',
    'Un año de sinceridad contigo: reconocer los patrones que te atan y aflojarlos.',
    'Un año de sacudidas: lo que no se sostiene sale a la luz y deja sitio a lo auténtico.',
    'Un año de esperanza: sanación, confianza y una meta que te guía.',
    'Un año de sueños e intuiciones: convivir con la incertidumbre y dar espacio a lo que sientes.',
    'Un año de alegría de vivir: claridad, éxito y una calidez que puedes compartir.',
    'Un año de despertar: hacer balance y seguir una llamada interior.',
    'Un año de cierre: un capítulo se completa y ves todo el camino que has recorrido.',
  ],
  workTitle: 'Cómo trabajar con tu carta del año',
  work: [
    'Lee el significado de tu carta en el léxico y apunta las dos o tres palabras clave que más te digan.',
    'Ten la carta, en imagen o en una nota, donde la veas a menudo; por ejemplo, en tu diario.',
    'Al empezar cada mes, mira un momento atrás: ¿dónde ha aparecido el tema de la carta?',
    'Saca además una carta del día cuando busques un impulso concreto para el día a día.',
  ],
  faq: [
    { q: '¿Cuál es mi carta del año {year}?', a: 'Depende solo del día y el mes de tu cumpleaños. Suma los dos a {year} y después suma las cifras hasta que el número sea 22 o menos. Para un cumpleaños el 14 de marzo: {steps}, es decir, {card}. La calculadora de arriba te muestra tu carta con un clic.' },
    { q: '¿Qué cartas del año son posibles en {year}?', a: 'En {year} pueden salir {count} de las 22 cartas: {cards}. El motivo: el día y el mes suman como máximo 43, así que el cálculo empieza siempre con un número entre {min} y {max}.' },
    {
      q: '¿La carta del año es una predicción?',
      a: 'No. La carta del año describe un tema con el que puedes trabajar durante el año. Lo que salga de ello depende de tus decisiones. Mucha gente la usa como hilo conductor del año, parecido a un propósito de Año Nuevo.',
    },
    {
      q: '¿Por qué no cuenta mi año de nacimiento?',
      a: 'La carta del año se refiere a un año concreto del calendario; por eso sumas tu cumpleaños (día y mes) al número de ese año. Con tu año de nacimiento se calcula otra carta: tu carta de nacimiento, también llamada carta de vida.',
    },
    {
      q: '¿La carta del año empieza el 1 de enero o en mi cumpleaños?',
      a: 'Las dos opciones son habituales. Mucha gente cuenta la carta desde el 1 de enero; otras personas, desde su cumpleaños. Elige la que te resulte más coherente y mantenla.',
    },
    {
      q: '¿Por qué en el tarot de Marsella el arcano 11 es La Fuerza?',
      a: 'Calculamos con la numeración del tarot Rider-Waite-Smith, en la que La Justicia es el arcano XI y La Fuerza el VIII. En el tarot de Marsella es al revés: La Justicia lleva el VIII y La Fuerza el XI. Si trabajas con una baraja de Marsella y tu cálculo da 8 u 11, lee tu arcano del año según la numeración de tu baraja: el número es el mismo, solo cambia la carta.',
    },
    {
      q: '¿Puedo calcular la carta del año de otra persona?',
      a: 'Sí, solo necesitas el día y el mes de su cumpleaños. El cálculo es igual para todo el mundo y gratuito; no guardamos ningún dato que introduzcas.',
    },
  ],
}

const it: YearCardCopy = {
  title: 'Arcano dell’anno {year}: calcola la tua carta dei tarocchi',
  description:
    'Calcola gratis il tuo arcano dell’anno {year}, la carta dell’anno dei tarocchi, dal compleanno e senza registrazione. Con il significato dei 22 arcani e l’arcano del {year}.',
  h1: 'Calcola il tuo arcano dell’anno {year}',
  lead:
    'Il tuo arcano dell’anno {year}, detto anche arcano personale dell’anno o carta dell’anno, è uno dei 22 Arcani Maggiori e indica il tema che ti accompagna per tutto l’anno. Inserisci il tuo compleanno: la carta non viene estratta, viene calcolata.',
  form: { day: 'Giorno', month: 'Mese', year: 'Anno', submit: 'Calcola la carta dell’anno' },
  result: 'La tua carta dell’anno {year}',
  again: 'Calcola per un’altra persona',
  readMore: '{card}: significato nel lessico dei tarocchi',
  universalTitle: 'La carta del {year}: {card}',
  universalText:
    'Indipendentemente dal compleanno, anche ogni anno ha una sua carta: basta sommare le cifre dell’anno. Per il {year} risulta {card}. Descrive il clima che tutti condividono, mentre la tua carta dell’anno personale mostra come lo vivi tu.',
  howTitle: 'Come si calcola la carta dell’anno',
  how: [
    'Somma il tuo compleanno (giorno e mese) al numero dell’anno che ti interessa. L’anno di nascita non conta.',
    'Somma le cifre del risultato e ripeti finché il numero è 22 o inferiore. Quel numero corrisponde a un Arcano Maggiore dei tarocchi Rider-Waite-Smith; il 22 indica Il Matto (0).',
  ],
  example: 'Esempio per il {year}: compleanno il 14 marzo → {steps} → {card}.',
  listTitle: 'Tutte le 22 carte dell’anno e il loro tema',
  listIntro:
    'Ogni carta dell’anno mette l’accento su un tema. Non prevede cosa succederà: ti invita a portarlo con te, in modo consapevole, per tutto l’anno.',
  listYear: 'Nel {year} possono uscire {count} delle 22 carte. Per ognuna vedi quale somma di giorno e mese del tuo compleanno porta a lei: il 14 marzo, per esempio, dà 14 + 3 = 17.',
  cardHeading: 'Carta dell’anno {n}: {card}',
  sums: '{year}: giorno + mese = {sums}',
  notInYear: 'Non esce nel {year}',
  themes: [
    'Un anno di partenze: provare cose nuove senza sapere già tutto.',
    'Un anno di realizzazione: hai più strumenti di quanto pensi, ora si tratta di usarli.',
    'Un anno di comprensione silenziosa: intuizione, ritiro e ciò che si legge tra le righe.',
    'Un anno di crescita: abbondanza, creatività e cura di te e degli altri.',
    'Un anno di struttura: decisioni chiare, responsabilità e basi solide.',
    'Un anno di apprendimento: rivedere i valori, approfondire le conoscenze, trovare buoni maestri, o esserlo.',
    'Un anno di scelte: relazioni e decisioni in cui credi con tutto il cuore.',
    'Un anno di direzione: inseguire obiettivi e riunire le forze che tirano in direzioni diverse.',
    'Un anno di forza interiore: pazienza, coraggio e gentilezza verso di te.',
    'Un anno di raccoglimento: meno rumore, più chiarezza su ciò che conta davvero per te.',
    'Un anno di svolte: alcuni cicli si chiudono, altri iniziano; essere flessibili aiuta.',
    'Un anno di equilibrio: onestà, decisioni giuste e le conseguenze delle tue azioni.',
    'Un anno di nuove prospettive: fermarsi, lasciar andare e vedere le cose in modo diverso.',
    'Un anno di trasformazione: congedarsi dal vecchio per fare spazio al nuovo.',
    'Un anno di moderazione: trovare la giusta misura e unire con pazienza gli opposti.',
    'Un anno di sincerità verso di te: riconoscere gli schemi che ti trattengono e allentarli.',
    'Un anno di sconvolgimenti: ciò che non regge viene a galla e fa spazio a ciò che è autentico.',
    'Un anno di speranza: guarigione, fiducia e una meta che ti guida.',
    'Un anno di sogni e presentimenti: convivere con l’incertezza e dare spazio a ciò che senti.',
    'Un anno di gioia di vivere: chiarezza, successo e un calore da condividere.',
    'Un anno di risveglio: fare un bilancio e seguire una chiamata interiore.',
    'Un anno di compimento: un capitolo si chiude e vedi quanta strada hai fatto.',
  ],
  workTitle: 'Come lavorare con la tua carta dell’anno',
  work: [
    'Leggi il significato della tua carta nel lessico e annota le due o tre parole chiave che ti colpiscono.',
    'Tieni la carta, come immagine o appunto, dove la vedi spesso, per esempio nel tuo diario.',
    'All’inizio di ogni mese guarda brevemente indietro: dove si è manifestato il tema della carta?',
    'Pesca anche una carta del giorno quando cerchi uno spunto concreto per la vita di tutti i giorni.',
  ],
  faq: [
    { q: 'Qual è la mia carta dell’anno {year}?', a: 'Dipende solo dal giorno e dal mese del tuo compleanno. Somma entrambi a {year}, poi somma le cifre finché il numero è 22 o meno. Per un compleanno il 14 marzo: {steps}, quindi {card}. Il calcolatore in alto ti mostra la tua carta con un clic.' },
    { q: 'Quali carte dell’anno sono possibili nel {year}?', a: 'Nel {year} possono uscire {count} delle 22 carte: {cards}. Il motivo: giorno e mese sommati danno al massimo 43, quindi il calcolo parte sempre da un numero tra {min} e {max}.' },
    {
      q: 'La carta dell’anno è una previsione?',
      a: 'No. La carta dell’anno descrive un tema su cui puoi lavorare durante l’anno. Cosa ne nasce dipende dalle tue scelte. Molte persone la usano come filo conduttore dell’anno, un po’ come un buon proposito.',
    },
    {
      q: 'Perché il mio anno di nascita non conta?',
      a: 'La carta dell’anno riguarda un preciso anno solare: per questo sommi il tuo compleanno (giorno e mese) al numero di quell’anno. Con l’anno di nascita si calcola invece la carta di nascita, detta anche carta della vita.',
    },
    {
      q: 'La carta dell’anno vale da Capodanno o dal mio compleanno?',
      a: 'Entrambe le versioni sono diffuse. Molti fanno partire la carta dal 1° gennaio, altri dal proprio compleanno. Scegli il punto di vista che senti più coerente e mantienilo.',
    },
    {
      q: 'Perché nei tarocchi di Marsiglia l’arcano 11 è La Forza?',
      a: 'Calcoliamo con la numerazione dei tarocchi Rider-Waite-Smith, in cui La Giustizia è l’arcano XI e La Forza l’VIII. Nei tarocchi di Marsiglia è il contrario: La Giustizia porta l’VIII e La Forza l’XI. Se usi un mazzo marsigliese e il calcolo ti dà 8 o 11, leggi il tuo arcano dell’anno secondo la numerazione del tuo mazzo: il numero resta lo stesso, cambia solo la carta.',
    },
    {
      q: 'Posso calcolare la carta dell’anno per un’altra persona?',
      a: 'Sì, ti bastano il giorno e il mese del suo compleanno. Il calcolo è uguale per tutti e gratuito; non salviamo nessun dato inserito.',
    },
  ],
}

const fr: YearCardCopy = {
  title: 'Carte de l’année tarot {year} : calcul gratuit et immédiat',
  description:
    'Calcule gratuitement ta carte de l’année au tarot pour {year} à partir de ton anniversaire, sans inscription. Avec le sens des 22 cartes et la carte de {year}.',
  h1: 'Calcule ta carte de l’année {year} au tarot',
  lead:
    'Ta carte de l’année {year}, aussi appelée arcane de l’année, est l’un des 22 Arcanes Majeurs et représente le thème qui t’accompagne tout au long de l’année. Indique ton anniversaire : la carte n’est pas tirée, elle est calculée.',
  form: { day: 'Jour', month: 'Mois', year: 'Année', submit: 'Calculer ma carte de l’année' },
  result: 'Ta carte de l’année {year}',
  again: 'Calculer pour une autre personne',
  readMore: 'En savoir plus sur {card} dans le lexique du tarot',
  universalTitle: 'La carte de l’année {year} : {card}',
  universalText:
    'Indépendamment des anniversaires, chaque année a aussi sa propre carte : il suffit d’additionner les chiffres de l’année. Pour {year}, on obtient {card}. Elle décrit l’ambiance que tout le monde partage, tandis que ta carte de l’année personnelle montre comment tu la vis.',
  howTitle: 'Comment calculer la carte de l’année',
  how: [
    'Additionne le jour et le mois de ton anniversaire au nombre de l’année qui t’intéresse. Ton année de naissance ne compte pas.',
    'Additionne les chiffres du résultat et recommence jusqu’à obtenir 22 ou moins. Ce nombre correspond au numéro d’un Arcane Majeur du tarot Rider-Waite-Smith ; le 22 représente Le Mat (0).',
  ],
  example: 'Exemple pour {year} : anniversaire le 14 mars → {steps} → {card}.',
  listTitle: 'Les 22 cartes de l’année et leur thème',
  listIntro:
    'Chaque carte de l’année met l’accent sur un thème. Elle ne prédit pas ce qui va arriver : elle t’invite à vivre ce thème en conscience tout au long de l’année.',
  listYear: 'En {year}, {count} des 22 cartes peuvent sortir. Pour chacune, tu vois quelle somme du jour et du mois de ton anniversaire y mène : le 14 mars, par exemple, donne 14 + 3 = 17.',
  cardHeading: 'Carte de l’année {n} : {card}',
  sums: '{year} : jour + mois = {sums}',
  notInYear: 'Ne sort pas en {year}',
  themes: [
    'Une année de départ : essayer du nouveau sans tout savoir d’avance.',
    'Une année de concrétisation : tu as plus d’outils que tu ne le crois, c’est le moment de t’en servir.',
    'Une année de compréhension silencieuse : intuition, retrait et ce qui se lit entre les lignes.',
    'Une année de croissance : abondance, créativité et soin de toi comme des autres.',
    'Une année de structure : des décisions claires, des responsabilités et des bases solides.',
    'Une année d’apprentissage : remettre en question tes valeurs, approfondir tes connaissances, trouver de bons maîtres… ou en être un.',
    'Une année de choix : des relations et des décisions que tu assumes de tout cœur.',
    'Une année de direction : poursuivre tes objectifs et rassembler les forces qui tirent dans des sens différents.',
    'Une année de force intérieure : patience, courage et bienveillance envers toi-même.',
    'Une année de recueillement : moins de bruit, plus de clarté sur ce qui compte vraiment pour toi.',
    'Une année de tournants : des cycles se ferment, d’autres commencent ; la souplesse aide.',
    'Une année d’équilibre : honnêteté, décisions justes et conséquences de tes propres actes.',
    'Une année de changement de regard : faire une pause, lâcher prise et voir les choses autrement.',
    'Une année de transformation : dire adieu à l’ancien pour faire place au nouveau.',
    'Une année de modération : trouver la juste mesure et réunir patiemment les contraires.',
    'Une année d’honnêteté envers toi-même : repérer les schémas qui te retiennent et les desserrer.',
    'Une année de bouleversements : ce qui ne tient pas se révèle et laisse place à ce qui est vrai.',
    'Une année d’espoir : guérison, confiance et un but qui te guide.',
    'Une année de rêves et de pressentiments : accepter l’incertitude et laisser de la place à tes ressentis.',
    'Une année de joie de vivre : clarté, réussite et une chaleur à partager.',
    'Une année d’éveil : faire le bilan et suivre un appel intérieur.',
    'Une année d’accomplissement : un chapitre se referme et tu mesures le chemin parcouru.',
  ],
  workTitle: 'Comment travailler avec ta carte de l’année',
  work: [
    'Lis la signification de ta carte dans le lexique et note les deux ou trois mots-clés qui te parlent.',
    'Garde la carte, en image ou en note, là où tu la vois souvent, par exemple dans ton journal.',
    'Au début de chaque mois, fais un bref retour en arrière : où le thème de la carte s’est-il manifesté ?',
    'Tire en plus une carte du jour quand tu cherches une piste concrète pour ta journée.',
  ],
  faq: [
    { q: 'Quelle est ma carte de l’année {year} ?', a: 'Elle dépend seulement du jour et du mois de ton anniversaire. Ajoute-les à {year}, puis additionne les chiffres jusqu’à obtenir 22 ou moins. Pour un anniversaire le 14 mars : {steps}, donc {card}. Le calculateur en haut de la page te montre ta carte en un clic.' },
    { q: 'Quelles cartes de l’année sont possibles en {year} ?', a: 'En {year}, {count} des 22 cartes peuvent sortir : {cards}. La raison : le jour et le mois font ensemble 43 au maximum, le calcul part donc toujours d’un nombre entre {min} et {max}.' },
    {
      q: 'La carte de l’année est-elle une prédiction ?',
      a: 'Non. La carte de l’année décrit un thème avec lequel tu peux travailler pendant l’année. Ce qui en ressort dépend de tes choix. Beaucoup l’utilisent comme fil conducteur de l’année, un peu comme une bonne résolution.',
    },
    {
      q: 'Pourquoi mon année de naissance ne compte-t-elle pas ?',
      a: 'La carte de l’année concerne une année civile précise : tu additionnes donc ton anniversaire (jour et mois) au nombre de cette année. Ton année de naissance sert à calculer d’autres cartes : tes cartes de naissance (carte de personnalité et carte de l’âme).',
    },
    {
      q: 'La carte de l’année commence-t-elle au Nouvel An ou à mon anniversaire ?',
      a: 'Les deux approches sont courantes. Beaucoup font commencer la carte le 1er janvier, d’autres à leur anniversaire. Choisis celle qui te semble la plus juste et tiens-t’y.',
    },
    {
      q: 'Pourquoi l’arcane 11 est-il La Force dans le tarot de Marseille ?',
      a: 'Nous calculons avec la numérotation du tarot Rider-Waite-Smith, où La Justice est l’arcane XI et La Force l’arcane VIII. Dans le tarot de Marseille, c’est l’inverse : La Justice porte le VIII et La Force le XI. Si tu travailles avec un jeu de Marseille et que ton calcul donne 8 ou 11, lis ton arcane de l’année selon la numérotation de ton jeu : le nombre reste le même, seule la carte change.',
    },
    {
      q: 'Puis-je calculer la carte de l’année de quelqu’un d’autre ?',
      a: 'Oui, il te suffit du jour et du mois de son anniversaire. Le calcul est le même pour tout le monde et gratuit ; nous n’enregistrons aucune donnée saisie.',
    },
  ],
}

const tr: YearCardCopy = {
  title: 'Tarot Yıl Kartı {year} Hesaplama – Ücretsiz ve Anında',
  description:
    'Doğum gününe göre {year} tarot yıl kartını ücretsiz ve üye olmadan hesapla. 22 yıl kartının anlamlarını ve {year} yılının kartını da bu sayfada bulabilirsin.',
  h1: 'Tarot yıl kartı {year}: kartını hesapla',
  lead:
    '{year} yıl kartın 22 Büyük Arkana kartından biridir ve yıl boyunca sana eşlik eden temayı gösterir. Doğum gününü gir: kart çekilmez, hesaplanır.',
  form: { day: 'Gün', month: 'Ay', year: 'Yıl', submit: 'Yıl kartını hesapla' },
  result: '{year} yıl kartın',
  again: 'Başka biri için hesapla',
  readMore: 'Tarot sözlüğünde {card} kartı hakkında daha fazlası',
  universalTitle: '{year} yılının kartı: {card}',
  universalText:
    'Doğum gününden bağımsız olarak her yılın da kendi kartı vardır: yılın rakamlarını toplarsın. {year} yılı için bu, {card} kartıdır. Bu kart herkesin paylaştığı genel havayı anlatır; kişisel yıl kartın ise bu havayı nasıl yaşadığını gösterir.',
  howTitle: 'Yıl kartı nasıl hesaplanır?',
  how: [
    'Doğum gününü (gün ve ay) merak ettiğin yılın sayısına ekle. Doğum yılın hesaba katılmaz.',
    'Çıkan sonucun rakamlarını topla ve sayı 22 ya da daha küçük olana kadar bunu tekrarla. Bu sayı, Rider-Waite-Smith tarotundaki bir Büyük Arkana kartının numarasına karşılık gelir; 22 ise Deli (0) kartını temsil eder.',
  ],
  example: '{year} için örnek: doğum günü 14 Mart → {steps} → {card}.',
  listTitle: '22 yıl kartı ve temaları',
  listIntro:
    'Her yıl kartı bir odak noktası belirler. Ne olacağını önceden söylemez; seni bir temayı yıl boyunca bilinçli olarak aklında tutmaya davet eder.',
  listYear: '{year} yılında 22 karttan {count} tanesi çıkabilir. Her kartta, doğum gününün gün ve ay toplamı kaç olduğunda o kartın çıktığını görürsün: örneğin 14 Mart, 14 + 3 = 17 eder.',
  cardHeading: 'Yıl kartı {n}: {card}',
  sums: '{year}: gün + ay = {sums}',
  notInYear: '{year} yılında çıkmaz',
  themes: [
    'Yola çıkış yılı: her şeyi bilmeden yeni şeyler denemek.',
    'Harekete geçme yılı: sandığından fazla aracın var, şimdi onları kullanma zamanı.',
    'Sessiz farkındalık yılı: sezgi, içe çekilme ve satır aralarında söylenenler.',
    'Büyüme yılı: bolluk, yaratıcılık ve kendine de başkalarına da gösterdiğin özen.',
    'Düzen yılı: net kararlar, sorumluluk ve sağlam bir temel.',
    'Öğrenme yılı: değerleri sorgulamak, bilgiyi derinleştirmek, iyi öğretmenler bulmak ya da iyi bir öğretmen olmak.',
    'Seçim yılı: tüm kalbinle arkasında durabileceğin ilişkiler ve kararlar.',
    'Yön bulma yılı: hedeflerinin peşinden gitmek ve farklı yönlere çeken güçleri bir araya getirmek.',
    'İç güç yılı: sabır, cesaret ve kendine şefkatle yaklaşmak.',
    'İçe bakış yılı: daha az gürültü, senin için gerçekten önemli olan şeylere dair daha fazla netlik.',
    'Dönüm noktaları yılı: döngüler kapanır, yenileri başlar; esnek olmak işini kolaylaştırır.',
    'Hakkaniyet yılı: dürüstlük, adil kararlar ve kendi eylemlerinin sonuçları.',
    'Bakış açısı değişikliği yılı: durmak, bırakmak ve olaylara farklı bir gözle bakmak.',
    'Dönüşüm yılı: yeniye yer açmak için eskiye veda etmek.',
    'Ölçülülük yılı: doğru ölçüyü bulmak ve zıtlıkları sabırla bir araya getirmek.',
    'Kendinle dürüst olma yılı: seni tutan kalıpları fark etmek ve gevşetmek.',
    'Sarsılma yılı: ayakta duramayan ortaya çıkar ve gerçek olana yer açar.',
    'Umut yılı: iyileşme, güven ve sana yol gösteren bir hedef.',
    'Düşler ve önseziler yılı: belirsizlikle yaşamayı öğrenmek ve hislerine alan tanımak.',
    'Yaşam sevinci yılı: netlik, başarı ve paylaşabileceğin bir sıcaklık.',
    'Uyanış yılı: geriye dönüp değerlendirme yapmak ve içsel bir çağrının peşinden gitmek.',
    'Tamamlanma yılı: bir bölüm kapanır ve ne kadar yol kat ettiğini görürsün.',
  ],
  workTitle: 'Yıl kartınla nasıl çalışırsın?',
  work: [
    'Kartının anlamını sözlükte oku ve sana hitap eden iki üç anahtar kelimeyi not al.',
    'Kartı resim ya da not olarak sık gördüğün bir yerde tut; örneğin günlüğünde.',
    'Her ayın başında kısaca geriye bak: Kartın teması nerede kendini gösterdi?',
    'Gündelik hayatta somut bir ipucu aradığında ayrıca günün kartını çek.',
  ],
  faq: [
    { q: '{year} yıl kartım hangisi?', a: 'Bu yalnızca doğum gününün gün ve ayına bağlıdır. İkisini {year} ile topla, sonra sayı 22 ya da daha küçük olana kadar rakamlarını topla. 14 Mart doğumlu biri için: {steps}, yani {card}. Yukarıdaki hesaplayıcı kartını tek tıkla gösterir.' },
    { q: '{year} yılında hangi yıl kartları çıkabilir?', a: '{year} yılında 22 karttan {count} tanesi çıkabilir: {cards}. Nedeni şu: gün ve ay toplamı en fazla 43 eder, bu yüzden hesap her zaman {min} ile {max} arasında bir sayıyla başlar.' },
    {
      q: 'Yıl kartı bir kehanet mi?',
      a: 'Hayır. Yıl kartı, yıl boyunca üzerinde çalışabileceğin bir temayı anlatır. Bundan ne çıkacağı senin kararlarına bağlıdır. Pek çok kişi onu, bir yeni yıl kararı gibi, yılın yol gösterici teması olarak kullanır.',
    },
    {
      q: 'Doğum yılım neden hesaba katılmıyor?',
      a: 'Yıl kartı belirli bir takvim yılıyla ilgilidir; bu yüzden doğum gününü (gün ve ay) o yılın sayısıyla toplarsın. Doğum yılın ise doğum kartlarının, yani kişilik kartının ve ruh kartının hesabında kullanılır.',
    },
    {
      q: 'Yıl kartı yılbaşında mı yoksa doğum günümde mi başlar?',
      a: 'İki yaklaşım da yaygındır. Pek çok kişi kartı 1 Ocak’tan itibaren sayar, bazıları ise kendi doğum gününden itibaren. Sana daha anlamlı gelen yaklaşımı seç ve ona bağlı kal.',
    },
    {
      q: 'Yıl kartını başkası için de hesaplayabilir miyim?',
      a: 'Evet, o kişinin doğum gününün yalnızca gün ve ayı yeterlidir. Hesaplama herkes için aynı ve ücretsizdir; girdiğin hiçbir veriyi kaydetmiyoruz.',
    },
  ],
}

export const YEAR_CARD_COPY: Record<Language, YearCardCopy> = { de, en, es, it, fr, tr }

/** Replaces the {placeholders} in a copy string; a placeholder without a value becomes empty. */
export function fillYearCard(text: string, vars: { year: number } & Record<string, string | number | undefined>): string {
  return text.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ''))
}

/** Link text pointing to the year card page from other pages. */
export const YEAR_CARD_LINK: Record<Language, string> = {
  de: 'Tarot-Jahreskarte berechnen',
  en: 'Tarot year card calculator',
  es: 'Calcular la carta del año del tarot',
  it: 'Calcola la carta dell’anno dei tarocchi',
  fr: 'Calculer sa carte de l’année au tarot',
  tr: 'Tarot yıl kartı hesaplama',
}
