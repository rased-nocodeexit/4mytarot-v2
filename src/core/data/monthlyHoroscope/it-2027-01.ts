/**
 * Oroscopo del mese, gennaio 2027, Italian. Written natively for Italian readers (Italy, Ticino)
 * from the same computed sky and the same key days as the German issue (de-2027-01.ts), not
 * translated word for word. Every dated statement follows from the computed sky of January 2027
 * (src/features/astro/monthly/sky.ts, Central European Time = Italian time) and is checked in
 * src/features/astro/monthly/content.test.ts:
 *   7 gennaio   Venus moves from Scorpio into Sagittarius (09:53); New Moon in Capricorn (21:25)
 *   10 gennaio  Mars stations retrograde at 10° Virgo (14:01), until spring
 *   13 gennaio  Mercury moves from Capricorn into Aquarius (07:06)
 *   15 gennaio  First Quarter Moon in Aries
 *   20 gennaio  Sun enters Aquarius (08:29)
 *   22 gennaio  Full Moon in Leo (13:17)
 *   29 gennaio  Last Quarter Moon in Scorpio
 *   all month: Jupiter retrograde in Leo (since mid-December), Uranus retrograde in Gemini,
 *   Saturn and Neptune in Aries, Pluto in Aquarius.
 *   Moon in the signs: Scorpio 1–3, Sagittarius 3–6, Capricorn 6–8, Aquarius 8–11, Pisces 11–13,
 *   Aries 13–16, Taurus 16–18, Gemini 18–20, Cancer 20–22, Leo 22–24, Virgo 24–26, Libra 26–28,
 *   Scorpio 28–31, Sagittarius from 31.
 * "Case" / "settori" are whole-sign solar houses counted from the sun sign, as in German.
 *
 * Editorial line: astrology as a mirror for reflection. No predictions of events, no health,
 * money or legal advice; "può", "invita a", never "accadrà". Informal "tu".
 */
import type { MonthlyIssue } from './index'

export const IT_2027_01: MonthlyIssue = {
  key: '2027-01',
  year: 2027,
  month: 1,
  published: new Date('2026-12-12T00:00:00Z'),
  modified: new Date('2026-12-12T00:00:00Z'),
  hubIntro:
    'Che sapore avrà gennaio 2027 per il tuo segno? Qui trovi l’oroscopo del mese per tutti i 12 segni dello zodiaco: amore, lavoro e soldi, benessere e giorni chiave. Le date sono calcolate astronomicamente; l’interpretazione è un invito a riflettere, non una previsione.',
  hubOverview: [
    'Gennaio si apre con il Sole in Capricorno, e il 7 gennaio alle 21:25 arriva la Luna nuova nello stesso segno. Un inizio d’anno coerente: il Capricorno parla di struttura, impegno e resistenza sulla lunga distanza. Lo stesso giorno Venere lascia lo Scorpione ed entra in Sagittario. In amore e in amicizia l’aria si fa più aperta, curiosa e meno pesante.',
    'La svolta più netta arriva il 10 gennaio: Marte si ferma a 10° Vergine e da lì procede all’indietro, retrogrado fino alla primavera. Quando Marte rallenta, i progetti avanzano spesso meno in fretta del previsto: è il momento di verificare ciò che è già avviato invece di lanciare sempre qualcosa di nuovo. Giove è retrogrado in Leone già da metà dicembre, e lo stesso vale per Urano in Gemelli. Nel complesso il mese chiede più bilanci che partenze a razzo.',
    'Nella seconda metà del mese il cielo si sposta verso l’Acquario: Mercurio ci entra il 13 gennaio, il Sole il 20 gennaio. Dialogo, idee e vita di gruppo passano in primo piano. La Luna piena del 22 gennaio in Leone fa da contrappeso e pone una domanda semplice: quanto spazio concedi a te stesso e al tuo cuore? Con l’ultimo quarto in Scorpione, il 29 gennaio, il mese si chiude in tono più raccolto.',
  ],
  signs: {
    aries: {
      description:
        'Oroscopo Ariete gennaio 2027: Saturno nel tuo segno, Luna nuova in decima casa, Marte retrogrado. Amore, lavoro, benessere e i giorni chiave del mese.',
      teaser: 'La Luna nuova in Capricorno accende la tua carriera, mentre Marte, il tuo pianeta guida, innesta la retromarcia dal 10 gennaio.',
      overview: [
        'Il tuo gennaio ha una doppia firma: la Luna nuova del 7 gennaio cade nella tua decima casa, quella di carriera, obiettivi e reputazione, e Saturno resta per tutto il mese nel tuo segno. Entrambi parlano di responsabilità. Non si tratta tanto di ottenere un risultato in fretta, quanto di decidere con onestà a cosa vuoi legare il tuo nome quest’anno.',
        'Proprio Marte, il tuo pianeta guida, diventa retrogrado il 10 gennaio in Vergine, nel settore della routine e del lavoro di ogni giorno. Per un segno che ama partire in quarta è una bella prova di pazienza. Forse senti il motore che tossisce quando vuoi fare tutto insieme. Il consiglio del mese: prima rimetti in ordine l’organizzazione, poi accelera.',
      ],
      love: [
        'Fino al 7 gennaio Venere attraversa lo Scorpione, la tua casa dell’intimità e dei legami profondi. I primi giorni dell’anno possono essere intensi, con conversazioni che scavano più a fondo del solito. Poi Venere passa in Sagittario, un segno di fuoco come il tuo: l’amore si fa più leggero e avventuroso, con la voglia di progetti a due, viaggi o idee nuove. Se sei single, potresti sentirti attratto da chi arriva da un altro orizzonte.',
        'La Luna piena del 22 gennaio in Leone illumina il tuo settore del flirt, del gioco e dei colpi di fulmine. Dato che lì Giove è retrogrado, può tornare a galla un vecchio sentimento o un entusiasmo dimenticato. Guarda che cosa, di tutto questo, è ancora vivo oggi.',
      ],
      career: [
        'Sul lavoro la Luna nuova del 7 gennaio è il tuo punto di partenza. Formula un obiettivo che regga anche quando l’euforia iniziale sarà passata. Saturno nel tuo segno premia la costanza, non il colpo di genio. Con Marte retrogrado nel settore della routine conviene chiudere le pratiche in sospeso prima di accettare nuovi incarichi.',
        'Dal 13 gennaio Mercurio è in Acquario, nella tua casa delle reti e delle amicizie. Una chiacchierata con il team o un contatto nato in un gruppo può far scattare un’idea. Per i soldi il mese premia la visione d’insieme più degli acquisti d’impulso.',
      ],
      wellbeing: [
        'Marte è il tuo motore interiore, e quando va all’indietro l’energia può sembrare frenata. Invece di combattere, prova a capire quale ritmo quotidiano ti corrisponde davvero. Questo mese poche abitudini fisse ti sostengono più di qualsiasi sforzo eroico.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Luna nuova in Capricorno', text: 'La Luna nuova nel tuo settore professionale: una buona sera per riassumere l’obiettivo dell’anno in una sola frase.' },
        { date: '2027-01-10', title: 'Marte diventa retrogrado', text: 'Il tuo pianeta guida si rivolge all’interno. Guarda quali compiti quotidiani chiedono di essere chiusi per primi.' },
        { date: '2027-01-15', title: 'Primo quarto in Ariete', text: 'La Luna è nel tuo segno: senti con più chiarezza cosa vuoi e puoi osare un primo passo.' },
        { date: '2027-01-22', title: 'Luna piena in Leone', text: 'Gioia, seduzione e creatività sotto i riflettori. Regalati qualcosa che ti diverte e basta.' },
      ],
    },
    taurus: {
      description:
        'Oroscopo Toro gennaio 2027: Venere nel settore di coppia, Mercurio e Sole in decima casa, Luna piena in casa. Amore, lavoro, soldi e giorni chiave.',
      teaser: 'Gennaio ti porta dall’orizzonte ampio della Luna nuova in Capricorno a una maggiore visibilità sul lavoro, quando Mercurio e il Sole entrano in Acquario.',
      overview: [
        'La Luna nuova in Capricorno del 7 gennaio cade nella tua nona casa, quella di studi, viaggi e visione del mondo. Da segno di terra ti trovi a tuo agio con questa energia: si parla di progetti concreti, che stanno in piedi. Forse quest’anno vuoi imparare qualcosa che allarghi i tuoi orizzonti, oppure raggiungere finalmente un luogo che ti chiama da tempo.',
        'Nella seconda metà del mese il baricentro si sposta. Mercurio entra il 13 gennaio nella tua casa della carriera, il Sole lo segue il 20 gennaio. All’improvviso sei più visibile, e gli altri vogliono sapere che cosa hai in mente. Nello stesso tempo la Luna piena del 22 gennaio in Leone ti ricorda che anche la casa e la famiglia hanno bisogno di attenzione.',
      ],
      love: [
        'Venere, il tuo pianeta, apre il mese in Scorpione, il segno opposto e il tuo settore di coppia. I primi giorni di gennaio possono rendere i rapporti intensi; un dialogo sincero su desideri e aspettative può avvicinarti a chi ami. Dal 7 gennaio Venere passa in Sagittario, nella tua ottava casa: fiducia, intimità e ciò che condividi diventano il centro.',
        'Marte procede all’indietro dal 10 gennaio nel tuo settore del flirt e dei piaceri del cuore. Una storia appena nata può chiedere un po’ di pazienza. E se sei single, potresti rivedere una persona del passato. Non serve decidere subito se ne nascerà qualcosa.',
      ],
      career: [
        'Dal 13 gennaio Mercurio è in Acquario, nella tua decima casa. È il momento giusto per presentare idee o parlare della tua direzione con chi ti coordina. Dal 20 gennaio, quando anche il Sole si sposta lì, il tuo profilo professionale acquista peso. Mostra a cosa stai lavorando invece di sperare in silenzio che qualcuno se ne accorga.',
        'Quanto ai soldi, vale la pena guardare le spese comuni: Venere in Sagittario tocca il settore del denaro condiviso. Meglio chiarire presto le questioni aperte; anche la relazione ne guadagna in serenità.',
      ],
      wellbeing: [
        'La Luna piena in Leone cade nel tuo settore di casa e famiglia, dove Giove è retrogrado. Forse desideri un rifugio in cui nessuno pretenda nulla da te. Serate tranquille, una stanza riordinata o una lunga cena con le persone di sempre possono ridarti questo mese un’energia sorprendente.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Venere entra in Sagittario', text: 'Il tuo pianeta lascia il segno opposto. Nei rapporti ora conta più la fiducia dell’equilibrio.' },
        { date: '2027-01-13', title: 'Mercurio entra in Acquario', text: 'Parlare dei tuoi piani professionali diventa più facile. Prepara bene cosa vuoi dire.' },
        { date: '2027-01-17', title: 'La Luna nel tuo segno', text: 'Una giornata in cui senti bene che cosa ti fa stare bene. Tienila un po’ per te.' },
        { date: '2027-01-20', title: 'Il Sole entra in Acquario', text: 'Per quattro settimane la tua carriera è sotto i riflettori. Per che cosa vuoi essere riconosciuto?' },
        { date: '2027-01-22', title: 'Luna piena in Leone', text: 'Casa e famiglia chiedono attenzione. Una serata tra le tue mura può valere più di qualsiasi appuntamento.' },
      ],
    },
    gemini: {
      description:
        'Oroscopo Gemelli gennaio 2027: Venere nel settore di coppia, Mercurio in Acquario dal 13, Marte retrogrado in casa. Amore, lavoro e giorni chiave.',
      teaser: 'Venere entra nel tuo segno opposto e scalda i rapporti, mentre Marte rallenta qualche progetto tra le mura di casa.',
      overview: [
        'Per te l’anno parte con una Luna nuova nell’ottava casa, quella di fiducia, legami profondi e risorse condivise. Il 7 gennaio ti invita a osservare su chi ti appoggi e chi si appoggia a te. Si parla di connessioni vere, non di chiacchiere leggere, e per un segno d’aria come il tuo può essere un’esperienza appassionante.',
        'Mercurio, il tuo pianeta guida, entra il 13 gennaio in Acquario, anch’esso segno d’aria, nella tua casa di studi, viaggi e grandi idee. Da lì i pensieri scorrono più liberi. Urano resta per tutto il mese retrogrado nel tuo segno: un cambiamento che ti accompagna da tempo ora va più elaborato che spinto in avanti.',
      ],
      love: [
        'Il momento più bello del mese per l’amore: il 7 gennaio Venere entra in Sagittario, nel tuo settore di coppia. Resta lì fino a inizio febbraio e rende gli incontri più facili. In una relazione può nascere un calore nuovo, soprattutto se proponi all’altro qualcosa di mai fatto insieme. Se sei single, forse noti che ti avvicini agli altri con più spontaneità.',
        'La Luna piena del 22 gennaio in Leone illumina la tua casa della comunicazione. Un discorso rimasto sospeso a lungo chiede di essere affrontato. Di’ quello che pensi, e chiedi che cosa l’altra persona sta davvero ascoltando.',
      ],
      career: [
        'Con Mercurio in Acquario dal 13 gennaio cresce la voglia di novità: un corso, una formazione, un progetto con respiro internazionale. Dal 20 gennaio anche il Sole raggiunge questo settore. Verifica però quali piani vuoi davvero portare a termine, perché spesso hai più idee che tempo.',
        'Per i soldi la Luna nuova in Capricorno sposta lo sguardo su ciò che è comune: contratti, spese divise, accordi con soci. Un quadro lucido a inizio anno può risparmiarti parecchi grattacapi.',
        'Saturno rimane tutto il mese in Ariete, nel tuo settore delle amicizie e delle reti. Pochi contatti affidabili valgono ora più di tante conoscenze superficiali. Chiediti in quali gruppi vuoi impegnarti davvero e dove resti solo per abitudine.',
      ],
      wellbeing: [
        'Marte diventa retrogrado in Vergine il 10 gennaio, nella tua casa di famiglia e radici. I piani per l’abitazione possono slittare, vecchie tensioni familiari riaffiorare per un momento. Un angolo tranquillo ti aiuta a mettere ordine nei pensieri. Accorgiti di quando la testa è troppo piena, e concediti allora un silenzio vero.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Venere entra in Sagittario', text: 'Venere arriva nel tuo segno opposto. Per qualche settimana i rapporti hanno il vento in poppa.' },
        { date: '2027-01-10', title: 'Marte diventa retrogrado', text: 'In casa non tutto va secondo i piani. Meglio rimandare i lavori che farli di corsa.' },
        { date: '2027-01-13', title: 'Mercurio entra in Acquario', text: 'Il tuo pianeta in un segno d’aria: imparare, leggere e scambiare idee ti riesce benissimo.' },
        { date: '2027-01-19', title: 'La Luna nel tuo segno', text: 'Sei curioso e loquace. Sfrutta la giornata per incontri che ti ispirano.' },
        { date: '2027-01-22', title: 'Luna piena in Leone', text: 'Una parola franca può chiarire ciò che è rimasto a lungo non detto.' },
      ],
    },
    cancer: {
      description:
        'Oroscopo Cancro gennaio 2027: Luna nuova nel settore di coppia, Luna piena e Giove nella casa dei soldi, Marte retrogrado. Amore, lavoro e giorni chiave.',
      teaser: 'La Luna nuova nel tuo segno opposto, il Capricorno, mette al centro i rapporti; la Luna piena in Leone, le tue finanze.',
      overview: [
        'La Luna nuova del 7 gennaio è in Capricorno, il tuo segno opposto. Per te è la Luna nuova delle relazioni: coppia, amicizie strette, alleanze di lavoro. Forse ti chiedi quali legami ti sostengono e dove dai più di quanto ricevi. Non è un motivo per tagli drastici, ma un buon momento per fare chiarezza.',
        'Due settimane dopo, il 22 gennaio, la Luna piena brilla in Leone, nella tua casa del denaro e dell’autostima. Giove è lì retrogrado da metà dicembre. Entrambi ti invitano a misurare il tuo valore non solo in cifre, ma anche in ciò che dai agli altri e in ciò che concedi a te stesso.',
      ],
      love: [
        'Con la Luna nuova nel tuo settore di coppia e Mercurio che ci resta fino al 13 gennaio, i dialoghi a due contano in modo speciale. Esprimi ciò che desideri per il nuovo anno, anche se ti costa. Fino al 7 gennaio Venere è in Scorpione, nella tua casa dell’amore e del piacere: i primi giorni dell’anno hanno un tono romantico.',
        'Poi Venere passa in Sagittario, nel settore del lavoro quotidiano. L’amore si fa più concreto ma non meno prezioso: piccoli gesti, abitudini condivise e sostegno reciproco pesano ora più delle grandi dichiarazioni.',
        'Sullo sfondo Urano procede all’indietro in Gemelli, la tua dodicesima casa. A volte emergono emozioni che non sai ancora nominare. Concedi loro tempo prima di spiegarle a chi ti sta accanto: spesso solo a distanza si capisce che cosa volevano dirti.',
      ],
      career: [
        'Saturno resta tutto il mese in Ariete, nella tua casa della carriera. Ti chiede quale responsabilità vuoi davvero portare. Quando Marte diventa retrogrado il 10 gennaio nel settore della comunicazione, mail, accordi e trattative possono andare a rilento. Rileggi i contratti due volte e lascia un margine negli impegni.',
        'Sul fronte dei soldi la Luna piena del 22 gennaio è un momento di bilancio. Che cosa hai guadagnato negli ultimi mesi, e dove sono finiti quei soldi? Uno sguardo limpido ti aiuta molto più della preoccupazione.',
      ],
      wellbeing: [
        'Mercurio dal 13 gennaio e il Sole dal 20 gennaio entrano nella tua ottava casa, quella delle trasformazioni e delle emozioni profonde. Nella seconda metà del mese potresti aver bisogno di più tempo per te, per digerire ciò che ti smuove. Un diario, una passeggiata vicino all’acqua o una conversazione di fiducia possono aiutarti a ritrovarti.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Luna nuova in Capricorno', text: 'La Luna nuova nel tuo settore di coppia: che cosa desideri dalle persone che ti stanno accanto?' },
        { date: '2027-01-10', title: 'Marte diventa retrogrado', text: 'Accordi e spostamenti quotidiani possono allungarsi. La pazienza ti risparmia arrabbiature.' },
        { date: '2027-01-21', title: 'La Luna nel tuo segno', text: 'Una giornata in cui puoi fidarti delle tue emozioni. Ascolta l’istinto.' },
        { date: '2027-01-22', title: 'Luna piena in Leone', text: 'Bilancio nella casa del denaro: che cosa ha davvero valore per te?' },
      ],
    },
    leo: {
      description:
        'Oroscopo Leone gennaio 2027: Luna piena nel tuo segno il 22 gennaio, Giove retrogrado, Venere nel settore del flirt. Amore, lavoro, soldi e date chiave.',
      teaser: 'La Luna piena del 22 gennaio sorge nel tuo segno, e Venere rende il mese luminoso per l’amore.',
      overview: [
        'Questo gennaio ti appartiene in modo speciale: il 22 gennaio la Luna piena si forma nel tuo segno. Anche Giove, il pianeta dell’espansione, è in Leone e retrogrado da metà dicembre. Il mese diventa così un tempo per guardarti indietro. Come ti sei mostrato nell’ultimo anno, e come vuoi essere visto d’ora in poi?',
        'Dal 20 gennaio il Sole passa in Acquario, il tuo segno opposto. Il riflettore si sposta sugli altri: partner, soci, clienti. La Luna piena unisce questi due poli e ti chiede quanto spazio prendi e quanto ne lasci a chi ti circonda.',
      ],
      love: [
        'Il 7 gennaio Venere entra in Sagittario, nella tua casa del flirt, del gioco e degli amori. Per un segno di fuoco come il tuo è una delle configurazioni più belle dell’inverno. Romanticismo, risate e piani improvvisati trovano spazio. Se sei single, puoi farti vedere senza dover subito mettere tutto nero su bianco.',
        'Dal 13 gennaio Mercurio si trova nel tuo settore di coppia. Parlare di futuro insieme, o delle piccole abitudini che ti irritano nell’altro, diventa più semplice. Ascolta con la stessa cura con cui parli.',
      ],
      career: [
        'La Luna nuova del 7 gennaio cade nella tua casa del lavoro quotidiano e dell’organizzazione. Non è un inizio glamour, ma un inizio utile: quali routine ti aiutano, quali ti frenano? Piccoli miglioramenti possono reggere tutto l’anno.',
        'Marte diventa retrogrado il 10 gennaio nel settore del denaro. Acquisti importanti o trattative sullo stipendio chiedono più preparazione del solito. Valuta le spese con lucidità e non farti spingere dall’impazienza.',
        'Dal 20 gennaio, con il Sole nel settore delle collaborazioni, i rapporti di lavoro beneficiano della tua apertura. Un confronto alla pari con una socia o un cliente può smuovere più di un’iniziativa solitaria. Saturno in Ariete, nella tua casa degli studi, ti suggerisce di imparare a fondo invece che in fretta.',
      ],
      wellbeing: [
        'Una Luna piena nel proprio segno può scombussolare. Intorno al 22 gennaio potresti sentirti più sensibile del solito, o al contrario pieno di energia. Regalati in quei giorni momenti in cui non devi brillare. Anche il Leone ha bisogno di riposo per conservare il suo calore.',
        'Fino al 7 gennaio Venere è in Scorpione, nella tua casa delle radici. I primi giorni dell’anno sono perfetti per rendere più bello il luogo in cui vivi e ricaricarti prima che il mese si animi.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Venere entra in Sagittario', text: 'Venere in un segno di fuoco: flirt, gioco e romanticismo ricevono una spinta fresca.' },
        { date: '2027-01-10', title: 'Marte diventa retrogrado', text: 'Le questioni di denaro chiedono pazienza. Rimanda le spese grosse se sei in dubbio.' },
        { date: '2027-01-20', title: 'Il Sole entra in Acquario', text: 'Il tuo segno opposto è illuminato. Per quattro settimane i rapporti sono al centro.' },
        { date: '2027-01-22', title: 'Luna piena in Leone', text: 'La Luna piena nel tuo segno: un momento per festeggiare ciò che hai raggiunto e lasciare andare ciò che ti rimpicciolisce.' },
      ],
    },
    virgo: {
      description:
        'Oroscopo Vergine gennaio 2027: Marte diventa retrogrado nel tuo segno il 10 gennaio, Luna nuova nel settore del cuore. Amore, lavoro e giorni chiave.',
      teaser: 'Marte diventa retrogrado nel tuo segno il 10 gennaio e ti invita a ritrovare il tuo ritmo.',
      overview: [
        'Marte è nel tuo segno da fine novembre, e il 10 gennaio si ferma a 10° Vergine per poi procedere all’indietro. Per te è la svolta più importante del mese. L’energia che finora andava verso l’esterno si rivolge all’interno. Forse ti accorgi che progetti avviati con grande slancio hanno bisogno di una revisione.',
        'Nello stesso tempo la Luna nuova del 7 gennaio in Capricorno, segno di terra come il tuo, ti regala un nuovo inizio caldo nella casa della gioia, della creatività e dell’amore. Un bel contrasto: mentre Marte ti frena, la Luna nuova ti incoraggia a concederti qualcosa che ti rende semplicemente felice.',
      ],
      love: [
        'Con la Luna nuova nel settore del cuore, gennaio può rivelarsi più romantico di quanto pensi. Anche Mercurio, il tuo pianeta guida, resta lì fino al 13 gennaio: parole affettuose, una lettera o un complimento sincero possono fare molto. Dal 7 gennaio Venere è in Sagittario, nella tua casa delle radici; le serate a due tra le mura domestiche acquistano importanza.',
        'Marte retrogrado nel tuo segno può renderti più impaziente, anche con chi ami. Se ti sorprendi a rispondere in modo brusco, chiediti se il fastidio riguarda davvero l’altra persona.',
      ],
      career: [
        'Mercurio entra il 13 gennaio nel tuo settore del lavoro, il Sole lo segue il 20 gennaio. Puoi migliorare i metodi, riordinare le liste, semplificare i processi: è il tuo terreno. Attento solo a non perderti nei dettagli, visto che Marte ti rallenta già.',
        'Urano resta tutto il mese retrogrado in Gemelli, nella tua casa della carriera. I cambiamenti professionali che si annunciavano hanno bisogno di altro tempo. Per i soldi il mese chiama rigore, non esperimenti.',
        'Saturno rimane per tutto gennaio in Ariete, nella tua ottava casa, quella del denaro condiviso e degli impegni. Se vuoi mettere ordine tra contratti, assicurazioni o spese comuni, parti da un quadro generale fatto con calma. Con numeri chiari le decisioni ti sembreranno poi più semplici.',
      ],
      wellbeing: [
        'La Luna piena del 22 gennaio cade nella tua dodicesima casa, quella del ritiro e dell’introspezione. Insieme a Marte retrogrado nel tuo segno, suggerisce di programmare delle pause questo mese. Concediti momenti tranquilli, senza schermi e senza liste di cose da fare. Il riposo non è un lusso, è parte del tuo piano.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Luna nuova in Capricorno', text: 'Un nuovo inizio per gioia e creatività. Che cosa ti piacerebbe tornare a fare solo per il gusto di farlo?' },
        { date: '2027-01-10', title: 'Marte diventa retrogrado nel tuo segno', text: 'Il tuo ritmo cambia. Individua i progetti che chiedono revisione invece di velocità.' },
        { date: '2027-01-13', title: 'Mercurio entra in Acquario', text: 'Il tuo pianeta guida nel settore del lavoro: mettere ordine ora ti viene facile.' },
        { date: '2027-01-22', title: 'Luna piena in Leone', text: 'Una giornata per la calma e l’introspezione. Ciò che lasci andare libera spazio.' },
        { date: '2027-01-25', title: 'La Luna nel tuo segno', text: 'Vedi più chiaramente ciò che conta per te. Una buona giornata per un bilancio personale.' },
      ],
    },
    libra: {
      description:
        'Oroscopo Bilancia gennaio 2027: Luna nuova in casa, Saturno nel settore di coppia, Sole nel settore del cuore dal 20. Amore, lavoro e giorni chiave.',
      teaser: 'Gennaio comincia tra le mura di casa e finisce con più leggerezza, quando il Sole entra nel settore del cuore il 20 gennaio.',
      overview: [
        'La Luna nuova in Capricorno del 7 gennaio cade nella tua casa di famiglia, radici e focolare. Cerchi un terreno solido per l’anno che inizia. Forse hai voglia di risistemare l’appartamento, chiarire vecchie questioni familiari o semplicemente passare più tempo nel posto in cui ti senti al sicuro.',
        'Da metà mese tutto si alleggerisce. Mercurio il 13 gennaio e il Sole il 20 gennaio entrano in Acquario, segno d’aria come il tuo, nella casa della gioia, dell’amore e della creatività. La seconda metà del mese ti porta più voglia di gioco, di incontri e di tutto ciò che rende il cuore più leggero.',
      ],
      love: [
        'Saturno resta tutto il mese in Ariete, il tuo segno opposto. Nella coppia la domanda è quella dell’impegno: che cosa sei pronto a portare insieme all’altro? Può sembrare serio, ma è così che nasce la fiducia. Dal 20 gennaio il Sole nel settore del cuore riporta calore e spontaneità.',
        'Venere, il tuo pianeta, entra il 7 gennaio in Sagittario, nella casa della comunicazione. Flirt via messaggio, lunghe chiacchierate e piccole gite possono creare una bella complicità.',
      ],
      career: [
        'Fino al 7 gennaio Venere è in Scorpione, nel settore del denaro e dell’autostima. Un buon momento per guardare dove vanno i tuoi soldi e se questo rispecchia i tuoi valori. Poi il dialogo prende il sopravvento: con Venere in Sagittario trattare con garbo e convinzione ti riesce naturale.',
        'La Luna piena del 22 gennaio in Leone illumina la tua casa delle reti e delle amicizie, dove Giove è retrogrado. Un vecchio contatto può tornare importante. Coltiva i rapporti senza aspettarti subito qualcosa in cambio.',
        'Urano retrogrado in Gemelli attraversa la tua casa degli studi e della visione del mondo. Un progetto che ti gira in testa da tempo ha bisogno di maturare ancora.',
      ],
      wellbeing: [
        'Marte procede all’indietro dal 10 gennaio nella tua dodicesima casa, quella del ritiro. Forse avverti un’inquietudine interiore senza una causa precisa. Muoverti all’aria aperta, una serata tranquilla o due parole con una persona fidata possono scioglierla. Non devi sempre bilanciare tutto.',
        'Con il Sole in Acquario dal 20 gennaio torna la voglia di cultura, musica e cose belle. Un concerto, un pomeriggio al museo o un progetto creativo possono darti proprio la leggerezza che forse ti è mancata nella prima parte del mese.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Luna nuova in Capricorno', text: 'La Luna nuova nella tua casa delle radici. Di che cosa hai bisogno per sentirti al riparo quest’anno?' },
        { date: '2027-01-13', title: 'Mercurio entra in Acquario', text: 'Idee creative e conversazioni giocose hanno il vento a favore.' },
        { date: '2027-01-20', title: 'Il Sole entra in Acquario', text: 'Iniziano quattro settimane di leggerezza in amore e nel tempo libero.' },
        { date: '2027-01-22', title: 'Luna piena in Leone', text: 'Le amicizie sono sotto i riflettori. Chi c’è per te, e per chi ci sei tu?' },
        { date: '2027-01-27', title: 'La Luna nel tuo segno', text: 'Una giornata per bellezza e armonia. Concediti ciò che ti rimette in equilibrio.' },
      ],
    },
    scorpio: {
      description:
        'Oroscopo Scorpione gennaio 2027: Venere lascia il tuo segno, Luna piena e Giove in decima casa, ultimo quarto il 29 gennaio. Amore, lavoro e soldi.',
      teaser: 'Venere saluta il tuo segno il 7 gennaio, e la Luna piena in Leone porta la carriera sotto i riflettori.',
      overview: [
        'Inizi l’anno con Venere nel tuo segno. Fino al 7 gennaio agisce come una luce calda: attiri, e gli altri cercano la tua vicinanza. Poi passa in Sagittario, nella tua casa del denaro e dell’autostima. Lo sguardo si sposta dal tuo magnetismo a una domanda: quanto vali, e che cosa ha valore per te?',
        'Il 22 gennaio la Luna piena si forma in Leone, nella tua decima casa, dove Giove è retrogrado da metà dicembre. Un progetto o un ruolo può toccare un culmine, oppure richiedere una valutazione onesta. Il 29 gennaio l’ultimo quarto nel tuo segno ti invita a tirare le somme.',
      ],
      love: [
        'I primi giorni di gennaio sono per te particolarmente teneri. Venere nel tuo segno rafforza la tua profondità e la tua capacità di intimità. Se vuoi dire qualcosa di importante, meglio farlo prima del 7 gennaio. Poi l’amore diventa più pratico: con Venere nel settore del denaro l’affetto passa dai gesti, dalla condivisione e dal prendersi cura l’uno dell’altra.',
        'Mercurio dal 13 gennaio e il Sole dal 20 gennaio si spostano nella tua casa della famiglia. I discorsi sulla convivenza, sulle origini o sui progetti per la casa acquistano peso.',
      ],
      career: [
        'La Luna piena del 22 gennaio è il tuo momento professionale del mese. Ciò che hai costruito negli ultimi sei mesi diventa visibile, con i suoi successi e le sue zone d’ombra. Con Giove retrogrado conviene guardare indietro: quali obiettivi ti somigliano ancora? Saturno in Ariete ti spinge a dare più struttura alla quotidianità lavorativa.',
        'Marte, uno dei tuoi due pianeti guida, diventa retrogrado il 10 gennaio nella casa delle reti. I progetti di squadra possono incepparsi. Chiarisci chi fa cosa prima che i malintesi mettano radici. Per i soldi Venere in Sagittario suggerisce scelte generose ma ponderate.',
      ],
      wellbeing: [
        'La Luna nuova del 7 gennaio cade nella tua casa della comunicazione e degli spostamenti brevi. Piccoli cambi nella giornata, un nuovo percorso per la passeggiata o un libro che ti mette alla prova possono darti energia fresca. Se a fine mese le emozioni si addensano, prenditi il tempo di riordinarle invece di soffocarle.',
        'Urano procede all’indietro in Gemelli, attraverso la tua ottava casa. Vecchie questioni di fiducia e controllo possono riaffiorare in sordina. Non devi risolverle subito; basta riconoscerle con onestà.',
      ],
      keyDays: [
        { date: '2027-01-02', title: 'La Luna nel tuo segno', text: 'Luna e Venere sono entrambe da te. Una bella giornata per la tenerezza e i discorsi profondi.' },
        { date: '2027-01-07', title: 'Venere entra in Sagittario', text: 'Venere lascia il tuo segno. Ora si parla di autostima e di ciò che conta davvero per te.' },
        { date: '2027-01-22', title: 'Luna piena in Leone', text: 'La carriera sotto i riflettori: celebra ciò che è riuscito e dai un nome a ciò che deve cambiare.' },
        { date: '2027-01-29', title: 'Ultimo quarto in Scorpione', text: 'La Luna nel tuo segno: lascia andare ciò che non vuoi portare nel nuovo anno.' },
      ],
    },
    sagittarius: {
      description:
        'Oroscopo Sagittario gennaio 2027: Venere nel tuo segno dal 7 gennaio, Luna nuova nella casa dei soldi, Marte retrogrado sul lavoro. Amore e giorni chiave.',
      teaser: 'Venere entra nel tuo segno il 7 gennaio e ti rende particolarmente magnetico per qualche settimana.',
      overview: [
        'Il 7 gennaio Venere entra nel tuo segno e ci resta fino a inizio febbraio. Un regalo per l’inizio dell’anno: trasmetti calore, apertura e voglia di vivere, e gli altri lo percepiscono. La sera stessa la Luna nuova si forma in Capricorno, nella tua casa del denaro, dei beni e dell’autostima. Gennaio unisce così il tuo fascino a una domanda: che cosa ti sostiene davvero?',
        'Giove, il tuo pianeta guida, resta retrogrado tutto il mese in Leone, nella casa dei viaggi, degli studi e della visione del mondo. Anche la Luna piena del 22 gennaio cade lì. Forse ripensi a un viaggio che progetti da tempo, o a una convinzione che è cambiata.',
      ],
      love: [
        'Con Venere nel tuo segno, gennaio è il tuo mese per l’amore. Puoi mostrare ciò che senti senza recitare una parte. In coppia porti aria fresca e ironia. Se sei single, sii curioso e accetta gli inviti, anche quelli insoliti. I giorni prima del 7 gennaio, mentre Venere è ancora in Scorpione, la tua dodicesima casa, sono piuttosto quieti e intimi, magari con un sentimento che per ora tieni per te.',
        'Urano resta tutto il mese retrogrado in Gemelli, il tuo segno opposto. I rapporti che sono cambiati molto di recente hanno bisogno di tempo per trovare la loro nuova forma. Lascia spazio a ciò che si sta ancora definendo.',
      ],
      career: [
        'Marte diventa retrogrado il 10 gennaio nella tua casa della carriera. I progetti possono slittare, le decisioni dall’alto farsi attendere. È frustrante quando vuoi andare avanti. Usa questo tempo per chiudere bene ciò che è rimasto a metà e consolidare la tua posizione.',
        'La Luna nuova in Capricorno ti invita a organizzare le finanze per l’anno. Dal 13 gennaio Mercurio passa nel settore della comunicazione, e trattative o richieste scorrono più lisce. Controlla comunque i numeri prima di dire di sì.',
        'Dal 20 gennaio anche il Sole è in Acquario, nella tua casa degli scambi. Strade brevi, telefonate e incontri improvvisati rendono più delle lunghe riunioni. Annota le idee prima che si perdano nella routine.',
      ],
      wellbeing: [
        'Saturno resta tutto il mese in Ariete, nella tua casa della gioia e della creatività. Forse il divertimento ti sembra un po’ un dovere in questo periodo. Concediti hobby senza ansia da prestazione. Un’attività fisica che ti piace e del tempo all’aperto ti aiutano a tenere acceso il fuoco interiore. Il 31 gennaio la Luna torna nel tuo segno: una bella chiusura per il mese.',
      ],
      keyDays: [
        { date: '2027-01-04', title: 'La Luna nel tuo segno', text: 'Una buona giornata per fare progetti e pregustare l’anno che comincia.' },
        { date: '2027-01-07', title: 'Venere entra in Sagittario', text: 'Venere nel tuo segno: il tuo fascino ha il vento a favore per qualche settimana.' },
        { date: '2027-01-10', title: 'Marte diventa retrogrado', text: 'Sul lavoro ora conviene rifinire più che correre avanti.' },
        { date: '2027-01-22', title: 'Luna piena in Leone', text: 'Voglia di partire e idee nuove: che cosa vorresti imparare o scoprire quest’anno?' },
      ],
    },
    capricorn: {
      description:
        'Oroscopo Capricorno gennaio 2027: Luna nuova nel tuo segno il 7 gennaio, Mercurio e Sole nella casa dei soldi. Amore, lavoro, denaro e giorni chiave.',
      teaser: 'La Luna nuova del 7 gennaio si forma nel tuo segno: il tuo capodanno personale.',
      overview: [
        'Per te l’anno comincia due volte: con il calendario e con la Luna nuova del 7 gennaio nel tuo segno. Il Sole resta da te fino al 20 gennaio, Mercurio fino al 13 gennaio. È il tuo capodanno personale. Quale intenzione vuoi portare in quest’anno, e da che cosa capirai di esserle fedele?',
        'Poi il baricentro scivola verso la casa del denaro e dell’autostima. Mercurio il 13 gennaio e il Sole il 20 gennaio entrano in Acquario. La seconda metà del mese è adatta a mettere ordine nelle finanze, rivedere le tariffe o prendere coscienza di quanto vale il tuo lavoro.',
      ],
      love: [
        'Fino al 7 gennaio Venere è in Scorpione, nella tua casa delle amicizie. Un’amicizia può diventare più vicina, oppure ti accorgi di quanto conti per te la tua cerchia. Poi Venere passa in Sagittario, nella dodicesima casa: l’amore si fa più discreto, intimo, forse un po’ segreto. Non tutto deve diventare pubblico subito.',
        'La Luna piena del 22 gennaio cade nella tua casa della fiducia e dei legami profondi. Parlare di sentimenti che di solito tieni sotto controllo può essere liberatorio.',
      ],
      career: [
        'Con la Luna nuova nel tuo segno hai molta forza per dare forma al tuo anno. Fissa obiettivi che ti somigliano, non quelli che gli altri si aspettano. Marte diventa retrogrado il 10 gennaio nella casa degli studi e dei viaggi. Corsi, piani di studio o trasferte di lavoro possono slittare. Chiediti se ti servono davvero prima di investirci tempo e soldi.',
        'Per il denaro la seconda metà del mese è favorevole. Con Mercurio in Acquario dal 13 gennaio puoi affrontare bene i discorsi su compensi o stipendio, a patto di conoscere i tuoi numeri. E la Luna piena del 22 gennaio mostra dove il denaro comune ha bisogno di accordi chiari.',
      ],
      wellbeing: [
        'Saturno, il tuo pianeta guida, resta tutto il mese in Ariete, nella tua casa della famiglia. Forse lì stai portando molte responsabilità. Fai in modo che il tuo rifugio resti davvero un rifugio. Un orario fisso per staccare e del tempo senza doveri ti aiutano a dosare le forze.',
        'Urano, retrogrado in Gemelli, tocca la tua casa della routine. Le abitudini che hai cambiato l’anno scorso possono essere riesaminate con calma: che cosa ha funzionato, e che cosa era solo un tentativo?',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Luna nuova in Capricorno', text: 'La Luna nuova nel tuo segno: scrivi la tua intenzione per l’anno, con parole tue.' },
        { date: '2027-01-10', title: 'Marte diventa retrogrado', text: 'Formazione e viaggi chiedono una revisione. Meglio verificare che prenotare.' },
        { date: '2027-01-13', title: 'Mercurio entra in Acquario', text: 'Le questioni di denaro passano in primo piano. Buon momento per un discorso chiaro sui numeri.' },
        { date: '2027-01-20', title: 'Il Sole entra in Acquario', text: 'Il Sole lascia il tuo segno. Ora conta ciò che vuoi costruire.' },
        { date: '2027-01-22', title: 'Luna piena in Leone', text: 'Emozioni profonde e fiducia sotto la luce. Lascia emergere ciò che di solito custodisci con cura.' },
      ],
    },
    aquarius: {
      description:
        'Oroscopo Acquario gennaio 2027: Mercurio dal 13 e Sole dal 20 gennaio nel tuo segno, Luna piena nel settore di coppia. Amore, lavoro e giorni chiave.',
      teaser: 'Mercurio entra nel tuo segno il 13 gennaio, il Sole il 20 gennaio: comincia la tua stagione.',
      overview: [
        'Per te gennaio ha due metà. Fino a metà mese Sole e Mercurio sono in Capricorno, nella casa del ritiro e dell’introspezione, e lì cade anche la Luna nuova del 7 gennaio. È un tempo silenzioso per raccogliere le forze, salutare il vecchio e accordarti dentro di te con il nuovo anno.',
        'Poi l’atmosfera si ribalta. Mercurio entra nel tuo segno il 13 gennaio, il Sole lo segue il 20 gennaio. Le tue idee alzano la voce, la tua presenza si fa più nitida. Plutone è già nel tuo segno e rende il processo più profondo: non si tratta solo di farti vedere, ma anche di trasformarti.',
      ],
      love: [
        'Venere entra in Sagittario il 7 gennaio, nella tua casa delle amicizie e delle reti. I nuovi contatti nascono con facilità, e da un incontro di gruppo può nascere qualcosa di personale. La Luna piena del 22 gennaio si forma in Leone, il tuo segno opposto, dove Giove è retrogrado. I rapporti sono sotto la luce: che cosa dai, che cosa ricevi, ed è giusto per entrambi?',
        'Se sei in coppia, un vecchio tema potrebbe tornare a galla. È l’occasione per risolverlo in modo diverso questa volta.',
      ],
      career: [
        'Fino al 7 gennaio Venere è in Scorpione, nella tua casa della carriera. Fascino e diplomazia ti aiutano nei primi giorni dell’anno. Dal 13 gennaio Mercurio è nel tuo segno: puoi presentare idee, proporre progetti e batterti per ciò che ti sta a cuore.',
        'Marte diventa retrogrado il 10 gennaio nella tua ottava casa, quella del denaro comune e degli impegni. Contratti, prestiti o spese condivise meritano un’attenzione particolare. Esamina i dettagli con calma invece di firmare sotto pressione.',
        'Saturno resta tutto il mese in Ariete, nella casa della comunicazione e dell’apprendimento. Ciò che dici ha peso. Scegli le parole con cura, soprattutto in mail e messaggi, e prenditi il tempo di approfondire una competenza che desideri coltivare da tempo.',
      ],
      wellbeing: [
        'La Luna nuova nella dodicesima casa ti invita a cominciare l’anno con calma. Sonno, silenzio e tempo per te nella prima metà del mese non sono una debolezza, ma una preparazione. Dal 20 gennaio l’energia ritorna. Usala per qualcosa che ti appassiona davvero.',
        'Urano, il tuo pianeta guida moderno, procede all’indietro in Gemelli, nella casa della gioia e della creatività. Progetti rimasti nel cassetto possono tornare a stuzzicarti, se li riprendi senza pressione.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Luna nuova in Capricorno', text: 'Un nuovo inizio a bassa voce: che cosa vuoi lasciarti alle spalle prima che inizi la tua stagione?' },
        { date: '2027-01-09', title: 'La Luna nel tuo segno', text: 'Una giornata per le tue idee. Annota ciò che ti viene in mente.' },
        { date: '2027-01-13', title: 'Mercurio entra in Acquario', text: 'Mercurio nel tuo segno: i pensieri si schiariscono, le parole vanno a segno.' },
        { date: '2027-01-20', title: 'Il Sole entra in Acquario', text: 'Comincia la tua stagione. È il momento di mostrarti per come sei.' },
        { date: '2027-01-22', title: 'Luna piena in Leone', text: 'Il tuo segno opposto è illuminato. I rapporti chiedono risposte sincere.' },
      ],
    },
    pisces: {
      description:
        'Oroscopo Pesci gennaio 2027: Venere nella casa della carriera dal 7 gennaio, Marte retrogrado nel segno opposto. Amore, lavoro, ritiro e giorni chiave.',
      teaser: 'Venere porta fascino nel tuo lavoro dal 7 gennaio, mentre Marte nel segno opposto mette alla prova i rapporti.',
      overview: [
        'La Luna nuova del 7 gennaio cade nella tua casa delle amicizie, della vita di gruppo e dei progetti futuri. Di quali persone vuoi circondarti quest’anno? Quale gruppo ti somiglia? La Luna nuova in Capricorno ti offre per questo uno sguardo sobrio ma benevolo.',
        'Lo stesso giorno Venere entra in Sagittario, nella casa della carriera, e ci resta fino a inizio febbraio. Dal 20 gennaio il Sole passa in Acquario, nella tua dodicesima casa: poco prima della tua stagione il mese si fa più quieto e riflessivo.',
      ],
      love: [
        'Marte diventa retrogrado il 10 gennaio in Vergine, il tuo segno opposto. Nei rapporti può portare attrito; forse tornano vecchi conflitti. Invece di ritirarti, puoi dire con calma ciò di cui hai bisogno. Marte retrogrado è un’occasione per riconoscere degli schemi, non un giudizio sulla relazione.',
        'Fino al 7 gennaio Venere è in Scorpione, segno d’acqua come il tuo, nella casa dei grandi orizzonti. I primi giorni dell’anno possono essere romantici e profondi, magari con qualcuno che ti regala un altro sguardo sul mondo.',
        'Dal 13 gennaio Mercurio si trova nella tua dodicesima casa. Certi sentimenti si scrivono più facilmente di quanto si dicano. Una lettera o un lungo messaggio possono mostrare ciò che ti sta a cuore.',
      ],
      career: [
        'Con Venere nella casa della carriera dal 7 gennaio, al lavoro risulti simpatico e convincente. Un buon mese per curare i rapporti con colleghi, clienti o responsabili. La Luna piena del 22 gennaio cade nel settore del lavoro quotidiano, dove Giove è retrogrado. Forse noti che certi modi di fare ti costano più energia di quanto dovrebbero.',
        'Per il denaro Saturno e Nettuno restano tutto il mese in Ariete, nella tua casa dei beni e delle entrate. Questo chiede chiarezza e ordine. Prendere i desideri per realtà ti aiuta meno di un onesto controllo dei conti.',
      ],
      wellbeing: [
        'Dal 13 gennaio con Mercurio e dal 20 gennaio con il Sole si attiva la tua dodicesima casa. Hai bisogno di più riposo del solito, e va benissimo così. Musica, acqua, ore creative o semplicemente tempo senza impegni ti aiutano a prepararti alla tua stagione. Come segno d’acqua senti spesso con forza gli umori altrui; questo mese fai attenzione a non sentirti responsabile di tutto ciò che accade intorno a te.',
        'Urano procede all’indietro in Gemelli, nella tua casa della famiglia. Se ti preoccupano cambiamenti domestici, lascia maturare le decisioni prima di collegarle ad altri progetti.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Venere entra in Sagittario', text: 'Venere nella casa della carriera: la gentilezza apre porte.' },
        { date: '2027-01-10', title: 'Marte diventa retrogrado', text: 'Marte nel tuo segno opposto: vecchi temi di coppia chiedono di essere guardati.' },
        { date: '2027-01-12', title: 'La Luna nel tuo segno', text: 'Una giornata in cui puoi fidarti della tua intuizione.' },
        { date: '2027-01-20', title: 'Il Sole entra in Acquario', text: 'Cominciano quattro settimane di ritiro. Concediti silenzio prima che arrivi la tua stagione.' },
        { date: '2027-01-22', title: 'Luna piena in Leone', text: 'Il tuo lavoro quotidiano è illuminato. Che cosa puoi semplificare?' },
      ],
    },
  },
}
