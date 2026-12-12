/**
 * Calcolo del numero del destino, Italian. "Numero del destino" is the dominant Italian term
 * for the number from the date of birth ("calcolo numero del destino"); "sentiero di vita" is
 * named as a synonym. Written for Italy from the German page, not translated word for word.
 */
import type { LifePathContent } from '../content'

export const it: LifePathContent = {
  numberName: 'Numero del destino {n}',
  colon: ': ',
  heading: 'Numero del destino {n}: significato',
  anchor: 'numero-del-destino',
  keywordsLabel: 'Parole chiave del numero del destino {n}',
  ids: {
    how: 'come-si-calcola',
    overview: 'panoramica',
    numbers: 'numeri-da-1-a-9',
    masters: 'numeri-maestri',
    difference: 'destino-ed-espressione',
    limits: 'limiti',
    tarot: 'tarocchi-e-numeri',
  },
  texts: [
    {
      number: 1,
      name: 'Iniziativa e indipendenza',
      keywords: ['Coraggio', 'Volontà', 'Nuovi inizi'],
      essence:
        'L’1 è il numero dell’inizio. Con il numero del destino 1 cerchi una strada tutta tua e fai fatica ad accodarti agli altri. Molte persone con questo numero scoprono presto di voler decidere da sole, anche quando un percorso già battuto sarebbe più comodo. La numerologia associa l’1 alla forza di volontà, al coraggio e allo slancio di avviare qualcosa di nuovo.',
      strengths:
        'Sai scegliere mentre gli altri stanno ancora soppesando i pro e i contro. Ti prendi responsabilità senza chiedere il permesso e dai ai progetti la spinta iniziale. Spesso vivi una battuta d’arresto come uno stimolo a fare meglio la volta successiva.',
      shadows:
        'Il rovescio dell’indipendenza è l’impazienza. Accettare un aiuto può sembrarti una debolezza, e chi la pensa diversamente rischia di apparirti come un freno. A volte dietro il voler fare tutto da solo si nasconde la paura di dipendere da qualcuno.',
      love:
        'In coppia hai bisogno di spazio per i tuoi progetti e di una persona che abbia una personalità definita. Per te l’intimità nasce più da obiettivi condivisi che da continui accordi. Il tuo campo di crescita: ascoltare prima di essere sicuro di conoscere già la soluzione.',
      work:
        'Il lavoro in proprio, l’avvio di un’impresa, i ruoli di guida o i compiti in cui puoi costruire da zero sono vicini all’1. Le gerarchie rigide, senza margini di iniziativa, ti tolgono invece energia.',
      question: 'In quale situazione stai camminando da solo, quando un compagno di strada ti farebbe bene?',
    },
    {
      number: 2,
      name: 'Legami e sensibilità',
      keywords: ['Empatia', 'Equilibrio', 'Collaborazione'],
      essence:
        'Il 2 rappresenta la coppia, il dialogo e l’equilibrio tra due poli. Con il numero del destino 2 percepisci gli stati d’animo prima che qualcuno li esprima e intuisci di cosa ha bisogno un gruppo in quel momento. Agisci spesso dietro le quinte, ma con un’influenza sorprendente, perché le persone si fidano di te e con te si sentono ascoltate.',
      strengths:
        'Tatto, pazienza e abilità diplomatica. Sai fare da mediatore, avvicinare posizioni opposte e notare dettagli che agli altri sfuggono. Per te la cooperazione non è un dovere, ma un talento capace di sostenere un’intera squadra.',
      shadows:
        'Poiché tieni molto all’armonia, tendi a ingoiare la rabbia e a dire sì quando vorresti dire no. Le critiche ti feriscono in profondità, e i tuoi bisogni scivolano in fondo alla lista finché la stanchezza non li riporta a galla.',
      love:
        'Per il 2 la relazione di coppia è un tema centrale della vita. Dai molte attenzioni e desideri in cambio affidabilità e tenerezza. Puoi crescere quando smetti di vedere i conflitti come una minaccia per il rapporto e li accogli come parte di una vicinanza autentica.',
      work:
        'Consulenza, cura e accompagnamento delle persone, lavoro di squadra, assistenza, mediazione o musica: ovunque conti l’intesa, la tua forza emerge. Gli ambienti molto competitivi, al contrario, ti consumano, e spesso te ne accorgi tardi.',
      question: 'Quale no stai rimandando pur di mantenere la pace?',
    },
    {
      number: 3,
      name: 'Espressione e gioia di vivere',
      keywords: ['Creatività', 'Parola', 'Leggerezza'],
      essence:
        'Il 3 è il numero dell’espressione. Con il numero del destino 3 senti il bisogno di comunicare quello che ti passa dentro: con le parole, le immagini, la musica o semplicemente chiacchierando attorno a un tavolo. Porti leggerezza negli ambienti e trovi spesso uno sguardo ironico su ciò che appesantisce gli altri.',
      strengths:
        'Creatività, senso della lingua ed entusiasmo contagioso. Sai conquistare le persone a un’idea e creare contatti senza snaturarti. Per te l’ottimismo è un atteggiamento profondo, non una posa.',
      shadows:
        'Il 3 si disperde facilmente: troppe idee, poche portate a termine. Quando le cose si fanno pesanti, sdrammatizzi con una battuta o passi all’argomento successivo. Anche il bisogno di applausi può trasformarsi in una trappola.',
      love:
        'Ti innamori volentieri e mostri l’affetto apertamente. Una relazione fiorisce, per te, quando si ride, si parla e si vivono esperienze insieme. Le fasi di routine sono la vera prova, così come il coraggio di parlare anche delle tue fragilità e non solo dei momenti belli.',
      work:
        'Scrittura, grafica e design, insegnamento, marketing, palcoscenico o qualsiasi attività a stretto contatto con il pubblico si addicono al 3. Ti aiuta una cornice che ti spinga a concludere ciò che inizi, come scadenze precise o qualcuno che ti chieda a che punto sei.',
      question: 'Quale progetto lasciato a metà merita che, questa volta, tu lo porti a termine?',
    },
    {
      number: 4,
      name: 'Struttura e stabilità',
      keywords: ['Affidabilità', 'Ordine', 'Costanza'],
      essence:
        'Il 4 ricorda i quattro angoli di una fondazione. Con il numero del destino 4 vuoi costruire qualcosa che duri. Apprezzi procedure chiare, impegni mantenuti e risultati concreti, che si possono toccare con mano. Dove altri sognano, tu chiedi qual è il prossimo passo pratico, e poi lo fai davvero.',
      strengths:
        'Perseveranza, ordine e scrupolo. Tieni duro quando il primo entusiasmo è svanito e sei la persona su cui tutti sanno di poter contare. Le questioni complicate le scomponi in parti gestibili.',
      shadows:
        'Il bisogno di sicurezza può diventare rigidità. I cambiamenti ti suscitano più resistenza che curiosità, e l’esigenza verso te stesso scivola facilmente nel perfezionismo. A quel punto le pause ti sembrano tempo perso.',
      love:
        'Dimostri amore con i fatti: esserci, sistemare le cose, creare una casa. Fedeltà e serietà negli impegni contano molto per te. Il tuo campo di crescita è dare parole ai sentimenti e concederti un po’ di spontaneità, senza che tutto debba essere pianificato.',
      work:
        'Artigianato, tecnica, amministrazione, finanza, edilizia, logistica o controllo qualità corrispondono al 4. Dai il meglio dove la cura viene apprezzata, i risultati si vedono e nessuno ti chiede di improvvisare in continuazione.',
      question: 'Quale regola che ti sei dato da solo oggi non ti serve più?',
    },
    {
      number: 5,
      name: 'Libertà e cambiamento',
      keywords: ['Curiosità', 'Movimento', 'Avventura'],
      essence:
        'Il 5 sta al centro dei numeri da 1 a 9 ed è considerato il numero del movimento. Con il numero del destino 5 sei curioso di tutto ciò che non conosci ancora: luoghi, persone, idee. L’immobilità ti rende inquieto, la varietà invece ti fa sentire vivo. Impari soprattutto provando sulla tua pelle.',
      strengths:
        'Capacità di adattamento, gusto per il rischio e mente sveglia. Ti orienti in fretta nelle situazioni nuove, attacchi discorso con le persone più diverse e cogli le occasioni prima degli altri.',
      shadows:
        'La libertà può diventare fuga: dagli impegni, dalla noia, dalle emozioni scomode. L’irrequietezza e la tendenza agli eccessi, che si tratti di feste, acquisti o lavoro, sono gli inciampi tipici del 5.',
      love:
        'Hai bisogno di una relazione che lasci respirare. Gelosia e controllo soffocano il tuo affetto, mentre scoprire il mondo insieme lo nutre. Una lezione da imparare è vivere il legame non come una gabbia, ma come un porto sicuro da cui ripartire.',
      work:
        'Viaggi, vendita, media, giornalismo, eventi, lingue o lavoro per progetti si sposano con il 5. Un impiego senza margini di manovra ti va presto stretto. Ti fa bene un compito in cui ogni giorno è diverso dall’altro, ma che ti lega a un obiettivo chiaro.',
      question: 'Da che cosa stai scappando quando senti il bisogno di cambiare aria?',
    },
    {
      number: 6,
      name: 'Responsabilità e cura',
      keywords: ['Premura', 'Armonia', 'Giustizia'],
      essence:
        'Il 6 è il numero della cura e dell’armonia nella vita insieme agli altri. Con il numero del destino 6 ti senti responsabile del benessere di chi ti sta intorno: famiglia, amici, colleghi o vicini di casa. La bellezza, la giustizia e una casa accogliente contano per te più di quanto forse ammetti.',
      strengths:
        'Disponibilità, affidabilità e senso dell’equilibrio. Le persone vengono da te con le loro preoccupazioni perché sai ascoltare e proponi soluzioni. Hai inoltre un gusto raffinato per l’estetica e per l’atmosfera.',
      shadows:
        'La premura può diventare invadenza: a volte credi di sapere meglio degli altri di che cosa abbiano bisogno. Gli ideali elevati portano a delusioni, e chi dà sempre finisce prima o poi per sentirsi sfruttato, senza dirlo.',
      love:
        'Il 6 cerca un legame profondo e stabile e investe molto nella famiglia e in una casa comune. Puoi crescere quando accetti l’amore senza sentire di doverlo guadagnare e lasci all’altra persona la libertà di commettere i propri errori.',
      work:
        'Educazione, sanità, lavoro sociale, ristorazione, arredamento d’interni o consulenza sono vicini al 6. Per te è importante che il tuo lavoro porti qualcosa di tangibile alle persone. Fai attenzione a non colmare tutti i vuoti che gli altri lasciano aperti.',
      question: 'Di chi stai portando un peso che potrebbe sostenere da solo?',
    },
    {
      number: 7,
      name: 'Conoscenza e introspezione',
      keywords: ['Profondità', 'Analisi', 'Raccoglimento'],
      essence:
        'Il 7 è considerato il numero della ricerca di ciò che sta dietro le cose. Con il numero del destino 7 di rado ti accontenti della prima risposta. Rifletti, osservi, leggi, indaghi, e hai bisogno di momenti di ritiro per mettere ordine nei pensieri. Il silenzio, per te, non è un vuoto ma una sorgente.',
      strengths:
        'Acutezza analitica, profondità e un’intuizione che poggia sulla conoscenza. Riconosci gli schemi, fai le domande giuste e ti lasci influenzare poco dalle mode. La tua opinione ha peso perché è ponderata.',
      shadows:
        'Il ritiro può trasformarsi in isolamento, il pensiero critico in diffidenza. Preferisci analizzare i sentimenti fino allo sfinimento piuttosto che mostrarli, e agli altri finisci per sembrare distante o inavvicinabile.',
      love:
        'Ti apri lentamente e solo con chi ti ispira fiducia. In una relazione ti servono conversazioni vere e il diritto di stare da solo. Il tuo campo di crescita: lasciarti avvicinare prima di aver capito tutto.',
      work:
        'Ricerca, scienza, informatica, analisi dei dati, psicologia, filosofia o un artigianato altamente specializzato si addicono al 7. Lavori al meglio con calma, autonomia e un argomento in cui immergerti a fondo.',
      question: 'Quale domanda ti porti dentro da tempo, e a chi potresti porla ad alta voce?',
    },
    {
      number: 8,
      name: 'Forza e capacità di realizzare',
      keywords: ['Determinazione', 'Successo', 'Responsabilità'],
      essence:
        'L’8 unisce il mondo delle idee con quello dei risultati. Con il numero del destino 8 vuoi ottenere qualcosa di visibile e duraturo. Successo, influenza, denaro e riconoscimento ti accompagnano: non necessariamente perché li cerchi, ma perché stai imparando a gestirli con senso di responsabilità.',
      strengths:
        'Determinazione, talento organizzativo e uno sguardo realistico sulle possibilità. Sai concentrare le risorse, guidare le persone e portare i progetti oltre le fasi difficili. La pressione ti rende più lucido, non più nervoso.',
      shadows:
        'L’8 tende a misurarsi in base a prestazioni e status. Il controllo diventa allora più importante della fiducia, il lavoro più importante del riposo. Le sconfitte possono colpire la tua autostima più di quanto lasci vedere all’esterno.',
      love:
        'In amore sei leale e protettivo e vuoi offrire sicurezza alla coppia. Fai attenzione che la relazione non diventi l’ennesimo progetto da gestire. La vicinanza cresce quando ti permetti di mostrare anche le tue debolezze e l’altra persona ti vede, per una volta, senza armatura.',
      work:
        'Imprenditoria, management, diritto, finanza, immobiliare o politica corrispondono all’8. Hai bisogno di responsabilità e di margine decisionale, e di un obiettivo che vada oltre il solo guadagno. La correttezza verso chi lavora con te è il vero banco di prova.',
      question: 'Su che cosa misuri il tuo valore quando nessuno vede i tuoi risultati?',
    },
    {
      number: 9,
      name: 'Compassione e apertura',
      keywords: ['Generosità', 'Idealismo', 'Lasciare andare'],
      essence:
        'Il 9 chiude il cerchio dei numeri a una cifra e porta in sé qualcosa di tutti gli altri. Con il numero del destino 9 guardi oltre il tuo orticello: la giustizia, le altre culture e il quadro più ampio ti stanno a cuore. Molte persone con il 9 vivono la propria esistenza come una serie di chiusure da cui può nascere qualcosa di nuovo.',
      strengths:
        'Generosità, tolleranza e un cuore grande. Sai ispirare gli altri, seguire i tuoi ideali e lasciare andare là dove altri si aggrappano. L’arte e la spiritualità ti parlano spesso in modo particolare.',
      shadows:
        'Il quadro generale può farti trascurare ciò che hai sotto gli occhi: ti occupi del mondo e dimentichi te stesso. Gli ideali traditi rendono amari, e gli addii ti costano più di quanto appaia da fuori.',
      love:
        'Ami con generosità e perdoni molto. A volte in una relazione cerchi una missione o vuoi salvare qualcuno, invece di incontrare l’altra persona alla pari. La coppia diventa appagante quando anche tu ti concedi di ricevere.',
      work:
        'Lavoro sociale e umanitario, arte, insegnamento, medicina, organizzazioni internazionali o sostenibilità si addicono al 9. Il senso di ciò che fai conta per te almeno quanto lo stipendio. Quando senti che il tuo lavoro ha effetto oltre te stesso, trovi una resistenza sorprendente.',
      question: 'Che cosa puoi chiudere per fare spazio al nuovo?',
    },
    {
      number: 11,
      name: 'Intuizione e ispirazione',
      keywords: ['Intuito', 'Sensibilità', 'Visione'],
      essence:
        'L’11 è il primo numero maestro. Contiene il doppio 1, cioè volontà propria e slancio, e si riduce al 2, il numero della sensibilità. Con il numero del destino 11 percepisci moltissimo, spesso più di quanto vorresti. I numerologi descrivono l’11 come il numero dell’ispirazione: a volte le idee ti arrivano come dal nulla, e gli altri sentono che tocchi qualcosa che va oltre il quotidiano.',
      strengths:
        'Intuito, capacità di ispirare ed empatia. Sai incoraggiare le persone e formulare visioni che danno agli altri un orientamento. Spesso comprendi i nessi prima ancora di riuscire a spiegarli.',
      shadows:
        'Un’ipersensibilità così forte costa energia. Nervosismo, dubbi su di sé e la sensazione di non essere mai all’altezza delle proprie aspettative sono temi tipici. Molte persone con l’11 vivono a lungo soprattutto il 2, e non è una mancanza, ma un percorso.',
      love:
        'Cerchi un’affinità d’anima e uno scambio profondo. Una persona che non sminuisce la tua sensibilità e ti regala tranquillità vale per te più di qualsiasi emozione forte.',
      work:
        'Consulenza, coaching, arte, insegnamento, professioni sanitarie, accompagnamento spirituale o qualsiasi attività che ispiri gli altri corrispondono all’11. Ti servono luoghi in cui ritirarti, perché il flusso di stimoli non prenda il sopravvento.',
      question: 'Di quale intuizione silenziosa non ti sei fidato di recente, e se invece fosse giusta?',
    },
    {
      number: 22,
      name: 'Dare forma alle visioni',
      keywords: ['Lungimiranza', 'Costruzione', 'Impatto'],
      essence:
        'Il 22 è considerato il più potente dei tre numeri maestri e viene spesso chiamato «il costruttore». Unisce l’intuito dell’11 alla concretezza del 4, a cui si riduce. Con il numero del destino 22 non hai solo grandi idee, ma anche la stoffa per realizzarle mattone dopo mattone. Più che la gloria personale, conta qualcosa che sia utile a molte persone.',
      strengths:
        'Lungimiranza, capacità di pianificare e tenacia. Sai tradurre le visioni in strutture, riunire le squadre e ragionare in decenni anziché in trimestri.',
      shadows:
        'L’aspettativa di compiere grandi cose può paralizzare. Alcune persone con il 22 si sentono sopraffatte e si rifugiano nella sicurezza del 4, altre lavorano fino allo sfinimento. Delegare ti riesce difficile, e prendi sul personale gli errori degli altri.',
      love:
        'Cerchi un legame che regga e cresca con te: una squadra che costruisce qualcosa insieme. Fai in modo che accanto ai grandi progetti resti abbastanza tempo per la tenerezza, il gioco e la leggerezza.',
      work:
        'Architettura, ingegneria, creazione d’impresa, fondazioni, politica o organizzazioni con una missione sociale sono vicine al 22. Ti servono progetti il cui impatto si misura in anni e persone a cui affidare responsabilità con fiducia.',
      question: 'Quale piccolo passo concreto renderebbe oggi la tua grande idea un po’ più reale?',
    },
    {
      number: 33,
      name: 'Dedizione che sostiene',
      keywords: ['Dedizione', 'Insegnamento', 'Cura che guarisce'],
      essence:
        'Il 33 è il numero maestro più raro: con questo metodo di calcolo compare in meno dell’uno per cento delle date di nascita dal 1900 in poi. Si riduce al 6, il numero della cura, e porta in forma doppia la creatività del 3. I numerologi lo chiamano il numero del maestro o della dedizione incondizionata. Con il numero del destino 33 senti un forte bisogno di esserci per gli altri e di alleviare la sofferenza, spesso già da giovane.',
      strengths:
        'Compassione, pazienza, creatività e la capacità di offrire sostegno nei momenti difficili. Sai trasmettere il sapere con calore e tenere unite le comunità.',
      shadows:
        'Il rischio del 33 è il sacrificio di sé: metti da parte i tuoi bisogni finché il corpo o l’anima non impongono un limite. Gli ideali alti possono trasformarsi in sensi di colpa quando non riesci ad aiutare tutti.',
      love:
        'Ami con dedizione e grande comprensione. Una relazione resta sana se non diventa una missione di salvataggio e se ti lasci accudire tanto quanto accudisci gli altri.',
      work:
        'Insegnamento, pedagogia, assistenza, terapia, accompagnamento spirituale, progetti sociali e lavoro artistico che tocca le persone corrispondono al 33. Orari chiari e rituali personali di recupero non sono per te un lusso, ma una condizione necessaria.',
      question: 'Chi si prende cura di te, mentre tu ti prendi cura di tutti gli altri?',
    },
  ],
  copy: {
    title: 'Calcolo numero del destino: numerologia e significato',
    description:
      'Calcola il numero del destino dalla data di nascita: vedi ogni passaggio e leggi il significato dei numeri da 1 a 9 e dei numeri maestri 11, 22 e 33.',
    h1: 'Calcolo del numero del destino',
    linkLabel: 'Calcola il numero del destino',
    home: 'Home',
    lead: 'Il numero del destino, chiamato anche numero del sentiero di vita, si ricava dalla tua data di nascita. Inserisci giorno, mese e anno: il calcolatore ti mostra ogni passaggio del calcolo, il risultato e il significato, per i numeri da 1 a 9 e per i numeri maestri 11, 22 e 33.',
    form: { day: 'Giorno', month: 'Mese', year: 'Anno di nascita', submit: 'Calcola il numero del destino' },
    result: {
      overline: 'Il tuo numero del destino',
      calc: 'Il calcolo',
      day: 'Giorno',
      month: 'Mese',
      year: 'Anno',
      sum: 'Somma',
      masterKept: 'Numero maestro, non si riduce',
      master: 'Numero maestro con base {root}',
      readMore: 'Leggi il significato del numero del destino {n}',
      readRoot: 'Leggi il numero base {root}',
      again: 'Calcola un’altra data',
      birthCard: 'Calcola la tua carta di nascita dei tarocchi',
    },
    howTitle: 'Come si calcola il numero del destino',
    how: [
      'Riduci il giorno di nascita a una sola cifra: somma le sue cifre finché resta un numero da 1 a 9. Il 17 diventa 1 + 7 = 8.',
      'Fai lo stesso con il mese e con l’anno di nascita. Dicembre (12) diventa 1 + 2 = 3, l’anno 1992 diventa 1 + 9 + 9 + 2 = 21 e poi 2 + 1 = 3.',
      'Somma i tre risultati e riduci ancora, finché ottieni una sola cifra: 8 + 3 + 3 = 14, 1 + 4 = 5. Nato il 17 dicembre 1992? Il tuo numero del destino è il 5.',
      'Se lungo il calcolo compare 11, 22 o 33, il numero resta così: sono i numeri maestri. Non si riducono oltre, ma si legge anche il loro numero base (11 → 2, 22 → 4, 33 → 6).',
    ],
    example:
      'Esempio con il giorno bisestile: 29 febbraio 1996 → giorno 2 + 9 = 11 (numero maestro, resta così), mese 2, anno 1 + 9 + 9 + 6 = 25 → 2 + 5 = 7 → 11 + 2 + 7 = 20 → 2 + 0 = 2. Numero del destino 2.',
    methodTitle: 'Perché altri calcolatori a volte danno un risultato diverso',
    method:
      'Esistono due metodi diffusi. Questo calcolatore riduce prima giorno, mese e anno separatamente; molti siti italiani, invece, sommano in un colpo solo tutte e otto le cifre della data. Per i numeri da 1 a 9 il risultato è sempre lo stesso; solo con i numeri maestri i due metodi possono divergere. Il 25 dicembre 1985, calcolato per parti, dà 7 + 3 + 5 = 15 → 6; sommando tutte le cifre insieme dà 33. Il numero base, in entrambi i casi, è il 6.',
    overviewTitle: 'Tutti i numeri del destino in sintesi',
    numbersTitle: 'I numeri del destino da 1 a 9 e il loro significato',
    numbersIntro:
      'Ogni numero descrive inclinazioni, campi di crescita e tensioni tipiche, non caratteristiche fissate una volta per tutte. Leggi i testi come uno spunto per osservarti e tieni ciò che senti vicino a te.',
    mastersTitle: 'I numeri maestri 11, 22 e 33',
    mastersIntro:
      'Se il tuo calcolo dà 11, 22 o 33, i numerologi parlano di numero maestro. È considerato una forma concentrata del suo numero base: più potenziale, ma anche più tensione. Per questo vale la pena leggere anche il testo del numero base, in cui molte persone con un numero maestro si riconoscono almeno altrettanto.',
    labels: {
      essence: 'Essenza',
      strengths: 'Punti di forza',
      shadows: 'Lati d’ombra',
      love: 'Amore e relazioni',
      work: 'Lavoro',
      question: 'Una domanda su cui riflettere',
      master: 'Numero maestro · base {root}',
      root: 'Leggi il numero base {root}',
    },
    difference: {
      title: 'Numero del destino, sentiero di vita e numero dell’espressione',
      paragraphs: [
        'In italiano i nomi non sono uniformi. La maggior parte dei siti e dei manuali chiama «numero del destino» il numero che si ricava dalla data di nascita; altri parlano di «sentiero di vita», «numero del sentiero di vita» o «via di vita». Si tratta sempre dello stesso numero che calcoli qui: se cerchi il tuo sentiero di vita a partire dalla data di nascita, sei nel posto giusto.',
        'Nella numerologia pitagorica diffusa nel mondo anglosassone, però, il cosiddetto «destiny number» indica un’altra cosa: il numero che si ricava dal nome completo di nascita, che in italiano si chiama di solito numero dell’espressione. A ogni lettera si assegna un valore da 1 a 9 (A, J e S valgono 1, B, K e T valgono 2 e così via) e la somma si riduce come per la data.',
        'I due numeri rispondono a domande diverse: quello della data di nascita descrive in numerologia il percorso e le lezioni da imparare, quello del nome piuttosto i talenti e il modo in cui ti esprimi. Questo calcolatore calcola solo il numero della data di nascita. Quando consulti altre fonti, controlla di quale numero parlano, altrimenti rischi di confrontare due cose diverse.',
      ],
    },
    limits: {
      title: 'I limiti della numerologia',
      paragraphs: [
        'La numerologia è un sistema simbolico, non una scienza. Nessuno studio dimostra che la somma delle cifre di una data di nascita dica qualcosa sul carattere, sulle relazioni o sul successo professionale. I significati dei numeri si basano sulla tradizione e sull’interpretazione, non su misurazioni.',
        'Già il metodo di calcolo è una convenzione: ridurre separatamente giorno, mese e anno o sommare tutte le cifre insieme, considerare o no il 33 un numero maestro, cambia da una scuola all’altra. Un numero del destino «giusto» in senso scientifico non esiste.',
        'Il numero del destino può comunque essere utile, come uno specchio. I testi offrono parole con cui riflettere su di te: dove mi riconosco, dove non sono d’accordo? Proprio il disaccordo spesso dice molto. Il numero non predice il tuo futuro e, nelle decisioni importanti, non sostituisce né il tuo giudizio né il parere di un professionista su salute, denaro o questioni legali.',
      ],
    },
    tarot: {
      title: 'I numeri nei tarocchi: carta di nascita e carta dell’anno',
      text: 'Anche nei tarocchi la data di nascita ha un ruolo. Per la carta di nascita si sommano giorno, mese e anno e si riduce il risultato finché si arriva a uno dei 22 Arcani Maggiori. La carta dell’anima, l’ultima di questo calcolo, porta sempre lo stesso numero della base del tuo numero del destino: con il 7 è «Il Carro» (VII), con l’11 «La Papessa» (II). La carta dell’anno usa l’anno che ti interessa al posto dell’anno di nascita e indica un tema per quei dodici mesi.',
      birthCard: 'Calcola la carta di nascita dei tarocchi',
      yearCard: 'Calcola la carta dell’anno',
    },
    faqTitle: 'Domande frequenti sul numero del destino',
    faq: [
      {
        question: 'Come si calcola il numero del destino?',
        answer:
          'Riduci giorno, mese e anno di nascita alla somma delle loro cifre, somma i tre risultati e riduci di nuovo finché resta un numero da 1 a 9. 11, 22 e 33 restano invariati come numeri maestri. Il calcolatore qui sopra ti mostra ogni passaggio.',
      },
      {
        question: 'Qual è il numero del destino migliore?',
        answer:
          'Nessuno. Ogni numero ha punti di forza e lati d’ombra, e anche i numeri maestri non sono un grado più alto, ma una sfumatura diversa. Più utile di un confronto è chiederti che cosa il testo ti fa pensare di te.',
      },
      {
        question: 'Che cos’è un numero maestro?',
        answer:
          'In numerologia 11, 22 e 33 non si riducono oltre. Sono considerati una forma intensificata dei loro numeri base 2, 4 e 6, con più potenziale e più tensione. Se durante il calcolo compare un numero maestro dipende anche dal metodo usato.',
      },
      {
        question: 'Perché un altro calcolatore mi dà un numero del destino diverso?',
        answer:
          'Di solito perché somma tutte le cifre della data in un colpo solo, invece di ridurre separatamente giorno, mese e anno. Per i numeri da 1 a 9 i due metodi coincidono sempre; le differenze riguardano solo i numeri maestri. Il numero base resta lo stesso.',
      },
      {
        question: 'Il numero del destino cambia nel corso della vita?',
        answer:
          'No, dipende solo dalla data di nascita. Cambia ogni anno, invece, il numero dell’anno personale, che si calcola con l’anno in corso al posto dell’anno di nascita. Nei tarocchi gli corrisponde la carta dell’anno.',
      },
      {
        question: 'Numero del destino e sentiero di vita sono la stessa cosa?',
        answer:
          'Sì, nella maggior parte dei siti italiani indicano entrambi il numero che si ricava dalla data di nascita. Non va confuso con il numero dell’espressione, che si calcola dalle lettere del nome completo. Trovi i dettagli nella sezione «Numero del destino, sentiero di vita e numero dell’espressione».',
      },
      {
        question: 'Come faccio il calcolo se sono nato il 29 febbraio?',
        answer:
          'Normalmente, con giorno 29 e mese 2. Il 29 dà 2 + 9 = 11, un numero maestro che resta tale nel giorno. Trovi un esempio con questa data più in alto, nella sezione sul metodo di calcolo.',
      },
    ],
  },
}
