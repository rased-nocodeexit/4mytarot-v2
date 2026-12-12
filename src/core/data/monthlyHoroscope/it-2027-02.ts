/**
 * Oroscopo del mese, febbraio 2027, Italian. Written natively for Italian readers (Italy, Ticino)
 * from the same computed sky and the same key days as the German issue (de-2027-02.ts), not
 * translated word for word. Every dated statement follows from the computed sky of February 2027
 * (src/features/astro/monthly/sky.ts, Central European Time = Italian time) and is checked in
 * src/features/astro/monthly/content.test.ts:
 *   1° febbraio   Mercury moves from Aquarius into Pisces (02:26)
 *   3 febbraio    Venus moves from Sagittarius into Capricorn (15:30)
 *   6 febbraio    New Moon in Aquarius (16:56), an annular solar eclipse (17° Aquarius)
 *   8 febbraio    Uranus stations direct at 1° Gemini (13:23)
 *   9 febbraio    Mercury stations retrograde at 5° Pisces (18:35), until early March
 *   14 febbraio   First Quarter Moon in Taurus (Valentine's Day)
 *   18 febbraio   Mercury slips back into Aquarius (13:17); Sun enters Pisces (22:33)
 *   21 febbraio   Full Moon in Virgo (00:24) with a penumbral lunar eclipse (2° Virgo);
 *                 retrograde Mars moves from Virgo back into Leo (15:15)
 *   28 febbraio   Last Quarter Moon in Sagittarius
 *   all month: Mars retrograde (since January 10, until April 1), Jupiter retrograde in Leo
 *   (until April 13), Saturn and Neptune in Aries, Pluto in Aquarius.
 *   Eclipses: src/features/astro/yearly/transits.ts (eclipsesOfYear).
 *   Moon in the signs: Sagittarius 1–2, Capricorn 2–5, Aquarius 5–7, Pisces 7–10, Aries 10–12,
 *   Taurus 12–14, Gemini 14–16, Cancer 16–18, Leo 18–20, Virgo 20–22, Libra 22–25,
 *   Scorpio 25–27, Sagittarius 27–28.
 * "Case" / "settori" are whole-sign solar houses counted from the sun sign, as in German.
 *
 * Editorial line: astrology as a mirror for reflection. No predictions of events, no health,
 * money or legal advice; "può", "invita a", never "accadrà". Informal "tu".
 */
import type { MonthlyIssue } from './index'

export const IT_2027_02: MonthlyIssue = {
  key: '2027-02',
  year: 2027,
  month: 2,
  published: new Date('2026-12-12T00:00:00Z'),
  modified: new Date('2026-12-12T00:00:00Z'),
  hubIntro:
    'Che cosa porta febbraio 2027 al tuo segno? Per ognuno dei 12 segni trovi qui come il mese può farsi sentire in amore, nel lavoro e nei soldi, nel benessere, e quali giornate spiccano sulle altre. Le date sono calcolate astronomicamente; la lettura è uno specchio per i tuoi pensieri, non un pronostico.',
  hubOverview: [
    'Febbraio parte con due cambi di segno: il 1° febbraio Mercurio entra nei Pesci, il 3 febbraio Venere passa in Capricorno. Il 6 febbraio alle 16:56 arriva la Luna nuova in Acquario, che è anche un’eclissi solare anulare. In astrologia un’eclissi è una Luna nuova con il volume alzato: amicizie, libertà personale e progetti per il futuro pesano più che in un normale nuovo inizio.',
    'L’8 febbraio Urano torna diretto a 1° Gemelli, dopo cinque mesi di marcia indietro. Il giorno dopo, il 9 febbraio, Mercurio si ferma a 5° Pesci e comincia a retrocedere fino a inizio marzo. Il 18 febbraio scivola di nuovo in Acquario, e la sera dello stesso giorno il Sole entra nei Pesci. La seconda metà del mese si presta quindi a rivedere, chiedere chiarimenti e riprendere fili interrotti più che a firmare in fretta.',
    'A San Valentino, il 14 febbraio, il primo quarto di Luna cade in Toro, il segno del piacere e della costanza. Nella notte del 21 febbraio arriva la Luna piena in Vergine, accompagnata da un’eclissi lunare di penombra. Lo stesso giorno Marte, sempre retrogrado, rientra in Leone, dove anche Giove procede all’indietro. Coraggio ed espressione di sé chiedono fiato lungo. L’ultimo quarto in Sagittario del 28 febbraio chiude il mese con lo sguardo rivolto in avanti.',
  ],
  signs: {
    aries: {
      description:
        'Oroscopo Ariete febbraio 2027: Marte torna in Leone il 21 febbraio, eclissi nel settore delle amicizie, Venere in carriera. Amore, lavoro e giorni chiave.',
      teaser: 'Marte, il tuo pianeta guida, rientra il 21 febbraio nel settore del cuore, e l’eclissi del 6 febbraio rimescola le tue amicizie.',
      overview: [
        'Febbraio ti porta uno spostamento che avverti più dentro che fuori. Il 6 febbraio la Luna nuova in Acquario, che è anche un’eclissi solare anulare, cade nella tua undicesima casa: amici, gruppi e progetti per il domani. Forse ti accorgi che una cerchia in cui sei stato bene a lungo non ti somiglia più del tutto, oppure che una nuova comunità ti attira.',
        'Marte, il tuo pianeta guida, resta retrogrado ma il 21 febbraio lascia la Vergine e torna in Leone. L’attenzione passa così da doveri e organizzazione a gioia, amore e creatività. Ciò che avevi avviato lì in autunno può tornare sul tavolo. Saturno e Nettuno restano tutto il mese nel tuo segno e ti ricordano che tenacia e un’immagine chiara di te stesso vanno di pari passo.',
      ],
      love: [
        'In amore febbraio è un mese di ritorni. Dal 21 febbraio Marte attraversa all’indietro la tua quinta casa, dove Giove è retrogrado già da tempo. Una vecchia fiamma, un sogno di tempo condiviso o una passione che un tempo avevate in comune può riaffacciarsi. Valuta con calma se il sentimento appartiene all’oggi o è solo un bel ricordo.',
        'A San Valentino, il 14 febbraio, il primo quarto di Luna è in Toro, nel tuo settore dei valori e dei piaceri. Un regalo piccolo ma pensato dice più di un gesto plateale. Se sei single, chiediti prima che cosa cerchi davvero, e solo dopo accetta un appuntamento.',
      ],
      career: [
        'Il 3 febbraio Venere entra in Capricorno, nella tua casa della carriera, e ci resta per il resto del mese. Gentilezza e affidabilità ti aprono porte, soprattutto con chi ti dirige o con clienti importanti. Un colloquio sul tuo ruolo può andare meglio di quanto temi.',
        'Il 9 febbraio Mercurio diventa retrogrado nei Pesci, nella tua dodicesima casa. Questioni rimaste dietro le quinte si rifanno vive. Dal 18 febbraio torna in Acquario e tocca le tue reti di contatti: una conoscenza di vecchia data può tornare utile. La Luna piena in Vergine del 21 febbraio illumina la routine di lavoro. Per i soldi il primo quarto in Toro invita a un inventario sobrio.',
      ],
      wellbeing: [
        'Dal 18 febbraio il Sole è nei Pesci, nel tuo settore del ritiro. Per un segno di fuoco a volte sembra di girare a vuoto. Eppure proprio adesso stai raccogliendo forze per il mese del tuo compleanno. Concediti serate senza programma, dormi di più quando puoi e non lasciarti spingere dall’impazienza di Marte retrogrado.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venere entra in Capricorno', text: 'Fascino sul lavoro: una buona giornata per avvicinare chi può sostenerti.' },
        { date: '2027-02-06', title: 'Luna nuova in Acquario', text: 'L’eclissi solare cade nel tuo settore delle amicizie. Quali persone vuoi accanto a te quest’anno?' },
        { date: '2027-02-11', title: 'La Luna nel tuo segno', text: 'Senti con chiarezza la tua volontà. Mettila al servizio di una causa che ti sta a cuore.' },
        { date: '2027-02-21', title: 'Marte entra in Leone', text: 'Il tuo pianeta guida torna nel settore del cuore. I vecchi sentimenti meritano uno sguardo sincero.' },
      ],
    },
    taurus: {
      description:
        'Oroscopo Toro febbraio 2027: eclissi solare in decima casa, primo quarto nel tuo segno a San Valentino, Urano diretto. Amore, soldi e giorni chiave.',
      teaser: 'L’eclissi del 6 febbraio mette al centro la tua strada professionale, e a San Valentino il primo quarto di Luna è proprio nel tuo segno.',
      overview: [
        'Per te febbraio è il mese in cui la carriera può cambiare binario. La Luna nuova del 6 febbraio, un’eclissi solare anulare, cade nella tua decima casa, quella di percorso, reputazione e direzione. Una decisione che matura in te da un po’ può diventare più nitida. Non serve un salto enorme: a volte basta ammettere con te stesso dove vuoi arrivare davvero.',
        'L’8 febbraio Urano torna diretto in Gemelli, nella tua casa di entrate e beni. Cambiamenti legati al denaro rimasti fermi per mesi tornano a muoversi. Venere, il tuo pianeta, il 3 febbraio entra in Capricorno, un segno di terra come il tuo, e risveglia la voglia di orizzonti, di studio e magari di un viaggio programmato con giudizio.',
      ],
      love: [
        'Fino al 3 febbraio Venere è in Sagittario, nella tua ottava casa: i primi giorni appartengono alla vicinanza e alla fiducia. Poi l’amore si fa più ampio e curioso. Con Venere nella tua nona casa possono attrarti persone che la pensano diversamente o vengono da lontano. In coppia vi fa bene un progetto comune che guardi oltre la routine.',
        'Il 14 febbraio il primo quarto di Luna cade nel tuo segno: un San Valentino in cui senti bene che cosa ti piace. Marte procede all’indietro fino al 21 febbraio nel tuo settore del flirt e del romanticismo, quindi chi si è appena innamorato fa bene a prendersi tempo. La Luna piena in Vergine del 21 febbraio cade nello stesso settore e invita a festeggiare la gioia senza secondi fini.',
      ],
      career: [
        'L’eclissi nella tua casa della carriera ti domanda: il tuo lavoro corrisponde ancora a ciò che sai e vuoi fare? Dal 9 febbraio Mercurio retrocede nei Pesci, il tuo settore di team e reti. Gli accordi presi in gruppo meritano una seconda lettura. Dal 18 febbraio è di nuovo in Acquario, nella tua decima casa: una vecchia proposta o un colloquio con un responsabile può tornare d’attualità.',
        'Sul fronte dei soldi Urano porta spunti nuovi. Valuta con attenzione le idee per un’entrata extra invece di buttarti d’istinto. Saturno e Nettuno sono in Ariete, nella tua dodicesima casa: non ogni preoccupazione che spunta di notte regge alla luce del giorno.',
      ],
      wellbeing: [
        'Dal 18 febbraio il Sole è nei Pesci, nel tuo settore delle amicizie. Una serata con persone fidate può rigenerarti più di qualsiasi pausa in solitudine. Il 21 febbraio Marte entra in Leone, nella tua casa delle radici, dove l’atmosfera può farsi più vivace. Proteggi comunque la casa come luogo di riposo e rimanda i grandi lavori di ristrutturazione a quando Marte tornerà diretto.',
      ],
      keyDays: [
        { date: '2027-02-06', title: 'Luna nuova in Acquario', text: 'Eclissi solare nella tua casa della carriera: annota in che direzione vuoi crescere.' },
        { date: '2027-02-08', title: 'Urano torna diretto', text: 'Movimento sulle entrate. Le idee per guadagnare possono ricrescere, con un piano.' },
        { date: '2027-02-14', title: 'Primo quarto in Toro', text: 'La Luna nel tuo segno a San Valentino: regala a te e agli altri qualcosa di bello, con i tuoi tempi.' },
        { date: '2027-02-21', title: 'Luna piena in Vergine', text: 'Gioia e creatività in piena luce. Che cosa ti diverte senza dover essere utile?' },
      ],
    },
    gemini: {
      description:
        'Oroscopo Gemelli febbraio 2027: Urano torna diretto nel tuo segno, Mercurio retrogrado in decima casa, eclissi in nona. Amore, lavoro e giorni chiave.',
      teaser: 'L’8 febbraio Urano torna diretto nel tuo segno, un giorno prima che Mercurio, il tuo pianeta, ingrani la retromarcia nel settore della carriera.',
      overview: [
        'L’8 febbraio Urano torna diretto a 1° Gemelli. Dalla fine dell’estate procedeva all’indietro nel tuo segno, e molto di ciò che volevi cambiare in te in questo periodo è maturato più che realizzarsi. Ora può uscire allo scoperto. Forse osi uno stile nuovo, un atteggiamento diverso, o semplicemente una frase che tenevi per te da tempo.',
        'La Luna nuova del 6 febbraio, un’eclissi solare anulare in Acquario, cade nella tua nona casa, quella di studio, viaggi e visione del mondo. È una spinta forte a pensare oltre il tuo orizzonte. Un corso universitario, una lingua da imparare o un luogo che ti chiama possono prendere forma concreta in queste settimane.',
      ],
      love: [
        'Venere resta fino al 3 febbraio in Sagittario, il tuo segno opposto, e regala ai rapporti un avvio di mese caldo. Poi passa in Capricorno, nella tua ottava casa. L’amore si fa più serio e più profondo: conta la fiducia, conta ciò che condividete, e conta quanto lasci davvero avvicinare qualcuno.',
        'Il 28 febbraio l’ultimo quarto di Luna è in Sagittario, nel tuo settore di coppia. Un buon momento per fare ordine insieme: che cosa ha funzionato, che cosa vi pesa? Se sei single, forse noti che oggi guardi a qualità diverse rispetto al passato.',
      ],
      career: [
        'Mercurio, il tuo pianeta, il 1° febbraio entra nei Pesci, nella tua casa della carriera, e lì il 9 febbraio diventa retrogrado. Presentazioni, candidature e accordi con chi ti dirige chiedono doppia cura. Meglio inviare i messaggi importanti un po’ meno in fretta. Dal 18 febbraio Mercurio torna in Acquario, e da lì il periodo è adatto a rinfrescare conoscenze o pianificare una formazione.',
        'Lo stesso 18 febbraio il Sole entra nei Pesci e porta lo sguardo sul tuo percorso professionale: ciò che mostri adesso viene notato. Saturno in Ariete, nel tuo settore delle reti, premia i contatti coltivati con sincerità. Per i soldi conviene ricontrollare i contratti prima che Mercurio riprenda il moto diretto a inizio marzo.',
      ],
      wellbeing: [
        'Fino al 21 febbraio Marte procede all’indietro nella tua casa delle radici, e la Luna piena in Vergine illumina proprio questo settore. Tensioni in famiglia o disordine in casa possono costarti più energia del solito. Una stanza riordinata, una telefonata tranquilla con un parente o una domenica libera tra le tue mura possono farti bene. Poi Marte passa nel settore della comunicazione, e la mente torna vivace.',
      ],
      keyDays: [
        { date: '2027-02-08', title: 'Urano torna diretto', text: 'Urano nel tuo segno riprende slancio. Quale cambiamento vuoi mostrare adesso?' },
        { date: '2027-02-09', title: 'Mercurio diventa retrogrado', text: 'Il tuo pianeta nella casa della carriera: rileggi mail e documenti due volte prima di dire sì.' },
        { date: '2027-02-15', title: 'La Luna nel tuo segno', text: 'Una giornata piena di idee. Scrivile e scegline una da portare avanti.' },
        { date: '2027-02-21', title: 'Luna piena in Vergine', text: 'Casa e famiglia in piena luce: di che cosa ha bisogno il tuo rifugio per sostenerti di nuovo?' },
        { date: '2027-02-28', title: 'Ultimo quarto in Sagittario', text: 'Le relazioni alla prova. Un confronto aperto fa respirare entrambi.' },
      ],
    },
    cancer: {
      description:
        'Oroscopo Cancro febbraio 2027: Venere nel settore di coppia dal 3 febbraio, eclissi in ottava casa, Marte nei soldi. Amore, lavoro e giorni chiave.',
      teaser: 'Il 3 febbraio Venere entra nel tuo segno opposto e addolcisce i rapporti, mentre dal 21 febbraio Marte porta il denaro al centro della scena.',
      overview: [
        'Febbraio ti porta in profondità. La Luna nuova del 6 febbraio, che è anche un’eclissi solare anulare, cade nella tua ottava casa, quella dei legami, della fiducia e delle risorse condivise. Puoi chiederti su che cosa fai affidamento e che cosa forse trattieni da troppo tempo. Da segno d’acqua senti spesso questi processi prima di riuscire a dar loro un nome.',
        'Il 21 febbraio Marte, retrogrado, entra in Leone, nella tua casa del denaro e dell’autostima, dove anche Giove procede all’indietro. Spese, prezzi e il valore del tuo lavoro passano in primo piano. Dal 18 febbraio il Sole è nei Pesci, un segno d’acqua come il tuo, nel settore degli orizzonti lontani: verso fine mese l’umore si solleva in modo percepibile.',
      ],
      love: [
        'Il 3 febbraio Venere entra in Capricorno, il tuo segno opposto, e ci resta fino a fine mese. Per i rapporti è una delle fasi più belle dell’inverno. L’affetto si mostra nell’affidabilità: qualcuno che c’è quando ha promesso di esserci. In coppia potete parlare di progetti che vanno oltre il mese prossimo.',
        'Se sei single, potresti incontrare una persona più calma e matura dei tuoi soliti colpi di fulmine. Concedile una possibilità, anche se la scintilla non scatta subito. A San Valentino il primo quarto in Toro cade nel tuo settore delle amicizie: una serata con buoni amici può scaldarti quanto un appuntamento romantico.',
      ],
      career: [
        'Fino al 21 febbraio Marte retrocede in Vergine, il tuo settore della comunicazione e degli spostamenti brevi, e la Luna piena del 21 febbraio cade lì. Trattative, telefonate e accordi con vicini o fratelli possono andare per le lunghe. Resta cordiale, ma fermo. Saturno e Nettuno in Ariete, nella tua casa della carriera, chiedono obiettivi chiari anziché speranze vaghe.',
        'Per i soldi conta la metà del mese. Mercurio diventa retrogrado il 9 febbraio e dal 18 febbraio ripercorre la tua ottava casa. Prestiti, conti cointestati o questioni assicurative vanno letti con attenzione. Dal 21 febbraio Marte è nel tuo settore del denaro: gli acquisti fatti per frustrazione raramente ripagano.',
      ],
      wellbeing: [
        'L’ultimo quarto in Sagittario del 28 febbraio cade nel tuo settore della vita quotidiana e delle abitudini, e ti invita a lasciar andare una routine che non ti dà più nulla. L’8 febbraio Urano torna diretto nella tua dodicesima casa: un’inquietudine che non sai spiegarti può finalmente sciogliersi. Calore, un piatto di casa e una serata che finisce presto questo mese non sono debolezza, ma cura di te.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venere entra in Capricorno', text: 'Venere nel tuo settore di coppia: per qualche settimana i rapporti si fanno più quieti e più solidi.' },
        { date: '2027-02-06', title: 'Luna nuova in Acquario', text: 'Eclissi nella casa della fiducia: che cosa vuoi lasciar andare per respirare più libero?' },
        { date: '2027-02-17', title: 'La Luna nel tuo segno', text: 'Le tue emozioni sono chiare e forti. Un buon giorno per trattarti bene.' },
        { date: '2027-02-21', title: 'Marte entra in Leone', text: 'Soldi e autostima vengono avanti. Rifletti prima di spendere.' },
      ],
    },
    leo: {
      description:
        'Oroscopo Leone febbraio 2027: Marte torna nel tuo segno il 21 febbraio, eclissi solare nel settore di coppia, Giove retrogrado. Amore e lavoro del mese.',
      teaser: 'L’eclissi solare del 6 febbraio mette sotto i riflettori le tue relazioni, e il 21 febbraio Marte rientra nel tuo segno.',
      overview: [
        'Il 6 febbraio la Luna nuova cade in Acquario, il tuo segno opposto, ed è un’eclissi solare anulare. Per te è l’eclissi dei rapporti: coppia, amicizie strette e alleanze professionali. Forse senti più chiaramente del solito di che cosa hai bisogno da chi ti sta di fronte e che cosa vuoi metterci tu.',
        'Il 21 febbraio Marte, retrogrado, rientra nel tuo segno, dove anche Giove va all’indietro da dicembre. Due pianeti che frenano nel tuo stesso segno: può sembrare di guidare con il freno a mano tirato. Usa questo tempo per rifinire il modo in cui ti presenti invece di forzarlo. Ciò che prepari adesso porterà più lontano in primavera.',
      ],
      love: [
        'Con l’eclissi nel settore di coppia, febbraio non è un mese per le mezze misure. In una relazione può emergere un tema rimandato a lungo. Dal 18 febbraio Mercurio, retrogrado, torna in Acquario: una conversazione andata storta in passato ottiene una seconda occasione. Ascolta bene prima di rispondere.',
        'Fino al 3 febbraio Venere è in Sagittario, nel tuo settore del flirt e del gioco, e i primi giorni sono leggeri e giocosi. Poi passa in Capricorno, nella tua casa del lavoro quotidiano: l’affetto ora si mostra più nella disponibilità che nei grandi gesti. Il 28 febbraio l’ultimo quarto in Sagittario ti ricorda che anche il divertimento va coltivato.',
      ],
      career: [
        'Dal 3 febbraio Venere in Capricorno rende più piacevole la tua routine lavorativa. La collaborazione con colleghe e colleghi scorre meglio, e piccoli miglioramenti nel tuo modo di organizzarti danno frutti. A San Valentino il primo quarto in Toro cade nella tua casa della carriera: una buona giornata per far avanzare un progetto di un passo.',
        'Sui soldi conviene prudenza. Fino al 21 febbraio Marte retrocede in Vergine, la tua seconda casa, e la Luna piena nella notte del 21 febbraio la illumina. Un bilancio di entrate e uscite mostra dove sei più generoso di quanto ti convenga. Saturno in Ariete, nel tuo settore della formazione, consiglia uno studio accurato invece delle scorciatoie.',
      ],
      wellbeing: [
        'Marte e Giove retrogradi nel tuo segno possono renderti impaziente: forse vuoi più di quanto sia possibile ora. Un movimento che ti diverte aiuta a scaricare l’energia in eccesso senza che si rivolga contro di te o contro gli altri. Dal 18 febbraio il Sole, il tuo astro guida, è nei Pesci, nella tua ottava casa: allora anche le ore tranquille di riflessione fanno parte del tuo mese, quanto la tua luce.',
      ],
      keyDays: [
        { date: '2027-02-06', title: 'Luna nuova in Acquario', text: 'L’eclissi nel tuo segno opposto: che cosa desideri dalle persone al tuo fianco?' },
        { date: '2027-02-14', title: 'Primo quarto in Toro', text: 'Vento a favore nella carriera. Mostra a che cosa stai lavorando.' },
        { date: '2027-02-19', title: 'La Luna nel tuo segno', text: 'Risulti caloroso e presente. Ti fa bene una serata tra persone che ti vogliono bene.' },
        { date: '2027-02-21', title: 'Marte entra in Leone', text: 'Marte torna nel tuo segno. Fai un piano prima di lanciarti.' },
      ],
    },
    virgo: {
      description:
        'Oroscopo Vergine febbraio 2027: Luna piena ed eclissi lunare nel tuo segno il 21 febbraio, Mercurio retrogrado nel settore di coppia. Amore e lavoro.',
      teaser: 'Il 21 febbraio la Luna piena è nel tuo segno, con un’eclissi lunare, e lo stesso giorno Marte retrogrado lascia la Vergine.',
      overview: [
        'Nella notte del 21 febbraio la Luna piena è nel tuo segno, accompagnata da un’eclissi lunare di penombra. Per te è il culmine del mese. Una Luna piena nel proprio segno mostra che cosa hai realizzato negli ultimi mesi e dove pretendi troppo da te stesso. L’eclissi amplifica la domanda: che cosa vuoi fare diversamente per restare fedele a te?',
        'Lo stesso giorno Marte, retrogrado, lascia il tuo segno e torna in Leone, nella tua dodicesima casa. La pressione che ti pesava addosso dal tardo autunno si allenta. A maggio Marte tornerà a farti visita. Fino ad allora hai tempo per capire con calma dove vuoi davvero investire le tue forze.',
      ],
      love: [
        'Mercurio, il tuo pianeta, il 1° febbraio entra nei Pesci, il tuo segno opposto, e lì il 9 febbraio diventa retrogrado. Nei rapporti possono nascere fraintendimenti, o tornare un vecchio tema. Parla piano, fai domande e non dare per scontato il peggio. Dal 18 febbraio anche il Sole è nei Pesci e per quattro settimane mette al centro la persona che hai accanto.',
        'Il 3 febbraio Venere entra in Capricorno, nel tuo settore dell’amore e dei piaceri del cuore. Un segno di terra come il tuo: il romanticismo ora ha i piedi per terra ed è autentico. L’invito a una serata semplice e buona può valere più di un San Valentino programmato nei minimi dettagli.',
      ],
      career: [
        'La Luna nuova del 6 febbraio, un’eclissi solare anulare, cade nel tuo settore della routine e dell’organizzazione. Un metodo di lavoro che ti stanca da tempo chiede di essere sostituito. Forse si presenta un compito nuovo, o capisci che ti serve uno strumento che ti faccia risparmiare tempo. Qui contano più i piccoli ritocchi che una rivoluzione.',
        'L’8 febbraio Urano torna diretto in Gemelli, nella tua casa della carriera. I piani di cambiamento o per un nuovo ruolo, rimasti bloccati, tornano a muoversi. Con Mercurio retrogrado vale comunque la regola: contratti e impegni vanno verificati, non affrettati. Sul denaro Saturno in Ariete, nella tua ottava casa, chiede ordine negli impegni condivisi.',
      ],
      wellbeing: [
        'Una Luna piena nel tuo segno può renderti più sensibile del solito. Intorno al 21 febbraio aiuta non riempire troppo l’agenda. Prenditi tempo per ciò che ti calma: una lunga passeggiata, uno scaffale riordinato, un libro. Dal 21 febbraio, con Marte nella tua dodicesima casa, ti servono più sonno e più silenzio. Non è un passo indietro, è preparazione.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venere entra in Capricorno', text: 'Venere nel settore del cuore: gioia e romanticismo possono essere semplici e veri.' },
        { date: '2027-02-08', title: 'Urano torna diretto', text: 'I cambiamenti professionali ripartono. Metti le tue idee per iscritto.' },
        { date: '2027-02-09', title: 'Mercurio diventa retrogrado', text: 'Il tuo pianeta nel segno opposto: spiega una volta in più che cosa intendevi.' },
        { date: '2027-02-21', title: 'Luna piena in Vergine', text: 'Luna piena ed eclissi lunare nel tuo segno. Riconosci ciò che hai fatto e lascia andare ciò che ti prosciuga.' },
      ],
    },
    libra: {
      description:
        'Oroscopo Bilancia febbraio 2027: eclissi solare nel settore del cuore, Venere in casa dal 3 febbraio, Mercurio retrogrado nella routine. Amore e lavoro.',
      teaser: 'L’eclissi del 6 febbraio cade nel tuo settore dell’amore e della creatività, mentre Venere, il tuo pianeta, dal 3 febbraio abbellisce la tua casa.',
      overview: [
        'La Luna nuova del 6 febbraio per te è un nuovo inizio del cuore. Si tratta di un’eclissi solare anulare in Acquario, un segno d’aria come il tuo, e cade nella tua quinta casa: amore, gioco, creatività e tutto ciò che ti fa sentire vivo. Forse riscopri una passione, oppure senti di volerti concedere più gioia di quanta te ne sia permessa ultimamente.',
        'Venere, il tuo pianeta, il 3 febbraio entra in Capricorno, nel tuo settore della casa e della famiglia. Per il resto del mese le tue mura diventano il luogo in cui ricarichi le forze. Dal 18 febbraio il Sole è nei Pesci, nella tua casa del lavoro quotidiano, e la routine torna a chiedere più attenzione.',
      ],
      love: [
        'Con l’eclissi nel settore del cuore, un flirt, un innamoramento o un incontro creativo possono segnare il mese. Se sei single, puoi aprirti senza impegnarti subito. In coppia vale la pena provare insieme qualcosa di nuovo che faccia ridere tutti e due.',
        'Saturno e Nettuno restano tutto il mese in Ariete, il tuo segno opposto. I rapporti chiedono sincerità: dove idealizzi chi ami, e dove usi troppi riguardi? Venere in Capricorno offre una cornice calda a queste domande. Una serata accogliente in casa può diventare il momento più bello di San Valentino.',
      ],
      career: [
        'Dal 9 febbraio Mercurio retrocede nei Pesci, il tuo settore del lavoro quotidiano, e dal 18 febbraio torna in Acquario. Sul lavoro possono slittare scadenze, bloccarsi programmi o tornare compiti che credevi chiusi. Prevedi margini di tempo e annota ciò che è stato concordato.',
        'Il 21 febbraio Marte, retrogrado, entra in Leone, nella tua casa delle reti, dove anche Giove è retrogrado. I progetti di squadra chiedono pazienza, e un vecchio contatto può rifarsi vivo. Per i soldi il primo quarto in Toro del 14 febbraio invita a parlare delle spese comuni.',
      ],
      wellbeing: [
        'Fino al 21 febbraio Marte procede all’indietro nella tua dodicesima casa, e la Luna piena in Vergine cade lì lo stesso giorno. Nella prima metà del mese forse ti senti più stanco di quanto riesci a spiegarti. Serate tranquille, musica e tempo senza impegni ti aiutano a ritrovare il tuo equilibrio interiore. Dopo la Luna piena tutto si alleggerisce in modo evidente.',
        'L’ultimo quarto in Sagittario del 28 febbraio cade nel tuo settore della comunicazione. Una buona giornata per rispondere ai messaggi che rimandi da tempo.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venere entra in Capricorno', text: 'Il tuo pianeta si sposta nel settore della casa. Rendila bella prima di invitare qualcuno.' },
        { date: '2027-02-06', title: 'Luna nuova in Acquario', text: 'Eclissi solare nel tuo settore del cuore: che cosa vuoi tornare a fare con gioia?' },
        { date: '2027-02-18', title: 'Il Sole entra nei Pesci', text: 'La routine di lavoro passa in primo piano. Organizza la settimana prima che sia lei a organizzare te.' },
        { date: '2027-02-24', title: 'La Luna nel tuo segno', text: 'Una giornata di armonia e bellezza. Prendi una decisione che rimandi da tempo.' },
      ],
    },
    scorpio: {
      description:
        'Oroscopo Scorpione febbraio 2027: eclissi solare in casa, primo quarto nel settore di coppia a San Valentino, Marte in carriera. Amore e lavoro.',
      teaser: 'L’eclissi del 6 febbraio tocca la tua casa e le tue radici, e dal 21 febbraio Marte, tuo pianeta guida, è nella casa della carriera.',
      overview: [
        'La Luna nuova del 6 febbraio, un’eclissi solare anulare in Acquario, cade nella tua quarta casa: casa, famiglia, origini e la sensazione di essere arrivato da qualche parte. Anche Plutone, il tuo pianeta moderno, si trova lì. L’inizio del mese diventa così un tempo in cui riflettere sulle tue radici o su come vuoi abitare e vivere in futuro.',
        'Marte, il tuo pianeta classico, il 21 febbraio entra retrogrado in Leone, nella tua casa della carriera, dove anche Giove va all’indietro. I progetti professionali possono rallentare e le decisioni dall’alto farsi attendere. È un’occasione per consolidare la tua posizione invece di combattere all’esterno.',
      ],
      love: [
        'A San Valentino il primo quarto di Luna è in Toro, il tuo segno opposto e settore di coppia. La giornata invita a regalare a chi ami qualcosa che resta: tempo, attenzione, una parola sincera. Se sei single, forse senti di desiderare stabilità più che avventura.',
        'Il 1° febbraio Mercurio entra nei Pesci, nel tuo settore del romanticismo, e lì il 9 febbraio diventa retrogrado. Lettere d’amore mai spedite o un’infatuazione di un tempo possono tornarti in mente. Dal 18 febbraio anche il Sole è in questo settore: verso fine mese cresce la voglia di intimità e di gioco.',
      ],
      career: [
        'Il 3 febbraio Venere entra in Capricorno, nel tuo settore della comunicazione. Trattative, colloqui e richieste scritte ti riescono con un mix convincente di cortesia e chiarezza. Sfrutta la prima metà del mese, prima che Mercurio diventi retrogrado, per tutto ciò che richiede una firma.',
        'Dal 21 febbraio Marte è nella tua decima casa. Se sul lavoro qualcosa si inceppa, chiediti se stai lottando contro ciò che comunque non puoi cambiare. La Luna piena in Vergine del 21 febbraio cade nel tuo settore delle reti: un contatto può darti una prospettiva nuova sul tuo lavoro. Per i soldi l’ultimo quarto in Sagittario del 28 febbraio è una buona occasione per il bilancio del mese.',
      ],
      wellbeing: [
        'Saturno e Nettuno restano tutto il mese in Ariete, nel tuo settore della vita quotidiana e delle abitudini. Orari fissi per sonno, pasti e movimento ti danno più stabilità di quanto pensi. L’eclissi nella casa delle radici suggerisce che il tuo rifugio merita più attenzione: libera un angolo che sia solo tuo.',
        'L’8 febbraio Urano torna diretto in Gemelli, nella tua ottava casa. Le questioni di controllo e fiducia possono allora pesare meno.',
      ],
      keyDays: [
        { date: '2027-02-06', title: 'Luna nuova in Acquario', text: 'Eclissi nella tua casa delle radici: dove ti senti davvero al sicuro?' },
        { date: '2027-02-14', title: 'Primo quarto in Toro', text: 'San Valentino nel tuo segno opposto: dimostra affetto con la costanza.' },
        { date: '2027-02-21', title: 'Marte entra in Leone', text: 'Il tuo pianeta guida nella casa della carriera: meglio raccogliere forze che partire all’attacco.' },
        { date: '2027-02-26', title: 'La Luna nel tuo segno', text: 'L’intuito è affilato. Fidati di lui su una questione personale.' },
      ],
    },
    sagittarius: {
      description:
        'Oroscopo Sagittario febbraio 2027: Venere lascia il tuo segno il 3 febbraio, Luna piena in carriera, ultimo quarto nel tuo segno. Amore, lavoro, soldi.',
      teaser: 'Il 3 febbraio Venere passa nel tuo settore dei soldi, e la Luna piena del 21 febbraio mette in luce la tua direzione professionale.',
      overview: [
        'I primi giorni di febbraio portano ancora il segno di Venere nel tuo segno. Il 3 febbraio passa in Capricorno, nella tua casa del denaro, dei beni e dell’autostima. Lo sguardo si sposta così dal tuo fascino alla domanda su che cosa ti sostiene davvero. Meno glamour, forse, ma per il tuo anno potrebbe contare di più.',
        'La Luna nuova del 6 febbraio, un’eclissi solare anulare, cade nella tua terza casa, quella di comunicazione, apprendimento e vicinato. Idee nuove, un corso o un progetto in cui scrivi o parli in pubblico possono nascere qui. Giove, il tuo pianeta, resta retrogrado in Leone per tutto il mese, e dal 21 febbraio lo raggiunge Marte: i piani di viaggio e di studio maturano prima di partire.',
      ],
      love: [
        'L’8 febbraio Urano torna diretto in Gemelli, nel tuo settore di coppia. Una relazione che negli ultimi mesi è cambiata ritrova slancio. Se sei single, potresti incontrare qualcuno che ti sorprende. Dai spazio all’imprevisto senza perderti dentro.',
        'Mercurio e, dal 18 febbraio, il Sole sono nei Pesci, nella tua casa delle radici. Conversazioni sulla convivenza, sulla famiglia o su un posto tutto vostro acquistano peso. Con Mercurio retrogrado dal 9 febbraio conviene chiarire ciò che tra voi è rimasto in sospeso piuttosto che promettere cose nuove.',
      ],
      career: [
        'La Luna piena nella notte del 21 febbraio cade nella tua casa della carriera, accompagnata da un’eclissi lunare di penombra. Marte era in questo settore da fine novembre, retrogrado da gennaio, e lo lascia proprio quel giorno. Ciò che si inceppava sul lavoro diventa visibile: un progetto può arrivare a conclusione, oppure capisci che una direzione non fa più per te.',
        'Sui soldi Venere in Capricorno, dal 3 febbraio, porta calma e buon senso e ti aiuta a impostare un budget o a rinegoziare i prezzi. Saturno in Ariete, nel tuo settore della creatività, premia il lavoro che chiede pazienza, non i colpi di testa.',
      ],
      wellbeing: [
        'Il 28 febbraio l’ultimo quarto di Luna è nel tuo segno. Una chiusura tranquilla per un mese movimentato: lascia andare ciò che ti ha stancato e fai spazio alla primavera. Con Giove e Marte retrogradi in Leone la voglia di partire può farsi sentire. Una piccola fuga vicino a casa, un libro nuovo o una cena di cucina straniera possono già placare il tuo bisogno di spazio.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venere entra in Capricorno', text: 'Venere lascia il tuo segno. Ora conta ciò che ti dà sicurezza.' },
        { date: '2027-02-06', title: 'Luna nuova in Acquario', text: 'Eclissi nel tuo settore della comunicazione: quale idea vuoi portare nel mondo?' },
        { date: '2027-02-08', title: 'Urano torna diretto', text: 'Nelle relazioni torna il movimento. Resta curioso.' },
        { date: '2027-02-21', title: 'Luna piena in Vergine', text: 'La carriera in piena luce. Dai un nome a ciò che è riuscito e a ciò che deve cambiare.' },
        { date: '2027-02-28', title: 'Ultimo quarto in Sagittario', text: 'La Luna nel tuo segno: fai il bilancio e raccogli forze per il mese nuovo.' },
      ],
    },
    capricorn: {
      description:
        'Oroscopo Capricorno febbraio 2027: Venere nel tuo segno dal 3 febbraio, eclissi solare nel settore dei soldi, Mercurio retrogrado. Amore e giorni chiave.',
      teaser: 'Il 3 febbraio Venere entra nel tuo segno e ti rende particolarmente attraente per il resto del mese.',
      overview: [
        'Il 3 febbraio Venere entra nel tuo segno. Fino alla fine del mese appari più aperto, più caldo e più accessibile del solito, e gli altri se ne accorgono. Di rado un Capricorno mostra i sentimenti ad alta voce. Adesso ti riesce più facile non solo dare affetto e riconoscimento, ma anche accoglierli.',
        'Tre giorni dopo, il 6 febbraio, la Luna nuova cade in Acquario, nella tua casa del denaro e dell’autostima. È un’eclissi solare anulare, e quindi una spinta decisa a rimettere ordine nelle finanze. Forse ti accorgi di vendere il tuo lavoro sotto il suo valore, o che una spesa non rispecchia più le tue priorità.',
      ],
      love: [
        'Con Venere nel tuo segno, febbraio è il tuo mese per l’amore. Non devi fingere per piacere. In coppia puoi mostrare quanto l’altra persona conta per te. Se sei single, accetta gli inviti anche quando all’inizio ti sembrano insoliti.',
        'Il 14 febbraio il primo quarto di Luna è in Toro, nel tuo settore del romanticismo e dei piaceri del cuore. Per un segno di terra come il tuo è un San Valentino fatto di sentimento e di gusto: una buona cena, una passeggiata, un complimento sincero. Fino al 3 febbraio Venere è ancora in Sagittario, nella tua dodicesima casa, e i primi giorni sono piuttosto silenziosi e raccolti.',
      ],
      career: [
        'Il 1° febbraio Mercurio entra nei Pesci, nel tuo settore della comunicazione, e lì il 9 febbraio diventa retrogrado. Mail, telefonate, contratti: tutto ciò che passa per le parole merita doppia attenzione. Spesso un fraintendimento si risolve in fretta con una domanda in più. Dal 18 febbraio Mercurio ripercorre la tua casa del denaro: fatture aperte e vecchie offerte possono riaffiorare.',
        'La Luna piena in Vergine del 21 febbraio cade nel tuo settore della formazione e dei luoghi lontani. I piani per un corso o un viaggio possono allora assumere una forma chiara. L’8 febbraio Urano torna diretto nella tua casa del lavoro quotidiano: i metodi nuovi nella routine riprendono slancio.',
      ],
      wellbeing: [
        'Saturno, il tuo pianeta guida, resta tutto il mese in Ariete, nella tua casa delle radici. Lì le responsabilità rimangono grandi. Con Venere nel tuo segno, però, hai più leggerezza a disposizione. Concediti cose che ti piacciono e basta: un capo nuovo, fiori sul tavolo, una serata in cui non devi dimostrare nulla.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venere entra in Capricorno', text: 'Venere nel tuo segno: il tuo fascino ha il vento in poppa fino a fine mese.' },
        { date: '2027-02-06', title: 'Luna nuova in Acquario', text: 'Eclissi solare nel settore dei soldi: quanto vale il tuo tempo?' },
        { date: '2027-02-09', title: 'Mercurio diventa retrogrado', text: 'Scegli le parole con cura: rileggi i messaggi importanti prima di inviarli.' },
        { date: '2027-02-14', title: 'Primo quarto in Toro', text: 'San Valentino nel tuo settore del cuore: piacere e romanticismo meritano spazio.' },
        { date: '2027-02-21', title: 'Luna piena in Vergine', text: 'Voglia di partire e di imparare: quale traguardo vuoi davvero affrontare quest’anno?' },
      ],
    },
    aquarius: {
      description:
        'Oroscopo Acquario febbraio 2027: Luna nuova ed eclissi solare nel tuo segno il 6 febbraio, Urano diretto, Marte nel settore di coppia. Amore e lavoro.',
      teaser: 'Il 6 febbraio la Luna nuova è nel tuo segno, sotto forma di eclissi solare anulare: il tuo personale nuovo inizio dell’anno.',
      overview: [
        'Febbraio comincia per te con un colpo di gong. Il 6 febbraio la Luna nuova è nel tuo segno, ed è un’eclissi solare anulare. In astrologia è uno dei momenti più forti per un nuovo inizio personale. Quale versione di te vuoi vivere nei prossimi mesi? Non devi conoscere subito la risposta, ma vale la pena prendere sul serio la domanda.',
        'Due giorni dopo Urano, il tuo pianeta moderno, torna diretto in Gemelli, nel tuo settore della gioia e della creatività, e la voglia di progetti personali ritorna. Il 18 febbraio Mercurio, retrogrado, rientra nel tuo segno, e lo stesso giorno il Sole lascia l’Acquario. La seconda metà del mese è adatta a rielaborare i pensieri nati all’inizio.',
      ],
      love: [
        'Il 21 febbraio Marte, retrogrado, entra in Leone, il tuo segno opposto, dove anche Giove va all’indietro. Nei rapporti può nascere attrito: vecchi conflitti si rifanno vivi, o ti accorgi che volete andare avanti a velocità diverse. Invece di sfuggire, puoi dire apertamente di che cosa hai bisogno e ascoltare di che cosa ha bisogno l’altro.',
        'Dal 3 febbraio Venere è in Capricorno, nella tua dodicesima casa. I sentimenti ora crescono più in segreto. Un innamoramento silenzioso o un affetto che non vuoi ancora mostrare possono prendersi il loro tempo.',
      ],
      career: [
        'Il 1° febbraio Mercurio entra nei Pesci, nella tua casa del denaro, e lì il 9 febbraio diventa retrogrado. Fatture, stipendio e prezzi vanno controllati due volte. Dal 18 febbraio anche il Sole è in questo settore: la domanda su quanto vale il tuo lavoro acquista peso. Prepara con cura i colloqui sui soldi invece di trattare d’improvviso.',
        'La Luna piena del 21 febbraio cade nella tua ottava casa, quella del denaro condiviso e degli impegni. Un buon momento per mettere ordine nelle spese comuni o nei contratti aperti. Saturno in Ariete, nel tuo settore della comunicazione, chiede parole chiare anziché allusioni vaghe.',
      ],
      wellbeing: [
        'Un’eclissi nel proprio segno può scuotere. Forse intorno al 6 febbraio ti senti più irrequieto o più carico del solito. Concediti spazio per te: una passeggiata da solo, una notte di sonno lungo, una lista delle cose che vuoi cambiare. Plutone nel tuo segno rende il processo più profondo. Il cambiamento richiede tempo, e hai diritto di prendertelo.',
        'A San Valentino il primo quarto in Toro cade nella tua casa delle radici. Una serata tranquilla tra le tue mura può essere proprio ciò che ti serve.',
      ],
      keyDays: [
        { date: '2027-02-06', title: 'Luna nuova in Acquario', text: 'Eclissi solare nel tuo segno: scrivi che cosa vuoi cambiare di te quest’anno.' },
        { date: '2027-02-08', title: 'Urano torna diretto', text: 'Il tuo pianeta moderno riparte. I progetti creativi ritrovano slancio.' },
        { date: '2027-02-09', title: 'Mercurio diventa retrogrado', text: 'Le questioni di soldi chiedono pazienza. Controlla le cifre prima di dire sì.' },
        { date: '2027-02-18', title: 'Mercurio entra in Acquario', text: 'Mercurio torna nel tuo segno. Rivedi i piani fatti a inizio mese.' },
        { date: '2027-02-21', title: 'Marte entra in Leone', text: 'Marte nel tuo segno opposto: le relazioni chiedono sincerità e pazienza.' },
      ],
    },
    pisces: {
      description:
        'Oroscopo Pesci febbraio 2027: Mercurio retrogrado nel tuo segno, il Sole da te dal 18 febbraio, Luna piena nel settore di coppia. Amore e lavoro.',
      teaser: 'Il 9 febbraio Mercurio diventa retrogrado nel tuo segno, e il 18 febbraio con il Sole comincia la tua stagione.',
      overview: [
        'Il 1° febbraio Mercurio entra nel tuo segno, e il 9 febbraio si ferma a 5° Pesci per poi retrocedere. In queste settimane i pensieri girano spesso intorno a te: chi sei diventato, che cosa vuoi fare in modo diverso? Non è rimuginare, è un inventario onesto. Scrivi ciò che ti viene in mente.',
        'Il 18 febbraio il Sole entra nel tuo segno e comincia la tua stagione. Prima, il 6 febbraio, la Luna nuova in Acquario, un’eclissi solare anulare, cade nella tua dodicesima casa. La prima metà del mese è quindi un tempo di chiusure e congedi. Ciò che lasci andare consapevolmente adesso fa spazio a ciò che vuole arrivare con il mese del tuo compleanno.',
      ],
      love: [
        'Nella notte del 21 febbraio la Luna piena è in Vergine, il tuo segno opposto, accompagnata da un’eclissi lunare di penombra. Le relazioni sono in piena luce: che cosa dai, che cosa ricevi, e l’equilibrio regge ancora? Marte, in questo settore da fine novembre e retrogrado da gennaio, lo lascia proprio quel giorno. Gli attriti delle ultime settimane possono poi attenuarsi.',
        'Con Mercurio retrogrado nel tuo segno può capitare che tu dica qualcosa in modo diverso da come lo intendi. Meglio chiedere come è arrivato. Venere in Capricorno dal 3 febbraio, nel tuo settore delle amicizie, rende particolarmente preziosa la compagnia delle persone care.',
      ],
      career: [
        'Dal 3 febbraio Venere porta calore nelle tue reti. Contatti nati in gruppi, associazioni o tra gli amici possono rivelarsi utili sul lavoro. Il 21 febbraio Marte, retrogrado, entra in Leone, nel tuo settore della routine lavorativa, dove anche Giove è retrogrado. I ritmi sul lavoro possono rallentare. Sbriga ciò che è rimasto indietro prima di prenderti nuovi carichi.',
        'Sul fronte dei soldi Saturno e Nettuno sono in Ariete, nella tua seconda casa. Ordine e uno sguardo lucido sui numeri ti aiutano più della speranza. L’ultimo quarto in Sagittario del 28 febbraio cade nella tua casa della carriera ed è adatto a fare il punto sui tuoi obiettivi.',
      ],
      wellbeing: [
        'Dal 18 febbraio, con il Sole nel tuo segno, l’energia torna piano piano. Fino ad allora puoi prendertela con calma. Musica, acqua, pittura o semplicemente ore senza programma ti aiutano a ricaricare le batterie. L’8 febbraio Urano torna diretto nella tua casa delle radici: i cambiamenti in famiglia o nell’abitazione rimasti fermi tornano a scorrere.',
      ],
      keyDays: [
        { date: '2027-02-01', title: 'Mercurio entra nei Pesci', text: 'Mercurio nel tuo segno: i pensieri si fanno più ricchi di immagini, le parole più personali.' },
        { date: '2027-02-08', title: 'La Luna nel tuo segno', text: 'Una giornata in cui puoi fidarti del tuo sentire. Prenditi del tempo per te.' },
        { date: '2027-02-09', title: 'Mercurio diventa retrogrado', text: 'Mercurio torna indietro nel tuo segno. Verifica di aver detto davvero ciò che intendevi.' },
        { date: '2027-02-18', title: 'Il Sole entra nei Pesci', text: 'Comincia la tua stagione. Fatti vedere, anche se ti sembra ancora a bassa voce.' },
        { date: '2027-02-21', title: 'Luna piena in Vergine', text: 'Eclissi lunare nel tuo segno opposto: le relazioni chiedono un equilibrio onesto.' },
      ],
    },
  },
}
