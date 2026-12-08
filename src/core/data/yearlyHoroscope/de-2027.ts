/**
 * Jahreshoroskop 2027, German. Every dated statement below follows from the computed sky of
 * 2027 (src/features/astro/yearly/transits.ts, Zurich time) and is checked in
 * src/features/astro/yearly/content.test.ts:
 *   Jupiter im Löwen bis 26. Juli, dann in der Jungfrau; rückläufig bis 13. April
 *   Saturn das ganze Jahr im Widder; rückläufig 9. August – 24. Dezember
 *   Merkur rückläufig 9. Februar – 3. März (Fische → Wassermann), 10. Juni – 4. Juli
 *     (Krebs → Zwillinge), 7. – 28. Oktober (Skorpion → Waage); Venus 2027 nie rückläufig
 *   Mars rückläufig 10. Januar – 1. April (Jungfrau → Löwe); im Löwen 21. Februar – 14. Mai
 *   Finsternisse: 6. Februar ringförmig (Wassermann), 21. Februar Halbschatten (Jungfrau),
 *     18. Juli Halbschatten (Steinbock), 2. August total (Löwe), 17. August Halbschatten (Wassermann)
 * Houses are whole-sign "solar houses" counted from the sun sign.
 *
 * Editorial line: astrology as a mirror for reflection. No predictions of events, no health,
 * money or legal advice; "kann", "lädt ein", never "wird passieren".
 */
import type { YearlyTexts } from '../yearlyHoroscopeContent'

export const DE_2027: YearlyTexts = {
  year: 2027,
  published: new Date('2026-12-08T00:00:00Z'),
  modified: new Date('2026-12-08T00:00:00Z'),
  hubIntro:
    'Wie fühlt sich 2027 für dein Sternzeichen an? Hier findest du für alle 12 Zeichen einen Ausblick auf Liebe, Beruf und Geld, auf das erste und das zweite Halbjahr und die wichtigen Zeiträume des Jahres. Die Daten sind astronomisch berechnet, die Deutung ist eine Einladung zum Nachdenken, keine Vorhersage.',
  hubOverview: [
    'Drei Linien prägen den Himmel 2027. Jupiter, der Planet der Erweiterung, steht bis zum 26. Juli im Löwen und wechselt dann in die Jungfrau: Die erste Jahreshälfte lädt dazu ein, sich zu zeigen, die zweite dazu, Dinge ordentlich zu Ende zu bauen. Saturn bleibt das ganze Jahr im Widder und fragt jedes Zeichen auf seine Weise, wofür es Verantwortung übernehmen will.',
    'Die Finsternisse fallen 2027 vor allem auf die Achse Löwe–Wassermann, mit der ringförmigen Sonnenfinsternis am 6. Februar und der totalen Sonnenfinsternis am 2. August als Höhepunkten. Für Löwe und Wassermann ist das ein Jahr der Standortbestimmung, für Stier und Skorpion berührt es Beruf und Zuhause.',
    'Merkur läuft dreimal rückläufig, Mars zu Jahresbeginn bis zum 1. April. Venus dagegen bleibt 2027 das ganze Jahr direktläufig: Gefühle und Beziehungen bekommen keinen der bekannten „Rückwärtsgänge“. Welche dieser Linien dich betreffen, hängt davon ab, in welchem Bereich deines Horoskops sie stehen. Das zeigt jede Sternzeichen-Seite einzeln.',
  ],
  signs: {
    aries: {
      description:
        'Jahreshoroskop 2027 Widder: Saturn steht das ganze Jahr in deinem Zeichen. Liebe, Beruf und Geld, beide Halbjahre und die wichtigen Daten, berechnet.',
      summary: [
        '2027 steht Saturn das ganze Jahr in deinem Zeichen, und das macht es zu einem Jahr, in dem du an deinem eigenen Fundament baust.',
        'Bis Ende Juli schenkt dir Jupiter im Löwen Leichtigkeit für Liebe, Spiel und kreative Projekte.',
        'Danach wird es praktischer: Ab dem 26. Juli geht es um deinen Arbeitsalltag und die Gewohnheiten, die dich tragen.',
      ],
      love: [
        'Für die Liebe ist die erste Jahreshälfte die leichtere. Jupiter läuft bis zum 26. Juli durch deinen fünften Bereich, den der Verliebtheit, des Flirts und der Freude. Ab dem 13. April, wenn er wieder direktläufig ist, fällt es dir oft leichter, Zuneigung offen zu zeigen. Der schönste Abschnitt liegt zwischen dem 20. April und dem 14. Mai, wenn Venus durch dein eigenes Zeichen zieht: eine gute Zeit, um dich zu zeigen, wie du bist, statt wie du glaubst sein zu müssen.',
        'Saturn in deinem Zeichen macht dich in Beziehungen ernster. Vielleicht merkst du, dass dir halbe Sachen nicht mehr genügen und du wissen willst, woran du bist. Das kann eine Partnerschaft vertiefen, wenn ihr darüber sprecht, was jeder von euch tragen kann. Vom 7. bis 28. Oktober läuft Merkur rückläufig in deinen Partnerschaftsbereich hinein. Missverständnisse sind dann wahrscheinlicher als sonst. Frag lieber einmal mehr nach, bevor du dich ärgerst.',
      ],
      career: [
        'Beruflich ist 2027 kein Jahr für Abkürzungen. Saturn belohnt, was du Schritt für Schritt aufbaust, und er zeigt dir, wo du dich übernommen hast. Zu Jahresbeginn läuft Mars, dein Herrscher, vom 10. Januar bis 1. April rückläufig. Projekte stocken leichter, und Ungeduld kostet mehr Kraft als sonst. Nutze diese Wochen, um Liegengebliebenes abzuschließen, statt Neues anzustoßen.',
        'Ab dem 26. Juli steht Jupiter in deinem Bereich für Arbeit und Alltag. Das spricht für bessere Abläufe, neue Aufgaben oder ein Umfeld, in dem du dich mehr einbringen kannst. Die Halbschatten-Mondfinsternis am 18. Juli fällt in deinen Bereich für Beruf und Ansehen: ein Moment, um ehrlich Bilanz zu ziehen, wohin du eigentlich willst. Beim Geld spricht Saturn für Übersicht statt Risiko: Ein klares Budget gibt dir in diesem Jahr mehr Freiheit als ein schneller Gewinn.',
      ],
      firstHalf: [
        'Das Jahr beginnt gebremst. Mars ist rückläufig, und Merkur läuft vom 9. Februar bis 3. März rückwärts durch deinen zwölften Bereich, den des Rückzugs. Gönn dir in dieser Zeit mehr Ruhe, als du gewohnt bist. Ab April löst sich der Knoten: Mars wird am 1. April direktläufig, Jupiter am 13. April, und ab dem 20. April steht Venus in deinem Zeichen. Der Frühling ist dein stärkster Abschnitt.',
        'Vom 10. Juni bis 4. Juli wendet sich Merkur rückläufig Familie und Zuhause zu. Alte Gespräche mit Angehörigen können wieder aufkommen. Das ist eine Chance, Dinge zu klären, wenn du zuhörst, bevor du antwortest.',
      ],
      secondHalf: [
        'Mit Jupiters Wechsel in die Jungfrau am 26. Juli verschiebt sich dein Fokus vom Vergnügen zur Arbeit. Ab dem 9. August läuft Saturn in deinem Zeichen rückläufig, bis zum 24. Dezember. In dieser Zeit prüfst du, ob die Verpflichtungen, die du im Frühjahr eingegangen bist, noch zu dir passen.',
        'Der Oktober stellt mit dem rückläufigen Merkur Beziehungen und Absprachen auf den Prüfstand. Zum Jahresende, wenn Saturn wieder direktläufig wird, weißt du oft klarer, wofür du dich 2028 einsetzen willst.',
      ],
    },
    taurus: {
      description:
        'Jahreshoroskop 2027 Stier: Finsternisse bewegen Beruf und Zuhause, Venus kommt im Mai in dein Zeichen. Liebe, Beruf, Geld und die wichtigen Daten.',
      summary: [
        '2027 bewegen die Finsternisse für dich die Achse zwischen Zuhause und Beruf: Wo willst du verwurzelt sein, und wofür willst du gesehen werden?',
        'Bis Ende Juli lenkt Jupiter deine Aufmerksamkeit auf Familie, Wohnen und innere Sicherheit.',
        'Ab dem 26. Juli wird das Jahr leichter und verspielter, denn dann wandert Jupiter in deinen Bereich für Liebe und Freude.',
      ],
      love: [
        'Dein Liebesjahr hat zwei Gesichter. In der ersten Hälfte geht es weniger um Romantik als um Geborgenheit: Jupiter steht in deinem vierten Bereich, und viele Stiere investieren jetzt in ein gemeinsames Zuhause oder in die Familie. Vom 14. Mai bis 8. Juni ist Venus, dein Herrscher, in deinem Zeichen. Das sind die Wochen, in denen du am meisten Wärme ausstrahlst und leichter auf andere zugehst.',
        'Ab dem 26. Juli steht Jupiter in deinem fünften Bereich. Das lädt zu mehr Spiel, Flirt und gemeinsamer Freude ein, für Singles wie für Paare. Vom 7. bis 28. Oktober beginnt Merkur seine Rückläufigkeit in deinem Partnerschaftsbereich. Wenn alte Streitpunkte wieder auftauchen, ist das eine Gelegenheit, sie ruhiger zu besprechen als beim ersten Mal.',
      ],
      career: [
        'Beruflich setzen zwei Finsternisse Akzente: die ringförmige Sonnenfinsternis am 6. Februar und die Halbschatten-Mondfinsternis am 17. August, beide in deinem Bereich für Beruf und Ansehen. Solche Zeitpunkte eignen sich, um zu prüfen, ob dein Weg noch deiner ist. Merkur läuft vom 9. Februar bis 3. März rückläufig in genau diesen Bereich hinein. Pläne, die im Februar entstehen, profitieren von einer zweiten Durchsicht im März.',
        'Beim Geld steht Uranus weiter in deinem zweiten Bereich und hält deine Einnahmen in Bewegung. Merkur läuft vom 10. Juni bis 4. Juli rückläufig in dieses Feld zurück. Prüfe in diesen Wochen Verträge, Abos und Ausgaben genauer, bevor du unterschreibst. Saturn steht in deinem zwölften Bereich: Vieles, was du 2027 leistest, geschieht im Hintergrund. Es ist trotzdem nicht umsonst.',
      ],
      firstHalf: [
        'Die ersten Monate drehen sich um Zuhause und Herkunft. Mars ist vom 10. Januar bis 1. April rückläufig und steht ab dem 21. Februar in deinem vierten Bereich. Spannungen in der Familie oder Pläne rund ums Wohnen können sich ziehen. Geduld lohnt sich hier mehr als Druck.',
        'Die Finsternis am 6. Februar bringt den Beruf ins Spiel. Ab Mitte Mai, wenn Venus in dein Zeichen kommt, fühlst du dich wieder mehr bei dir.',
      ],
      secondHalf: [
        'Die totale Sonnenfinsternis am 2. August fällt in deinen Bereich für Zuhause und Familie, nur eine Woche nach Jupiters Wechsel in die Jungfrau. Das kann ein Zeitpunkt sein, an dem du einen Neuanfang im Privaten bewusst setzt. Zwei Wochen später, am 17. August, zeigt die Mondfinsternis, wie das zu deinen beruflichen Zielen passt.',
        'Saturn läuft vom 9. August bis 24. Dezember rückläufig durch deinen Bereich des Rückzugs. Plane bewusst Pausen ein. Der Herbst eignet sich, um Altes abzuschließen, bevor Saturn in den kommenden Jahren dein eigenes Zeichen erreicht.',
      ],
    },
    gemini: {
      description:
        'Jahreshoroskop 2027 Zwillinge: Uranus in deinem Zeichen, Jupiter erst im Austausch, dann bei Zuhause und Familie. Liebe, Beruf, Geld und Daten.',
      summary: [
        '2027 steht Uranus weiter in deinem Zeichen und hält dein Bedürfnis nach Freiheit und Veränderung wach.',
        'Bis zum 26. Juli unterstützt dich Jupiter bei allem, was mit Lernen, Schreiben und Austausch zu tun hat.',
        'In der zweiten Jahreshälfte rückt dein Zuhause in den Mittelpunkt, und Fragen nach Familie und Wurzeln werden wichtiger.',
      ],
      love: [
        'Venus besucht dein Zeichen vom 8. Juni bis 3. Juli, und genau in diese Wochen fällt der rückläufige Merkur, dein Herrscher, der am 4. Juli in den Zwillingen wieder direktläufig wird. Das spricht weniger für den schnellen Flirt als für Begegnungen mit Menschen, die du schon kennst. Ein Gespräch, das lange gefehlt hat, kann jetzt gelingen.',
        'Saturn steht 2027 in deinem Bereich für Freundschaften. Aus einer Freundschaft kann langsam mehr werden, und bestehende Beziehungen gewinnen, wenn ihr einen gemeinsamen Freundeskreis oder ein gemeinsames Ziel pflegt. Uranus in deinem Zeichen macht dich unabhängiger. Sag offen, wie viel Raum du brauchst, statt einfach auf Abstand zu gehen. Vom 7. bis 28. Oktober läuft Merkur rückläufig in deinen Bereich der Liebe: gut für Versöhnungen, weniger für vorschnelle Entscheidungen.',
      ],
      career: [
        'Jupiter läuft bis zum 26. Juli durch deinen dritten Bereich, den der Kommunikation. Kurse, Texte, Präsentationen und Netzwerke tragen jetzt besonders gut. Saturn in deinem Bereich für Netzwerke zeigt, auf welche Kontakte du dich langfristig verlassen kannst. Vom 9. Februar bis 3. März läuft Merkur rückläufig durch deine Bereiche für Beruf und Weiterbildung. Nimm dir Zeit für Prüfungen, Bewerbungen und Verträge, und lies das Kleingedruckte zweimal.',
        'Beim Geld beginnt die Rückläufigkeit vom 10. Juni in deinem zweiten Bereich. Ausgaben, die du im Juni spontan beschließt, sehen im Juli vielleicht anders aus. Ab dem 26. Juli wird Jupiter in deinem Bereich für Zuhause aktiv. Für manche Zwillinge bedeutet das, im Homeoffice oder in einem Familienprojekt neue Möglichkeiten zu finden.',
      ],
      firstHalf: [
        'Mars ist vom 10. Januar bis 1. April rückläufig und steht bis zum 21. Februar in deinem Bereich für Zuhause. Zu Jahresbeginn kann es dort rumpeln. Die Halbschatten-Mondfinsternis in der Nacht auf den 21. Februar fällt in denselben Bereich und zeigt, was in deinem Privatleben Pflege braucht.',
        'Danach öffnet sich der Frühling für Austausch, Reisen in der Nähe und Lernen. Im Juni treffen Venus und der rückläufige Merkur in deinem Zeichen zusammen. Das ist eine gute Zeit, um dich neu zu sortieren.',
      ],
      secondHalf: [
        'Ab dem 26. Juli steht Jupiter in der Jungfrau, im Quadrat zu deinem Zeichen. Das Zuhause, die Familie oder ein Umzug können mehr Raum einnehmen, als du geplant hast, und es kann sich lohnen, ihnen diesen Raum zu geben.',
        'Im Oktober wird Merkur erneut rückläufig, diesmal zwischen deinen Bereichen für Arbeit und Liebe. Saturn läuft vom 9. August bis 24. Dezember rückläufig durch deinen Freundesbereich. Zum Jahresende siehst du klarer, welche Verbindungen bleiben.',
      ],
    },
    cancer: {
      description:
        'Jahreshoroskop 2027 Krebs: Saturn fordert dich im Beruf, Jupiter stärkt bis Juli dein Geld. Liebe, Beruf, die zwei Halbjahre und die wichtigen Daten.',
      summary: [
        '2027 fordert dich Saturn im Beruf, denn das ganze Jahr steht er im Quadrat zu deinem Zeichen in deinem Bereich für Ziele und Verantwortung.',
        'Jupiter stärkt bis zum 26. Juli deine Finanzen und dein Gefühl für den eigenen Wert.',
        'Der Juli wird zum persönlichen Wendepunkt, mit Venus in deinem Zeichen und einer Mondfinsternis in deinem Partnerschaftsbereich.',
      ],
      love: [
        'Der wichtigste Monat für deine Beziehungen ist der Juli. Vom 3. bis 27. Juli steht Venus in deinem Zeichen, und am 18. Juli fällt eine Halbschatten-Mondfinsternis in den Steinbock, dein Gegenzeichen. Wie viel Nähe willst du, und wie viel gibst du? Diese Frage kann dann deutlich werden. Paare können Rollen klären, Singles merken, welche Art von Partner ihnen wirklich guttut.',
        'Vorher läuft Merkur vom 10. Juni bis 4. Juli rückläufig, beginnend in deinem Zeichen. Rund um deinen Geburtstag sind Missverständnisse und verspätete Nachrichten wahrscheinlicher. Nimm sie nicht persönlich. Saturn lässt dir 2027 wenig freie Zeit. Die Liebe braucht feste Termine, sonst kommt sie zu kurz. Vom 7. bis 28. Oktober bringt Merkur alte Gefühle oder eine frühere Liebe noch einmal zur Sprache.',
      ],
      career: [
        'Saturn steht das ganze Jahr in deinem zehnten Bereich, dem für Beruf und Verantwortung. Mehr Verantwortung ist möglich, aber sie kommt meist mit mehr Arbeit und klareren Erwartungen. Es geht weniger um schnellen Aufstieg als darum, dir einen Ruf aufzubauen, der hält. Ab dem 9. August läuft Saturn rückläufig. Bis zum 24. Dezember prüfst du, welche Rolle du wirklich übernehmen willst.',
        'Beim Geld hast du in der ersten Jahreshälfte Rückenwind: Jupiter steht bis zum 26. Juli in deinem zweiten Bereich. Mars ist vom 21. Februar bis 14. Mai ebenfalls dort und bis zum 1. April rückläufig. Vorsicht also mit Spontankäufen und Ausgaben aus Frust. Die totale Sonnenfinsternis am 2. August trifft ebenfalls dein Geldhaus: ein guter Moment, um zu prüfen, was dir Sicherheit gibt und was nur so aussieht.',
      ],
      firstHalf: [
        'Die ersten Monate drehen sich um Einkommen, Besitz und Selbstwert. Jupiter ist bis zum 13. April rückläufig. Was du vorbereitest, kommt ab Mitte April meist leichter in Gang. Merkur läuft vom 9. Februar bis 3. März rückläufig durch deine Bereiche für Weiterbildung und gemeinsame Finanzen. Kläre in dieser Zeit offene Fragen zu Geld, das du mit anderen teilst.',
        'Im Juni beginnt Merkur seine Rückläufigkeit in deinem Zeichen. Nimm dir in diesen Wochen bewusst Zeit für dich.',
      ],
      secondHalf: [
        'Der Juli bündelt viel: Venus in deinem Zeichen, die Mondfinsternis am 18. Juli und Jupiters Wechsel in die Jungfrau am 26. Juli. Danach steht Jupiter in deinem dritten Bereich und unterstützt Lernen, Schreiben und Gespräche mit Geschwistern oder Nachbarn.',
        'Im Herbst läuft Saturn rückläufig durch deinen Berufsbereich, und im Oktober ist Merkur zwischen den Bereichen für Liebe und Zuhause rückläufig. Zum Jahresende lohnt sich ein ruhiger Blick zurück: Was hast du dir 2027 beruflich erarbeitet?',
      ],
    },
    leo: {
      description:
        'Jahreshoroskop 2027 Löwe: Jupiter in deinem Zeichen bis Juli, totale Sonnenfinsternis im Löwen am 2. August. Liebe, Beruf, Geld und die Daten.',
      summary: [
        '2027 ist für dich ein besonders bewegtes Jahr: Jupiter steht bis zum 26. Juli in deinem Zeichen, und am 2. August fällt eine totale Sonnenfinsternis in den Löwen.',
        'Es geht darum, wer du sein willst und mit wem du diesen Weg gehst, denn die Finsternisse berühren auch deinen Partnerschaftsbereich.',
        'Ab Ende Juli rückt das Thema Geld nach vorne, wenn Jupiter in deinen zweiten Bereich wechselt.',
      ],
      love: [
        'Deine Beziehungen stehen 2027 im Licht der Finsternisse. Die ringförmige Sonnenfinsternis am 6. Februar und die Halbschatten-Mondfinsternis am 17. August fallen in den Wassermann, dein Gegenzeichen. Ob du neu anfängst, dich bindest oder eine Beziehung neu ordnest: Du spürst in diesem Jahr deutlicher als sonst, was du von einem Partner brauchst. Merkur läuft vom 9. Februar bis 3. März rückläufig in deinen Partnerschaftsbereich zurück. Ein klärendes Gespräch im Februar wirkt dort länger nach.',
        'Vom 27. Juli bis 20. August steht Venus in deinem Zeichen, mitten in der Zeit der totalen Sonnenfinsternis. Du wirkst dann anziehend und offen. Wichtig ist, dass du auch zeigst, was dich verletzlich macht, nicht nur, was dich stark aussehen lässt.',
      ],
      career: [
        'Jupiter in deinem Zeichen bis zum 26. Juli gibt Rückenwind für alles, womit du sichtbar wirst: eine neue Rolle, ein eigenes Projekt, ein Auftritt. Bis zum 13. April ist er noch rückläufig. Was du im ersten Quartal vorbereitest, kann ab dem Frühjahr wachsen. Mars steht vom 21. Februar bis 14. Mai ebenfalls im Löwen, bis zum 1. April rückläufig. Das kann sich anfühlen wie Gas geben mit angezogener Handbremse. Besser, du feilst an deinem Plan, als ihn zu erzwingen.',
        'Ab dem 26. Juli wechselt Jupiter in deinen zweiten Bereich. Einkommen, Besitz und das Gefühl für deinen eigenen Wert stehen dann im Vordergrund. Ein guter Zeitpunkt, um über Honorare oder Gehalt zu sprechen. Saturn steht das ganze Jahr in deinem neunten Bereich, im Trigon zu deinem Zeichen. Er unterstützt Weiterbildung, Abschlüsse und Kontakte ins Ausland, wenn du dranbleibst.',
      ],
      firstHalf: [
        'Die erste Jahreshälfte gehört dir: Jupiter steht in deinem Zeichen, ab dem 21. Februar auch Mars. Die Finsternis am 6. Februar richtet den Blick auf deine Beziehungen. Bis zum 1. April bremst Mars dich noch aus. Ab April kommt mehr in Bewegung.',
        'Vom 10. Juni bis 4. Juli läuft Merkur rückläufig durch deine Bereiche für Rückzug und Freundschaften. Nimm dir vor dem Sommer bewusst eine Pause.',
      ],
      secondHalf: [
        'Ende Juli verlässt Jupiter dein Zeichen, Venus kommt am 27. Juli hinzu, und am 2. August fällt die totale Sonnenfinsternis in den Löwen. Solche Momente eignen sich, um bewusst einen Neubeginn zu setzen. Die Mondfinsternis am 17. August fragt, wie dieser Neubeginn zu deinen Beziehungen passt.',
        'Der Herbst wird ruhiger. Merkur ist im Oktober in deinen Bereichen für Zuhause und Kommunikation rückläufig. Saturn läuft vom 9. August bis 24. Dezember rückläufig. Beides lädt dazu ein, das Jahr zu verarbeiten, bevor du das nächste planst.',
      ],
    },
    virgo: {
      description:
        'Jahreshoroskop 2027 Jungfrau: Ab 26. Juli steht Jupiter in deinem Zeichen, ein neuer Zyklus beginnt. Liebe, Beruf, Geld, zwei Halbjahre und Daten.',
      summary: [
        '2027 teilt sich für dich in zwei Hälften: Bis Ende Juli bereitet Jupiter im Löwen im Stillen etwas vor, ab dem 26. Juli steht er in deinem Zeichen.',
        'Damit beginnt ein neuer Zwölf-Jahres-Zyklus des Wachstums, der dich sichtbarer und zuversichtlicher machen kann.',
        'Zu Jahresbeginn verlangen Mars und eine Mondfinsternis in deinem Zeichen allerdings Geduld mit dir selbst.',
      ],
      love: [
        'Merkur, dein Herrscher, läuft vom 9. Februar bis 3. März rückläufig, und zwar beginnend in den Fischen, deinem Partnerschaftsbereich. Die Halbschatten-Mondfinsternis in der Nacht auf den 21. Februar fällt in dein Zeichen. Im Februar kann sich zeigen, wo du in einer Beziehung zu viel gibst oder zu wenig sagst. Das ist unbequem, aber klärend.',
        'Die schönste Zeit für die Liebe ist der Spätsommer. Ab dem 26. Juli steht Jupiter in deinem Zeichen, und vom 20. August bis 14. September kommt Venus hinzu. Du darfst dann mehr Raum einnehmen und dich so zeigen, wie du bist. Saturn steht 2027 in deinem achten Bereich. Vertrauen und Nähe wollen erarbeitet werden. Wenn sie da sind, tragen sie umso mehr.',
      ],
      career: [
        'Mars steht zu Jahresbeginn in deinem Zeichen und ist vom 10. Januar bis 1. April rückläufig. Projekte brauchen länger, und Ärger über dich selbst kostet Kraft. Nutze die Zeit zum Überarbeiten. Vom 14. Mai bis 15. Juli ist Mars wieder in der Jungfrau, diesmal direktläufig. Jetzt kannst du umsetzen, was im Frühjahr gereift ist. Merkur läuft vom 10. Juni bis 4. Juli rückläufig in deinen Berufsbereich zurück. Überprüfe Abmachungen, bevor du dich festlegst.',
        'Ab dem 26. Juli öffnet Jupiter in deinem Zeichen neue Türen: mehr Sichtbarkeit, mehr Zutrauen, vielleicht eine neue Rolle. Beim Geld steht Saturn in deinem Bereich für gemeinsame Finanzen, Kredite und Steuern. Ordnung schaffen lohnt sich hier. Im Oktober endet die Merkur-Rückläufigkeit in deinem Geldbereich. Kontrolliere in dieser Zeit Rechnungen und Verträge.',
      ],
      firstHalf: [
        'Die ersten Monate fühlen sich eher nach innen gewandt an. Jupiter steht bis zum 26. Juli in deinem zwölften Bereich, dem des Rückzugs, und Mars ist rückläufig. Die Mondfinsternis am 21. Februar in deinem Zeichen kann ein Zeitpunkt sein, um etwas loszulassen, das dich schon länger müde macht.',
        'Ab Mitte Mai kommt mit Mars in deinem Zeichen Energie zurück. Mehr Bewegung, klare Tagesstrukturen und ehrliche Pausen helfen dir, sie gut zu nutzen.',
      ],
      secondHalf: [
        'Ab dem 26. Juli steht Jupiter in der Jungfrau, und das gibt der zweiten Jahreshälfte ihren Ton: Aufbruch, neue Vorhaben, mehr Selbstvertrauen. Venus folgt vom 20. August bis 14. September.',
        'Im Oktober läuft Merkur rückläufig zwischen deinen Bereichen für Kommunikation und Geld. Saturn ist vom 9. August bis 24. Dezember rückläufig. Zum Jahresende lohnt es sich, gemeinsame Finanzen und Verpflichtungen in Ruhe zu ordnen.',
      ],
    },
    libra: {
      description:
        'Jahreshoroskop 2027 Waage: Saturn steht das ganze Jahr in deinem Partnerschaftsbereich. Liebe, Beruf, Geld, beide Halbjahre und die wichtigen Daten.',
      summary: [
        '2027 steht Saturn das ganze Jahr im Widder, deinem Gegenzeichen, und macht Beziehungen zum zentralen Thema deines Jahres.',
        'Bis Ende Juli öffnet dir Jupiter Türen über Freundschaften, Teams und Netzwerke.',
        'Im Herbst rückst du selbst in den Vordergrund, mit Mars und Venus in deinem Zeichen und der Merkur-Wende am 28. Oktober.',
      ],
      love: [
        'Saturn in deinem siebten Bereich fragt: Worauf kannst du dich in deinen Beziehungen verlassen, und worauf andere bei dir? Für Paare kann 2027 ein Jahr der Verbindlichkeit sein, für Singles eines, in dem klarer wird, was sie wirklich suchen. Ab dem 9. August läuft Saturn rückläufig, bis zum 24. Dezember. Was im Frühjahr vereinbart wurde, kommt im Herbst noch einmal auf den Tisch.',
        'Vom 15. Juli bis 2. September steht Mars in deinem Zeichen und macht dich direkter in deinen Wünschen. Vom 14. September bis 8. Oktober folgt Venus, dein Herrscher. Diese Wochen eignen sich besonders für Nähe und Versöhnung. Vom 7. bis 28. Oktober läuft Merkur rückläufig und wird in der Waage wieder direktläufig. Sprich Missverständnisse in dieser Zeit offen an, statt sie zu glätten.',
      ],
      career: [
        'Jupiter steht bis zum 26. Juli in deinem elften Bereich, im Sextil zu deinem Zeichen. Kollegen, Freunde und Netzwerke bringen dich jetzt weiter als Einzelkämpfe. Vom 10. Juni bis 4. Juli läuft Merkur rückläufig durch deinen Berufsbereich. Pläne und Bewerbungen brauchen dann eine zweite Runde. Mit Saturn im Partnerschaftsbereich gilt das auch für Verträge und Kooperationen: genau verhandeln, Rollen schriftlich klären.',
        'Ab dem 26. Juli wandert Jupiter in deinen zwölften Bereich. Viel Arbeit geschieht dann hinter den Kulissen. Das kann eine gute Zeit für Konzepte, Weiterbildung oder ein Projekt sein, das noch nicht öffentlich ist. Beim Geld beginnt Merkurs Rückläufigkeit am 7. Oktober in deinem zweiten Bereich. Prüfe im Oktober Ausgaben und Abrechnungen besonders genau.',
      ],
      firstHalf: [
        'Die erste Jahreshälfte ist gesellig. Jupiter stärkt Freundschaften und gemeinsame Pläne, und ab dem 13. April ist er wieder direktläufig. Vom 9. Februar bis 3. März läuft Merkur rückläufig durch deine Bereiche für Arbeit und Liebe. Halte Absprachen im Job in dieser Zeit lieber schriftlich fest.',
        'Saturn im Widder ist die ganze Zeit spürbar. Beziehungen verlangen Klarheit, und das tut ihnen auf Dauer gut.',
      ],
      secondHalf: [
        'Ab Mitte Juli wird es persönlich: Mars kommt am 15. Juli in dein Zeichen, und die Mondfinsternis am 18. Juli fällt in deinen Bereich für Zuhause und Familie. Danach zieht sich Jupiter in deinen Rückzugsbereich zurück. Gönn dir Ruhe, wenn du sie brauchst.',
        'September und Oktober gehören Venus und Merkur in deinem Zeichen. Wenn Saturn am 24. Dezember wieder direktläufig wird, weißt du meist genauer, welche Beziehungen du ins neue Jahr mitnehmen willst.',
      ],
    },
    scorpio: {
      description:
        'Jahreshoroskop 2027 Skorpion: Jupiter fördert bis Juli deinen Beruf, die Finsternisse bewegen Karriere und Zuhause. Liebe, Geld und die Daten.',
      summary: [
        '2027 stellt Jupiter bis Ende Juli deine beruflichen Ziele ins Licht, und die Finsternisse halten die Spannung zwischen Karriere und Zuhause wach.',
        'Saturn verlangt das ganze Jahr Disziplin im Alltag, bei Arbeit, Routinen und dem Umgang mit deiner Energie.',
        'Der Herbst wird dein persönlicher Höhepunkt, mit Mars und Venus in deinem Zeichen.',
      ],
      love: [
        'Venus steht zu Jahresbeginn bis zum 7. Januar und dann wieder vom 8. Oktober bis 1. November in deinem Zeichen. Mars folgt vom 2. September bis 16. Oktober. Der Herbst ist damit die Zeit, in der du am meisten Anziehung spürst und ausstrahlst. Vom 7. bis 28. Oktober beginnt Merkur seine Rückläufigkeit im Skorpion. Alte Themen oder eine frühere Liebe können sich melden. Entscheide in dieser Zeit nicht nur aus dem Bauch.',
        'Im Februar läuft Merkur vom 9. Februar bis 3. März rückläufig zwischen deinen Bereichen für Liebe und Familie. Gespräche darüber, wie ihr zusammen leben wollt, brauchen dann Geduld. Die Finsternisse am 6. Februar und 17. August fallen in deinen Bereich für Zuhause. Das kann Fragen nach Wohnen und Familie in Beziehungen mit sich bringen.',
      ],
      career: [
        'Jupiter steht bis zum 26. Juli in deinem zehnten Bereich, im Quadrat zu deinem Zeichen. Er bringt Chancen auf Sichtbarkeit und Entwicklung, aber auch die Versuchung, zu viel auf einmal zu wollen. Auch die totale Sonnenfinsternis am 2. August liegt in deinem Berufsbereich und eignet sich, um eine Richtung bewusst zu wählen. Ab dem 26. Juli wechselt Jupiter in deinen elften Bereich, wo Netzwerke und Gruppen dich stützen.',
        'Saturn steht das ganze Jahr in deinem sechsten Bereich. Er fragt, ob dein Arbeitsalltag auf Dauer tragfähig ist: Pausen, Abläufe, die Menge, die du auf dich nimmst. Beim Geld läuft Merkur vom 10. Juni bis 4. Juli rückläufig in deinen Bereich für gemeinsame Finanzen. Verträge, Kredite oder geteilte Kosten verdienen dann eine zweite Prüfung.',
      ],
      firstHalf: [
        'Die erste Jahreshälfte ist beruflich geprägt. Solange Jupiter rückläufig ist, also bis zum 13. April, reift vieles im Stillen; im Frühjahr kann es Gestalt annehmen. Die ringförmige Sonnenfinsternis am 6. Februar fällt in deinen Bereich für Zuhause. Wie gut ist dein Rückzugsort eigentlich, wenn der Beruf viel fordert?',
        'Mars ist vom 10. Januar bis 1. April rückläufig und steht dabei in deinen Bereichen für Netzwerke und Beruf. Teamarbeit kann sich zäh anfühlen. Ab April wird es leichter.',
      ],
      secondHalf: [
        'Der August bringt mit der totalen Sonnenfinsternis am 2. August und der Mondfinsternis am 17. August die Frage zurück, wie Beruf und Privatleben zusammenpassen. Danach wird es persönlicher: Mars kommt am 2. September in dein Zeichen, Venus am 8. Oktober.',
        'Merkur ist vom 7. bis 28. Oktober rückläufig. Er beginnt in deinem Zeichen und endet in deinem Bereich des Rückzugs. Saturn läuft vom 9. August bis 24. Dezember rückläufig durch deinen Arbeitsbereich. Plane den Spätherbst eher als Zeit des Aufräumens denn des Durchstartens.',
      ],
    },
    sagittarius: {
      description:
        'Jahreshoroskop 2027 Schütze: Jupiter, dein Herrscher, öffnet bis Juli neue Horizonte, danach geht es um den Beruf. Liebe, Geld, Halbjahre und Daten.',
      summary: [
        '2027 steht Jupiter, dein Herrscher, bis zum 26. Juli im Trigon zu deinem Zeichen und öffnet Horizonte: Reisen, Lernen, neue Sichtweisen.',
        'Ab Ende Juli rückt der Beruf in den Vordergrund, denn dann steht Jupiter in deinem Bereich für Ziele und Verantwortung.',
        'Saturn stärkt das ganze Jahr, was dir am Herzen liegt, wenn du bereit bist, dich festzulegen.',
      ],
      love: [
        'Venus besucht dein Zeichen 2027 zweimal: vom 7. Januar bis 3. Februar und vom 1. bis 25. November. Das sind die Wochen, in denen du leichter auf andere zugehst. Saturn steht das ganze Jahr in deinem fünften Bereich, dem der Liebe und Kreativität. Die Liebe wird dadurch nicht schwerer, aber ernsthafter. Was du pflegst, wächst. Was du nur nebenbei laufen lässt, verliert an Reiz.',
        'Uranus steht weiter in den Zwillingen, deinem Partnerschaftsbereich. Partner oder Partnerin brauchen Freiraum, und du vielleicht auch. Vom 10. Juni bis 4. Juli läuft Merkur rückläufig in diesen Bereich hinein. Gespräche über Nähe und Distanz gelingen dann besser, wenn ihr euch Zeit lasst.',
      ],
      career: [
        'Bis zum 26. Juli steht Jupiter in deinem neunten Bereich. Weiterbildung, Studium, Projekte mit dem Ausland oder eigene Texte stehen unter einem guten Stern. Die Halbschatten-Mondfinsternis in der Nacht auf den 21. Februar fällt in deinen Berufsbereich und zeigt, was dort abgeschlossen werden will. Mars ist vom 10. Januar bis 1. April rückläufig, zuerst in deinem Berufsbereich. Ein Projekt kann dann stocken, bevor es weitergeht.',
        'Ab dem 26. Juli steht Jupiter in der Jungfrau, in deinem zehnten Bereich. Das kann Verantwortung, Sichtbarkeit oder einen nächsten beruflichen Schritt mit sich bringen, oft verbunden mit mehr Arbeit. Beim Geld beginnt Merkur seine Rückläufigkeit am 10. Juni in deinem Bereich für gemeinsame Finanzen. Prüfe Verträge und geteilte Ausgaben, bevor du dich festlegst.',
      ],
      firstHalf: [
        'Das Jahr beginnt mit Venus in deinem Zeichen und Jupiter, der dir Lust auf Neues macht. Vom 9. Februar bis 3. März ist Merkur in deinen Bereichen für Zuhause und Kommunikation rückläufig. Familienpläne brauchen dann eine zweite Abstimmung.',
        'Ab April ist Jupiter wieder direktläufig, und eine Reise oder Weiterbildung, die du dir lange vorgenommen hast, kann jetzt Form annehmen.',
      ],
      secondHalf: [
        'Ende Juli wechselt Jupiter in deinen Berufsbereich, und die zweite Jahreshälfte wird zielgerichteter. Saturn läuft vom 9. August bis 24. Dezember rückläufig durch deinen Bereich für Liebe und Kreativität. Prüfe, wofür du dein Herz wirklich einsetzen willst.',
        'Der Herbst gibt dir viel Energie: Mars steht vom 16. Oktober bis 25. November in deinem Zeichen, Venus vom 1. bis 25. November. Merkur ist vom 7. bis 28. Oktober in deinem Bereich des Rückzugs rückläufig. Gönn dir Ruhe, bevor du im November loslegst.',
      ],
    },
    capricorn: {
      description:
        'Jahreshoroskop 2027 Steinbock: Saturn, dein Herrscher, fordert dich bei Zuhause und Familie. Liebe, Beruf und Geld, Halbjahre und die wichtigen Daten.',
      summary: [
        '2027 steht Saturn, dein Herrscher, das ganze Jahr im Widder und rückt Zuhause, Familie und dein inneres Fundament in den Mittelpunkt.',
        'Bis Ende Juli geht es mit Jupiter im Löwen um Vertrauen, Nähe und gemeinsames Geld.',
        'Ab dem 26. Juli weitet Jupiter in der Jungfrau deinen Blick, für Reisen, Lernen und neue Perspektiven.',
      ],
      love: [
        'Venus steht 2027 zweimal in deinem Zeichen: vom 3. Februar bis 1. März und vom 25. November bis 19. Dezember. In diesen Wochen fällt es dir leichter, Gefühle zu zeigen. Jupiter läuft bis zum 26. Juli durch deinen achten Bereich. Nähe kann tiefer werden, wenn du dich traust, über das zu sprechen, was dir wirklich wichtig ist.',
        'Am 18. Juli fällt eine Halbschatten-Mondfinsternis in dein Zeichen, während die Sonne im Krebs, deinem Partnerschaftsbereich, steht. Rund um diesen Tag kann sich zeigen, wo Geben und Nehmen in einer Beziehung aus dem Gleichgewicht geraten sind. Vom 10. Juni bis 4. Juli läuft Merkur rückläufig in genau diesem Bereich. Hören ist in diesen Wochen wichtiger als Recht haben.',
      ],
      career: [
        'Saturn steht in deinem vierten Bereich, im Quadrat zu deinem Zeichen. Beruf und Privatleben ringen um deine Zeit, und die Frage, wo du zu Hause bist, wird wichtiger als die nächste Beförderung. Im Oktober endet die Merkur-Rückläufigkeit am 28. Oktober in deinem Berufsbereich. Pläne, die du im Herbst überarbeitest, sind danach stabiler.',
        'Beim Geld ist 2027 ein Jahr der Neuordnung. Jupiter steht bis zum 26. Juli in deinem Bereich für gemeinsame Finanzen, Kredite und Erbschaften, und die Finsternisse am 6. Februar und 17. August fallen in den Wassermann, deinen Geldbereich, in dem auch Pluto steht. Prüfe, wovon du dich abhängig gemacht hast, und baue dir Spielraum auf. Vom 9. Februar bis 3. März läuft Merkur rückläufig in diesen Bereich zurück. Keine großen Geldentscheidungen ohne zweiten Blick.',
      ],
      firstHalf: [
        'Die ersten Monate sind vom Thema Geld geprägt: Finsternis am 6. Februar, Merkur rückläufig, Venus in deinem Zeichen bis zum 1. März. Mars ist vom 10. Januar bis 1. April rückläufig und steht in deinen Bereichen für Weiterbildung und gemeinsame Finanzen. Geplante Investitionen brauchen dann mehr Zeit.',
        'Im Juni und Juli stehen Beziehungen im Mittelpunkt, mit dem rückläufigen Merkur in deinem Partnerschaftsbereich.',
      ],
      secondHalf: [
        'Nach der Mondfinsternis in deinem Zeichen am 18. Juli wechselt Jupiter am 26. Juli in die Jungfrau, ins Trigon zu deinem Zeichen. Das öffnet die zweite Jahreshälfte für Reisen, Lernen und Zuversicht. Saturn läuft vom 9. August bis 24. Dezember rückläufig durch deinen Bereich für Zuhause. Eine gute Zeit, um Familienthemen geduldig zu ordnen.',
        'Zum Jahresende kommt Bewegung in dein eigenes Zeichen: Venus ab dem 25. November, Mars ebenfalls ab dem 25. November. Du gehst mit Schwung ins Jahr 2028.',
      ],
    },
    aquarius: {
      description:
        'Jahreshoroskop 2027 Wassermann: Zwei Finsternisse in deinem Zeichen, Jupiter im Partnerschaftsbereich bis Juli. Liebe, Beruf, Geld und die Daten.',
      summary: [
        '2027 ist für dich ein Jahr der Standortbestimmung: Die ringförmige Sonnenfinsternis am 6. Februar und die Mondfinsternis am 17. August fallen in dein Zeichen.',
        'Bis zum 26. Juli steht Jupiter in deinem Gegenzeichen und macht Beziehungen und Kooperationen zum Glücksfeld des Jahres.',
        'Die zweite Jahreshälfte führt nach innen, zu Vertrauen, Nähe und dem Umgang mit gemeinsamen Ressourcen.',
      ],
      love: [
        'Jupiter steht bis zum 26. Juli im Löwen, in deinem siebten Bereich. Andere Menschen können dir in dieser Zeit viel geben, und eine Partnerschaft kann wachsen, wenn du offen für sie bist. Gleichzeitig läuft Mars vom 10. Januar bis 1. April rückläufig und steht ab dem 21. Februar im Löwen. Im Frühjahr können Konflikte in Beziehungen hochkommen, die lange geschwelt haben.',
        'Die totale Sonnenfinsternis am 2. August fällt in deinen Partnerschaftsbereich, die Mondfinsternis am 17. August in dein Zeichen. Wie viel Ich braucht dein Wir, und wie viel Wir dein Ich? Vom 1. bis 26. März steht Venus in deinem Zeichen, und ab dem 19. Dezember noch einmal. Beides gute Zeiten, um dich zu zeigen.',
      ],
      career: [
        'Saturn steht das ganze Jahr in deinem dritten Bereich, im Sextil zu deinem Zeichen. Er unterstützt alles, was Ausdauer im Denken braucht: Weiterbildungen, Texte, Verträge. Vom 7. bis 28. Oktober läuft Merkur rückläufig zwischen deinen Bereichen für Beruf und Weiterbildung. Überprüfe in dieser Zeit berufliche Pläne, bevor du sie umsetzt.',
        'Beim Geld beginnt Merkur seine erste Rückläufigkeit am 9. Februar in deinem zweiten Bereich und wird am 3. März in deinem Zeichen wieder direktläufig. Einnahmen und Ausgaben verdienen im Februar einen genauen Blick. Ab dem 26. Juli steht Jupiter in deinem achten Bereich: gemeinsame Finanzen, Partnerschaftsgeld, Investitionen. Dort kann sich etwas öffnen, wenn du die Bedingungen genau kennst.',
      ],
      firstHalf: [
        'Die ringförmige Sonnenfinsternis am 6. Februar in deinem Zeichen kann sich wie ein Startschuss anfühlen. Was willst du an dir neu ausrichten? Im März folgt Venus in deinem Zeichen. Bis zum 1. April bremst der rückläufige Mars, ab April wird es leichter.',
        'Vom 10. Juni bis 4. Juli ist Merkur zwischen deinen Bereichen für Arbeit und Liebe rückläufig. Plane in dieser Zeit etwas Puffer im Alltag ein.',
      ],
      secondHalf: [
        'Der August ist der intensivste Monat deines Jahres: totale Sonnenfinsternis am 2. August in deinem Partnerschaftsbereich, Mondfinsternis am 17. August in deinem Zeichen. Danach steht Jupiter in der Jungfrau, in deinem Bereich für Nähe und Wandel. Die zweite Jahreshälfte geht in die Tiefe.',
        'Saturn läuft vom 9. August bis 24. Dezember rückläufig durch deinen Bereich der Kommunikation. Kläre ausstehende Absprachen. Ab dem 19. Dezember steht Venus wieder in deinem Zeichen und begleitet dich freundlich ins neue Jahr.',
      ],
    },
    pisces: {
      description:
        'Jahreshoroskop 2027 Fische: Saturn ordnet deine Finanzen, ab Juli steht Jupiter in deinem Partnerschaftsbereich. Liebe, Beruf, Geld und Daten.',
      summary: [
        '2027 steht Saturn das ganze Jahr im Widder, in deinem Bereich für Geld und Selbstwert, und lädt dich ein, deine Sicherheit Schritt für Schritt aufzubauen.',
        'Bis zum 26. Juli unterstützt Jupiter deinen Arbeitsalltag und deine Routinen.',
        'Ab dann steht er in der Jungfrau, deinem Gegenzeichen, und Beziehungen werden zum wichtigsten Feld deines Jahres.',
      ],
      love: [
        'Die zweite Jahreshälfte ist deine Beziehungszeit: Ab dem 26. Juli steht Jupiter in deinem siebten Bereich. Begegnungen, Bindungen und Kooperationen bekommen mehr Gewicht und oft auch mehr Wärme. Den Auftakt dazu bildet schon die Halbschatten-Mondfinsternis in der Nacht auf den 21. Februar in der Jungfrau. Im Februar kann sich zeigen, was du in einer Partnerschaft brauchst.',
        'Mars steht bis zum 21. Februar und wieder vom 14. Mai bis 15. Juli in der Jungfrau, deinem Gegenzeichen. In diesen Zeiten können Reibungen auftreten, aber auch viel Anziehung. Vom 26. März bis 20. April steht Venus in deinem Zeichen. Das ist der schönste Abschnitt der ersten Jahreshälfte, um dich verwöhnen zu lassen und selbst zu verwöhnen.',
      ],
      career: [
        'Jupiter steht bis zum 26. Juli in deinem sechsten Bereich, dem für Arbeit und Alltag. Neue Aufgaben, bessere Abläufe oder ein freundlicheres Team sind möglich, wenn du sie aktiv suchst. Mars ist vom 10. Januar bis 1. April rückläufig und endet in genau diesem Bereich. Im ersten Quartal ist Überarbeiten klüger als Durchpowern.',
        'Beim Geld zeigt Saturn im Widder, wie viel Struktur dir guttut: ein Budget, ein Sparplan, klare Preise für deine Arbeit. Er bleibt das ganze Jahr dort, ab dem 9. August rückläufig. Bis zum 24. Dezember ist Zeit, Finanzentscheidungen aus dem Frühjahr zu überprüfen. Vom 7. bis 28. Oktober läuft Merkur rückläufig zwischen deinen Bereichen für Weiterbildung und gemeinsame Finanzen. Lies Verträge in dieser Zeit genau.',
      ],
      firstHalf: [
        'Das Jahr beginnt nachdenklich. Merkur wird am 9. Februar in deinem Zeichen rückläufig und läuft bis zum 3. März in deinen Bereich des Rückzugs zurück. Rund um deinen Geburtstag lohnt es sich, Pläne in Ruhe zu prüfen, statt sie sofort umzusetzen. Die Mondfinsternis am 21. Februar richtet den Blick auf deine Beziehungen.',
        'Im Frühling kommt Venus in dein Zeichen, und mit Jupiters Rückenwind im Alltag gelingt dir vieles leichter. Vom 10. Juni bis 4. Juli ist Merkur in deinen Bereichen für Liebe und Familie rückläufig. Alte Gefühle können sich melden.',
      ],
      secondHalf: [
        'Ab dem 26. Juli steht Jupiter in der Jungfrau, und die zweite Jahreshälfte gehört deinen Beziehungen: Partnerschaft, Freundschaften auf Augenhöhe, Zusammenarbeit. Saturn läuft vom 9. August bis 24. Dezember rückläufig durch deinen Geldbereich. Überprüfe Ausgaben und Verpflichtungen in Ruhe.',
        'Der Oktober bringt Merkurs dritte Rückläufigkeit. Zum Jahresende, wenn Saturn wieder direktläufig wird, hast du oft ein klareres Gefühl dafür, was dir wirklich Sicherheit gibt.',
      ],
    },
  },
}
