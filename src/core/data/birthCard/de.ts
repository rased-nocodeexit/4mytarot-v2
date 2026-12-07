import type { BirthCardCopy } from '../birthCardContent'

export const de: BirthCardCopy = {
  title: 'Tarot-Geburtskarte berechnen: Persönlichkeits- & Seelenkarte',
  description:
    'Tarot-Geburtskarte aus dem Geburtsdatum berechnen: Persönlichkeitskarte und Seelenkarte, kostenlos, ohne Anmeldung. Mit Rechenweg und allen 22 Karten.',
  h1: 'Tarot-Geburtskarte berechnen',
  lead:
    'Aus deinem Geburtsdatum ergeben sich zwei Karten der Großen Arkana: die Persönlichkeitskarte und die Seelenkarte. Sie werden nicht gezogen, sondern berechnet – den Rechenweg siehst du im Ergebnis und kannst ihn nachprüfen.',
  linkLabel: 'Tarot-Geburtskarte berechnen',
  form: { day: 'Tag', month: 'Monat', year: 'Geburtsjahr', submit: 'Geburtskarte berechnen' },
  result: {
    overline: 'Deine Geburtskarten',
    personality: 'Persönlichkeitskarte',
    soul: 'Seelenkarte',
    both: 'Persönlichkeits- und Seelenkarte',
    middle: 'Verbindende Karte',
    calc: 'Rechenweg',
    again: 'Anderes Datum berechnen',
    lexicon: '{card} im Tarot-Lexikon',
    yearCard: 'Jahreskarte berechnen',
    reading: 'Legung starten',
  },
  howTitle: 'So wird die Geburtskarte berechnet',
  how: [
    'Addiere Tag, Monat und Jahr deiner Geburt als ganze Zahlen. Aus dem 6. Mai 1969 wird 6 + 5 + 1969 = 1980.',
    'Bilde die Quersumme dieser Zahl. Ist sie größer als 22, bildest du die Quersumme noch einmal. Die Zahl, die dann dasteht, ist die Nummer deiner Persönlichkeitskarte in den Großen Arkana des Rider-Waite-Smith-Tarots. Die 22 steht für die Karte {c0}, die im Deck die Nummer 0 trägt.',
    'Für die Seelenkarte bildest du aus der Zahl der Persönlichkeitskarte erneut die Quersumme, bis eine einstellige Zahl übrig bleibt. Ist schon die erste Zahl einstellig, sind Persönlichkeits- und Seelenkarte dieselbe Karte.',
    'Eine Besonderheit ist die 19: Sie wird erst zur 10 und dann zur 1. Wer die 19 hat, bekommt deshalb drei Karten: {c19}, {c10} und {c1}.',
    'Bekannt gemacht haben diese Rechnung in den 1980er-Jahren die US-amerikanischen Tarot-Autorinnen Angeles Arrien und Mary K. Greer. Im deutschen Sprachraum heißt die Seelenkarte oft auch Wesenskarte.',
  ],
  example:
    'Beispiel: 6. Mai 1969 → 6 + 5 + 1969 = 1980 → 1 + 9 + 8 + 0 = 18 → {c18} (Persönlichkeitskarte) → 1 + 8 = 9 → {c9} (Seelenkarte).',
  termsTitle: 'Geburtskarte, Lebenskarte, Seelenkarte: Was ist was?',
  terms: [
    {
      term: 'Geburtskarte oder Lebenskarte',
      text: 'Beide Wörter meinen dasselbe: die Karten, die sich aus dem Geburtsdatum ergeben und ein Leben lang gleich bleiben. Manche sagen „Lebenskarte“ nur zur Persönlichkeitskarte, andere zum ganzen Kartenpaar.',
    },
    {
      term: 'Persönlichkeitskarte',
      text: 'Die Karte zur ersten Zahl bis 22. Sie beschreibt, wie du auf die Welt zugehst: deine sichtbaren Stärken, deine Art zu handeln und die Themen, an denen du dich im Alltag reibst.',
    },
    {
      term: 'Seelenkarte',
      text: 'Die Karte zur einstelligen Zahl, immer eine der neun Karten von 1 bis 9. Sie beschreibt den Antrieb hinter dem Handeln: das, was dir wichtig ist, auch wenn es niemand sieht.',
    },
    {
      term: 'Jahreskarte',
      text: 'Sie wird gleich berechnet, aber mit dem Jahr, das dich interessiert, statt mit dem Geburtsjahr. Deshalb wechselt sie jedes Jahr, während die Geburtskarten bleiben.',
    },
  ],
  tableTitle: 'Alle Geburtskarten: Zahl, Persönlichkeitskarte, Seelenkarte',
  tableIntro: 'Die Tabelle zeigt, welche Karten zu welcher Zahl gehören. So kannst du dein Ergebnis von Hand nachprüfen.',
  tableHead: { number: 'Zahl', personality: 'Persönlichkeitskarte', soul: 'Seelenkarte' },
  tableNote:
    'Die 1 fehlt in der Tabelle, weil sie als erste Zahl nicht vorkommt: Für Geburtsdaten von 1900 bis 2100 liegt die Summe aus Tag, Monat und Jahr zwischen 1902 und 2143, und keine dieser Zahlen hat die Quersumme 1. Die Karte {c1} erscheint deshalb nur als Seelenkarte zur 10 und zur 19.',
  listTitle: 'Die 22 Großen Arkana als Geburtskarte',
  listIntro:
    'Jede Karte beschreibt eine Anlage und eine Lernaufgabe, kein festgelegtes Schicksal. Lies den Text zu deiner Persönlichkeitskarte und den zu deiner Seelenkarte – erst zusammen ergeben sie ein Bild.',
  cards: [
    'Als Geburtskarte entsteht diese Karte aus der 22, der einzigen zweistelligen Zahl, die im Deck keine eigene Nummer hat. Sie beschreibt Menschen, die lieber losgehen als lange planen und denen ein offener Ausgang weniger Angst macht als ein festgelegter. Deine Stärke ist der unverstellte Blick: Du fragst nach, wo andere etwas für geklärt halten. Die Lernaufgabe liegt im Dranbleiben, wenn der Reiz des Anfangs verflogen ist. Dazu gehört die Seelenkarte {c4}. Sie erinnert daran, dass Freiheit einen Boden braucht, auf dem sie landen kann.',
    'Diese Karte ist bei heutigen Geburtsdaten nie die Persönlichkeitskarte, sondern die Seelenkarte zu den Karten {c10} und {c19}. Sie steht für die Fähigkeit, aus dem Vorhandenen etwas zu machen: Auf dem Tisch liegen Stab, Kelch, Schwert und Münze – alles Nötige ist schon da. Als Seelenkarte fragt sie weniger nach Talent als nach Ausrichtung: Wofür setzt du deine Aufmerksamkeit ein? Menschen mit dieser Karte lernen oft, dass Wirkung dort entsteht, wo Wort und Handlung übereinstimmen. Die Schattenseite ist das Blenden: gekonnt auftreten, ohne etwas zu meinen.',
    'Das ist die Karte derer, die erst zuhören und dann sprechen. Als Geburtskarte beschreibt sie eine feine Wahrnehmung für Stimmungen und für das, was unausgesprochen bleibt. Du brauchst Rückzug, um zu wissen, was du denkst; Entscheidungen unter Zeitdruck liegen dir weniger als solche, die reifen durften. Die Lernaufgabe: dem eigenen Wissen trauen und es aussprechen, statt es für dich zu behalten. Als Seelenkarte gehört sie zu den Karten {c11} und {c20}. Beiden gibt sie die Frage mit, was die innere Stimme sagt, bevor geurteilt wird.',
    'Diese Karte steht für Wachstum, das Zeit bekommt. Als Geburtskarte beschreibt sie Menschen, die Dinge gedeihen lassen können: ein Vorhaben, einen Garten, ein Zuhause, andere Menschen. Du nimmst die Welt stark über die Sinne wahr und fühlst dich wohl, wo es Fülle und Schönheit gibt. Die Lernaufgabe liegt im Maß der Fürsorge: geben, ohne dich selbst zu übergehen, und loslassen, was erwachsen geworden ist. Als Seelenkarte gehört sie zu den Karten {c12} und {c21} und bringt beiden Geduld mit. Manches lässt sich nicht beschleunigen, nur nähren.',
    'Das ist die Karte der Ordnung, die trägt. Als Geburtskarte beschreibt sie Menschen, die Verantwortung übernehmen, Strukturen schaffen und zu ihrem Wort stehen. Du denkst in Zuständigkeiten und Grenzen und gibst anderen damit Halt, manchmal mehr, als sie wollen. Die Lernaufgabe ist die Unterscheidung zwischen Führung und Kontrolle: Eine Regel ist für die Menschen da, nicht umgekehrt. Als Seelenkarte gehört sie zu den Karten {c13} und {c0}. Der einen gibt sie die Kraft zum Neuaufbau nach einem Ende, der anderen einen festen Punkt, von dem aus sich aufbrechen lässt.',
    'Diese Karte steht für Wissen, das weitergegeben wird. Als Geburtskarte beschreibt sie Menschen, denen Werte, Rituale und Zugehörigkeit wichtig sind und die gern lehren, begleiten oder vermitteln. Du fragst nach dem Sinn hinter einer Regel und fühlst dich dort zu Hause, wo eine Gemeinschaft etwas gemeinsam trägt. Die Lernaufgabe: Überliefertes prüfen, statt es nur zu übernehmen oder nur abzulehnen, und die Überzeugung finden, die bleibt, wenn niemand zusieht. Als Seelenkarte gehört sie zur Karte {c14} und gibt ihr einen inneren Maßstab für das richtige Mischungsverhältnis.',
    'Diese Karte handelt weniger von Romantik als von der Wahl. Als Geburtskarte beschreibt sie Menschen, die sich über Beziehungen verstehen: im Gespräch, im Gegenüber, im Abwägen zweier Möglichkeiten. Du spürst schnell, ob etwas zu dir passt, und leidest, wenn du gegen deine Werte handeln sollst. Die Lernaufgabe ist die ganze Entscheidung: Ja sagen und das, was damit ausgeschlossen ist, wirklich gehen lassen. Als Seelenkarte gehört sie zur Karte {c15}. Dort zeigt sie, dass hinter jeder Bindung, die eng geworden ist, einmal eine freie Wahl stand.',
    'Das ist die Karte der Richtung. Als Geburtskarte beschreibt sie Menschen mit starkem Willen, die ein Ziel brauchen und unruhig werden, wenn nichts vorangeht. Die beiden Sphinxen vor dem Wagen blicken in verschiedene Richtungen. Deine Kunst besteht darin, widersprüchliche Antriebe zusammenzuhalten, ohne einen davon zu unterdrücken. Die Lernaufgabe: Tempo ist nicht dasselbe wie Fortschritt, und nicht jeder Widerstand ist ein Gegner. Als Seelenkarte gehört sie zur Karte {c16} und gibt ihr die Fähigkeit, nach einem Bruch wieder Kurs aufzunehmen.',
    'Die Karte zeigt eine Frau, die einem Löwen ruhig das Maul schließt, ganz ohne Waffe. Als Geburtskarte beschreibt sie Menschen, deren Stärke leise ist: Geduld, Herzlichkeit, ein langer Atem. Du kannst mit heftigen Gefühlen umgehen, den eigenen und denen anderer, ohne sie niederzukämpfen. Die Lernaufgabe liegt darin, Wut und Lust nicht so lange zu zähmen, bis nichts mehr übrig ist, sondern sie als Antrieb zu nutzen. Als Seelenkarte gehört sie zur Karte {c17}: Hoffnung braucht Ausdauer, damit sie mehr ist als ein schöner Gedanke.',
    'Die Gestalt auf dieser Karte trägt ihre Laterne selbst. Als Geburtskarte beschreibt sie Menschen, die den Dingen auf den Grund gehen und dafür Abstand brauchen. Du lernst am besten allein und in deinem eigenen Tempo, und oberflächliche Antworten genügen dir selten. Viele mit dieser Karte werden zu gefragten Ratgebern, gerade weil sie sich nicht aufdrängen. Die Lernaufgabe: Rückzug als Quelle nutzen, nicht als Versteck, und das Gefundene mit anderen teilen. Als Seelenkarte gehört sie zur Karte {c18} und gibt ihr ein Licht für unklare Wegstrecken.',
    'Als Persönlichkeitskarte beschreibt diese Karte Menschen, die Veränderung früh bemerken und sich auf neue Lagen einstellen können. Du denkst in Zyklen: Was oben ist, bleibt nicht oben, was unten ist, nicht unten. Das macht dich gelassener als andere, wenn sich etwas dreht. Die Lernaufgabe liegt darin, zu unterscheiden, was du beeinflussen kannst und wo nur Mitgehen bleibt. Deine Seelenkarte ist dann die Karte {c1}: Wo das Rad den Wandel bringt, fragt sie, was du daraus machst. In der Dreierkonstellation zur 19 steht das Rad außerdem zwischen den Karten {c19} und {c1}.',
    'Die Figur hält Waage und Schwert: abwägen und entscheiden. Als Persönlichkeitskarte beschreibt diese Karte Menschen mit ausgeprägtem Sinn für Fairness, die Ursache und Wirkung zusammendenken und für ihre Entscheidungen geradestehen. Du erträgst Ungereimtes schlecht und willst wissen, wie etwas wirklich war. Die Lernaufgabe: gerecht sein, ohne hart zu werden, auch dir selbst gegenüber. Die Seelenkarte dazu ist die Karte {c2}. Sie ergänzt das klare Urteil um das, was sich nicht beweisen lässt, und erinnert daran, dass zur Wahrheit auch das Unausgesprochene gehört.',
    'Die Figur hängt freiwillig: Ihr Gesicht ist ruhig, um den Kopf liegt ein Lichtkranz. Als Persönlichkeitskarte beschreibt diese Karte Menschen, die Dinge anders sehen als die Mehrheit und warten können, bis eine Antwort reif ist. Du findest oft gerade dann eine Lösung, wenn du aufhörst, sie zu erzwingen. Die Lernaufgabe: Hingabe von Stillstand unterscheiden und dich nicht für andere aufopfern, wo ein klares Nein nötig wäre. Die Seelenkarte dazu ist die Karte {c3}; sie macht aus der Pause eine Zeit, in der etwas heranwächst.',
    'Im Tarot steht diese Karte für das Ende eines Abschnitts, nicht für körperliches Sterben. Das gilt auch für die Geburtskarte. Als Persönlichkeitskarte beschreibt sie Menschen, die Übergänge gut kennen: Du merkst früh, wenn etwas vorbei ist, und kannst loslassen, wo andere noch festhalten. Oft begleitest du andere durch Veränderungen. Die Lernaufgabe liegt darin, nicht vorschnell abzuschließen und dem, was endet, einen Abschied zu geben. Die Seelenkarte dazu ist die Karte {c4}: Nach dem Aufräumen baut sie neu auf und gibt dem Wandel eine tragfähige Form.',
    'Die Karte zeigt einen Engel, der Wasser zwischen zwei Kelchen hin- und hergießt. Als Persönlichkeitskarte beschreibt sie Menschen, die Gegensätze verbinden: Du vermittelst, mischst und findest die Dosis, die passt. Extreme liegen dir wenig; du erreichst Ziele eher durch Stetigkeit als durch Kraftakte. Die Lernaufgabe: Ausgleich nicht mit Konfliktscheu verwechseln, denn manchmal braucht eine Mischung auch eine deutliche Zutat. Die Seelenkarte dazu ist die Karte {c5}. Sie gibt deinem Gespür für das richtige Maß eine Überzeugung, an der du dich ausrichten kannst.',
    'Diese Karte benennt, woran wir hängen. Als Persönlichkeitskarte beschreibt sie Menschen mit viel Lebenshunger, Humor und einem genauen Blick für Macht, Begehren und Abhängigkeit, bei sich und bei anderen. Du lässt dich von Tabus wenig beeindrucken und sprichst aus, was sonst verschwiegen wird. Die Ketten auf dem Bild liegen locker um den Hals. Die Lernaufgabe ist zu erkennen, was dich bindet, und zu entscheiden, ob du es willst. Die Seelenkarte dazu ist die Karte {c6}. Sie erinnert daran, dass jede Bindung eine Wahl bleibt, die sich erneuern oder lösen lässt.',
    'Die Karte zeigt den Moment, in dem etwas Unhaltbares einstürzt. Als Persönlichkeitskarte beschreibt sie Menschen, die falsche Sicherheiten schlecht ertragen: Du sagst die unbequeme Wahrheit und bringst Bewegung in festgefahrene Situationen, nicht immer zur Freude aller. Krisen machen dir weniger Angst als anderen, weil du weißt, dass danach Klarheit herrscht. Die Lernaufgabe: nicht alles einreißen, was nur eine Reparatur bräuchte. Die Seelenkarte dazu ist die Karte {c7}; sie gibt der befreienden Energie eine Richtung, damit nach dem Umbruch ein Weg beginnt.',
    'Im Deck folgt diese Karte auf den einstürzenden Turm: Danach ist der Himmel wieder zu sehen. Als Persönlichkeitskarte beschreibt sie Menschen, die anderen Zuversicht geben, ohne etwas zu beschönigen. Du hast ein Gespür für das, was möglich wäre, und bleibst deinen Idealen auch in nüchternen Zeiten treu. Die Frau auf dem Bild gießt Wasser auf das Land und in den Teich: Geben und Auffüllen gehören zusammen. Die Lernaufgabe: aus der Vision einen ersten Schritt machen. Dabei hilft die Seelenkarte {c8} mit Geduld und Ausdauer.',
    'Das Licht auf dieser Karte beleuchtet nur halb: Umrisse sind zu sehen, Einzelheiten nicht. Als Persönlichkeitskarte beschreibt sie Menschen mit starker Vorstellungskraft, lebhaften Träumen und feinem Gespür für Stimmungen. Du nimmst wahr, was unter der Oberfläche liegt, und bist oft kreativ oder im Umgang mit Menschen begabt. Die Lernaufgabe ist, Ahnung und Befürchtung auseinanderzuhalten: Nicht jedes Gefühl ist eine Tatsache. Dabei hilft die Seelenkarte {c9}. Sie steht für das eigene Licht, mit dem du im Unklaren Schritt für Schritt prüfst, was wirklich da ist.',
    'Das ist die einzige Persönlichkeitskarte mit zwei Begleitern: Aus 19 wird 10, aus 10 wird 1. Sie beschreibt Menschen, die Wärme ausstrahlen, gern sichtbar sind und andere mit ihrer Lebensfreude anstecken. Du gehst offen auf die Welt zu und zeigst, was du kannst. Die Lernaufgabe: auch die Tage gelten lassen, an denen du nicht strahlst, und andere neben dir leuchten lassen. Die Karte {c10} bringt das Wissen mit, dass alles in Phasen verläuft. Die Seelenkarte {c1} fragt, wofür du deine Energie gezielt einsetzt.',
    'Auf dem Bild richten sich Menschen auf, weil sie gerufen werden. Als Persönlichkeitskarte beschreibt diese Karte Menschen, die ihr Leben immer wieder überprüfen und zu einem Neuanfang fähig sind, der mehr ist als ein Ortswechsel. Du kannst Bilanz ziehen, verzeihen und einen alten Abschnitt bewusst abschließen. Oft spürst du deutlich, wozu du dich berufen fühlst. Die Lernaufgabe: das Urteil über dich und andere milde halten und nicht auf den großen Weckruf warten. Die Seelenkarte {c2} hilft dir, den Ruf leise und von innen zu hören.',
    'Mit dieser Karte enden die Großen Arkana: Ein Kreis schließt sich. Als Persönlichkeitskarte beschreibt sie Menschen, die das Ganze im Blick haben, Dinge zu Ende bringen und sich an vielen Orten zurechtfinden. Du verbindest, was zusammengehört, und bist zufrieden, wenn etwas rund wird. Die Lernaufgabe liegt nach dem Abschluss: nicht in der Vollendung stehen bleiben, sondern den nächsten Kreis beginnen und Unfertiges aushalten. Die Seelenkarte {c3} sorgt dafür, dass dabei die Freude am Wachsen wichtiger bleibt als das fertige Ergebnis.',
  ],
  useTitle: 'Was du mit deinen Geburtskarten anfangen kannst',
  use: [
    'Lies beide Karten als Paar: Die Persönlichkeitskarte zeigt, wie du handelst, die Seelenkarte, warum.',
    'Schau dir die Bilder genau an. Welche Einzelheit fällt dir zuerst auf, welche stört dich? Das sagt oft mehr als jede Deutung.',
    'Achte darauf, wenn eine deiner Geburtskarten in einer Legung auftaucht. Sie berührt dann ein Thema, das dich grundsätzlich begleitet.',
    'Vergleiche sie mit deiner Jahreskarte: Die Geburtskarten bleiben, die Jahreskarte zeigt den Schwerpunkt der nächsten zwölf Monate.',
    'Nimm die Beschreibung als Angebot. Was nicht passt, darfst du liegen lassen: Eine Rechnung kennt dich nicht besser als du dich selbst.',
  ],
  faq: [
    {
      q: 'Was ist der Unterschied zwischen Persönlichkeitskarte und Seelenkarte?',
      a: 'Die Persönlichkeitskarte gehört zur ersten Zahl bis 22 und beschreibt, wie du nach außen wirkst und handelst. Die Seelenkarte gehört zur einstelligen Quersumme dieser Zahl und beschreibt, was dich dabei antreibt. Zusammen heißen sie Geburtskarten oder Lebenskarten.',
    },
    {
      q: 'Warum habe ich nur eine Geburtskarte?',
      a: 'Wenn schon die erste Quersumme einstellig ist, etwa 2002 → 4, gibt es nichts mehr zu reduzieren. Persönlichkeits- und Seelenkarte sind dann dieselbe Karte, und ihr Thema zeigt sich bei dir besonders deutlich.',
    },
    {
      q: 'Warum habe ich drei Karten?',
      a: 'Das passiert nur bei der 19. Ihre Quersumme ist 10, und die Quersumme von 10 ist 1. Zur Persönlichkeitskarte {c19} kommen deshalb {c10} als verbindende Karte und {c1} als Seelenkarte.',
    },
    {
      q: 'Gibt es andere Rechenwege für die Tarot-Geburtskarte?',
      a: 'Ja. Manche addieren alle Ziffern des Datums einzeln, statt zuerst Tag, Monat und Jahr zusammenzuzählen. Die Seelenkarte ist bei beiden Wegen dieselbe, die Persönlichkeitskarte kann abweichen. Auch die Zählung spielt eine Rolle: Im Rider-Waite-Smith-Tarot trägt {c8} die 8 und {c11} die 11, im Tarot de Marseille ist es umgekehrt. Diese Seite rechnet nach Arrien und Greer mit der Rider-Waite-Smith-Zählung.',
    },
    {
      q: 'Sagt meine Geburtskarte etwas über meine Zukunft?',
      a: 'Nein. Die Geburtskarte ist ein Bild, mit dem du über dich nachdenken kannst, keine Vorhersage und kein Persönlichkeitstest. Sie ersetzt keine psychologische, ärztliche oder rechtliche Beratung.',
    },
    {
      q: 'Was ist der Unterschied zur Tarot-Jahreskarte?',
      a: 'Die Geburtskarte wird mit dem Geburtsjahr berechnet und bleibt immer gleich. Die Jahreskarte wird mit dem Jahr berechnet, um das es geht, und wechselt deshalb jedes Jahr. Viele lesen die Jahreskarte vor dem Hintergrund ihrer Geburtskarten.',
    },
  ],
}
