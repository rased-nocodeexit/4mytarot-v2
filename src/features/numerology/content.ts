/**
 * Lebenszahl-Rechner (/de/lebenszahl-berechnen/), German only (keyword research 2026-12,
 * idea 8). All copy of the page and the twelve number texts. Pure module (no React), checked
 * by content.test.ts: every number has every part, 180-260 words, no shared sentences.
 *
 * The texts describe tendencies and questions for reflection, never facts or predictions;
 * the limits section says plainly that numerology is a symbolic system, not a science.
 */
import type { LifePathNumber } from '@core/utils/lifePath'

export interface LifePathText {
  number: LifePathNumber
  /** Short theme, shown with the result and in the overview. */
  name: string
  keywords: [string, string, string]
  essence: string
  strengths: string
  shadows: string
  love: string
  work: string
  /** One question for reflection. */
  question: string
}

export const LIFE_PATH_TEXTS: readonly LifePathText[] = [
  {
    number: 1,
    name: 'Aufbruch und Eigenständigkeit',
    keywords: ['Mut', 'Wille', 'Neubeginn'],
    essence:
      'Die 1 ist die Zahl des Anfangs. Mit der Lebenszahl 1 suchst du deinen eigenen Weg und tust dich schwer damit, einfach mitzulaufen. Viele Menschen mit dieser Zahl erleben früh, dass sie Entscheidungen selbst treffen wollen – auch dann, wenn ein bewährter Weg bequemer wäre. Die Numerologie verbindet die 1 mit Willenskraft, Mut und dem Impuls, etwas in Gang zu setzen.',
    strengths:
      'Du kannst dich entscheiden, während andere noch abwägen. Du übernimmst Verantwortung, ohne lange um Erlaubnis zu fragen, und gibst Projekten den ersten Schub. Rückschläge nimmst du oft als Ansporn, es beim nächsten Mal anders zu versuchen.',
    shadows:
      'Die Kehrseite der Eigenständigkeit ist Ungeduld. Hilfe anzunehmen kann sich wie Schwäche anfühlen, und wer anders denkt, wirkt schnell wie ein Bremsklotz. Manchmal steckt hinter dem Alleingang auch die Angst, von jemandem abhängig zu sein.',
    love:
      'In Beziehungen brauchst du Raum für eigene Pläne und ein Gegenüber, das selbst Profil hat. Nähe entsteht für dich eher über gemeinsame Vorhaben als über ständiges Abstimmen. Dein Lernfeld: zuhören, bevor du die Lösung schon zu kennen glaubst.',
    work:
      'Selbstständigkeit, Gründen, Führungsrollen oder Aufgaben, in denen du Neues aufbauen darfst, liegen der 1 nahe. Starre Hierarchien ohne Gestaltungsspielraum zehren dagegen an deiner Energie.',
    question: 'Wo gehst du gerade allein, obwohl dir ein Mitstreiter guttun würde?',
  },
  {
    number: 2,
    name: 'Verbindung und Feingefühl',
    keywords: ['Empathie', 'Ausgleich', 'Zusammenarbeit'],
    essence:
      'Die 2 steht für das Paar, den Dialog und das Gleichgewicht zwischen zwei Polen. Mit der Lebenszahl 2 nimmst du Stimmungen wahr, bevor jemand sie ausspricht, und spürst, was eine Gruppe gerade braucht. Du wirkst oft im Hintergrund – dort aber mit erstaunlichem Einfluss, weil Menschen dir vertrauen und sich bei dir gehört fühlen.',
    strengths:
      'Takt, Geduld und diplomatisches Geschick. Du kannst vermitteln, Gegensätze zusammenbringen und Details sehen, die anderen entgehen. Kooperation ist für dich keine Pflicht, sondern ein Talent, das ganze Teams trägt.',
    shadows:
      'Weil du Harmonie schätzt, schluckst du Ärger leicht herunter und sagst Ja, wo du Nein meinst. Kritik trifft dich tief, und eigene Bedürfnisse rutschen nach hinten, bis die Erschöpfung sie zurückholt.',
    love:
      'Partnerschaft ist für die 2 ein zentrales Lebensthema. Du gibst viel Zuwendung und wünschst dir Verlässlichkeit und Zärtlichkeit zurück. Wachsen kannst du, wenn du Konflikte nicht als Gefahr für die Beziehung siehst, sondern als Teil echter Nähe.',
    work:
      'Beratung, Pflege und Begleitung, Teamarbeit, Assistenz, Mediation oder Musik: Überall, wo Zusammenspiel zählt, kommt deine Stärke zur Geltung. Ellenbogenkulturen kosten dich dagegen viel Kraft, und du merkst oft erst spät, wie sehr.',
    question: 'Welches Nein schiebst du gerade auf, um den Frieden zu wahren?',
  },
  {
    number: 3,
    name: 'Ausdruck und Lebensfreude',
    keywords: ['Kreativität', 'Sprache', 'Leichtigkeit'],
    essence:
      'Die 3 ist die Zahl des Ausdrucks. Mit der Lebenszahl 3 willst du mitteilen, was in dir vorgeht – in Worten, Bildern, Musik oder einfach im Gespräch am Küchentisch. Du bringst Leichtigkeit in Räume und findest oft einen humorvollen Blick auf Dinge, die andere bedrücken.',
    strengths:
      'Kreativität, Sprachgefühl und Begeisterungsfähigkeit. Du kannst Menschen für eine Idee gewinnen und Kontakte knüpfen, ohne dich zu verbiegen. Optimismus ist für dich eine Haltung, keine Pose.',
    shadows:
      'Die 3 verzettelt sich leicht: zu viele Ideen, zu wenig Abschluss. Wo es schwer wird, lenkst du mit einem Witz ab oder ziehst zum nächsten Thema weiter. Auch die Abhängigkeit von Applaus kann zur Falle werden.',
    love:
      'Du verliebst dich gern und zeigst Zuneigung offen. Eine Beziehung blüht für dich, wenn gelacht, geredet und gemeinsam erlebt wird. Herausfordernd sind Phasen der Routine – und der Mut, auch über Verletzlichkeit zu sprechen statt nur über die schönen Momente.',
    work:
      'Schreiben, Gestalten, Unterrichten, Marketing, Bühne oder alles mit viel Publikumskontakt passt zur 3. Gut tut dir ein Rahmen, der dir hilft, deine Ideen auch zu Ende zu bringen – etwa feste Abgabetermine oder ein Gegenüber, das nachfragt.',
    question: 'Welches angefangene Projekt verdient es, dass du es diesmal fertigstellst?',
  },
  {
    number: 4,
    name: 'Struktur und Beständigkeit',
    keywords: ['Verlässlichkeit', 'Ordnung', 'Ausdauer'],
    essence:
      'Die 4 erinnert an die vier Ecken eines Fundaments. Mit der Lebenszahl 4 willst du etwas bauen, das hält. Du schätzt klare Abläufe, verlässliche Zusagen und Ergebnisse, die man anfassen kann. Wo andere träumen, fragst du nach dem nächsten konkreten Schritt – und gehst ihn dann auch.',
    strengths:
      'Ausdauer, Ordnung und Gründlichkeit. Du hältst durch, wenn die erste Begeisterung verflogen ist, und bist die Person, auf die man sich verlassen kann. Komplexes zerlegst du in machbare Teile.',
    shadows:
      'Sicherheit kann zur Starrheit werden. Veränderungen lösen bei dir eher Widerstand als Neugier aus, und der Anspruch an dich selbst kippt leicht in Perfektionismus. Pausen fühlen sich dann wie verlorene Zeit an.',
    love:
      'Du zeigst Liebe durch Taten: da sein, Dinge regeln, ein Zuhause schaffen. Treue und Verbindlichkeit sind dir wichtig. Dein Lernfeld ist, auch Gefühle in Worte zu fassen und Spontaneität zuzulassen, ohne dass alles geplant sein muss.',
    work:
      'Handwerk, Technik, Verwaltung, Finanzen, Bau, Logistik oder Qualitätssicherung entsprechen der 4. Du blühst auf, wo Sorgfalt geschätzt wird, Ergebnisse sichtbar sind und niemand von dir verlangt, ständig zu improvisieren.',
    question: 'Welche Regel, die du dir selbst gesetzt hast, dient dir heute nicht mehr?',
  },
  {
    number: 5,
    name: 'Freiheit und Wandel',
    keywords: ['Neugier', 'Bewegung', 'Abenteuer'],
    essence:
      'Die 5 steht in der Mitte der Zahlen von 1 bis 9 und gilt als Zahl der Bewegung. Mit der Lebenszahl 5 bist du neugierig auf alles, was du noch nicht kennst: Orte, Menschen, Ideen. Stillstand macht dich unruhig, Abwechslung dagegen lebendig. Du lernst am liebsten, indem du ausprobierst.',
    strengths:
      'Anpassungsfähigkeit, Mut zum Risiko und ein wacher Geist. Du findest dich schnell in neuen Situationen zurecht, kommst mit den unterschiedlichsten Menschen ins Gespräch und erkennst Chancen früh.',
    shadows:
      'Freiheit kann zur Flucht werden: vor Verpflichtungen, vor Langeweile, vor unbequemen Gefühlen. Rastlosigkeit und der Hang zum Übermaß – beim Feiern, Einkaufen oder Arbeiten – sind die typischen Stolpersteine der 5.',
    love:
      'Du brauchst eine Beziehung, die atmen kann. Eifersucht und Kontrolle ersticken deine Zuneigung, gemeinsames Entdecken nährt sie. Eine Lernaufgabe ist, Bindung nicht als Käfig zu erleben, sondern als sicheren Ort, von dem aus du losziehen kannst.',
    work:
      'Reisen, Verkauf, Medien, Journalismus, Events, Sprachen oder projektbasierte Arbeit passen zur 5. Ein Job ohne Spielraum fühlt sich für dich schnell zu eng an. Gut tut dir eine Aufgabe, bei der kein Tag dem anderen gleicht, die dich aber an ein klares Ziel bindet.',
    question: 'Wovor läufst du davon, wenn du dich nach Abwechslung sehnst?',
  },
  {
    number: 6,
    name: 'Verantwortung und Fürsorge',
    keywords: ['Fürsorge', 'Harmonie', 'Gerechtigkeit'],
    essence:
      'Die 6 ist die Zahl der Fürsorge und der Harmonie im Zusammenleben. Mit der Lebenszahl 6 fühlst du dich für das Wohl anderer zuständig – für Familie, Freundeskreis, Team oder Nachbarschaft. Schönheit, Gerechtigkeit und ein stimmiges Zuhause sind dir wichtiger, als du vielleicht zugibst.',
    strengths:
      'Hilfsbereitschaft, Verlässlichkeit und ein Sinn für Ausgleich. Menschen kommen mit ihren Sorgen zu dir, weil du zuhörst und Lösungen anbietest. Du hast außerdem ein feines Gespür für Ästhetik und Atmosphäre.',
    shadows:
      'Fürsorge kann übergriffig werden: Du weißt manchmal besser, was andere brauchen, als diese selbst. Hohe Ideale führen zu Enttäuschungen, und wer immer gibt, fühlt sich irgendwann ausgenutzt, ohne es auszusprechen.',
    love:
      'Die 6 sucht eine tiefe, verbindliche Partnerschaft und investiert viel in Familie und ein gemeinsames Heim. Wachsen kannst du, wenn du Liebe annimmst, ohne sie dir verdienen zu müssen, und dem anderen zutraust, eigene Fehler zu machen.',
    work:
      'Pädagogik, Gesundheitswesen, Sozialarbeit, Gastronomie, Innenarchitektur oder Beratung liegen der 6 nahe. Wichtig ist dir, dass deine Arbeit Menschen spürbar etwas bringt. Achte darauf, dass du dabei nicht alle Lücken füllst, die andere offen lassen.',
    question: 'Wem nimmst du gerade etwas ab, das er oder sie selbst tragen könnte?',
  },
  {
    number: 7,
    name: 'Erkenntnis und Innenschau',
    keywords: ['Tiefgang', 'Analyse', 'Rückzug'],
    essence:
      'Die 7 gilt als Zahl der Suche nach dem, was hinter den Dingen liegt. Mit der Lebenszahl 7 gibst du dich selten mit der ersten Antwort zufrieden. Du denkst nach, beobachtest, liest, forschst – und brauchst Zeiten des Rückzugs, um deine Gedanken zu ordnen. Stille ist für dich keine Leere, sondern eine Quelle.',
    strengths:
      'Analytische Schärfe, Tiefgang und eine Intuition, die sich auf Wissen stützt. Du erkennst Muster, stellst die richtigen Fragen und lässt dich von Moden wenig beeindrucken. Deine Meinung hat Gewicht, weil sie durchdacht ist.',
    shadows:
      'Der Rückzug kann zur Isolation werden, kritisches Denken zu Misstrauen. Gefühle zerdenkst du lieber, als sie zu zeigen, und auf andere wirkst du dann distanziert oder unnahbar.',
    love:
      'Du öffnest dich langsam und nur Menschen, denen du vertraust. Eine Beziehung braucht für dich gute Gespräche und das Recht auf Alleinsein. Dein Lernfeld: Nähe zuzulassen, bevor du alles verstanden hast.',
    work:
      'Forschung, Wissenschaft, Informatik, Analyse, Psychologie, Philosophie oder spezialisiertes Handwerk passen zur 7. Du arbeitest am besten mit Ruhe, Freiraum und einem Thema, in das du tief eintauchen kannst.',
    question: 'Welche Frage stellst du dir seit Langem – und wem könntest du sie einmal laut stellen?',
  },
  {
    number: 8,
    name: 'Kraft und Gestaltung',
    keywords: ['Durchsetzung', 'Erfolg', 'Verantwortung'],
    essence:
      'Die 8 verbindet die Welt der Ideen mit der Welt der Ergebnisse. Mit der Lebenszahl 8 willst du etwas bewirken, das sichtbar ist und Bestand hat. Themen wie Erfolg, Einfluss, Geld und Anerkennung begleiten dich – nicht unbedingt, weil du sie suchst, sondern weil du lernst, verantwortungsvoll mit ihnen umzugehen.',
    strengths:
      'Durchsetzungsvermögen, Organisationstalent und ein realistischer Blick auf Möglichkeiten. Du kannst Ressourcen bündeln, Menschen führen und Projekte durch schwierige Phasen tragen. Druck macht dich eher klarer als nervös.',
    shadows:
      'Die 8 misst sich leicht an Leistung und Status. Kontrolle wird dann wichtiger als Vertrauen, Arbeit wichtiger als Erholung. Rückschläge können dein Selbstwertgefühl stärker treffen, als du nach außen zeigst.',
    love:
      'In der Liebe bist du loyal und beschützend und willst einer Partnerschaft Sicherheit bieten. Achte darauf, dass die Beziehung kein weiteres Projekt wird, das du managst. Nähe wächst, wenn du auch Schwäche zeigen darfst und dein Gegenüber dich einmal ohne Rüstung erlebt.',
    work:
      'Unternehmertum, Management, Recht, Finanzwesen, Immobilien oder Politik entsprechen der 8. Du brauchst Verantwortung und Entscheidungsspielraum – und ein Ziel, das größer ist als der Gewinn allein. Fairness gegenüber den Menschen, die mit dir arbeiten, ist dabei dein eigentlicher Prüfstein.',
    question: 'Woran misst du deinen Wert, wenn niemand deine Ergebnisse sieht?',
  },
  {
    number: 9,
    name: 'Mitgefühl und Weite',
    keywords: ['Großzügigkeit', 'Idealismus', 'Loslassen'],
    essence:
      'Die 9 schließt den Kreis der einstelligen Zahlen und trägt etwas von allen in sich. Mit der Lebenszahl 9 denkst du über den eigenen Tellerrand hinaus: Gerechtigkeit, andere Kulturen und das größere Ganze beschäftigen dich. Viele Menschen mit der 9 erleben ihr Leben als Abfolge von Abschlüssen, aus denen etwas Neues wachsen darf.',
    strengths:
      'Großzügigkeit, Toleranz und ein weites Herz. Du kannst Menschen inspirieren, deinen Idealen folgen und loslassen, wo andere festhalten. Kunst und Spiritualität sprechen dich oft besonders an.',
    shadows:
      'Das große Ganze kann das Naheliegende verdrängen: Du kümmerst dich um die Welt und vergisst dich selbst. Enttäuschte Ideale machen bitter, und Abschiede fallen dir schwerer, als es von außen wirkt.',
    love:
      'Du liebst großherzig und verzeihst viel. Manchmal suchst du in einer Beziehung eine Mission oder willst jemanden retten, statt dem Menschen auf Augenhöhe zu begegnen. Erfüllend wird Partnerschaft, wenn auch du nehmen darfst.',
    work:
      'Soziale und humanitäre Arbeit, Kunst, Lehre, Medizin, internationale Organisationen oder Nachhaltigkeit passen zur 9. Sinn ist für dich mindestens so wichtig wie der Lohn. Wo du spürst, dass deine Arbeit über dich hinaus wirkt, findest du erstaunlich viel Ausdauer.',
    question: 'Was darfst du abschließen, damit Platz für Neues entsteht?',
  },
  {
    number: 11,
    name: 'Intuition und Inspiration',
    keywords: ['Eingebung', 'Sensibilität', 'Vision'],
    essence:
      'Die 11 ist die erste Meisterzahl. Sie trägt die doppelte 1 in sich – Eigenwille und Aufbruch – und reduziert sich zur 2, der Zahl des Feingefühls. Mit der Lebenszahl 11 nimmst du viel wahr, oft mehr, als dir lieb ist. Numerologen beschreiben die 11 als Zahl der Eingebung: Ideen kommen dir manchmal wie aus dem Nichts, und andere spüren, dass du etwas ansprichst, das über das Alltägliche hinausgeht.',
    strengths:
      'Intuition, Inspirationskraft und Empathie. Du kannst Menschen ermutigen und Visionen formulieren, die anderen Orientierung geben. Oft verstehst du Zusammenhänge, bevor du sie erklären kannst.',
    shadows:
      'Die hohe Empfindsamkeit kostet Kraft. Nervosität, Selbstzweifel und das Gefühl, den eigenen Ansprüchen nie zu genügen, gehören zu den typischen Themen. Viele Menschen mit der 11 leben lange vor allem die 2 – und das ist kein Mangel, sondern ein Weg.',
    love:
      'Du suchst Seelenverwandtschaft und tiefen Austausch. Ein Gegenüber, das deine Sensibilität nicht belächelt und dir Ruhe schenkt, ist für dich wertvoller als jede Aufregung.',
    work:
      'Beratung, Coaching, Kunst, Lehre, Gesundheitsberufe, Seelsorge oder alles, was Menschen inspiriert, entspricht der 11. Wichtig sind Rückzugsorte, damit die Reizflut nicht überhandnimmt.',
    question: 'Welcher leisen Ahnung hast du zuletzt nicht getraut – und was wäre, wenn sie stimmt?',
  },
  {
    number: 22,
    name: 'Visionen in die Welt bringen',
    keywords: ['Weitblick', 'Aufbau', 'Wirkung'],
    essence:
      'Die 22 gilt als die stärkste der drei Meisterzahlen und wird oft „Baumeisterzahl“ genannt. Sie verbindet die Intuition der 11 mit der Bodenhaftung der 4, auf die sie sich reduziert. Mit der Lebenszahl 22 hast du nicht nur große Ideen, sondern auch das Zeug, sie Stein für Stein umzusetzen. Es geht dabei weniger um persönlichen Ruhm als um etwas, das vielen Menschen dient.',
    strengths:
      'Weitblick, Planungsgeschick und Ausdauer. Du kannst Visionen in Strukturen übersetzen, Teams zusammenführen und in Jahrzehnten statt in Quartalen denken.',
    shadows:
      'Der Anspruch, Großes zu leisten, kann lähmen. Manche mit der 22 fühlen sich überfordert und ziehen sich ins Sichere der 4 zurück, andere arbeiten bis zur Erschöpfung. Kontrolle abzugeben fällt dir schwer, und Fehler anderer nimmst du schnell persönlich.',
    love:
      'Du suchst eine Partnerschaft, die trägt und mitwächst – ein Team, das gemeinsam etwas aufbaut. Achte darauf, dass neben den großen Plänen genug Zeit für Zärtlichkeit, Spiel und Leichtigkeit bleibt.',
    work:
      'Architektur, Ingenieurwesen, Unternehmensgründung, Stiftungen, Politik oder Organisationen mit gesellschaftlichem Auftrag liegen der 22 nahe. Du brauchst Projekte, deren Wirkung du in Jahren misst, und Menschen, denen du Verantwortung anvertrauen kannst.',
    question: 'Welcher kleine, konkrete Schritt würde deine große Idee heute ein Stück wirklicher machen?',
  },
  {
    number: 33,
    name: 'Hingabe, die trägt',
    keywords: ['Hingabe', 'Lehren', 'Heilsame Zuwendung'],
    essence:
      'Die 33 ist die seltenste Meisterzahl: Mit diesem Rechenweg ergibt sie sich für weniger als ein Prozent der Geburtsdaten seit 1900. Sie reduziert sich zur 6, der Zahl der Fürsorge, und trägt die Kreativität der 3 in doppelter Form. Numerologen nennen sie die Zahl des Lehrers oder der bedingungslosen Zuwendung. Mit der Lebenszahl 33 spürst du ein starkes Bedürfnis, für andere da zu sein und Leid zu lindern – oft schon in jungen Jahren.',
    strengths:
      'Mitgefühl, Geduld, Kreativität und die Fähigkeit, Menschen in schweren Zeiten Halt zu geben. Du kannst Wissen warmherzig weitergeben und Gemeinschaften zusammenhalten.',
    shadows:
      'Die Gefahr der 33 ist Selbstaufopferung: Du stellst eigene Bedürfnisse so lange zurück, bis Körper oder Seele Grenzen setzen. Hohe Ideale können in Schuldgefühle kippen, wenn du nicht allen helfen kannst.',
    love:
      'Du liebst hingebungsvoll und mit großem Verständnis. Gesund bleibt eine Beziehung, wenn sie nicht zur Rettungsmission wird und du dich selbst ebenso umsorgen lässt, wie du andere umsorgst.',
    work:
      'Lehre, Pädagogik, Pflege, Therapie, Seelsorge, soziale Projekte und künstlerische Arbeit, die Menschen berührt, entsprechen der 33. Klare Arbeitszeiten und eigene Rituale der Erholung sind für dich kein Luxus, sondern Voraussetzung.',
    question: 'Wer kümmert sich um dich, wenn du dich um alle anderen kümmerst?',
  },
]

export const lifePathText = (n: number): LifePathText => {
  const text = LIFE_PATH_TEXTS.find((t) => t.number === n)
  if (!text) throw new RangeError(`no text for life path number ${n}`)
  return text
}

/** Anchor of a number's section: #lebenszahl-7, #lebenszahl-11. */
export const lifePathAnchor = (n: number) => `lebenszahl-${n}`

/** Heading of a number's section; also the query people type ("lebenszahl 7 bedeutung"). */
export const lifePathHeading = (n: number) => `Lebenszahl ${n}: Bedeutung`

export const LIFE_PATH_COPY = {
  title: 'Lebenszahl berechnen: Numerologie-Rechner mit Bedeutung',
  description:
    'Lebenszahl berechnen: Geburtsdatum eingeben, Rechenweg sehen und die Bedeutung der Zahlen 1 bis 9 sowie der Meisterzahlen 11, 22 und 33 lesen.',
  h1: 'Lebenszahl berechnen',
  /** Label for links from other pages (navigation, site map, birth card). */
  linkLabel: 'Lebenszahl berechnen',
  home: 'Startseite',
  lead: 'Deine Lebenszahl ergibt sich aus deinem Geburtsdatum. Gib Tag, Monat und Jahr ein: Der Rechner zeigt dir jeden Schritt der Rechnung, das Ergebnis und die Bedeutung – für die Zahlen 1 bis 9 und die Meisterzahlen 11, 22 und 33.',
  form: { day: 'Tag', month: 'Monat', year: 'Geburtsjahr', submit: 'Lebenszahl berechnen' },
  result: {
    overline: 'Deine Lebenszahl',
    calc: 'Rechenweg',
    day: 'Tag',
    month: 'Monat',
    year: 'Jahr',
    sum: 'Summe',
    masterKept: 'Meisterzahl, bleibt stehen',
    master: 'Meisterzahl mit der Grundzahl {root}',
    readMore: 'Bedeutung der Lebenszahl {n} lesen',
    readRoot: 'Grundzahl {root} lesen',
    again: 'Anderes Datum berechnen',
    birthCard: 'Passende Tarot-Geburtskarte berechnen',
  },
  howTitle: 'So wird die Lebenszahl berechnet',
  how: [
    'Reduziere den Tag deiner Geburt auf eine Ziffer: Bilde die Quersumme, bis eine einstellige Zahl übrig bleibt. Aus dem 17. wird 1 + 7 = 8.',
    'Mach dasselbe mit dem Monat und dem Geburtsjahr. Der Dezember (12) wird zu 1 + 2 = 3, das Jahr 1992 zu 1 + 9 + 9 + 2 = 21 und daraus 2 + 1 = 3.',
    'Addiere die drei Ergebnisse und bilde wieder die Quersumme, bis eine einstellige Zahl entsteht: 8 + 3 + 3 = 14, 1 + 4 = 5. Das ist die Lebenszahl.',
    'Ergibt sich unterwegs 11, 22 oder 33, bleibt die Zahl stehen. Das sind die Meisterzahlen. Sie werden nicht weiter reduziert, ihre Grundzahl (11 → 2, 22 → 4, 33 → 6) liest man aber mit.',
  ],
  example:
    'Beispiel mit Schalttag: 29. Februar 1996 → Tag 2 + 9 = 11 (Meisterzahl, bleibt stehen), Monat 2, Jahr 1 + 9 + 9 + 6 = 25 → 2 + 5 = 7 → 11 + 2 + 7 = 20 → 2 + 0 = 2. Lebenszahl 2.',
  methodTitle: 'Warum andere Rechner manchmal etwas anderes zeigen',
  method:
    'Es gibt zwei verbreitete Rechenwege. Dieser Rechner reduziert Tag, Monat und Jahr zuerst einzeln, wie es die meisten deutschsprachigen Anleitungen zeigen. Manche addieren stattdessen alle acht Ziffern des Datums auf einmal. Für die Zahlen 1 bis 9 kommt dabei immer dasselbe heraus; nur bei den Meisterzahlen können die Wege abweichen. Der 25. Dezember 1985 ergibt einzeln gerechnet 7 + 3 + 5 = 15 → 6, mit allen Ziffern zusammen 33. Die Grundzahl ist in beiden Fällen die 6.',
  overviewTitle: 'Alle Lebenszahlen im Überblick',
  numbersTitle: 'Die Lebenszahlen 1 bis 9 und ihre Bedeutung',
  numbersIntro:
    'Jede Zahl beschreibt Anlagen, Lernfelder und typische Spannungen – keine Eigenschaften, die feststehen. Lies die Texte als Anregung, dich selbst zu beobachten, und nimm mit, was sich für dich stimmig anfühlt.',
  mastersTitle: 'Die Meisterzahlen 11, 22 und 33',
  mastersIntro:
    'Ergibt deine Rechnung 11, 22 oder 33, sprechen Numerologen von einer Meisterzahl. Sie gilt als verdichtete Form ihrer Grundzahl: mehr Potenzial, aber auch mehr Spannung. Lies deshalb auch den Text zur Grundzahl – viele Menschen mit einer Meisterzahl erkennen sich dort mindestens ebenso wieder.',
  labels: {
    essence: 'Wesen',
    strengths: 'Stärken',
    shadows: 'Schattenseiten',
    love: 'Liebe & Beziehungen',
    work: 'Beruf',
    question: 'Frage zum Nachdenken',
    master: 'Meisterzahl · Grundzahl {root}',
    root: 'Grundzahl {root} lesen',
  },
  difference: {
    title: 'Lebenszahl und Schicksalszahl: der Unterschied',
    paragraphs: [
      'Im Deutschen werden die Begriffe uneinheitlich verwendet. Viele Ratgeber und Rechner sagen „Schicksalszahl“, „Lebensweg-Zahl“ oder „Lebenspfadzahl“ und meinen damit genau die Zahl, die du hier aus dem Geburtsdatum berechnest. Suchst du deine Schicksalszahl und soll sie aus dem Geburtsdatum kommen, bist du hier also richtig.',
      'In der pythagoreischen Numerologie bezeichnet die Schicksalszahl (englisch „Destiny Number“ oder „Expression Number“) aber meist etwas anderes: eine Zahl aus deinem vollständigen Geburtsnamen. Dabei bekommt jeder Buchstabe einen Wert von 1 bis 9 – A, J und S stehen für 1, B, K und T für 2 und so weiter –, und die Summe wird wie beim Geburtsdatum reduziert.',
      'Die beiden Zahlen beantworten verschiedene Fragen: Die Lebenszahl aus dem Geburtsdatum beschreibt in der Numerologie den Weg und die Lernaufgaben, die Zahl aus dem Namen eher Talente und die Art, wie du dich ausdrückst. Dieser Rechner berechnet nur die Lebenszahl. Achte bei anderen Quellen darauf, welche Zahl gemeint ist, sonst vergleichst du zwei verschiedene Dinge.',
    ],
  },
  limits: {
    title: 'Grenzen der Numerologie',
    paragraphs: [
      'Numerologie ist ein symbolisches System, keine Wissenschaft. Keine Studie belegt, dass die Quersumme eines Geburtsdatums etwas über Charakter, Beziehungen oder beruflichen Erfolg aussagt. Die Bedeutungen der Zahlen beruhen auf Überlieferung und Deutung, nicht auf Messung.',
      'Schon der Rechenweg ist eine Konvention: Ob man Tag, Monat und Jahr einzeln reduziert oder alle Ziffern zusammenzählt und ob man die 33 als Meisterzahl gelten lässt, ist von Schule zu Schule verschieden. Eine „richtige“ Lebenszahl im naturwissenschaftlichen Sinn gibt es nicht.',
      'Nützlich kann die Lebenszahl trotzdem sein – als Spiegel. Die Texte bieten Begriffe an, mit denen du über dich nachdenken kannst: Wo erkenne ich mich wieder, wo widerspreche ich? Gerade der Widerspruch sagt oft viel. Die Zahl sagt nichts über deine Zukunft voraus, und sie ersetzt bei wichtigen Entscheidungen weder dein eigenes Urteil noch fachlichen Rat zu Gesundheit, Geld oder Recht.',
    ],
  },
  tarot: {
    title: 'Zahlen im Tarot: Geburtskarte und Jahreskarte',
    text: 'Auch im Tarot spielt das Geburtsdatum eine Rolle. Für die Tarot-Geburtskarte werden Tag, Monat und Jahr addiert und so lange reduziert, bis eine der 22 Großen Arkana erreicht ist. Die Seelenkarte, die dabei am Schluss steht, trägt immer dieselbe Zahl wie die Grundzahl deiner Lebenszahl: Mit der Lebenszahl 7 ist sie „Der Wagen“ (VII), mit der 11 „Die Hohepriesterin“ (II). Die Tarot-Jahreskarte rechnet mit dem Jahr, das dich interessiert, statt mit dem Geburtsjahr und zeigt ein Thema für diese zwölf Monate.',
    birthCard: 'Tarot-Geburtskarte berechnen',
    yearCard: 'Tarot-Jahreskarte berechnen',
  },
  faqTitle: 'Häufige Fragen zur Lebenszahl',
  faq: [
    {
      question: 'Wie berechne ich meine Lebenszahl?',
      answer:
        'Reduziere Tag, Monat und Geburtsjahr jeweils auf ihre Quersumme, addiere die drei Ergebnisse und bilde erneut die Quersumme, bis eine Zahl von 1 bis 9 übrig bleibt. 11, 22 und 33 bleiben als Meisterzahlen stehen. Der Rechner oben zeigt dir jeden Schritt.',
    },
    {
      question: 'Welche Lebenszahl ist die beste?',
      answer:
        'Keine. Jede Zahl hat Stärken und Schattenseiten, und auch Meisterzahlen sind kein Rang, sondern eine andere Färbung. Hilfreicher als ein Vergleich ist die Frage, was dir der Text über dich zu denken gibt.',
    },
    {
      question: 'Was ist eine Meisterzahl?',
      answer:
        '11, 22 und 33 werden in der Numerologie nicht weiter reduziert. Sie gelten als gesteigerte Form ihrer Grundzahlen 2, 4 und 6 – mit größerem Potenzial und größerer Spannung. Ob unterwegs eine Meisterzahl entsteht, hängt auch vom Rechenweg ab.',
    },
    {
      question: 'Warum zeigt ein anderer Rechner eine andere Lebenszahl?',
      answer:
        'Meist, weil er alle Ziffern des Datums auf einmal addiert, statt Tag, Monat und Jahr einzeln zu reduzieren. Bei den Zahlen 1 bis 9 stimmen beide Wege immer überein; Unterschiede gibt es nur bei den Meisterzahlen. Die Grundzahl bleibt dieselbe.',
    },
    {
      question: 'Ändert sich die Lebenszahl im Laufe des Lebens?',
      answer:
        'Nein, sie hängt nur vom Geburtsdatum ab. Jedes Jahr neu ist dagegen die persönliche Jahreszahl, die mit dem laufenden Jahr statt dem Geburtsjahr rechnet. Im Tarot entspricht ihr die Jahreskarte.',
    },
    {
      question: 'Ist die Lebenszahl dasselbe wie die Schicksalszahl?',
      answer:
        'Oft ja: Viele deutschsprachige Ratgeber verwenden beide Wörter für die Zahl aus dem Geburtsdatum. In der pythagoreischen Numerologie ist die Schicksalszahl dagegen meist die Zahl aus dem Geburtsnamen. Mehr dazu im Abschnitt „Lebenszahl und Schicksalszahl“.',
    },
    {
      question: 'Wie rechne ich, wenn ich am 29. Februar geboren bin?',
      answer:
        'Ganz normal mit Tag 29 und Monat 2. Die 29 ergibt 2 + 9 = 11, eine Meisterzahl, die beim Tag stehen bleibt. Ein Beispiel mit diesem Datum steht oben im Abschnitt zum Rechenweg.',
    },
  ],
} as const

/** Replaces {n} and {root} in a copy string. */
export const fillLifePath = (text: string, vars: { n?: number; root?: number }) =>
  text.replace(/\{n\}/g, String(vars.n ?? '')).replace(/\{root\}/g, String(vars.root ?? ''))
