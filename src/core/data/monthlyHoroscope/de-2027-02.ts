/**
 * Monatshoroskop Februar 2027, German. Every dated statement follows from the computed sky of
 * February 2027 (src/features/astro/monthly/sky.ts, Zurich time) and is checked in
 * src/features/astro/monthly/content.test.ts:
 *   1. Februar   Merkur wechselt vom Wassermann in die Fische (02:26)
 *   3. Februar   Venus wechselt vom Schützen in den Steinbock (15:30)
 *   6. Februar   Neumond im Wassermann (16:56), zugleich ringförmige Sonnenfinsternis (17° Wassermann)
 *   8. Februar   Uranus wird bei 1° Zwillinge wieder direktläufig (13:23)
 *   9. Februar   Merkur wird bei 5° Fische rückläufig (18:35), bis Anfang März
 *   14. Februar  zunehmender Halbmond im Stier (Valentinstag)
 *   18. Februar  Merkur fällt rückläufig in den Wassermann zurück (13:17); Sonne wechselt in die Fische (22:33)
 *   21. Februar  Vollmond in der Jungfrau (00:24), mit Halbschatten-Mondfinsternis (2° Jungfrau);
 *                Mars wechselt rückläufig von der Jungfrau zurück in den Löwen (15:15)
 *   28. Februar  abnehmender Halbmond im Schützen
 *   den ganzen Monat: Mars rückläufig (seit 10. Januar, bis 1. April), Jupiter rückläufig im
 *   Löwen (bis 13. April), Saturn und Neptun im Widder, Pluto im Wassermann.
 *   Eclipses: src/features/astro/yearly/transits.ts (eclipsesOfYear).
 *   Mond in den Zeichen: Schütze 1.–2., Steinbock 2.–5., Wassermann 5.–7., Fische 7.–10.,
 *   Widder 10.–12., Stier 12.–14., Zwillinge 14.–16., Krebs 16.–18., Löwe 18.–20.,
 *   Jungfrau 20.–22., Waage 22.–25., Skorpion 25.–27., Schütze 27.–28.
 * "Bereiche" are whole-sign solar houses counted from the sun sign, as on the yearly pages.
 *
 * Editorial line: astrology as a mirror for reflection. No predictions of events, no health,
 * money or legal advice; "kann", "lädt ein", never "wird passieren".
 */
import type { MonthlyIssue } from './index'

export const DE_2027_02: MonthlyIssue = {
  key: '2027-02',
  year: 2027,
  month: 2,
  published: new Date('2026-12-12T00:00:00Z'),
  modified: new Date('2026-12-12T00:00:00Z'),
  hubIntro:
    'Was bringt der Februar 2027 deinem Sternzeichen? Für jedes der 12 Zeichen liest du hier, wie der Monat sich in Liebe, Beruf und Geld und im Wohlbefinden anfühlen kann, und welche Tage herausstechen. Die Termine sind astronomisch berechnet. Die Deutung versteht sich als Spiegel für deine eigenen Gedanken, nicht als Prognose.',
  hubOverview: [
    'Der Februar startet mit zwei Wechseln: Am 1. Februar zieht Merkur in die Fische, am 3. Februar Venus in den Steinbock. Am 6. Februar um 16:56 Uhr folgt der Neumond im Wassermann, und er ist zugleich eine ringförmige Sonnenfinsternis. In der Astrologie gilt eine Finsternis als Neumond mit Verstärker. Themen wie Gemeinschaft, Unabhängigkeit und Zukunftspläne bekommen mehr Gewicht als bei einem gewöhnlichen Neubeginn.',
    'Am 8. Februar wird Uranus bei 1° Zwillinge wieder direktläufig, nach fünf Monaten im Rückwärtsgang. Schon am Tag darauf, am 9. Februar, bleibt Merkur bei 5° Fische stehen und läuft danach rückwärts, bis Anfang März. Am 18. Februar fällt er zurück in den Wassermann, und am Abend desselben Tages wechselt die Sonne in die Fische. Die zweite Monatshälfte eignet sich daher besser zum Überarbeiten, Nachfragen und Wiederaufnehmen als für schnelle Unterschriften.',
    'Am Valentinstag, dem 14. Februar, steht der zunehmende Halbmond im Stier, dem Zeichen von Genuss und Beständigkeit. In der Nacht auf den 21. Februar folgt der Vollmond in der Jungfrau, begleitet von einer Halbschatten-Mondfinsternis. Am selben Tag kehrt der rückläufige Mars in den Löwen zurück, wo Jupiter ebenfalls rückwärts läuft. Mut und Selbstausdruck brauchen in diesen Wochen einen langen Atem. Der abnehmende Halbmond im Schützen am 28. Februar beschließt den Monat mit einem Blick nach vorn.',
  ],
  signs: {
    aries: {
      description:
        'Monatshoroskop Widder Februar 2027: Mars kehrt am 21. Februar in den Löwen zurück, Finsternis im Freundesbereich, Venus im Beruf. Liebe, Beruf, wichtige Tage.',
      teaser: 'Dein Herrscher Mars wechselt am 21. Februar rückläufig in deinen Herzensbereich, und die Finsternis am 6. Februar sortiert deine Freundschaften neu.',
      overview: [
        'Der Februar bringt dir eine Verschiebung, die du eher innen als außen bemerkst. Am 6. Februar fällt der Neumond im Wassermann, zugleich eine ringförmige Sonnenfinsternis, in deinen elften Bereich: Freundeskreis, Gruppen und Pläne für die Zukunft. Vielleicht spürst du, dass ein Kreis, in dem du dich lange wohlgefühlt hast, nicht mehr ganz zu dir passt, oder dass dich eine neue Gemeinschaft anzieht.',
        'Dein Herrscher Mars bleibt rückläufig, wechselt aber am 21. Februar von der Jungfrau zurück in den Löwen. Damit wandert dein Fokus von Pflichten und Abläufen zu Freude, Liebe und Kreativität. Was du dort im Herbst begonnen hast, kann noch einmal auf den Tisch kommen. Saturn und Neptun stehen den ganzen Monat in deinem Zeichen und zeigen dir, dass Ausdauer und ein klares Bild von dir selbst zusammengehören.',
      ],
      love: [
        'In der Liebe ist der Februar ein Monat des Wiedersehens. Ab dem 21. Februar läuft Mars rückwärts durch deinen fünften Bereich, in dem Jupiter schon länger rückläufig steht. Eine frühere Flamme, ein alter Traum von gemeinsamer Zeit oder ein Hobby, das ihr einmal geteilt habt, taucht womöglich wieder auf. Prüfe in Ruhe, ob das Gefühl von heute stammt oder nur eine schöne Erinnerung ist.',
        'Am Valentinstag, dem 14. Februar, steht der zunehmende Halbmond im Stier, in deinem Bereich für Werte und Genuss. Ein kleines, gut überlegtes Geschenk sagt mehr als eine große Geste. Bist du Single, frag dich zuerst, was du wirklich suchst, bevor du zu einem Treffen zusagst.',
      ],
      career: [
        'Venus wechselt am 3. Februar in den Steinbock, in deinen Berufsbereich, und bleibt dort für den Rest des Monats. Freundlichkeit und Verlässlichkeit öffnen dir jetzt Türen, gerade bei Vorgesetzten oder wichtigen Kundinnen und Kunden. Ein Gespräch über deine Rolle kann angenehmer verlaufen, als du befürchtest.',
        'Merkur wird am 9. Februar in den Fischen rückläufig, in deinem zwölften Bereich. Unerledigtes, das hinter den Kulissen liegt, meldet sich zurück. Ab dem 18. Februar läuft er durch den Wassermann und berührt deine Netzwerke: Ein alter Kontakt kann wieder nützlich werden. Der Vollmond in der Jungfrau am 21. Februar beleuchtet deinen Arbeitsalltag. Beim Geld spricht der Halbmond im Stier für eine nüchterne Bestandsaufnahme.',
      ],
      wellbeing: [
        'Ab dem 18. Februar steht die Sonne in den Fischen, in deinem Bereich für Rückzug. Für ein Feuerzeichen fühlt sich das manchmal wie Leerlauf an. Dabei sammelst du gerade jetzt Kraft für deinen Geburtstagsmonat. Plane bewusst Abende ohne Programm ein, schlaf aus, wenn es geht, und lass dich nicht von der Ungeduld des rückläufigen Mars antreiben.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venus wechselt in den Steinbock', text: 'Charme im Beruf: ein guter Tag, um auf jemanden zuzugehen, dessen Unterstützung du dir wünschst.' },
        { date: '2027-02-06', title: 'Neumond im Wassermann', text: 'Die Sonnenfinsternis fällt in deinen Freundesbereich. Welche Menschen sollen dich durch dieses Jahr begleiten?' },
        { date: '2027-02-11', title: 'Mond in deinem Zeichen', text: 'Du spürst deinen eigenen Willen deutlich. Setz ihn für eine Sache ein, die dir am Herzen liegt.' },
        { date: '2027-02-21', title: 'Mars wechselt in den Löwen', text: 'Dein Herrscher kehrt in deinen Herzensbereich zurück. Alte Gefühle verdienen einen ehrlichen Blick.' },
      ],
    },
    taurus: {
      description:
        'Monatshoroskop Stier Februar 2027: Sonnenfinsternis im Berufsbereich, Halbmond in deinem Zeichen am Valentinstag, Uranus direkt. Liebe, Geld, wichtige Tage.',
      teaser: 'Die Finsternis am 6. Februar rückt deinen beruflichen Weg ins Zentrum, und am Valentinstag steht der Halbmond in deinem eigenen Zeichen.',
      overview: [
        'Für dich ist der Februar ein Monat der beruflichen Weichenstellung. Der Neumond am 6. Februar, eine ringförmige Sonnenfinsternis, fällt in deinen zehnten Bereich, den von Laufbahn, Ansehen und Richtung. Eine Entscheidung, die schon eine Weile in dir reift, kann jetzt klarer werden. Es muss kein großer Schritt sein. Manchmal genügt es, sich einzugestehen, wohin man eigentlich will.',
        'Am 8. Februar wird Uranus in den Zwillingen wieder direktläufig, in deinem Bereich für Einkommen und Besitz. Veränderungen rund ums Geld, die monatelang stockten, kommen wieder in Bewegung. Deine Herrscherin Venus wechselt am 3. Februar in den Steinbock, ein Erdzeichen wie deines, und weckt Lust auf Horizonte, auf Lernen und vielleicht auf eine Reise, die du mit Bedacht planst.',
      ],
      love: [
        'Bis zum 3. Februar steht Venus im Schützen, in deinem achten Bereich: Die ersten Tage gehören der Nähe und dem Vertrauen. Danach wird die Liebe weiter und neugieriger. Mit Venus in deinem neunten Bereich können dich Menschen anziehen, die anders denken oder woanders herkommen. In einer Beziehung tut euch ein gemeinsames Vorhaben gut, das über den Alltag hinausweist.',
        'Am 14. Februar steht der zunehmende Halbmond in deinem Zeichen. Ein Valentinstag, an dem du gut spürst, was dir gefällt. Mars läuft bis zum 21. Februar rückläufig durch deinen Bereich für Flirt und Romantik. Wer frisch verliebt ist, lässt sich besser Zeit. Der Vollmond in der Jungfrau am 21. Februar fällt ebenfalls in diesen Bereich und lädt ein, Freude ohne Hintergedanken zu feiern.',
      ],
      career: [
        'Die Finsternis in deinem Berufsbereich fragt: Passt deine Arbeit noch zu dem, was du kannst und willst? Merkur läuft ab dem 9. Februar rückwärts durch die Fische, deinen Bereich für Teams und Netzwerke. Absprachen in Gruppen verdienen einen zweiten Blick. Ab dem 18. Februar steht er wieder im Wassermann, in deinem Berufsbereich. Ein früherer Vorschlag oder ein Gespräch mit einer Führungsperson kann dann noch einmal aufleben.',
        'Beim Geld setzt Uranus neue Impulse. Prüfe Ideen für zusätzliches Einkommen gründlich, statt aus dem Bauch heraus zuzugreifen. Saturn und Neptun stehen im Widder, in deinem zwölften Bereich: Nicht jede Sorge, die nachts auftaucht, hält dem Tageslicht stand.',
      ],
      wellbeing: [
        'Ab dem 18. Februar steht die Sonne in den Fischen, in deinem Bereich für Freundschaften. Ein Abend mit vertrauten Menschen kann dich mehr erfrischen als jede Pause allein. Am 21. Februar zieht Mars in den Löwen, in deinen Bereich für Zuhause. Dort kann es lebhafter werden. Halte dein Heim trotzdem als Ort der Erholung frei und verschieb größere Umbaupläne, bis Mars wieder vorwärts läuft.',
      ],
      keyDays: [
        { date: '2027-02-06', title: 'Neumond im Wassermann', text: 'Sonnenfinsternis in deinem Berufsbereich: Notiere, in welche Richtung du dich entwickeln möchtest.' },
        { date: '2027-02-08', title: 'Uranus wird direktläufig', text: 'Bewegung beim Einkommen. Ideen fürs Geld dürfen wieder wachsen, mit einem Plan.' },
        { date: '2027-02-14', title: 'Zunehmender Halbmond im Stier', text: 'Der Mond in deinem Zeichen am Valentinstag: Gönn dir und anderen etwas Schönes, ganz in deinem Tempo.' },
        { date: '2027-02-21', title: 'Vollmond in der Jungfrau', text: 'Freude und Kreativität im Licht. Was macht dir Spaß, ohne dass es nützlich sein muss?' },
      ],
    },
    gemini: {
      description:
        'Monatshoroskop Zwillinge Februar 2027: Uranus in deinem Zeichen wird direkt, Merkur rückläufig im Berufsbereich. Liebe, Beruf und die wichtigen Tage.',
      teaser: 'Uranus wird am 8. Februar in deinem Zeichen direktläufig, einen Tag bevor dein Herrscher Merkur im Berufsbereich den Rückwärtsgang einlegt.',
      overview: [
        'Am 8. Februar wird Uranus bei 1° Zwillinge wieder direktläufig. Seit dem Spätsommer hat er sich in deinem Zeichen rückwärts bewegt, und vieles, was du an dir verändern wolltest, ist in dieser Zeit eher gereift als umgesetzt worden. Jetzt darf es nach außen. Vielleicht traust du dich an einen neuen Stil, eine neue Haltung oder einfach an einen Satz, den du lange zurückgehalten hast.',
        'Der Neumond am 6. Februar, eine ringförmige Sonnenfinsternis im Wassermann, fällt in deinen neunten Bereich, den von Lernen, Reisen und Weltanschauung. Das ist ein starker Impuls, über den eigenen Horizont hinauszudenken. Ein Studium, ein Sprachkurs oder ein Ort, der dich ruft, kann in diesen Wochen konkreter werden.',
      ],
      love: [
        'Venus steht bis zum 3. Februar im Schützen, deinem Gegenzeichen, und schenkt Beziehungen einen warmen Monatsauftakt. Danach wechselt sie in den Steinbock, in deinen achten Bereich. Die Liebe wird ernster und tiefer: Es geht um Vertrauen, um das, was ihr teilt, und um die Frage, wie nah du jemanden wirklich an dich heranlässt.',
        'Am 28. Februar steht der abnehmende Halbmond im Schützen, in deinem Partnerschaftsbereich. Ein guter Moment, um gemeinsam aufzuräumen: Was hat sich bewährt, was belastet euch? Singles merken vielleicht, dass sie auf andere Eigenschaften achten als früher.',
      ],
      career: [
        'Dein Herrscher Merkur wechselt am 1. Februar in die Fische, in deinen Berufsbereich, und wird dort am 9. Februar rückläufig. Präsentationen, Bewerbungen und Absprachen mit Vorgesetzten brauchen jetzt doppelte Sorgfalt. Schick wichtige Nachrichten lieber einmal weniger schnell ab. Ab dem 18. Februar läuft Merkur zurück in den Wassermann, und ab dann eignet sich die Zeit, Wissen aufzufrischen oder eine Fortbildung zu planen.',
        'Am selben 18. Februar wechselt die Sonne in die Fische und richtet den Blick auf deine Laufbahn. Was du jetzt sichtbar machst, wird bemerkt. Saturn im Widder, in deinem Bereich für Netzwerke, belohnt Kontakte, die du ehrlich pflegst. Beim Geld lohnt es sich, Verträge zu prüfen, bevor Merkur Anfang März wieder vorwärts läuft.',
      ],
      wellbeing: [
        'Mars läuft bis zum 21. Februar rückläufig durch deinen Bereich für Zuhause, und der Vollmond in der Jungfrau beleuchtet genau diesen Bereich. Spannungen in der Familie oder Unordnung in der Wohnung können dich mehr Kraft kosten als sonst. Ein aufgeräumtes Zimmer, ein ruhiges Telefonat mit jemandem aus der Familie oder ein freier Sonntag zu Hause können dir guttun. Danach wandert Mars in deinen Kommunikationsbereich, und dein Kopf wird wieder lebhafter.',
      ],
      keyDays: [
        { date: '2027-02-08', title: 'Uranus wird direktläufig', text: 'Uranus in deinem Zeichen kommt wieder in Fahrt. Welche Veränderung an dir willst du jetzt zeigen?' },
        { date: '2027-02-09', title: 'Merkur wird rückläufig', text: 'Dein Herrscher im Berufsbereich: Lies Mails und Unterlagen zweimal, bevor du zusagst.' },
        { date: '2027-02-15', title: 'Mond in deinem Zeichen', text: 'Ein Tag voller Ideen. Schreib sie auf und wähle eine aus, die du weiterverfolgst.' },
        { date: '2027-02-21', title: 'Vollmond in der Jungfrau', text: 'Zuhause und Familie im Licht: Was braucht dein Rückzugsort, damit er dich wieder trägt?' },
        { date: '2027-02-28', title: 'Abnehmender Halbmond im Schützen', text: 'Partnerschaften auf dem Prüfstand. Ein offenes Gespräch schafft Luft.' },
      ],
    },
    cancer: {
      description:
        'Monatshoroskop Krebs Februar 2027: Venus ab 3. Februar im Partnerbereich, Finsternis im Bereich Vertrauen, Mars im Geldbereich. Liebe, Beruf, wichtige Tage.',
      teaser: 'Venus zieht am 3. Februar in dein Gegenzeichen und macht den Monat für Beziehungen weich, während Mars ab dem 21. Februar dein Geld ins Gespräch bringt.',
      overview: [
        'Der Februar führt dich in die Tiefe. Der Neumond am 6. Februar, zugleich eine ringförmige Sonnenfinsternis, fällt in deinen achten Bereich, den von Bindung, Vertrauen und gemeinsamen Ressourcen. Du darfst dich fragen, worauf du dich verlässt und was du vielleicht schon zu lange festhältst. Als Wasserzeichen fühlst du solche Prozesse oft, bevor du sie benennen kannst.',
        'Am 21. Februar wechselt Mars rückläufig in den Löwen, in deinen Bereich für Geld und Selbstwert, wo Jupiter ebenfalls rückwärts läuft. Ausgaben, Preise und die Frage, was deine Arbeit wert ist, rücken in den Vordergrund. Ab dem 18. Februar steht die Sonne in den Fischen, einem Wasserzeichen wie deinem, in deinem Bereich für Weitblick. Das hebt die Stimmung zum Monatsende spürbar.',
      ],
      love: [
        'Am 3. Februar wechselt Venus in den Steinbock, dein Gegenzeichen, und bleibt dort bis zum Monatsende. Für Beziehungen ist das eine der schönsten Phasen des Winters. Zuwendung zeigt sich in Verlässlichkeit: jemand, der da ist, wenn er es versprochen hat. In einer Partnerschaft könnt ihr über gemeinsame Pläne reden, die über den nächsten Monat hinausgehen.',
        'Singles begegnen vielleicht einem Menschen, der ruhiger und reifer wirkt als ihre üblichen Schwärme. Gib dieser Begegnung eine Chance, auch wenn es nicht sofort funkt. Am Valentinstag fällt der Halbmond im Stier in deinen Freundesbereich: Ein Abend mit guten Freunden kann ebenso viel Wärme schenken wie ein Rendezvous.',
      ],
      career: [
        'Mars läuft bis zum 21. Februar rückläufig durch die Jungfrau, deinen Bereich für Kommunikation und kurze Wege. Der Vollmond am 21. Februar fällt ebenfalls dorthin. Verhandlungen, Telefonate und Absprachen mit Nachbarn oder Geschwistern können sich ziehen. Bleib freundlich, aber bestimmt. Saturn und Neptun im Widder, in deinem Berufsbereich, verlangen nach klaren Zielen statt nach vagen Hoffnungen.',
        'Beim Geld ist die Monatsmitte wichtig. Merkur wird am 9. Februar rückläufig, und ab dem 18. Februar läuft er durch deinen achten Bereich zurück. Kredite, geteilte Konten oder Versicherungsfragen solltest du gründlich lesen. Ab dem 21. Februar steht Mars in deinem Geldbereich: Spontankäufe aus Frust lohnen sich selten.',
      ],
      wellbeing: [
        'Der abnehmende Halbmond im Schützen am 28. Februar fällt in deinen Bereich für Alltag und Gewohnheiten. Er lädt dich ein, eine Routine loszulassen, die dir nichts mehr gibt. Uranus wird am 8. Februar in deinem zwölften Bereich direktläufig. Unruhe, die du nicht recht erklären kannst, darf sich jetzt lösen. Wärme, ein vertrautes Essen und ein früher Abend sind in diesem Monat keine Schwäche, sondern Pflege.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venus wechselt in den Steinbock', text: 'Venus in deinem Partnerschaftsbereich: Beziehungen werden für einige Wochen ruhiger und verbindlicher.' },
        { date: '2027-02-06', title: 'Neumond im Wassermann', text: 'Finsternis im Bereich Vertrauen: Was möchtest du loslassen, um freier zu atmen?' },
        { date: '2027-02-17', title: 'Mond in deinem Zeichen', text: 'Deine Gefühle sind klar und stark. Ein guter Tag, um dir selbst etwas Gutes zu tun.' },
        { date: '2027-02-21', title: 'Mars wechselt in den Löwen', text: 'Geld und Selbstwert rücken nach vorn. Überleg, bevor du ausgibst.' },
      ],
    },
    leo: {
      description:
        'Monatshoroskop Löwe Februar 2027: Mars kehrt am 21. Februar in dein Zeichen zurück, Sonnenfinsternis im Partnerbereich, Jupiter rückläufig. Liebe und Beruf.',
      teaser: 'Die Sonnenfinsternis am 6. Februar stellt deine Beziehungen ins Rampenlicht, und am 21. Februar kehrt Mars in dein Zeichen zurück.',
      overview: [
        'Am 6. Februar steht der Neumond im Wassermann, deinem Gegenzeichen, und er ist eine ringförmige Sonnenfinsternis. Für dich ist das die Finsternis der Beziehungen: Partnerschaft, enge Freundschaften und berufliche Bündnisse. Du spürst vielleicht deutlicher als sonst, was du von einem Gegenüber brauchst und was du selbst einbringen willst.',
        'Am 21. Februar wechselt Mars rückläufig in dein Zeichen, wo Jupiter seit Dezember ebenfalls rückwärts läuft. Zwei Planeten bremsen in deinem eigenen Zeichen: Das kann sich anfühlen, als würdest du mit angezogener Handbremse fahren. Nutze die Zeit, um an deinem Auftritt zu feilen, statt ihn zu erzwingen. Was du jetzt vorbereitest, trägt im Frühling umso weiter.',
      ],
      love: [
        'Mit der Finsternis in deinem Partnerschaftsbereich ist der Februar kein Monat für halbe Sachen. In einer Beziehung kann ein Thema auf den Tisch kommen, das ihr lange vertagt habt. Ab dem 18. Februar läuft Merkur rückläufig zurück in den Wassermann: Ein Gespräch, das schon einmal schiefging, bekommt eine zweite Chance. Hör genau hin, bevor du antwortest.',
        'Bis zum 3. Februar steht Venus im Schützen, in deinem Bereich für Flirt und Spiel. Die ersten Tage sind verspielt und leicht. Danach zieht sie in den Steinbock, in deinen Arbeitsbereich: Zuneigung zeigt sich jetzt eher in Hilfsbereitschaft als in großen Gesten. Am 28. Februar steht der abnehmende Halbmond im Schützen und erinnert dich daran, dass auch Spaß Pflege braucht.',
      ],
      career: [
        'Venus im Steinbock macht deinen Arbeitsalltag ab dem 3. Februar angenehmer. Die Zusammenarbeit mit Kolleginnen und Kollegen fällt leichter, und kleine Verbesserungen an deinen Abläufen zahlen sich aus. Am Valentinstag fällt der zunehmende Halbmond im Stier in deinen Berufsbereich: ein guter Tag, um ein Projekt einen Schritt weiterzubringen.',
        'Beim Geld lohnt sich Vorsicht. Mars läuft bis zum 21. Februar rückläufig durch die Jungfrau, deinen zweiten Bereich, und der Vollmond in der Nacht auf den 21. Februar beleuchtet ihn. Eine Bilanz deiner Einnahmen und Ausgaben zeigt, wo du großzügiger bist, als dir guttut. Saturn im Widder, in deinem Bereich für Weiterbildung, spricht für gründliches Lernen statt Abkürzungen.',
      ],
      wellbeing: [
        'Mars und Jupiter rückläufig in deinem Zeichen können dich ungeduldig machen. Vielleicht willst du mehr, als im Moment möglich ist. Bewegung, die dir Freude macht, hilft dir, überschüssige Energie loszuwerden, ohne dass sie sich gegen dich oder andere richtet. Ab dem 18. Februar steht die Sonne, dein Herrscher, in den Fischen, in deinem achten Bereich. Ruhige Stunden zum Nachdenken gehören dann genauso zu deinem Monat wie dein Glanz.',
      ],
      keyDays: [
        { date: '2027-02-06', title: 'Neumond im Wassermann', text: 'Die Finsternis in deinem Gegenzeichen: Was wünschst du dir von den Menschen an deiner Seite?' },
        { date: '2027-02-14', title: 'Zunehmender Halbmond im Stier', text: 'Rückenwind im Beruf. Zeig, woran du arbeitest.' },
        { date: '2027-02-19', title: 'Mond in deinem Zeichen', text: 'Du wirkst warm und präsent. Ein Abend unter Menschen, die dich mögen, tut dir gut.' },
        { date: '2027-02-21', title: 'Mars wechselt in den Löwen', text: 'Mars kehrt in dein Zeichen zurück. Plane, bevor du losstürmst.' },
      ],
    },
    virgo: {
      description:
        'Monatshoroskop Jungfrau Februar 2027: Vollmond und Mondfinsternis in deinem Zeichen am 21. Februar, Merkur rückläufig im Partnerbereich. Liebe und Beruf.',
      teaser: 'Der Vollmond am 21. Februar steht in deinem Zeichen, mit einer Mondfinsternis, und am selben Tag verlässt der rückläufige Mars die Jungfrau.',
      overview: [
        'In der Nacht auf den 21. Februar steht der Vollmond in deinem Zeichen, begleitet von einer Halbschatten-Mondfinsternis. Für dich ist das der Höhepunkt des Monats. Ein Vollmond im eigenen Zeichen zeigt, was du in den letzten Monaten erreicht hast und wo du dich selbst überforderst. Die Finsternis verstärkt diese Frage: Was willst du künftig anders machen, um bei dir zu bleiben?',
        'Am selben Tag verlässt der rückläufige Mars dein Zeichen und kehrt in den Löwen zurück, in deinen zwölften Bereich. Der Druck, der seit dem Spätherbst auf dir lag, lässt nach. Im Mai kommt Mars noch einmal zu dir zurück. Bis dahin hast du Zeit, in Ruhe zu sortieren, wofür du deine Kraft wirklich einsetzen möchtest.',
      ],
      love: [
        'Dein Herrscher Merkur wechselt am 1. Februar in die Fische, dein Gegenzeichen, und wird dort am 9. Februar rückläufig. In Beziehungen kann es zu Missverständnissen kommen, oder ein altes Thema kehrt zurück. Sprich langsam, frag nach und unterstelle nicht gleich das Schlechteste. Ab dem 18. Februar steht auch die Sonne in den Fischen und rückt dein Gegenüber für vier Wochen in den Mittelpunkt.',
        'Venus wechselt am 3. Februar in den Steinbock, in deinen Bereich für Liebe und Herzensfreude. Ein Erdzeichen wie deines: Romantik fühlt sich jetzt bodenständig und echt an. Eine Einladung zu einem einfachen, guten Abend kann mehr bewirken als ein durchgeplanter Valentinstag.',
      ],
      career: [
        'Der Neumond am 6. Februar, eine ringförmige Sonnenfinsternis, fällt in deinen Bereich für Arbeitsalltag und Abläufe. Eine Arbeitsweise, die dich schon lange ermüdet, will ersetzt werden. Vielleicht bietet sich eine neue Aufgabe an, oder du merkst, dass du ein Werkzeug brauchst, das dir Zeit spart. Kleine Veränderungen wirken hier mehr als ein Umsturz.',
        'Am 8. Februar wird Uranus in den Zwillingen direktläufig, in deinem Berufsbereich. Pläne für einen Wechsel oder eine neue Rolle, die zuletzt festhingen, kommen wieder ins Rollen. Mit dem rückläufigen Merkur gilt trotzdem: Verträge und Zusagen lieber prüfen als überstürzen. Beim Geld spricht Saturn im Widder, in deinem achten Bereich, für Ordnung bei gemeinsamen Verpflichtungen.',
      ],
      wellbeing: [
        'Ein Vollmond im eigenen Zeichen kann dich empfindsamer machen als sonst. Rund um den 21. Februar hilft es, den Kalender nicht zu voll zu packen. Nimm dir Zeit für Dinge, die dich beruhigen: einen langen Spaziergang, ein aufgeräumtes Regal, ein Buch. Ab dem 21. Februar, wenn Mars in deinem zwölften Bereich steht, brauchst du mehr Schlaf und Stille. Das ist kein Rückschritt, sondern Vorbereitung.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venus wechselt in den Steinbock', text: 'Venus in deinem Herzensbereich: Freude und Romantik dürfen einfach und echt sein.' },
        { date: '2027-02-08', title: 'Uranus wird direktläufig', text: 'Berufliche Veränderungen kommen wieder in Gang. Halte deine Ideen schriftlich fest.' },
        { date: '2027-02-09', title: 'Merkur wird rückläufig', text: 'Dein Herrscher in deinem Gegenzeichen: Sag lieber einmal mehr, wie du etwas gemeint hast.' },
        { date: '2027-02-21', title: 'Vollmond in der Jungfrau', text: 'Vollmond und Mondfinsternis in deinem Zeichen. Würdige, was du geschafft hast, und lass los, was dich auslaugt.' },
      ],
    },
    libra: {
      description:
        'Monatshoroskop Waage Februar 2027: Sonnenfinsternis im Herzensbereich, Venus ab 3. Februar zuhause, Merkur rückläufig im Arbeitsalltag. Liebe und Beruf.',
      teaser: 'Die Finsternis am 6. Februar fällt in deinen Bereich für Liebe und Kreativität, während deine Herrscherin Venus ab dem 3. Februar dein Zuhause schmückt.',
      overview: [
        'Der Neumond am 6. Februar ist für dich ein Neubeginn des Herzens. Als ringförmige Sonnenfinsternis im Wassermann, einem Luftzeichen wie deines, fällt er in deinen fünften Bereich: Liebe, Spiel, Kreativität und alles, was dich lebendig macht. Vielleicht entdeckst du eine Leidenschaft wieder, oder du spürst, dass du dir mehr Freude erlauben möchtest, als du es zuletzt getan hast.',
        'Deine Herrscherin Venus wechselt am 3. Februar in den Steinbock, in deinen Bereich für Zuhause und Familie. Dein Heim wird für den Rest des Monats zum Ort, an dem du Kraft schöpfst. Ab dem 18. Februar steht die Sonne in den Fischen, in deinem Arbeitsbereich: Der Alltag fordert dann wieder mehr Aufmerksamkeit.',
      ],
      love: [
        'Mit der Finsternis in deinem Herzensbereich kann ein Flirt, eine Verliebtheit oder eine kreative Begegnung den Monat prägen. Singles dürfen offen sein, ohne sich festzulegen. In einer Beziehung lohnt es sich, gemeinsam etwas Neues auszuprobieren, das euch beide zum Lachen bringt.',
        'Saturn und Neptun stehen den ganzen Monat im Widder, deinem Gegenzeichen. Beziehungen verlangen Ehrlichkeit: Wo idealisierst du dein Gegenüber, und wo nimmst du zu viel Rücksicht? Venus im Steinbock schenkt dazu einen warmen Rahmen. Ein gemütlicher Abend zu Hause kann zum schönsten Moment des Valentinstags werden.',
      ],
      career: [
        'Merkur läuft ab dem 9. Februar rückläufig durch die Fische, deinen Bereich für Arbeitsalltag, und ab dem 18. Februar zurück in den Wassermann. In der Arbeit können sich Termine verschieben, Programme streiken oder Aufgaben zurückkommen, die du für erledigt hieltst. Plane Puffer ein und dokumentiere, was du abgesprochen hast.',
        'Am 21. Februar wechselt Mars rückläufig in den Löwen, in deinen Bereich für Netzwerke, und Jupiter steht dort ebenfalls rückläufig. Projekte im Team brauchen Geduld, und ein früherer Kontakt kann sich wieder melden. Beim Geld lädt der Halbmond im Stier am 14. Februar ein, gemeinsame Ausgaben zu besprechen.',
      ],
      wellbeing: [
        'Mars läuft bis zum 21. Februar rückläufig durch deinen zwölften Bereich, und der Vollmond in der Jungfrau fällt am selben Tag dorthin. In der ersten Monatshälfte fühlst du dich vielleicht müder, als du es dir erklären kannst. Ruhige Abende, Musik und Zeit ohne Verpflichtungen helfen dir, dein inneres Gleichgewicht zu finden. Nach dem Vollmond wird es merklich leichter.',
        'Der abnehmende Halbmond im Schützen am 28. Februar fällt in deinen Bereich für Kommunikation. Ein guter Tag, um Nachrichten zu beantworten, die du lange aufgeschoben hast.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venus wechselt in den Steinbock', text: 'Deine Herrscherin zieht in deinen Bereich für Zuhause. Mach es dir schön, bevor du andere einlädst.' },
        { date: '2027-02-06', title: 'Neumond im Wassermann', text: 'Sonnenfinsternis in deinem Herzensbereich: Was möchtest du wieder mit Freude tun?' },
        { date: '2027-02-18', title: 'Sonne wechselt in die Fische', text: 'Der Arbeitsalltag rückt nach vorn. Ordne deine Woche, bevor sie dich ordnet.' },
        { date: '2027-02-24', title: 'Mond in deinem Zeichen', text: 'Ein Tag für Ausgleich und Schönheit. Triff eine Entscheidung, die du lange vor dir hergeschoben hast.' },
      ],
    },
    scorpio: {
      description:
        'Monatshoroskop Skorpion Februar 2027: Sonnenfinsternis zuhause, Halbmond im Partnerbereich am Valentinstag, Mars wechselt in den Beruf. Liebe und Beruf.',
      teaser: 'Die Finsternis am 6. Februar berührt dein Zuhause, und ab dem 21. Februar steht dein Herrscher Mars in deinem Berufsbereich.',
      overview: [
        'Der Neumond am 6. Februar, eine ringförmige Sonnenfinsternis im Wassermann, fällt in deinen vierten Bereich: Zuhause, Familie, Herkunft und das Gefühl, irgendwo anzukommen. Pluto, dein moderner Herrscher, steht ebenfalls dort. Das macht den Monatsanfang zu einer Zeit, in der du über deine Wurzeln nachdenkst oder darüber, wie du künftig wohnen und leben willst.',
        'Dein klassischer Herrscher Mars wechselt am 21. Februar rückläufig in den Löwen, in deinen Berufsbereich, wo Jupiter ebenfalls rückwärts läuft. Berufliche Pläne können sich ziehen, und Entscheidungen von oben lassen auf sich warten. Das ist eine Gelegenheit, deine Position zu festigen, statt nach außen zu kämpfen.',
      ],
      love: [
        'Am Valentinstag steht der zunehmende Halbmond im Stier, deinem Gegenzeichen und Partnerschaftsbereich. Der Tag lädt ein, einem geliebten Menschen etwas zu schenken, das bleibt: Zeit, Aufmerksamkeit, ein ehrliches Wort. Singles spüren vielleicht, dass sie sich nach Beständigkeit sehnen, mehr als nach Abenteuer.',
        'Merkur wechselt am 1. Februar in die Fische, in deinen Bereich für Romantik, und wird dort am 9. Februar rückläufig. Liebesbriefe, die du nie abgeschickt hast, oder eine alte Verliebtheit können dir wieder in den Sinn kommen. Ab dem 18. Februar steht die Sonne in diesem Bereich: Die Lust auf Nähe und Spiel wächst zum Monatsende.',
      ],
      career: [
        'Venus wechselt am 3. Februar in den Steinbock, in deinen Bereich für Kommunikation. Verhandlungen, Gespräche und schriftliche Anfragen gelingen dir jetzt mit einer überzeugenden Mischung aus Freundlichkeit und Klarheit. Nutze die erste Monatshälfte, bevor Merkur rückläufig wird, für alles, was eine Unterschrift braucht.',
        'Ab dem 21. Februar steht Mars in deinem zehnten Bereich. Wenn es im Job hakt, frag dich, ob du gegen etwas kämpfst, das du ohnehin nicht ändern kannst. Der Vollmond in der Jungfrau am 21. Februar fällt in deinen Bereich für Netzwerke: Ein Kontakt kann dir eine neue Perspektive auf deine Arbeit geben. Beim Geld bringt der abnehmende Halbmond im Schützen am 28. Februar einen guten Anlass für eine Monatsbilanz.',
      ],
      wellbeing: [
        'Saturn und Neptun stehen den ganzen Monat im Widder, in deinem Bereich für Alltag und Gewohnheiten. Feste Zeiten für Schlaf, Essen und Bewegung geben dir mehr Halt, als du glaubst. Die Finsternis in deinem Bereich für Zuhause legt nahe, dass dein Rückzugsort mehr Aufmerksamkeit verdient. Räume eine Ecke frei, die nur dir gehört.',
        'Uranus wird am 8. Februar in den Zwillingen direktläufig, in deinem achten Bereich. Fragen nach Kontrolle und Vertrauen können sich dann leichter anfühlen.',
      ],
      keyDays: [
        { date: '2027-02-06', title: 'Neumond im Wassermann', text: 'Finsternis in deinem Bereich für Zuhause: Wo fühlst du dich wirklich geborgen?' },
        { date: '2027-02-14', title: 'Zunehmender Halbmond im Stier', text: 'Valentinstag in deinem Gegenzeichen: Zeig Zuneigung durch Beständigkeit.' },
        { date: '2027-02-21', title: 'Mars wechselt in den Löwen', text: 'Dein Herrscher im Berufsbereich: Lieber Kraft sammeln als vorpreschen.' },
        { date: '2027-02-26', title: 'Mond in deinem Zeichen', text: 'Deine Intuition ist scharf. Vertrau ihr bei einer persönlichen Frage.' },
      ],
    },
    sagittarius: {
      description:
        'Monatshoroskop Schütze Februar 2027: Venus verlässt am 3. Februar dein Zeichen, Vollmond im Beruf, Halbmond bei dir am 28. Februar. Liebe, Beruf, Geld.',
      teaser: 'Venus wechselt am 3. Februar in deinen Geldbereich, und der Vollmond am 21. Februar rückt deine berufliche Richtung ins Licht.',
      overview: [
        'Die ersten Tage des Februars stehen noch im Zeichen von Venus in deinem Zeichen. Am 3. Februar wechselt sie in den Steinbock, in deinen Bereich für Geld, Besitz und Selbstwert. Der Blick wandert damit von deiner Ausstrahlung zur Frage, was dich wirklich trägt. Das ist weniger glamourös, aber für dein Jahr vielleicht wichtiger.',
        'Der Neumond am 6. Februar, eine ringförmige Sonnenfinsternis, fällt in deinen dritten Bereich, den von Kommunikation, Lernen und Nachbarschaft. Neue Ideen, ein Kurs oder ein Projekt, bei dem du schreibst oder sprichst, können hier ihren Anfang nehmen. Dein Herrscher Jupiter läuft den ganzen Monat rückläufig im Löwen, und ab dem 21. Februar gesellt sich Mars dazu. Pläne für Reisen und Studien reifen, bevor sie starten.',
      ],
      love: [
        'Am 8. Februar wird Uranus in den Zwillingen direktläufig, in deinem Partnerschaftsbereich. Eine Beziehung, die sich in den letzten Monaten verändert hat, findet wieder Schwung. Singles begegnen vielleicht einem Menschen, der sie überrascht. Gib dem Unerwarteten Raum, ohne dich darin zu verlieren.',
        'Merkur und ab dem 18. Februar die Sonne stehen in den Fischen, in deinem Bereich für Zuhause. Gespräche über das Zusammenleben, über Familie oder über einen gemeinsamen Ort gewinnen an Gewicht. Mit dem rückläufigen Merkur ab dem 9. Februar klärst du am besten, was zwischen euch noch offen ist, statt Neues zu versprechen.',
      ],
      career: [
        'Der Vollmond in der Nacht auf den 21. Februar fällt in deinen Berufsbereich, begleitet von einer Halbschatten-Mondfinsternis. Mars stand seit Ende November in diesem Bereich, seit Januar rückläufig, und verlässt ihn am selben Tag. Was beruflich hakte, wird sichtbar: Ein Projekt kann einen Abschluss finden, oder du erkennst, dass eine Richtung nicht mehr stimmt.',
        'Beim Geld bringt Venus im Steinbock ab dem 3. Februar Ruhe und Vernunft und unterstützt dich dabei, einen Haushaltsplan aufzustellen oder Preise neu zu verhandeln. Saturn im Widder, in deinem Bereich für Kreativität, belohnt Arbeit, die Geduld braucht, nicht Schnellschüsse.',
      ],
      wellbeing: [
        'Am 28. Februar steht der abnehmende Halbmond in deinem Zeichen. Ein ruhiger Abschluss für einen bewegten Monat: Lass los, was dich müde gemacht hat, und mach Platz für den Frühling. Mit Jupiter und Mars rückläufig im Löwen kann dich das Fernweh plagen. Eine kleine Auszeit in der Nähe, ein neues Buch oder ein Abend mit einer fremden Küche kann dein Bedürfnis nach Weite schon stillen.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venus wechselt in den Steinbock', text: 'Venus verlässt dein Zeichen. Jetzt geht es darum, was dir Sicherheit gibt.' },
        { date: '2027-02-06', title: 'Neumond im Wassermann', text: 'Finsternis in deinem Kommunikationsbereich: Welche Idee möchtest du in die Welt tragen?' },
        { date: '2027-02-08', title: 'Uranus wird direktläufig', text: 'In deinen Beziehungen kommt wieder Bewegung. Bleib neugierig.' },
        { date: '2027-02-21', title: 'Vollmond in der Jungfrau', text: 'Dein Beruf steht im Licht. Benenne, was gelungen ist und was sich ändern soll.' },
        { date: '2027-02-28', title: 'Abnehmender Halbmond im Schützen', text: 'Der Mond in deinem Zeichen: Zieh Bilanz und sammle Kraft für den neuen Monat.' },
      ],
    },
    capricorn: {
      description:
        'Monatshoroskop Steinbock Februar 2027: Venus ab 3. Februar in deinem Zeichen, Sonnenfinsternis im Geldbereich, Merkur rückläufig. Liebe, Beruf, wichtige Tage.',
      teaser: 'Venus kommt am 3. Februar in dein Zeichen und macht dich für den Rest des Monats besonders anziehend.',
      overview: [
        'Am 3. Februar wechselt Venus in dein Zeichen. Bis zum Monatsende wirkst du offener, wärmer und zugänglicher als sonst, und andere nehmen das wahr. Ein Steinbock zeigt seine Gefühle selten laut. Jetzt fällt es dir leichter, Zuneigung und Anerkennung nicht nur zu geben, sondern auch anzunehmen.',
        'Drei Tage später, am 6. Februar, steht der Neumond im Wassermann, in deinem Bereich für Geld und Selbstwert. Er ist eine ringförmige Sonnenfinsternis und damit ein kräftiger Impuls, deine Finanzen neu zu ordnen. Vielleicht erkennst du, dass du deine Arbeit unter Wert verkaufst, oder dass eine Ausgabe nicht mehr zu deinen Prioritäten passt.',
      ],
      love: [
        'Mit Venus in deinem Zeichen ist der Februar dein Monat für die Liebe. Du musst dich nicht verstellen, um zu gefallen. In einer Partnerschaft kannst du zeigen, wie viel dir der andere bedeutet. Singles dürfen Einladungen annehmen, auch wenn sie sich zunächst ungewohnt anfühlen.',
        'Am 14. Februar steht der zunehmende Halbmond im Stier, in deinem Bereich für Romantik und Herzensfreude. Für ein Erdzeichen wie dich ist das ein Valentinstag mit Gefühl und Genuss: ein gutes Essen, ein Spaziergang, ein ehrliches Kompliment. Bis zum 3. Februar steht Venus noch im Schützen, in deinem zwölften Bereich, und die ersten Tage sind eher still und nach innen gekehrt.',
      ],
      career: [
        'Merkur wechselt am 1. Februar in die Fische, in deinen Bereich für Kommunikation, und wird dort am 9. Februar rückläufig. E-Mails, Telefonate, Verträge: Alles, was mit Worten zu tun hat, verdient jetzt doppelte Aufmerksamkeit. Missverständnisse lassen sich mit einer kurzen Rückfrage oft rasch lösen. Ab dem 18. Februar läuft Merkur zurück in deinen Geldbereich. Offene Rechnungen und alte Angebote können wieder auftauchen.',
        'Der Vollmond in der Jungfrau am 21. Februar fällt in deinen Bereich für Weiterbildung und Ferne. Pläne für eine Schulung oder eine Reise können dann eine klare Form annehmen. Uranus wird am 8. Februar in deinem Arbeitsbereich direktläufig: Neue Methoden im Alltag kommen wieder in Fahrt.',
      ],
      wellbeing: [
        'Dein Herrscher Saturn steht den ganzen Monat im Widder, in deinem Bereich für Zuhause. Die Verantwortung dort bleibt groß. Mit Venus in deinem Zeichen hast du aber mehr Leichtigkeit zur Verfügung. Erlaube dir Dinge, die dir einfach gefallen: ein neues Kleidungsstück, Blumen auf dem Tisch, ein Abend, an dem du nichts leisten musst.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venus wechselt in den Steinbock', text: 'Venus in deinem Zeichen: Deine Ausstrahlung bekommt für den Rest des Monats Rückenwind.' },
        { date: '2027-02-06', title: 'Neumond im Wassermann', text: 'Sonnenfinsternis in deinem Geldbereich: Was ist dir deine Zeit wert?' },
        { date: '2027-02-09', title: 'Merkur wird rückläufig', text: 'Worte genau wählen: Lies wichtige Nachrichten vor dem Absenden noch einmal.' },
        { date: '2027-02-14', title: 'Zunehmender Halbmond im Stier', text: 'Valentinstag in deinem Herzensbereich: Genuss und Romantik dürfen Platz haben.' },
        { date: '2027-02-21', title: 'Vollmond in der Jungfrau', text: 'Fernweh und Lernlust: Welches Ziel möchtest du dieses Jahr wirklich angehen?' },
      ],
    },
    aquarius: {
      description:
        'Monatshoroskop Wassermann Februar 2027: Neumond und Sonnenfinsternis in deinem Zeichen am 6. Februar, Uranus direkt, Mars im Partnerbereich. Liebe und Beruf.',
      teaser: 'Am 6. Februar steht der Neumond in deinem Zeichen, als ringförmige Sonnenfinsternis: dein persönlicher Neubeginn des Jahres.',
      overview: [
        'Der Februar beginnt für dich mit einem Paukenschlag. Am 6. Februar steht der Neumond in deinem eigenen Zeichen, und er ist eine ringförmige Sonnenfinsternis. In der Astrologie ist das einer der stärksten Momente für einen persönlichen Neubeginn. Welche Version von dir möchtest du in den nächsten Monaten leben? Du musst die Antwort nicht sofort kennen, aber es lohnt sich, die Frage ernst zu nehmen.',
        'Zwei Tage später wird Uranus, dein moderner Herrscher, in den Zwillingen direktläufig, in deinem Bereich für Freude und Kreativität. Die Lust auf eigene Projekte kehrt zurück. Am 18. Februar läuft Merkur rückläufig zurück in dein Zeichen, und am selben Tag verlässt die Sonne den Wassermann. Die zweite Monatshälfte eignet sich, um Gedanken zu überarbeiten, die du am Anfang des Monats gefasst hast.',
      ],
      love: [
        'Am 21. Februar wechselt Mars rückläufig in den Löwen, dein Gegenzeichen, wo Jupiter ebenfalls rückwärts läuft. In Beziehungen kann das Reibung bringen. Alte Konflikte melden sich, oder du merkst, dass ihr unterschiedlich schnell vorwärts wollt. Statt auszuweichen, kannst du offen sagen, was du brauchst, und zuhören, was dein Gegenüber braucht.',
        'Venus steht ab dem 3. Februar im Steinbock, in deinem zwölften Bereich. Gefühle wachsen jetzt eher im Verborgenen. Eine stille Verliebtheit oder eine Zuneigung, die du noch nicht zeigen willst, darf ihre Zeit haben.',
      ],
      career: [
        'Merkur wechselt am 1. Februar in die Fische, in deinen Bereich für Geld, und wird dort am 9. Februar rückläufig. Rechnungen, Gehaltsfragen und Preise solltest du jetzt doppelt prüfen. Ab dem 18. Februar steht auch die Sonne in diesem Bereich: Die Frage, was deine Arbeit wert ist, bekommt Gewicht. Bereite Gespräche über Geld gründlich vor, statt spontan zu verhandeln.',
        'Der Vollmond am 21. Februar fällt in deinen achten Bereich, den von gemeinsamem Geld und Verpflichtungen. Ein guter Moment, um geteilte Kosten oder offene Verträge zu ordnen. Saturn im Widder, in deinem Kommunikationsbereich, verlangt klare Worte statt vager Andeutungen.',
      ],
      wellbeing: [
        'Eine Finsternis im eigenen Zeichen kann aufwühlen. Vielleicht fühlst du dich rund um den 6. Februar unruhiger oder energiegeladener als sonst. Gönn dir Raum für dich: einen Spaziergang allein, eine Nacht mit viel Schlaf, eine Liste mit Dingen, die du verändern willst. Pluto in deinem Zeichen vertieft diesen Prozess. Veränderung braucht Zeit, und du darfst sie dir nehmen.',
        'Am Valentinstag fällt der Halbmond im Stier in deinen Bereich für Zuhause. Ein ruhiger Abend in den eigenen vier Wänden kann genau das sein, was du brauchst.',
      ],
      keyDays: [
        { date: '2027-02-06', title: 'Neumond im Wassermann', text: 'Sonnenfinsternis in deinem Zeichen: Schreib auf, was du in diesem Jahr an dir verändern willst.' },
        { date: '2027-02-08', title: 'Uranus wird direktläufig', text: 'Dein moderner Herrscher kommt in Fahrt. Kreative Projekte bekommen neuen Schwung.' },
        { date: '2027-02-09', title: 'Merkur wird rückläufig', text: 'Geldfragen brauchen Geduld. Prüfe Zahlen, bevor du zustimmst.' },
        { date: '2027-02-18', title: 'Merkur wechselt in den Wassermann', text: 'Merkur kehrt in dein Zeichen zurück. Überarbeite deine Pläne vom Monatsanfang.' },
        { date: '2027-02-21', title: 'Mars wechselt in den Löwen', text: 'Mars in deinem Gegenzeichen: Beziehungen verlangen Ehrlichkeit und Geduld.' },
      ],
    },
    pisces: {
      description:
        'Monatshoroskop Fische Februar 2027: Merkur rückläufig in deinem Zeichen, Sonne ab 18. Februar bei dir, Vollmond im Partnerbereich. Liebe und Beruf.',
      teaser: 'Merkur wird am 9. Februar in deinem Zeichen rückläufig, und am 18. Februar beginnt mit der Sonne deine eigene Saison.',
      overview: [
        'Am 1. Februar wechselt Merkur in dein Zeichen, und am 9. Februar bleibt er dort bei 5° Fische stehen, um danach rückwärts zu laufen. Deine Gedanken kreisen in diesen Wochen oft um dich selbst: Wer bist du geworden, und was willst du anders machen? Das ist kein Grübeln, sondern eine ehrliche Inventur. Schreib auf, was dir dabei einfällt.',
        'Am 18. Februar wechselt die Sonne in dein Zeichen, und deine Saison beginnt. Zuvor, am 6. Februar, fällt der Neumond im Wassermann, eine ringförmige Sonnenfinsternis, in deinen zwölften Bereich. Die erste Monatshälfte ist damit eine Zeit des Abschließens und Verabschiedens. Was du jetzt bewusst loslässt, macht Platz für das, was mit deinem Geburtstagsmonat kommen will.',
      ],
      love: [
        'Der Vollmond in der Nacht auf den 21. Februar steht in der Jungfrau, deinem Gegenzeichen, und wird von einer Halbschatten-Mondfinsternis begleitet. Beziehungen stehen im Licht: Was gibst du, was bekommst du, und stimmt das Gleichgewicht noch? Mars, der seit Ende November in diesem Bereich stand und seit Januar rückläufig ist, verlässt ihn am selben Tag. Die Reibung der letzten Wochen kann sich danach legen.',
        'Mit dem rückläufigen Merkur in deinem Zeichen kann es passieren, dass du etwas anders sagst, als du es meinst. Frag lieber nach, wie es angekommen ist. Venus im Steinbock ab dem 3. Februar, in deinem Bereich für Freundschaften, macht dir die Gesellschaft lieber Menschen besonders wertvoll.',
      ],
      career: [
        'Venus bringt ab dem 3. Februar Wärme in deine Netzwerke. Kontakte aus Gruppen, Vereinen oder dem Freundeskreis können beruflich hilfreich sein. Am 21. Februar wechselt Mars rückläufig in den Löwen, in deinen Bereich für Arbeitsalltag, und Jupiter steht dort ebenfalls rückläufig. Abläufe im Job können sich verlangsamen. Erledige Liegengebliebenes, bevor du dir Neues aufhalst.',
        'Beim Geld stehen Saturn und Neptun im Widder, in deinem zweiten Bereich. Ordnung und ein klarer Blick auf deine Zahlen helfen dir mehr als Hoffnung. Der abnehmende Halbmond im Schützen am 28. Februar fällt in deinen Berufsbereich und eignet sich, um Bilanz über deine Ziele zu ziehen.',
      ],
      wellbeing: [
        'Ab dem 18. Februar, wenn die Sonne in deinem Zeichen steht, kehrt deine Energie langsam zurück. Bis dahin darfst du es ruhig angehen lassen. Musik, Wasser, Malen oder einfach Stunden ohne Plan helfen dir, deine Batterien aufzuladen. Uranus wird am 8. Februar in deinem Bereich für Zuhause direktläufig. Veränderungen in der Wohnung oder Familie, die stockten, kommen wieder ins Fließen.',
      ],
      keyDays: [
        { date: '2027-02-01', title: 'Merkur wechselt in die Fische', text: 'Merkur in deinem Zeichen: Deine Gedanken werden bildhafter, deine Worte persönlicher.' },
        { date: '2027-02-08', title: 'Mond in deinem Zeichen', text: 'Ein Tag, an dem du deinem Gespür vertrauen kannst. Nimm dir Zeit für dich.' },
        { date: '2027-02-09', title: 'Merkur wird rückläufig', text: 'Merkur läuft rückwärts in deinem Zeichen. Prüfe, ob du wirklich gesagt hast, was du meinst.' },
        { date: '2027-02-18', title: 'Sonne wechselt in die Fische', text: 'Deine Saison beginnt. Zeig dich, auch wenn es dir noch leise vorkommt.' },
        { date: '2027-02-21', title: 'Vollmond in der Jungfrau', text: 'Mondfinsternis in deinem Gegenzeichen: Beziehungen brauchen ein ehrliches Gleichgewicht.' },
      ],
    },
  },
}
