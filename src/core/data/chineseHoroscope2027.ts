/**
 * Chinese horoscope 2027 (Year of the Fire Goat, from 6 February 2027): the hub's New Year
 * section and year table, and one section per animal on the animal pages, in all six
 * languages. German lives here; en, es, fr, it, tr in ./chineseHoroscope2027/<lang>.ts, each
 * written natively for its market (not a translation of the German).
 *
 * Each animal is read from its traditional relation to the Goat (Wei) in the earthly
 * branches (harmony, clash, harm, punishment, break, own year) and from its fixed element
 * against the year's Yin fire (Ding). Reflection prompts, no predictions, no health or money
 * advice.
 *
 * Pure module. chineseHoroscope2027.test.ts checks completeness, length, keywords, informal
 * address and that no two animals share sentences.
 */
import type { Language } from '../i18n/types'
import type { CHINESE_SIGNS } from '@/routes/astro'
import { formatDateDe } from './chineseNewYear'
import { EN } from './chineseHoroscope2027/en'
import { ES } from './chineseHoroscope2027/es'
import { FR } from './chineseHoroscope2027/fr'
import { IT } from './chineseHoroscope2027/it'
import { TR } from './chineseHoroscope2027/tr'

export type ChineseSign = (typeof CHINESE_SIGNS)[number]

export interface Chinese2027AnimalText {
  /** The traditional relation to the Goat, shown as a short label. */
  relation: string
  intro: string
  love: string
  /** Work and career (German: "Beruf und Geld"); reflective, never financial advice. */
  career: string
  /** Family and friendship. */
  family: string
  /** Wellbeing: reflective, never health advice. */
  wellbeing: string
  /**
   * Tradition and lucky signs in 2027: customs (red in the own year, Tai Sui), the animal's
   * allies, its lucky colours and numbers as the page lists them. Framed as tradition. The
   * German texts have none.
   */
  tradition?: string
  mantra: string
  question: string
}

export interface Chinese2027Texts {
  year: 2027
  /** Last editorial change (Article JSON-LD and sitemap lastmod of the animal pages). */
  modified: Date
  /** Hub <title> and meta description while 2027 is the year people look up. */
  hubMeta: { title: string; description: string }
  /** Hub H1 and the line below it. */
  hubH1: string
  hubIntro?: string
  /**
   * Animal pages: H1, <title> and meta description. Absent (German): the page keeps its
   * generic heading (chineseSignH1) and CHINESE_SIGN_META.
   */
  animalH1?: (sign: ChineseSign, name: string) => string
  animalMeta?: {
    title: (sign: ChineseSign, name: string) => string
    description: (sign: ChineseSign, name: string, years: string) => string
  }
  /** Hub: the year banner (first h2) and its line below. */
  bannerTitle: string
  bannerText: string
  /** Hub: "Chinese New Year 2027: date and animal". */
  newYearTitle: string
  newYear: string[]
  /** Hub: the year table section. */
  tableTitle: string
  tableIntro: string
  /** Hub: line under the calculator for January and February births. */
  calculatorNote: string
  /** Hub: key facts of the New Year (label, value). */
  newYearFacts: { label: string; value: string }[]
  /** Hub: the list of the twelve animals with their relation to the Goat. */
  relationsTitle: string
  /** Animal page: "<animal> in the Year of the Fire Goat 2027" (with the animal's own article). */
  animalTitle: (sign: ChineseSign, name: string) => string
  /** Dates in the table and the banner badge ("February 6, 2027", "6 de febrero de 2027"). */
  formatDate: (iso: string, withYear?: boolean) => string
  /** Fragment ids in the language of the page. */
  anchors: {
    /** A row of the year table ("year-1990"). */
    year: (year: number) => string
    /** The 2027 section of an animal page. */
    animal: string
    /** The hub's New Year section. */
    newYear: string
    /** The hub's year table. */
    table: string
  }
  labels: {
    newYearOn: string
    tableLink: string
    yearHeader: string
    animalHeader: string
    elementHeader: string
    startHeader: string
    endHeader: string
    goatYears: string
    love: string
    career: string
    family: string
    wellbeing: string
    tradition?: string
    mantra: string
    question: string
    hubLink: string
  }
  animals: Record<ChineseSign, Chinese2027AnimalText>
}

const DE: Chinese2027Texts = {
  year: 2027,
  modified: new Date('2026-12-09T00:00:00Z'),
  hubMeta: {
    title: 'Chinesisches Horoskop 2027: Jahr der Feuer-Ziege & Rechner',
    description:
      'Chinesisches Horoskop 2027: Am 6. Februar beginnt das Jahr der Feuer-Ziege. Tierzeichen nach Geburtsjahr berechnen, mit Element, Charakter und Partnern.',
  },
  hubH1: 'Chinesisches Horoskop 2027: Jahr der Feuer-Ziege',
  bannerTitle: '2027: Jahr der Feuer-Ziege (ab 6. Februar)',
  bannerText:
    'Mit dem Neumond vom 6. Februar 2027 beginnt das Jahr der Feuer-Ziege (Dīng Wèi, 丁未). Es dauert bis zum 25. Januar 2028 und folgt auf das Jahr des Feuer-Pferdes.',
  newYearTitle: 'Chinesisches Neujahr 2027: Datum und Tier',
  newYear: [
    'Das chinesische Neujahr fällt 2027 auf Samstag, den 6. Februar. Es beginnt mit dem Neumond, in der Regel dem zweiten nach der Wintersonnenwende, gerechnet nach Pekinger Zeit. Damit endet das Jahr des Feuer-Pferdes, und das Jahr der Ziege beginnt. Sein Himmelsstamm ist Dīng, das Yin-Feuer, sein Erdzweig Wèi, die Ziege. Zusammen ergibt das die Feuer-Ziege, das 44. Jahr im Sechzigerzyklus. Das letzte Feuer-Ziege-Jahr begann am 9. Februar 1967, das nächste folgt 2087.',
    'Die Ziege gilt in der chinesischen Tradition als sanftes, fürsorgliches und künstlerisches Tier. Das Yin-Feuer des Jahres wird oft mit einer Kerzenflamme verglichen: wärmend, nicht lodernd. Ein Feuer-Ziege-Jahr lädt deshalb eher zu Gemeinschaft, Schönheit und Rücksicht ein als zu schnellen Eroberungen. Gefeiert wird das Neujahr zwei Wochen lang, bis zum Laternenfest am 20. Februar 2027.',
    'Nicht jedes System wechselt das Tier am Neujahrstag. In den Vier Säulen (Bāzì) beginnt das neue Jahr schon mit dem Frühlingsanfang Lìchūn am 4. Februar 2027. Die Tierzeichen auf dieser Seite folgen dem Mondkalender, also dem Neujahrsfest.',
  ],
  tableTitle: 'Chinesische Tierzeichen nach Geburtsjahr: 1930 bis 2031',
  tableIntro:
    'Das chinesische Jahr beginnt nicht am 1. Januar, sondern zwischen dem 21. Januar und dem 20. Februar. Wer im Januar oder Anfang Februar geboren ist, gehört deshalb oft noch zum Tier des Vorjahres. In der Tabelle siehst du für jedes Jahr das Tier, das Element und die genauen Tage, an denen es begann und endete.',
  calculatorNote: 'Geboren im Januar oder Anfang Februar? Prüfe in der Jahrestabelle, ob dein Geburtstag schon ins neue chinesische Jahr fiel.',
  newYearFacts: [
    { label: 'Datum', value: 'Samstag, 6. Februar 2027' },
    { label: 'Tier', value: 'Ziege (Yin)' },
    { label: 'Element', value: 'Feuer (Himmelsstamm Dīng)' },
    { label: 'Dauer', value: '6. Februar 2027 bis 25. Januar 2028' },
    { label: 'Laternenfest', value: '20. Februar 2027' },
  ],
  relationsTitle: 'So stehen die zwölf Tiere zur Feuer-Ziege',
  animalTitle: (_sign, name) => `${name} im Jahr der Feuer-Ziege 2027`,
  formatDate: formatDateDe,
  anchors: { year: (y) => `jahr-${y}`, animal: 'horoskop-2027', newYear: 'neujahr-2027', table: 'jahre' },
  labels: {
    newYearOn: 'Neujahr',
    tableLink: 'Zur Jahrestabelle',
    yearHeader: 'Jahr',
    animalHeader: 'Tierzeichen',
    elementHeader: 'Element',
    startHeader: 'Beginn',
    endHeader: 'Ende',
    goatYears: 'Ziegenjahre',
    love: 'Liebe',
    career: 'Beruf und Geld',
    family: 'Familie und Freundschaft',
    wellbeing: 'Wohlbefinden',
    mantra: 'Mantra',
    question: 'Frage an dich',
    hubLink: 'Chinesisches Neujahr 2027 und alle Jahre ab 1930',
  },
  animals: {
    rat: {
      relation: 'Schädigung (Liù Hài) · Wasser trifft Feuer',
      intro:
        'In der klassischen Lehre der Erdzweige verbindet Ratte und Ziege eine sogenannte Schädigung (Liù Hài, 子未害). Gemeint ist keine offene Konfrontation, eher ein leises Aneinander-vorbei-Reden. Dazu kommt das Element: Deine Ratte trägt Wasser in sich, das Jahr steht unter Yin-Feuer. Wasser kann Feuer dämpfen, aber es kann von ihm auch verdampft werden. Das Feuer-Ziege-Jahr lädt dich deshalb weniger zu schnellen Schachzügen ein als zu der Frage, wo du dich verausgabst, ohne dass es jemand bemerkt. Die Ziege steht für Fürsorge, Schönheit und Geduld. Diese Qualitäten fallen deinem wachen, rechnenden Geist nicht immer leicht, und gerade darum können sie lehrreich sein.',
      love:
        'In der Liebe kann 2027 die Feinheit wichtiger werden als die Klugheit. Ratten lösen Spannungen gern mit einem schlagfertigen Satz oder einem praktischen Vorschlag. Das Ziegenjahr fragt eher: Hast du zugehört, bevor du geantwortet hast? Kleine Kränkungen, die im Alltag untergehen, verdienen jetzt Aufmerksamkeit, bevor sie sich zu stillem Groll sammeln. Wenn du in einer Beziehung bist, kann ein bewusst langsamer Abend ohne Plan mehr verbinden als jedes gut organisierte Wochenende. Bist du allein, lohnt der Blick darauf, ob du Nähe eher prüfst als zulässt.',
      career:
        'Im Beruf erkennst du Gelegenheiten oft früher als andere. Das Jahr der Feuer-Ziege ehrt im traditionellen Verständnis aber eher Zusammenarbeit, kreative Arbeit und Geduld als den schnellen Coup. Vielleicht ist 2027 ein Jahr, um ein Netzwerk zu pflegen, statt es zu nutzen. Beim Geld kann es helfen, zwischen Vorsorge und Kontrolle zu unterscheiden: Wo sparst du aus Klarheit, wo aus Unruhe? Eine ehrliche Übersicht über deine festen Ausgaben ist dabei oft aufschlussreicher als jede Prognose.',
      family:
        'Im Kreis von Familie und Freunden bist du oft die Person, die organisiert, erinnert und Lösungen findet. 2027 kann dich einladen, diese Rolle für eine Weile lockerer zu halten. Die Schädigung zwischen Ratte und Ziege zeigt sich im Volksverständnis oft in Missverständnissen unter Nahestehenden: ein Satz, der anders ankommt als gemeint. Frag lieber einmal mehr nach, wie etwas gemeint war, statt still deine eigenen Schlüsse zu ziehen. Ein gemeinsames Essen, bei dem niemand etwas planen muss, kann mehr klären als eine lange Aussprache.',
      wellbeing:
        'Wasser, das zu lange unter Hitze steht, verdunstet. Als Bild genommen: Achte 2027 darauf, wann dein Kopf weiterrechnet, obwohl der Tag längst vorbei ist. Rituale des Abschaltens können dir helfen, wieder bei dir anzukommen, etwa ein Spaziergang am Fluss, ein Notizbuch für offene Gedanken oder eine feste Stunde ohne Bildschirm.',
      mantra: '„Ich darf weich sein, ohne mich zu verlieren.“',
      question: 'Wo in deinem Leben wartet jemand nicht auf eine Lösung, sondern darauf, dass du einfach da bist?',
    },
    ox: {
      relation: 'Zusammenprall (Chōng) · Gegenüber im Tierkreis',
      intro:
        'Büffel und Ziege stehen sich im Kreis der zwölf Tiere genau gegenüber. Die Tradition nennt das einen Zusammenprall (Chōng, 丑未冲) und spricht für dein Zeichen 2027 vom „Zusammenstoß mit Tai Sui“, dem Gott des Jahres. Das klingt dramatischer, als es gemeint ist: Ein Gegenüber zeigt dir vor allem, was du sonst nicht siehst. Die Ziege lebt nach Stimmung, Schönheit und Gefühl, dein Büffel nach Plan, Pflicht und Verlässlichkeit. Beide Zeichen gehören zur Erde, und das Feuer des Jahres nährt die Erde. Der Reibungspunkt kann also auch ein Wärmepunkt werden, wenn du ihn nicht als Angriff auf deine Ordnung verstehst.',
      love:
        'In Beziehungen kann 2027 die Frage auftauchen, wie viel Spielraum du anderen lässt. Büffel zeigen Liebe durch Taten: reparieren, tragen, da sein. Das Ziegenjahr lädt dazu ein, Zuneigung auch hörbar zu machen. Wenn dein Gegenüber launischer oder empfindsamer wirkt als sonst, ist das nicht unbedingt ein Problem, das du lösen musst. Manchmal reicht es, die Stimmung stehen zu lassen. Singles können beobachten, ob sie Menschen ausschließen, die anders ticken. Gerade diese Gegensätze haben in diesem Jahr etwas zu erzählen.',
      career:
        'Beruflich liegt deine Stärke im langen Atem. Wenn sich Abläufe 2027 ändern, Zuständigkeiten neu verteilt werden oder ein Projekt plötzlich eine kreative Wende braucht, kann das deine Geduld prüfen. Die Reibung mit der Ziege erinnert daran, dass Beständigkeit und Beweglichkeit keine Gegensätze sein müssen. Beim Geld bist du ohnehin eher vorsichtig. Die Frage des Jahres könnte sein, ob Sicherheit dir gerade Freiheit gibt oder sie dir nimmt. Große Entscheidungen musst du nicht übers Knie brechen; gute Gründe reichen.',
      family:
        'In der Familie bist du oft der ruhende Pol. Das Jahr deines Gegenübers kann alte Rollen bewegen: Vielleicht wünscht sich jemand mehr Leichtigkeit von dir, vielleicht wünschst du dir selbst mehr Unterstützung. Weil Büffel, Ziege und Hund in der Tradition auch eine Spannungsgruppe bilden, lohnt ein Blick auf Pflichtgefühle unter Verwandten. Welche Aufgaben übernimmst du aus Gewohnheit, welche aus Überzeugung? Freundschaften mit Menschen, die ganz anders leben als du, können 2027 überraschend bereichernd sein, gerade weil sie deine Sicht verschieben.',
      wellbeing:
        'Erde, die viel Feuer bekommt, wird warm, aber auch trocken. Gönn dir 2027 Phasen, in denen nichts getragen werden muss: Zeit draußen, Musik, ein Handwerk nur zum Vergnügen. Wohlbefinden heißt für dich vielleicht, die Last bewusst abzustellen, bevor jemand danach fragt.',
      mantra: '„Was mir entgegensteht, zeigt mir meine Form.“',
      question: 'Welche feste Regel in deinem Alltag dürfte im Jahr der Ziege eine Ausnahme bekommen?',
    },
    tiger: {
      relation: 'Keine Zweig-Verbindung · Holz nährt Feuer',
      intro:
        'Zwischen Tiger und Ziege kennt die Lehre der Erdzweige weder eine Harmonie noch einen Zusammenprall. Spannender ist hier die Ebene der Elemente: Dein Tiger gehört zum Holz, und Holz nährt Feuer. Im Jahr der Feuer-Ziege bist du damit gewissermaßen Brennstoff. Deine Energie, dein Mut und deine Ideen können anderen Wärme geben. Das ist ein schönes Bild mit einer Kehrseite, denn wer ständig gibt, brennt irgendwann herunter. 2027 kann ein Jahr sein, in dem du bewusst entscheidest, wofür du dein Feuer hergibst.',
      love:
        'In der Liebe bist du direkt und leidenschaftlich. Die Ziege bringt eine sanftere, verspieltere Note ins Jahr, die dein Ungestüm abfedern kann. Vielleicht entdeckst du, dass Zärtlichkeit kein Gegenteil von Stärke ist. In einer Partnerschaft lohnt es sich zu schauen, wer gerade wen trägt: Wenn vor allem du gibst, darfst du auch das Empfangen lernen. Und wenn du jemanden kennenlernst, muss nicht alles im ersten Monat entschieden sein. Das Ziegenjahr mag langsame Annäherungen.',
      career:
        'Beruflich kann das Jahr dir Bühnen bieten, auf denen du andere mitreißt: Teams, Projekte, Initiativen. Achte darauf, dass dein Einsatz auch sichtbar wird und angemessen zu dir zurückkommt. Begeisterung ersetzt keine fairen Vereinbarungen. Finanziell passt zum Bild vom Holz, das Feuer nährt, die Frage, wofür du Geld ausgibst, um dich lebendig zu fühlen. Spontane Käufe nach einem anstrengenden Tag sagen oft mehr über die Müdigkeit als über den Wunsch.',
      family:
        'Freundschaften sind für dich oft Abenteuer: gemeinsame Pläne, Reisen, lange Nächte. Im Ziegenjahr könnten leisere Formen der Verbundenheit wichtiger werden, etwa ein Anruf ohne Anlass oder ein Besuch, wenn es jemandem nicht gut geht. In der Familie kann deine Direktheit erfrischend wirken. Sie kann aber auch verletzen, ohne dass du es merkst. Vielleicht fragst du 2027 öfter nach, wie deine Worte angekommen sind. Wer dir nahesteht, erlebt dich dann nicht nur als stark, sondern auch als aufmerksam.',
      wellbeing:
        'Pausen sind für Tiger oft eine Überwindung. Im Feuerjahr kann es helfen, Erholung zu planen wie ein Vorhaben: feste Zeiten, in denen du nicht erreichbar bist, Bewegung, die Spaß macht, statt Rekorde zu jagen, und Abende, an denen du niemanden motivieren musst.',
      mantra: '„Ich wähle, wofür ich brenne.“',
      question: 'Wem oder was gibst du gerade Energie, ohne dass etwas zu dir zurückfließt?',
    },
    rabbit: {
      relation: 'Dreier-Harmonie (Sān Hé) mit Ziege und Schwein',
      intro:
        'Hase, Ziege und Schwein bilden in der chinesischen Tradition ein Dreieck der Harmonie (Sān Hé, 亥卯未). Zusammen stehen sie für das Holz, und der Hase ist dessen Mitte. Im Jahr der Ziege bist du also in vertrauter Gesellschaft: Die Werte des Jahres, Freundlichkeit, Sinn für Schönes und Rücksicht, sind auch deine. Gleichzeitig nährt dein Holz das Feuer des Jahres. Das kann bedeuten, dass gerade deine sanften Gaben gefragt sind: vermitteln, gestalten und Räume schaffen, in denen sich andere wohlfühlen.',
      love:
        'Für die Liebe gilt das Ziegenjahr traditionell als freundliche Zeit für dein Zeichen. Statt dich darauf zu verlassen, kannst du es als Einladung nehmen, Wünsche klarer auszusprechen. Hasen weichen Konflikten gern aus, und manchmal bleibt dabei das Eigene ungesagt. 2027 könnte ein Jahr sein, in dem Harmonie nicht Schweigen bedeutet, sondern Ehrlichkeit mit Wärme. Wer allein ist, findet Begegnungen vielleicht dort, wo es schön ist: in Kursen, Ateliers, Gärten oder bei Freunden zu Hause.',
      career:
        'Im Beruf kann das Jahr kreativen und beratenden Aufgaben Rückenwind geben, im Sinn einer Stimmung, nicht eines Versprechens. Wenn du schon lange eine Idee mit dir trägst, die mit Gestaltung, Sprache oder Menschen zu tun hat, lohnt es sich, sie ernst zu nehmen. Beim Geld neigen Hasen zu Vorsicht, und das ist gut so. Die Frage ist eher, ob du deinen Wert kennst: Verhandelst du für andere besser als für dich selbst?',
      family:
        'Im Freundeskreis bist du häufig die vermittelnde Stimme, die Streit glättet und alle an einen Tisch bringt. 2027 kann diese Rolle schön und zugleich anstrengend sein. Die Dreier-Harmonie mit Ziege und Schwein lässt sich auch als Bild für deine Beziehungen lesen: Vertraute Menschen, die ähnlich empfinden, tun dir gut. Vielleicht ist es ein Jahr, um alte Freundschaften aufzufrischen oder ein Familienritual wiederzubeleben, etwa ein gemeinsames Fest, einen Spieleabend oder einen Ausflug wie früher.',
      wellbeing:
        'Weil Holz das Feuer speist, kann selbst ein harmonisches Jahr erschöpfen, wenn du überall die Stimmung hütest. Rückzugsorte sind für dich kein Luxus. Ein ruhiges Zimmer, Pflanzen, ein Morgen ohne Termine: Solche kleinen Inseln können 2027 viel tragen. Und wenn dich etwas stört, darfst du es auch in einem harmonischen Jahr aussprechen.',
      mantra: '„Harmonie beginnt mit meiner eigenen Stimme.“',
      question: 'Welchen Wunsch hast du zuletzt verschwiegen, um den Frieden zu wahren?',
    },
    dragon: {
      relation: 'Keine Zweig-Verbindung · Feuer nährt Erde',
      intro:
        'Zwischen Drache und Ziege gibt es in der klassischen Lehre der Erdzweige keine feste Verbindung, weder Harmonie noch Zusammenprall. In populären Partnerlisten gelten die beiden zwar oft als ungleiches Paar, doch für das Jahr ist eher das Element interessant: Dein Drache gehört zur Erde, und Feuer nährt Erde. Das Feuer-Ziege-Jahr kann dir also Wärme und Rückhalt geben, allerdings auf eine leise Art, die nicht zu deinem Hang zum großen Auftritt passt. Vielleicht liegt darin die Lektion: Nicht jede Kraft muss sich zeigen, um zu wirken.',
      love:
        'Drachen lieben groß, mit Glanz und Überzeugung. Die Ziege dagegen fragt nach dem Kleinen: nach dem Kaffee am Bett, dem Nachfragen, dem Erinnern. 2027 kann deine Beziehung davon profitieren, wenn du Aufmerksamkeit in Details übersetzt. Falls du dich in der Partnerschaft manchmal missverstanden fühlst, frag dich, ob deine Stärke auf andere auch einschüchternd wirken kann. Singles dürfen sich von Menschen überraschen lassen, die nicht sofort beeindrucken, aber bleiben.',
      career:
        'Im Beruf tragen dich Ehrgeiz und Ausstrahlung weit. Ein Ziegenjahr lebt jedoch eher von Kooperation als von Einzelleistungen. Das kann bedeuten, Verantwortung zu teilen, Ideen anderer groß werden zu lassen oder als Mentorin oder Mentor zu wirken. Finanziell passt die Beziehung von Feuer und Erde zu einem nüchternen Blick: Was baust du auf, das auch in fünf Jahren noch Bestand hat? Glanzvolle Abkürzungen verdienen in diesem Jahr eine zweite Prüfung.',
      family:
        'In Familie und Freundeskreis bist du oft der Mittelpunkt, um den sich vieles dreht. Das Ziegenjahr kann den Blick auf die Menschen lenken, die eher am Rand stehen: das stille Geschwister, die Freundin, die sich selten meldet, den Kollegen, der nie widerspricht. Wenn du ihnen Raum gibst, kann sich dein Kreis vertiefen, statt nur größer zu werden. Auch die Frage, wer eigentlich dich unterstützt, wenn du einmal schwach bist, darf 2027 gestellt werden.',
      wellbeing:
        'Der Drache lädt sich gern zu viel auf, weil er es kann. Wohlbefinden kann 2027 heißen, das eigene Tempo nach dem Alltag zu richten statt umgekehrt. Ein bewusst gestalteter Sonntag, ein Hobby ohne Publikum oder einfach Schlaf ohne Wecker: Solche Dinge sind für dich kleine Rebellionen.',
      mantra: '„Meine Kraft darf leise sein.“',
      question: 'Wann hast du zuletzt etwas getan, das niemand sehen musste, damit es sich gut anfühlt?',
    },
    snake: {
      relation: 'Feuer-Gruppe des Sommers (Schlange, Pferd, Ziege)',
      intro:
        'Schlange, Pferd und Ziege gehören in der chinesischen Kalenderlehre zur Jahreszeit Sommer und zur Himmelsrichtung Süden. Zusammen bilden sie die sogenannte Richtungsverbindung des Feuers (巳午未). Dein Zeichen ist selbst ein Feuerzeichen, und 2027 steht das Feuer zusätzlich im Himmelsstamm. Das ist viel Wärme auf einmal. Für dich kann sich das Jahr vertraut anfühlen, fast wie ein Heimspiel. Gerade darum lohnt es sich, wachsam zu bleiben, wann Intensität in Überhitzung kippt.',
      love:
        'Deine Anziehungskraft ist leise, aber stark. Im Feuer-Ziege-Jahr könnten Gefühle direkter an die Oberfläche kommen, als du es gewohnt bist. Schlangen beobachten lange, bevor sie sich öffnen; das Jahr lädt dich ein, Vertrauen nicht nur zu prüfen, sondern auch zu schenken. Eifersucht oder Rückzug sind oft Zeichen, dass ein Bedürfnis unausgesprochen bleibt. In einer festen Beziehung kann ein gemeinsames Vorhaben, bei dem Schönheit im Mittelpunkt steht, Nähe stiften, sei es eine Wohnung, eine Reise oder ein Garten.',
      career:
        'Beruflich liegt deine Stärke in Strategie und Tiefe. Wenn um dich herum viel Begeisterung entsteht, bist oft du es, die oder der fragt, ob der Plan trägt. Diese Rolle ist 2027 wertvoll, solange sie nicht zur ständigen Skepsis wird. Beim Geld kann das Feuerbild an Käufe aus Leidenschaft erinnern: Was willst du wirklich, und was glänzt nur im Moment? Eine kleine Wartezeit vor größeren Ausgaben passt gut zu deinem Naturell.',
      family:
        'Deine Freundschaften sind wenige, aber tief. Im Jahr der sommerlichen Feuer-Gruppe gelten Menschen im Zeichen von Pferd und Ziege traditionell als besonders verwandt mit dir. Nimm das nicht als Regel, eher als Anstoß, auf die Menschen zu achten, die dich zum Lachen bringen und aus der Reserve locken. Vielleicht ist 2027 ein gutes Jahr, um in der Familie etwas zu teilen, das du lange für dich behalten hast, oder um einen alten Groll endlich loszulassen.',
      wellbeing:
        'Wo viel Feuer ist, braucht es Kühlung: Wasser, Schatten, Stille. Als Bild für 2027 kann das heißen, bewusst kühle Gegenpole zu suchen, etwa Schwimmen, Abendspaziergänge oder Gespräche ohne Ziel. Du musst nicht jede Glut am Leben halten. Rückzug ist dabei kein Rückschritt, sondern deine Art, Kraft zu sammeln.',
      mantra: '„Ich lasse Wärme zu, ohne mich zu verbrennen.“',
      question: 'Welches Feuer in deinem Leben darf 2027 kleiner brennen, damit ein anderes Platz hat?',
    },
    horse: {
      relation: 'Sechser-Harmonie (Liù Hé) · engstes Paar der Ziege',
      intro:
        'Pferd und Ziege sind in der chinesischen Tradition ein Paar: Sie bilden eine der sechs Harmonien (Liù Hé, 午未合), die engste Verbindung zwischen zwei Tieren. Dazu kommt, dass 2026 dein eigenes Jahr war, das Jahr des Feuer-Pferdes. Am 6. Februar 2027 übergibst du sozusagen an deine Partnerin im Tierkreis. Nach einem Jahr, in dem dein Zeichen im Mittelpunkt stand, kann sich das Ziegenjahr wie ein Ausatmen anfühlen: weniger Galopp, mehr Ankommen.',
      love:
        'Für die Liebe gilt die Harmonie zwischen Pferd und Ziege traditionell als besonders günstig. Nimm das als Einladung, nicht als Versprechen. Pferde brauchen Freiheit, und die Ziege steht für Geborgenheit; 2027 kann zeigen, dass beides zusammengeht. Vielleicht werden dir ein Zuhause, eine gemeinsame Routine oder ein gegebenes Wort wichtiger als früher. Wenn du solo bist, achte auf Begegnungen, die sich ruhig und selbstverständlich anfühlen. Nicht jedes Feuer muss lodern, um zu wärmen.',
      career:
        'Beruflich kann das Jahr dir Verbündete zeigen, also Menschen, mit denen die Zusammenarbeit leichtfällt. Nutze das, um Vorhaben aus dem Pferdejahr in eine stabile Form zu bringen: Was 2026 begonnen hat, darf jetzt Wurzeln schlagen. Beim Geld kann es klug sein, nach einem bewegten Jahr Bilanz zu ziehen. Wo hat sich Tempo gelohnt, wo hat es dich etwas gekostet? Ein ruhigerer Rhythmus ist kein Stillstand.',
      family:
        'In Familie und Freundeskreis hast du 2026 vielleicht viel Aufmerksamkeit bekommen oder gebraucht. Im Ziegenjahr kann sich der Blick umdrehen: Wer hat dich durch dein eigenes Jahr begleitet, und wem möchtest du etwas zurückgeben? Ein Dankeschön, ein gemeinsamer Ausflug oder einfach Zeit können viel bedeuten. Da Pferde schnell weiterziehen, lohnt es sich, Kontakte zu pflegen, die im Trubel zu kurz gekommen sind. Gemeinsame Gewohnheiten wie ein wöchentliches Essen geben Freundschaften Halt.',
      wellbeing:
        'Nach dem eigenen Jahr, das im Volksglauben oft als unruhig gilt, darf Erholung Vorrang haben. Das Ziegenjahr mit seiner Liebe zu Schönheit und Gemütlichkeit passt zu langen Abendessen, Wanderungen ohne Ziel und Zeit mit Tieren oder Musik. Vielleicht merkst du, dass Ruhe für dich keine Pause vom Leben ist, sondern ein Teil davon. Ein Ort in der Natur, an den du regelmäßig zurückkehrst, kann dir dabei ein Anker sein.',
      mantra: '„Ich darf ankommen, ohne stehen zu bleiben.“',
      question: 'Was aus deinem Pferdejahr möchtest du 2027 pflegen, statt gleich zum Nächsten zu galoppieren?',
    },
    goat: {
      relation: 'Eigenes Jahr (Běnmìngnián) · Tai Sui',
      intro:
        '2027 ist dein Jahr, auf Chinesisch dein Běnmìngnián (本命年), das Jahr des eigenen Tierzeichens. Anders als man vermuten könnte, gilt es traditionell nicht als Glücksjahr, sondern als Jahr, in dem man Tai Sui begegnet, dem Gott des Jahres. Gemeint ist ein Jahr erhöhter Aufmerksamkeit: Was sonst im Hintergrund läuft, tritt nach vorn. Viele tragen deshalb nach altem Brauch etwas Rotes als Schutzzeichen. Wer 1967 geboren ist, erlebt zudem die Rückkehr der Feuer-Ziege nach genau sechzig Jahren und damit den Abschluss eines vollen Kreislaufs.',
      love:
        'In der Liebe kann dein eigenes Jahr den Blick nach innen richten. Ziegen sind fürsorglich und spüren Stimmungen sofort. 2027 lädt dazu ein, die eigenen Bedürfnisse mit der gleichen Feinfühligkeit wahrzunehmen. Was brauchst du, um dich geborgen zu fühlen, und sagst du es auch? In einer Partnerschaft kann ein ehrliches Gespräch über Erwartungen Druck herausnehmen. Wenn du allein bist, darfst du dir Zeit lassen: Das Jahr wirkt eher wie ein Spiegel als wie ein Schaufenster.',
      career:
        'Beruflich können Themen sichtbar werden, die schon lange da sind: Unterforderung, zu viel Last oder der Wunsch nach kreativerer Arbeit. Statt alles gleichzeitig zu ändern, kann es helfen, ein einziges Feld bewusst anzugehen. Das Feuer des Jahres nährt deine Erde und kann dir Mut für eigene Ideen machen. Beim Geld bist du großzügig, besonders zu anderen. Im eigenen Jahr lohnt die Frage, ob deine Großzügigkeit dich selbst einschließt.',
      family:
        'Im eigenen Jahr kann die Familie besonders wichtig werden, als Halt oder als Spiegel alter Muster. Vielleicht kommen Erinnerungen an frühere Ziegenjahre hoch: 2015, 2003, 1991 oder 1979. Was hat sich seitdem verändert? Freundschaften, in denen du nicht immer nur gibst, verdienen 2027 deine Aufmerksamkeit. Nach altem Brauch schenken Angehörige im Běnmìngnián gern etwas Rotes. Auch ohne Brauch kann es schön sein, dich von Menschen, die dich lieben, beschenken zu lassen.',
      wellbeing:
        'Im Běnmìngnián geht es traditionell darum, behutsam mit sich umzugehen. Das kann ganz praktisch heißen: weniger Zusagen, mehr Ruhe, Orte, an denen du dich wohl und sicher fühlst. Dein feines Gespür ist eine Gabe. Es braucht nur auch einen Ort, an dem es ausruhen kann.',
      mantra: '„Ich kehre zu mir zurück und beginne neu.“',
      question: 'Was soll dein nächster Zwölfjahreskreis mitnehmen, und was darf in diesem zurückbleiben?',
    },
    monkey: {
      relation: 'Nachbar im Tierkreis · Feuer formt Metall',
      intro:
        'Der Affe folgt im Tierkreis direkt auf die Ziege; eine klassische Harmonie oder einen Zusammenprall gibt es zwischen den beiden jedoch nicht. Die Spannung liegt im Element: Dein Affe gehört zum Metall, und Feuer schmilzt und formt Metall. Im Jahr der Feuer-Ziege kannst du dich deshalb stärker gefordert fühlen als sonst. Doch Feuer ist auch das, was in der Schmiede aus rohem Metall ein Werkzeug macht. 2027 kann ein Jahr sein, in dem deine Begabungen eine klarere Form bekommen.',
      love:
        'In der Liebe bringst du Witz, Neugier und Abwechslung mit. Die Ziege wünscht sich dagegen Beständigkeit und emotionale Tiefe. Vielleicht spürst du 2027 stärker, wo dir Humor hilft, Nähe auszuweichen. Ein Gespräch, in dem du nicht pointiert sein musst, kann eine Beziehung mehr verändern als jede Überraschung. Als Single kann es spannend sein, Menschen kennenzulernen, die dich nicht wegen deiner Unterhaltsamkeit mögen, sondern wegen deiner Verletzlichkeit.',
      career:
        'Beruflich bist du schnell, erfinderisch und vielseitig. Druck von außen, etwa neue Anforderungen, strengere Strukturen oder kritische Rückmeldungen, kann sich im Feuerjahr wie Hitze anfühlen. Statt dagegen anzuarbeiten, kannst du fragen, welche Fähigkeit dabei gerade geschärft wird. Beim Geld neigen Affen zu cleveren Ideen; ein Ziegenjahr erinnert daran, dass Verlässlichkeit oft mehr bringt als Raffinesse. Eine einfache, ehrliche Rechnung ist kein Zeichen mangelnder Fantasie.',
      family:
        'Mit Freunden bist du gern unterwegs, und dein Kreis ist oft groß und bunt. Im Ziegenjahr kann es sich lohnen, ein paar dieser Verbindungen zu vertiefen, statt neue zu sammeln. In der Familie bist du vielleicht die Person, die Spannungen mit Humor auflöst. Achte dabei darauf, ob ein Witz manchmal ein ernstes Gespräch ersetzt, das eigentlich fällig wäre. Ein ehrliches Wort zur richtigen Zeit kann 2027 mehr Nähe schaffen als die beste Pointe.',
      wellbeing:
        'Metall, das zu lange im Feuer liegt, verliert seine Spannkraft. Gönn dir 2027 Phasen, in denen du nicht reagieren musst: Zeiten ohne Handy, Spiele ohne Gewinner, Bewegung an der frischen Luft. Dein Geist erholt sich, wenn er einmal nicht der klügste im Raum sein muss. Auch Langeweile darf sein. Oft entstehen gerade in leeren Stunden, ohne Plan und ohne Publikum, deine besten Einfälle.',
      mantra: '„Was mich fordert, gibt mir Form.“',
      question: 'Welche deiner vielen Fähigkeiten verdient es, 2027 wirklich vertieft zu werden?',
    },
    rooster: {
      relation: 'Keine Zweig-Verbindung · Yin-Feuer auf Yin-Metall',
      intro:
        'Zwischen Hahn und Ziege besteht in der Lehre der Erdzweige keine direkte Verbindung. Von den Elementen her trifft 2027 jedoch Yin-Feuer auf dein Yin-Metall: eine feine, beständige Hitze, die nicht explodiert, aber auch nicht nachlässt. Man kann sich das wie eine Kerze vorstellen, die ein Silberstück langsam erwärmt. Für dich, der du gern alles im Griff hast, kann das Jahr zur Übung in Gelassenheit werden. Nicht jede Unebenheit muss poliert werden, damit etwas glänzt.',
      love:
        'Hähne zeigen Zuneigung oft, indem sie verbessern: Ratschläge, Organisation, ein kritischer Blick. Im Ziegenjahr kann es sich lohnen, Liebe stärker als Annehmen zu verstehen. Was magst du an deinem Gegenüber gerade wegen seiner Unvollkommenheit? Ein Kompliment ohne „aber“ kann 2027 viel bewegen. Bist du allein, lohnt der Blick auf deine innere Checkliste. Vielleicht steht die passende Person gar nicht darauf.',
      career:
        'Beruflich bist du gründlich, präzise und zuverlässig. Wenn 2027 mehr Flexibilität, Improvisation oder Rücksicht auf Stimmungen verlangt wird, kann dich das reizen. Gleichzeitig ist deine Genauigkeit in einem weichen Jahr umso wertvoller, wenn du sie freundlich einbringst. Beim Geld planst du meist sorgfältig. Die Frage des Jahres könnte sein, ob du dir auch Freude einplanst: etwas Schönes, das keinen Zweck erfüllen muss.',
      family:
        'In der Familie übernimmst du oft Verantwortung für Abläufe, Termine und Ordnung. Das ist wertvoll, kann aber dazu führen, dass andere sich bevormundet fühlen. Das Ziegenjahr lädt dazu ein, ab und zu die Zügel abzugeben und zu beobachten, was geschieht, wenn etwas anders gemacht wird als von dir geplant. Freundschaften mit kreativen, unkonventionellen Menschen können dich 2027 auflockern. Vielleicht entdeckst du dabei eine verspielte Seite, die im Alltag wenig Platz bekommt.',
      wellbeing:
        'Langsamer Druck zeigt sich oft spät. Achte 2027 auf leise Zeichen von Anspannung, etwa wenn dich Kleinigkeiten mehr ärgern als sonst. Ein Ritual am Morgen, das nur dir gehört, kann dir helfen, den Tag nicht schon im Kampfmodus zu beginnen. Auch Schönheit kann ausgleichen: ein Blumenstrauß ohne Anlass, ein Konzert, ein Tisch, der nicht der Arbeit dient. Das Ziegenjahr erinnert dich daran, dass Sinnlichkeit keine verlorene Zeit ist.',
      mantra: '„Gut genug ist manchmal genau richtig.“',
      question: 'Wo könntest du 2027 etwas loslassen, das nicht perfekt ist und trotzdem gut?',
    },
    dog: {
      relation: 'Bestrafung (Xíng) und Bruch (Pò) · Erde',
      intro:
        'Hund und Ziege verbindet in der klassischen Lehre eine doppelte Spannung. Sie gehören zur sogenannten Bestrafung zwischen Büffel, Ziege und Hund (丑未戌, in der Tradition „Strafe des Machtmissbrauchs“ genannt), und sie bilden zusätzlich einen Bruch (Pò, 戌未破). Hinter den strengen Begriffen steckt ein einfaches Thema: Pflicht, Loyalität und fehlende Anerkennung. 2027 kann dich einladen, genauer hinzusehen, wo du viel gibst und wenig zurückbekommst, und ob du das eigentlich so willst. Dein Hund gehört zur Erde, und das Feuer des Jahres nährt sie.',
      love:
        'Du bist treu und beschützend. Gerade deshalb kann es in einem Ziegenjahr kränken, wenn Zuneigung nicht so zurückkommt, wie du sie gibst. Statt still Buch zu führen, kann ein offenes Wort helfen: Was wünschst du dir konkret? Vielleicht merkst du dabei, dass dein Gegenüber Liebe einfach anders ausdrückt. Wenn du allein bist, darfst du dich fragen, ob du Menschen anziehst, die deine Fürsorge brauchen, statt solche, die sie erwidern.',
      career:
        'Beruflich setzt du dich für Gerechtigkeit und Qualität ein. Wenn 2027 Entscheidungen fallen, die du unfair findest, kann das deinen Gerechtigkeitssinn stark ansprechen. Die Kunst des Jahres liegt darin, Haltung zu zeigen, ohne dich in jedem Konflikt aufzureiben. Wähle deine Kämpfe. Beim Geld kann es helfen, Abmachungen schriftlich festzuhalten, nicht aus Misstrauen, sondern damit Loyalität auf Klarheit stehen kann.',
      family:
        'Familie und Freunde sind dir heilig. Gerade darum kann es schmerzen, wenn du dich 2027 in einer Rolle wiederfindest, die du nicht gewählt hast: als Vermittler, Beschützerin oder Retter. Die alte Lehre der Bestrafung zwischen Büffel, Ziege und Hund lässt sich als Hinweis lesen, Loyalität nicht mit Selbstaufgabe zu verwechseln. Wer dich wirklich mag, versteht auch ein Nein. Vielleicht ist es ein Jahr, um mit Nahestehenden neue Abmachungen zu finden, die für alle tragbar sind.',
      wellbeing:
        'Wer ständig wacht, findet schwer Ruhe. Erlaube dir 2027 bewusste Zeiten, in denen du für niemanden zuständig bist. Lange Spaziergänge, ein Abend mit alten Freunden, bei denen du nichts beweisen musst, oder ein Tag ohne Nachrichten können dir das Gefühl zurückgeben, selbst getragen zu werden. Auch Gerechtigkeit dir selbst gegenüber gehört dazu: die gleiche Nachsicht, die du anderen so selbstverständlich schenkst.',
      mantra: '„Ich gebe aus Liebe, nicht aus Pflicht.“',
      question: 'Wo wartest du auf Dank, den du dir eigentlich selbst geben könntest?',
    },
    pig: {
      relation: 'Dreier-Harmonie (Sān Hé) · Wasser trifft Feuer',
      intro:
        'Schwein, Hase und Ziege bilden in der chinesischen Tradition das Dreieck der Holz-Harmonie (Sān Hé, 亥卯未). Das Schwein eröffnet dieses Dreieck, die Ziege schließt es ab. Im Jahr der Ziege stehst du also in einer verwandtschaftlichen Beziehung zum Jahr. Bei den Elementen gibt es aber eine interessante Reibung: Dein Schwein gehört zum Wasser, das Jahr zum Feuer. Harmonie und Spannung zugleich können 2027 zu einem Jahr machen, in dem du Nähe und Abgrenzung neu austarierst.',
      love:
        'Du bist herzlich, großzügig und genießt das Leben gern zu zweit. Das Ziegenjahr teilt deine Freude an Genuss und Gemütlichkeit, und so kann die Liebe 2027 sinnlich und warm werden. Gleichzeitig erinnert das Bild von Wasser und Feuer daran, dass zwei Menschen unterschiedliche Temperaturen haben dürfen. Wenn du dich anpasst, um Harmonie zu bewahren, frag dich, ob dein eigener Rhythmus noch Platz hat. Singles finden Verbindungen vielleicht dort, wo gemeinsam gegessen, gelacht oder gefeiert wird.',
      career:
        'Beruflich kann das Jahr eine gute Atmosphäre für Teamarbeit, Gastfreundschaft, Pflege oder kreative Projekte schaffen. Deine Gutmütigkeit ist ein Gewinn, kann aber dazu führen, dass du mehr übernimmst, als vereinbart war. Beim Geld bist du gern freigebig. Eine einfache Grenze, etwa ein fester Betrag für Geschenke und Einladungen, kann Freude und Übersicht zugleich ermöglichen. Große Versprechen anderer darfst du in Ruhe prüfen.',
      family:
        'Gastfreundschaft ist eine deiner schönsten Seiten. 2027 könnte dein Zuhause ein Treffpunkt für Familie und Freunde werden, und das passt gut zur geselligen Stimmung des Ziegenjahres. Achte nur darauf, dass Geben und Nehmen im Gleichgewicht bleiben. Die Harmonie mit Hase und Ziege kann sich auch darin zeigen, dass dir Menschen dieser Zeichen besonders nahe sind. Nimm das als freundlichen Gedanken, nicht als Regel: Entscheidend ist, wer dir guttut.',
      wellbeing:
        'Wasser kann Feuer löschen oder sich von ihm wärmen lassen. Für dein Wohlbefinden 2027 kann dieses Bild bedeuten, bewusst zu wählen, was dich wärmt und was dich auslaugt. Genuss ist für dich eine Kraftquelle; Ausgleich findest du vielleicht in Bewegung am Wasser oder in stillen Stunden, die niemand plant. Ein Abend allein mit einem guten Buch kann für dich genauso nährend sein wie ein volles Haus.',
      mantra: '„Ich darf genießen und Grenzen haben.“',
      question: 'Welche Einladung möchtest du 2027 annehmen, und welche darfst du freundlich ablehnen?',
    },
  },
}

const TEXTS: Partial<Record<Language, Chinese2027Texts>> = { de: DE, en: EN, es: ES, fr: FR, it: IT, tr: TR }

/** The 2027 texts of a language, or null where there are none. */
export function chineseHoroscope2027(locale: Language): Chinese2027Texts | null {
  return TEXTS[locale] ?? null
}
