/**
 * Monatshoroskop Januar 2027, German. Every dated statement follows from the computed sky of
 * January 2027 (src/features/astro/monthly/sky.ts, Zurich time) and is checked in
 * src/features/astro/monthly/content.test.ts:
 *   7. Januar   Venus wechselt vom Skorpion in den Schützen (09:54); Neumond im Steinbock (21:25)
 *   10. Januar  Mars wird bei 10° Jungfrau rückläufig (14:01), bis ins Frühjahr
 *   13. Januar  Merkur wechselt vom Steinbock in den Wassermann (07:06)
 *   15. Januar  zunehmender Halbmond im Widder
 *   20. Januar  Sonne wechselt in den Wassermann (08:30)
 *   22. Januar  Vollmond im Löwen (13:18)
 *   29. Januar  abnehmender Halbmond im Skorpion
 *   den ganzen Monat: Jupiter rückläufig im Löwen (seit Mitte Dezember), Uranus rückläufig in
 *   den Zwillingen, Saturn und Neptun im Widder, Pluto im Wassermann.
 *   Mond in den Zeichen: Skorpion 1.–3., Schütze 3.–6., Steinbock 6.–8., Wassermann 8.–11.,
 *   Fische 11.–13., Widder 13.–16., Stier 16.–18., Zwillinge 18.–20., Krebs 20.–22.,
 *   Löwe 22.–24., Jungfrau 24.–26., Waage 26.–28., Skorpion 28.–31., Schütze ab 31.
 * "Bereiche" are whole-sign solar houses counted from the sun sign, as on the yearly pages.
 *
 * Editorial line: astrology as a mirror for reflection. No predictions of events, no health,
 * money or legal advice; "kann", "lädt ein", never "wird passieren".
 */
import type { MonthlyIssue } from './index'

export const DE_2027_01: MonthlyIssue = {
  key: '2027-01',
  year: 2027,
  month: 1,
  published: new Date('2026-12-09T00:00:00Z'),
  modified: new Date('2026-12-09T00:00:00Z'),
  hubIntro:
    'Wie fühlt sich der Januar 2027 für dein Sternzeichen an? Hier findest du für alle 12 Zeichen einen Monatsausblick auf Liebe, Beruf und Geld, dein Wohlbefinden und die wichtigen Tage. Die Daten sind astronomisch berechnet, die Deutung ist eine Einladung zum Nachdenken, keine Vorhersage.',
  hubOverview: [
    'Der Januar beginnt mit der Sonne im Steinbock, und am 7. Januar um 21:25 Uhr folgt der Neumond im selben Zeichen. Das passt zum Jahresanfang: Der Steinbock steht für Struktur, Verbindlichkeit und den langen Atem. Am selben Tag wechselt Venus vom Skorpion in den Schützen. In Liebe und Freundschaft wird die Stimmung offener, neugieriger und weniger schwer.',
    'Die markanteste Wende kommt am 10. Januar: Mars bleibt bei 10° Jungfrau stehen und läuft danach rückläufig, bis ins Frühjahr. Wo Mars rückwärts geht, kommen Vorhaben oft langsamer voran als geplant. Das lädt dazu ein, Begonnenes zu prüfen, statt ständig Neues anzustoßen. Jupiter ist schon seit Mitte Dezember im Löwen rückläufig, Uranus in den Zwillingen ebenfalls. Der Monat hat insgesamt mehr Rückschau als Aufbruch.',
    'In der zweiten Monatshälfte dreht sich der Himmel Richtung Wassermann: Merkur wechselt am 13. Januar dorthin, die Sonne am 20. Januar. Gespräche, Ideen und Gemeinschaft rücken nach vorn. Der Vollmond am 22. Januar im Löwen bildet den Gegenpol dazu, mit der Frage, wie viel Raum du dir selbst und deinem Herzen gibst. Mit dem abnehmenden Halbmond im Skorpion am 29. Januar klingt der Monat leiser aus.',
  ],
  signs: {
    aries: {
      description:
        'Monatshoroskop Widder Januar 2027: Saturn in deinem Zeichen, der Neumond im Berufsbereich, Mars rückläufig. Liebe, Beruf, Wohlbefinden und wichtige Tage.',
      teaser: 'Der Neumond im Steinbock fällt in deinen Berufsbereich, während dein Herrscher Mars ab dem 10. Januar den Rückwärtsgang einlegt.',
      overview: [
        'Dein Januar steht unter einem bemerkenswerten Doppelzeichen: Der Neumond am 7. Januar fällt in deinen zehnten Bereich, den von Beruf, Zielen und Ansehen, und Saturn steht den ganzen Monat in deinem eigenen Zeichen. Beides spricht von Verantwortung. Es geht weniger darum, schnell etwas zu erreichen, als darum, ehrlich festzulegen, wofür du in diesem Jahr deinen Namen hergeben willst.',
        'Ausgerechnet dein Herrscher Mars wird am 10. Januar in der Jungfrau rückläufig, in deinem Bereich für Arbeitsalltag und Routinen. Für ein Zeichen, das gern sofort loslegt, ist das eine Geduldsprobe. Vielleicht merkst du, dass der Motor stottert, wenn du zu viel auf einmal willst. Die Einladung lautet: erst die Abläufe ordnen, dann Tempo machen.',
      ],
      love: [
        'Bis zum 7. Januar steht Venus im Skorpion, in deinem Bereich für Nähe und Verbundenheit. Die ersten Tage des Jahres können intensiv sein, mit Gesprächen, die tiefer gehen als sonst. Danach zieht Venus in den Schützen, ein Feuerzeichen wie deines: Die Liebe wird leichter, abenteuerlustiger und hat Lust auf gemeinsame Pläne, Reisen oder neue Gedanken. Wer Single ist, fühlt sich vielleicht zu Menschen hingezogen, die einen anderen Horizont mitbringen.',
        'Der Vollmond am 22. Januar im Löwen beleuchtet deinen Bereich für Flirt, Spiel und Herzensfreude. Weil Jupiter dort rückläufig steht, kann ein altes Gefühl oder eine frühere Begeisterung zurückkehren. Schau hin, was davon heute noch lebendig ist.',
      ],
      career: [
        'Beruflich ist der Neumond am 7. Januar dein Startpunkt. Formuliere für dich ein Ziel, das auch dann noch trägt, wenn die erste Begeisterung verflogen ist. Saturn in deinem Zeichen belohnt Beständigkeit, nicht den großen Wurf. Mit dem rückläufigen Mars in deinem Alltagsbereich lohnt es sich, liegengebliebene Aufgaben abzuschließen, bevor du Neues zusagst.',
        'Ab dem 13. Januar steht Merkur im Wassermann, in deinem Bereich für Netzwerke und Freundschaften. Ein Gespräch im Team oder ein Kontakt aus einer Gruppe kann eine Idee anstoßen. Beim Geld spricht der Monat für Überblick statt Spontankäufe.',
      ],
      wellbeing: [
        'Mars ist dein innerer Antrieb, und wenn er rückwärts läuft, fühlt sich deine Energie manchmal gebremst an. Statt dagegen anzukämpfen, kannst du ausprobieren, welcher Tagesrhythmus dir wirklich entspricht. Kleine feste Gewohnheiten geben dir in diesem Monat mehr Halt als Kraftakte.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Neumond im Steinbock', text: 'Der Neumond in deinem Berufsbereich: ein guter Abend, um ein Ziel für das Jahr in einen einzigen Satz zu fassen.' },
        { date: '2027-01-10', title: 'Mars wird rückläufig', text: 'Dein Herrscher wendet sich nach innen. Prüfe, welche Aufgaben im Alltag zuerst fertig werden wollen.' },
        { date: '2027-01-15', title: 'Zunehmender Halbmond im Widder', text: 'Der Mond steht in deinem Zeichen: Du spürst deutlicher, was du willst, und kannst einen ersten Schritt dazu wagen.' },
        { date: '2027-01-22', title: 'Vollmond im Löwen', text: 'Freude, Flirt und Kreativität stehen im Licht. Gönn dir etwas, das dir einfach Spaß macht.' },
      ],
    },
    taurus: {
      description:
        'Monatshoroskop Stier Januar 2027: Venus im Partnerbereich, Merkur und Sonne im Berufsbereich, Vollmond zuhause. Liebe, Beruf, Geld und die wichtigen Tage.',
      teaser: 'Der Januar führt dich vom Weitblick des Steinbock-Neumonds zu mehr Sichtbarkeit im Beruf, sobald Merkur und Sonne in den Wassermann wechseln.',
      overview: [
        'Der Neumond im Steinbock am 7. Januar fällt in deinen neunten Bereich, den von Weiterbildung, Reisen und Weltbild. Als Erdzeichen fühlst du dich mit dieser Energie wohl: Es geht um Pläne, die Hand und Fuß haben. Vielleicht willst du dieses Jahr etwas lernen, das deinen Horizont erweitert, oder einen Ort besuchen, der dich schon lange ruft.',
        'In der zweiten Monatshälfte verschiebt sich der Schwerpunkt. Merkur wechselt am 13. Januar in deinen Berufsbereich, die Sonne folgt am 20. Januar. Plötzlich bist du sichtbarer, und andere wollen wissen, was du vorhast. Gleichzeitig erinnert dich der Vollmond am 22. Januar im Löwen daran, dass auch dein Zuhause Aufmerksamkeit braucht.',
      ],
      love: [
        'Venus, dein Herrscherplanet, steht zu Monatsbeginn im Skorpion, deinem Gegenzeichen und Partnerschaftsbereich. Die ersten Januartage können Beziehungen intensiv machen. Ein offenes Gespräch über Wünsche und Erwartungen kann euch näherbringen. Ab dem 7. Januar zieht Venus in den Schützen, in deinen achten Bereich: Nähe, Vertrauen und das, was ihr miteinander teilt, rücken in den Mittelpunkt.',
        'Mars läuft ab dem 10. Januar rückläufig durch deinen Bereich für Flirt und Herzensfreude. Wer frisch verliebt ist, braucht vielleicht etwas Geduld. Und wer Single ist, begegnet möglicherweise einer Person aus der Vergangenheit wieder. Ob daraus mehr wird, musst du nicht sofort entscheiden.',
      ],
      career: [
        'Ab dem 13. Januar steht Merkur im Wassermann, in deinem zehnten Bereich. Das ist eine gute Zeit, um Ideen vorzustellen oder mit Vorgesetzten über deine Richtung zu sprechen. Ab dem 20. Januar, wenn auch die Sonne dort steht, gewinnt dein berufliches Profil an Gewicht. Zeig, woran du arbeitest, statt still darauf zu hoffen, dass es jemand bemerkt.',
        'Beim Geld lohnt ein Blick auf gemeinsame Ausgaben: Venus im Schützen berührt deinen Bereich für geteiltes Geld. Kläre offene Fragen lieber früh. Das entspannt auch die Beziehung.',
      ],
      wellbeing: [
        'Der Vollmond im Löwen fällt in deinen Bereich für Zuhause und Familie, und Jupiter steht dort rückläufig. Vielleicht sehnst du dich nach einem Rückzugsort, an dem nichts von dir verlangt wird. Gemütliche Abende, ein aufgeräumter Raum oder ein langes Essen mit vertrauten Menschen können dir in diesem Monat erstaunlich viel Kraft geben.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Venus wechselt in den Schützen', text: 'Deine Herrscherin verlässt dein Gegenzeichen. In Beziehungen geht es jetzt mehr um Vertrauen als um Ausgleich.' },
        { date: '2027-01-13', title: 'Merkur wechselt in den Wassermann', text: 'Gespräche über deine beruflichen Pläne fallen leichter. Bereite vor, was du sagen willst.' },
        { date: '2027-01-17', title: 'Mond in deinem Zeichen', text: 'Ein Tag, an dem du gut spürst, was dir guttut. Plane ihn ruhig ein bisschen für dich selbst.' },
        { date: '2027-01-20', title: 'Sonne wechselt in den Wassermann', text: 'Für vier Wochen steht dein Berufsbereich im Licht. Wofür möchtest du gesehen werden?' },
        { date: '2027-01-22', title: 'Vollmond im Löwen', text: 'Zuhause und Familie wollen Aufmerksamkeit. Ein Abend daheim kann mehr bewirken als jeder Termin.' },
      ],
    },
    gemini: {
      description:
        'Monatshoroskop Zwillinge Januar 2027: Venus im Partnerbereich, Merkur ab 13. Januar im Wassermann, Mars rückläufig zuhause. Liebe, Beruf und wichtige Tage.',
      teaser: 'Venus zieht in dein Gegenzeichen und macht den Januar für Beziehungen warm, während Mars zuhause manches ins Stocken bringt.',
      overview: [
        'Für dich beginnt das Jahr mit einem Neumond in deinem achten Bereich, dem Bereich von Vertrauen, Bindung und gemeinsamen Ressourcen. Der 7. Januar lädt dazu ein, dir anzusehen, wo du dich auf andere verlässt und wo andere sich auf dich verlassen. Es geht um tiefe Verbindungen, nicht um oberflächliches Plaudern, und das kann für dich als Luftzeichen eine spannende Erfahrung sein.',
        'Dein Herrscher Merkur wechselt am 13. Januar in den Wassermann, ein Luftzeichen wie deines, in deinen Bereich für Lernen, Reisen und Weltbild. Danach fließen die Gedanken freier. Uranus steht den ganzen Monat rückläufig in deinem eigenen Zeichen: Eine Veränderung, die dich schon länger begleitet, wird jetzt eher verarbeitet als vorangetrieben.',
      ],
      love: [
        'Der schönste Moment des Monats für die Liebe: Am 7. Januar wechselt Venus in den Schützen, in deinen Partnerschaftsbereich. Bis Anfang Februar steht sie dort und macht Begegnungen leichter. In einer Beziehung kann neue Wärme entstehen, vor allem, wenn ihr etwas Neues zusammen unternehmt. Singles bemerken vielleicht, dass sie offener auf andere zugehen.',
        'Der Vollmond am 22. Januar im Löwen fällt in deinen Bereich für Kommunikation. Ein Gespräch, das lange in der Luft lag, will jetzt geführt werden. Sag, was du meinst, und frag, was der andere wirklich hört.',
      ],
      career: [
        'Mit Merkur im Wassermann ab dem 13. Januar steigt deine Lust auf Neues: ein Kurs, eine Fortbildung oder ein Projekt mit internationalem Bezug. Ab dem 20. Januar steht auch die Sonne in diesem Bereich. Prüfe aber, welche Pläne du wirklich umsetzen willst, denn du hast oft mehr Ideen als Zeit.',
        'Beim Geld lenkt der Neumond im Steinbock den Blick auf Gemeinsames: Verträge, geteilte Kosten oder Absprachen mit Partnern. Ein nüchterner Überblick zu Jahresbeginn kann dir viel Unruhe ersparen.',
        'Saturn verweilt den ganzen Monat im Widder, in deinem Bereich für Freundschaften und Netzwerke. Verlässliche Kontakte sind jetzt mehr wert als viele lose. Überlege, in welchen Gruppen du dich wirklich einbringen willst und wo du nur aus Gewohnheit dabei bist.',
      ],
      wellbeing: [
        'Mars wird am 10. Januar rückläufig in der Jungfrau, in deinem Bereich für Zuhause und Familie. Pläne für die Wohnung können sich verzögern, alte Spannungen in der Familie kurz auftauchen. Ein ruhiger Rückzugsort hilft dir, deine Gedanken zu sortieren. Achte darauf, wann dir der Kopf zu voll wird, und gönn dir dann bewusst Stille.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Venus wechselt in den Schützen', text: 'Venus kommt in dein Gegenzeichen. Beziehungen bekommen für einige Wochen Rückenwind.' },
        { date: '2027-01-10', title: 'Mars wird rückläufig', text: 'Zuhause läuft nicht alles nach Plan. Verschieb Umbauten lieber, als sie zu überstürzen.' },
        { date: '2027-01-13', title: 'Merkur wechselt in den Wassermann', text: 'Dein Herrscher im Luftzeichen: Lernen, Lesen und Austausch fallen dir besonders leicht.' },
        { date: '2027-01-19', title: 'Mond in deinem Zeichen', text: 'Du bist neugierig und gesprächig. Nutze den Tag für Begegnungen, die dich inspirieren.' },
        { date: '2027-01-22', title: 'Vollmond im Löwen', text: 'Ein offenes Wort kann klären, was lange unausgesprochen war.' },
      ],
    },
    cancer: {
      description:
        'Monatshoroskop Krebs Januar 2027: Neumond im Partnerbereich, Vollmond und Jupiter im Geldbereich, Mars rückläufig. Liebe, Beruf, Geld und wichtige Tage.',
      teaser: 'Der Neumond in deinem Gegenzeichen Steinbock stellt Beziehungen in den Mittelpunkt, der Vollmond im Löwen deine Finanzen.',
      overview: [
        'Der Neumond am 7. Januar steht im Steinbock, deinem Gegenzeichen. Für dich ist er der Neumond der Beziehungen: Partnerschaft, enge Freundschaften und berufliche Bündnisse. Vielleicht fragst du dich, welche Verbindungen dich tragen und wo du mehr gibst, als zurückkommt. Das ist kein Grund für harte Entscheidungen, aber ein guter Moment für Klarheit.',
        'Zwei Wochen später, am 22. Januar, steht der Vollmond im Löwen, in deinem Bereich für Geld und Selbstwert. Jupiter läuft dort seit Mitte Dezember rückläufig. Beides lädt dich ein, deinen eigenen Wert nicht nur an Zahlen zu messen, sondern auch daran, was du anderen gibst und was du dir selbst gönnst.',
      ],
      love: [
        'Mit dem Neumond in deinem Partnerschaftsbereich und Merkur dort bis zum 13. Januar sind Gespräche zu zweit besonders wichtig. Sprich aus, was du dir für das neue Jahr wünschst, auch wenn es dir schwerfällt. Bis zum 7. Januar steht Venus im Skorpion, in deinem Bereich für Herzensfreude: Die ersten Tage des Jahres sind romantisch gestimmt.',
        'Danach zieht Venus in den Schützen, in deinen Arbeitsbereich. Die Liebe wird alltäglicher, aber nicht weniger wertvoll: Kleine Gesten, gemeinsame Routinen und gegenseitige Unterstützung zählen jetzt mehr als große Worte.',
        'Im Hintergrund bewegt sich Uranus rückwärts durch die Zwillinge, deinen zwölften Bereich. Manchmal tauchen Gefühle auf, die du nicht sofort einordnen kannst. Gib ihnen Zeit, bevor du sie deinem Gegenüber erklärst. Oft wird erst im Rückblick klar, was sie dir sagen wollten.',
      ],
      career: [
        'Saturn steht den ganzen Monat im Widder, in deinem Berufsbereich. Er fragt, welche Verantwortung du wirklich tragen willst. Wenn Mars ab dem 10. Januar in deinem Kommunikationsbereich rückläufig wird, können E-Mails, Absprachen und Verhandlungen zäher laufen. Lies Verträge lieber zweimal, und plane bei Terminen etwas Puffer ein.',
        'Beim Geld ist der Vollmond am 22. Januar ein Moment der Bilanz. Was hast du in den letzten Monaten verdient, und wofür hast du es ausgegeben? Ein klarer Blick ist dabei hilfreicher als Sorgen.',
      ],
      wellbeing: [
        'Ab dem 13. Januar wechselt Merkur, ab dem 20. Januar die Sonne in deinen achten Bereich, den von Wandel und tiefen Gefühlen. Vielleicht brauchst du in der zweiten Monatshälfte mehr Zeit für dich, um zu verarbeiten, was dich bewegt. Ein Tagebuch, ein Spaziergang am Wasser oder ein vertrautes Gespräch können dir helfen, wieder zu dir zu kommen.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Neumond im Steinbock', text: 'Der Neumond in deinem Partnerschaftsbereich: Was wünschst du dir von den Menschen an deiner Seite?' },
        { date: '2027-01-10', title: 'Mars wird rückläufig', text: 'Absprachen und Wege im Alltag können sich ziehen. Geduld spart dir Ärger.' },
        { date: '2027-01-21', title: 'Mond in deinem Zeichen', text: 'Ein Tag, an dem du deinen Gefühlen gut trauen kannst. Hör auf dein Bauchgefühl.' },
        { date: '2027-01-22', title: 'Vollmond im Löwen', text: 'Bilanz in deinem Geldbereich: Was ist dir wirklich etwas wert?' },
      ],
    },
    leo: {
      description:
        'Monatshoroskop Löwe Januar 2027: Vollmond in deinem Zeichen am 22. Januar, Jupiter rückläufig, Venus im Flirtbereich. Liebe, Beruf, Geld und wichtige Tage.',
      teaser: 'Der Vollmond am 22. Januar steht in deinem eigenen Zeichen, und Venus macht den Monat für die Liebe hell.',
      overview: [
        'Dieser Januar gehört dir auf eine besondere Weise: Am 22. Januar steht der Vollmond in deinem eigenen Zeichen. Jupiter, der Planet der Erweiterung, steht ebenfalls im Löwen und läuft seit Mitte Dezember rückläufig. Das macht den Monat zu einer Zeit der Rückschau auf dich selbst. Wie hast du dich im letzten Jahr gezeigt, und wie möchtest du künftig gesehen werden?',
        'Ab dem 20. Januar steht die Sonne im Wassermann, deinem Gegenzeichen. Damit verlagert sich der Fokus auf dein Gegenüber: Partnerinnen, Partner, Geschäftsbeziehungen. Der Vollmond verbindet beide Pole. Er fragt, wie viel Raum du dir nimmst und wie viel du anderen lässt.',
      ],
      love: [
        'Am 7. Januar wechselt Venus in den Schützen, in deinen Bereich für Flirt, Spiel und Herzensfreude. Für ein Feuerzeichen wie dich ist das eine der schönsten Konstellationen des Winters. Romantik, gemeinsames Lachen und spontane Pläne bekommen Raum. Wer Single ist, darf sich ruhig zeigen, ohne gleich alles festzulegen.',
        'Ab dem 13. Januar steht Merkur in deinem Partnerschaftsbereich. Gespräche über die gemeinsame Zukunft oder über Gewohnheiten, die euch stören, fallen jetzt leichter. Hör dabei ebenso gut zu, wie du sprichst.',
      ],
      career: [
        'Der Neumond am 7. Januar fällt in deinen Bereich für Arbeitsalltag und Abläufe. Das ist kein glamouröser Start, aber ein nützlicher: Welche Routinen helfen dir, welche halten dich auf? Kleine Verbesserungen können das ganze Jahr tragen.',
        'Mars wird am 10. Januar in deinem Geldbereich rückläufig. Größere Anschaffungen oder Gehaltsverhandlungen brauchen jetzt mehr Vorbereitung als sonst. Prüf deine Ausgaben nüchtern, und lass dich nicht von Ungeduld treiben.',
        'Ab dem 20. Januar, wenn die Sonne in deinem Partnerschaftsbereich steht, profitieren berufliche Kooperationen von deiner Offenheit. Ein Gespräch auf Augenhöhe mit einer Geschäftspartnerin oder einem Kunden kann mehr bewegen als ein Alleingang. Saturn im Widder, in deinem Bereich für Weiterbildung, spricht dafür, Wissen gründlich statt schnell zu erwerben.',
      ],
      wellbeing: [
        'Ein Vollmond im eigenen Zeichen kann aufwühlen. Vielleicht fühlst du dich um den 22. Januar herum besonders empfindsam oder besonders energiegeladen. Gönn dir in diesen Tagen Momente, in denen du nicht strahlen musst. Auch der Löwe braucht Ruhe, um seine Wärme zu behalten.',
        'Bis zum 7. Januar steht Venus im Skorpion, in deinem Bereich für Zuhause. Die ersten Tage des Jahres eignen sich wunderbar, um es dir daheim schön zu machen und Kraft zu tanken, bevor der Monat lebendiger wird.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Venus wechselt in den Schützen', text: 'Venus im Feuerzeichen: Flirt, Spiel und Romantik bekommen frischen Schwung.' },
        { date: '2027-01-10', title: 'Mars wird rückläufig', text: 'Geldfragen verlangen Geduld. Verschieb große Ausgaben, wenn du unsicher bist.' },
        { date: '2027-01-20', title: 'Sonne wechselt in den Wassermann', text: 'Dein Gegenzeichen ist beleuchtet. Beziehungen stehen für vier Wochen im Mittelpunkt.' },
        { date: '2027-01-22', title: 'Vollmond im Löwen', text: 'Der Vollmond in deinem Zeichen: ein Moment, um zu feiern, was du erreicht hast, und loszulassen, was dich klein macht.' },
      ],
    },
    virgo: {
      description:
        'Monatshoroskop Jungfrau Januar 2027: Mars wird am 10. Januar in deinem Zeichen rückläufig, Neumond im Herzensbereich. Liebe, Beruf und wichtige Tage.',
      teaser: 'Mars wird am 10. Januar in deinem Zeichen rückläufig und lädt dich ein, dein Tempo neu zu finden.',
      overview: [
        'Mars steht seit Ende November in deinem Zeichen, und am 10. Januar bleibt er bei 10° Jungfrau stehen, um danach rückläufig zu laufen. Für dich ist das der wichtigste Einschnitt des Monats. Energie, die bisher nach außen ging, wendet sich nach innen. Vielleicht merkst du, dass Pläne, die du mit viel Elan begonnen hast, eine Überarbeitung brauchen.',
        'Gleichzeitig schenkt dir der Neumond am 7. Januar im Steinbock, einem Erdzeichen wie deinem, einen warmen Neubeginn in deinem Bereich für Freude, Kreativität und Liebe. Das ist ein schöner Kontrast: Während Mars dich bremst, ermuntert dich der Neumond, dir etwas zu gönnen, das einfach Freude macht.',
      ],
      love: [
        'Mit dem Neumond in deinem Herzensbereich kann der Januar romantischer werden, als du denkst. Merkur, dein Herrscher, steht bis zum 13. Januar ebenfalls dort: Liebevolle Worte, ein Brief oder ein ehrliches Kompliment können viel bewirken. Ab dem 7. Januar steht Venus im Schützen, in deinem Bereich für Zuhause. Gemeinsame Abende daheim gewinnen an Bedeutung.',
        'Mars rückläufig in deinem Zeichen kann dich ungeduldiger machen, auch mit Menschen, die du liebst. Wenn du merkst, dass du gereizt reagierst, frag dich, ob der Ärger wirklich dem anderen gilt.',
      ],
      career: [
        'Ab dem 13. Januar wechselt Merkur in deinen Arbeitsbereich, am 20. Januar folgt die Sonne. Du kannst Abläufe verbessern, Listen ordnen und Prozesse vereinfachen. Darin bist du stark. Achte nur darauf, dass du dich nicht in Details verlierst, während Mars dich ohnehin langsamer macht.',
        'Uranus steht den ganzen Monat rückläufig in den Zwillingen, in deinem Berufsbereich. Veränderungen im Job, die sich schon angedeutet haben, brauchen noch etwas Zeit. Beim Geld spricht der Monat für Sorgfalt, nicht für Experimente.',
        'Saturn bleibt den ganzen Januar im Widder, in deinem achten Bereich, dem von gemeinsamem Geld und Verpflichtungen. Wenn du Verträge, Versicherungen oder geteilte Kosten ordnen willst, verschaff dir zuerst einen ruhigen Überblick. Mit klaren Zahlen fallen dir die Entscheidungen später leichter.',
      ],
      wellbeing: [
        'Der Vollmond am 22. Januar fällt in deinen zwölften Bereich, den von Rückzug und Innenschau. Zusammen mit dem rückläufigen Mars in deinem Zeichen spricht vieles dafür, in diesem Monat bewusst Pausen einzuplanen. Gönn dir ruhige Momente ohne Bildschirm und ohne To-do-Liste. Erholung ist kein Luxus, sondern Teil deines Plans.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Neumond im Steinbock', text: 'Ein Neubeginn für Freude und Kreativität. Was würdest du gern wieder einmal einfach so tun?' },
        { date: '2027-01-10', title: 'Mars wird in deinem Zeichen rückläufig', text: 'Dein Tempo verändert sich. Prüfe, welche Vorhaben jetzt Überarbeitung statt Eile brauchen.' },
        { date: '2027-01-13', title: 'Merkur wechselt in den Wassermann', text: 'Dein Herrscher in deinem Arbeitsbereich: Ordnung schaffen fällt jetzt leicht.' },
        { date: '2027-01-22', title: 'Vollmond im Löwen', text: 'Ein Tag für Ruhe und Innenschau. Was du loslässt, schafft Platz.' },
        { date: '2027-01-25', title: 'Mond in deinem Zeichen', text: 'Du siehst klarer, was dir wichtig ist. Ein guter Tag für eine persönliche Bilanz.' },
      ],
    },
    libra: {
      description:
        'Monatshoroskop Waage Januar 2027: Neumond im Bereich Zuhause, Saturn im Partnerbereich, Sonne ab 20. Januar im Herzensbereich. Liebe, Beruf, wichtige Tage.',
      teaser: 'Der Januar beginnt bei dir zuhause und endet mit mehr Leichtigkeit, sobald die Sonne am 20. Januar in deinen Herzensbereich wechselt.',
      overview: [
        'Der Neumond im Steinbock am 7. Januar fällt in deinen Bereich für Zuhause, Familie und Herkunft. Du suchst nach festem Boden für das neue Jahr. Vielleicht möchtest du deine Wohnung umgestalten, alte Familienthemen klären oder einfach mehr Zeit an dem Ort verbringen, an dem du dich sicher fühlst.',
        'Ab der Monatsmitte wird es leichter. Merkur wechselt am 13. Januar, die Sonne am 20. Januar in den Wassermann, ein Luftzeichen wie deines, in deinen Bereich für Freude, Liebe und Kreativität. Die zweite Monatshälfte schenkt dir mehr Lust am Spiel, an Begegnungen und an allem, was dein Herz leichter macht.',
      ],
      love: [
        'Saturn steht den ganzen Monat im Widder, deinem Gegenzeichen. In Beziehungen geht es um Verbindlichkeit: Was seid ihr bereit, gemeinsam zu tragen? Das kann ernst klingen, aber es schafft Vertrauen. Ab dem 20. Januar bringt die Sonne in deinem Herzensbereich wieder mehr Wärme und Spontaneität ins Spiel.',
        'Venus, deine Herrscherin, wechselt am 7. Januar in den Schützen, in deinen Kommunikationsbereich. Flirts per Nachricht, lange Gespräche und kleine Ausflüge können jetzt besonders verbindend sein.',
      ],
      career: [
        'Bis zum 7. Januar steht Venus im Skorpion, in deinem Bereich für Geld und Selbstwert. Ein guter Moment, um dir anzuschauen, wofür du dein Geld ausgibst und ob es zu deinen Werten passt. Danach stehen Gespräche im Vordergrund: Mit Venus im Schützen fällt es dir leicht, freundlich und überzeugend zu verhandeln.',
        'Der Vollmond am 22. Januar im Löwen beleuchtet deinen Bereich für Netzwerke und Freundschaften. Jupiter steht dort rückläufig. Ein früherer Kontakt kann wieder wichtig werden. Pflege Beziehungen, ohne gleich etwas davon zu erwarten.',
        'Uranus steht rückläufig in den Zwillingen, in deinem Bereich für Weiterbildung und Weltbild. Ein Plan, der dich schon länger beschäftigt, braucht noch Reifezeit.',
      ],
      wellbeing: [
        'Mars läuft ab dem 10. Januar rückläufig durch deinen zwölften Bereich, den des Rückzugs. Vielleicht spürst du eine innere Unruhe, die keinen klaren Grund hat. Bewegung an der frischen Luft, ein ruhiger Abend oder ein Gespräch mit einer vertrauten Person können helfen, sie zu lösen. Du musst nicht immer alles ausgleichen.',
        'Mit der Sonne im Wassermann ab dem 20. Januar kehrt die Lust auf Kultur, Musik und schöne Dinge zurück. Ein Konzert, ein Museumsnachmittag oder ein kreatives Projekt kann dir genau die Leichtigkeit geben, die dir in der ersten Monatshälfte vielleicht gefehlt hat.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Neumond im Steinbock', text: 'Der Neumond in deinem Bereich für Zuhause. Was brauchst du, um dich dieses Jahr geborgen zu fühlen?' },
        { date: '2027-01-13', title: 'Merkur wechselt in den Wassermann', text: 'Kreative Ideen und verspielte Gespräche bekommen Rückenwind.' },
        { date: '2027-01-20', title: 'Sonne wechselt in den Wassermann', text: 'Vier Wochen mehr Leichtigkeit in Liebe und Freizeit beginnen.' },
        { date: '2027-01-22', title: 'Vollmond im Löwen', text: 'Freundschaften stehen im Licht. Wer ist für dich da, und für wen bist du da?' },
        { date: '2027-01-27', title: 'Mond in deinem Zeichen', text: 'Ein Tag für Schönheit und Harmonie. Gönn dir etwas, das dich ausgleicht.' },
      ],
    },
    scorpio: {
      description:
        'Monatshoroskop Skorpion Januar 2027: Venus verlässt dein Zeichen, Vollmond und Jupiter im Berufsbereich, Halbmond am 29. Januar. Liebe, Beruf und Geld.',
      teaser: 'Venus verabschiedet sich am 7. Januar aus deinem Zeichen, und der Vollmond im Löwen rückt deinen Beruf ins Licht.',
      overview: [
        'Du beginnst das Jahr mit Venus in deinem Zeichen. Bis zum 7. Januar wirkt sie wie ein warmes Licht: Du bist anziehend, und andere suchen deine Nähe. Danach wechselt sie in den Schützen, in deinen Bereich für Geld und Selbstwert. Der Blick wendet sich von deiner Ausstrahlung zu der Frage, was du wert bist und was dir etwas wert ist.',
        'Am 22. Januar steht der Vollmond im Löwen, in deinem Berufsbereich, und Jupiter läuft dort seit Mitte Dezember rückläufig. Ein Projekt oder eine Rolle kann einen Höhepunkt erreichen oder eine ehrliche Bewertung brauchen. Am 29. Januar steht der abnehmende Halbmond in deinem Zeichen und lädt dich ein, Bilanz zu ziehen.',
      ],
      love: [
        'Die ersten Januartage sind für dich besonders liebevoll. Venus in deinem Zeichen verstärkt deine Tiefe und deine Fähigkeit zur Nähe. Wenn du etwas Wichtiges sagen möchtest, dann am besten vor dem 7. Januar. Danach wird die Liebe praktischer: Mit Venus in deinem Geldbereich zeigt sich Zuneigung oft in Taten, im Teilen und im Füreinander-Sorgen.',
        'Ab dem 13. Januar steht Merkur, ab dem 20. Januar die Sonne in deinem Bereich für Zuhause und Familie. Gespräche über das Zusammenleben, über Herkunft oder gemeinsame Pläne für das Heim gewinnen an Gewicht.',
      ],
      career: [
        'Der Vollmond am 22. Januar ist dein beruflicher Moment des Monats. Was du im letzten Halbjahr aufgebaut hast, wird sichtbar, im Guten wie im Unklaren. Weil Jupiter rückläufig ist, lohnt sich ein Blick zurück: Welche Ziele passen noch zu dir? Saturn im Widder fordert dich in deinem Arbeitsalltag zu mehr Struktur auf.',
        'Mars, einer deiner beiden Herrscher, wird am 10. Januar in deinem Bereich für Netzwerke rückläufig. Teamprojekte können ins Stocken geraten. Kläre Zuständigkeiten, bevor sich Missverständnisse festsetzen. Beim Geld spricht Venus im Schützen für großzügige, aber durchdachte Entscheidungen.',
      ],
      wellbeing: [
        'Der Neumond am 7. Januar fällt in deinen Bereich für Kommunikation und Alltagswege. Kleine Veränderungen im Tagesablauf, ein neuer Spazierweg oder ein Buch, das dich herausfordert, können dir frische Energie geben. Wenn sich gegen Monatsende Gefühle verdichten, nimm dir Zeit, sie zu sortieren, statt sie zu verdrängen.',
        'Uranus läuft in den Zwillingen rückwärts, durch deinen achten Bereich. Alte Fragen zu Vertrauen und Kontrolle können leise wieder auftauchen. Du musst sie nicht sofort lösen. Es genügt, sie ehrlich wahrzunehmen.',
      ],
      keyDays: [
        { date: '2027-01-02', title: 'Mond in deinem Zeichen', text: 'Mond und Venus stehen beide bei dir. Ein schöner Tag für Nähe und tiefe Gespräche.' },
        { date: '2027-01-07', title: 'Venus wechselt in den Schützen', text: 'Venus verlässt dein Zeichen. Jetzt geht es um Selbstwert und darum, was dir wirklich wichtig ist.' },
        { date: '2027-01-22', title: 'Vollmond im Löwen', text: 'Dein Berufsbereich im Licht: Feiere, was gelungen ist, und benenne, was sich ändern soll.' },
        { date: '2027-01-29', title: 'Abnehmender Halbmond im Skorpion', text: 'Der Mond in deinem Zeichen: Lass los, was du ins neue Jahr nicht mitnehmen willst.' },
      ],
    },
    sagittarius: {
      description:
        'Monatshoroskop Schütze Januar 2027: Venus ab 7. Januar in deinem Zeichen, Neumond im Geldbereich, Mars rückläufig im Beruf. Liebe, Beruf und wichtige Tage.',
      teaser: 'Venus kommt am 7. Januar in dein Zeichen und macht dich für einige Wochen besonders anziehend.',
      overview: [
        'Am 7. Januar wechselt Venus in dein Zeichen und bleibt dort bis Anfang Februar. Das ist ein Geschenk für den Jahresbeginn: Du wirkst gewinnend, offen und lebensfroh, und andere spüren das. Am selben Abend steht der Neumond im Steinbock, in deinem Bereich für Geld, Besitz und Selbstwert. Der Januar verbindet so Ausstrahlung mit der Frage, was dich wirklich trägt.',
        'Dein Herrscher Jupiter läuft den ganzen Monat rückläufig im Löwen, in deinem Bereich für Reisen, Lernen und Weltbild. Der Vollmond am 22. Januar fällt ebenfalls dorthin. Vielleicht denkst du über eine Reise nach, die du schon lange planst, oder über eine Überzeugung, die sich verändert hat.',
      ],
      love: [
        'Mit Venus in deinem Zeichen ist der Januar dein Monat für die Liebe. Du kannst zeigen, was du fühlst, ohne dich zu verstellen. In einer Beziehung bringst du frischen Wind und Humor mit. Singles dürfen neugierig sein und Einladungen annehmen, auch wenn sie ungewohnt sind. Die Tage vor dem 7. Januar, solange Venus noch im Skorpion und damit in deinem zwölften Bereich steht, sind eher still und innig, vielleicht mit einem Gefühl, das du noch für dich behältst.',
        'Uranus steht den ganzen Monat rückläufig in den Zwillingen, deinem Gegenzeichen. Beziehungen, die sich zuletzt stark verändert haben, brauchen Zeit, um ihre neue Form zu finden. Lass Raum für das, was sich noch entwickelt.',
      ],
      career: [
        'Mars wird am 10. Januar in deinem Berufsbereich rückläufig. Projekte können sich verzögern, Entscheidungen von oben auf sich warten lassen. Das kann frustrieren, besonders wenn du vorwärts willst. Nutze die Zeit, um Unfertiges sauber abzuschließen und deine Position zu stärken.',
        'Der Neumond im Steinbock lädt dich ein, deine Finanzen für das Jahr zu ordnen. Ab dem 13. Januar steht Merkur in deinem Kommunikationsbereich, und Verhandlungen oder Anfragen fallen dir leichter. Prüf Zahlen trotzdem genau, bevor du zusagst.',
        'Ab dem 20. Januar steht auch die Sonne im Wassermann, in deinem Bereich für Kommunikation. Kurze Wege, Telefonate und spontane Treffen bringen jetzt mehr als lange Sitzungen. Schreib deine Ideen auf, bevor sie im Alltag untergehen.',
      ],
      wellbeing: [
        'Saturn steht den ganzen Monat im Widder, in deinem Bereich für Freude und Kreativität. Vielleicht fühlt sich Spaß gerade nach Arbeit an. Erlaube dir, Hobbys ohne Leistungsdruck zu pflegen. Bewegung, die dir Freude macht, und Zeit draußen helfen dir, dein inneres Feuer warmzuhalten. Am 31. Januar kehrt der Mond in dein Zeichen zurück, ein schöner Abschluss für den Monat.',
      ],
      keyDays: [
        { date: '2027-01-04', title: 'Mond in deinem Zeichen', text: 'Ein guter Tag, um Pläne zu schmieden und dich auf das neue Jahr zu freuen.' },
        { date: '2027-01-07', title: 'Venus wechselt in den Schützen', text: 'Venus in deinem Zeichen: Deine Ausstrahlung bekommt für einige Wochen Rückenwind.' },
        { date: '2027-01-10', title: 'Mars wird rückläufig', text: 'Im Beruf heißt es jetzt eher überarbeiten als vorpreschen.' },
        { date: '2027-01-22', title: 'Vollmond im Löwen', text: 'Fernweh und neue Ideen: Was möchtest du dieses Jahr lernen oder entdecken?' },
      ],
    },
    capricorn: {
      description:
        'Monatshoroskop Steinbock Januar 2027: Neumond in deinem Zeichen am 7. Januar, Merkur und Sonne im Geldbereich. Liebe, Beruf, Geld und wichtige Tage.',
      teaser: 'Der Neumond am 7. Januar steht in deinem eigenen Zeichen: dein persönlicher Neujahrsmoment.',
      overview: [
        'Für dich beginnt das Jahr gleich zweimal: mit dem Kalender und mit dem Neumond am 7. Januar in deinem eigenen Zeichen. Die Sonne steht bis zum 20. Januar bei dir, Merkur bis zum 13. Januar. Das ist dein persönlicher Neujahrsmoment. Welche Absicht willst du in dieses Jahr tragen, und woran wirst du merken, dass du ihr treu bleibst?',
        'Danach wandert der Schwerpunkt in deinen Bereich für Geld und Selbstwert. Merkur wechselt am 13. Januar, die Sonne am 20. Januar in den Wassermann. Die zweite Monatshälfte eignet sich, um Finanzen zu ordnen, Preise zu überdenken oder dir klarzumachen, was deine Arbeit wert ist.',
      ],
      love: [
        'Venus steht bis zum 7. Januar im Skorpion, in deinem Bereich für Freundschaften. Aus einer Freundschaft kann sich mehr Nähe entwickeln, oder du merkst, wie wichtig dir dein Kreis ist. Danach zieht Venus in den Schützen, in deinen zwölften Bereich: Die Liebe wird leiser, inniger, vielleicht auch etwas geheimnisvoller. Nicht alles muss sofort öffentlich werden.',
        'Der Vollmond am 22. Januar fällt in deinen Bereich für Vertrauen und Verbundenheit. Ein Gespräch über Gefühle, die du sonst gern kontrollierst, kann befreiend wirken.',
      ],
      career: [
        'Mit dem Neumond in deinem Zeichen hast du viel Gestaltungskraft. Setz dir Ziele, die zu dir passen, nicht zu den Erwartungen anderer. Mars wird am 10. Januar in deinem Bereich für Weiterbildung und Reisen rückläufig. Kurse, Studienpläne oder Geschäftsreisen können sich verschieben. Prüf, ob sie dir wirklich dienen, bevor du Zeit und Geld investierst.',
        'Beim Geld ist die zweite Monatshälfte stark. Mit Merkur im Wassermann ab dem 13. Januar kannst du gute Gespräche über Honorar oder Gehalt führen, vorausgesetzt, du kennst deine Zahlen. Und der Vollmond am 22. Januar zeigt, wo gemeinsames Geld klare Absprachen braucht.',
      ],
      wellbeing: [
        'Dein Herrscher Saturn steht den ganzen Monat im Widder, in deinem Bereich für Zuhause und Familie. Vielleicht trägst du dort gerade viel Verantwortung. Achte darauf, dass dein Rückzugsort auch wirklich einer bleibt. Ein fester Feierabend und Zeit ohne Pflichten helfen dir, deine Kräfte einzuteilen.',
        'Uranus, rückläufig in den Zwillingen, berührt deinen Bereich für Arbeitsalltag und Routinen. Gewohnheiten, die du im letzten Jahr verändert hast, kannst du jetzt in Ruhe prüfen: Was hat sich bewährt, und was war nur ein Versuch?',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Neumond im Steinbock', text: 'Der Neumond in deinem Zeichen: Schreib deine Absicht für das Jahr auf, in deinen eigenen Worten.' },
        { date: '2027-01-10', title: 'Mars wird rückläufig', text: 'Weiterbildung und Reisepläne brauchen Überarbeitung. Lieber prüfen als buchen.' },
        { date: '2027-01-13', title: 'Merkur wechselt in den Wassermann', text: 'Geldfragen rücken in den Fokus. Gute Zeit für ein klärendes Gespräch über Zahlen.' },
        { date: '2027-01-20', title: 'Sonne wechselt in den Wassermann', text: 'Die Sonne verlässt dein Zeichen. Jetzt geht es um das, was du dir aufbauen willst.' },
        { date: '2027-01-22', title: 'Vollmond im Löwen', text: 'Tiefe Gefühle und Vertrauen stehen im Licht. Lass zu, was du sonst gut verwahrst.' },
      ],
    },
    aquarius: {
      description:
        'Monatshoroskop Wassermann Januar 2027: Merkur ab 13. und Sonne ab 20. Januar in deinem Zeichen, Vollmond im Partnerbereich. Liebe, Beruf und wichtige Tage.',
      teaser: 'Ab dem 13. Januar kommt Merkur, ab dem 20. Januar die Sonne in dein Zeichen: Deine Saison beginnt.',
      overview: [
        'Der Januar hat für dich zwei Hälften. Bis zur Monatsmitte stehen Sonne und Merkur im Steinbock, in deinem Bereich für Rückzug und Innenschau, und der Neumond am 7. Januar fällt ebenfalls dorthin. Das ist eine stille Zeit, in der du Kraft sammelst, Altes verabschiedest und dich innerlich auf das neue Jahr einstimmst.',
        'Dann kehrt sich die Stimmung um. Merkur wechselt am 13. Januar in dein Zeichen, die Sonne folgt am 20. Januar. Deine Ideen werden lauter, dein Auftreten klarer. Pluto steht bereits in deinem Zeichen und vertieft diesen Prozess: Es geht darum, dich nicht nur zu zeigen, sondern dich auch zu verändern.',
      ],
      love: [
        'Venus wechselt am 7. Januar in den Schützen, in deinen Bereich für Freundschaften und Netzwerke. Neue Kontakte entstehen leicht, und aus einer Begegnung in der Gruppe kann sich etwas Persönliches entwickeln. Der Vollmond am 22. Januar steht im Löwen, deinem Gegenzeichen. Jupiter läuft dort rückläufig. Beziehungen stehen im Licht: Was gibst du, was bekommst du, und ist das für euch beide stimmig?',
        'Wer in einer Partnerschaft lebt, spürt vielleicht, dass ein altes Thema wieder auftaucht. Das ist eine Chance, es diesmal anders zu lösen.',
      ],
      career: [
        'Bis zum 7. Januar steht Venus im Skorpion, in deinem Berufsbereich. Charme und Diplomatie helfen dir in den ersten Tagen des Jahres. Ab dem 13. Januar steht Merkur in deinem Zeichen: Du kannst Ideen präsentieren, Projekte vorschlagen und dich für deine Anliegen einsetzen.',
        'Mars wird am 10. Januar in deinem achten Bereich rückläufig, dem Bereich von gemeinsamem Geld und Verpflichtungen. Verträge, Kredite oder geteilte Kosten verdienen besondere Aufmerksamkeit. Prüf Details lieber in Ruhe, statt unter Zeitdruck zu unterschreiben.',
        'Saturn steht den ganzen Monat im Widder, in deinem Bereich für Kommunikation und Lernen. Was du sagst, hat Gewicht. Formuliere sorgfältig, gerade in E-Mails und Nachrichten, und nimm dir Zeit für eine Fähigkeit, die du schon lange vertiefen willst.',
      ],
      wellbeing: [
        'Der Neumond in deinem zwölften Bereich lädt dich ein, das Jahr langsam zu beginnen. Schlaf, Stille und Zeit für dich sind in der ersten Monatshälfte keine Schwäche, sondern Vorbereitung. Ab dem 20. Januar kehrt die Energie zurück. Nutze sie für etwas, das dich wirklich begeistert.',
        'Uranus, dein moderner Herrscher, geht in den Zwillingen rückwärts, durch deinen Bereich für Freude und Kreativität. Projekte, die liegen geblieben sind, können wieder Lust machen, wenn du sie ohne Druck anfasst.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Neumond im Steinbock', text: 'Ein leiser Neubeginn: Was möchtest du hinter dir lassen, bevor deine Saison beginnt?' },
        { date: '2027-01-09', title: 'Mond in deinem Zeichen', text: 'Ein Tag für eigene Ideen. Halte fest, was dir einfällt.' },
        { date: '2027-01-13', title: 'Merkur wechselt in den Wassermann', text: 'Merkur in deinem Zeichen: Gedanken werden klar, Worte treffend.' },
        { date: '2027-01-20', title: 'Sonne wechselt in den Wassermann', text: 'Deine Saison beginnt. Zeit, dich zu zeigen, wie du bist.' },
        { date: '2027-01-22', title: 'Vollmond im Löwen', text: 'Dein Gegenzeichen ist beleuchtet. Beziehungen verlangen ehrliche Antworten.' },
      ],
    },
    pisces: {
      description:
        'Monatshoroskop Fische Januar 2027: Venus ab 7. Januar im Berufsbereich, Mars rückläufig in deinem Gegenzeichen. Liebe, Beruf, Rückzug und wichtige Tage.',
      teaser: 'Venus bringt ab dem 7. Januar Charme in deinen Beruf, während Mars in deinem Gegenzeichen Beziehungen auf die Probe stellt.',
      overview: [
        'Der Neumond am 7. Januar fällt in deinen Bereich für Freundschaften, Gemeinschaft und Zukunftspläne. Welche Menschen möchtest du in diesem Jahr um dich haben? Welche Gruppe passt zu dir? Der Steinbock-Neumond gibt dir dafür einen nüchternen, aber freundlichen Blick.',
        'Am selben Tag wechselt Venus in den Schützen, in deinen Berufsbereich, und bleibt dort bis Anfang Februar. Ab dem 20. Januar steht die Sonne im Wassermann, in deinem zwölften Bereich: Kurz vor deiner eigenen Saison wird der Monat stiller und nachdenklicher.',
      ],
      love: [
        'Mars wird am 10. Januar in der Jungfrau rückläufig, deinem Gegenzeichen. In Beziehungen kann das Reibung bringen, vielleicht kehren alte Konflikte zurück. Statt dich zurückzuziehen, kannst du in Ruhe sagen, was du brauchst. Rückläufiger Mars ist eine Gelegenheit, Muster zu erkennen, nicht ein Urteil über die Beziehung.',
        'Bis zum 7. Januar steht Venus im Skorpion, einem Wasserzeichen wie deinem, in deinem Bereich für Weltbild und Ferne. Die ersten Tage des Jahres können romantisch und tiefgründig sein, vielleicht mit einem Menschen, der dir eine neue Sicht schenkt.',
        'Ab dem 13. Januar steht Merkur in deinem zwölften Bereich. Manche Gefühle lassen sich jetzt leichter schreiben als sagen. Ein Brief oder eine lange Nachricht kann zeigen, was dir am Herzen liegt.',
      ],
      career: [
        'Mit Venus im Berufsbereich ab dem 7. Januar wirkst du im Job sympathisch und überzeugend. Ein guter Monat, um Beziehungen zu Kolleginnen, Kunden oder Vorgesetzten zu pflegen. Der Vollmond am 22. Januar fällt in deinen Bereich für Arbeitsalltag, und Jupiter steht dort rückläufig. Vielleicht merkst du, dass manche Abläufe dich mehr Kraft kosten, als sie sollten.',
        'Beim Geld stehen Saturn und Neptun den ganzen Monat im Widder, in deinem Bereich für Besitz und Einkommen. Das spricht für Klarheit und Ordnung. Wunschdenken hilft dir weniger als ein ehrlicher Kassensturz.',
      ],
      wellbeing: [
        'Ab dem 13. Januar steht Merkur, ab dem 20. Januar die Sonne in deinem zwölften Bereich. Du brauchst jetzt mehr Ruhe als sonst, und das ist in Ordnung. Musik, Wasser, kreative Stunden oder einfach Zeit ohne Verpflichtungen helfen dir, dich auf deine Saison vorzubereiten. Als Wasserzeichen spürst du Stimmungen anderer oft stark. Achte in diesem Monat darauf, dich nicht für alles verantwortlich zu fühlen, was um dich herum geschieht.',
        'Uranus läuft rückläufig in den Zwillingen, in deinem Bereich für Zuhause und Familie. Wenn dich häusliche Veränderungen beschäftigen, lass Entscheidungen reifen, bevor du sie mit anderen Plänen verknüpfst.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Venus wechselt in den Schützen', text: 'Venus in deinem Berufsbereich: Freundlichkeit öffnet Türen.' },
        { date: '2027-01-10', title: 'Mars wird rückläufig', text: 'Mars in deinem Gegenzeichen: Alte Beziehungsthemen wollen gesehen werden.' },
        { date: '2027-01-12', title: 'Mond in deinem Zeichen', text: 'Ein Tag, an dem du deiner Intuition gut trauen kannst.' },
        { date: '2027-01-20', title: 'Sonne wechselt in den Wassermann', text: 'Vier Wochen Rückzug beginnen. Gönn dir Stille, bevor deine Saison kommt.' },
        { date: '2027-01-22', title: 'Vollmond im Löwen', text: 'Dein Arbeitsalltag steht im Licht. Was kannst du vereinfachen?' },
      ],
    },
  },
}
