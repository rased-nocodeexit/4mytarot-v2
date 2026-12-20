import type { YearCardReflectionTexts } from './types'

export const yearCardReflectionIT: YearCardReflectionTexts = {
  labels: {
    path: 'Il tuo calcolo passo per passo',
    questions: 'Domande per il tuo anno',
    example: 'Come lavorare con la carta',
  },
  method: {
    title: 'Il nostro metodo di calcolo e la numerazione delle carte',
    ours: [
      'Sommiamo il giorno e il mese del tuo compleanno al numero completo dell’anno che scegli. Poi sommiamo le cifre del totale, più volte, finché il numero è 22 o inferiore. L’anno di nascita non entra nel calcolo, e il 29 febbraio vale 29 + 2 in ogni anno.',
      'Il risultato è il numero della carta nei tarocchi Rider-Waite-Smith: la Forza è l’VIII, la Giustizia l’XI. Il 22 corrisponde al Matto, che nel mazzo porta il numero 0. Così il risultato è sempre uno dei 22 Arcani Maggiori.',
    ],
    differTitle: 'Perché altri calcolatori possono dare una carta diversa',
    differ: [
      {
        title: 'Cifre invece di numeri',
        text: 'Alcuni calcolatori scompongono prima data e anno in singole cifre. Per il 14 marzo 2027 noi calcoliamo {ourSteps} ({ourCard}), mentre la semplice somma delle cifre dà {digitSteps} ({digitCard}).',
      },
      {
        title: 'Altre regole di riduzione',
        text: 'Alcuni continuano a ridurre finché resta una sola cifra da 1 a 9, sottraggono 22 dai totali grandi invece di sommarne le cifre, oppure non considerano il 22 come il Matto.',
      },
      {
        title: 'Un’altra numerazione',
        text: 'Nei Tarocchi di Marsiglia e nei Tarocchi Thoth la Giustizia è l’VIII e la Forza l’XI (nel mazzo Thoth si chiamano Aggiustamento e Lussuria). Chi calcola con questi numeri, con l’8 e l’11 arriva all’altra carta.',
      },
      {
        title: 'Un altro anno, un altro inizio',
        text: 'Chi aggiunge l’anno di nascita ottiene la carta di nascita, non la carta dell’anno. E alcuni fanno iniziare la carta dell’anno solo dal compleanno, quindi fino ad allora vale ancora quella dell’anno precedente. Noi calcoliamo con esattamente l’anno che scegli.',
      },
      {
        title: 'La carta dell’anno per tutti',
        text: 'Alcuni siti sommano solo le cifre dell’anno. Quella carta è uguale per tutti; te la mostriamo anche noi, come «carta dell’anno».',
      },
    ],
    note: 'Nessuna di queste varianti è più corretta delle altre. Conta restare fedele a un solo metodo, così potrai confrontare le tue carte dell’anno nel tempo.',
  },
  cards: [
    {
      questions: [
        'In quale ambito vorresti provare qualcosa di nuovo quest’anno, senza sapere tutto in anticipo?',
        'Quale timore ti ha impedito finora di cominciare e basta?',
        'Che cosa faresti se ti permettessi di sbagliare?',
      ],
      example:
        'Scegli per ogni trimestre una cosa che non hai mai fatto: un corso, una gita da solo, un nuovo hobby. Dopo, annota in poche righe che cosa hai scoperto di te.',
    },
    {
      questions: [
        'Quale capacità usi poco, anche se ti viene facile?',
        'Quale progetto rimandi pur avendo già quello che serve?',
        'Qual è un primo passo concreto che potresti fare questa settimana?',
      ],
      example:
        'Scrivi un progetto che hai in mente da tempo ed elenca sotto tutto ciò che hai già per realizzarlo. Poi fissa nel calendario una data precisa per il primo passo.',
    },
    {
      questions: [
        'Quando il tuo istinto ti ha guidato bene l’ultima volta?',
        'Dove ti serve più silenzio per sentire che cosa vuoi davvero?',
        'Quale domanda puoi lasciare aperta quest’anno, invece di rispondere subito?',
      ],
      example:
        'Prima delle decisioni importanti fermati un giorno e scrivi la tua prima sensazione, prima di raccogliere argomenti. A fine anno guarda quante volte ti ha consigliato bene.',
    },
    {
      questions: [
        'Che cosa vorresti far crescere quest’anno: in te, in una relazione o nella tua casa?',
        'Quanto ti prendi cura di te mentre ci sei per gli altri?',
        'Dove puoi concederti di goderti di più le cose, invece di pensare solo a fare?',
      ],
      example:
        'A inizio anno pianta qualcosa, un vaso di erbe aromatiche o un’aiuola, oppure avvia un progetto creativo e dedicagli cura con regolarità. Mentre lo fai, chiediti che cosa nella tua vita ha bisogno di attenzione in questo momento.',
    },
    {
      questions: [
        'Quale ambito della tua vita ha bisogno di più struttura quest’anno?',
        'Di che cosa sei pronto ad assumerti la responsabilità?',
        'Dove vorresti mettere confini più chiari?',
      ],
      example:
        'Per un obiettivo che ti sta a cuore, stabilisci un piano semplice con tre tappe e segnale sul calendario. Ogni mese prenditi dieci minuti per verificare a che punto sei.',
    },
    {
      questions: [
        'Quali valori vorresti vivere in modo più consapevole quest’anno?',
        'Da chi vorresti imparare, e a chi potresti insegnare qualcosa?',
        'Quale regola o abitudine ti aiuta davvero, e quale hai semplicemente ereditato dagli altri?',
      ],
      example:
        'Scegli un argomento da approfondire quest’anno e trova un corso, un libro o una persona da cui imparare. Più avanti trasmetti ciò che hai imparato a qualcun altro.',
    },
    {
      questions: [
        'Quale decisione ti aspetta, che vorresti sostenere con tutto il cuore?',
        'Quali relazioni ti fanno bene e quali ti tolgono energia?',
        'Dove le tue scelte non corrispondono ancora ai tuoi valori?',
      ],
      example:
        'Quando devi scegliere, scrivi accanto a ogni possibilità quale dei tuoi valori rafforza. Riserva inoltre ogni mese del tempo a una persona importante per te.',
    },
    {
      questions: [
        'Quale obiettivo vorresti raggiungere entro la fine dell’anno?',
        'Quali forze dentro di te tirano in direzioni diverse?',
        'Che cosa ti aiuta a mantenere la rotta quando il vento è contrario?',
      ],
      example:
        'Formula un obiettivo chiaro per l’anno e scrivilo su un foglietto da appendere dove lo vedi spesso. Ogni domenica annota un passo che ti avvicinerà alla meta nella settimana successiva.',
    },
    {
      questions: [
        'In quale situazione vorresti reagire con più calma e pazienza quest’anno?',
        'Dove potresti essere più gentile con te stesso?',
        'Quale coraggio hai dentro di te che gli altri forse non vedono ancora?',
      ],
      example:
        'Quando qualcosa ti irrita, fai tre respiri profondi prima di rispondere e la sera annota com’è andata la conversazione. Dopo qualche settimana vedrai quanta forza c’è nella calma.',
    },
    {
      questions: [
        'Che cosa conta davvero per te quando spegni il rumore della vita quotidiana?',
        'Quanto tempo da solo ti serve per pensare con lucidità?',
        'Quale risposta cerchi da tempo negli altri, che forse si trova in te?',
      ],
      example:
        'Una volta al mese tieniti libera mezza giornata senza telefono né impegni: per una passeggiata, per il tuo diario o semplicemente per il silenzio. Dopo, scrivi i pensieri che sono emersi.',
    },
    {
      questions: [
        'Quale cambiamento si sta annunciando, e come vorresti accoglierlo?',
        'Che cosa è nelle tue mani, e che cosa puoi lasciar andare?',
        'Quale opportunità potrebbe aprirsi se resti flessibile?',
      ],
      example:
        'A inizio anno scrivi quali ambiti della tua vita stanno cambiando. Quando si apre inaspettatamente una porta, chiediti con consapevolezza se vuoi attraversarla e annota la tua decisione.',
    },
    {
      questions: [
        'Dove vorresti essere più sincero con te stesso e con gli altri quest’anno?',
        'Quale questione in sospeso vorresti chiarire in modo equo?',
        'Quali conseguenze delle tue azioni vorresti notare con più consapevolezza?',
      ],
      example:
        'Prima di una decisione importante scrivi uno accanto all’altro i motivi a favore e quelli contro, e chiediti se il risultato è equo per tutte le persone coinvolte. Nel corso dell’anno chiarisci una questione che rimandi da molto tempo.',
    },
    {
      questions: [
        'Dove ti senti bloccato in questo momento, e che cosa cambierebbe se lo guardassi in un altro modo?',
        'Che cosa puoi lasciar andare, anche se vorresti controllarlo?',
        'Per che cosa vale la pena fermarsi?',
      ],
      example:
        'Quando ti senti bloccato, descrivi la situazione dal punto di vista di un’altra persona: un’amica, un collega o te stesso fra qualche anno. Spesso il nuovo sguardo rivela una strada che ti era sfuggita.',
    },
    {
      questions: [
        'Che cosa può finire quest’anno, per lasciare spazio al nuovo?',
        'A che cosa ti aggrappi anche se non ti fa più bene?',
        'Come vorresti vivere un congedo in modo consapevole?',
      ],
      example:
        'A inizio anno fai un elenco di abitudini, oggetti o impegni di cui non hai più bisogno e ogni mese lasciane andare uno. Annota che cosa prende il suo posto.',
    },
    {
      questions: [
        'Dove ti manca la giusta misura in questo momento: c’è troppo o troppo poco?',
        'Quali opposti della tua vita vorresti conciliare meglio?',
        'Che cosa ti riesce quando non forzi nulla?',
      ],
      example:
        'Scegli un ambito in cui sei fuori equilibrio, come lavoro e riposo, e cambialo a piccoli passi, per esempio concedendoti ogni settimana mezz’ora di pausa in più. Osserva come questo influisce sul tuo umore.',
    },
    {
      questions: [
        'Quale abitudine o dipendenza ti trattiene più di quanto vorresti?',
        'Dove dici sì quando in realtà vorresti dire no?',
        'Che cosa cambierebbe se ti concedessi più libertà?',
      ],
      example:
        'Scegli un’abitudine che ti dà fastidio, come scorrere lo schermo senza fine, e osserva per una settimana quando si presenta. Poi, in quei momenti, sostituiscila con qualcosa che ti fa davvero bene.',
    },
    {
      questions: [
        'Che cosa nella tua vita poggia su fondamenta instabili?',
        'Quale verità senti già, anche se non l’hai ancora detta ad alta voce?',
        'Che cosa vorresti ricostruire, in modo nuovo e più autentico, dopo uno sconvolgimento?',
      ],
      example:
        'Quando succede qualcosa di inatteso, scrivi prima che cosa ha portato alla luce, poi cerca le soluzioni. Chiediti infine che cosa vorresti ricominciare su questa base più sincera.',
    },
    {
      questions: [
        'In che cosa speri quest’anno, sinceramente?',
        'Che cosa ti aiuta a ritrovare fiducia dopo un periodo difficile?',
        'Quale obiettivo potrebbe farti da stella polare?',
      ],
      example:
        'A inizio anno scriviti una lettera su ciò che speri per i prossimi mesi e rileggila in estate e a fine anno. Nel frattempo concediti con regolarità qualcosa che ti restituisce energia, come del tempo nella natura.',
    },
    {
      questions: [
        'Quali paure influenzano le tue decisioni in questo periodo?',
        'Che cosa intuisci senza riuscire ancora a dargli un nome?',
        'Come puoi convivere con l’incertezza senza agire d’impulso?',
      ],
      example:
        'Tieni un diario dei sogni o degli stati d’animo e ogni mattina dedica qualche minuto ad annotare ciò che ti occupa la mente. Quando qualcosa ti inquieta, parlane con una persona di fiducia prima di decidere.',
    },
    {
      questions: [
        'Che cosa ti dà vera gioia, e come puoi portarne di più nel tuo anno?',
        'Per che cosa vorresti farti notare quest’anno?',
        'Con chi vorresti condividere il tuo successo e il tuo calore?',
      ],
      example:
        'Fai un elenco di piccole cose che ti rendono felice e programmane almeno una ogni settimana. Festeggia inoltre ogni successo, anche i piccoli, con le persone a cui tieni.',
    },
    {
      questions: [
        'Quale chiamata interiore vorresti seguire quest’anno?',
        'Che cosa hai imparato negli ultimi anni che ora puoi mettere in pratica?',
        'Quale vecchia storia su di te puoi lasciarti alle spalle?',
      ],
      example:
        'A inizio anno fai un bilancio: scrivi che cosa ti ha segnato negli ultimi anni e che cosa ne porti con te. Poi scegli una decisione che rimandi da tempo e prendila entro metà anno.',
    },
    {
      questions: [
        'Quale capitolo vorresti chiudere quest’anno?',
        'Su che cosa puoi guardare indietro con orgoglio?',
        'Che cosa vorresti cominciare dopo, quando questo cerchio si chiude?',
      ],
      example:
        'Porta a termine un progetto che è quasi finito da molto tempo e festeggia la sua conclusione in modo consapevole. Dopo, scrivi quanta strada hai fatto da quando è cominciato.',
    },
  ],
}
