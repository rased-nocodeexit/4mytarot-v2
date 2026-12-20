import type { YearCardReflectionTexts } from './types'

export const yearCardReflectionDE: YearCardReflectionTexts = {
  labels: {
    path: 'Dein Rechenweg',
    questions: 'Fragen für dein Jahr',
    example: 'So kannst du mit der Karte arbeiten',
  },
  method: {
    title: 'Unsere Rechenmethode und die Nummerierung der Karten',
    ours: [
      'Wir zählen Tag und Monat deines Geburtstags zur vollständigen Jahreszahl des Jahres, das du auswählst. Aus der Summe bilden wir die Quersumme, so oft, bis die Zahl 22 oder kleiner ist. Dein Geburtsjahr fließt nicht ein, und der 29. Februar zählt in jedem Jahr als 29 + 2.',
      'Die Zahl ist die Nummer der Karte im Rider-Waite-Smith-Tarot: Die Kraft trägt die VIII, die Gerechtigkeit die XI. Die 22 steht für den Narren, der im Deck die Nummer 0 trägt. So ergibt sich immer eine der 22 Großen Arkana.',
    ],
    differTitle: 'Warum andere Rechner zu einer anderen Karte kommen können',
    differ: [
      {
        title: 'Ziffern statt Zahlen',
        text: 'Manche Rechner zerlegen Datum und Jahr zuerst in einzelne Ziffern. Für den 14. März 2027 rechnen wir {ourSteps} ({ourCard}), die reine Ziffernsumme ergibt dagegen {digitSteps} ({digitCard}).',
      },
      {
        title: 'Andere Regeln beim Zusammenzählen',
        text: 'Manche rechnen weiter, bis nur eine Ziffer von 1 bis 9 übrig ist, ziehen von großen Summen 22 ab, statt die Quersumme zu bilden, oder werten die 22 nicht als Narren.',
      },
      {
        title: 'Andere Nummerierung',
        text: 'Im Tarot de Marseille und im Thoth-Tarot ist die Gerechtigkeit die VIII und die Kraft die XI (im Thoth-Tarot heißen sie Ausgleich und Lust). Wer mit diesen Nummern rechnet, landet bei 8 und 11 auf der jeweils anderen Karte.',
      },
      {
        title: 'Anderes Jahr, anderer Beginn',
        text: 'Wer das Geburtsjahr mitrechnet, erhält die Geburtskarte, nicht die Jahreskarte. Und manche lassen die Jahreskarte erst ab dem Geburtstag gelten, sodass bis dahin noch die Karte des Vorjahres zählt. Wir rechnen mit genau dem Jahr, das du auswählst.',
      },
      {
        title: 'Die Karte des Jahres für alle',
        text: 'Einige Seiten bilden nur die Quersumme der Jahreszahl. Diese Karte ist für alle Menschen gleich; wir zeigen sie dir zusätzlich als „Karte des Jahres“.',
      },
    ],
    note: 'Keine dieser Varianten ist richtiger als die andere. Wichtig ist, dass du bei einer Methode bleibst, damit du deine Jahreskarten über die Jahre vergleichen kannst.',
  },
  cards: [
    {
      questions: [
        'Wo möchtest du in diesem Jahr etwas Neues ausprobieren, ohne vorher alles zu wissen?',
        'Welche Sorge hält dich bisher davon ab, einfach anzufangen?',
        'Was würdest du tun, wenn du dir erlaubst, Fehler zu machen?',
      ],
      example:
        'Nimm dir für jedes Quartal eine Sache vor, die du noch nie gemacht hast – einen Kurs, einen Ausflug allein, ein neues Hobby. Notiere danach kurz, was du dabei über dich gelernt hast.',
    },
    {
      questions: [
        'Welche Fähigkeit nutzt du bisher kaum, obwohl sie dir leichtfällt?',
        'Welches Vorhaben schiebst du auf, obwohl du das Nötige schon mitbringst?',
        'Wie sieht ein erster konkreter Schritt aus, den du diese Woche gehen kannst?',
      ],
      example:
        'Schreib ein Projekt auf, das du schon länger im Kopf hast, und liste darunter alles auf, was du dafür bereits mitbringst. Trag dann einen festen Termin für den ersten Schritt in deinen Kalender ein.',
    },
    {
      questions: [
        'Wann hat dich dein Bauchgefühl zuletzt gut geleitet?',
        'Wo brauchst du mehr Stille, um zu hören, was du wirklich willst?',
        'Welche Frage darfst du in diesem Jahr offen lassen, statt sie sofort zu beantworten?',
      ],
      example:
        'Halte vor wichtigen Entscheidungen einen Tag inne und schreib dein erstes Bauchgefühl auf, bevor du Argumente sammelst. Schau am Jahresende nach, wie oft es dich gut beraten hat.',
    },
    {
      questions: [
        'Was möchtest du in diesem Jahr wachsen lassen – in dir, in einer Beziehung oder in deinem Zuhause?',
        'Wie gut sorgst du für dich selbst, während du für andere da bist?',
        'Wo darfst du mehr genießen, statt nur zu leisten?',
      ],
      example:
        'Setz zu Jahresbeginn etwas in die Erde – einen Kräutertopf, ein Beet – oder beginne ein kreatives Projekt und kümmere dich regelmäßig darum. Frag dich bei der Pflege, was in deinem Leben gerade Zuwendung braucht.',
    },
    {
      questions: [
        'Welcher Bereich deines Lebens braucht in diesem Jahr mehr Struktur?',
        'Wofür bist du bereit, Verantwortung zu übernehmen?',
        'Wo möchtest du klarere Grenzen setzen?',
      ],
      example:
        'Lege für ein Ziel, das dir wichtig ist, einen einfachen Plan mit drei Etappen fest und trag sie in deinen Kalender ein. Nimm dir jeden Monat zehn Minuten, um zu prüfen, wo du stehst.',
    },
    {
      questions: [
        'Welche Werte möchtest du in diesem Jahr bewusster leben?',
        'Von wem möchtest du lernen – und wem kannst du etwas beibringen?',
        'Welche Regel oder Gewohnheit hilft dir wirklich, und welche hast du einfach übernommen?',
      ],
      example:
        'Such dir ein Thema aus, in das du dich in diesem Jahr vertiefen willst, und finde dafür einen Kurs, ein Buch oder einen Menschen, von dem du lernen kannst. Gib das Gelernte später an jemand anderen weiter.',
    },
    {
      questions: [
        'Welche Entscheidung steht an, hinter der du mit ganzem Herzen stehen möchtest?',
        'Welche Beziehungen tun dir gut, und welche kosten dich Kraft?',
        'Wo passen deine Entscheidungen noch nicht zu deinen Werten?',
      ],
      example:
        'Wenn du vor einer Wahl stehst, schreib zu jeder Möglichkeit auf, welchen deiner Werte sie stärkt. Plane außerdem jeden Monat bewusst Zeit mit einem Menschen ein, der dir wichtig ist.',
    },
    {
      questions: [
        'Welches Ziel möchtest du bis zum Jahresende erreichen?',
        'Welche Kräfte in dir ziehen in unterschiedliche Richtungen?',
        'Was hilft dir, auch bei Gegenwind auf Kurs zu bleiben?',
      ],
      example:
        'Formuliere ein klares Ziel für das Jahr und schreib es auf einen Zettel, den du gut sichtbar aufhängst. Notiere jeden Sonntag einen Schritt, mit dem du ihm in der kommenden Woche näherkommst.',
    },
    {
      questions: [
        'In welcher Situation möchtest du in diesem Jahr ruhiger und geduldiger reagieren?',
        'Wo darfst du freundlicher mit dir selbst umgehen?',
        'Welcher Mut steckt in dir, den andere vielleicht noch gar nicht sehen?',
      ],
      example:
        'Wenn dich etwas aufregt, atme dreimal tief durch, bevor du antwortest, und schreib abends auf, wie das Gespräch verlaufen ist. Nach ein paar Wochen siehst du, wie viel Kraft in Gelassenheit steckt.',
    },
    {
      questions: [
        'Was ist dir wirklich wichtig, wenn du den Lärm des Alltags ausblendest?',
        'Wie viel Zeit für dich allein brauchst du, um klar zu denken?',
        'Welche Antwort suchst du schon lange bei anderen, die vielleicht in dir selbst liegt?',
      ],
      example:
        'Halte dir einmal im Monat einen halben Tag ohne Handy und Termine frei – für einen Spaziergang, dein Tagebuch oder einfach Stille. Schreib danach auf, welche Gedanken aufgetaucht sind.',
    },
    {
      questions: [
        'Welche Veränderung kündigt sich gerade an, und wie möchtest du ihr begegnen?',
        'Was liegt in deiner Hand, und was darfst du loslassen?',
        'Welche Gelegenheit könnte sich öffnen, wenn du beweglich bleibst?',
      ],
      example:
        'Schreib zu Jahresbeginn auf, welche Bereiche deines Lebens sich gerade wandeln. Wenn sich unerwartet eine Tür öffnet, frag dich bewusst, ob du hindurchgehen willst, und notiere deine Entscheidung.',
    },
    {
      questions: [
        'Wo möchtest du in diesem Jahr ehrlicher zu dir und anderen sein?',
        'Welche offene Angelegenheit möchtest du fair klären?',
        'Welche Folgen deines Handelns möchtest du bewusster wahrnehmen?',
      ],
      example:
        'Schreib vor einer wichtigen Entscheidung die Gründe dafür und dagegen nebeneinander auf und frag dich, ob das Ergebnis für alle Beteiligten fair ist. Kläre im Lauf des Jahres eine Sache, die du schon lange vor dir herschiebst.',
    },
    {
      questions: [
        'Wo kommst du gerade nicht weiter, und was würde sich ändern, wenn du es anders betrachtest?',
        'Was darfst du loslassen, auch wenn du es gern kontrollieren würdest?',
        'Wofür lohnt es sich, eine Pause einzulegen?',
      ],
      example:
        'Wenn du feststeckst, beschreibe die Lage einmal aus der Sicht eines anderen Menschen – einer Freundin, eines Kollegen oder deines älteren Ichs. Oft zeigt der neue Blickwinkel einen Weg, den du vorher übersehen hast.',
    },
    {
      questions: [
        'Was darf in diesem Jahr zu Ende gehen, damit Platz für Neues entsteht?',
        'Woran hältst du fest, obwohl es dir nicht mehr guttut?',
        'Wie möchtest du einen Abschied bewusst gestalten?',
      ],
      example:
        'Schreib zu Jahresbeginn eine Liste mit Gewohnheiten, Dingen oder Verpflichtungen, die du nicht mehr brauchst, und verabschiede dich jeden Monat von einer davon. Notiere, was an ihre Stelle tritt.',
    },
    {
      questions: [
        'Wo fehlt dir gerade das richtige Maß – ist es zu viel oder zu wenig?',
        'Welche Gegensätze in deinem Leben möchtest du besser miteinander verbinden?',
        'Was gelingt dir, wenn du nichts erzwingst?',
      ],
      example:
        'Wähle einen Bereich, in dem du aus dem Gleichgewicht bist, etwa Arbeit und Erholung, und verändere ihn in kleinen Schritten – zum Beispiel, indem du dir jede Woche eine halbe Stunde mehr Pause gönnst. Beobachte, wie sich das auf deine Stimmung auswirkt.',
    },
    {
      questions: [
        'Welche Gewohnheit oder Abhängigkeit hält dich fester, als dir lieb ist?',
        'Wo sagst du Ja, obwohl du eigentlich Nein meinst?',
        'Was würde sich ändern, wenn du dir mehr Freiheit erlaubst?',
      ],
      example:
        'Such dir eine Gewohnheit aus, die dich stört, etwa ständiges Scrollen, und beobachte eine Woche lang, wann sie auftaucht. Ersetze sie in diesen Momenten dann durch etwas, das dir wirklich guttut.',
    },
    {
      questions: [
        'Was in deinem Leben steht auf einem wackligen Fundament?',
        'Welche Wahrheit spürst du schon, auch wenn du sie noch nicht aussprichst?',
        'Was möchtest du nach einem Umbruch neu und ehrlicher aufbauen?',
      ],
      example:
        'Wenn etwas Unerwartetes passiert, schreib zuerst auf, was dabei ans Licht gekommen ist, bevor du nach Lösungen suchst. Frag dich dann, was du auf dieser ehrlicheren Grundlage neu beginnen möchtest.',
    },
    {
      questions: [
        'Worauf hoffst du in diesem Jahr, ganz ehrlich?',
        'Was hilft dir, nach einer schweren Zeit wieder Vertrauen zu fassen?',
        'Welches Ziel kann dir als Leitstern dienen?',
      ],
      example:
        'Schreib zu Jahresbeginn einen Brief an dich selbst über das, was du dir für dieses Jahr erhoffst, und lies ihn im Sommer und am Jahresende wieder. Gönn dir dazwischen regelmäßig etwas, das dir Kraft zurückgibt, etwa Zeit in der Natur.',
    },
    {
      questions: [
        'Welche Ängste beeinflussen gerade deine Entscheidungen?',
        'Was ahnst du, ohne es schon benennen zu können?',
        'Wie kannst du mit Unsicherheit leben, ohne vorschnell zu handeln?',
      ],
      example:
        'Führe ein Traum- oder Stimmungstagebuch und notiere morgens ein paar Minuten lang, was dich beschäftigt. Wenn dich etwas verunsichert, besprich es mit einem vertrauten Menschen, bevor du entscheidest.',
    },
    {
      questions: [
        'Was bereitet dir echte Freude, und wie holst du mehr davon in dein Jahr?',
        'Wofür möchtest du in diesem Jahr sichtbar werden?',
        'Mit wem möchtest du deinen Erfolg und deine Wärme teilen?',
      ],
      example:
        'Leg eine Liste mit kleinen Dingen an, die dir Freude machen, und plane jede Woche mindestens eines davon fest ein. Feiere außerdem bewusst jeden Erfolg, auch die kleinen, mit Menschen, die dir wichtig sind.',
    },
    {
      questions: [
        'Welchem inneren Ruf möchtest du in diesem Jahr folgen?',
        'Was hast du in den letzten Jahren gelernt, das du jetzt anwenden kannst?',
        'Welche alte Geschichte über dich darfst du hinter dir lassen?',
      ],
      example:
        'Zieh zu Jahresbeginn Bilanz: Schreib auf, was dich in den letzten Jahren geprägt hat und was du daraus mitnimmst. Wähle dann eine Entscheidung, die du schon lange aufschiebst, und triff sie bis zur Jahresmitte.',
    },
    {
      questions: [
        'Welches Kapitel möchtest du in diesem Jahr abschließen?',
        'Worauf kannst du mit Stolz zurückblicken?',
        'Was möchtest du als Nächstes beginnen, wenn sich dieser Kreis schließt?',
      ],
      example:
        'Bring ein Vorhaben zu Ende, das schon lange fast fertig ist, und feiere den Abschluss bewusst. Schreib danach auf, welchen Weg du seit seinem Beginn zurückgelegt hast.',
    },
  ],
}
