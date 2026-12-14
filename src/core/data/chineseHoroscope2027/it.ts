/**
 * Oroscopo cinese 2027 (anno della Capra di Fuoco) in italiano: scritto per il pubblico italiano,
 * non tradotto dal tedesco. Tradizione e riflessione, nessuna previsione.
 */
import type { Chinese2027Texts } from '../chineseHoroscope2027'
import { chineseDateFormatter } from '../chineseNewYear'
import { capitalize, ofSign, signWithArticle } from '../chineseSignGrammar'

export const IT: Chinese2027Texts = {
  year: 2027,
  modified: new Date('2026-12-14T00:00:00Z'),
  hubMeta: {
    title: 'Oroscopo cinese 2027: anno della Capra di Fuoco e 12 segni',
    description:
      "Oroscopo cinese 2027: il 6 febbraio inizia l'anno della Capra di Fuoco. Calcola il tuo animale dall'anno di nascita e scopri il 2027 di ogni segno.",
  },
  hubH1: "Oroscopo cinese 2027: l'anno della Capra di Fuoco",
  hubIntro:
    "Scopri il tuo animale dall'anno di nascita, con la data esatta di ogni Capodanno cinese dal 1930, e leggi che cosa significa l'anno della Capra di Fuoco per ciascuno dei dodici segni.",
  animalH1: (_sign, name) => `${name}: segno cinese e oroscopo cinese 2027`,
  animalMeta: {
    title: (sign, name) => `Oroscopo cinese 2027 ${ofSign('it', sign, name)}: amore, lavoro e anni`,
    description: (sign, name, years) =>
      `${capitalize(signWithArticle('it', sign, name))} nell'oroscopo cinese 2027, anno della Capra di Fuoco: amore, lavoro, tradizione. Anni: ${years}.`,
  },
  bannerTitle: '2027: anno della Capra di Fuoco (dal 6 febbraio)',
  bannerText:
    "L'anno della Capra di Fuoco (Dīng Wèi, 丁未) va dal 6 febbraio 2027 al 25 gennaio 2028. Lo precede l'anno del Cavallo di Fuoco, che resta in corso fino al 5 febbraio 2027.",
  newYearTitle: 'Capodanno cinese 2027: data, ora e animale',
  newYear: [
    "Nel 2027 il Capodanno cinese cade sabato 6 febbraio 2027. La data si sposta ogni anno perché la festa coincide con una luna nuova, di regola la seconda dopo il solstizio d'inverno, calcolata sull'ora di Pechino. Quel giorno si chiude l'anno del Cavallo di Fuoco e comincia quello della Capra di Fuoco, in cinese Dīng Wèi (丁未): Dīng, il tronco celeste, corrisponde al fuoco yin; Wèi, il ramo terrestre, è la Capra. È il 44° anno del ciclo di sessanta. La precedente Capra di Fuoco si era aperta il 9 febbraio 1967, la prossima arriva nel 2087; l'anno attuale termina il 25 gennaio 2028.",
    "La data è la stessa in tutto il mondo, perché il Capodanno si stabilisce sull'ora di Pechino. La luna nuova che apre l'anno cade alle 23:56 di Pechino, cioè alle 16:56 in Italia, a Roma come a Milano, e alla stessa ora in Canton Ticino. La sera prima, venerdì 5 febbraio, le famiglie cinesi si riuniscono per la cena della vigilia, il momento più sentito delle feste. I festeggiamenti durano due settimane e si chiudono con la Festa delle Lanterne, il 20 febbraio 2027, quindicesimo giorno del primo mese. Nelle città italiane con grandi comunità cinesi, come Milano, Roma o Prato, sfilate e danze del drago si organizzano spesso nel fine settimana più vicino.",
    "Nella tradizione la Capra è un animale mite, paziente e con un forte senso del bello. Il fuoco yin di Dīng viene paragonato alla fiamma di una candela: illumina e scalda senza divampare. Per questo l'anno della Capra di Fuoco si legge come un tempo adatto alla cura, alla creatività e ai legami più che alle conquiste rapide. Dopo la corsa del Cavallo, molti lo vivono come un rallentamento che dà alle cose il tempo di prendere forma.",
    "Non tutti i sistemi cambiano animale nello stesso giorno. Nei Quattro Pilastri (BaZi) l'anno nuovo comincia con Lìchūn, l'inizio della primavera, che nel 2027 cade il 4 febbraio. Gli animali di questa pagina seguono invece il calendario lunare, cioè il Capodanno. Per questo chi è nato a gennaio o nei primi giorni di febbraio appartiene spesso all'animale dell'anno precedente: nella tabella qui sotto trovi, anno per anno, il primo e l'ultimo giorno.",
  ],
  tableTitle: 'Che segno cinese sono? Animali per anno di nascita, 1930–2031',
  tableIntro:
    "L'anno cinese non comincia il 1° gennaio, ma con il Capodanno, che cade tra il 21 gennaio e il 20 febbraio. Chi è nato nelle prime settimane dell'anno può quindi appartenere ancora all'animale precedente. Un esempio: nel 1990 il Capodanno cadde il 27 gennaio, perciò chi è nato il 20 gennaio 1990 è ancora un Serpente di Terra (riga del 1989). Nella tabella trovi per ogni anno l'animale, l'elemento e il primo e l'ultimo giorno.",
  calculatorNote:
    "Compleanno a gennaio o all'inizio di febbraio? Controlla nella tabella degli anni se la tua data cade già nel nuovo anno cinese.",
  newYearFacts: [
    { label: 'Data', value: 'sabato 6 febbraio 2027' },
    { label: 'Animale', value: 'Capra (yin)' },
    { label: 'Elemento', value: 'Fuoco (tronco celeste Dīng)' },
    { label: 'Durata', value: 'dal 6 febbraio 2027 al 25 gennaio 2028' },
    { label: 'Luna nuova', value: '16:56 ora italiana (23:56 a Pechino)' },
    { label: 'Festa delle Lanterne', value: '20 febbraio 2027' },
  ],
  relationsTitle: 'I dodici animali e la Capra di Fuoco: armonie e attriti',
  animalTitle: (sign, name) => `${capitalize(signWithArticle('it', sign, name))} nel 2027, anno della Capra di Fuoco`,
  formatDate: chineseDateFormatter('it-IT'),
  anchors: { year: (y) => `anno-${y}`, animal: 'oroscopo-2027', newYear: 'capodanno-cinese-2027', table: 'anni' },
  labels: {
    newYearOn: 'Capodanno cinese',
    tableLink: 'Vai alla tabella degli anni',
    yearHeader: 'Anno',
    animalHeader: 'Animale',
    elementHeader: 'Elemento',
    startHeader: 'Primo giorno',
    endHeader: 'Ultimo giorno',
    goatYears: 'Anni della Capra',
    love: 'Amore',
    career: 'Lavoro e carriera',
    family: 'Famiglia e amici',
    wellbeing: 'Benessere',
    tradition: 'Tradizione e segni fortunati',
    mantra: 'Mantra',
    question: 'Una domanda per te',
    hubLink: 'Capodanno cinese 2027 e tutti gli anni dal 1930',
  },
  animals: {
    rat: {
      relation: "Danno (Liù Hài) · l'Acqua incontra il Fuoco",
      intro:
        "Per il Topo il 2027 si apre con una relazione che la tradizione cinese chiama «danno» (Liù Hài, 子未害). I rami del Topo e della Capra non si combattono: si intralciano, come due ballerini che non trovano lo stesso tempo. Per questo si dice che quest'anno il tuo segno «danneggia Tài Suì», la divinità che presiede l'anno. Poi c'è l'elemento: la tua Acqua incontra il fuoco yin di Dīng. Acqua e fuoco si tengono a bada, ma si consumano anche a vicenda. È un anno che ti invita a notare dove metti intelligenza ed energia senza che nessuno se ne accorga, a volte nemmeno tu.",
      love:
        "In amore la tua prontezza è un dono, ma la Capra apprezza un altro passo. Quando qualcosa si incrina, cerchi subito la frase giusta o la soluzione pratica; quest'anno può servire di più fermarti e chiedere all'altro che cosa ha sentito. I malintesi tipici del danno nascono da dettagli lasciati cadere: un messaggio rimasto senza risposta, una piccola promessa dimenticata. Se vivi una relazione, prova a dare un nome a queste pieghe prima che diventino distanza. Se sei single, chiediti se studi le persone più di quanto ti lasci conoscere.",
      career:
        "Sul lavoro fiuti le occasioni prima degli altri, e questo resta un tuo talento. L'anno Dīng Wèi, secondo la lettura tradizionale, premia però la collaborazione, la creatività condivisa e la pazienza più del colpo veloce. Può essere il momento di curare la tua rete di contatti per il piacere dello scambio, non solo per ciò che può offrirti. Nei progetti di gruppo lascia che le idee altrui crescano accanto alle tue. Un riconoscimento costruito piano, con persone che si fidano di te, dura più di un successo ottenuto in solitaria.",
      family:
        "In famiglia e tra gli amici sei spesso chi organizza, ricorda le date e trova un rimedio a tutto. Nel 2027 puoi allentare un po' questo ruolo. Nella sapienza popolare la relazione di danno si mostra soprattutto tra persone vicine: una parola che arriva diversa da come era pensata. Prima di trarre conclusioni in silenzio, domanda con semplicità che cosa intendeva l'altro. Una cena in cui nessuno deve pianificare nulla chiarisce a volte più di un lungo confronto.",
      wellbeing:
        "Un'immagine per il tuo benessere: l'acqua lasciata troppo a lungo sul fuoco si riduce. Accorgiti delle sere in cui la mente continua a fare calcoli a giornata finita. Piccoli rituali per staccare possono riportarti a te: una passeggiata lungo il fiume, un quaderno dove posare i pensieri in sospeso, un'ora fissa senza schermi.",
      tradition:
        "Dato il danno con la Capra, molte persone del tuo segno seguono l'usanza di «rendere omaggio a Tài Suì»: una visita al tempio nelle prime settimane dell'anno, oppure un piccolo oggetto rosso o un amuleto da tenere con sé. È un gesto di rispetto, non una protezione. In sintonia con l'anno la tradizione indica il Coniglio, il Maiale e il Cavallo. Nell'astrologia cinese i tuoi numeri fortunati sono tradizionalmente il 2 e il 3, mentre i colori che ti accompagnano sono il blu, l'oro e il verde.",
      mantra: '«Posso ascoltare senza perdere la mia voce.»',
      question: 'In quale angolo della tua vita qualcuno non aspetta una soluzione, ma solo la tua presenza?',
    },
    ox: {
      relation: 'Scontro (Chōng) e punizione (Xíng) · segno opposto',
      intro:
        "Il Bue e la Capra si guardano dai due lati opposti del cerchio zodiacale. La tradizione chiama questa posizione «scontro» (Chōng, 丑未冲) e dice che nel 2027 il tuo segno «si scontra con Tài Suì», la divinità che governa l'anno. Inoltre Bue, Capra e Cane compongono il gruppo della punizione (丑未戌), che i testi classici chiamano «punizione del potere», quella di chi si appoggia troppo sulla propria forza. Sembra un quadro pesante, ma un opposto è prima di tutto uno specchio. I due segni sono entrambi di Terra, e il fuoco dell'anno nutre la terra: l'attrito può diventare calore.",
      love:
        "Il Bue dimostra amore con i fatti: aggiusta, sostiene, c'è. La Capra porta nell'anno il bisogno di sentirlo anche dire. Se la persona che ami ti sembra più sensibile o volubile del solito, non trattare il suo umore come un guasto da riparare: a volte basta lasciarlo esistere, restando accanto. Una frase affettuosa detta senza motivo, per chi parla poco come te, può valere più di un intero sabato passato a sistemare la casa. Da single, nota se scarti in partenza chi ragiona in modo diverso dal tuo.",
      career:
        "Nel lavoro la tua forza è la tenuta sulla lunga distanza. Se nel corso dell'anno cambiano procedure, ruoli o priorità, o se un progetto chiede all'improvviso una svolta creativa, la tua pazienza viene messa alla prova. Lo scontro con la Capra ricorda che solidità e flessibilità possono convivere. Prova a distinguere tra le regole che proteggono la qualità e le abitudini che difendi solo perché sono tue. Le decisioni importanti non vanno forzate: bastano buone ragioni, spiegate con calma a chi lavora con te.",
      family:
        "In casa sei spesso il punto fermo. L'anno del tuo segno opposto può smuovere vecchi ruoli: forse qualcuno ti chiede più leggerezza, forse sei tu a desiderare più sostegno. Il triangolo della punizione con Capra e Cane invita a guardare i doveri tra parenti: quali compiti porti per abitudine e quali per convinzione? Le amicizie con chi vive in modo molto diverso da te possono arricchirti proprio perché spostano il tuo punto di vista.",
      wellbeing:
        "La terra che riceve molto fuoco si scalda, ma rischia anche di seccarsi. Concediti momenti in cui non devi reggere nulla sulle spalle: ore all'aperto, musica, qualcosa da costruire con le mani senza scadenze. Per te stare bene può voler dire posare il carico prima che qualcuno te lo chieda.",
      tradition:
        "Per il Bue il 2027 è uno degli anni in cui la tradizione consiglia di rendere omaggio a Tài Suì, visti lo scontro e la punizione con la Capra. C'è chi visita un tempio all'inizio dell'anno e chi porta con sé un oggetto rosso o un amuleto: usanze di rispetto, non scudi magici. Tra i segni vicini all'anno si citano il Coniglio, il Maiale e il Cavallo. Quanto ai segni fortunati, l'astrologia cinese assegna al Bue i numeri 1 e 4 e i colori bianco, giallo e verde.",
      mantra: '«Ciò che mi sta di fronte mi mostra chi sono.»',
      question: "Quale regola fissa delle tue giornate potrebbe concedersi un'eccezione nell'anno della Capra?",
    },
    tiger: {
      relation: 'Nessun legame tra i rami · il Legno alimenta il Fuoco',
      intro:
        "Tra la Tigre e la Capra la dottrina dei rami terrestri non prevede né armonia né scontro. Quest'anno parlano soprattutto gli elementi. La tua Tigre è di Legno, e il legno alimenta il fuoco: nel 2027 diventi così una specie di combustibile per l'anno. Il tuo coraggio, le tue idee e la tua voglia di fare possono scaldare chi ti sta intorno. È un'immagine generosa, con un rovescio evidente: chi arde per tutti prima o poi si consuma. L'anno ti invita a scegliere con cura dove mettere la tua fiamma e per chi.",
      love:
        "In amore vai dritto al punto, con passione e senza giri di parole. La Capra porta nell'anno una nota più morbida e giocosa che può smussare la tua irruenza. Potresti scoprire che la tenerezza non è il contrario della forza, ma una delle sue forme. Se hai una relazione, guarda chi sta sostenendo chi in questo periodo: se dai quasi sempre tu, puoi imparare anche a ricevere. Se conosci qualcuno di nuovo, non serve decidere tutto nel primo mese. La Capra ama gli avvicinamenti lenti, che lasciano spazio alla curiosità.",
      career:
        "Sul lavoro l'anno può offrirti palcoscenici da cui trascinare gli altri: una squadra da guidare, un progetto da lanciare, un'iniziativa che senza di te resterebbe ferma. Fai in modo che il tuo impegno sia visibile e che ti torni indietro in forma di riconoscimento. L'entusiasmo non sostituisce accordi chiari su ruoli e tempi. Chiediti anche quale parte del tuo slancio nasce dalla passione e quale dal timore di fermarti: la differenza, a fine giornata, si sente.",
      family:
        "Le amicizie, per una Tigre, sono spesso avventure: viaggi, piani improvvisati, nottate lunghe. Nel 2027 possono acquistare valore forme di vicinanza più silenziose, come una telefonata senza motivo o una visita quando qualcuno attraversa un periodo difficile. In famiglia la tua franchezza rinfresca l'aria, ma a volte ferisce senza che tu lo noti. Domandare come sono arrivate le tue parole cambia molto: chi ti vuole bene vede in te, oltre alla forza, anche l'attenzione.",
      wellbeing:
        "Le pause, per la Tigre, sono spesso una piccola sfida. In un anno di fuoco può aiutarti programmare il riposo come una vera impresa: orari in cui non sei raggiungibile, un movimento che diverte invece di inseguire record, serate in cui non devi motivare nessuno.",
      tradition:
        "La Tigre non rientra tra i segni chiamati a rendere omaggio a Tài Suì nel 2027, e la tradizione non le chiede gesti particolari. Puoi guardare con simpatia agli alleati dell'anno: Coniglio e Maiale, compagni della Capra nel triangolo del Legno, e il Cavallo, suo amico segreto, che è anche un alleato classico della Tigre. I tuoi numeri fortunati, secondo l'astrologia cinese, sono l'1, il 3 e il 4; i colori tradizionali sono il blu, il grigio e l'arancione.",
      mantra: '«Scelgo io per che cosa ardere.»',
      question: 'A chi o a che cosa stai dando energia senza che nulla torni verso di te?',
    },
    rabbit: {
      relation: 'Triangolo di armonia (Sān Hé) con Capra e Maiale',
      intro:
        "Nel 2027 il Coniglio si trova in compagnia amica. Con la Capra e il Maiale compone il Sān Hé (亥卯未), la triade armonica del Legno, e ne occupa il cuore. Nell'anno della Capra ti muovi quindi in un ambiente che conosci: gentilezza, gusto per il bello e rispetto per gli altri sono anche valori tuoi. Allo stesso tempo il tuo Legno alimenta il fuoco yin di Dīng. Questo può voler dire che proprio le tue doti più delicate vengono richieste: mediare, dare forma alle cose, creare luoghi in cui gli altri si sentono a proprio agio.",
      love:
        "Per la tradizione l'anno della Capra è un tempo benevolo per il tuo segno in amore. Più che una promessa, è una spinta a dire con chiarezza ciò che desideri. Il Coniglio tende a evitare i conflitti, e a volte nel silenzio resta nascosto proprio quello che conta per te. Il 2027 può essere l'anno in cui armonia non significa tacere, ma essere sinceri con calore. Se sei single, gli incontri possono nascere dove c'è bellezza: un corso di ceramica, un laboratorio, un orto condiviso, la cucina di un amico.",
      career:
        "Nel lavoro l'atmosfera dell'anno sostiene i ruoli creativi, di consulenza e di relazione: un clima favorevole, non una certezza. Se da tempo coltivi un'idea legata al design, alle parole o alle persone, vale la pena prenderla sul serio e darle una prima forma concreta. Il punto delicato è un altro: sai riconoscere il tuo valore? Molti Conigli difendono i colleghi meglio di quanto difendano se stessi. Quest'anno puoi esercitarti a chiedere spazio e visibilità per il tuo contributo, con la stessa gentilezza che usi per gli altri.",
      family:
        "Tra gli amici sei spesso la voce che ricuce, quella che riporta tutti allo stesso tavolo. Nel 2027 questo ruolo può essere bello e insieme faticoso. Il triangolo con Capra e Maiale si può leggere anche come immagine delle tue relazioni: ti fanno bene le persone che sentono le cose come te. Potrebbe essere l'anno giusto per ritrovare vecchie amicizie o riprendere un rito di famiglia, come il pranzo della domenica o una gita che si faceva da bambini.",
      wellbeing:
        "Siccome il legno nutre il fuoco, anche un anno armonioso può stancarti se ti occupi del clima ovunque tu vada. I rifugi, per te, non sono un lusso: una stanza tranquilla, qualche pianta, una mattina senza appuntamenti. E se qualcosa ti disturba, puoi dirlo anche in un anno di armonia.",
      tradition:
        "Il Coniglio non deve rendere omaggio a Tài Suì nel 2027: con la Capra condivide il Sān Hé. Fra i compagni tradizionali dell'anno ci sono il Maiale, terzo vertice del triangolo, e il Cavallo, amico segreto della Capra. Molte famiglie appendono comunque decorazioni rosse a Capodanno, per il gusto della festa più che per altro. Nella tradizione cinese il tuo segno ha come numeri fortunati il 3, il 4 e il 6, e come colori il rosso, il rosa, il viola e il blu.",
      mantra: "«L'armonia comincia dalla mia voce.»",
      question: 'Quale desiderio hai taciuto di recente pur di non incrinare la pace?',
    },
    dragon: {
      relation: 'Nessun legame tra i rami · il Fuoco nutre la Terra',
      intro:
        "Tra Drago e Capra la dottrina classica dei rami non conosce un legame fisso: né armonia né scontro. Le liste popolari di compatibilità li descrivono spesso come una coppia poco affine, ma per l'anno conta di più l'elemento. Il tuo Drago è di Terra, e il fuoco nutre la terra. Il 2027 può quindi darti calore e sostegno, però in modo sommesso, lontano dalla tua inclinazione per le grandi entrate in scena. Forse la lezione è proprio questa: una forza non ha bisogno di mostrarsi per agire.",
      love:
        "Il Drago ama in grande, con slancio e convinzione. La Capra guarda invece ai dettagli: il caffè portato a letto, il messaggio a metà giornata, l'anniversario ricordato senza promemoria. Nel 2027 la tua relazione può guadagnare molto se traduci la tua attenzione in piccoli gesti concreti. Se a volte senti che chi ami non ti capisce, chiediti se la tua forza possa anche intimidire. Da single, lasciati sorprendere da chi non colpisce al primo sguardo, ma rimane.",
      career:
        "Nel lavoro ambizione e carisma ti portano lontano. Un anno della Capra, però, vive di cooperazione più che di imprese solitarie. Può voler dire condividere responsabilità, lasciar crescere le idee di qualcun altro, fare da guida a chi muove i primi passi. Il rapporto tra fuoco e terra suggerisce uno sguardo sobrio: che cosa stai costruendo che abbia ancora senso fra cinque anni? Le scorciatoie scintillanti meritano, quest'anno, una seconda verifica prima del sì.",
      family:
        "In famiglia e tra gli amici sei spesso il centro attorno a cui gira tutto. La Capra sposta lo sguardo su chi sta ai margini: il fratello silenzioso, l'amica che si fa sentire di rado, il collega che non contraddice mai. Dare spazio a queste persone può rendere la tua cerchia più profonda, non solo più ampia. E nel 2027 è lecita anche un'altra domanda: chi sostiene te, quando ti capita di essere fragile?",
      wellbeing:
        "Il Drago tende a caricarsi di troppe cose, semplicemente perché ne è capace. Stare bene, quest'anno, può significare regolare il ritmo sulla vita quotidiana e non viceversa. Una domenica pensata con cura, un hobby senza pubblico, un sonno senza sveglia: per te sono piccole ribellioni.",
      tradition:
        "Il Drago non figura tra i segni che nel 2027 rendono omaggio a Tài Suì: nessun rito speciale, solo il clima generale dell'anno. Se ami i simboli, la tradizione indica come compagni dell'anno il Coniglio e il Maiale, legati alla Capra nel triangolo del Legno, e il Serpente, tuo vicino nel cerchio e parte del gruppo del Fuoco. Per l'astrologia cinese i numeri che portano fortuna al Drago sono l'1, il 6 e il 7, e i suoi colori l'oro, l'argento e il grigio.",
      mantra: '«La mia forza può parlare sottovoce.»',
      question: "Quando hai fatto per l'ultima volta qualcosa di bello senza che nessuno dovesse vederlo?",
    },
    snake: {
      relation: "Gruppo del Fuoco d'estate (Serpente, Cavallo, Capra)",
      intro:
        "Nel calendario tradizionale cinese Serpente, Cavallo e Capra appartengono alla stessa stagione, l'estate, e alla stessa direzione, il Sud. Insieme formano la combinazione direzionale del Fuoco (巳午未): non un legame di coppia come l'armonia o lo scontro, ma un raggruppamento stagionale. Il tuo segno ha già il Fuoco come elemento fisso, e nel 2027 il fuoco compare anche nel tronco celeste Dīng. È molto calore tutto insieme. L'anno può sembrarti familiare, quasi una partita in casa; proprio per questo conviene osservare quando l'intensità rischia di trasformarsi in surriscaldamento.",
      love:
        "Il tuo fascino è discreto ma potente. Nell'anno della Capra di Fuoco le emozioni possono affiorare più in fretta del solito, e per te non è sempre comodo. Il Serpente osserva a lungo prima di aprirsi; il 2027 ti propone di concedere fiducia oltre che verificarla. Gelosia e chiusura segnalano spesso un bisogno rimasto senza parole. In una relazione stabile, un progetto comune che metta al centro la bellezza, come arredare una stanza, preparare un viaggio o curare un balcone fiorito, può creare una vicinanza nuova.",
      career:
        "Nel lavoro la tua forza sta nella strategia e nella profondità. Quando intorno a te cresce l'entusiasmo, spesso sei proprio tu a chiedere se il piano regge davvero. Nel 2027 questo ruolo è prezioso, a patto che non diventi scetticismo di principio. Un buon equilibrio può essere questo: lasciare che gli altri sognino, poi aiutarli a dare una struttura al sogno. Prima di dire sì a un incarico che ti accende, concediti qualche giorno di attesa, un tempo che si addice alla tua natura riflessiva.",
      family:
        "Hai poche amicizie, ma profonde. Nell'anno del gruppo estivo del Fuoco la tradizione considera particolarmente vicine a te le persone del Cavallo e della Capra. Prendilo come uno spunto, non come una regola: guarda chi ti fa ridere e ti porta fuori dal tuo guscio. Il 2027 può essere un buon anno per condividere in famiglia qualcosa che hai custodito a lungo, oppure per lasciar andare un vecchio risentimento.",
      wellbeing:
        "Dove c'è tanto fuoco serve un po' di fresco: acqua, ombra, silenzio. Come immagine per quest'anno può voler dire cercare contrappesi tranquilli, per esempio nuotare, camminare la sera o chiacchierare senza uno scopo. Non devi tenere accesa ogni brace. Ritirarti non è un passo indietro: è il tuo modo di raccogliere forza.",
      tradition:
        "Il Serpente non è chiamato a rendere omaggio a Tài Suì nel 2027. Con il Cavallo e la Capra condivide anzi il gruppo del Fuoco, e la tradizione lo conta tra i compagni dell'anno, accanto al Coniglio e al Maiale. Se ti piace il rosso del Capodanno, è un colore che ti appartiene due volte: compare anche fra i tuoi. I numeri fortunati del Serpente sono tradizionalmente il 2, l'8 e il 9, i colori il nero, il rosso e il giallo.",
      mantra: '«Accolgo il calore senza bruciarmi.»',
      question: 'Quale fuoco della tua vita può ardere più piano nel 2027, per lasciare spazio a un altro?',
    },
    horse: {
      relation: "Sei armonie (Liù Hé) · l'amico segreto della Capra",
      intro:
        "Nella tradizione cinese Cavallo e Capra formano una delle sei armonie (Liù Hé, 午未合), il legame più stretto che possa unire due animali. Il 2026 è stato il tuo anno, quello del Cavallo di Fuoco, e il 6 febbraio 2027 passi il testimone proprio alla tua compagna di zodiaco. Dopo dodici mesi sotto i riflettori, l'anno della Capra può somigliare a un lungo respiro: meno galoppo e più passo. La fiamma che ti accompagna resta accesa, ma si fa più raccolta, come una lanterna dopo un falò.",
      love:
        "In amore l'intesa tra Cavallo e Capra è considerata tra le più felici. Prendila come un invito, non come una promessa. Il Cavallo ha bisogno di libertà, la Capra rappresenta il nido; il 2027 può mostrarti che le due cose non si escludono. Forse una casa, un'abitudine condivisa o una parola data acquistano più peso di prima. Se sei single, fai caso agli incontri che nascono con naturalezza e senza fretta. Non ogni fuoco deve divampare per scaldare.",
      career:
        "Sul lavoro quest'anno può aiutarti a riconoscere gli alleati, le persone con cui collaborare viene facile. È un buon momento per dare una forma stabile a ciò che hai avviato nell'anno del Cavallo: quello che è nato nel 2026 può mettere radici adesso. Dopo un periodo così movimentato conviene anche un bilancio onesto: dove la velocità ti ha aiutato, e dove ti ha fatto perdere qualcosa? Un ritmo più calmo non è immobilità, è manutenzione.",
      family:
        "Nel 2026 forse hai ricevuto, o chiesto, molta attenzione da familiari e amici. Nell'anno della Capra lo sguardo può girarsi: chi ti ha accompagnato durante il tuo anno, e a chi vuoi restituire qualcosa? Un grazie detto bene, una gita insieme o semplicemente del tempo possono pesare molto. Il Cavallo riparte in fretta; vale la pena riprendere i contatti rimasti indietro nel trambusto. Abitudini comuni, come una cena fissa ogni settimana, danno alle amicizie un punto d'appoggio.",
      wellbeing:
        "Dopo il proprio anno, che la credenza popolare descrive spesso come agitato, il riposo può avere la precedenza. L'amore della Capra per la bellezza e le comodità si sposa con cene lunghe, camminate senza meta, tempo con gli animali o con la musica. Un luogo nella natura in cui tornare con regolarità può diventare la tua àncora.",
      tradition:
        "Il Cavallo non deve rendere omaggio a Tài Suì nel 2027. Dopo il tuo Běnmìngnián arriva l'anno del tuo amico segreto, e la tradizione ti conta tra i suoi alleati più stretti, insieme a Coniglio, Maiale e Serpente. Se nel 2026 qualcuno ti aveva regalato un oggetto rosso, puoi custodirlo come ricordo del tuo anno. Nell'astrologia cinese al Cavallo spettano tradizionalmente i numeri 2, 3 e 7 e i colori giallo e verde.",
      mantra: '«Posso arrivare senza smettere di muovermi.»',
      question: 'Che cosa del tuo anno del Cavallo vuoi coltivare nel 2027, invece di correre subito verso la prossima meta?',
    },
    goat: {
      relation: 'Il tuo anno (Běnmìngnián) · incontro con Tài Suì',
      intro:
        "Il 2027 è il tuo anno: in cinese il Běnmìngnián (本命年), l'anno del proprio animale. Contrariamente a quanto si potrebbe pensare, la tradizione non lo considera un anno fortunato, ma un anno in cui si «incontra Tài Suì» (值太岁), la divinità che presiede l'anno. Va letto come un periodo di attenzione: ciò che di solito resta sullo sfondo passa in primo piano. Chi è nato nel 1967 vive inoltre il ritorno della Capra di Fuoco dopo esattamente sessant'anni, un ciclo completo che in Cina si festeggia con affetto. Il fuoco dell'anno, intanto, nutre la tua Terra.",
      love:
        "In amore il tuo anno può portare lo sguardo verso l'interno. La Capra è premurosa e coglie al volo gli umori degli altri; il 2027 ti chiede di ascoltare i tuoi con la stessa delicatezza. Che cosa ti serve per sentirti al sicuro, e lo dici davvero? In coppia, una conversazione sincera sulle aspettative può togliere pressione a entrambi. Se sei single, prenditi il tuo tempo: quest'anno somiglia più a uno specchio che a una vetrina, e va bene così.",
      career:
        "Nel lavoro possono emergere temi presenti da tempo: compiti che non ti rappresentano, un carico troppo pesante, il desiderio di un'attività più creativa. Invece di cambiare tutto insieme, può aiutarti scegliere un solo ambito su cui concentrarti. Il fuoco dell'anno alimenta la tua Terra e può darti il coraggio di proporre idee tue, magari a voce alta in una riunione in cui di solito ascolti. La generosità è uno dei tuoi tratti più belli; nel tuo anno chiediti se include anche te, il tuo tempo e i tuoi progetti.",
      family:
        "Nel tuo anno la famiglia può diventare particolarmente importante, come sostegno o come specchio di vecchie abitudini. Forse tornano in mente gli anni della Capra passati: il 2015, il 2003, il 1991 o il 1979. Che cosa è cambiato da allora? Meritano attenzione le amicizie in cui non sei sempre tu a dare. Secondo l'usanza, nel Běnmìngnián i parenti regalano volentieri qualcosa di rosso; anche senza riti, lasciarti fare un dono da chi ti vuole bene è un piccolo esercizio di fiducia.",
      wellbeing:
        "Nel Běnmìngnián la tradizione suggerisce di trattarsi con delicatezza. In pratica può significare meno impegni, più quiete, luoghi in cui stai bene e ti senti al riparo. La tua sensibilità è un dono; ha bisogno, però, anche di un posto in cui riposare.",
      tradition:
        "Nel tuo anno l'usanza più nota è indossare qualcosa di rosso, spesso un braccialetto, una sciarpa o un capo regalato dalla famiglia, e c'è chi visita un tempio per rendere omaggio a Tài Suì. Sono gesti di cura e di rispetto, non protezioni. Gli alleati tradizionali della Capra sono il Coniglio e il Maiale, il Cavallo e, nel gruppo del Fuoco, il Serpente. L'astrologia cinese ti attribuisce come numeri fortunati il 2 e il 7, e come colori il marrone, il rosso e il viola.",
      mantra: '«Torno a me e ricomincio.»',
      question: 'Che cosa vuoi portare con te nel prossimo giro di dodici anni, e che cosa puoi lasciare in questo?',
    },
    monkey: {
      relation: 'Vicina nel cerchio · il Fuoco forgia il Metallo',
      intro:
        "Nel cerchio dei dodici animali la Scimmia viene subito dopo la Capra, ma tra le due non esiste un legame classico, né armonia né scontro. La tensione sta negli elementi: la tua Scimmia appartiene al Metallo, e il fuoco fonde e plasma il metallo. Nell'anno Dīng Wèi puoi quindi sentire più pressione del solito. Eppure è proprio il fuoco della forgia a trasformare il metallo grezzo in uno strumento utile. Il 2027 può essere l'anno in cui i tuoi talenti, così numerosi, prendono una forma più netta e riconoscibile.",
      love:
        "In amore porti ironia, curiosità e varietà. La Capra desidera invece costanza e profondità emotiva. Nel 2027 potresti notare più chiaramente quando l'umorismo ti aiuta a schivare la vicinanza. Una conversazione in cui non devi essere brillante può cambiare un rapporto più di qualsiasi sorpresa. Da single può essere interessante incontrare persone che ti apprezzano non per quanto sai intrattenere, ma per quello che mostri quando abbassi la guardia.",
      career:
        "Sul lavoro hai riflessi rapidi, inventiva e mille risorse. Le pressioni esterne, come nuove richieste, strutture più rigide o critiche, nell'anno del Fuoco possono farsi sentire come calore sulla pelle. Invece di combatterle, puoi chiederti quale capacità stanno affinando. La Capra ricorda che l'affidabilità porta spesso più lontano dell'astuzia: consegnare ciò che hai promesso, nei tempi detti, vale più di una trovata geniale arrivata tardi. Scegli uno o due progetti in cui andare davvero a fondo.",
      family:
        "Con gli amici ami muoverti, e la tua cerchia è spesso ampia e variopinta. Nell'anno della Capra può valere la pena approfondire alcuni legami invece di collezionarne di nuovi. In famiglia forse sei tu a sciogliere le tensioni con una battuta. Osserva se ogni tanto lo scherzo prende il posto di un discorso serio che andrebbe fatto. Una parola sincera al momento giusto crea, quest'anno, più vicinanza di una risata ben riuscita.",
      wellbeing:
        "Il metallo lasciato troppo a lungo nel fuoco perde elasticità. Concediti fasi in cui non devi reagire: ore senza telefono, giochi senza vincitori, movimento all'aria aperta. La mente si riposa quando non deve essere la più sveglia della stanza. Anche la noia ha diritto di esistere: spesso le idee migliori arrivano proprio nelle ore vuote.",
      tradition:
        "La Scimmia non è tra i segni che la tradizione invita a rendere omaggio a Tài Suì nel 2027, per cui non sono previsti riti particolari. Gli animali considerati in sintonia con l'anno sono il Coniglio, il Maiale, il Cavallo e il Serpente. Secondo l'astrologia cinese i numeri fortunati della Scimmia sono il 4 e il 9, e i suoi colori il bianco, il blu e l'oro: un piccolo oggetto dorato sulla scrivania basta a ricordarli.",
      mantra: '«Ciò che mi mette alla prova mi dà forma.»',
      question: 'Quale tra le tue tante capacità merita di essere davvero approfondita nel 2027?',
    },
    rooster: {
      relation: 'Nessun legame tra i rami · fuoco yin su metallo yin',
      intro:
        "Tra il Gallo e la Capra la dottrina dei rami terrestri non prevede un legame diretto. Sul piano degli elementi, però, nel 2027 il fuoco yin incontra il tuo metallo yin: un calore fine e costante, che non esplode e non si spegne. Puoi immaginarlo come una candela che scalda piano un pezzo d'argento. Per chi ama avere tutto sotto controllo, l'anno può diventare un esercizio di calma. Non ogni piccola imperfezione va lucidata perché qualcosa brilli; a volte la patina racconta più di una superficie perfetta.",
      love:
        "Il Gallo mostra affetto migliorando le cose: consigli, organizzazione, uno sguardo critico che vuole aiutare. Nell'anno della Capra può valere la pena intendere l'amore soprattutto come accoglienza. Che cosa ami della persona accanto a te proprio per le sue imperfezioni? Un complimento senza «però» può muovere molto. Se sei single, prova a rileggere la lista interiore delle qualità che pretendi: forse la persona giusta non ci compare nemmeno.",
      career:
        "Sul lavoro la tua precisione, il tuo rigore e la tua affidabilità sono noti a tutti. Se nel 2027 ti viene chiesta più flessibilità, più improvvisazione o più attenzione agli umori del gruppo, la cosa può irritarti. Eppure, in un anno morbido, l'esattezza diventa ancora più preziosa se la porti con garbo. Una revisione fatta con un sorriso viene accolta; la stessa revisione fatta con un sospiro viene subita. Lascia spazio, nella tua agenda, a un progetto che ti incuriosisce senza un obiettivo preciso.",
      family:
        "In famiglia ti occupi spesso di orari, scadenze e ordine. È un servizio prezioso, ma può far sentire gli altri controllati. La Capra invita a lasciare ogni tanto le redini e osservare che cosa succede quando qualcosa viene fatto in modo diverso da come l'avevi previsto. Le amicizie con persone creative e fuori dagli schemi possono scioglierti un po' quest'anno, facendo emergere un lato giocoso che nella routine trova poco spazio.",
      wellbeing:
        "La pressione lenta si fa notare tardi. Fai caso ai segnali leggeri di tensione, per esempio quando le piccole cose ti irritano più del solito. Un rito del mattino che appartiene solo a te può evitarti di cominciare la giornata già in assetto da battaglia. Anche la bellezza riequilibra: fiori senza occasione, un concerto, una tavola apparecchiata per il piacere.",
      tradition:
        "Il Gallo non è chiamato a rendere omaggio a Tài Suì nel 2027, quindi la tradizione non prevede gesti particolari per te. Come compagni dell'anno vengono indicati il Coniglio e il Maiale, che con la Capra formano il triangolo del Legno, e il Cavallo, suo amico segreto. Tradizionalmente i tuoi numeri fortunati sono il 5, il 7 e l'8; i colori l'oro, il marrone e il giallo. Un dettaglio dorato sulla tavola di Capodanno è un modo semplice per richiamarli.",
      mantra: '«Abbastanza buono, a volte, è esattamente giusto.»',
      question: 'Che cosa potresti lasciare andare nel 2027, anche se non è perfetto e va bene così?',
    },
    dog: {
      relation: 'Punizione (Xíng) e rottura (Pò) · Terra nutrita dal Fuoco',
      intro:
        "Tra il Cane e la Capra la dottrina classica vede una doppia tensione. Il Cane fa parte, insieme a Bue e Capra, del gruppo della punizione (丑未戌), detta nei testi «punizione del potere»; in più tra Cane e Capra esiste una «rottura» (Pò, 戌未破). Dietro i nomi severi c'è un tema semplice: dovere, lealtà, riconoscimento che non arriva. Il 2027 può invitarti a guardare dove dai molto e ricevi poco, e se lo vuoi davvero. Il tuo segno è di Terra, e il fuoco dell'anno la nutre: la tensione porta con sé anche calore.",
      love:
        "La fedeltà e il desiderio di proteggere sono il tuo modo di amare. Proprio per questo, nell'anno della Capra, può ferirti vedere che l'affetto non torna indietro nella stessa forma. Invece di tenere il conto in silenzio, prova con una parola aperta: che cosa desideri, concretamente? Forse ti accorgi che la persona amata esprime l'amore semplicemente in un'altra lingua. Se sei single, chiediti se attiri chi ha bisogno delle tue cure più di chi sa ricambiarle.",
      career:
        "Sul lavoro ti batti per la correttezza e la qualità. Se nel 2027 vengono prese decisioni che ti sembrano ingiuste, il tuo senso di giustizia può accendersi con forza. L'arte dell'anno sta nel mostrare chi sei senza consumarti in ogni conflitto: scegli le battaglie che contano. Mettere per iscritto accordi, compiti e scadenze può aiutare, non per sfiducia, ma perché la lealtà possa poggiare sulla chiarezza. Il riconoscimento che cerchi arriva più facilmente quando il tuo contributo è visibile a tutti.",
      family:
        "Famiglia e amici, per te, sono sacri. Per questo può pesare trovarti nel 2027 in un ruolo che non hai scelto: chi media, chi protegge, chi salva. L'antica idea della punizione tra Bue, Capra e Cane si può leggere come un invito a non confondere la lealtà con il sacrificio di sé. Chi ti vuole bene capisce anche un no. Potrebbe essere l'anno giusto per trovare con le persone vicine nuovi accordi, sostenibili per tutti.",
      wellbeing:
        "Chi fa sempre la guardia fatica a riposare. Nel 2027 regalati momenti in cui non sei responsabile di nessuno. Lunghe passeggiate, una serata con vecchi amici davanti ai quali non devi dimostrare nulla, un giorno senza notizie possono restituirti la sensazione di essere tu, per una volta, a ricevere sostegno.",
      tradition:
        "Per il Cane il 2027 rientra negli anni in cui la tradizione suggerisce di rendere omaggio a Tài Suì, per via della punizione e della rottura con la Capra. Alcuni visitano un tempio all'inizio dell'anno, altri tengono con sé un nastro rosso o un piccolo amuleto: usanze, non garanzie. Fra i compagni dell'anno spicca il Cavallo, legato al Cane anche nel suo triangolo di armonia. Al Cane l'astrologia cinese associa i numeri 3, 4 e 9 e i colori rosso, verde e viola.",
      mantra: '«Do per amore, non per dovere.»',
      question: 'Dove stai aspettando un ringraziamento che potresti, in fondo, offrirti da te?',
    },
    pig: {
      relation: "Triangolo di armonia (Sān Hé) · l'Acqua incontra il Fuoco",
      intro:
        "Maiale, Coniglio e Capra compongono nella tradizione cinese il triangolo armonico del Legno (Sān Hé, 亥卯未): il Maiale lo apre, la Capra lo chiude. Nell'anno della Capra hai dunque con il clima generale un rapporto quasi di parentela. Sugli elementi, però, c'è un attrito interessante: il tuo segno è d'Acqua, l'anno è di Fuoco. Armonia e tensione insieme possono fare del 2027 un anno in cui rimettere in equilibrio vicinanza e confini, il desiderio di stare con gli altri e quello di avere spazi tuoi.",
      love:
        "Sei una persona calorosa e generosa, e la vita a due ti piace gustarla fino in fondo. La Capra condivide il tuo amore per i piaceri e per l'intimità domestica, così nel 2027 l'amore può avere un sapore morbido e caldo. L'immagine dell'acqua e del fuoco ricorda però che due persone possono avere temperature diverse. Se ti adatti per mantenere la pace, controlla che il tuo ritmo abbia ancora spazio. Da single, i legami possono nascere dove si mangia, si ride e si festeggia insieme.",
      career:
        "Nel lavoro l'anno può creare un'atmosfera favorevole al gioco di squadra, all'accoglienza, alla cura e ai progetti creativi. La tua bontà d'animo è una ricchezza, ma può portarti a prendere in carico più di quanto fosse stato concordato. Un confine semplice, detto per tempo, protegge sia il gruppo sia te. Davanti alle grandi promesse altrui, prenditi il tempo di verificare con calma. Il riconoscimento, quest'anno, può arrivare proprio dalla qualità con cui fai sentire gli altri a casa.",
      family:
        "L'ospitalità è uno dei tuoi lati più belli. Nel 2027 la tua casa potrebbe diventare un punto d'incontro per parenti e amici, in linea con lo spirito conviviale della Capra. Bada solo che dare e ricevere restino in equilibrio. L'armonia con Coniglio e Capra può mostrarsi anche nel sentire particolarmente vicine le persone di questi segni. Prendilo come un pensiero gentile, non come una regola: conta chi ti fa stare bene.",
      wellbeing:
        "L'acqua può spegnere il fuoco oppure lasciarsi scaldare da lui. Per il tuo benessere l'immagine suggerisce di scegliere con consapevolezza che cosa ti scalda e che cosa ti prosciuga. Il piacere è per te una fonte di energia; l'equilibrio può venire dal movimento vicino all'acqua o da ore tranquille senza programma. Una serata con un buon libro può nutrirti quanto una casa piena.",
      tradition:
        "Il Maiale non deve rendere omaggio a Tài Suì nel 2027: con la Capra condivide il Sān Hé, e la tradizione lo conta tra gli alleati dell'anno insieme al Coniglio, altro vertice del triangolo, e al Cavallo. Le decorazioni rosse del Capodanno, appese in casa per accogliere gli ospiti, si accordano bene con la tua indole ospitale. Come numeri fortunati la tradizione ti assegna il 2, il 5 e l'8; come colori il giallo, il grigio e il marrone.",
      mantra: '«Posso godermi la vita e avere dei confini.»',
      question: 'Quale invito vuoi accettare nel 2027, e quale puoi declinare con gentilezza?',
    },
  },
}
