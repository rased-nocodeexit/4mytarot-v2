/**
 * All visible text of the tarot spreads library ("Legesysteme"), per language. Spread names
 * and position names/meanings come from the reading tool's translations (reading.layout.*,
 * reading.position.*); this module adds the explanations around them. Positioning: tarot as
 * a mirror for reflection, never a prediction and never health or financial advice.
 * Spreads the tool does not lay (the New Year spread) bring their own names and positions
 * (newYearCopy.ts).
 */
import type { Locale } from '@/routes/locales'
import type { LayoutType } from '@/features/reading/logic'
import type { Spread } from '@/routes/calendar'
import { href } from '@/routes/registry'
import { ADDED_SPREADS_COPY } from './addedCopy'
import { isToolSpread, startHref, type AddedSpread, type PageSpread } from './logic'
import { NEW_YEAR_COPY } from './newYearCopy'

export interface SpreadText {
  /** The spread page's h1. */
  title: string
  metaTitle: string
  metaDescription: string
  /** One line for the hub comparison ("best for"). */
  bestFor: string
  /** What the spread is for (intro paragraph). */
  purpose: string
  /** When to use it. */
  whenToUse: string[]
  /** When another spread fits better. */
  notFor: string
  /** Kinds of questions that fit. */
  questions: string[]
  /** Worked example: one question and, per position (same order as the layout), how to reflect on it. */
  example: { question: string; steps: string[] }
  /**
   * Draft copy: the language's text is not written yet. The page answers but is noindex, follow,
   * and stays out of the sitemap, hreflang and every link list (links go to the reading tool
   * instead). Going live = writing the fields below in full and removing the flag.
   */
  draft?: boolean
  /** Background: where the spread comes from, how it is built and read (spreads added 2026-12). */
  background?: { title: string; paragraphs: string[] }
  /** Practical tips for reading this spread. */
  tips?: { title: string; items: string[] }
  /** Questions and answers about the spread (4–6), with FAQPage JSON-LD. */
  faq?: { question: string; answer: string }[]
  /** One line for the hub's "Which spread fits your question?" list (spreads added 2026-12). */
  situation?: string
}

/** A spread the reading tool does not lay: it names its own positions and is drawn on its page. */
export interface PageSpreadText extends SpreadText {
  /** Short name (breadcrumb, hub, sitemap); tool spreads use reading.layout.<id>. */
  name: string
  /** One line for the hub card; tool spreads use reading.layout.<id>Desc. */
  summary: string
  /** "12 + 1 cards" (page eyebrow) and "12 + 1" (hub table). */
  cardsLabel: string
  cardsShort: string
  positionsIntro: string
  positions: { label: string; desc: string }[]
  howTitle: string
  howSteps: string[]
  /** The on-page draw. */
  draw: { title: string; intro: string; drawMonths: string; drawMotto: string; mottoLabel: string; optional: string; reset: string; readMore: string }
  start: string
  startNote: string
  /** The worked example names real cards (NEW_YEAR_EXAMPLE_CARDS), unlike the tool spreads' examples. */
  exampleIntro: string
  limitsTitle: string
  limits: string[]
  /** Related pages; rauhnaechte only where that page exists (German). */
  related: { title: string; yearCard: { title: string; text: string }; rauhnaechte?: { title: string; text: string } }
  cta: { title: string; text: string; button: string }
}

/** The locale tables below: texts of the reading tool's first spreads (the added ones: ./addedCopy). */
type ToolSpreadsCopy = Omit<SpreadsCopy, 'spreads'> & { spreads: Record<Exclude<LayoutType, AddedSpread>, SpreadText> }

export interface SpreadsCopy {
  /** Short menu label. */
  navSpreads: string
  hub: {
    metaTitle: string
    metaDescription: string
    title: string
    intro: string
    compareTitle: string
    compareIntro: string
    colSpread: string
    colCards: string
    colBestFor: string
    colAccess: string
    details: string
    howTitle: string
    howParagraphs: string[]
    chooseTitle: string
    choose: { situation: string; spread: Spread }[]
    faqTitle: string
    faq: { question: string; answer: string }[]
    ctaTitle: string
    ctaText: string
    ctaButton: string
  }
  page: {
    /** "{count} cards". */
    cards: string
    diagramTitle: string
    diagramNote: string
    positionsTitle: string
    positionsIntro: string
    whenTitle: string
    notForTitle: string
    questionsTitle: string
    exampleTitle: string
    exampleIntro: string
    exampleQuestion: string
    exampleNote: string
    accessTitle: string
    start: string
    startNote: string
    otherTitle: string
    allSpreads: string
    /** Heading of a spread page's FAQ (spreads with SpreadText.faq). */
    faqTitle: string
    ctaTitle: string
    ctaText: string
  }
  access: {
    free: string
    premium: string
    subscription: string
    freeText: string
    premiumText: string
    subscriptionText: string
    prices: string
  }
  spreads: Record<LayoutType, SpreadText> & Record<PageSpread, PageSpreadText>
}

const de: ToolSpreadsCopy = {
  navSpreads: 'Legesysteme',
  hub: {
    metaTitle: 'Tarot Legesysteme: 3 Karten, Liebe & Keltisches Kreuz',
    metaDescription:
      'Tarot Legesysteme im Vergleich: 3-Karten-Legung, Liebeskreuz, Keltisches Kreuz mit 5 und 10 Karten und Entscheidungs-Spiegel: Positionen und Beispiele.',
    title: 'Tarot Legesysteme',
    intro:
      'Jedes Legesystem gibt deinen Karten einen festen Platz mit eigener Bedeutung. Hier findest du alle Legungen unseres Tarot-Tools und die Neujahrslegung im Vergleich – mit Positionen, passenden Fragen und einem Beispiel, wie du sie liest.',
    compareTitle: 'Alle Legesysteme im Vergleich',
    compareIntro: 'Anzahl der Karten, wofür sich die Legung eignet und ob sie kostenlos oder Teil von Premium ist.',
    colSpread: 'Legesystem',
    colCards: 'Karten',
    colBestFor: 'Ideal für',
    colAccess: 'Zugang',
    details: 'Mehr erfahren',
    howTitle: 'Wie ein Legesystem funktioniert',
    howParagraphs: [
      'Ein Legesystem ist eine feste Anordnung von Karten. Jede Position stellt eine Frage an die Karte, die dort liegt – etwa „Was steht im Weg?“ oder „Was verbindet euch?“. So entsteht aus einzelnen Karten ein Gespräch über dein Thema.',
      'Je mehr Karten eine Legung hat, desto mehr Blickwinkel öffnet sie – und desto mehr Zeit braucht das Lesen. Für eine klare, einfache Frage reichen oft drei Karten; vielschichtige Situationen profitieren von einem größeren Bild.',
      'Die Karten sagen nicht voraus, was passieren wird. Sie sind ein Spiegel: Sie lenken deinen Blick auf Aspekte, die du vielleicht übersehen hast, und helfen dir, deine eigene Antwort zu finden.',
    ],
    chooseTitle: 'Welches Legesystem passt zu deiner Frage?',
    choose: [
      { situation: 'Du willst dir schnell einen Überblick verschaffen oder legst zum ersten Mal.', spread: 'basic' },
      { situation: 'Es geht um eine Beziehung, ein Date oder eine Verbindung zu einem Menschen.', spread: 'loveCross' },
      { situation: 'Eine Situation ist verzwickt und du möchtest Ursachen und Hindernisse verstehen.', spread: 'celticCross' },
      { situation: 'Du möchtest ein Lebensthema ausführlich und von allen Seiten betrachten.', spread: 'celticCross10' },
      { situation: 'Du stehst vor einer Entscheidung und willst Chancen, Risiken und dein eigentliches Motiv sortieren.', spread: 'decisionMirror' },
      { situation: 'Das Jahr wechselt und du möchtest einen Ausblick auf alle zwölf Monate, mit einer Karte für jeden Monat.', spread: 'newYear' },
    ],
    faqTitle: 'Häufige Fragen zu Legesystemen',
    faq: [
      {
        question: 'Welches Tarot-Legesystem ist das beste für Anfänger?',
        answer:
          'Die 3-Karten-Legung. Sie ist übersichtlich, schnell gelegt und zeigt trotzdem eine Entwicklung: Vergangenheit, Gegenwart und Zukunft. Bei uns ist sie kostenlos.',
      },
      {
        question: 'Wie viele Karten sollte eine Legung haben?',
        answer:
          'So viele, wie deine Frage braucht. Drei Karten genügen für eine klare Frage. Fünf Karten zeigen Beziehungen oder Hintergründe, zehn Karten eignen sich für große, vielschichtige Themen.',
      },
      {
        question: 'Kann ich dieselbe Frage mehrmals legen?',
        answer:
          'Du kannst, aber es hilft selten. Nimm dir lieber Zeit für die erste Legung und notiere, was dich anspricht. Wenn sich deine Situation verändert hat, ist eine neue Legung sinnvoll.',
      },
      {
        question: 'Was ist der Unterschied zwischen dem Keltischen Kreuz mit 5 und mit 10 Karten?',
        answer:
          'Die Fünf-Karten-Variante konzentriert sich auf das Kreuz: Situation, Hindernis, Fundament, nahe Vergangenheit und Potenzial. Die klassische Zehn-Karten-Legung ergänzt den „Stab“ mit nächster Entwicklung, deiner Haltung, deinem Umfeld, Hoffnungen und Ängsten sowie dem möglichen Ergebnis.',
      },
      {
        question: 'Sagen die Karten meine Zukunft voraus?',
        answer:
          'Nein. Wir verstehen Tarot als Werkzeug zur Selbstreflexion. Positionen wie „Zukunft“ oder „Ergebnis“ beschreiben eine mögliche Richtung, wenn alles so weiterläuft – du entscheidest selbst, was du daraus machst.',
      },
    ],
    ctaTitle: 'Bereit für deine Legung?',
    ctaText: 'Wähle dein Thema, formuliere deine Frage und entscheide dich im Tool für ein Legesystem. Die 3-Karten-Legung ist kostenlos.',
    ctaButton: 'Legung starten',
  },
  page: {
    cards: '{count} Karten',
    diagramTitle: 'Die Anordnung',
    diagramNote: 'Die Zahlen zeigen die Reihenfolge, in der die Karten gelegt und gelesen werden.',
    positionsTitle: 'Die Positionen und ihre Bedeutung',
    positionsIntro: 'Jede Position stellt eine eigene Frage an die Karte, die dort liegt.',
    whenTitle: 'Wann sich diese Legung eignet',
    notForTitle: 'Wann eine andere Legung besser passt',
    questionsTitle: 'Fragen, die gut passen',
    exampleTitle: 'Beispiel: so liest du die Legung',
    exampleIntro: 'Ein Beispiel ohne konkrete Karten – es zeigt, welche Frage du dir an jeder Position stellen kannst.',
    exampleQuestion: 'Beispielfrage',
    exampleNote:
      'Lies zuerst jede Karte für sich, dann im Zusammenhang: Welche Karten wiederholen ein Thema, welche widersprechen sich? Notiere, was dich berührt.',
    accessTitle: 'Kostenlos oder Premium?',
    start: 'Diese Legung starten',
    startNote: 'Das Tool öffnet sich mit diesem Legesystem vorausgewählt.',
    otherTitle: 'Weitere Legesysteme',
    allSpreads: 'Alle Legesysteme',
    faqTitle: 'Häufige Fragen',
    ctaTitle: 'Stell deine Frage an die Karten',
    ctaText: 'Wähle dein Thema, formuliere deine Frage – das Legesystem ist schon vorausgewählt.',
  },
  access: {
    free: 'Kostenlos',
    premium: 'Premium',
    subscription: 'Nur im Abo',
    freeText: 'Diese Legung ist kostenlos und ohne Anmeldung verfügbar.',
    premiumText: 'Diese Legung gehört zu Premium: Du schaltest sie mit einer Einzel-Legung oder mit dem Abo frei.',
    subscriptionText: 'Diese Legung ist exklusiv für Abonnenten verfügbar.',
    prices: 'Preise ansehen',
  },
  spreads: {
    basic: {
      title: '3-Karten-Legung: Vergangenheit, Gegenwart, Zukunft',
      metaTitle: 'Tarot 3-Karten-Legesystem: Bedeutung & Anleitung | 4mytarot',
      metaDescription:
        'Tarot 3-Karten-Legesystem: Vergangenheit, Gegenwart, Zukunft. Bedeutung der Positionen, passende Fragen und ein Beispiel. Danach kostenlos legen.',
      bestFor: 'Schneller Überblick, Einstieg, klare Fragen',
      purpose:
        'Die 3-Karten-Legung ist das klassische Einstiegs-Legesystem. Drei Karten zeigen den Bogen deines Themas: was dich hierher geführt hat, wo du jetzt stehst und wohin sich die Energie bewegt. Sie ist schnell gelegt, leicht zu lesen und trotzdem erstaunlich aufschlussreich.',
      whenToUse: [
        'Du legst zum ersten Mal Tarot oder hast wenig Zeit.',
        'Du hast eine klare, überschaubare Frage.',
        'Du möchtest sehen, wie sich ein Thema entwickelt hat.',
        'Du suchst einen Impuls für den Tag oder die Woche.',
      ],
      notFor:
        'Geht es um eine Beziehung zwischen zwei Menschen, zeigt das Liebeskreuz beide Seiten. Für verwickelte Situationen mit vielen Einflüssen bietet das Keltische Kreuz mehr Blickwinkel.',
      questions: [
        'Was hilft mir, mit der aktuellen Situation im Job gelassener umzugehen?',
        'Worauf darf ich in dieser Woche achten?',
        'Wie hat sich meine Freundschaft zu … entwickelt?',
        'Was brauche ich gerade, um wieder Klarheit zu finden?',
      ],
      example: {
        question: 'Wie kann ich mit meinem Wunsch nach beruflicher Veränderung umgehen?',
        steps: [
          'Welche Erfahrungen, Erwartungen oder Entscheidungen haben den Wunsch nach Veränderung entstehen lassen?',
          'Wie fühlt sich deine Lage heute an – was gibt dir Kraft, was zehrt an dir?',
          'In welche Richtung zeigt die Entwicklung, wenn du so weitermachst wie bisher – und gefällt dir diese Richtung?',
        ],
      },
    },
    loveCross: {
      title: 'Liebeskreuz: das Tarot-Legesystem für Beziehungen',
      metaTitle: 'Tarot Legesystem Liebe & Beziehung: Liebeskreuz | 4mytarot',
      metaDescription:
        'Tarot Legesystem für Liebe und Beziehung: das Liebeskreuz mit 5 Karten. Du, dein Gegenüber, Verbindung, Herausforderung und Ausblick, mit Beispiel.',
      bestFor: 'Beziehungen, Dating, Verbindung zu einem Menschen',
      purpose:
        'Das Liebeskreuz richtet den Blick auf eine Verbindung zwischen zwei Menschen. Es zeigt deine Seite, die Energie deines Gegenübers, was euch verbindet, was zwischen euch steht und wohin sich die Beziehung entwickeln kann. Es eignet sich für Partnerschaften genauso wie für ein Kennenlernen, eine Freundschaft oder eine Familienbeziehung.',
      whenToUse: [
        'Du möchtest eine Partnerschaft oder ein Kennenlernen besser verstehen.',
        'Ihr steckt in einem wiederkehrenden Konflikt.',
        'Du fragst dich, was eine Verbindung trägt – und was sie belastet.',
        'Du willst deine eigene Rolle in einer Beziehung reflektieren.',
      ],
      notFor:
        'Für Fragen, die nur dich betreffen (etwa Selbstliebe oder berufliche Entscheidungen), eignen sich die 3-Karten-Legung oder der Entscheidungs-Spiegel besser. Das Liebeskreuz liest keine Gedanken: Die Position deines Gegenübers zeigt eine Energie, keine Gewissheit über seine Gefühle.',
      questions: [
        'Was braucht unsere Beziehung gerade, um wieder näher zusammenzufinden?',
        'Wie kann ich die Verbindung zu der Person, die ich kennengelernt habe, besser verstehen?',
        'Was steht zwischen mir und meiner Schwester – und was verbindet uns trotzdem?',
        'Welche Rolle spiele ich in unseren wiederkehrenden Streits?',
      ],
      example: {
        question: 'Was braucht unsere Beziehung, damit wir uns wieder näher fühlen?',
        steps: [
          'Wie stehst du selbst gerade in der Beziehung – was fühlst du, was wünschst du dir?',
          'Welche Energie bringt dein Gegenüber mit? Lies die Karte als Einladung zum Perspektivwechsel, nicht als Urteil.',
          'Was trägt euch: gemeinsame Werte, Erinnerungen, Gewohnheiten?',
          'Was gilt es zu überwinden – und welcher Teil davon liegt bei dir?',
          'Wohin kann sich die Verbindung entwickeln, wenn ihr mit dem arbeitet, was die anderen Karten zeigen?',
        ],
      },
    },
    celticCross: {
      title: 'Keltisches Kreuz mit 5 Karten: kompakt und tief',
      metaTitle: 'Kleines Keltisches Kreuz: Tarot mit 5 Karten | 4mytarot',
      metaDescription:
        'Das Keltische Kreuz mit 5 Karten: Situation, Hindernis, Fundament, nahe Vergangenheit und Potenzial. Bedeutung der Positionen, Fragen und Beispiel.',
      bestFor: 'Komplexe Situationen, Ursachen und Hindernisse',
      purpose:
        'Das Keltische Kreuz in der Fünf-Karten-Form ist die kompakte Version des bekanntesten Tarot-Legesystems. Im Zentrum liegt deine Situation, gekreuzt vom Hindernis. Darum herum zeigen Fundament, nahe Vergangenheit und Potenzial, worauf die Lage beruht, was zuletzt gewirkt hat und welche Möglichkeit in ihr steckt.',
      whenToUse: [
        'Eine Situation fühlt sich festgefahren an und du willst verstehen, warum.',
        'Du möchtest Ursachen und Hintergründe sehen, nicht nur eine Richtung.',
        'Du hast eine vielschichtige Frage, aber nicht die Zeit für zehn Karten.',
        'Du willst wissen, was dich gerade am meisten bremst.',
      ],
      notFor:
        'Für schnelle Tagesimpulse ist die 3-Karten-Legung leichter. Wenn du auch dein Umfeld, deine Haltung sowie Hoffnungen und Ängste einbeziehen möchtest, wähle das Keltische Kreuz mit 10 Karten.',
      questions: [
        'Warum komme ich bei meinem Projekt gerade nicht weiter?',
        'Was steckt hinter der Unruhe, die ich in letzter Zeit spüre?',
        'Was blockiert die Zusammenarbeit in meinem Team?',
        'Welches Potenzial liegt in meiner aktuellen Lebensphase?',
      ],
      example: {
        question: 'Warum komme ich mit meinem Herzensprojekt nicht voran?',
        steps: [
          'Wie würdest du deine Lage in einem Satz beschreiben – und was zeigt die Karte zusätzlich?',
          'Was steht im Weg? Achte darauf, ob das Hindernis außen liegt oder in dir.',
          'Worauf baut das Projekt auf: Motivation, Fähigkeiten, alte Überzeugungen?',
          'Was hat in letzter Zeit Einfluss genommen und wirkt vielleicht noch nach?',
          'Welche Möglichkeit steckt in der Situation, wenn du das Hindernis bewusst angehst?',
        ],
      },
    },
    celticCross10: {
      title: 'Keltisches Kreuz mit 10 Karten: die große Legung',
      metaTitle: 'Keltisches Kreuz Tarot: 10 Positionen & Bedeutung | 4mytarot',
      metaDescription:
        'Das klassische Keltische Kreuz mit 10 Karten: alle Positionen von Situation bis Ergebnis erklärt, mit passenden Fragen und einem Beispiel zum Lesen.',
      bestFor: 'Große Lebensthemen, ausführliche Analyse',
      purpose:
        'Das klassische Keltische Kreuz ist das bekannteste und ausführlichste Tarot-Legesystem. Die ersten sechs Karten bilden das Kreuz: deine Situation, das Hindernis, das Fundament, die nahe Vergangenheit, das Potenzial und die nahe Zukunft. Die vier Karten des „Stabs“ daneben zeigen deine Haltung, dein Umfeld, deine Hoffnungen und Ängste und das mögliche Ergebnis.',
      whenToUse: [
        'Du stehst an einem Wendepunkt in Liebe, Beruf oder Lebensplanung.',
        'Du möchtest ein Thema von allen Seiten betrachten – innen wie außen.',
        'Du hast Zeit und Ruhe für eine ausführliche Legung.',
        'Du willst verstehen, wie deine Erwartungen eine Situation färben.',
      ],
      notFor:
        'Für einfache Ja-Nein-Fragen oder kurze Impulse sind zehn Karten zu viel – nimm dann die 3-Karten-Legung. Wenn du zwischen zwei Möglichkeiten abwägst, hilft der Entscheidungs-Spiegel gezielter.',
      questions: [
        'Was hilft mir, meinen Weg nach der Trennung zu finden?',
        'Wie kann ich mit dem Umbruch in meinem Leben gerade umgehen?',
        'Was zeigt mir ein ausführlicher Blick auf meine berufliche Situation?',
        'Welche Hoffnungen und Ängste prägen meinen Wunsch nach einem Neuanfang?',
      ],
      example: {
        question: 'Wie finde ich nach einem Umzug in eine neue Stadt meinen Platz?',
        steps: [
          'Wie erlebst du deine Situation gerade – was ist neu, was fehlt dir?',
          'Was steht dir im Weg: Umstände, Gewohnheiten, Erwartungen?',
          'Welche Erfahrungen und Werte tragen dich, auch wenn alles neu ist?',
          'Was hat dich in den letzten Wochen beschäftigt und wirkt noch nach?',
          'Welche Möglichkeit liegt in diesem Neuanfang?',
          'Was zeigt sich als Nächstes – welcher kleine Schritt liegt nahe?',
          'Wie stehst du selbst zu der Veränderung, ehrlich betrachtet?',
          'Welche Menschen und Einflüsse in deinem Umfeld spielen eine Rolle?',
          'Was erhoffst du dir – und wovor hast du Angst? Oft liegen beide nah beieinander.',
          'Wohin kann der Weg führen, wenn du die Impulse der anderen Karten aufgreifst?',
        ],
      },
    },
    decisionMirror: {
      title: 'Entscheidungs-Spiegel: Tarot für wichtige Entscheidungen',
      metaTitle: 'Tarot Legesystem Entscheidung: 3 Karten | 4mytarot',
      metaDescription:
        'Tarot Legesystem für Entscheidungen: 3 Karten zeigen Chance, Risiko und den inneren Kern. Kein Ja oder Nein, sondern Klarheit über deine Optionen.',
      bestFor: 'Wichtige Entscheidungen, Abwägen, eigene Motive',
      purpose:
        'Der Entscheidungs-Spiegel gibt dir keine Ja-Nein-Antwort. Er sortiert deine Gedanken: Die erste Karte zeigt, was für einen Schritt spricht, die zweite, was dich zurückhalten könnte, und die dritte das eigentliche Thema hinter deiner Entscheidung – das, worum es dir im Kern geht.',
      whenToUse: [
        'Du stehst vor einer wichtigen Entscheidung und drehst dich im Kreis.',
        'Du willst Chancen und Risiken bewusst gegeneinander abwägen.',
        'Du ahnst, dass hinter der Entscheidung ein tieferes Bedürfnis steckt.',
        'Du möchtest eine Entscheidung vorbereiten, nicht abgeben.',
      ],
      notFor:
        'Für Beziehungsfragen mit zwei Seiten passt das Liebeskreuz besser. Der Entscheidungs-Spiegel ersetzt keine fachliche Beratung – bei rechtlichen, gesundheitlichen oder finanziellen Entscheidungen hol dir bitte fachkundigen Rat.',
      questions: [
        'Was spricht für den Wechsel in eine neue Stadt – und was hält mich?',
        'Was ist mir wirklich wichtig, wenn ich über eine Weiterbildung nachdenke?',
        'Soll ich das Gespräch suchen – welche Chancen und Risiken sehe ich?',
        'Was steckt hinter meinem Zögern, mich zu entscheiden?',
      ],
      example: {
        question: 'Sollte ich die angebotene Teamleitung übernehmen?',
        steps: [
          'Was spricht für diesen Schritt? Welche Seiten von dir könnten sich entfalten?',
          'Was könnte dich zurückhalten – äußere Umstände oder innere Zweifel?',
          'Worum geht es dir im Kern: Anerkennung, Sicherheit, Gestaltungsfreiheit, Zugehörigkeit?',
        ],
      },
    },
  },
}

const en: ToolSpreadsCopy = {
  navSpreads: 'Tarot spreads',
  hub: {
    metaTitle: 'Tarot Spreads Explained: 5 Layouts | 4mytarot',
    metaDescription:
      'Tarot spreads compared: three-card spread, Love Cross, Celtic Cross with 5 and 10 cards and the Decision Mirror – positions, questions and examples.',
    title: 'Tarot spreads',
    intro:
      'Every tarot spread gives your cards a fixed place with its own meaning. Here are all the layouts of our tarot tool and the New Year spread side by side – with their positions, fitting questions and an example of how to read them.',
    compareTitle: 'All spreads compared',
    compareIntro: 'Number of cards, what each spread is good for and whether it is free or part of premium.',
    colSpread: 'Spread',
    colCards: 'Cards',
    colBestFor: 'Best for',
    colAccess: 'Access',
    details: 'Learn more',
    howTitle: 'How a tarot spread works',
    howParagraphs: [
      'A spread is a fixed arrangement of cards. Each position asks the card placed there a question – such as “What stands in the way?” or “What connects you?”. The individual cards turn into a conversation about your topic.',
      'The more cards a spread has, the more perspectives it opens – and the more time it takes to read. A clear, simple question often needs only three cards; complex situations benefit from a bigger picture.',
      'The cards do not predict what will happen. They are a mirror: they draw your attention to aspects you may have overlooked and help you find your own answer.',
    ],
    chooseTitle: 'Which spread fits your question?',
    choose: [
      { situation: 'You want a quick overview or you are reading for the first time.', spread: 'basic' },
      { situation: 'It is about a relationship, a date or your connection with someone.', spread: 'loveCross' },
      { situation: 'A situation is tangled and you want to understand causes and obstacles.', spread: 'celticCross' },
      { situation: 'You want to explore a big life theme in depth and from every side.', spread: 'celticCross10' },
      { situation: 'You face a decision and want to sort out opportunities, risks and your real motive.', spread: 'decisionMirror' },
      { situation: 'The year is turning and you want a look ahead at all twelve months, with one card for each.', spread: 'newYear' },
    ],
    faqTitle: 'Tarot spreads FAQ',
    faq: [
      {
        question: 'Which tarot spread is best for beginners?',
        answer: 'The three-card spread. It is clear, quick to lay out and still shows a development: past, present and future. On 4mytarot it is free.',
      },
      {
        question: 'How many cards should a spread have?',
        answer:
          'As many as your question needs. Three cards are enough for a clear question. Five cards show relationships or background, ten cards suit big, many-layered themes.',
      },
      {
        question: 'Can I ask the same question several times?',
        answer:
          'You can, but it rarely helps. Take your time with the first reading instead and note what speaks to you. If your situation has changed, a new reading makes sense.',
      },
      {
        question: 'What is the difference between the 5-card and the 10-card Celtic Cross?',
        answer:
          'The five-card version focuses on the cross: situation, obstacle, foundation, recent past and potential. The classic ten-card spread adds the “staff” with the next development, your attitude, your environment, hopes and fears and the possible outcome.',
      },
      {
        question: 'Do the cards predict my future?',
        answer:
          'No. We see tarot as a tool for self-reflection. Positions such as “future” or “outcome” describe a possible direction if things continue as they are – what you make of it is up to you.',
      },
    ],
    ctaTitle: 'Ready for your reading?',
    ctaText: 'Choose your topic, phrase your question and pick a spread in the tool. The three-card spread is free.',
    ctaButton: 'Start a reading',
  },
  page: {
    cards: '{count} cards',
    diagramTitle: 'The layout',
    diagramNote: 'The numbers show the order in which the cards are laid out and read.',
    positionsTitle: 'The positions and their meaning',
    positionsIntro: 'Each position asks its own question of the card placed there.',
    whenTitle: 'When to use this spread',
    notForTitle: 'When another spread fits better',
    questionsTitle: 'Questions that work well',
    exampleTitle: 'Example: how to read this spread',
    exampleIntro: 'An example without specific cards – it shows which question you can ask yourself at each position.',
    exampleQuestion: 'Example question',
    exampleNote: 'Read each card on its own first, then together: which cards repeat a theme, which contradict each other? Note down what strikes you.',
    accessTitle: 'Free or premium?',
    start: 'Start this spread',
    startNote: 'The tool opens with this spread preselected.',
    otherTitle: 'More tarot spreads',
    allSpreads: 'All spreads',
    faqTitle: 'Frequently asked questions',
    ctaTitle: 'Ask the cards your question',
    ctaText: 'Choose your topic, phrase your question – the spread is already preselected.',
  },
  access: {
    free: 'Free',
    premium: 'Premium',
    subscription: 'Subscription only',
    freeText: 'This spread is free and available without signing up.',
    premiumText: 'This spread is part of premium: unlock it with a single reading or a subscription.',
    subscriptionText: 'This spread is available exclusively to subscribers.',
    prices: 'See prices',
  },
  spreads: {
    basic: {
      title: 'Three-card spread: past, present, future',
      metaTitle: 'Three-Card Tarot Spread Explained | 4mytarot',
      metaDescription:
        'The three-card tarot spread: past, present and future. Meaning of each position, fitting questions and a worked example – read it for free.',
      bestFor: 'Quick overview, first readings, clear questions',
      purpose:
        'The three-card spread is the classic place to start. Three cards trace the arc of your topic: what brought you here, where you stand now and where the energy is moving. It is quick to lay out, easy to read and still surprisingly insightful.',
      whenToUse: [
        'You are new to tarot or short on time.',
        'You have a clear, manageable question.',
        'You want to see how a topic has developed.',
        'You are looking for a prompt for the day or the week.',
      ],
      notFor:
        'If the question is about a relationship between two people, the Love Cross shows both sides. For tangled situations with many influences, the Celtic Cross offers more perspectives.',
      questions: [
        'What helps me deal more calmly with the current situation at work?',
        'What should I pay attention to this week?',
        'How has my friendship with … developed?',
        'What do I need right now to find clarity again?',
      ],
      example: {
        question: 'How can I deal with my wish for a career change?',
        steps: [
          'Which experiences, expectations or decisions gave rise to the wish for change?',
          'How does your situation feel today – what gives you strength, what drains you?',
          'Which direction are things heading if you carry on as before – and do you like that direction?',
        ],
      },
    },
    loveCross: {
      title: 'Love Cross: the tarot spread for relationships',
      metaTitle: 'Love Cross Tarot Spread for Relationships | 4mytarot',
      metaDescription:
        'The Love Cross tarot spread: 5 cards for relationship questions – you, the other person, connection, challenge, outcome. Positions, questions, example.',
      bestFor: 'Relationships, dating, your bond with someone',
      purpose:
        'The Love Cross focuses on the connection between two people. It shows your side, the other person’s energy, what connects you, what stands between you and where the relationship can develop. It works for partnerships as well as for getting to know someone, a friendship or a family relationship.',
      whenToUse: [
        'You want to understand a partnership or a new acquaintance better.',
        'You are stuck in a recurring conflict.',
        'You wonder what holds a connection together – and what strains it.',
        'You want to reflect on your own role in a relationship.',
      ],
      notFor:
        'For questions that only concern you (such as self-love or career decisions), the three-card spread or the Decision Mirror fit better. The Love Cross does not read minds: the other person’s position shows an energy, not certainty about their feelings.',
      questions: [
        'What does our relationship need right now to grow closer again?',
        'How can I better understand my connection with the person I have met?',
        'What stands between my sister and me – and what still connects us?',
        'What role do I play in our recurring arguments?',
      ],
      example: {
        question: 'What does our relationship need for us to feel close again?',
        steps: [
          'Where do you stand in the relationship right now – what do you feel, what do you wish for?',
          'What energy does the other person bring? Read the card as an invitation to see their side, not as a verdict.',
          'What holds you together: shared values, memories, habits?',
          'What needs to be overcome – and which part of it lies with you?',
          'Where can the connection develop if you work with what the other cards show?',
        ],
      },
    },
    celticCross: {
      title: 'Celtic Cross with 5 cards: compact and deep',
      metaTitle: 'Celtic Cross (5 Cards) Tarot Spread | 4mytarot',
      metaDescription:
        'The five-card Celtic Cross: situation, obstacle, foundation, recent past and potential. Meaning of each position, fitting questions and an example.',
      bestFor: 'Complex situations, causes and obstacles',
      purpose:
        'The five-card Celtic Cross is the compact version of the best-known tarot spread. At the centre lies your situation, crossed by the obstacle. Around it, the foundation, the recent past and the potential show what the situation rests on, what has been at work lately and which possibility it holds.',
      whenToUse: [
        'A situation feels stuck and you want to understand why.',
        'You want to see causes and background, not just a direction.',
        'You have a complex question but not the time for ten cards.',
        'You want to know what is holding you back most right now.',
      ],
      notFor:
        'For a quick daily prompt the three-card spread is easier. If you also want to include your environment, your attitude and your hopes and fears, choose the ten-card Celtic Cross.',
      questions: [
        'Why am I not making progress with my project right now?',
        'What lies behind the restlessness I have been feeling lately?',
        'What is blocking cooperation in my team?',
        'What potential lies in my current phase of life?',
      ],
      example: {
        question: 'Why am I not moving forward with the project close to my heart?',
        steps: [
          'How would you describe your situation in one sentence – and what does the card add?',
          'What stands in the way? Notice whether the obstacle lies outside or within you.',
          'What does the project rest on: motivation, skills, old beliefs?',
          'What has had an influence recently and may still be echoing?',
          'Which possibility does the situation hold if you tackle the obstacle consciously?',
        ],
      },
    },
    celticCross10: {
      title: 'Celtic Cross with 10 cards: the classic spread',
      metaTitle: 'Celtic Cross Tarot Spread (10 Cards) | 4mytarot',
      metaDescription:
        'The classic ten-card Celtic Cross: every position from situation to outcome explained, with fitting questions and a worked example of how to read it.',
      bestFor: 'Big life themes, in-depth exploration',
      purpose:
        'The classic Celtic Cross is the best-known and most detailed tarot spread. The first six cards form the cross: your situation, the obstacle, the foundation, the recent past, the potential and the near future. The four cards of the “staff” beside it show your attitude, your environment, your hopes and fears and the possible outcome.',
      whenToUse: [
        'You are at a turning point in love, work or life planning.',
        'You want to look at a topic from every side – inner and outer.',
        'You have the time and calm for a detailed reading.',
        'You want to understand how your expectations colour a situation.',
      ],
      notFor:
        'For simple yes-or-no questions or a short prompt, ten cards are too many – use the three-card spread instead. If you are weighing up two options, the Decision Mirror is more focused.',
      questions: [
        'What helps me find my way after the break-up?',
        'How can I deal with the upheaval in my life right now?',
        'What does an in-depth look at my working life show me?',
        'Which hopes and fears shape my wish for a fresh start?',
      ],
      example: {
        question: 'How do I find my place after moving to a new city?',
        steps: [
          'How do you experience your situation right now – what is new, what do you miss?',
          'What stands in your way: circumstances, habits, expectations?',
          'Which experiences and values carry you, even when everything is new?',
          'What has occupied you in recent weeks and still echoes?',
          'Which possibility lies in this new beginning?',
          'What shows up next – which small step is within reach?',
          'How do you honestly feel about the change yourself?',
          'Which people and influences around you play a part?',
          'What do you hope for – and what do you fear? The two are often close together.',
          'Where can the path lead if you act on what the other cards suggest?',
        ],
      },
    },
    decisionMirror: {
      title: 'Decision Mirror: tarot for important decisions',
      metaTitle: 'Decision Mirror: Tarot Spread for Decisions | 4mytarot',
      metaDescription:
        'The Decision Mirror: 3 cards for important decisions – opportunity, risk and the inner core. No yes-or-no answer, but new perspectives.',
      bestFor: 'Important decisions, weighing up, your real motives',
      purpose:
        'The Decision Mirror does not give you a yes-or-no answer. It sorts your thoughts: the first card shows what speaks for a step, the second what might hold you back and the third the real theme behind your decision – what it is really about for you.',
      whenToUse: [
        'You face an important decision and keep going round in circles.',
        'You want to weigh opportunities and risks consciously.',
        'You sense a deeper need behind the decision.',
        'You want to prepare a decision, not hand it over.',
      ],
      notFor:
        'For relationship questions with two sides, the Love Cross fits better. The Decision Mirror does not replace professional advice – for legal, health or financial decisions, please consult a qualified expert.',
      questions: [
        'What speaks for moving to a new city – and what keeps me here?',
        'What really matters to me when I think about further training?',
        'Should I have that conversation – which opportunities and risks do I see?',
        'What lies behind my hesitation to decide?',
      ],
      example: {
        question: 'Should I accept the team lead role I have been offered?',
        steps: [
          'What speaks for this step? Which sides of you could come into their own?',
          'What might hold you back – outside circumstances or inner doubts?',
          'What is it really about for you: recognition, security, freedom to shape things, belonging?',
        ],
      },
    },
  },
}

const es: ToolSpreadsCopy = {
  navSpreads: 'Tiradas de tarot',
  hub: {
    metaTitle: 'Tiradas de tarot explicadas: 5 tiradas | 4mytarot',
    metaDescription:
      'Tiradas de tarot comparadas: tirada de 3 cartas, Cruz del Amor, Cruz Celta de 5 y 10 cartas y Espejo de Decisiones, con posiciones, preguntas y ejemplos.',
    title: 'Tiradas de tarot',
    intro:
      'Cada tirada da a tus cartas un lugar fijo con su propio significado. Aquí encontrarás todas las tiradas de nuestra herramienta de tarot y la tirada de Año Nuevo comparadas: con sus posiciones, preguntas adecuadas y un ejemplo de cómo leerlas.',
    compareTitle: 'Todas las tiradas comparadas',
    compareIntro: 'Número de cartas, para qué sirve cada tirada y si es gratuita o forma parte de premium.',
    colSpread: 'Tirada',
    colCards: 'Cartas',
    colBestFor: 'Ideal para',
    colAccess: 'Acceso',
    details: 'Saber más',
    howTitle: 'Cómo funciona una tirada de tarot',
    howParagraphs: [
      'Una tirada es una disposición fija de cartas. Cada posición le hace una pregunta a la carta que cae en ella, como «¿Qué se interpone en el camino?» o «¿Qué une a las dos personas?». Así, las cartas sueltas se convierten en una conversación sobre tu tema.',
      'Cuantas más cartas tiene una tirada, más perspectivas abre, y más tiempo necesitas para leerla. Para una pregunta clara y sencilla suelen bastar tres cartas; las situaciones complejas se benefician de una imagen más amplia.',
      'Las cartas no predicen lo que va a pasar. Son un espejo: dirigen tu mirada hacia aspectos que quizá has pasado por alto y te ayudan a encontrar tu propia respuesta.',
    ],
    chooseTitle: '¿Qué tirada encaja con tu pregunta?',
    choose: [
      { situation: 'Quieres una visión rápida o es la primera vez que echas las cartas.', spread: 'basic' },
      { situation: 'Se trata de una relación, una cita o tu vínculo con alguien.', spread: 'loveCross' },
      { situation: 'Una situación está enredada y quieres entender sus causas y obstáculos.', spread: 'celticCross' },
      { situation: 'Quieres explorar a fondo un gran tema de tu vida desde todos los ángulos.', spread: 'celticCross10' },
      { situation: 'Tienes que tomar una decisión y quieres ordenar oportunidades, riesgos y tu verdadero motivo.', spread: 'decisionMirror' },
      { situation: 'Cambia el año y quieres mirar los doce meses que vienen, con una carta para cada uno.', spread: 'newYear' },
    ],
    faqTitle: 'Preguntas frecuentes sobre las tiradas',
    faq: [
      {
        question: '¿Cuál es la mejor tirada de tarot para principiantes?',
        answer: 'La tirada de 3 cartas. Es clara, rápida de echar y aun así muestra una evolución: pasado, presente y futuro. En nuestra web es gratuita.',
      },
      {
        question: '¿Cuántas cartas debería tener una tirada?',
        answer:
          'Las que necesite tu pregunta. Tres cartas bastan para una pregunta clara. Cinco cartas muestran relaciones o trasfondos, y diez cartas son adecuadas para temas grandes y con muchas capas.',
      },
      {
        question: '¿Puedo hacer la misma pregunta varias veces?',
        answer:
          'Puedes, pero rara vez ayuda. Mejor tómate tu tiempo con la primera tirada y anota lo que te llame la atención. Si tu situación ha cambiado, entonces sí tiene sentido una nueva tirada.',
      },
      {
        question: '¿Qué diferencia hay entre la Cruz Celta de 5 y la de 10 cartas?',
        answer:
          'La versión de cinco cartas se centra en la cruz: situación, obstáculo, base, pasado reciente y potencial. La tirada clásica de diez cartas añade el «báculo», con la próxima evolución, tu actitud, tu entorno, esperanzas y miedos y el posible resultado.',
      },
      {
        question: '¿Las cartas predicen mi futuro?',
        answer:
          'No. Entendemos el tarot como una herramienta de autorreflexión. Posiciones como «futuro» o «resultado» describen una dirección posible si todo sigue igual; lo que hagas con ello lo decides tú.',
      },
    ],
    ctaTitle: '¿Te animas a hacer tu tirada?',
    ctaText: 'Elige tu tema, formula tu pregunta y escoge una tirada en la herramienta. La tirada de 3 cartas es gratuita.',
    ctaButton: 'Empezar la tirada',
  },
  page: {
    cards: '{count} cartas',
    diagramTitle: 'La disposición',
    diagramNote: 'Los números indican el orden en que se colocan y se leen las cartas.',
    positionsTitle: 'Las posiciones y su significado',
    positionsIntro: 'Cada posición le hace su propia pregunta a la carta que cae en ella.',
    whenTitle: 'Cuándo usar esta tirada',
    notForTitle: 'Cuándo encaja mejor otra tirada',
    questionsTitle: 'Preguntas que funcionan bien',
    exampleTitle: 'Ejemplo: cómo leer esta tirada',
    exampleIntro: 'Un ejemplo sin cartas concretas: muestra qué pregunta puedes hacerte en cada posición.',
    exampleQuestion: 'Pregunta de ejemplo',
    exampleNote: 'Lee primero cada carta por separado y después en conjunto: ¿qué cartas repiten un tema y cuáles se contradicen? Anota lo que te conmueva.',
    accessTitle: '¿Gratis o premium?',
    start: 'Empezar esta tirada',
    startNote: 'La herramienta se abre con esta tirada ya seleccionada.',
    otherTitle: 'Más tiradas de tarot',
    allSpreads: 'Todas las tiradas',
    faqTitle: 'Preguntas frecuentes',
    ctaTitle: 'Haz tu pregunta a las cartas',
    ctaText: 'Elige tu tema y formula tu pregunta: la tirada ya está seleccionada.',
  },
  access: {
    free: 'Gratis',
    premium: 'Premium',
    subscription: 'Solo con suscripción',
    freeText: 'Esta tirada es gratuita y está disponible sin registrarte.',
    premiumText: 'Esta tirada forma parte de premium: la desbloqueas con una lectura individual o con la suscripción.',
    subscriptionText: 'Esta tirada está disponible en exclusiva para suscriptores.',
    prices: 'Ver precios',
  },
  spreads: {
    basic: {
      title: 'Tirada de 3 cartas: pasado, presente y futuro',
      metaTitle: 'Tirada de 3 cartas: tarot explicado | 4mytarot',
      metaDescription:
        'La tirada de tarot de 3 cartas: pasado, presente y futuro. Significado de cada posición, preguntas adecuadas y un ejemplo. Échala gratis.',
      bestFor: 'Visión rápida, primeras tiradas, preguntas claras',
      purpose:
        'La tirada de 3 cartas es el punto de partida clásico. Tres cartas dibujan el arco de tu tema: lo que te ha traído hasta aquí, dónde estás ahora y hacia dónde se mueve la energía. Se echa en un momento, se lee con facilidad y, aun así, revela mucho más de lo que parece.',
      whenToUse: [
        'Te inicias en el tarot o tienes poco tiempo.',
        'Tienes una pregunta clara y acotada.',
        'Quieres ver cómo ha evolucionado un tema.',
        'Buscas una orientación para el día o la semana.',
      ],
      notFor:
        'Si la pregunta trata de una relación entre dos personas, la Cruz del Amor muestra ambos lados. Para situaciones enredadas con muchas influencias, la Cruz Celta ofrece más perspectivas.',
      questions: [
        '¿Qué me ayuda a llevar con más calma la situación actual en el trabajo?',
        '¿A qué puedo prestar atención esta semana?',
        '¿Cómo ha evolucionado mi amistad con…?',
        '¿Qué necesito ahora para volver a ver las cosas con claridad?',
      ],
      example: {
        question: '¿Cómo puedo gestionar mi deseo de un cambio profesional?',
        steps: [
          '¿Qué experiencias, expectativas o decisiones hicieron nacer el deseo de cambio?',
          '¿Cómo vives tu situación hoy? ¿Qué te da fuerza y qué te desgasta?',
          '¿Hacia dónde apunta todo si sigues como hasta ahora? ¿Te gusta esa dirección?',
        ],
      },
    },
    loveCross: {
      title: 'Cruz del Amor: la tirada de tarot para relaciones',
      metaTitle: 'Cruz del Amor: tirada de tarot para el amor | 4mytarot',
      metaDescription:
        'La Cruz del Amor, 5 cartas para preguntas de pareja: tú, la otra persona, el vínculo, el desafío y el desenlace. Posiciones, preguntas y un ejemplo.',
      bestFor: 'Relaciones, citas, tu vínculo con alguien',
      purpose:
        'La Cruz del Amor pone el foco en el vínculo entre dos personas. Muestra tu lado, la energía de la otra persona, lo que une a ambas, lo que se interpone entre ellas y hacia dónde puede evolucionar la relación. Sirve tanto para la pareja como para un nuevo conocido, una amistad o una relación familiar.',
      whenToUse: [
        'Quieres entender mejor tu relación de pareja o a alguien que acabas de conocer.',
        'Hay un conflicto entre los dos que se repite una y otra vez.',
        'Te preguntas qué sostiene un vínculo y qué lo desgasta.',
        'Quieres reflexionar sobre tu propio papel en una relación.',
      ],
      notFor:
        'Para preguntas que solo te conciernen a ti (como el amor propio o decisiones profesionales) encajan mejor la tirada de 3 cartas o el Espejo de Decisiones. La Cruz del Amor no lee mentes: la posición de la otra persona muestra una energía, no una certeza sobre sus sentimientos.',
      questions: [
        '¿Qué necesita ahora nuestra relación para volver a acercarnos?',
        '¿Cómo puedo entender mejor el vínculo con la persona que he conocido?',
        '¿Qué se interpone entre mi hermana y yo, y qué nos sigue uniendo?',
        '¿Qué papel juego yo en nuestras discusiones recurrentes?',
      ],
      example: {
        question: '¿Qué necesita nuestra relación para que volvamos a sentirnos cerca?',
        steps: [
          '¿Dónde estás tú ahora mismo en la relación? ¿Qué sientes y qué deseas?',
          '¿Qué energía aporta la otra persona? Lee la carta como una invitación a ponerte en su lugar, no como un veredicto.',
          '¿Qué sostiene la relación: valores compartidos, recuerdos, costumbres?',
          '¿Qué hay que superar y qué parte de ello depende de ti?',
          '¿Hacia dónde puede evolucionar el vínculo si se trabaja con lo que muestran las demás cartas?',
        ],
      },
    },
    celticCross: {
      title: 'Cruz Celta de 5 cartas: compacta y profunda',
      metaTitle: 'Cruz Celta (5 cartas): tirada explicada | 4mytarot',
      metaDescription:
        'La Cruz Celta de 5 cartas: situación, obstáculo, base, pasado reciente y potencial. Significado de cada posición, preguntas adecuadas y un ejemplo.',
      bestFor: 'Situaciones complejas, causas y obstáculos',
      purpose:
        'La Cruz Celta de cinco cartas es la versión compacta de la tirada de tarot más conocida. En el centro está tu situación, cruzada por el obstáculo. A su alrededor, la base, el pasado reciente y el potencial muestran en qué se apoya la situación, qué ha influido últimamente y qué posibilidad encierra.',
      whenToUse: [
        'Una situación parece estancada y quieres entender por qué.',
        'Quieres ver causas y trasfondo, no solo una dirección.',
        'Tienes una pregunta compleja, pero no el tiempo para diez cartas.',
        'Quieres saber qué es lo que más te frena ahora mismo.',
      ],
      notFor:
        'Para una orientación rápida en el día a día, la tirada de 3 cartas es más sencilla. Si también quieres incluir tu entorno, tu actitud y tus esperanzas y miedos, elige la Cruz Celta de 10 cartas.',
      questions: [
        '¿Por qué no avanzo ahora mismo con mi proyecto?',
        '¿Qué hay detrás de la inquietud que siento últimamente?',
        '¿Qué está bloqueando la colaboración en mi equipo?',
        '¿Qué potencial hay en la etapa de vida en la que me encuentro?',
      ],
      example: {
        question: '¿Por qué no avanzo con el proyecto que más me importa?',
        steps: [
          '¿Cómo describirías tu situación en una frase? ¿Y qué añade la carta?',
          '¿Qué se interpone? Fíjate en si el obstáculo está fuera o dentro de ti.',
          '¿En qué se apoya el proyecto: motivación, capacidades, viejas creencias?',
          '¿Qué ha influido recientemente y quizá todavía resuena?',
          '¿Qué posibilidad encierra la situación si afrontas el obstáculo de forma consciente?',
        ],
      },
    },
    celticCross10: {
      title: 'Cruz Celta de 10 cartas: la tirada clásica',
      metaTitle: 'Cruz Celta (10 cartas): significado | 4mytarot',
      metaDescription:
        'La Cruz Celta clásica de 10 cartas: todas las posiciones, de la situación al resultado, con preguntas adecuadas y un ejemplo de cómo leerla.',
      bestFor: 'Grandes temas vitales, análisis en profundidad',
      purpose:
        'La Cruz Celta clásica es la tirada de tarot más conocida y detallada. Las seis primeras cartas forman la cruz: tu situación, el obstáculo, la base, el pasado reciente, el potencial y el futuro cercano. Las cuatro cartas del «báculo», a su lado, muestran tu actitud, tu entorno, tus esperanzas y miedos y el posible resultado.',
      whenToUse: [
        'Estás en un punto de inflexión en el amor, el trabajo o tus planes de vida.',
        'Quieres mirar un tema desde todos los lados, por dentro y por fuera.',
        'Tienes tiempo y calma para una tirada detallada.',
        'Quieres entender cómo tus expectativas tiñen una situación.',
      ],
      notFor:
        'Para preguntas sencillas de sí o no o una orientación breve, diez cartas son demasiadas: usa la tirada de 3 cartas. Si estás sopesando dos opciones, el Espejo de Decisiones es más directo.',
      questions: [
        '¿Qué me ayuda a encontrar mi camino después de la ruptura?',
        '¿Cómo puedo llevar el cambio profundo que estoy viviendo?',
        '¿Qué descubro si miro a fondo mi vida laboral?',
        '¿Qué esperanzas y miedos marcan mi deseo de empezar de nuevo?',
      ],
      example: {
        question: '¿Cómo encuentro mi lugar después de mudarme a una nueva ciudad?',
        steps: [
          '¿Cómo vives tu situación ahora mismo? ¿Qué es nuevo y qué echas de menos?',
          '¿Qué se interpone en tu camino: circunstancias, hábitos, expectativas?',
          '¿Qué experiencias y valores te sostienen, aunque todo sea nuevo?',
          '¿Qué te ha ocupado en las últimas semanas y todavía resuena?',
          '¿Qué posibilidad hay en este nuevo comienzo?',
          '¿Qué viene a continuación? ¿Qué pequeño paso tienes a mano?',
          '¿Cómo te sientes tú, con sinceridad, ante el cambio?',
          '¿Qué personas e influencias de tu entorno juegan un papel?',
          '¿Qué esperas y qué temes? A menudo ambas cosas están muy cerca.',
          '¿Hacia dónde puede llevarte el camino si tienes en cuenta lo que sugieren las demás cartas?',
        ],
      },
    },
    decisionMirror: {
      title: 'Espejo de Decisiones: tarot para decisiones importantes',
      metaTitle: 'Espejo de Decisiones: tarot para decidir | 4mytarot',
      metaDescription:
        'El Espejo de Decisiones, 3 cartas para decisiones importantes: oportunidad, riesgo y núcleo interior. Sin respuestas de sí o no, con nuevas perspectivas.',
      bestFor: 'Decisiones importantes, sopesar, tus verdaderos motivos',
      purpose:
        'El Espejo de Decisiones no te da una respuesta de sí o no. Ordena tus pensamientos: la primera carta muestra lo que juega a favor de dar el paso, la segunda lo que podría frenarte y la tercera el verdadero tema detrás de tu decisión, aquello que de verdad te importa.',
      whenToUse: [
        'Tienes una decisión importante por delante y das vueltas sin parar.',
        'Quieres sopesar oportunidades y riesgos de forma consciente.',
        'Intuyes que detrás de la decisión hay una necesidad más profunda.',
        'Quieres preparar una decisión, no delegarla.',
      ],
      notFor:
        'Para preguntas de pareja con dos lados encaja mejor la Cruz del Amor. El Espejo de Decisiones no sustituye el asesoramiento profesional: para decisiones legales, de salud o económicas, consulta a una persona experta.',
      questions: [
        '¿Qué juega a favor de mudarme a otra ciudad y qué me retiene?',
        '¿Qué es lo que de verdad me importa al pensar en formarme más?',
        '¿Debería buscar esa conversación? ¿Qué oportunidades y riesgos veo?',
        '¿Qué hay detrás de mis dudas a la hora de decidir?',
      ],
      example: {
        question: '¿Debería aceptar el puesto de jefa o jefe de equipo que me han ofrecido?',
        steps: [
          '¿Qué juega a favor de este paso? ¿Qué facetas tuyas podrían desplegarse?',
          '¿Qué podría frenarte: circunstancias externas o dudas internas?',
          '¿Qué está en juego para ti en el fondo: reconocimiento, seguridad, libertad para crear, pertenencia?',
        ],
      },
    },
  },
}

const it: ToolSpreadsCopy = {
  navSpreads: 'Stese dei tarocchi',
  hub: {
    metaTitle: 'Stese dei tarocchi: le 5 stese spiegate | 4mytarot',
    metaDescription:
      'Stese dei tarocchi a confronto: stesa a 3 carte, Croce dell’Amore, Croce Celtica a 5 e 10 carte e Specchio delle Decisioni, con posizioni ed esempi.',
    title: 'Stese dei tarocchi',
    intro:
      'Ogni stesa dà alle tue carte un posto preciso con un significato proprio. Qui trovi tutte le stese del nostro strumento dei tarocchi e la stesa di Capodanno a confronto: con le posizioni, le domande adatte e un esempio di come leggerle.',
    compareTitle: 'Tutte le stese a confronto',
    compareIntro: 'Numero di carte, a cosa serve ogni stesa e se è gratuita o fa parte dell’offerta Premium.',
    colSpread: 'Stesa',
    colCards: 'Carte',
    colBestFor: 'Ideale per',
    colAccess: 'Accesso',
    details: 'Scopri di più',
    howTitle: 'Come funziona una stesa dei tarocchi',
    howParagraphs: [
      'Una stesa è una disposizione fissa di carte. Ogni posizione pone una domanda alla carta che vi cade, ad esempio «Che cosa mi ostacola?» o «Che cosa vi unisce?». Così le singole carte diventano un dialogo sul tuo tema.',
      'Più carte ha una stesa, più prospettive apre, e più tempo richiede la lettura. Per una domanda chiara e semplice spesso bastano tre carte; le situazioni complesse traggono beneficio da un quadro più ampio.',
      'Le carte non prevedono ciò che accadrà. Sono uno specchio: portano la tua attenzione su aspetti che forse hai trascurato e ti aiutano a trovare la tua risposta.',
    ],
    chooseTitle: 'Quale stesa è adatta alla tua domanda?',
    choose: [
      { situation: 'Vuoi una panoramica veloce oppure è la prima volta che leggi i tarocchi.', spread: 'basic' },
      { situation: 'Si tratta di una relazione, di un appuntamento o del tuo legame con qualcuno.', spread: 'loveCross' },
      { situation: 'Una situazione è ingarbugliata e vuoi capirne cause e ostacoli.', spread: 'celticCross' },
      { situation: 'Vuoi esplorare a fondo un grande tema della tua vita, da ogni lato.', spread: 'celticCross10' },
      { situation: 'Devi prendere una decisione e vuoi mettere in ordine opportunità, rischi e il tuo vero motivo.', spread: 'decisionMirror' },
      { situation: 'Cambia l’anno e vuoi uno sguardo su tutti i dodici mesi, con una carta per ciascuno.', spread: 'newYear' },
    ],
    faqTitle: 'Domande frequenti sulle stese',
    faq: [
      {
        question: 'Qual è la stesa dei tarocchi migliore per chi inizia?',
        answer: 'La stesa a 3 carte. È chiara, si dispone in un attimo e mostra comunque un’evoluzione: passato, presente e futuro. Da noi è gratuita.',
      },
      {
        question: 'Quante carte dovrebbe avere una stesa?',
        answer:
          'Tante quante ne servono alla tua domanda. Tre carte bastano per una domanda chiara. Cinque carte mostrano relazioni o retroscena, dieci carte sono adatte a temi grandi e stratificati.',
      },
      {
        question: 'Posso fare la stessa domanda più volte?',
        answer:
          'Puoi, ma raramente aiuta. Meglio dedicare tempo alla prima stesa e annotare ciò che ti colpisce. Se la tua situazione è cambiata, allora una nuova stesa ha senso.',
      },
      {
        question: 'Che differenza c’è tra la Croce Celtica a 5 e quella a 10 carte?',
        answer:
          'La versione a cinque carte si concentra sulla croce: situazione, ostacolo, fondamento, passato recente e potenziale. La classica stesa a dieci carte aggiunge il «bastone», con il prossimo sviluppo, il tuo atteggiamento, il tuo ambiente, speranze e paure e il possibile esito.',
      },
      {
        question: 'Le carte prevedono il mio futuro?',
        answer:
          'No. Consideriamo i tarocchi uno strumento di riflessione personale. Posizioni come «futuro» o «esito» descrivono una direzione possibile se le cose continuano così: che cosa farne lo decidi tu.',
      },
    ],
    ctaTitle: 'Vuoi iniziare la tua stesa?',
    ctaText: 'Scegli il tuo tema, formula la tua domanda e seleziona una stesa nello strumento. La stesa a 3 carte è gratuita.',
    ctaButton: 'Inizia la stesa',
  },
  page: {
    cards: '{count} carte',
    diagramTitle: 'La disposizione',
    diagramNote: 'I numeri indicano l’ordine in cui le carte vengono disposte e lette.',
    positionsTitle: 'Le posizioni e il loro significato',
    positionsIntro: 'Ogni posizione pone una domanda propria alla carta che vi cade.',
    whenTitle: 'Quando usare questa stesa',
    notForTitle: 'Quando è meglio un’altra stesa',
    questionsTitle: 'Domande adatte',
    exampleTitle: 'Esempio: come leggere questa stesa',
    exampleIntro: 'Un esempio senza carte specifiche: mostra quale domanda puoi porti in ogni posizione.',
    exampleQuestion: 'Domanda di esempio',
    exampleNote: 'Leggi prima ogni carta da sola, poi insieme: quali carte ripetono un tema, quali si contraddicono? Annota ciò che ti tocca.',
    accessTitle: 'Gratis o premium?',
    start: 'Inizia questa stesa',
    startNote: 'Lo strumento si apre con questa stesa già selezionata.',
    otherTitle: 'Altre stese dei tarocchi',
    allSpreads: 'Tutte le stese',
    faqTitle: 'Domande frequenti',
    ctaTitle: 'Fai la tua domanda alle carte',
    ctaText: 'Scegli il tuo tema e formula la tua domanda: la stesa è già selezionata.',
  },
  access: {
    free: 'Gratis',
    premium: 'Premium',
    subscription: 'Solo in abbonamento',
    freeText: 'Questa stesa è gratuita e disponibile senza registrazione.',
    premiumText: 'Questa stesa fa parte dell’offerta Premium: la sblocchi con una lettura singola o con l’abbonamento.',
    subscriptionText: 'Questa stesa è disponibile in esclusiva per gli abbonati.',
    prices: 'Vedi i prezzi',
  },
  spreads: {
    basic: {
      title: 'Stesa a 3 carte: passato, presente, futuro',
      metaTitle: 'Stesa a 3 carte: i tarocchi spiegati | 4mytarot',
      metaDescription:
        'La stesa dei tarocchi a 3 carte: passato, presente e futuro. Significato di ogni posizione, domande adatte e un esempio. Provala gratis.',
      bestFor: 'Panoramica veloce, prime letture, domande chiare',
      purpose:
        'La stesa a 3 carte è il classico punto di partenza. Tre carte tracciano l’arco del tuo tema: ciò che ti ha portato fin qui, dove ti trovi ora e verso dove si muove l’energia. Si dispone in un attimo, si legge facilmente e rivela comunque più di quanto ci si aspetti.',
      whenToUse: [
        'Ti avvicini ai tarocchi per la prima volta o hai poco tempo.',
        'Hai una domanda chiara e circoscritta.',
        'Vuoi vedere come si è evoluto un tema.',
        'Cerchi uno spunto per la giornata o la settimana.',
      ],
      notFor:
        'Se la domanda riguarda una relazione tra due persone, la Croce dell’Amore mostra entrambi i lati. Per situazioni ingarbugliate con molte influenze, la Croce Celtica offre più prospettive.',
      questions: [
        'Che cosa mi aiuta ad affrontare con più calma la situazione attuale al lavoro?',
        'A che cosa posso fare attenzione questa settimana?',
        'Come si è evoluta la mia amicizia con…?',
        'Di che cosa ho bisogno adesso per ritrovare chiarezza?',
      ],
      example: {
        question: 'Come posso gestire il mio desiderio di un cambiamento professionale?',
        steps: [
          'Quali esperienze, aspettative o decisioni hanno fatto nascere il desiderio di cambiare?',
          'Come vivi la tua situazione oggi? Che cosa ti dà forza e che cosa ti logora?',
          'In quale direzione va tutto se continui come finora? E quella direzione ti piace?',
        ],
      },
    },
    loveCross: {
      title: 'Croce dell’Amore: la stesa dei tarocchi per le relazioni',
      metaTitle: 'Croce dell’Amore: stesa per l’amore | 4mytarot',
      metaDescription:
        'La Croce dell’Amore: 5 carte per le domande di coppia: tu, l’altra persona, legame, sfida ed esito. Posizioni, domande adatte e un esempio.',
      bestFor: 'Relazioni, appuntamenti, il tuo legame con qualcuno',
      purpose:
        'La Croce dell’Amore mette a fuoco il legame tra due persone. Mostra il tuo lato, l’energia dell’altra persona, ciò che vi unisce, ciò che si frappone tra voi e verso dove può evolvere la relazione. È adatta alla coppia come a una nuova conoscenza, a un’amicizia o a un rapporto familiare.',
      whenToUse: [
        'Vuoi capire meglio la tua relazione o una persona appena conosciuta.',
        'Siete bloccati in un conflitto che si ripete.',
        'Ti chiedi che cosa sostiene un legame e che cosa lo appesantisce.',
        'Vuoi riflettere sul tuo ruolo in una relazione.',
      ],
      notFor:
        'Per domande che riguardano solo te (come l’amore verso di te o le scelte professionali) sono più adatti la stesa a 3 carte o lo Specchio delle Decisioni. La Croce dell’Amore non legge nel pensiero: la posizione dell’altra persona mostra un’energia, non una certezza sui suoi sentimenti.',
      questions: [
        'Di che cosa ha bisogno ora la nostra relazione per ritrovare vicinanza?',
        'Come posso capire meglio il legame con la persona che ho conosciuto?',
        'Che cosa si frappone tra me e mia sorella, e che cosa ci unisce ancora?',
        'Che ruolo ho nelle nostre discussioni ricorrenti?',
      ],
      example: {
        question: 'Di che cosa ha bisogno la nostra relazione per farci sentire di nuovo vicini?',
        steps: [
          'Dove ti trovi tu ora nella relazione? Che cosa provi, che cosa desideri?',
          'Quale energia porta l’altra persona? Leggi la carta come un invito a cambiare prospettiva, non come un giudizio.',
          'Che cosa vi sostiene: valori comuni, ricordi, abitudini?',
          'Che cosa va superato, e quale parte dipende da te?',
          'Verso dove può evolvere il legame se lavorate con ciò che mostrano le altre carte?',
        ],
      },
    },
    celticCross: {
      title: 'Croce Celtica a 5 carte: compatta e profonda',
      metaTitle: 'Croce Celtica (5 carte): stesa spiegata | 4mytarot',
      metaDescription:
        'La Croce Celtica a 5 carte: situazione, ostacolo, fondamento, passato recente e potenziale. Significato delle posizioni, domande adatte e un esempio.',
      bestFor: 'Situazioni complesse, cause e ostacoli',
      purpose:
        'La Croce Celtica a cinque carte è la versione compatta della stesa dei tarocchi più famosa. Al centro c’è la tua situazione, incrociata dall’ostacolo. Intorno, il fondamento, il passato recente e il potenziale mostrano su che cosa poggia la situazione, che cosa ha agito di recente e quale possibilità racchiude.',
      whenToUse: [
        'Una situazione sembra bloccata e vuoi capire perché.',
        'Vuoi vedere cause e retroscena, non solo una direzione.',
        'Hai una domanda complessa ma non il tempo per dieci carte.',
        'Vuoi sapere che cosa ti frena di più in questo momento.',
      ],
      notFor:
        'Per spunti veloci della giornata la stesa a 3 carte è più semplice. Se vuoi includere anche il tuo ambiente, il tuo atteggiamento e le tue speranze e paure, scegli la Croce Celtica a 10 carte.',
      questions: [
        'Perché in questo momento non vado avanti con il mio progetto?',
        'Che cosa c’è dietro l’inquietudine che sento ultimamente?',
        'Che cosa blocca la collaborazione nel mio team?',
        'Quale potenziale c’è nella fase di vita che sto attraversando?',
      ],
      example: {
        question: 'Perché non riesco ad andare avanti con il progetto che mi sta a cuore?',
        steps: [
          'Come descriveresti la tua situazione in una frase? E che cosa aggiunge la carta?',
          'Che cosa ti ostacola? Osserva se l’ostacolo è fuori o dentro di te.',
          'Su che cosa poggia il progetto: motivazione, capacità, vecchie convinzioni?',
          'Che cosa ha influito di recente e forse risuona ancora?',
          'Quale possibilità racchiude la situazione se affronti l’ostacolo in modo consapevole?',
        ],
      },
    },
    celticCross10: {
      title: 'Croce Celtica a 10 carte: la stesa classica',
      metaTitle: 'Croce Celtica (10 carte): significato | 4mytarot',
      metaDescription:
        'La classica Croce Celtica a 10 carte: tutte le posizioni, dalla situazione all’esito, con domande adatte e un esempio di come leggerla.',
      bestFor: 'Grandi temi di vita, analisi approfondita',
      purpose:
        'La Croce Celtica classica è la stesa dei tarocchi più conosciuta e dettagliata. Le prime sei carte formano la croce: la tua situazione, l’ostacolo, il fondamento, il passato recente, il potenziale e il futuro prossimo. Le quattro carte del «bastone» accanto mostrano il tuo atteggiamento, il tuo ambiente, le tue speranze e paure e il possibile esito.',
      whenToUse: [
        'Sei a un punto di svolta in amore, nel lavoro o nei progetti di vita.',
        'Vuoi guardare un tema da ogni lato, dentro e fuori.',
        'Hai tempo e tranquillità per una stesa approfondita.',
        'Vuoi capire come le tue aspettative colorano una situazione.',
      ],
      notFor:
        'Per semplici domande sì o no o per brevi spunti dieci carte sono troppe: usa la stesa a 3 carte. Se stai valutando due opzioni, lo Specchio delle Decisioni è più mirato.',
      questions: [
        'Che cosa mi aiuta a ritrovare la mia strada dopo la separazione?',
        'Come posso affrontare il grande cambiamento che sto vivendo?',
        'Che cosa mi mostra uno sguardo approfondito alla mia vita lavorativa?',
        'Quali speranze e paure segnano il mio desiderio di ricominciare?',
      ],
      example: {
        question: 'Come trovo il mio posto dopo il trasferimento in una nuova città?',
        steps: [
          'Come vivi la tua situazione adesso? Che cosa è nuovo, che cosa ti manca?',
          'Che cosa ti ostacola: circostanze, abitudini, aspettative?',
          'Quali esperienze e valori ti sostengono, anche se tutto è nuovo?',
          'Che cosa ti ha occupato nelle ultime settimane e risuona ancora?',
          'Quale possibilità c’è in questo nuovo inizio?',
          'Che cosa si mostra subito dopo? Quale piccolo passo è a portata di mano?',
          'Come vivi tu, onestamente, questo cambiamento?',
          'Quali persone e influenze del tuo ambiente hanno un ruolo?',
          'Che cosa speri e che cosa temi? Spesso le due cose sono molto vicine.',
          'Dove può condurre il cammino se accogli gli spunti delle altre carte?',
        ],
      },
    },
    decisionMirror: {
      title: 'Specchio delle Decisioni: i tarocchi per le scelte importanti',
      metaTitle: 'Specchio delle Decisioni: stesa per scegliere | 4mytarot',
      metaDescription:
        'Lo Specchio delle Decisioni: 3 carte per le scelte importanti: opportunità, rischio e nucleo interiore. Nessun sì o no, ma nuove prospettive.',
      bestFor: 'Decisioni importanti, valutare, i tuoi veri motivi',
      purpose:
        'Lo Specchio delle Decisioni non ti dà una risposta sì o no. Mette ordine nei tuoi pensieri: la prima carta mostra che cosa parla a favore di un passo, la seconda che cosa potrebbe trattenerti e la terza il vero tema dietro la tua decisione, ciò che per te conta davvero.',
      whenToUse: [
        'Hai davanti una decisione importante e continui a girarci intorno.',
        'Vuoi valutare opportunità e rischi in modo consapevole.',
        'Intuisci che dietro la decisione c’è un bisogno più profondo.',
        'Vuoi preparare una decisione, non delegarla.',
      ],
      notFor:
        'Per domande di coppia con due lati è più adatta la Croce dell’Amore. Lo Specchio delle Decisioni non sostituisce una consulenza professionale: per decisioni legali, sanitarie o finanziarie rivolgiti a un esperto qualificato.',
      questions: [
        'Che cosa parla a favore del trasferimento in un’altra città, e che cosa mi trattiene?',
        'Che cosa conta davvero per me quando penso a una nuova formazione?',
        'Dovrei cercare quel confronto? Quali opportunità e rischi vedo?',
        'Che cosa c’è dietro la mia esitazione a decidere?',
      ],
      example: {
        question: 'Dovrei accettare il ruolo di responsabile del team che mi è stato offerto?',
        steps: [
          'Che cosa parla a favore di questo passo? Quali lati di te potrebbero esprimersi?',
          'Che cosa potrebbe trattenerti: circostanze esterne o dubbi interiori?',
          'Di che cosa si tratta davvero per te: riconoscimento, sicurezza, libertà di agire, appartenenza?',
        ],
      },
    },
  },
}

const fr: ToolSpreadsCopy = {
  navSpreads: 'Tirages de tarot',
  hub: {
    metaTitle: 'Tirages de tarot expliqués : 5 tirages | 4mytarot',
    metaDescription:
      'Les tirages de tarot comparés : tirage en 3 cartes, Croix de l’Amour, Croix Celtique en 5 et 10 cartes et Miroir de Décision, avec positions et exemples.',
    title: 'Tirages de tarot',
    intro:
      'Chaque tirage donne à tes cartes une place précise, avec sa propre signification. Retrouve ici, côte à côte, tous les tirages de notre outil de tarot et le tirage du Nouvel An : leurs positions, les questions qui s’y prêtent et un exemple de lecture.',
    compareTitle: 'Tous les tirages comparés',
    compareIntro: 'Nombre de cartes, usage idéal de chaque tirage et accès gratuit ou premium.',
    colSpread: 'Tirage',
    colCards: 'Cartes',
    colBestFor: 'Idéal pour',
    colAccess: 'Accès',
    details: 'En savoir plus',
    howTitle: 'Comment fonctionne un tirage de tarot',
    howParagraphs: [
      'Un tirage est une disposition fixe de cartes. Chaque position pose une question à la carte qui s’y trouve, par exemple « Qu’est-ce qui fait obstacle ? » ou « Qu’est-ce qui vous relie ? ». Les cartes isolées deviennent ainsi un dialogue autour de ton sujet.',
      'Plus un tirage compte de cartes, plus il ouvre de perspectives, et plus sa lecture demande de temps. Pour une question claire et simple, trois cartes suffisent souvent ; les situations complexes gagnent à être vues dans un cadre plus large.',
      'Les cartes ne prédisent pas ce qui va arriver. Elles sont un miroir : elles attirent ton attention sur des aspects que tu as peut-être négligés et t’aident à trouver ta propre réponse.',
    ],
    chooseTitle: 'Quel tirage pour ta question ?',
    choose: [
      { situation: 'Tu veux un aperçu rapide ou tu tires les cartes pour la première fois.', spread: 'basic' },
      { situation: 'Il s’agit d’une relation, d’un rendez-vous ou de ton lien avec quelqu’un.', spread: 'loveCross' },
      { situation: 'Une situation est embrouillée et tu veux en comprendre les causes et les obstacles.', spread: 'celticCross' },
      { situation: 'Tu souhaites explorer en profondeur un grand thème de ta vie, sous tous ses angles.', spread: 'celticCross10' },
      { situation: 'Tu dois prendre une décision et tu veux démêler opportunités, risques et motivation profonde.', spread: 'decisionMirror' },
      { situation: 'L’année change et tu veux un aperçu des douze mois à venir, avec une carte pour chacun.', spread: 'newYear' },
    ],
    faqTitle: 'Questions fréquentes sur les tirages',
    faq: [
      {
        question: 'Quel tirage de tarot choisir quand on débute ?',
        answer: 'Le tirage en 3 cartes. Il est clair, rapide à disposer et montre pourtant une évolution : passé, présent et futur. Chez nous, il est gratuit.',
      },
      {
        question: 'Combien de cartes un tirage doit-il compter ?',
        answer:
          'Autant que ta question l’exige. Trois cartes suffisent pour une question claire. Cinq cartes éclairent une relation ou un contexte, dix cartes conviennent aux grands thèmes aux multiples facettes.',
      },
      {
        question: 'Puis-je poser plusieurs fois la même question ?',
        answer:
          'Tu peux, mais cela aide rarement. Prends plutôt le temps de lire le premier tirage et note ce qui te parle. Si ta situation a évolué, un nouveau tirage prend tout son sens.',
      },
      {
        question: 'Quelle différence entre la Croix Celtique en 5 et en 10 cartes ?',
        answer:
          'La version en cinq cartes se concentre sur la croix : situation, obstacle, fondation, passé récent et potentiel. Le tirage classique en dix cartes ajoute le « bâton », avec la prochaine évolution, ton attitude, ton entourage, tes espoirs et tes craintes, et l’issue possible.',
      },
      {
        question: 'Les cartes prédisent-elles mon avenir ?',
        answer:
          'Non. Nous voyons le tarot comme un outil de réflexion personnelle. Des positions comme « futur » ou « issue » décrivent une direction possible si les choses continuent ainsi ; ce que tu en fais t’appartient.',
      },
    ],
    ctaTitle: 'Prêt pour ton tirage ?',
    ctaText: 'Choisis ton thème, formule ta question et sélectionne un tirage dans l’outil. Le tirage en 3 cartes est gratuit.',
    ctaButton: 'Commencer le tirage',
  },
  page: {
    cards: '{count} cartes',
    diagramTitle: 'La disposition',
    diagramNote: 'Les numéros indiquent l’ordre dans lequel les cartes sont posées et lues.',
    positionsTitle: 'Les positions et leur signification',
    positionsIntro: 'Chaque position pose sa propre question à la carte qui s’y trouve.',
    whenTitle: 'Quand utiliser ce tirage',
    notForTitle: 'Quand un autre tirage convient mieux',
    questionsTitle: 'Les questions qui s’y prêtent',
    exampleTitle: 'Exemple : comment lire ce tirage',
    exampleIntro: 'Un exemple sans cartes précises : il montre quelle question tu peux te poser à chaque position.',
    exampleQuestion: 'Question d’exemple',
    exampleNote:
      'Lis d’abord chaque carte séparément, puis l’ensemble : quelles cartes reprennent un même thème, lesquelles se contredisent ? Note ce qui te touche.',
    accessTitle: 'Gratuit ou premium ?',
    start: 'Commencer ce tirage',
    startNote: 'L’outil s’ouvre avec ce tirage déjà sélectionné.',
    otherTitle: 'Autres tirages de tarot',
    allSpreads: 'Tous les tirages',
    faqTitle: 'Questions fréquentes',
    ctaTitle: 'Pose ta question aux cartes',
    ctaText: 'Choisis ton thème, formule ta question : le tirage est déjà sélectionné.',
  },
  access: {
    free: 'Gratuit',
    premium: 'Premium',
    subscription: 'Abonnement uniquement',
    freeText: 'Ce tirage est gratuit et accessible sans inscription.',
    premiumText: 'Ce tirage fait partie de l’offre premium : débloque-le avec un tirage à l’unité ou avec l’abonnement.',
    subscriptionText: 'Ce tirage est réservé aux abonnés.',
    prices: 'Voir les tarifs',
  },
  spreads: {
    basic: {
      title: 'Tirage en 3 cartes : passé, présent, futur',
      metaTitle: 'Tirage en 3 cartes : le tarot expliqué | 4mytarot',
      metaDescription: 'Le tirage de tarot en 3 cartes : passé, présent et futur. Sens de chaque position, questions adaptées et exemple de lecture. Gratuit.',
      bestFor: 'Aperçu rapide, premiers tirages, questions claires',
      purpose:
        'Le tirage en 3 cartes est le grand classique pour commencer. Trois cartes dessinent l’arc de ton sujet : ce qui t’a mené ici, où tu en es aujourd’hui et dans quelle direction l’énergie évolue. Rapide à disposer, facile à lire, il se révèle pourtant étonnamment riche.',
      whenToUse: [
        'Tu découvres le tarot ou tu as peu de temps.',
        'Tu as une question claire et bien délimitée.',
        'Tu veux voir comment un sujet a évolué.',
        'Tu cherches une piste pour la journée ou la semaine.',
      ],
      notFor:
        'Si la question porte sur une relation entre deux personnes, la Croix de l’Amour montre les deux côtés. Pour les situations embrouillées aux influences multiples, la Croix Celtique offre davantage de perspectives.',
      questions: [
        'Qu’est-ce qui m’aide à vivre plus sereinement la situation actuelle au travail ?',
        'À quoi dois-je être attentif cette semaine ?',
        'Comment mon amitié avec… a-t-elle évolué ?',
        'De quoi ai-je besoin en ce moment pour retrouver de la clarté ?',
      ],
      example: {
        question: 'Comment accueillir mon envie de changer de voie professionnelle ?',
        steps: [
          'Quelles expériences, attentes ou décisions ont fait naître ce désir de changement ?',
          'Comment vis-tu ta situation aujourd’hui : qu’est-ce qui te donne de la force, qu’est-ce qui t’épuise ?',
          'Vers où les choses se dirigent-elles si tu continues comme avant, et cette direction te plaît-elle ?',
        ],
      },
    },
    loveCross: {
      title: 'Croix de l’Amour : le tirage de tarot des relations',
      metaTitle: 'Croix de l’Amour : tirage tarot amour | 4mytarot',
      metaDescription:
        'La Croix de l’Amour : 5 cartes pour les questions de couple – toi, l’autre, le lien, le défi, l’issue. Positions, questions adaptées et exemple de lecture.',
      bestFor: 'Relations, rencontres, ton lien avec quelqu’un',
      purpose:
        'La Croix de l’Amour se concentre sur le lien entre deux personnes. Elle montre ton côté, l’énergie de l’autre, ce qui vous unit, ce qui se dresse entre vous et la direction que peut prendre la relation. Elle convient au couple comme à une nouvelle rencontre, une amitié ou une relation familiale.',
      whenToUse: [
        'Tu veux mieux comprendre ton couple ou une nouvelle rencontre.',
        'Tu es pris dans un conflit qui se répète.',
        'Tu te demandes ce qui porte un lien et ce qui le fragilise.',
        'Tu souhaites réfléchir à ton propre rôle dans une relation.',
      ],
      notFor:
        'Pour les questions qui ne concernent que toi (l’amour de soi ou les choix professionnels, par exemple), le tirage en 3 cartes ou le Miroir de Décision conviennent mieux. La Croix de l’Amour ne lit pas dans les pensées : la position de l’autre montre une énergie, pas une certitude sur ses sentiments.',
      questions: [
        'De quoi notre relation a-t-elle besoin pour que nous nous rapprochions ?',
        'Comment mieux comprendre mon lien avec la personne que j’ai rencontrée ?',
        'Qu’est-ce qui se dresse entre ma sœur et moi, et qu’est-ce qui nous relie encore ?',
        'Quel rôle est-ce que je joue dans nos disputes à répétition ?',
      ],
      example: {
        question: 'De quoi notre relation a-t-elle besoin pour que nous nous sentions de nouveau proches ?',
        steps: [
          'Où en es-tu dans la relation en ce moment : que ressens-tu, que souhaites-tu ?',
          'Quelle énergie l’autre apporte-t-il ou elle ? Lis la carte comme une invitation à changer de regard, pas comme un verdict.',
          'Qu’est-ce qui vous porte : des valeurs communes, des souvenirs, des habitudes ?',
          'Qu’y a-t-il à surmonter, et quelle part t’en revient ?',
          'Vers où le lien peut-il évoluer si tu travailles avec ce que montrent les autres cartes ?',
        ],
      },
    },
    celticCross: {
      title: 'Croix Celtique en 5 cartes : compacte et profonde',
      metaTitle: 'Croix Celtique (5 cartes) : tirage expliqué | 4mytarot',
      metaDescription:
        'La Croix Celtique en 5 cartes : situation, obstacle, fondation, passé récent et potentiel. Sens de chaque position, questions adaptées et exemple.',
      bestFor: 'Situations complexes, causes et obstacles',
      purpose:
        'La Croix Celtique en cinq cartes est la version compacte du tirage de tarot le plus célèbre. Au centre se trouve ta situation, croisée par l’obstacle. Autour, la fondation, le passé récent et le potentiel montrent sur quoi repose la situation, ce qui a agi dernièrement et quelle possibilité elle recèle.',
      whenToUse: [
        'Une situation semble bloquée et tu veux comprendre pourquoi.',
        'Tu veux voir les causes et le contexte, pas seulement une direction.',
        'Ta question est complexe, mais tu n’as pas le temps pour dix cartes.',
        'Tu veux savoir ce qui te freine le plus en ce moment.',
      ],
      notFor:
        'Pour une piste rapide au quotidien, le tirage en 3 cartes est plus simple. Si tu souhaites aussi intégrer ton entourage, ton attitude, tes espoirs et tes craintes, choisis la Croix Celtique en 10 cartes.',
      questions: [
        'Pourquoi est-ce que je n’avance pas dans mon projet en ce moment ?',
        'Que cache l’agitation que je ressens ces derniers temps ?',
        'Qu’est-ce qui bloque la collaboration dans mon équipe ?',
        'Quel potentiel recèle la période de vie que je traverse ?',
      ],
      example: {
        question: 'Pourquoi est-ce que je n’avance pas dans le projet qui me tient à cœur ?',
        steps: [
          'Comment décrirais-tu ta situation en une phrase, et qu’ajoute la carte ?',
          'Qu’est-ce qui fait obstacle ? Observe si l’obstacle se situe à l’extérieur ou en toi.',
          'Sur quoi repose le projet : motivation, compétences, anciennes croyances ?',
          'Qu’est-ce qui a eu une influence récemment et résonne peut-être encore ?',
          'Quelle possibilité recèle la situation si tu abordes l’obstacle en conscience ?',
        ],
      },
    },
    celticCross10: {
      title: 'Croix Celtique en 10 cartes : le grand tirage classique',
      metaTitle: 'Croix Celtique (10 cartes) : signification | 4mytarot',
      metaDescription:
        'La Croix Celtique classique en 10 cartes : toutes les positions, de la situation à l’issue, avec des questions adaptées et un exemple de lecture.',
      bestFor: 'Grands thèmes de vie, exploration approfondie',
      purpose:
        'La Croix Celtique classique est le tirage de tarot le plus connu et le plus détaillé. Les six premières cartes forment la croix : ta situation, l’obstacle, la fondation, le passé récent, le potentiel et le futur proche. Les quatre cartes du « bâton », à côté, montrent ton attitude, ton entourage, tes espoirs et tes craintes, et l’issue possible.',
      whenToUse: [
        'Tu es à un tournant en amour, au travail ou dans tes projets de vie.',
        'Tu veux examiner un sujet sous tous ses angles, intérieurs comme extérieurs.',
        'Tu as le temps et le calme nécessaires pour un tirage approfondi.',
        'Tu veux comprendre comment tes attentes colorent une situation.',
      ],
      notFor:
        'Pour une simple question oui ou non ou une courte piste de réflexion, dix cartes, c’est trop : préfère le tirage en 3 cartes. Si tu hésites entre deux options, le Miroir de Décision est plus ciblé.',
      questions: [
        'Qu’est-ce qui m’aide à retrouver mon chemin après la rupture ?',
        'Comment vivre le bouleversement que je traverse en ce moment ?',
        'Que m’apprend un regard approfondi sur ma vie professionnelle ?',
        'Quels espoirs et quelles craintes accompagnent mon envie de repartir à zéro ?',
      ],
      example: {
        question: 'Comment trouver ma place après mon déménagement dans une nouvelle ville ?',
        steps: [
          'Comment vis-tu ta situation en ce moment : qu’est-ce qui est nouveau, qu’est-ce qui te manque ?',
          'Qu’est-ce qui fait obstacle : les circonstances, des habitudes, des attentes ?',
          'Quelles expériences et quelles valeurs te portent, même quand tout est nouveau ?',
          'Qu’est-ce qui t’a occupé ces dernières semaines et résonne encore ?',
          'Quelle possibilité recèle ce nouveau départ ?',
          'Qu’est-ce qui se profile ensuite : quel petit pas est à ta portée ?',
          'Quel est, honnêtement, ton propre rapport à ce changement ?',
          'Quelles personnes et quelles influences de ton entourage jouent un rôle ?',
          'Qu’espères-tu, et que crains-tu ? Les deux sont souvent très proches.',
          'Où le chemin peut-il mener si tu accueilles les pistes des autres cartes ?',
        ],
      },
    },
    decisionMirror: {
      title: 'Miroir de Décision : le tarot pour les décisions importantes',
      metaTitle: 'Miroir de Décision : tarot pour décider | 4mytarot',
      metaDescription:
        'Le Miroir de Décision : 3 cartes pour les décisions importantes – opportunité, risque, motivation profonde. Pas de oui ou non, mais un regard neuf.',
      bestFor: 'Décisions importantes, peser le pour et le contre, tes vraies motivations',
      purpose:
        'Le Miroir de Décision ne te donne pas de réponse par oui ou non. Il met de l’ordre dans tes pensées : la première carte montre ce qui plaide pour une démarche, la deuxième ce qui pourrait te retenir et la troisième le véritable enjeu derrière ta décision, ce qui compte vraiment pour toi.',
      whenToUse: [
        'Une décision importante t’attend et tu tournes en rond.',
        'Tu veux peser consciemment les opportunités et les risques.',
        'Tu pressens un besoin plus profond derrière cette décision.',
        'Tu veux préparer une décision, pas la déléguer.',
      ],
      notFor:
        'Pour les questions de couple à deux côtés, la Croix de l’Amour convient mieux. Le Miroir de Décision ne remplace pas un conseil professionnel : pour toute décision juridique, médicale ou financière, adresse-toi à un spécialiste.',
      questions: [
        'Qu’est-ce qui plaide pour un déménagement dans une autre ville, et qu’est-ce qui me retient ?',
        'Qu’est-ce qui compte vraiment pour moi quand je pense à une formation ?',
        'Devrais-je provoquer cette discussion ? Quelles opportunités et quels risques est-ce que je vois ?',
        'Que cache mon hésitation à décider ?',
      ],
      example: {
        question: 'Devrais-je accepter le poste de responsable d’équipe que l’on m’a proposé ?',
        steps: [
          'Qu’est-ce qui plaide pour cette démarche ? Quelles facettes de toi pourraient s’épanouir ?',
          'Qu’est-ce qui pourrait te retenir : les circonstances extérieures ou des doutes intérieurs ?',
          'De quoi s’agit-il vraiment pour toi : reconnaissance, sécurité, liberté d’agir, appartenance ?',
        ],
      },
    },
  },
}

const tr: ToolSpreadsCopy = {
  navSpreads: 'Tarot açılımları',
  hub: {
    metaTitle: 'Tarot açılımları: 5 açılım ve anlamları | 4mytarot',
    metaDescription:
      'Tarot açılımları karşılaştırması: 3 Kartlık Açılım, Aşk Haçı, 5 ve 10 kartlık Kelt Haçı ve Karar Aynası. Pozisyonlar, uygun sorular ve örnekler.',
    title: 'Tarot açılımları',
    intro:
      'Her açılım, kartlarına kendine özgü anlamı olan sabit bir yer verir. Burada tarot aracımızdaki tüm açılımları ve yılbaşı açılımını yan yana bulursun: pozisyonları, uygun soruları ve nasıl okunacaklarını gösteren birer örnekle.',
    compareTitle: 'Tüm açılımlar karşılaştırmalı',
    compareIntro: 'Kart sayısı, her açılımın neye uygun olduğu ve ücretsiz mi yoksa premium mu olduğu.',
    colSpread: 'Açılım',
    colCards: 'Kart',
    colBestFor: 'En uygun olduğu',
    colAccess: 'Erişim',
    details: 'Daha fazla bilgi',
    howTitle: 'Bir tarot açılımı nasıl işler?',
    howParagraphs: [
      'Açılım, kartların sabit bir düzenidir. Her pozisyon, oraya gelen karta bir soru sorar: “Önümde ne engel var?” ya da “Bizi birbirimize ne bağlıyor?” gibi. Böylece tek tek kartlar, konun üzerine bir sohbete dönüşür.',
      'Bir açılımda ne kadar çok kart varsa o kadar çok bakış açısı açılır ve okumak da o kadar zaman alır. Net ve basit bir soru için çoğu zaman üç kart yeterlidir; karmaşık durumlar daha geniş bir tablodan yararlanır.',
      'Kartlar ne olacağını önceden söylemez. Onlar bir aynadır: gözden kaçırmış olabileceğin yönlere dikkatini çeker ve kendi cevabını bulmana yardımcı olur.',
    ],
    chooseTitle: 'Soruna hangi açılım uyuyor?',
    choose: [
      { situation: 'Hızlı bir genel bakış istiyorsun ya da ilk kez kart açıyorsun.', spread: 'basic' },
      { situation: 'Konu bir ilişki, bir buluşma ya da biriyle olan bağın.', spread: 'loveCross' },
      { situation: 'Durum karışık ve nedenlerini, engellerini anlamak istiyorsun.', spread: 'celticCross' },
      { situation: 'Hayatındaki büyük bir konuyu her yönüyle, derinlemesine incelemek istiyorsun.', spread: 'celticCross10' },
      { situation: 'Bir karar vermen gerekiyor ve fırsatları, riskleri ve asıl motivasyonunu netleştirmek istiyorsun.', spread: 'decisionMirror' },
      { situation: 'Yıl değişiyor ve önümüzdeki on iki aya her ay için bir kartla bakmak istiyorsun.', spread: 'newYear' },
    ],
    faqTitle: 'Açılımlarla ilgili sık sorulan sorular',
    faq: [
      {
        question: 'Yeni başlayanlar için en iyi tarot açılımı hangisi?',
        answer: '3 Kartlık Açılım. Sadedir, hızlı açılır ve yine de bir gelişimi gösterir: geçmiş, şimdi ve gelecek. Bizde ücretsizdir.',
      },
      {
        question: 'Bir açılımda kaç kart olmalı?',
        answer:
          'Sorun ne kadar gerektiriyorsa o kadar. Net bir soru için üç kart yeterlidir. Beş kart ilişkileri ya da arka planı gösterir, on kart ise büyük ve çok katmanlı konulara uygundur.',
      },
      {
        question: 'Aynı soruyu birkaç kez sorabilir miyim?',
        answer:
          'Sorabilirsin ama nadiren işe yarar. Bunun yerine ilk açılıma zaman ayır ve sana dokunan noktaları not et. Durumun değiştiyse yeni bir açılım anlamlı olur.',
      },
      {
        question: '5 kartlık ve 10 kartlık Kelt Haçı arasındaki fark nedir?',
        answer:
          'Beş kartlık versiyon haça odaklanır: durum, engel, temel, yakın geçmiş ve potansiyel. Klasik on kartlık açılım buna “asa”yı ekler: yakın gelecek, tutumun, çevren, umutların ve korkuların ile olası sonuç.',
      },
      {
        question: 'Kartlar geleceğimi önceden söyler mi?',
        answer:
          'Hayır. Tarotu, kendin üzerine düşünmen için bir araç olarak görüyoruz. “Gelecek” ya da “sonuç” gibi pozisyonlar, her şey böyle sürerse olası bir yönü anlatır; bununla ne yapacağına sen karar verirsin.',
      },
    ],
    ctaTitle: 'Açılımına hazır mısın?',
    ctaText: 'Konunu seç, sorunu yaz ve araçta bir açılım belirle. 3 Kartlık Açılım ücretsizdir.',
    ctaButton: 'Açılımı başlat',
  },
  page: {
    cards: '{count} kart',
    diagramTitle: 'Düzen',
    diagramNote: 'Numaralar, kartların hangi sırayla açılıp okunduğunu gösterir.',
    positionsTitle: 'Pozisyonlar ve anlamları',
    positionsIntro: 'Her pozisyon, oraya gelen karta kendine özgü bir soru sorar.',
    whenTitle: 'Bu açılım ne zaman uygundur?',
    notForTitle: 'Ne zaman başka bir açılım daha uygundur?',
    questionsTitle: 'Uygun sorular',
    exampleTitle: 'Örnek: bu açılım nasıl okunur?',
    exampleIntro: 'Belirli kartlar olmadan bir örnek: her pozisyonda kendine hangi soruyu sorabileceğini gösterir.',
    exampleQuestion: 'Örnek soru',
    exampleNote:
      'Önce her kartı tek başına, sonra hepsini bir bütün olarak oku: Hangi kartlar aynı temayı tekrarlıyor, hangileri birbiriyle çelişiyor? Sana dokunan şeyleri not et.',
    accessTitle: 'Ücretsiz mi, premium mu?',
    start: 'Bu açılımı başlat',
    startNote: 'Araç, bu açılım önceden seçilmiş olarak açılır.',
    otherTitle: 'Diğer tarot açılımları',
    allSpreads: 'Tüm açılımlar',
    faqTitle: 'Sık sorulan sorular',
    ctaTitle: 'Sorunu kartlara sor',
    ctaText: 'Konunu seç, sorunu yaz; açılım zaten seçili.',
  },
  access: {
    free: 'Ücretsiz',
    premium: 'Premium',
    subscription: 'Yalnızca abonelikle',
    freeText: 'Bu açılım ücretsizdir ve kayıt olmadan kullanılabilir.',
    premiumText: 'Bu açılım premium kapsamındadır: tek seferlik satın alma ya da abonelikle açabilirsin.',
    subscriptionText: 'Bu açılım yalnızca abonelere özeldir.',
    prices: 'Fiyatları gör',
  },
  spreads: {
    basic: {
      title: '3 Kartlık Açılım: geçmiş, şimdi, gelecek',
      metaTitle: '3 Kartlı Tarot Açılımı: rehber ve örnek | 4mytarot',
      metaDescription: '3 kartlı tarot açılımı: geçmiş, şimdi ve gelecek. Her pozisyonun anlamı, uygun sorular ve örnek bir açılım. Ücretsiz dene.',
      bestFor: 'Hızlı genel bakış, ilk açılımlar, net sorular',
      purpose:
        '3 Kartlık Açılım, başlamak için klasik açılımdır. Üç kart konunun seyrini çizer: seni buraya neyin getirdiğini, şu anda nerede durduğunu ve enerjinin nereye doğru aktığını. Hızlı açılır, kolay okunur ve yine de şaşırtıcı derecede çok şey anlatır.',
      whenToUse: [
        'Tarota yenisin ya da az vaktin var.',
        'Net ve sınırları belli bir sorun var.',
        'Bir konunun nasıl geliştiğini görmek istiyorsun.',
        'Gün ya da hafta için bir ilham arıyorsun.',
      ],
      notFor:
        'Soru iki kişi arasındaki bir ilişkiyle ilgiliyse Aşk Haçı iki tarafı da gösterir. Pek çok etkinin iç içe geçtiği karışık durumlarda Kelt Haçı daha fazla bakış açısı sunar.',
      questions: [
        'İşteki mevcut durumla daha sakin başa çıkmama ne yardımcı olur?',
        'Bu hafta neye dikkat edebilirim?',
        '… ile arkadaşlığım nasıl gelişti?',
        'Yeniden netlik bulmak için şu anda neye ihtiyacım var?',
      ],
      example: {
        question: 'Kariyer değiştirme isteğimle nasıl başa çıkabilirim?',
        steps: [
          'Hangi deneyimler, beklentiler ya da kararlar değişim isteğini doğurdu?',
          'Bugün durumun sana nasıl hissettiriyor? Sana ne güç veriyor, ne yoruyor?',
          'Her şey eskisi gibi sürerse gidişat hangi yöne işaret ediyor ve bu yön hoşuna gidiyor mu?',
        ],
      },
    },
    loveCross: {
      title: 'Aşk Haçı: ilişkiler için tarot açılımı',
      metaTitle: 'Aşk Haçı: ilişkiler için tarot açılımı | 4mytarot',
      metaDescription: 'Aşk Haçı: ilişki soruları için 5 kart – sen, karşındaki kişi, bağ, zorluk ve sonuç. Pozisyonlar, uygun sorular ve örnek bir açılım.',
      bestFor: 'İlişkiler, flört, biriyle olan bağın',
      purpose:
        'Aşk Haçı, iki insan arasındaki bağa odaklanır. Senin tarafını, karşındaki kişinin enerjisini, sizi neyin bağladığını, aranızda neyin durduğunu ve ilişkinin nereye gelişebileceğini gösterir. Sevgili ilişkisi kadar yeni bir tanışıklık, bir arkadaşlık ya da aile ilişkisi için de uygundur.',
      whenToUse: [
        'Bir ilişkiyi ya da yeni tanıştığın birini daha iyi anlamak istiyorsun.',
        'Tekrar eden bir çatışmanın içinde sıkışıp kaldın.',
        'Bir bağı neyin ayakta tuttuğunu ve neyin yıprattığını merak ediyorsun.',
        'Bir ilişkideki kendi rolün üzerine düşünmek istiyorsun.',
      ],
      notFor:
        'Yalnızca seni ilgilendiren sorular için (örneğin kendini sevme ya da kariyer kararları) 3 Kartlık Açılım veya Karar Aynası daha uygundur. Aşk Haçı akıl okumaz: karşındaki kişinin pozisyonu bir enerjiyi gösterir, onun duyguları hakkında kesinlik sunmaz.',
      questions: [
        'Yeniden yakınlaşmamız için ilişkimizin şu anda neye ihtiyacı var?',
        'Tanıştığım kişiyle olan bağımı nasıl daha iyi anlayabilirim?',
        'Kız kardeşimle aramızda ne duruyor ve bizi hâlâ ne bağlıyor?',
        'Tekrar eden tartışmalarımızda benim rolüm ne?',
      ],
      example: {
        question: 'Kendimizi yeniden yakın hissetmemiz için ilişkimizin neye ihtiyacı var?',
        steps: [
          'Şu anda ilişkide sen neredesin? Ne hissediyor, ne diliyorsun?',
          'Karşındaki kişi hangi enerjiyi getiriyor? Kartı bir hüküm olarak değil, onun bakış açısına geçme daveti olarak oku.',
          'Sizi ne ayakta tutuyor: ortak değerler, anılar, alışkanlıklar?',
          'Aşılması gereken ne ve bunun hangi kısmı senin elinde?',
          'Diğer kartların gösterdikleriyle çalışırsan bağınız nereye gelişebilir?',
        ],
      },
    },
    celticCross: {
      title: '5 kartlık Kelt Haçı: kısa ve derin',
      metaTitle: 'Kelt Haçı (5 kart): tarot açılımı | 4mytarot',
      metaDescription: '5 kartlık Kelt Haçı: durum, engel, temel, yakın geçmiş ve potansiyel. Her pozisyonun anlamı, uygun sorular ve örnek bir açılım.',
      bestFor: 'Karmaşık durumlar, nedenler ve engeller',
      purpose:
        'Beş kartlık Kelt Haçı, en bilinen tarot açılımının kısa hâlidir. Merkezde durumun yer alır ve engel onu çaprazlama keser. Çevresindeki temel, yakın geçmiş ve potansiyel; durumun neye dayandığını, son zamanlarda neyin etkili olduğunu ve içinde hangi olasılığı taşıdığını gösterir.',
      whenToUse: [
        'Bir durum tıkanmış gibi geliyor ve nedenini anlamak istiyorsun.',
        'Yalnızca bir yön değil, nedenleri ve arka planı da görmek istiyorsun.',
        'Karmaşık bir sorun var ama on kart için vaktin yok.',
        'Şu anda seni en çok neyin frenlediğini bilmek istiyorsun.',
      ],
      notFor:
        'Hızlı günlük ilhamlar için 3 Kartlık Açılım daha kolaydır. Çevreni, tutumunu, umutlarını ve korkularını da hesaba katmak istiyorsan 10 kartlık Kelt Haçı’nı seç.',
      questions: [
        'Projemde şu anda neden ilerleyemiyorum?',
        'Son zamanlarda hissettiğim huzursuzluğun ardında ne var?',
        'Ekibimdeki iş birliğini ne engelliyor?',
        'İçinde bulunduğum hayat döneminde nasıl bir potansiyel var?',
      ],
      example: {
        question: 'Önem verdiğim projede neden ilerleyemiyorum?',
        steps: [
          'Durumunu tek cümleyle nasıl anlatırdın ve kart buna ne ekliyor?',
          'Önünde ne engel var? Engelin dışarıda mı yoksa içinde mi olduğuna dikkat et.',
          'Proje neye dayanıyor: motivasyon, beceriler, eski inançlar?',
          'Son zamanlarda ne etkili oldu ve belki hâlâ yankılanıyor?',
          'Engelle bilinçli olarak ilgilenirsen durum hangi olasılığı barındırıyor?',
        ],
      },
    },
    celticCross10: {
      title: '10 kartlık Kelt Haçı: klasik büyük açılım',
      metaTitle: 'Kelt Haçı (10 kart): anlamı ve pozisyonlar | 4mytarot',
      metaDescription: 'Klasik 10 kartlık Kelt Haçı: durumdan sonuca tüm pozisyonlar, uygun sorular ve nasıl okunacağını gösteren bir örnekle açıklandı.',
      bestFor: 'Büyük hayat konuları, derinlemesine inceleme',
      purpose:
        'Klasik Kelt Haçı, en bilinen ve en ayrıntılı tarot açılımıdır. İlk altı kart haçı oluşturur: durumun, engel, temel, yakın geçmiş, potansiyel ve yakın gelecek. Yanındaki “asa”nın dört kartı ise tutumunu, çevreni, umutlarını ve korkularını ve olası sonucu gösterir.',
      whenToUse: [
        'Aşkta, işte ya da hayat planlarında bir dönüm noktasındasın.',
        'Bir konuya içiyle dışıyla, her yönden bakmak istiyorsun.',
        'Ayrıntılı bir açılım için vaktin ve sakinliğin var.',
        'Beklentilerinin bir durumu nasıl renklendirdiğini anlamak istiyorsun.',
      ],
      notFor:
        'Basit evet-hayır soruları ya da kısa ilhamlar için on kart fazladır; bunun yerine 3 Kartlık Açılım’ı kullan. İki seçenek arasında kaldıysan Karar Aynası daha odaklıdır.',
      questions: [
        'Ayrılıktan sonra yolumu bulmama ne yardımcı olur?',
        'Hayatımdaki bu büyük değişimle şu anda nasıl başa çıkabilirim?',
        'İş hayatıma ayrıntılı bir bakış bana ne gösteriyor?',
        'Yeni bir başlangıç isteğimi hangi umutlar ve korkular şekillendiriyor?',
      ],
      example: {
        question: 'Yeni bir şehre taşındıktan sonra yerimi nasıl bulurum?',
        steps: [
          'Durumunu şu anda nasıl yaşıyorsun? Neler yeni, neyi özlüyorsun?',
          'Yolunda ne engel var: koşullar, alışkanlıklar, beklentiler?',
          'Her şey yeni olsa da seni hangi deneyimler ve değerler ayakta tutuyor?',
          'Son haftalarda seni ne meşgul etti ve hâlâ yankılanıyor?',
          'Bu yeni başlangıçta hangi olasılık yatıyor?',
          'Sırada ne beliriyor? Hangi küçük adım elinin altında?',
          'Dürüstçe bakınca değişime karşı nasıl bir tutum içindesin?',
          'Çevrendeki hangi insanlar ve etkiler rol oynuyor?',
          'Neyi umuyor, neden korkuyorsun? İkisi çoğu zaman birbirine çok yakındır.',
          'Diğer kartların ilhamlarını benimsersen yol nereye gidebilir?',
        ],
      },
    },
    decisionMirror: {
      title: 'Karar Aynası: önemli kararlar için tarot',
      metaTitle: 'Karar Aynası: kararlar için tarot | 4mytarot',
      metaDescription:
        'Karar Aynası: önemli kararlar için 3 kart – fırsat, risk ve işin özü. Evet-hayır cevabı yerine yeni bakış açıları sunan bir tarot açılımı.',
      bestFor: 'Önemli kararlar, artıları ve eksileri tartmak, asıl motivasyonların',
      purpose:
        'Karar Aynası sana evet ya da hayır cevabı vermez. Düşüncelerini düzene sokar: ilk kart bir adımın lehine olanı, ikincisi seni neyin geri tutabileceğini, üçüncüsü ise kararının ardındaki asıl konuyu, yani senin için gerçekten önemli olanı gösterir.',
      whenToUse: [
        'Önünde önemli bir karar var ve aynı düşüncelerin etrafında dönüp duruyorsun.',
        'Fırsatları ve riskleri bilinçli olarak tartmak istiyorsun.',
        'Kararın ardında daha derin bir ihtiyaç olduğunu seziyorsun.',
        'Kararı kartlara bırakmak değil, ona hazırlanmak istiyorsun.',
      ],
      notFor:
        'İki tarafı olan ilişki soruları için Aşk Haçı daha uygundur. Karar Aynası profesyonel danışmanlığın yerini tutmaz: hukuki, sağlıkla ilgili ya da finansal kararlar için lütfen bir uzmana danış.',
      questions: [
        'Başka bir şehre taşınmanın lehine ne var ve beni burada ne tutuyor?',
        'Yeni bir eğitim almayı düşünürken benim için gerçekten önemli olan ne?',
        'O konuşmayı yapmalı mıyım? Hangi fırsatları ve riskleri görüyorum?',
        'Karar vermekteki tereddüdümün ardında ne var?',
      ],
      example: {
        question: 'Bana teklif edilen ekip liderliği görevini kabul etmeli miyim?',
        steps: [
          'Bu adımın lehine ne var? Hangi yönlerin gelişebilir?',
          'Seni ne geri tutabilir: dış koşullar mı, iç şüpheler mi?',
          'Senin için asıl mesele ne: takdir, güvence, kendi tarzını koyma özgürlüğü, aidiyet?',
        ],
      },
    },
  },
}

const withPageSpreads = (locale: Locale, copy: ToolSpreadsCopy): SpreadsCopy => ({
  ...copy,
  spreads: { ...copy.spreads, ...ADDED_SPREADS_COPY[locale], newYear: NEW_YEAR_COPY[locale] },
})

export const SPREADS_COPY: Record<Locale, SpreadsCopy> = {
  de: withPageSpreads('de', de),
  en: withPageSpreads('en', en),
  es: withPageSpreads('es', es),
  it: withPageSpreads('it', it),
  fr: withPageSpreads('fr', fr),
  tr: withPageSpreads('tr', tr),
}

type Translate = (key: string) => string

/** The spread's name: the reading tool's label, or the page spread's own name. */
export function spreadName(locale: Locale, t: Translate, id: Spread): string {
  return isToolSpread(id) ? t(`reading.layout.${id}`) : SPREADS_COPY[locale].spreads[id].name
}

/** One line about the spread for the hub cards. */
export function spreadSummary(locale: Locale, t: Translate, id: Spread): string {
  return isToolSpread(id) ? t(`reading.layout.${id}Desc`) : SPREADS_COPY[locale].spreads[id].summary
}

/**
 * Whether the spread's page is live in this language: written copy, indexable, in the sitemap,
 * hreflang and link lists. A draft (SpreadText.draft) answers with noindex, follow only.
 */
export const isSpreadLive = (locale: Locale, id: Spread): boolean => !SPREADS_COPY[locale].spreads[id].draft

/** The languages in which the spread's page is live (hreflang set). */
export const liveSpreadLocales = (id: Spread): Locale[] => (Object.keys(SPREADS_COPY) as Locale[]).filter((l) => isSpreadLive(l, id))

/**
 * Where a link to a spread goes: its page when it is live in this language, else the reading tool
 * with the spread preselected (the tool is translated everywhere; a draft page is never linked).
 */
export function spreadLink(locale: Locale, id: Spread): string {
  if (isSpreadLive(locale, id) || !isToolSpread(id)) return href(locale, { key: 'spread', spread: id })
  return startHref(href(locale, { key: 'reading' }), id)
}

/** Short menu labels for the orchestrator. */
export const navSpreads: Record<Locale, string> = Object.fromEntries(
  (Object.keys(SPREADS_COPY) as Locale[]).map((l) => [l, SPREADS_COPY[l].navSpreads]),
) as Record<Locale, string>

const QUOTES: Record<Locale, [string, string]> = {
  de: ['„', '“'],
  en: ['“', '”'],
  es: ['«', '»'],
  it: ['«', '»'],
  fr: ['« ', ' »'],
  tr: ['“', '”'],
}

/** A quoted phrase with the language's own quotation marks. */
export const quote = (locale: Locale, text: string) => `${QUOTES[locale][0]}${text}${QUOTES[locale][1]}`
