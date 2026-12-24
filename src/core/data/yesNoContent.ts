/** Copy for the yes/no tarot page (/de/ja-nein-tarot/ …) in all six languages. */
import type { Language } from '../i18n/types'

export interface YesNoCopy {
  title: string
  description: string
  h1: string
  lead: string
  questionPlaceholder: string
  draw: string
  again: string
  yourCard: string
  howTitle: string
  how: string[]
  tableTitle: string
  tableIntro: string
  reversedTitle: string
  reversedText: string
  goodTitle: string
  good: string[]
  limitsTitle: string
  limitsText: string
  deeperCta: string
  faq: { q: string; a: string }[]
}

export const YES_NO_COPY: Record<Language, YesNoCopy> = {
  de: {
    title: 'Tarot Ja Nein kostenlos: Ja-Nein-Orakel online | 4mytarot',
    description: 'Tarot Ja Nein kostenlos: Frage stellen, eine von 78 Karten ziehen und sofort Ja, Nein oder Vielleicht lesen. Mit Deutung und Liste aller Ja-Nein-Karten.',
    h1: 'Ja-Nein-Tarot: Eine Karte, eine klare Antwort',
    lead: 'Denke an eine Frage, die sich mit Ja oder Nein beantworten lässt, und ziehe eine Karte aus dem vollständigen Deck mit allen 78 Tarotkarten. Du erhältst sofort eine Antwort – Ja, Nein oder Vielleicht – und eine kurze Deutung, die dir hilft, deine Frage aus einem neuen Blickwinkel zu sehen.',
    questionPlaceholder: 'Deine Frage (optional) …',
    draw: 'Karte ziehen',
    again: 'Neue Frage stellen',
    yourCard: 'Deine Karte',
    howTitle: 'So funktioniert das Ja-Nein-Tarot',
    how: [
      'Formuliere deine Frage möglichst konkret und so, dass sie wirklich mit Ja oder Nein beantwortet werden kann – zum Beispiel „Soll ich das Jobangebot annehmen?“ statt „Wie wird mein Berufsleben?“.',
      'Konzentriere dich einen Moment auf die Frage und ziehe dann eine Karte. Jede der 78 Karten hat eine traditionelle Tendenz: Karten mit aufbauender, öffnender Energie (etwa Die Sonne oder das Ass der Kelche) stehen für Ja, Karten mit Blockade oder Verlust (etwa Der Turm oder die Drei der Schwerter) für Nein. Karten, die vom eigenen Handeln oder von Umständen abhängen, ergeben ein Vielleicht.',
      'Warum nur eine Karte? Eine einzelne Karte gibt eine klare Richtung, ohne dass sich mehrere Aussagen gegenseitig widersprechen. Für komplexe Fragen ist eine Legung mit mehreren Karten besser geeignet.',
    ],
    tableTitle: 'Ja-, Nein- und Vielleicht-Karten: alle 78 im Überblick',
    tableIntro: 'Diese Tabelle zeigt die Ja-Nein-Tendenz jeder Tarotkarte in aufrechter Lage. Ein Klick auf eine Karte führt zu ihrer ausführlichen Bedeutung.',
    reversedTitle: 'Umgekehrte Karten bei Ja-Nein-Fragen',
    reversedText: 'Wir ziehen beim Ja-Nein-Tarot nur aufrechte Karten, damit die Antwort eindeutig bleibt. Legst du selbst mit umgekehrten Karten, schwächt eine umgekehrte Lage die Antwort meist ab: Aus einem Ja wird „ja, aber noch nicht“, aus einem Nein „nein, solange sich nichts ändert“.',
    goodTitle: 'Gute Ja-Nein-Fragen',
    good: [
      'Liebe: „Soll ich den ersten Schritt machen?“ – besser als „Liebt er/sie mich?“, denn die Antwort betrifft dein eigenes Handeln.',
      'Beruf: „Ist jetzt ein guter Zeitpunkt, mich zu bewerben?“',
      'Entscheidungen: „Tut mir dieser Umzug gut?“',
      'Vermeide doppelte Fragen („Soll ich A oder B?“) – stelle sie lieber nacheinander.',
    ],
    limitsTitle: 'Grenzen des Ja-Nein-Tarots',
    limitsText: 'Tarot ersetzt keine ärztliche, rechtliche oder finanzielle Beratung und sagt die Zukunft nicht voraus. Nutze die Antwort als Impuls zur Reflexion: Wie fühlst du dich mit dem Ja oder Nein? Oft zeigt genau diese Reaktion, was du dir eigentlich wünschst.',
    deeperCta: 'Für komplexere Fragen: eine Legung mit mehreren Karten starten',
    faq: [
      { q: 'Wie genau ist Ja-Nein-Tarot?', a: 'Ja-Nein-Tarot liefert keine Vorhersage, sondern einen Impuls. Seine Stärke liegt darin, dir eine klare Richtung zu zeigen und deine eigene Reaktion darauf sichtbar zu machen.' },
      { q: 'Wie oft darf ich dieselbe Frage stellen?', a: 'Am besten einmal. Wer dieselbe Frage so lange wiederholt, bis die gewünschte Antwort kommt, erfährt vor allem, was er sich wünscht – das ist auch eine Erkenntnis, aber keine neue Antwort.' },
      { q: 'Welche Karten bedeuten Ja?', a: 'Vor allem Karten mit öffnender Energie: Die Sonne, Der Stern, Die Welt, Das Rad des Schicksals, die Asse sowie viele Kelch- und Münz-Karten.' },
      { q: 'Ist Der Tod ein Nein?', a: 'Bei Ja-Nein-Fragen gilt Der Tod meist als Nein im Sinne von „so nicht weiter“: Etwas muss enden, bevor Neues beginnen kann.' },
      { q: 'Kostet das Ja-Nein-Tarot etwas?', a: 'Nein. Das Ja-Nein-Tarot auf 4mytarot ist kostenlos und ohne Anmeldung nutzbar.' },
    ],
  },
  en: {
    title: 'Free Yes or No Tarot – Draw 1 Card | 4mytarot',
    description: 'Ask your yes/no question and draw one card from all 78. Get an instant answer – yes, no or maybe – with a short reading. Free, no sign-up.',
    h1: 'Yes or No Tarot: One Card, One Clear Answer',
    lead: 'Think of a question that can be answered with yes or no, then draw one card from the full deck of 78 tarot cards. You get an instant answer – yes, no or maybe – and a short reading that helps you look at your question from a new angle.',
    questionPlaceholder: 'Your question (optional) …',
    draw: 'Draw a card',
    again: 'Ask a new question',
    yourCard: 'Your card',
    howTitle: 'How yes or no tarot works',
    how: [
      'Phrase your question as concretely as possible so it can really be answered with yes or no – for example “Should I accept the job offer?” rather than “How will my career go?”',
      'Focus on the question for a moment, then draw a card. Each of the 78 cards has a traditional leaning: cards with open, constructive energy (such as The Sun or the Ace of Cups) mean yes, cards of blockage or loss (such as The Tower or the Three of Swords) mean no, and cards that depend on your own action or on circumstances mean maybe.',
      'Why only one card? A single card gives a clear direction without several statements contradicting each other. For complex questions a spread with several cards works better.',
    ],
    tableTitle: 'Yes, no and maybe cards: all 78 at a glance',
    tableIntro: 'This table shows the yes/no leaning of every tarot card in the upright position. Click a card to read its full meaning.',
    reversedTitle: 'Reversed cards in yes/no questions',
    reversedText: 'Our yes/no tarot draws upright cards only, so the answer stays clear. If you read with reversals yourself, a reversed card usually softens the answer: yes becomes “yes, but not yet”, and no becomes “no, unless something changes”.',
    goodTitle: 'Good yes/no questions',
    good: [
      'Love: “Should I make the first move?” – better than “Does he/she love me?”, because the answer is about your own action.',
      'Career: “Is now a good time to apply?”',
      'Decisions: “Is this move good for me?”',
      'Avoid double questions (“Should I do A or B?”) – ask them one at a time.',
    ],
    limitsTitle: 'The limits of yes/no tarot',
    limitsText: 'Tarot does not replace medical, legal or financial advice and does not predict the future. Use the answer as a prompt for reflection: how do you feel about the yes or no? That reaction often shows what you actually want.',
    deeperCta: 'For complex questions: start a reading with several cards',
    faq: [
      { q: 'How accurate is yes or no tarot?', a: 'Yes/no tarot is not a prediction but a prompt. Its strength is giving you a clear direction and making your own reaction to it visible.' },
      { q: 'How often can I ask the same question?', a: 'Ideally once. Repeating a question until you get the answer you want mostly tells you what you wish for – a useful insight, but not a new answer.' },
      { q: 'Which cards mean yes?', a: 'Mainly cards with open, expansive energy: The Sun, The Star, The World, Wheel of Fortune, the Aces and many Cups and Pentacles cards.' },
      { q: 'Is the Death card a no?', a: 'In yes/no readings Death usually counts as no in the sense of “not like this”: something has to end before something new can begin.' },
      { q: 'Is the yes or no tarot free?', a: 'Yes. The yes or no tarot on 4mytarot is free and needs no sign-up.' },
    ],
  },
  es: {
    title: 'Tarot sí o no gratis – saca 1 carta | 4mytarot', description: 'Haz tu pregunta de sí o no y saca una carta de las 78. Respuesta inmediata (sí, no o quizás) con su interpretación. Gratis y sin registro.', h1: 'Tarot sí o no: una carta, una respuesta clara',
    lead: 'Piensa en una pregunta que se pueda responder con sí o no y saca una carta de la baraja completa de 78 cartas. Recibirás al instante una respuesta (sí, no o quizás) y una breve interpretación.',
    questionPlaceholder: 'Tu pregunta (opcional)…', draw: 'Sacar una carta', again: 'Hacer otra pregunta', yourCard: 'Tu carta',
    howTitle: 'Cómo funciona el tarot sí o no', how: ['Formula tu pregunta de forma concreta para que pueda responderse con sí o no, por ejemplo «¿Debo aceptar la oferta de trabajo?».', 'Cada una de las 78 cartas tiene una tendencia tradicional: las de energía abierta (El Sol, el As de Copas) significan sí; las de bloqueo o pérdida (La Torre, el Tres de Espadas) significan no; las que dependen de tus actos, quizás.'],
    tableTitle: 'Cartas de sí, no y quizás: las 78 de un vistazo', tableIntro: 'La tabla muestra la tendencia de cada carta al derecho. Haz clic en una carta para ver su significado completo.',
    reversedTitle: 'Cartas invertidas en preguntas de sí o no', reversedText: 'Aquí solo sacamos cartas al derecho. Si lees con cartas invertidas, la inversión suele suavizar la respuesta: el sí se convierte en «sí, pero todavía no».',
    goodTitle: 'Buenas preguntas de sí o no', good: ['Amor: «¿Debo dar el primer paso?»', 'Trabajo: «¿Es buen momento para cambiar de trabajo?»', 'Evita preguntas dobles («¿A o B?»); hazlas por separado.'],
    limitsTitle: 'Límites del tarot sí o no', limitsText: 'El tarot no sustituye el asesoramiento médico, legal o financiero ni predice el futuro. Usa la respuesta como impulso para reflexionar.',
    deeperCta: 'Para preguntas complejas: empieza una tirada con varias cartas',
    faq: [{ q: '¿Qué cartas significan sí?', a: 'Sobre todo las de energía abierta: El Sol, La Estrella, El Mundo, la Rueda de la Fortuna, los Ases y muchas cartas de Copas y Oros.' }, { q: '¿Cuántas veces puedo hacer la misma pregunta?', a: 'Lo ideal es una vez. Repetirla hasta obtener la respuesta deseada muestra sobre todo lo que deseas.' }, { q: '¿Es gratis?', a: 'Sí, el tarot sí o no de 4mytarot es gratis y sin registro.' }],
  },
  it: {
    title: 'Tarocchi sì o no gratis – pesca 1 carta | 4mytarot', description: 'Fai la tua domanda sì o no e pesca una carta tra tutte le 78. Risposta immediata – sì, no o forse – con interpretazione. Gratis, senza registrazione.', h1: 'Tarocchi sì o no: una carta, una risposta chiara',
    lead: 'Pensa a una domanda a cui si può rispondere con sì o no e pesca una carta dal mazzo completo di 78 carte. Riceverai subito una risposta – sì, no o forse – e una breve interpretazione.',
    questionPlaceholder: 'La tua domanda (facoltativa) …', draw: 'Pesca una carta', again: 'Fai una nuova domanda', yourCard: 'La tua carta',
    howTitle: 'Come funzionano i tarocchi sì o no', how: ['Formula la domanda in modo concreto, per esempio «Devo accettare l’offerta di lavoro?».', 'Ognuna delle 78 carte ha una tendenza tradizionale: le carte di energia aperta (Il Sole, l’Asso di Coppe) significano sì, quelle di blocco o perdita (La Torre, il Tre di Spade) no, e quelle che dipendono dalle tue azioni forse.'],
    tableTitle: 'Carte del sì, del no e del forse: tutte le 78', tableIntro: 'La tabella mostra la tendenza di ogni carta dritta. Clicca su una carta per il significato completo.',
    reversedTitle: 'Carte rovesciate nelle domande sì o no', reversedText: 'Qui peschiamo solo carte dritte. Se leggi con le rovesciate, la posizione rovesciata di solito attenua la risposta: il sì diventa «sì, ma non ancora».',
    goodTitle: 'Domande sì o no che funzionano', good: ['Amore: «Devo fare il primo passo?»', 'Lavoro: «È il momento giusto per candidarmi?»', 'Evita domande doppie («A o B?»): falle una alla volta.'],
    limitsTitle: 'I limiti dei tarocchi sì o no', limitsText: 'I tarocchi non sostituiscono consulenze mediche, legali o finanziarie e non prevedono il futuro. Usa la risposta come spunto di riflessione.',
    deeperCta: 'Per domande complesse: inizia una lettura con più carte',
    faq: [{ q: 'Quali carte significano sì?', a: 'Soprattutto quelle di energia aperta: Il Sole, La Stella, Il Mondo, la Ruota della Fortuna, gli Assi e molte carte di Coppe e Denari.' }, { q: 'È gratis?', a: 'Sì, i tarocchi sì o no di 4mytarot sono gratuiti e senza registrazione.' }],
  },
  fr: {
    title: 'Tarot oui ou non gratuit – tirer 1 carte | 4mytarot', description: 'Pose ta question oui/non et tire une carte parmi les 78. Réponse immédiate – oui, non ou peut-être – avec interprétation. Gratuit, sans inscription.', h1: 'Tarot oui ou non : une carte, une réponse claire',
    lead: 'Pense à une question à laquelle on peut répondre par oui ou par non, puis tire une carte du jeu complet de 78 cartes. Tu obtiens aussitôt une réponse – oui, non ou peut-être – et une courte interprétation.',
    questionPlaceholder: 'Ta question (facultatif) …', draw: 'Tirer une carte', again: 'Poser une nouvelle question', yourCard: 'Ta carte',
    howTitle: 'Comment fonctionne le tarot oui ou non', how: ['Formule ta question de façon concrète, par exemple « Dois-je accepter cette offre d’emploi ? ».', 'Chacune des 78 cartes a une tendance traditionnelle : les cartes à l’énergie ouverte (Le Soleil, l’As de Coupes) penchent vers le oui, celles de blocage ou de perte (La Tour, le Trois d’Épées) vers le non, et celles qui dépendent de tes actes vers le peut-être.'],
    tableTitle: 'Cartes oui, non et peut-être : les 78 en un coup d’œil', tableIntro: 'Le tableau montre la tendance de chaque carte à l’endroit. Clique sur une carte pour lire sa signification complète.',
    reversedTitle: 'Cartes inversées et questions oui/non', reversedText: 'Ici, nous ne tirons que des cartes à l’endroit. Si tu tires toi-même avec des cartes inversées, l’inversion nuance généralement la réponse : le oui devient « oui, mais pas encore ».',
    goodTitle: 'De bonnes questions oui/non', good: ['Amour : « Dois-je faire le premier pas ? »', 'Travail : « Est-ce le bon moment pour postuler ? »', 'Évite les questions doubles (« A ou B ? ») : pose-les l’une après l’autre.'],
    limitsTitle: 'Les limites du tarot oui ou non', limitsText: 'Le tarot ne remplace pas un conseil médical, juridique ou financier et ne prédit pas l’avenir. Utilise la réponse comme point de départ d’une réflexion.',
    deeperCta: 'Pour une question complexe : commencer un tirage à plusieurs cartes',
    faq: [{ q: 'Quelles cartes signifient oui ?', a: 'Surtout les cartes à l’énergie ouverte : Le Soleil, L’Étoile, Le Monde, La Roue de Fortune, les As et beaucoup de Coupes et de Deniers.' }, { q: 'Est-ce gratuit ?', a: 'Oui, le tarot oui ou non de 4mytarot est gratuit et sans inscription.' }],
  },
  tr: {
    title: 'Evet Hayır Tarot Falı: Ücretsiz 1 Kart Çek | 4mytarot', description: 'Evet/hayır sorunu düşün ve 78 kart arasından bir kart çek: anında evet, hayır ya da belki cevabı ve kısa bir yorum. Ücretsiz, üyelik gerekmez.', h1: 'Evet Hayır Tarot: Tek Kart, Net Cevap',
    lead: 'Evet ya da hayır ile cevaplanabilecek bir soru düşün ve 78 kartlık tam desteden bir kart çek. Anında bir cevap – evet, hayır veya belki – ve kısa bir yorum alırsın.',
    questionPlaceholder: 'Sorun (isteğe bağlı) …', draw: 'Kart çek', again: 'Yeni soru sor', yourCard: 'Kartın',
    howTitle: 'Evet hayır tarot nasıl çalışır', how: ['Sorunu somut biçimde sor, örneğin “Bu iş teklifini kabul etmeli miyim?”.', '78 kartın her birinin geleneksel bir eğilimi vardır: olumlu, açık enerjili kartlar (Güneş, Kupaların Ası) evet, tıkanmayı ya da kaybı anlatan kartlar (Kule, Kılıçların Üçü) hayır, sonucu senin adımlarına bağlı olanlar ise belki der.'],
    tableTitle: 'Evet, hayır ve belki kartları: 78 kartın tamamı', tableIntro: 'Tablo her kartın düz konumdaki eğilimini gösterir. Ayrıntılı anlam için karta tıkla.',
    reversedTitle: 'Evet/hayır sorularında ters kartlar', reversedText: 'Burada yalnızca düz kart çekiyoruz. Ters kartlarla okursan ters konum cevabı genellikle yumuşatır: evet “evet, ama henüz değil” olur.',
    goodTitle: 'İyi evet/hayır soruları', good: ['Aşk: “İlk adımı ben mi atmalıyım?”', 'Kariyer: “Başvurmak için doğru zaman mı?”', 'Çift soru sorma (“A mı B mi?”); ayrı ayrı sor.'],
    limitsTitle: 'Evet hayır tarotunun sınırları', limitsText: 'Tarot tıbbi, hukuki veya finansal danışmanlığın yerini tutmaz ve geleceği öngörmez. Cevabı, üzerine düşünmek için bir başlangıç noktası olarak kullan.',
    deeperCta: 'Karmaşık sorular için: birkaç kartlık bir açılım başlat',
    faq: [{ q: 'Hangi kartlar evet anlamına gelir?', a: 'Özellikle olumlu, açık enerjili kartlar: Güneş, Yıldız, Dünya, Kader Çarkı, Aslar ve pek çok Kupa ve Tılsım kartı.' }, { q: 'Ücretsiz mi?', a: 'Evet, 4mytarot’taki evet hayır tarot ücretsizdir ve kayıt gerektirmez.' }],
  },
}
