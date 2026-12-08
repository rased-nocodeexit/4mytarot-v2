/**
 * The New Year spread ("Neujahrslegung"): twelve month cards in a ring and an optional motto
 * card in the centre, drawn on its own page (the reading tool has no 13-card layout). Same
 * positioning as the other spreads: a reflection aid for the year ahead, never a forecast.
 * The month themes are our suggestions, which the page says.
 */
import type { Locale } from '@/routes/locales'
import type { PageSpreadText } from './copy'

/**
 * Cards of the worked example, one per position (January … December, then the motto):
 * Ace of Wands, Four of Swords, Knight of Wands, Seven of Pentacles, Two of Cups, The Sun,
 * Eight of Cups, Strength, Eight of Pentacles, Five of Swords, Death, Ten of Cups, The Star.
 */
export const NEW_YEAR_EXAMPLE_CARDS = [22, 53, 33, 70, 37, 19, 43, 8, 71, 54, 13, 45, 17] as const

const de: PageSpreadText = {
  name: 'Neujahrslegung',
  title: 'Tarot Neujahrslegung: 12 Karten für das neue Jahr',
  metaTitle: 'Tarot Neujahrslegung {year}: 12 Karten für 12 Monate',
  metaDescription:
    'Tarot Neujahrslegung: zwölf Karten für die zwölf Monate und eine Motto-Karte. Positionen, gute Fragen, ein Beispiel und kostenlos online legen.',
  bestFor: 'Jahresausblick zu Silvester, Neujahr oder in den Rauhnächten',
  summary: 'Zwölf Karten im Kreis, eine für jeden Monat, dazu auf Wunsch eine Motto-Karte in der Mitte.',
  cardsLabel: '12 + 1 Karten',
  cardsShort: '12 + 1',
  purpose:
    'Die Neujahrslegung ist ein Jahresausblick in Kartenform: Zwölf Karten liegen im Kreis wie auf einem Zifferblatt, jede steht für einen Monat des kommenden Jahres. Wenn du magst, ziehst du eine dreizehnte Karte für die Mitte, als Motto des Jahres. Die Legung sagt dir nicht, was passieren wird. Sie gibt dir für jeden Monat ein Bild, an dem du deine Pläne, Wünsche und Sorgen prüfen kannst.',
  positionsIntro:
    'Jede Karte steht für einen Monat. Die Themen sind unsere Vorschläge, keine feste Überlieferung: Du kannst jede Karte auch einfach als „das Thema dieses Monats“ lesen.',
  positions: [
    { label: 'Januar', desc: 'Der Auftakt. Womit beginnst du das Jahr, und welche Haltung nimmst du in die ersten Wochen mit?' },
    { label: 'Februar', desc: 'Die stille Zeit. Wo brauchst du Geduld, Ruhe oder einen längeren Atem?' },
    { label: 'März', desc: 'Der Aufbruch. Was willst du anpacken, sobald die Tage wieder länger werden?' },
    { label: 'April', desc: 'Das Wachsen. Was ist schon gesät und braucht jetzt Pflege statt neuer Pläne?' },
    { label: 'Mai', desc: 'Die Begegnungen. Welche Menschen und Beziehungen bekommen in diesem Monat Raum?' },
    { label: 'Juni', desc: 'Die Fülle. Woraus schöpfst du Kraft, und wo darfst du dich zeigen?' },
    { label: 'Juli', desc: 'Die Pause. Was tut dir gut, wenn der Alltag leiser wird?' },
    { label: 'August', desc: 'Die eigene Stärke. Was kannst du, worauf du dich öfter verlassen solltest?' },
    { label: 'September', desc: 'Das Ordnen. Was willst du nach dem Sommer neu sortieren, lernen oder abschließen?' },
    { label: 'Oktober', desc: 'Die Ernte. Was hat sich gelohnt, und was lässt du auf dem Feld?' },
    { label: 'November', desc: 'Das Loslassen. Wovon darfst du dich verabschieden, um leichter ins Jahresende zu gehen?' },
    { label: 'Dezember', desc: 'Der Rückblick. Was soll am Ende dieses Jahres stimmen, und wofür möchtest du dankbar sein können?' },
    {
      label: 'Motto des Jahres (optional)',
      desc: 'Die Überschrift über allem. Sie liegt in der Mitte und färbt jede Monatskarte: Lies sie zuerst oder zuletzt, aber nie getrennt vom Rest.',
    },
  ],
  whenToUse: [
    'Zwischen Weihnachten und dem 6. Januar, an Silvester oder am Neujahrstag.',
    'Du willst Vorsätze nicht nur aufschreiben, sondern Monat für Monat durchdenken.',
    'Dein persönliches Jahr beginnt neu, etwa an deinem Geburtstag.',
    'Du möchtest einen Begleiter fürs Jahr: Am Monatsanfang schaust du die passende Karte wieder an.',
  ],
  notFor:
    'Für eine einzelne, konkrete Frage ist die Legung zu groß: Dafür reicht die 3-Karten-Legung. Wenn du nur eine Karte als Leitbild für das ganze Jahr suchst, berechne deine Tarot-Jahreskarte aus dem Geburtsdatum.',
  questions: [
    'Was will ich im neuen Jahr für mich wichtig nehmen?',
    'Worauf lohnt es sich in den einzelnen Monaten zu achten?',
    'Wie gehe ich mein großes Vorhaben für dieses Jahr Schritt für Schritt an?',
    'Wo brauche ich in diesem Jahr Mut und wo Geduld?',
    'Welche Seite von mir möchte ich in diesem Jahr stärken?',
    'Was soll in einem Jahr anders sein als heute?',
  ],
  howTitle: 'So legst du die Neujahrslegung',
  howSteps: [
    'Nimm dir eine ruhige Stunde, zum Beispiel am Neujahrsmorgen oder in einer der Rauhnächte, und schreib deine Frage oder dein Jahresthema auf.',
    'Misch das Deck und lege zwölf Karten im Kreis wie die Stunden einer Uhr: die erste rechts oben für den Januar, die zwölfte ganz oben für den Dezember. Manche legen drei Reihen zu vier Karten; die Reihenfolge bleibt dieselbe.',
    'Möchtest du ein Motto, ziehst du eine dreizehnte Karte und legst sie verdeckt in die Mitte. Deck sie zuerst oder zuletzt auf.',
    'Lies die Karten nacheinander und notier zu jeder einen Satz. Schau danach auf das Ganze: Welche Farbe kommt oft vor, in welchen Monaten liegen Große Arkana?',
    'Bewahr deine Notizen auf. Lies am Anfang jedes Monats die passende Karte noch einmal und vergleiche sie mit dem, was du tatsächlich erlebst.',
  ],
  draw: {
    title: 'Neujahrslegung online legen',
    intro:
      'Zieh zwölf Karten für die zwölf Monate und, wenn du möchtest, eine Motto-Karte. Jede Karte kommt nur einmal vor. Deine Karten bleiben in diesem Browser gespeichert, ohne Anmeldung.',
    drawMonths: '12 Monatskarten ziehen',
    drawMotto: 'Motto-Karte ziehen',
    mottoLabel: 'Motto des Jahres',
    optional: 'optional',
    reset: 'Karten zurücklegen',
    readMore: 'Bedeutung im Lexikon',
  },
  start: 'Jetzt Karten ziehen',
  startNote: 'Kostenlos auf dieser Seite, ohne Anmeldung.',
  exampleIntro:
    'Eine erfundene Ziehung zum Mitlesen: So kann eine Neujahrslegung aussehen, wenn du jede Karte mit dem Thema ihres Monats verbindest.',
  example: {
    question: 'Was will ich im neuen Jahr für mich wichtig nehmen?',
    steps: [
      'Ein Funke für den Anfang: Welches Vorhaben willst du nicht wieder auf später schieben? Die Karte lädt ein, im Januar den ersten kleinen Schritt zu machen.',
      'Ruhe statt Tempo: Plane im Februar bewusst Pausen ein. Was erholt dich wirklich, und was nur scheinbar?',
      'Bewegung und Ungeduld: ein guter Monat, um etwas anzustoßen. Die Frage ist, ob du danach auch dranbleibst.',
      'Zwischenbilanz: Was du begonnen hast, wächst langsamer als gedacht. Prüf, ob du weiter investieren willst, statt sofort Ergebnisse zu verlangen.',
      'Begegnung auf Augenhöhe: Welche Beziehung, ob Freundschaft, Partnerschaft oder Zusammenarbeit, möchtest du im Mai pflegen?',
      'Leichtigkeit und Sichtbarkeit: Wo darfst du dich zeigen, ohne alles perfekt zu machen?',
      'Weitergehen: Gibt es etwas, das dich nicht mehr erfüllt, obwohl es von außen gut aussieht? Der Sommer gibt Raum für eine ehrliche Antwort.',
      'Sanfte Stärke: Geduld mit dir selbst statt Druck. Wo hilft dir Freundlichkeit mehr als Disziplin?',
      'Üben und lernen: ein Monat für Handwerk, Weiterbildung und Wiederholung. Was willst du wirklich können?',
      'Streit um Recht und Unrecht: Wo lohnt sich ein Konflikt, und wo gewinnst du zwar, verlierst aber mehr? Ein Hinweis, Auseinandersetzungen fair zu führen.',
      'Ein Ende, kein Unglück: Etwas darf abgeschlossen werden, damit Neues Platz hat. Was räumst du im November auf?',
      'Zugehörigkeit: Mit wem willst du das Jahr beenden, und was macht für dich ein gutes Zuhause aus?',
      'Hoffnung als Überschrift: Das Jahr muss nicht spektakulär werden, aber es darf heilen. Lies die schwierigeren Monatskarten im Licht dieser Karte.',
    ],
  },
  limitsTitle: 'Was die Neujahrslegung nicht kann',
  limits: [
    'Sie sagt keine Ereignisse voraus. Eine schwierige Karte im Mai heißt nicht, dass im Mai etwas Schlimmes passiert; sie zeigt ein Thema, das du dir für diese Zeit anschauen kannst.',
    'Sie ersetzt keine Planung und keinen Rat. Bei Fragen zu Gesundheit, Geld oder Recht frag Fachleute, nicht die Karten.',
    'Zwölf Monate sind lang. Nimm die Karten als Ausgangspunkt, nicht als Fahrplan, und lass zu, dass sich Pläne ändern.',
    'Die Zuordnung von Karten zu Monaten ist eine moderne Methode, keine alte Überlieferung.',
  ],
  related: {
    title: 'Passt dazu',
    yearCard: { title: 'Tarot-Jahreskarte', text: 'Eine Karte als Leitbild für das ganze Jahr, berechnet aus deinem Geburtsdatum.' },
    rauhnaechte: {
      title: 'Rauhnächte',
      text: 'Zwölf Nächte zwischen den Jahren: Ziehe die Monatskarten Nacht für Nacht, mit einer Frage für jede Nacht und dem Ritual der 13 Wünsche.',
    },
  },
  cta: {
    title: 'Eine konkrete Frage fürs neue Jahr?',
    text: 'Für einzelne Fragen, etwa zum Beruf oder zu einer Beziehung, eignet sich eine Legung mit drei Karten besser als der große Jahresausblick.',
    button: 'Legung starten',
  },
}

const en: PageSpreadText = {
  name: 'New Year spread',
  title: 'Tarot New Year Spread: 12 Cards for the Year Ahead',
  metaTitle: 'Tarot New Year Spread {year}: 12 Cards, 12 Months',
  metaDescription:
    'A tarot New Year spread with one card for each month and an optional theme card. Positions, good questions, a sample reading and a free online draw.',
  bestFor: 'Looking ahead at New Year’s Eve, New Year’s Day or between the years',
  summary: 'Twelve cards in a circle, one for each month, plus an optional theme card in the middle.',
  cardsLabel: '12 + 1 cards',
  cardsShort: '12 + 1',
  purpose:
    'The New Year spread is a year at a glance in cards: twelve cards sit in a circle like the hours on a clock, each standing for one month of the coming year. If you like, a thirteenth card goes in the middle as the theme of the year. The spread does not tell you what will happen. It gives you one image per month to test your plans, hopes and worries against.',
  positionsIntro:
    'Each card stands for one month. The themes below are our suggestions, not an old tradition: you can also read every card simply as “what this month is about”.',
  positions: [
    { label: 'January', desc: 'The opening. How do you want to start the year, and what attitude do you take into the first weeks?' },
    { label: 'February', desc: 'The quiet stretch. Where do you need patience, rest or more staying power?' },
    { label: 'March', desc: 'Setting out. What do you want to tackle once the days grow longer?' },
    { label: 'April', desc: 'Growth. What has already been planted and now needs tending rather than new plans?' },
    { label: 'May', desc: 'Connection. Which people and relationships get room this month?' },
    { label: 'June', desc: 'Abundance. What gives you energy, and where can you let yourself be seen?' },
    { label: 'July', desc: 'The pause. What does you good when everyday life slows down?' },
    { label: 'August', desc: 'Your own strength. What are you good at that you should rely on more often?' },
    { label: 'September', desc: 'Sorting out. What do you want to reorganise, learn or finish after the summer?' },
    { label: 'October', desc: 'The harvest. What paid off, and what do you leave in the field?' },
    { label: 'November', desc: 'Letting go. What can you say goodbye to so the end of the year feels lighter?' },
    { label: 'December', desc: 'Looking back. What should feel right by the end of the year, and what would you like to be grateful for?' },
    {
      label: 'Theme of the year (optional)',
      desc: 'The headline over everything. It lies in the centre and colours every month card: read it first or last, but never on its own.',
    },
  ],
  whenToUse: [
    'Between Christmas and 6 January, on New Year’s Eve or on New Year’s Day.',
    'You want to think resolutions through month by month instead of just writing them down.',
    'Your personal year starts again, for example on your birthday.',
    'You want a companion for the year and to look at the month’s card again when each month begins.',
  ],
  notFor:
    'For a single, concrete question this spread is too big: the three-card spread is enough. If you want just one card as a guide for the whole year, calculate your tarot year card from your date of birth.',
  questions: [
    'What do I want to make a priority in the new year?',
    'What is worth paying attention to in each month?',
    'How can I approach my big plan for this year step by step?',
    'Where will I need courage this year, and where patience?',
    'Which side of myself do I want to strengthen this year?',
    'What should be different a year from now?',
  ],
  howTitle: 'How to lay the New Year spread',
  howSteps: [
    'Set aside a quiet hour, on New Year’s morning or in the days between Christmas and Epiphany, and write down your question or your theme for the year.',
    'Shuffle and lay twelve cards in a circle like the hours of a clock: the first at one o’clock for January, the twelfth at the top for December. Some people use three rows of four; the order stays the same.',
    'If you want a theme card, draw a thirteenth card and place it face down in the middle. Turn it over first or last.',
    'Read the cards one after another and write one sentence for each. Then look at the whole: which suit keeps coming up, and in which months do Major Arcana fall?',
    'Keep your notes. At the start of each month, read that month’s card again and compare it with what is actually happening.',
  ],
  draw: {
    title: 'Draw your New Year spread online',
    intro:
      'Draw twelve cards for the twelve months and, if you like, a theme card. No card appears twice. Your cards stay saved in this browser, no account needed.',
    drawMonths: 'Draw 12 month cards',
    drawMotto: 'Draw the theme card',
    mottoLabel: 'Theme of the year',
    optional: 'optional',
    reset: 'Put the cards back',
    readMore: 'Meaning in the lexicon',
  },
  start: 'Draw the cards now',
  startNote: 'Free on this page, no account needed.',
  exampleIntro: 'A made-up draw to follow along: this is how a New Year spread can read when you link each card to the theme of its month.',
  example: {
    question: 'What do I want to make a priority in the new year?',
    steps: [
      'A spark to begin with: which plan do you not want to put off again? The card invites a first small step in January.',
      'Rest instead of speed: build real breaks into February. What actually restores you, and what only seems to?',
      'Momentum and impatience: a good month to get something moving. The question is whether you keep going afterwards.',
      'Taking stock: what you started is growing more slowly than you hoped. Decide whether to keep investing instead of demanding results right away.',
      'Meeting as equals: which relationship, whether friendship, partnership or work, do you want to look after in May?',
      'Lightness and visibility: where can you show yourself without making everything perfect?',
      'Moving on: is there something that no longer fulfils you, even if it looks fine from outside? Midsummer leaves room for an honest answer.',
      'Gentle strength: patience with yourself instead of pressure. Where does kindness help you more than discipline?',
      'Practice and learning: a month for craft, courses and repetition. What do you really want to be able to do?',
      'Arguing over who is right: where is a conflict worth having, and where would you win but lose more? A reminder to disagree fairly.',
      'An ending, not a disaster: something can close so that something new has room. What do you clear out in November?',
      'Belonging: who do you want to end the year with, and what makes a good home for you?',
      'Hope as the headline: the year does not have to be spectacular, but it can be healing. Read the harder month cards in the light of this one.',
    ],
  },
  limitsTitle: 'What the New Year spread cannot do',
  limits: [
    'It does not predict events. A difficult card in May does not mean something bad happens in May; it points to a theme you can look at for that time.',
    'It does not replace planning or advice. For questions about health, money or the law, ask professionals, not the cards.',
    'Twelve months is a long time. Take the cards as a starting point, not a timetable, and let your plans change.',
    'Assigning cards to months is a modern method, not an old tradition.',
  ],
  related: {
    title: 'Goes well with',
    yearCard: { title: 'Tarot year card', text: 'One card as a guide for the whole year, calculated from your date of birth.' },
  },
  cta: {
    title: 'A specific question for the new year?',
    text: 'For single questions, say about work or a relationship, a three-card reading fits better than the big look at the whole year.',
    button: 'Start a reading',
  },
}

const es: PageSpreadText = {
  name: 'Tirada de Año Nuevo',
  title: 'Tirada de tarot de Año Nuevo: 12 cartas para el año que empieza',
  metaTitle: 'Tirada de tarot de Año Nuevo {year}: 12 cartas, 12 meses',
  metaDescription:
    'Tirada de tarot de Año Nuevo: una carta para cada mes y, si quieres, una carta lema. Posiciones, buenas preguntas, un ejemplo y tirada gratis online.',
  bestFor: 'Mirar al año nuevo en Nochevieja, el 1 de enero o hasta Reyes',
  summary: 'Doce cartas en círculo, una por mes, y si quieres una carta lema en el centro.',
  cardsLabel: '12 + 1 cartas',
  cardsShort: '12 + 1',
  purpose:
    'La tirada de Año Nuevo es el año entero en cartas: doce cartas forman un círculo como las horas de un reloj y cada una representa un mes del año que empieza. Si quieres, una decimotercera carta va al centro como lema del año. La tirada no te dice lo que va a pasar. Te da una imagen para cada mes con la que revisar tus planes, deseos y preocupaciones.',
  positionsIntro:
    'Cada carta corresponde a un mes. Los temas son propuestas nuestras, no una tradición antigua: también puedes leer cada carta simplemente como «el tema de este mes».',
  positions: [
    { label: 'Enero', desc: 'El arranque. ¿Cómo quieres empezar el año y con qué actitud entras en las primeras semanas?' },
    { label: 'Febrero', desc: 'El tramo tranquilo. ¿Dónde necesitas paciencia, descanso o más aguante?' },
    { label: 'Marzo', desc: 'La salida. ¿Qué quieres emprender cuando los días vuelvan a alargarse?' },
    { label: 'Abril', desc: 'El crecimiento. ¿Qué ya está sembrado y ahora pide cuidado en lugar de planes nuevos?' },
    { label: 'Mayo', desc: 'Los encuentros. ¿Qué personas y relaciones tienen espacio este mes?' },
    { label: 'Junio', desc: 'La plenitud. ¿De dónde sacas energía y dónde puedes dejarte ver?' },
    { label: 'Julio', desc: 'La pausa. ¿Qué te sienta bien cuando la rutina se calma?' },
    { label: 'Agosto', desc: 'Tu propia fuerza. ¿Qué sabes hacer bien y en qué deberías confiar más a menudo?' },
    { label: 'Septiembre', desc: 'Poner orden. ¿Qué quieres reorganizar, aprender o cerrar después del verano?' },
    { label: 'Octubre', desc: 'La cosecha. ¿Qué ha merecido la pena y qué dejas en el campo?' },
    { label: 'Noviembre', desc: 'Soltar. ¿De qué puedes despedirte para llegar más ligero al final del año?' },
    { label: 'Diciembre', desc: 'La mirada atrás. ¿Qué debería estar en su sitio al terminar el año y por qué te gustaría poder dar las gracias?' },
    {
      label: 'Lema del año (opcional)',
      desc: 'El título que lo cubre todo. Va en el centro y tiñe cada carta mensual: léela al principio o al final, pero nunca aislada del resto.',
    },
  ],
  whenToUse: [
    'Entre Navidad y el 6 de enero, en Nochevieja o el día de Año Nuevo.',
    'Quieres pensar tus propósitos mes a mes en vez de solo apuntarlos.',
    'Tu año personal vuelve a empezar, por ejemplo en tu cumpleaños.',
    'Buscas una compañía para todo el año y volver a mirar la carta de cada mes cuando empieza.',
  ],
  notFor:
    'Para una sola pregunta concreta esta tirada es demasiado grande: basta con la tirada de tres cartas. Si solo buscas una carta que guíe todo el año, calcula tu carta del año a partir de tu fecha de nacimiento.',
  questions: [
    '¿A qué quiero dar importancia en el año nuevo?',
    '¿A qué conviene prestar atención en cada mes?',
    '¿Cómo puedo abordar paso a paso mi gran proyecto de este año?',
    '¿Dónde necesitaré valor este año y dónde paciencia?',
    '¿Qué parte de mí quiero fortalecer este año?',
    '¿Qué debería ser distinto dentro de un año?',
  ],
  howTitle: 'Cómo hacer la tirada de Año Nuevo',
  howSteps: [
    'Busca una hora tranquila, por ejemplo la mañana del 1 de enero o algún día antes de Reyes, y escribe tu pregunta o el tema de tu año.',
    'Baraja y coloca doce cartas en círculo como las horas de un reloj: la primera a la una para enero y la duodécima arriba para diciembre. Hay quien las pone en tres filas de cuatro; el orden es el mismo.',
    'Si quieres un lema, saca una decimotercera carta y colócala boca abajo en el centro. Descúbrela al principio o al final.',
    'Lee las cartas una tras otra y escribe una frase para cada una. Después mira el conjunto: ¿qué palo se repite, en qué meses caen Arcanos Mayores?',
    'Guarda tus notas. Al empezar cada mes, vuelve a leer su carta y compárala con lo que de verdad estás viviendo.',
  ],
  draw: {
    title: 'Haz tu tirada de Año Nuevo online',
    intro:
      'Saca doce cartas para los doce meses y, si quieres, una carta lema. Ninguna carta sale dos veces. Tus cartas se guardan en este navegador, sin registro.',
    drawMonths: 'Sacar las 12 cartas de los meses',
    drawMotto: 'Sacar la carta lema',
    mottoLabel: 'Lema del año',
    optional: 'opcional',
    reset: 'Devolver las cartas',
    readMore: 'Significado en el léxico',
  },
  start: 'Sacar las cartas ahora',
  startNote: 'Gratis en esta página, sin registro.',
  exampleIntro: 'Una tirada inventada para seguirla paso a paso: así puede leerse una tirada de Año Nuevo si unes cada carta al tema de su mes.',
  example: {
    question: '¿A qué quiero dar importancia en el año nuevo?',
    steps: [
      'Una chispa para empezar: ¿qué proyecto no quieres volver a aplazar? La carta invita a dar en enero el primer paso pequeño.',
      'Calma en vez de prisa: reserva pausas de verdad en febrero. ¿Qué te repone realmente y qué solo lo parece?',
      'Impulso e impaciencia: buen mes para poner algo en marcha. La pregunta es si después lo mantienes.',
      'Balance intermedio: lo que empezaste crece más despacio de lo que esperabas. Decide si sigues invirtiendo en lugar de exigir resultados ya.',
      'Un encuentro de igual a igual: ¿qué relación, de amistad, de pareja o de trabajo, quieres cuidar en mayo?',
      'Ligereza y visibilidad: ¿dónde puedes mostrarte sin que todo tenga que ser perfecto?',
      'Seguir adelante: ¿hay algo que ya no te llena aunque desde fuera parezca bien? El verano deja espacio para una respuesta sincera.',
      'Fuerza serena: paciencia contigo en lugar de presión. ¿Dónde te ayuda más la amabilidad que la disciplina?',
      'Practicar y aprender: un mes para el oficio, la formación y la repetición. ¿Qué quieres saber hacer de verdad?',
      'Discutir por tener razón: ¿qué conflicto merece la pena y dónde ganarías perdiendo más? Una invitación a discutir con juego limpio.',
      'Un final, no una desgracia: algo puede cerrarse para que lo nuevo tenga sitio. ¿Qué ordenas en noviembre?',
      'Pertenencia: ¿con quién quieres terminar el año y qué es para ti un buen hogar?',
      'La esperanza como título: el año no tiene que ser espectacular, pero puede ser reparador. Lee las cartas mensuales más difíciles a la luz de esta.',
    ],
  },
  limitsTitle: 'Lo que la tirada de Año Nuevo no puede hacer',
  limits: [
    'No predice acontecimientos. Una carta difícil en mayo no significa que en mayo vaya a pasar algo malo; señala un tema que puedes observar en esas semanas.',
    'No sustituye la planificación ni el consejo profesional. Para salud, dinero o asuntos legales, pregunta a especialistas, no a las cartas.',
    'Doce meses son mucho tiempo. Toma las cartas como punto de partida, no como horario, y deja que tus planes cambien.',
    'Asignar cartas a los meses es un método moderno, no una tradición antigua.',
  ],
  related: {
    title: 'Combina bien con',
    yearCard: { title: 'Carta del año', text: 'Una carta como guía para todo el año, calculada a partir de tu fecha de nacimiento.' },
  },
  cta: {
    title: '¿Una pregunta concreta para el año nuevo?',
    text: 'Para preguntas puntuales, por ejemplo sobre el trabajo o una relación, una tirada de tres cartas encaja mejor que la mirada a todo el año.',
    button: 'Empezar una tirada',
  },
}

const it: PageSpreadText = {
  name: 'Stesa di Capodanno',
  title: 'Stesa dei tarocchi di Capodanno: 12 carte per il nuovo anno',
  metaTitle: 'Stesa dei tarocchi di Capodanno {year}: 12 carte, 12 mesi',
  metaDescription:
    'Stesa dei tarocchi di Capodanno: una carta per ogni mese e, se vuoi, una carta motto. Posizioni, domande utili, un esempio e la stesa gratis online.',
  bestFor: 'Guardare all’anno nuovo a Capodanno o fino all’Epifania',
  summary: 'Dodici carte in cerchio, una per mese, e se vuoi una carta motto al centro.',
  cardsLabel: '12 + 1 carte',
  cardsShort: '12 + 1',
  purpose:
    'La stesa di Capodanno è l’anno intero in carte: dodici carte formano un cerchio come le ore di un orologio e ognuna rappresenta un mese dell’anno che arriva. Se vuoi, una tredicesima carta va al centro come motto dell’anno. La stesa non ti dice cosa succederà. Ti offre un’immagine per ogni mese con cui mettere alla prova progetti, desideri e preoccupazioni.',
  positionsIntro:
    'Ogni carta corrisponde a un mese. I temi sono nostri suggerimenti, non una tradizione antica: puoi leggere ogni carta anche semplicemente come «il tema di questo mese».',
  positions: [
    { label: 'Gennaio', desc: 'L’avvio. Come vuoi cominciare l’anno e con quale atteggiamento entri nelle prime settimane?' },
    { label: 'Febbraio', desc: 'Il tratto silenzioso. Dove ti servono pazienza, riposo o più fiato?' },
    { label: 'Marzo', desc: 'La partenza. Che cosa vuoi affrontare quando le giornate tornano ad allungarsi?' },
    { label: 'Aprile', desc: 'La crescita. Che cosa è già seminato e ora chiede cura invece di nuovi piani?' },
    { label: 'Maggio', desc: 'Gli incontri. Quali persone e relazioni trovano spazio questo mese?' },
    { label: 'Giugno', desc: 'La pienezza. Da dove prendi energia e dove puoi farti vedere?' },
    { label: 'Luglio', desc: 'La pausa. Che cosa ti fa bene quando la routine rallenta?' },
    { label: 'Agosto', desc: 'La tua forza. In che cosa sei brava o bravo e su cosa dovresti contare più spesso?' },
    { label: 'Settembre', desc: 'Rimettere ordine. Che cosa vuoi riorganizzare, imparare o chiudere dopo l’estate?' },
    { label: 'Ottobre', desc: 'Il raccolto. Che cosa è valso la pena e che cosa lasci nel campo?' },
    { label: 'Novembre', desc: 'Lasciar andare. Da che cosa puoi congedarti per arrivare più leggero alla fine dell’anno?' },
    { label: 'Dicembre', desc: 'Lo sguardo indietro. Che cosa dovrebbe essere a posto a fine anno e per che cosa vorresti poter dire grazie?' },
    {
      label: 'Motto dell’anno (facoltativo)',
      desc: 'Il titolo sopra tutto. Sta al centro e colora ogni carta del mese: leggila per prima o per ultima, ma mai staccata dal resto.',
    },
  ],
  whenToUse: [
    'Tra Natale e il 6 gennaio, a San Silvestro o il primo dell’anno.',
    'Vuoi ragionare sui buoni propositi mese per mese invece di limitarti a scriverli.',
    'Il tuo anno personale ricomincia, per esempio al compleanno.',
    'Cerchi una compagnia per l’anno e vuoi riguardare la carta di ogni mese quando inizia.',
  ],
  notFor:
    'Per una sola domanda concreta questa stesa è troppo ampia: basta la stesa a tre carte. Se cerchi una sola carta come guida per tutto l’anno, calcola la tua carta dell’anno dalla data di nascita.',
  questions: [
    'A che cosa voglio dare importanza nel nuovo anno?',
    'A che cosa conviene fare attenzione nei singoli mesi?',
    'Come posso affrontare passo dopo passo il mio grande progetto di quest’anno?',
    'Dove mi servirà coraggio quest’anno e dove pazienza?',
    'Quale lato di me voglio rafforzare quest’anno?',
    'Che cosa dovrebbe essere diverso fra un anno?',
  ],
  howTitle: 'Come disporre la stesa di Capodanno',
  howSteps: [
    'Prenditi un’ora tranquilla, per esempio la mattina del primo gennaio o un giorno prima dell’Epifania, e scrivi la tua domanda o il tema del tuo anno.',
    'Mescola e disponi dodici carte in cerchio come le ore di un orologio: la prima all’una per gennaio, la dodicesima in alto per dicembre. Qualcuno usa tre file da quattro; l’ordine resta lo stesso.',
    'Se vuoi un motto, pesca una tredicesima carta e mettila coperta al centro. Scoprila per prima o per ultima.',
    'Leggi le carte una dopo l’altra e scrivi una frase per ciascuna. Poi guarda l’insieme: quale seme ritorna spesso, in quali mesi cadono gli Arcani Maggiori?',
    'Conserva gli appunti. All’inizio di ogni mese rileggi la sua carta e confrontala con quello che stai vivendo davvero.',
  ],
  draw: {
    title: 'Fai la stesa di Capodanno online',
    intro:
      'Pesca dodici carte per i dodici mesi e, se vuoi, una carta motto. Nessuna carta esce due volte. Le tue carte restano salvate in questo browser, senza registrazione.',
    drawMonths: 'Pesca le 12 carte dei mesi',
    drawMotto: 'Pesca la carta motto',
    mottoLabel: 'Motto dell’anno',
    optional: 'facoltativa',
    reset: 'Rimetti le carte nel mazzo',
    readMore: 'Significato nel lessico',
  },
  start: 'Pesca le carte ora',
  startNote: 'Gratis su questa pagina, senza registrazione.',
  exampleIntro: 'Una stesa inventata da seguire passo passo: ecco come può leggersi una stesa di Capodanno se colleghi ogni carta al tema del suo mese.',
  example: {
    question: 'A che cosa voglio dare importanza nel nuovo anno?',
    steps: [
      'Una scintilla per cominciare: quale progetto non vuoi rimandare di nuovo? La carta invita a fare a gennaio il primo piccolo passo.',
      'Calma invece di fretta: a febbraio prevedi pause vere. Che cosa ti ricarica davvero e che cosa solo in apparenza?',
      'Slancio e impazienza: un buon mese per mettere in moto qualcosa. La domanda è se poi ci resti dietro.',
      'Bilancio intermedio: ciò che hai iniziato cresce più lentamente del previsto. Decidi se continuare a investire invece di pretendere subito risultati.',
      'Un incontro alla pari: quale rapporto, di amicizia, di coppia o di lavoro, vuoi coltivare a maggio?',
      'Leggerezza e visibilità: dove puoi mostrarti senza che tutto debba essere perfetto?',
      'Andare oltre: c’è qualcosa che non ti appaga più, anche se da fuori sembra a posto? L’estate lascia spazio a una risposta sincera.',
      'Forza gentile: pazienza con te stesso invece di pressione. Dove ti aiuta più la gentilezza della disciplina?',
      'Esercitarsi e imparare: un mese per il mestiere, i corsi e la ripetizione. Che cosa vuoi saper fare davvero?',
      'Litigare per avere ragione: quale conflitto vale la pena e dove vinceresti perdendo di più? Un invito a discutere in modo leale.',
      'Una fine, non una disgrazia: qualcosa può chiudersi perché il nuovo trovi posto. Che cosa riordini a novembre?',
      'Appartenenza: con chi vuoi chiudere l’anno e che cosa rende per te una casa un buon posto?',
      'La speranza come titolo: l’anno non deve essere spettacolare, ma può essere un anno che guarisce. Leggi le carte del mese più difficili alla luce di questa.',
    ],
  },
  limitsTitle: 'Che cosa la stesa di Capodanno non può fare',
  limits: [
    'Non predice eventi. Una carta difficile a maggio non significa che a maggio succederà qualcosa di brutto; indica un tema da osservare in quel periodo.',
    'Non sostituisce la pianificazione né un consiglio professionale. Per salute, denaro o questioni legali chiedi a esperti, non alle carte.',
    'Dodici mesi sono tanti. Prendi le carte come punto di partenza, non come tabella di marcia, e lascia che i piani cambino.',
    'Abbinare le carte ai mesi è un metodo moderno, non una tradizione antica.',
  ],
  related: {
    title: 'Da abbinare',
    yearCard: { title: 'Carta dell’anno', text: 'Una carta come guida per tutto l’anno, calcolata dalla tua data di nascita.' },
  },
  cta: {
    title: 'Una domanda precisa per il nuovo anno?',
    text: 'Per domande singole, per esempio sul lavoro o su una relazione, una stesa a tre carte funziona meglio dello sguardo sull’anno intero.',
    button: 'Inizia una lettura',
  },
}

const fr: PageSpreadText = {
  name: 'Tirage du Nouvel An',
  title: 'Tirage de tarot du Nouvel An : 12 cartes pour la nouvelle année',
  metaTitle: 'Tirage de tarot du Nouvel An {year} : 12 cartes, 12 mois',
  metaDescription:
    'Tirage de tarot du Nouvel An : une carte par mois et, si vous voulez, une carte devise. Positions, bonnes questions, un exemple et tirage gratuit.',
  bestFor: 'Regarder la nouvelle année à la Saint-Sylvestre, au 1er janvier ou jusqu’à l’Épiphanie',
  summary: 'Douze cartes en cercle, une par mois, et si vous le souhaitez une carte devise au centre.',
  cardsLabel: '12 + 1 cartes',
  cardsShort: '12 + 1',
  purpose:
    'Le tirage du Nouvel An, c’est l’année entière en cartes : douze cartes forment un cercle comme les heures d’une horloge, chacune pour un mois de l’année qui vient. Si vous le souhaitez, une treizième carte se place au centre comme devise de l’année. Le tirage ne dit pas ce qui va arriver. Il vous donne une image par mois pour confronter vos projets, vos envies et vos inquiétudes.',
  positionsIntro:
    'Chaque carte correspond à un mois. Les thèmes sont nos propositions, pas une tradition ancienne : vous pouvez aussi lire chaque carte simplement comme « le thème de ce mois ».',
  positions: [
    { label: 'Janvier', desc: 'Le départ. Comment voulez-vous commencer l’année, et avec quel état d’esprit abordez-vous les premières semaines ?' },
    { label: 'Février', desc: 'Le temps calme. Où avez-vous besoin de patience, de repos ou de souffle ?' },
    { label: 'Mars', desc: 'L’élan. Que voulez-vous entreprendre quand les jours rallongent ?' },
    { label: 'Avril', desc: 'La croissance. Qu’est-ce qui est déjà semé et demande maintenant du soin plutôt que de nouveaux projets ?' },
    { label: 'Mai', desc: 'Les rencontres. Quelles personnes et quelles relations prennent de la place ce mois-ci ?' },
    { label: 'Juin', desc: 'La plénitude. Où puisez-vous votre énergie, et où pouvez-vous vous montrer ?' },
    { label: 'Juillet', desc: 'La pause. Qu’est-ce qui vous fait du bien quand le quotidien ralentit ?' },
    { label: 'Août', desc: 'Votre force. Qu’est-ce que vous savez faire et sur quoi devriez-vous compter plus souvent ?' },
    { label: 'Septembre', desc: 'Remettre de l’ordre. Que voulez-vous réorganiser, apprendre ou terminer après l’été ?' },
    { label: 'Octobre', desc: 'La récolte. Qu’est-ce qui en valait la peine, et que laissez-vous au champ ?' },
    { label: 'Novembre', desc: 'Lâcher prise. De quoi pouvez-vous vous séparer pour aborder la fin d’année plus légèrement ?' },
    { label: 'Décembre', desc: 'Le regard en arrière. Qu’est-ce qui devrait être juste à la fin de l’année, et de quoi aimeriez-vous pouvoir être reconnaissant ?' },
    {
      label: 'Devise de l’année (facultative)',
      desc: 'Le titre au-dessus de tout. Elle se trouve au centre et colore chaque carte du mois : lisez-la en premier ou en dernier, mais jamais isolément.',
    },
  ],
  whenToUse: [
    'Entre Noël et le 6 janvier, à la Saint-Sylvestre ou le jour de l’An.',
    'Vous voulez réfléchir à vos résolutions mois par mois au lieu de seulement les noter.',
    'Votre année personnelle recommence, par exemple à votre anniversaire.',
    'Vous cherchez un fil conducteur pour l’année et voulez relire la carte de chaque mois quand il commence.',
  ],
  notFor:
    'Pour une seule question précise, ce tirage est trop large : le tirage en trois cartes suffit. Si vous cherchez une seule carte comme repère pour toute l’année, calculez votre carte de l’année à partir de votre date de naissance.',
  questions: [
    'À quoi ai-je envie de donner de l’importance cette nouvelle année ?',
    'À quoi vaut-il la peine de faire attention chaque mois ?',
    'Comment aborder pas à pas mon grand projet de l’année ?',
    'Où aurai-je besoin de courage cette année, et où de patience ?',
    'Quelle part de moi ai-je envie de renforcer cette année ?',
    'Qu’est-ce qui devrait être différent dans un an ?',
  ],
  howTitle: 'Comment poser le tirage du Nouvel An',
  howSteps: [
    'Prenez une heure au calme, par exemple le matin du 1er janvier ou un soir avant l’Épiphanie, et notez votre question ou le thème de votre année.',
    'Mélangez et posez douze cartes en cercle comme les heures d’une horloge : la première à une heure pour janvier, la douzième en haut pour décembre. Certains préfèrent trois rangées de quatre ; l’ordre reste le même.',
    'Si vous voulez une devise, tirez une treizième carte et posez-la face cachée au centre. Retournez-la en premier ou en dernier.',
    'Lisez les cartes l’une après l’autre et notez une phrase pour chacune. Regardez ensuite l’ensemble : quelle couleur revient souvent, quels mois portent des Arcanes majeurs ?',
    'Gardez vos notes. Au début de chaque mois, relisez sa carte et comparez-la avec ce que vous vivez réellement.',
  ],
  draw: {
    title: 'Faire le tirage du Nouvel An en ligne',
    intro:
      'Tirez douze cartes pour les douze mois et, si vous le souhaitez, une carte devise. Aucune carte ne sort deux fois. Vos cartes restent enregistrées dans ce navigateur, sans inscription.',
    drawMonths: 'Tirer les 12 cartes des mois',
    drawMotto: 'Tirer la carte devise',
    mottoLabel: 'Devise de l’année',
    optional: 'facultative',
    reset: 'Remettre les cartes',
    readMore: 'Signification dans le lexique',
  },
  start: 'Tirer les cartes maintenant',
  startNote: 'Gratuit sur cette page, sans inscription.',
  exampleIntro: 'Un tirage inventé à suivre pas à pas : voici comment peut se lire un tirage du Nouvel An quand on relie chaque carte au thème de son mois.',
  example: {
    question: 'À quoi ai-je envie de donner de l’importance cette nouvelle année ?',
    steps: [
      'Une étincelle pour commencer : quel projet ne voulez-vous plus repousser ? La carte invite à faire le premier petit pas en janvier.',
      'Le calme plutôt que la vitesse : prévoyez de vraies pauses en février. Qu’est-ce qui vous repose vraiment, et qu’est-ce qui en a seulement l’air ?',
      'Élan et impatience : un bon mois pour lancer quelque chose. Reste à savoir si vous tiendrez ensuite.',
      'Bilan d’étape : ce que vous avez commencé pousse moins vite que prévu. Décidez si vous continuez à investir au lieu d’exiger des résultats tout de suite.',
      'Une rencontre d’égal à égal : quelle relation, amitié, couple ou travail, voulez-vous soigner en mai ?',
      'Légèreté et visibilité : où pouvez-vous vous montrer sans que tout soit parfait ?',
      'Passer à autre chose : y a-t-il quelque chose qui ne vous nourrit plus, même si cela semble bien vu de l’extérieur ? L’été laisse la place à une réponse honnête.',
      'Une force douce : de la patience envers vous-même plutôt que de la pression. Où la bienveillance vous aide-t-elle plus que la discipline ?',
      'S’exercer et apprendre : un mois pour le métier, la formation et la répétition. Que voulez-vous vraiment savoir faire ?',
      'Se disputer pour avoir raison : quel conflit vaut la peine, et où gagneriez-vous en perdant davantage ? Une invitation à débattre loyalement.',
      'Une fin, pas un malheur : quelque chose peut se clore pour laisser de la place au nouveau. Que rangez-vous en novembre ?',
      'Appartenance : avec qui voulez-vous finir l’année, et qu’est-ce qui fait pour vous un bon foyer ?',
      'L’espoir comme titre : l’année n’a pas besoin d’être spectaculaire, mais elle peut réparer. Lisez les cartes du mois les plus difficiles à la lumière de celle-ci.',
    ],
  },
  limitsTitle: 'Ce que le tirage du Nouvel An ne peut pas faire',
  limits: [
    'Il ne prédit pas d’événements. Une carte difficile en mai ne veut pas dire qu’il arrivera quelque chose de grave en mai ; elle désigne un thème à observer pendant cette période.',
    'Il ne remplace ni la planification ni un conseil professionnel. Pour la santé, l’argent ou le droit, adressez-vous à des spécialistes, pas aux cartes.',
    'Douze mois, c’est long. Prenez les cartes comme point de départ, pas comme feuille de route, et laissez vos projets évoluer.',
    'Attribuer des cartes aux mois est une méthode moderne, pas une tradition ancienne.',
  ],
  related: {
    title: 'À combiner avec',
    yearCard: { title: 'Carte de l’année', text: 'Une carte comme repère pour toute l’année, calculée à partir de votre date de naissance.' },
  },
  cta: {
    title: 'Une question précise pour la nouvelle année ?',
    text: 'Pour une question ponctuelle, sur le travail ou une relation par exemple, un tirage en trois cartes convient mieux qu’un regard sur l’année entière.',
    button: 'Commencer un tirage',
  },
}

const tr: PageSpreadText = {
  name: 'Yılbaşı açılımı',
  title: 'Tarot yılbaşı açılımı: yeni yıl için 12 kart',
  metaTitle: 'Tarot yılbaşı açılımı {year}: 12 kart, 12 ay',
  metaDescription:
    'Tarot yılbaşı açılımı: her ay için bir kart ve isteğe bağlı bir motto kartı. Pozisyonlar, uygun sorular, bir örnek ve ücretsiz çevrim içi açılım.',
  bestFor: 'Yılbaşı gecesi ya da yeni yılın ilk günlerinde yeni yıla bakmak',
  summary: 'Daire şeklinde on iki kart, her ay için bir tane; isterseniz ortada bir motto kartı.',
  cardsLabel: '12 + 1 kart',
  cardsShort: '12 + 1',
  purpose:
    'Yılbaşı açılımı, gelecek yılı kartlarla bir bakışta gösterir: On iki kart bir saatin rakamları gibi daire oluşturur ve her biri yeni yılın bir ayını temsil eder. İsterseniz on üçüncü bir kartı yılın mottosu olarak ortaya koyarsınız. Açılım ne olacağını söylemez. Planlarınızı, dileklerinizi ve kaygılarınızı sınayabileceğiniz, her ay için bir imge sunar.',
  positionsIntro:
    'Her kart bir ayı temsil eder. Temalar bizim önerimizdir, eski bir gelenek değildir: Her kartı kısaca “bu ayın konusu” olarak da okuyabilirsiniz.',
  positions: [
    { label: 'Ocak', desc: 'Başlangıç. Yıla nasıl başlamak istiyorsunuz, ilk haftalara hangi tutumla giriyorsunuz?' },
    { label: 'Şubat', desc: 'Sessiz dönem. Nerede sabra, dinlenmeye ya da daha uzun bir nefese ihtiyacınız var?' },
    { label: 'Mart', desc: 'Yola çıkış. Günler yeniden uzadığında neye girişmek istiyorsunuz?' },
    { label: 'Nisan', desc: 'Büyüme. Ne zaten ekildi ve şimdi yeni planlar yerine bakım istiyor?' },
    { label: 'Mayıs', desc: 'Karşılaşmalar. Bu ay hangi insanlara ve ilişkilere yer açılıyor?' },
    { label: 'Haziran', desc: 'Bolluk. Gücünüzü nereden alıyorsunuz, nerede kendinizi gösterebilirsiniz?' },
    { label: 'Temmuz', desc: 'Mola. Gündelik hayat yavaşladığında size ne iyi geliyor?' },
    { label: 'Ağustos', desc: 'Kendi gücünüz. Neyi iyi yapıyorsunuz ve neye daha sık güvenmelisiniz?' },
    { label: 'Eylül', desc: 'Düzene koymak. Yazdan sonra neyi yeniden düzenlemek, öğrenmek ya da bitirmek istiyorsunuz?' },
    { label: 'Ekim', desc: 'Hasat. Ne emeğinize değdi, neyi tarlada bırakıyorsunuz?' },
    { label: 'Kasım', desc: 'Bırakmak. Yıl sonuna daha hafif girmek için neye veda edebilirsiniz?' },
    { label: 'Aralık', desc: 'Geriye bakış. Yılın sonunda ne yerli yerinde olmalı, neye şükredebilmek isterdiniz?' },
    {
      label: 'Yılın mottosu (isteğe bağlı)',
      desc: 'Her şeyin üstündeki başlık. Ortada durur ve her ay kartını renklendirir: Onu ilk ya da en son okuyun, ama asla diğerlerinden ayrı değil.',
    },
  ],
  whenToUse: [
    'Aralık sonu ile ocak başı arasında, yılbaşı gecesi ya da yeni yılın ilk günü.',
    'Yeni yıl kararlarınızı yalnızca yazmak değil, ay ay düşünmek istiyorsunuz.',
    'Kişisel yılınız yeniden başlıyor, örneğin doğum gününüzde.',
    'Yıl boyunca bir yol arkadaşı istiyorsunuz: Her ay başında o ayın kartına yeniden bakıyorsunuz.',
  ],
  notFor:
    'Tek ve somut bir soru için bu açılım fazla büyük: Üç kartlık açılım yeterli. Bütün yıl için yalnızca tek bir yol gösterici kart arıyorsanız, doğum tarihinizden tarot yıl kartınızı hesaplayın.',
  questions: [
    'Yeni yılda neye önem vermek istiyorum?',
    'Tek tek aylarda neye dikkat etmeye değer?',
    'Bu yılki büyük planıma adım adım nasıl yaklaşabilirim?',
    'Bu yıl nerede cesarete, nerede sabra ihtiyacım olacak?',
    'Bu yıl hangi yanımı güçlendirmek istiyorum?',
    'Bir yıl sonra neyin farklı olmasını istiyorum?',
  ],
  howTitle: 'Yılbaşı açılımı nasıl yapılır',
  howSteps: [
    'Sakin bir saat ayırın, örneğin yeni yılın ilk sabahı ya da yılın ilk haftasında bir akşam, ve sorunuzu ya da yılın konusunu yazın.',
    'Desteyi karıştırın ve on iki kartı bir saatin rakamları gibi daire şeklinde dizin: Ocak için ilki saat bir yönünde, Aralık için on ikincisi en üstte. Bazıları dörder kartlık üç sıra kullanır; sıralama aynı kalır.',
    'Bir motto istiyorsanız on üçüncü bir kart çekin ve ortaya kapalı koyun. Onu ilk ya da en son açın.',
    'Kartları sırayla okuyun ve her biri için bir cümle yazın. Sonra bütüne bakın: Hangi takım sık çıkıyor, hangi aylara Büyük Arkana düşüyor?',
    'Notlarınızı saklayın. Her ayın başında o ayın kartını yeniden okuyun ve gerçekten yaşadıklarınızla karşılaştırın.',
  ],
  draw: {
    title: 'Yılbaşı açılımını çevrim içi yapın',
    intro:
      'On iki ay için on iki kart çekin, isterseniz bir de motto kartı. Hiçbir kart iki kez çıkmaz. Kartlarınız bu tarayıcıda kayıtlı kalır, üyelik gerekmez.',
    drawMonths: '12 ay kartını çek',
    drawMotto: 'Motto kartını çek',
    mottoLabel: 'Yılın mottosu',
    optional: 'isteğe bağlı',
    reset: 'Kartları desteye geri koy',
    readMore: 'Sözlükteki anlamı',
  },
  start: 'Kartları şimdi çekin',
  startNote: 'Bu sayfada ücretsiz, üyelik gerekmez.',
  exampleIntro: 'Adım adım izlemek için uydurma bir açılım: Her kartı kendi ayının temasıyla bağladığınızda bir yılbaşı açılımı böyle okunabilir.',
  example: {
    question: 'Yeni yılda neye önem vermek istiyorum?',
    steps: [
      'Başlangıç için bir kıvılcım: Hangi planınızı yine ertelemek istemiyorsunuz? Kart, ocakta ilk küçük adımı atmaya davet ediyor.',
      'Hız yerine dinlenme: Şubatta bilinçli molalar planlayın. Sizi gerçekten ne dinlendiriyor, ne yalnızca öyle görünüyor?',
      'Hareket ve sabırsızlık: Bir şeyi başlatmak için iyi bir ay. Soru, sonrasında devam edip etmeyeceğiniz.',
      'Ara bilanço: Başladığınız şey beklediğinizden yavaş büyüyor. Hemen sonuç istemek yerine emek vermeye devam edip etmeyeceğinize karar verin.',
      'Eşit düzeyde bir karşılaşma: Arkadaşlık, partnerlik ya da iş birliği olsun, mayısta hangi ilişkinize özen göstermek istiyorsunuz?',
      'Hafiflik ve görünürlük: Her şeyi kusursuz yapmadan nerede kendinizi gösterebilirsiniz?',
      'Yoluna devam etmek: Dışarıdan iyi görünse de artık sizi doyurmayan bir şey var mı? Yaz, dürüst bir cevaba yer açıyor.',
      'Yumuşak güç: Baskı yerine kendinize karşı sabır. Nerede nezaket size disiplinden daha çok yardım ediyor?',
      'Pratik ve öğrenme: Zanaat, eğitim ve tekrar için bir ay. Gerçekten neyi yapabilmek istiyorsunuz?',
      'Haklı çıkma kavgası: Hangi çatışma buna değer, nerede kazanıp daha fazlasını kaybedersiniz? Tartışmaları adil yürütmek için bir hatırlatma.',
      'Bir son, felaket değil: Yeniye yer açılması için bir şey kapanabilir. Kasımda neyi toparlıyorsunuz?',
      'Aidiyet: Yılı kiminle bitirmek istiyorsunuz, sizin için iyi bir yuvayı ne oluşturur?',
      'Başlık olarak umut: Yılın olağanüstü olması gerekmiyor, ama iyileştirici olabilir. Daha zor ay kartlarını bu kartın ışığında okuyun.',
    ],
  },
  limitsTitle: 'Yılbaşı açılımının yapamadıkları',
  limits: [
    'Olayları önceden söylemez. Mayıstaki zor bir kart mayısta kötü bir şey olacağı anlamına gelmez; o dönem için bakabileceğiniz bir konuyu gösterir.',
    'Planlamanın ve uzman tavsiyesinin yerini tutmaz. Sağlık, para ya da hukuk konularında kartlara değil uzmanlara danışın.',
    'On iki ay uzun bir süre. Kartları bir yol haritası değil, bir başlangıç noktası olarak alın ve planlarınızın değişmesine izin verin.',
    'Kartları aylara bağlamak modern bir yöntemdir, eski bir gelenek değildir.',
  ],
  related: {
    title: 'Bununla iyi gider',
    yearCard: { title: 'Tarot yıl kartı', text: 'Doğum tarihinizden hesaplanan, bütün yıl için yol gösterici tek bir kart.' },
  },
  cta: {
    title: 'Yeni yıl için somut bir sorunuz mu var?',
    text: 'İş ya da bir ilişki gibi tek tek sorular için üç kartlık açılım, bütün yıla bakan büyük açılımdan daha uygundur.',
    button: 'Açılımı başlat',
  },
}

export const NEW_YEAR_COPY: Record<Locale, PageSpreadText> = { de, en, es, it, fr, tr }
