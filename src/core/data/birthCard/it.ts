import type { BirthCardCopy } from '../birthCardContent'

export const it: BirthCardCopy = {
  title: 'Arcano di nascita: calcolo gratis della carta dei tarocchi',
  description:
    'Calcola gratis il tuo arcano di nascita, la carta di nascita dei tarocchi: carta della personalità e carta dell’anima, con il calcolo passo per passo.',
  h1: 'Calcola il tuo arcano di nascita',
  lead:
    'Il tuo arcano di nascita, o carta di nascita dei tarocchi, si ricava dalla data di nascita, e in realtà sono due carte degli Arcani Maggiori: la carta della personalità e la carta dell’anima. Non si estraggono, si calcolano, e nel risultato vedi tutto il conto per poterlo verificare.',
  linkLabel: 'Calcola la carta di nascita dei tarocchi',
  form: { day: 'Giorno', month: 'Mese', year: 'Anno di nascita', submit: 'Calcola la mia carta' },
  result: {
    overline: 'Le tue carte di nascita',
    personality: 'Carta della personalità',
    soul: 'Carta dell’anima',
    both: 'Carta della personalità e dell’anima',
    middle: 'Carta di collegamento',
    calc: 'Il conto',
    again: 'Calcola un’altra data',
    lexicon: '{card} nel lessico dei tarocchi',
    yearCard: 'Calcola la carta dell’anno',
    reading: 'Inizia una lettura',
  },
  howTitle: 'Come si calcola la carta di nascita',
  how: [
    'Somma giorno, mese e anno della tua nascita come numeri interi. Il 6 maggio 1969 dà 6 + 5 + 1969 = 1980.',
    'Somma le cifre di quel numero. Se il risultato è maggiore di 22, somma di nuovo le sue cifre. Il numero che rimane è quello della tua carta della personalità tra gli Arcani Maggiori dei tarocchi Rider-Waite-Smith. Il 22 corrisponde alla carta {c0}, che nel mazzo porta il numero 0.',
    'Per la carta dell’anima, somma le cifre del numero della carta della personalità finché resta una cifra sola. Se il primo risultato ha già una cifra sola, la carta della personalità e quella dell’anima coincidono.',
    'C’è un caso particolare: il 19 diventa prima 10 e poi 1. Chi ha il 19 ha quindi tre carte: {c19}, {c10} e {c1}.',
    'Questo metodo è stato diffuso negli anni Ottanta dalle autrici statunitensi Angeles Arrien e Mary K. Greer. Le carte di nascita vengono chiamate anche carte della vita.',
  ],
  example:
    'Esempio: 6 maggio 1969 → 6 + 5 + 1969 = 1980 → 1 + 9 + 8 + 0 = 18 → {c18} (carta della personalità) → 1 + 8 = 9 → {c9} (carta dell’anima).',
  termsTitle: 'Carta di nascita, della personalità, dell’anima: le differenze',
  terms: [
    {
      term: 'Carta di nascita o carta della vita',
      text: 'Due nomi per la stessa cosa: le carte che derivano dalla data di nascita e restano uguali per tutta la vita. C’è chi chiama così solo la carta della personalità e chi intende la coppia di carte.',
    },
    {
      term: 'Carta della personalità',
      text: 'La carta del primo numero fino a 22. Descrive come vai incontro al mondo: le qualità che gli altri vedono, il tuo modo di agire e i temi contro cui sbatti nella vita di tutti i giorni.',
    },
    {
      term: 'Carta dell’anima',
      text: 'La carta del numero a una cifra, sempre una delle nove carte da 1 a 9. Descrive ciò che ti muove dentro: quello che conta per te anche quando nessuno guarda.',
    },
    {
      term: 'Carta dell’anno',
      text: 'Si calcola allo stesso modo, ma con l’anno che ti interessa al posto dell’anno di nascita. Per questo cambia ogni anno, mentre le carte di nascita restano.',
    },
  ],
  tableTitle: 'Tutte le carte di nascita: numero, personalità, anima',
  tableIntro: 'La tabella mostra quali carte corrispondono a ogni numero, così puoi verificare a mano il tuo risultato.',
  tableHead: { number: 'Numero', personality: 'Carta della personalità', soul: 'Carta dell’anima' },
  tableNote:
    'L’1 non compare nella tabella perché non esce mai come primo numero. Per le date di nascita dal 1900 al 2100 la somma di giorno, mese e anno sta tra 1902 e 2143, e le cifre di nessuno di questi numeri danno 1. Per questo la carta {c1} compare solo come carta dell’anima del 10 e del 19.',
  listTitle: 'I 22 Arcani Maggiori come carta di nascita',
  listIntro:
    'Ogni carta descrive un’inclinazione e qualcosa da imparare, non un destino già scritto. Leggi il testo della tua carta della personalità e quello della carta dell’anima: il quadro si forma solo mettendole insieme.',
  cards: [
    'Come carta di nascita viene dal 22, l’unico risultato a due cifre che nel mazzo non ha un numero suo. Descrive persone che preferiscono partire piuttosto che pianificare a lungo, e che temono meno un finale aperto di uno già deciso. Il tuo punto di forza è lo sguardo senza difese: fai la domanda che gli altri danno per risolta. Da imparare c’è il restare, quando il fascino dell’inizio è passato. La accompagna come carta dell’anima {c4}, che ricorda come la libertà abbia bisogno di un terreno su cui atterrare.',
    'Con le date di nascita di oggi questa carta non è mai quella della personalità: è la carta dell’anima che accompagna {c10} e {c19}. Rappresenta la capacità di fare qualcosa con ciò che c’è: sul tavolo ci sono bastone, coppa, spada e denaro, e non manca niente. Come carta dell’anima chiede meno del talento e più della direzione: a che cosa dai la tua attenzione? Chi ha questa carta impara spesso che le cose hanno effetto quando parola e gesto coincidono. La sua ombra è l’abbaglio: la bella figura dietro cui non c’è niente.',
    'È la carta di chi prima ascolta e poi parla. Come carta di nascita descrive una percezione fine degli umori e di ciò che resta non detto. Hai bisogno di ritirarti per sapere che cosa pensi, e le decisioni prese di corsa ti riescono peggio di quelle lasciate maturare. Da imparare c’è il fidarti di quello che sai e il dirlo, invece di tenerlo per te. Come carta dell’anima accompagna {c11} e {c20}, e a entrambe lascia la stessa domanda: che cosa dice la voce interiore prima del giudizio?',
    'Questa carta parla di una crescita a cui si dà tempo. Come carta di nascita descrive persone che sanno far prosperare le cose: un progetto, un giardino, una casa, altre persone. Conosci il mondo soprattutto attraverso i sensi e stai bene dove ci sono abbondanza e bellezza. Da imparare c’è la misura della cura: dare senza trascurarti e lasciar andare ciò che è diventato grande. Come carta dell’anima accompagna {c12} e {c21} e porta a entrambe la pazienza. Certe cose non si possono affrettare, solo nutrire.',
    'È la carta dell’ordine che regge. Come carta di nascita descrive persone che si assumono responsabilità, costruiscono strutture e mantengono la parola. Ragioni in termini di competenze e confini, e così dai sicurezza agli altri, a volte più di quanta ne chiedano. Da imparare c’è la differenza tra guidare e controllare: la regola esiste per le persone, non il contrario. Come carta dell’anima accompagna {c13} e {c0}. All’una dà la forza di ricostruire dopo una fine, all’altra un punto fermo da cui partire.',
    'Questa carta rappresenta il sapere che si tramanda. Come carta di nascita descrive persone per cui contano i valori, i riti e l’appartenenza, e a cui piace insegnare, accompagnare o fare da tramite. Ti chiedi a che cosa serva una regola e ti senti a casa dove un gruppo porta avanti qualcosa insieme. Da imparare c’è il mettere alla prova ciò che hai ricevuto, invece di accettarlo o rifiutarlo in blocco, e trovare la convinzione che resta quando nessuno guarda. Come carta dell’anima accompagna {c14} e le dà un metro interiore per la giusta miscela.',
    'Questa carta riguarda meno il romanticismo e più la scelta. Come carta di nascita descrive persone che si capiscono attraverso la relazione: nel dialogo, di fronte all’altro, nel soppesare due possibilità. Senti subito se una cosa fa per te e soffri quando devi agire contro i tuoi valori. Da imparare c’è la decisione intera: dire sì e lasciar andare davvero ciò che quel sì esclude. Come carta dell’anima accompagna {c15}, e lì mostra che dietro ogni legame diventato stretto c’è stata una scelta libera.',
    'È la carta della direzione. Come carta di nascita descrive persone dalla volontà forte, che hanno bisogno di una meta e si agitano quando niente si muove. Le due sfingi davanti al carro guardano da parti diverse, e la tua arte sta nel tenere insieme spinte opposte senza zittirne nessuna. Da imparare c’è che la velocità non è la stessa cosa del progresso e che non tutte le resistenze sono avversari. Come carta dell’anima accompagna {c16} e le dà la capacità di ritrovare la rotta dopo una rottura.',
    'La carta mostra una donna che chiude con calma le fauci di un leone, senza alcuna arma. Come carta di nascita descrive persone dalla forza silenziosa: pazienza, calore, resistenza. Sai stare con le emozioni violente, tue e degli altri, senza schiacciarle. Da imparare c’è il non domare rabbia e desiderio finché non ne resta nulla, ma usarli come spinta. Come carta dell’anima accompagna {c17}, perché la speranza ha bisogno di tenacia per essere più di un bel pensiero.',
    'La figura di questa carta porta da sé la propria lanterna. Come carta di nascita descrive persone che vanno in fondo alle cose e per farlo hanno bisogno di distanza. Impari meglio da solo e con i tuoi tempi, e le risposte superficiali ti bastano di rado. Molte persone con questa carta diventano consiglieri ricercati proprio perché non si impongono. Da imparare c’è l’usare il ritiro come sorgente e non come nascondiglio, e il condividere ciò che trovi. Come carta dell’anima accompagna {c18} e le presta una luce per i tratti poco chiari.',
    'Come carta della personalità descrive persone che si accorgono presto dei cambiamenti e sanno adattarsi a una situazione nuova. Ragioni per cicli: ciò che sta in alto non resta in alto e ciò che sta in basso non resta in basso, e questo ti tiene più calmo di altri quando qualcosa gira. Da imparare c’è il distinguere ciò su cui puoi influire da ciò che si può solo assecondare. La tua carta dell’anima è allora {c1}: dove la ruota porta il cambiamento, lei chiede che cosa ne fai. Nel terzetto del 19 questa carta sta inoltre tra {c19} e {c1}.',
    'La figura tiene una bilancia e una spada: soppesare e decidere. Come carta della personalità descrive persone con un forte senso dell’equità, che pensano insieme causa ed effetto e rispondono delle proprie decisioni. Sopporti male ciò che non torna e vuoi sapere com’è andata davvero. Da imparare c’è l’essere giusti senza diventare duri, anche con te stesso. La carta dell’anima che la accompagna è {c2}. Aggiunge al giudizio chiaro ciò che non si può dimostrare e ricorda che anche il non detto fa parte della verità.',
    'La figura è appesa per scelta: il volto è sereno e intorno al capo c’è un’aureola. Come carta della personalità descrive persone che vedono le cose in modo diverso dalla maggioranza e sanno aspettare che una risposta maturi. Spesso trovi la soluzione proprio quando smetti di forzarla. Da imparare c’è il distinguere l’abbandono fiducioso dallo stallo, e il non sacrificarti per gli altri dove serve un no chiaro. La carta dell’anima che la accompagna è {c3}, che trasforma la pausa in un tempo in cui qualcosa cresce.',
    'Nei tarocchi questa carta indica la fine di una fase, non la morte fisica, e lo stesso vale per la carta di nascita. Come carta della personalità descrive persone che conoscono bene i passaggi: ti accorgi presto quando qualcosa è finito e sai lasciar andare dove altri si aggrappano ancora. Spesso accompagni gli altri nei loro cambiamenti. Da imparare c’è il non chiudere troppo in fretta e il dare a ciò che finisce un vero congedo. La carta dell’anima che la accompagna è {c4}: sgombrato il terreno, ricostruisce e dà al cambiamento una forma solida.',
    'La carta mostra un angelo che travasa acqua tra due coppe. Come carta della personalità descrive persone che uniscono gli opposti: fai da mediatore, mescoli, trovi la dose giusta. Gli estremi non fanno per te, e raggiungi gli obiettivi più con la costanza che con le prove di forza. Da imparare c’è il non confondere l’equilibrio con la paura del conflitto, perché a volte una miscela ha bisogno di un ingrediente deciso. La carta dell’anima che la accompagna è {c5}. Dà al tuo senso della misura una convinzione su cui orientarti.',
    'Questa carta dà un nome a ciò a cui siamo attaccati. Come carta della personalità descrive persone con molta fame di vita, senso dell’umorismo e un occhio preciso per il potere, il desiderio e la dipendenza, in sé e negli altri. I tabù ti impressionano poco e dici quello che di solito si tace. Le catene dell’immagine pendono larghe intorno al collo. Da imparare c’è il riconoscere che cosa ti lega e decidere se lo vuoi. La carta dell’anima che la accompagna è {c6}, che ricorda come ogni legame resti una scelta che si può rinnovare o sciogliere.',
    'La carta mostra il momento in cui crolla qualcosa di insostenibile. Come carta della personalità descrive persone che sopportano male le false sicurezze: dici la verità scomoda e rimetti in moto le situazioni bloccate, non sempre con la gioia di tutti. Le crisi ti spaventano meno che ad altri, perché sai che dopo arriva la chiarezza. Da imparare c’è il non abbattere ciò che aveva solo bisogno di una riparazione. La carta dell’anima che la accompagna è {c7}, che dà a quell’energia liberatoria una direzione, così che dopo lo scossone cominci una strada.',
    'Nel mazzo questa carta viene dopo la torre che cade: poi si rivede il cielo. Come carta della personalità descrive persone che danno fiducia agli altri senza abbellire niente. Hai fiuto per ciò che sarebbe possibile e resti fedele ai tuoi ideali anche nei tempi asciutti. La donna dell’immagine versa acqua sulla terra e nello stagno, perché dare e riempire vanno insieme. Da imparare c’è il trasformare la visione in un primo passo. In questo aiuta la carta dell’anima {c8}, con pazienza e tenacia.',
    'La luce di questa carta illumina solo a metà: si vedono i contorni, non i dettagli. Come carta della personalità descrive persone con molta immaginazione, sogni vividi e un senso fine per le atmosfere. Cogli ciò che sta sotto la superficie e spesso hai talento creativo o facilità con le persone. Da imparare c’è il tenere separati intuizione e timore, perché non tutte le sensazioni sono fatti. In questo aiuta la carta dell’anima {c9}. Rappresenta una luce tua, con cui controlli passo dopo passo che cosa c’è davvero.',
    'È l’unica carta della personalità con due compagne: il 19 diventa 10 e il 10 diventa 1. Descrive persone che emanano calore, amano farsi vedere e contagiano gli altri con la loro gioia di vivere. Vai incontro al mondo apertamente e mostri quello che sai fare. Da imparare c’è l’accettare anche i giorni in cui non brilli e il lasciare che altri brillino accanto a te. La carta {c10} porta la consapevolezza che tutto procede per fasi. La carta dell’anima {c1} chiede verso che cosa vuoi dirigere la tua energia.',
    'Nell’immagine delle persone si alzano perché vengono chiamate. Come carta della personalità descrive chi rivede la propria vita più e più volte ed è capace di un nuovo inizio che è più di un cambio di indirizzo. Sai fare un bilancio, perdonare e chiudere con cura una fase passata. Spesso senti con chiarezza a che cosa sei chiamato. Da imparare c’è il giudicare te e gli altri con mitezza e il non aspettare la grande chiamata. La carta dell’anima {c2} ti aiuta a sentire quel richiamo a bassa voce e da dentro.',
    'Con questa carta finiscono gli Arcani Maggiori: un cerchio si chiude. Come carta della personalità descrive persone che tengono d’occhio l’insieme, portano le cose a termine e si orientano in molti luoghi. Unisci ciò che va insieme e sei in pace quando qualcosa riesce davvero fino in fondo. Da imparare c’è ciò che viene dopo la chiusura: non fermarsi nel compiuto ma cominciare il cerchio successivo, e sopportare l’incompiuto. La carta dell’anima {c3} fa sì che il gusto di crescere conti più del risultato finito.',
  ],
  useTitle: 'Che cosa puoi fare con le tue carte di nascita',
  use: [
    'Leggi le due carte come una coppia: quella della personalità mostra come agisci, quella dell’anima perché.',
    'Guarda bene le immagini. Quale dettaglio noti per primo e quale ti dà fastidio? Spesso dice più di qualsiasi interpretazione.',
    'Fai caso a quando una delle tue carte di nascita esce in una stesa: tocca un tema che ti accompagna di fondo.',
    'Confrontale con la tua carta dell’anno: le carte di nascita restano, quella dell’anno indica dove cade il peso dei prossimi dodici mesi.',
    'Prendi la descrizione come una proposta. Lascia ciò che non ti corrisponde: un conto non ti conosce meglio di te.',
  ],
  faq: [
    {
      q: 'Che differenza c’è tra la carta della personalità e la carta dell’anima?',
      a: 'La carta della personalità corrisponde al primo numero fino a 22 e descrive come ti presenti e agisci. La carta dell’anima corrisponde alla cifra singola che si ricava da quel numero e descrive ciò che ti muove mentre lo fai. Insieme si chiamano carte di nascita o carte della vita.',
    },
    {
      q: 'Perché ho una sola carta di nascita?',
      a: 'Quando la prima somma delle cifre ha già una cifra sola, per esempio 2002 → 4, non c’è più niente da ridurre. La carta della personalità e quella dell’anima sono allora la stessa, e il suo tema in te si vede con particolare chiarezza.',
    },
    {
      q: 'Perché ho tre carte?',
      a: 'Succede solo con il 19. Le sue cifre danno 10 e quelle del 10 danno 1. Per questo alla carta della personalità {c19} si aggiungono {c10} come carta di collegamento e {c1} come carta dell’anima.',
    },
    {
      q: 'Esistono altri modi di calcolare la carta di nascita dei tarocchi?',
      a: 'Sì. C’è chi somma una per una tutte le cifre della data invece di sommare prima giorno, mese e anno. La carta dell’anima è la stessa con entrambi i metodi; quella della personalità può cambiare. Conta anche la numerazione: nei tarocchi Rider-Waite-Smith {c8} è l’8 e {c11} l’11, nei Tarocchi di Marsiglia è il contrario. Questa pagina segue Arrien e Greer con la numerazione Rider-Waite-Smith.',
    },
    {
      q: 'La mia carta di nascita dice qualcosa sul mio futuro?',
      a: 'No. La carta di nascita è un’immagine con cui riflettere su di te, non una previsione e non un test della personalità. Non sostituisce un consulto psicologico, medico o legale.',
    },
    {
      q: 'In che cosa è diversa dalla carta dell’anno?',
      a: 'La carta di nascita si calcola con l’anno in cui sei nato e non cambia mai. La carta dell’anno si calcola con l’anno in questione e quindi cambia ogni anno. Molti leggono la carta dell’anno sullo sfondo delle proprie carte di nascita.',
    },
  ],
}
