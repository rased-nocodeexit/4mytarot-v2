/**
 * Copy of the card-combination pages split by card group (SEO audit 2026-12-12: the single
 * combinations page carried ~690 combinations, 1.4–1.6 MB of HTML). The hub
 * (/de/ratgeber/kombinationen/) introduces the topic and links every card to its group page;
 * each group page (/de/ratgeber/kombinationen/kelche/) lists the full combinations of its cards.
 * Group names are the card-group hub names (TAROT_GROUP_NAMES), so both pages say the same.
 */
import type { CombinationGroup } from '@/routes/groups'
import type { Locale } from '@/routes/locales'

export interface CombinationGroupText {
  /** <title> without the site name, ≤ 60 characters. */
  title: string
  h1: string
  /** Meta description, ~120–160 characters. */
  description: string
  /** One short paragraph under the heading. */
  intro: string
}

export interface CombinationGroupsCopy {
  /** Paragraph on the hub: what a combination is and how to use the pages. */
  hubIntro: string
  groupsHeading: string
  showAll: (count: number) => string
  otherGroups: string
  groups: Record<CombinationGroup, CombinationGroupText>
}

export const COMBINATION_GROUPS_COPY: Record<Locale, CombinationGroupsCopy> = {
  de: {
    hubIntro:
      'Zwei Karten, die in einer Legung nebeneinander liegen, färben sich gegenseitig: Eine schwere Karte wird neben einer hellen milder, eine sanfte Karte gewinnt neben einer fordernden an Gewicht. Wähle eine Kartengruppe und öffne die Karte, die du gezogen hast.',
    groupsHeading: 'Kombinationen nach Kartengruppe',
    showAll: (n) => `Alle ${n} Kombinationen ansehen`,
    otherGroups: 'Weitere Kartengruppen',
    groups: {
      major: {
        title: 'Große Arkana Kombinationen: Bedeutung im Tarot',
        h1: 'Kombinationen der Großen Arkana',
        description:
          'Was bedeuten zwei Karten der Großen Arkana zusammen? Der Narr, der Turm, die Liebenden und alle anderen in Kombination – mit Deutung für deine Legung.',
        intro:
          'Die 22 Karten der Großen Arkana stehen für die großen Themen des Lebens. Liegen sie neben anderen Karten, zeigen sie, welche Lebenslektion hinter einer Situation steckt.',
      },
      wands: {
        title: 'Stäbe Kombinationen: Bedeutung im Tarot',
        h1: 'Kombinationen der Stäbe',
        description:
          'Was bedeuten die Stäbe-Karten in Kombination? Alle 14 Karten vom Ass bis zum König der Stäbe mit ihren wichtigsten Kartenpaaren und Deutungen.',
        intro:
          'Die Stäbe gehören zum Element Feuer: Tatkraft, Leidenschaft und neue Projekte. In Kombination zeigen sie, wohin deine Energie fließt und was sie bremst oder beflügelt.',
      },
      cups: {
        title: 'Kelche Kombinationen: Bedeutung im Tarot',
        h1: 'Kombinationen der Kelche',
        description:
          'Was bedeuten die Kelche-Karten in Kombination? Alle 14 Karten vom Ass bis zum König der Kelche mit ihren wichtigsten Kartenpaaren und Deutungen.',
        intro:
          'Die Kelche gehören zum Element Wasser: Gefühle, Liebe und Beziehungen. In Kombination zeigen sie, wie sich ein Gefühl entwickelt und welche Karte es verstärkt oder trübt.',
      },
      swords: {
        title: 'Schwerter Kombinationen: Bedeutung im Tarot',
        h1: 'Kombinationen der Schwerter',
        description:
          'Was bedeuten die Schwerter-Karten in Kombination? Alle 14 Karten vom Ass bis zum König der Schwerter mit ihren wichtigsten Kartenpaaren und Deutungen.',
        intro:
          'Die Schwerter gehören zum Element Luft: Gedanken, Entscheidungen und Konflikte. In Kombination zeigen sie, ob sich ein Konflikt zuspitzt oder eine klare Lösung abzeichnet.',
      },
      pentacles: {
        title: 'Münzen Kombinationen: Bedeutung im Tarot',
        h1: 'Kombinationen der Münzen',
        description:
          'Was bedeuten die Münzen-Karten in Kombination? Alle 14 Karten vom Ass bis zum König der Münzen mit ihren wichtigsten Kartenpaaren und Deutungen.',
        intro:
          'Die Münzen gehören zum Element Erde: Geld, Beruf, Körper und Sicherheit. In Kombination zeigen sie, wie stabil eine Sache ist und wo sie wachsen kann.',
      },
    },
  },
  en: {
    hubIntro:
      'Two cards that land side by side color each other’s meaning: a hard card softens next to a bright one, and a gentle card gains weight next to a challenging one. Pick a card group and open the card you drew.',
    groupsHeading: 'Combinations by card group',
    showAll: (n) => `See all ${n} combinations`,
    otherGroups: 'Other card groups',
    groups: {
      major: {
        title: 'Major Arcana Combinations: Tarot Meanings',
        h1: 'Major Arcana Combinations',
        description:
          'What do two Major Arcana cards mean together? The Fool, The Tower, The Lovers and the rest in combination, with what they mean for your reading.',
        intro:
          'The 22 Major Arcana cards stand for life’s big themes. Next to other cards, they show which life lesson sits behind a situation.',
      },
      wands: {
        title: 'Wands Combinations: Tarot Meanings',
        h1: 'Wands Combinations',
        description:
          'What do the Wands cards mean in combination? All 14 cards from the Ace to the King of Wands, with their key card pairs and what they mean.',
        intro:
          'Wands are the fire suit: drive, passion and new projects. In combination, they show where your energy goes and what slows it down or fuels it.',
      },
      cups: {
        title: 'Cups Combinations: Tarot Meanings',
        h1: 'Cups Combinations',
        description:
          'What do the Cups cards mean in combination? All 14 cards from the Ace to the King of Cups, with their key card pairs and what they mean.',
        intro:
          'Cups are the water suit: feelings, love and relationships. In combination, they show how a feeling develops and which card deepens or clouds it.',
      },
      swords: {
        title: 'Swords Combinations: Tarot Meanings',
        h1: 'Swords Combinations',
        description:
          'What do the Swords cards mean in combination? All 14 cards from the Ace to the King of Swords, with their key card pairs and what they mean.',
        intro:
          'Swords are the air suit: thoughts, decisions and conflict. In combination, they show whether a conflict escalates or a clear way out appears.',
      },
      pentacles: {
        title: 'Pentacles Combinations: Tarot Meanings',
        h1: 'Pentacles Combinations',
        description:
          'What do the Pentacles cards mean in combination? All 14 cards from the Ace to the King of Pentacles, with their key card pairs and what they mean.',
        intro:
          'Pentacles are the earth suit: money, work, body and security. In combination, they show how solid something is and where it can grow.',
      },
    },
  },
  es: {
    hubIntro:
      'Dos cartas que salen juntas en una tirada se tiñen mutuamente: una carta difícil se suaviza junto a una luminosa, y una carta amable gana peso junto a una exigente. Elige un grupo de cartas y abre la carta que te ha salido.',
    groupsHeading: 'Combinaciones por grupo de cartas',
    showAll: (n) => `Ver las ${n} combinaciones`,
    otherGroups: 'Otros grupos de cartas',
    groups: {
      major: {
        title: 'Combinaciones de los Arcanos Mayores en el tarot',
        h1: 'Combinaciones de los Arcanos Mayores',
        description:
          '¿Qué significan dos Arcanos Mayores juntos? El Loco, La Torre, Los Enamorados y todos los demás en combinación, con su significado para tu tirada.',
        intro:
          'Los 22 Arcanos Mayores representan los grandes temas de la vida. Junto a otras cartas, muestran qué lección vital hay detrás de una situación.',
      },
      wands: {
        title: 'Combinaciones de Bastos en el tarot: significado',
        h1: 'Combinaciones de Bastos',
        description:
          '¿Qué significan las cartas de Bastos en combinación? Las 14 cartas, del As al Rey, con sus parejas de cartas más importantes y su significado.',
        intro:
          'Los Bastos son el palo del fuego: impulso, pasión y nuevos proyectos. En combinación muestran hacia dónde va tu energía y qué la frena o la impulsa.',
      },
      cups: {
        title: 'Combinaciones de Copas en el tarot: significado',
        h1: 'Combinaciones de Copas',
        description:
          '¿Qué significan las cartas de Copas en combinación? Las 14 cartas, del As al Rey de Copas, con sus parejas de cartas más importantes y su significado.',
        intro:
          'Las Copas son el palo del agua: sentimientos, amor y relaciones. En combinación muestran cómo evoluciona un sentimiento y qué carta lo intensifica o lo enturbia.',
      },
      swords: {
        title: 'Combinaciones de Espadas en el tarot: significado',
        h1: 'Combinaciones de Espadas',
        description:
          '¿Qué significan las cartas de Espadas en combinación? Las 14 cartas, del As al Rey de Espadas, con sus parejas de cartas más importantes y su significado.',
        intro:
          'Las Espadas son el palo del aire: pensamientos, decisiones y conflictos. En combinación muestran si un conflicto se agrava o si aparece una salida clara.',
      },
      pentacles: {
        title: 'Combinaciones de Oros en el tarot: significado',
        h1: 'Combinaciones de Oros',
        description:
          '¿Qué significan las cartas de Oros en combinación? Las 14 cartas, del As al Rey de Oros, con sus parejas de cartas más importantes y su significado.',
        intro:
          'Los Oros son el palo de la tierra: dinero, trabajo, cuerpo y seguridad. En combinación muestran lo sólido que es algo y dónde puede crecer.',
      },
    },
  },
  it: {
    hubIntro:
      'Due carte che escono vicine in una stesa si colorano a vicenda: una carta difficile si addolcisce accanto a una luminosa, una carta gentile acquista peso accanto a una impegnativa. Scegli un gruppo di carte e apri la carta che hai pescato.',
    groupsHeading: 'Combinazioni per gruppo di carte',
    showAll: (n) => `Vedi tutte le ${n} combinazioni`,
    otherGroups: 'Altri gruppi di carte',
    groups: {
      major: {
        title: 'Combinazioni degli Arcani Maggiori: significati',
        h1: 'Combinazioni degli Arcani Maggiori',
        description:
          'Che cosa significano due Arcani Maggiori insieme? Il Matto, la Torre, gli Amanti e tutti gli altri in combinazione, con il significato per la tua stesa.',
        intro:
          'I 22 Arcani Maggiori rappresentano i grandi temi della vita. Accanto ad altre carte, mostrano quale lezione di vita si nasconde dietro una situazione.',
      },
      wands: {
        title: 'Combinazioni di Bastoni nei tarocchi: significati',
        h1: 'Combinazioni di Bastoni',
        description:
          "Che cosa significano le carte di Bastoni in combinazione? Tutte le 14 carte, dall'Asso al Re di Bastoni, con le coppie di carte più importanti.",
        intro:
          'I Bastoni sono il seme del fuoco: slancio, passione e nuovi progetti. In combinazione mostrano dove va la tua energia e che cosa la frena o la alimenta.',
      },
      cups: {
        title: 'Combinazioni di Coppe nei tarocchi: significati',
        h1: 'Combinazioni di Coppe',
        description:
          "Che cosa significano le carte di Coppe in combinazione? Tutte le 14 carte, dall'Asso al Re di Coppe, con le coppie di carte più importanti.",
        intro:
          "Le Coppe sono il seme dell'acqua: sentimenti, amore e relazioni. In combinazione mostrano come si sviluppa un sentimento e quale carta lo rafforza o lo offusca.",
      },
      swords: {
        title: 'Combinazioni di Spade nei tarocchi: significati',
        h1: 'Combinazioni di Spade',
        description:
          "Che cosa significano le carte di Spade in combinazione? Tutte le 14 carte, dall'Asso al Re di Spade, con le coppie di carte più importanti.",
        intro:
          "Le Spade sono il seme dell'aria: pensieri, decisioni e conflitti. In combinazione mostrano se un conflitto si inasprisce o se si profila una soluzione chiara.",
      },
      pentacles: {
        title: 'Combinazioni di Denari nei tarocchi: significati',
        h1: 'Combinazioni di Denari',
        description:
          "Che cosa significano le carte di Denari in combinazione? Tutte le 14 carte, dall'Asso al Re di Denari, con le coppie di carte più importanti.",
        intro:
          'I Denari sono il seme della terra: denaro, lavoro, corpo e sicurezza. In combinazione mostrano quanto è solida una situazione e dove può crescere.',
      },
    },
  },
  fr: {
    hubIntro:
      "Deux cartes tirées côte à côte se colorent mutuellement : une carte difficile s'adoucit à côté d'une carte lumineuse, une carte douce prend du poids à côté d'une carte exigeante. Choisis un groupe de cartes et ouvre la carte que tu as tirée.",
    groupsHeading: 'Combinaisons par groupe de cartes',
    showAll: (n) => `Voir les ${n} combinaisons`,
    otherGroups: 'Autres groupes de cartes',
    groups: {
      major: {
        title: 'Combinaisons des Arcanes Majeurs : significations',
        h1: 'Combinaisons des Arcanes Majeurs',
        description:
          "Que signifient deux Arcanes Majeurs tirés ensemble ? Le Mat, la Mort, le Soleil et tous les autres en combinaison, avec leur sens pour ton tirage.",
        intro:
          "Les 22 Arcanes Majeurs représentent les grands thèmes de la vie. À côté d'autres cartes, ils montrent quelle leçon de vie se cache derrière une situation.",
      },
      wands: {
        title: 'Combinaisons des Bâtons au tarot : significations',
        h1: 'Combinaisons des Bâtons',
        description:
          "Que signifient les cartes de Bâtons en combinaison ? Les 14 cartes, de l'As au Roi de Bâtons, avec leurs paires de cartes clés et leur signification.",
        intro:
          'Les Bâtons sont la couleur du feu : élan, passion et nouveaux projets. En combinaison, ils montrent où va ton énergie et ce qui la freine ou la nourrit.',
      },
      cups: {
        title: 'Combinaisons des Coupes au tarot : significations',
        h1: 'Combinaisons des Coupes',
        description:
          "Que signifient les cartes de Coupes en combinaison ? Les 14 cartes, de l'As au Roi de Coupes, avec leurs paires de cartes clés et leur signification.",
        intro:
          "Les Coupes sont la couleur de l'eau : sentiments, amour et relations. En combinaison, elles montrent comment un sentiment évolue et quelle carte le renforce ou le trouble.",
      },
      swords: {
        title: 'Combinaisons des Épées au tarot : significations',
        h1: 'Combinaisons des Épées',
        description:
          "Que signifient les cartes d'Épées en combinaison ? Les 14 cartes, de l'As au Roi d'Épées, avec leurs paires de cartes clés et leur signification.",
        intro:
          "Les Épées sont la couleur de l'air : pensées, décisions et conflits. En combinaison, elles montrent si un conflit s'envenime ou si une solution claire se dessine.",
      },
      pentacles: {
        title: 'Combinaisons des Deniers au tarot : significations',
        h1: 'Combinaisons des Deniers',
        description:
          "Que signifient les cartes de Deniers en combinaison ? Les 14 cartes, de l'As au Roi de Deniers, avec leurs paires de cartes clés et leur signification.",
        intro:
          "Les Deniers sont la couleur de la terre : argent, travail, corps et sécurité. En combinaison, ils montrent la solidité d'une situation et où elle peut grandir.",
      },
    },
  },
  tr: {
    hubIntro:
      'Bir açılımda yan yana çıkan iki kart birbirinin anlamını renklendirir: Zor bir kart parlak bir kartın yanında yumuşar, yumuşak bir kart ise zorlayıcı bir kartın yanında ağırlık kazanır. Bir kart grubu seç ve çektiğin kartı aç.',
    groupsHeading: 'Kart grubuna göre kombinasyonlar',
    showAll: (n) => `${n} kombinasyonun tümünü gör`,
    otherGroups: 'Diğer kart grupları',
    groups: {
      major: {
        title: 'Büyük Arkana Kombinasyonları: Tarot Anlamları',
        h1: 'Büyük Arkana Kombinasyonları',
        description:
          'İki Büyük Arkana kartı birlikte ne anlatır? 22 büyük kartın en önemli kombinasyonlarını ve açılımın için ne anlama geldiklerini keşfet.',
        intro:
          "Büyük Arkana'nın 22 kartı hayatın büyük temalarını temsil eder. Başka kartların yanında, bir durumun ardındaki hayat dersini gösterir.",
      },
      wands: {
        title: 'Asalar Kombinasyonları: Tarot Anlamları',
        h1: 'Asalar Kombinasyonları',
        description:
          "Asalar kartları kombinasyon halinde ne anlatır? Asaların Ası'ndan Kralı'na kadar 14 kartın en önemli kart çiftleri ve anlamları.",
        intro:
          'Asalar ateş grubudur: enerji, tutku ve yeni projeler. Kombinasyonlarda enerjinin nereye aktığını, onu neyin frenlediğini ya da beslediğini gösterir.',
      },
      cups: {
        title: 'Kupalar Kombinasyonları: Tarot Anlamları',
        h1: 'Kupalar Kombinasyonları',
        description:
          "Kupalar kartları kombinasyon halinde ne anlatır? Kupaların Ası'ndan Kralı'na kadar 14 kartın en önemli kart çiftleri ve anlamları.",
        intro:
          'Kupalar su grubudur: duygular, aşk ve ilişkiler. Kombinasyonlarda bir duygunun nasıl geliştiğini ve hangi kartın onu güçlendirdiğini ya da bulandırdığını gösterir.',
      },
      swords: {
        title: 'Kılıçlar Kombinasyonları: Tarot Anlamları',
        h1: 'Kılıçlar Kombinasyonları',
        description:
          "Kılıçlar kartları kombinasyon halinde ne anlatır? Kılıçların Ası'ndan Kralı'na kadar 14 kartın en önemli kart çiftleri ve anlamları.",
        intro:
          'Kılıçlar hava grubudur: düşünceler, kararlar ve çatışmalar. Kombinasyonlarda bir çatışmanın büyüyüp büyümediğini ya da net bir çözümün belirip belirmediğini gösterir.',
      },
      pentacles: {
        title: 'Tılsımlar Kombinasyonları: Tarot Anlamları',
        h1: 'Tılsımlar Kombinasyonları',
        description:
          "Tılsımlar kartları kombinasyon halinde ne anlatır? Tılsımların Ası'ndan Kralı'na kadar 14 kartın en önemli kart çiftleri ve anlamları.",
        intro:
          'Tılsımlar toprak grubudur: para, iş, beden ve güvenlik. Kombinasyonlarda bir durumun ne kadar sağlam olduğunu ve nerede büyüyebileceğini gösterir.',
      },
    },
  },
}
