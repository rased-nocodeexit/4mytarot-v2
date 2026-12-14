/**
 * Oroscopo 2027, Italian. Written natively for Italian readers (Italy, Ticino) from the same computed
 * sky and the same per-sign interpretation as the German edition (de-2027.ts), not translated word
 * for word. Informal "tu" throughout. Every dated statement below follows from the computed sky of
 * 2027 (src/features/astro/yearly/transits.ts, Zurich time = Italian time) and is checked in
 * src/features/astro/yearly/content.test.ts:
 *   Jupiter in Leo until 26 July, then in Virgo; retrograde until 13 April
 *   Saturn in Aries all year; retrograde 9 August – 24 December
 *   Mercury retrograde 9 February – 3 March (Pisces → Aquarius), 10 June – 4 July
 *     (Cancer → Gemini), 7 – 28 October (Scorpio → Libra); Venus never retrograde in 2027
 *   Mars retrograde 10 January – 1 April (Virgo → Leo); in Leo 21 February – 14 May
 *   Eclipses: 6 February annular (Aquarius), 21 February penumbral (Virgo),
 *     18 July penumbral (Capricorn), 2 August total (Leo), 17 August penumbral (Aquarius)
 * "Case" / "settori" are whole-sign solar houses counted from the sun sign, as in German.
 *
 * Editorial line: astrology as a mirror for reflection. No predictions of events, no health,
 * money or legal advice; "può", "invita a", never "accadrà".
 */
import type { YearlyTexts } from '../yearlyHoroscopeContent'

export const IT_2027: YearlyTexts = {
  year: 2027,
  published: new Date('2026-12-14T00:00:00Z'),
  modified: new Date('2026-12-14T00:00:00Z'),
  hubIntro:
    'Che sapore ha il 2027 per il tuo segno? Qui trovi, per tutti i 12 segni dello zodiaco, uno sguardo su amore, lavoro e soldi, sul primo e sul secondo semestre e sui periodi chiave dell’anno. Le date sono calcolate astronomicamente; l’interpretazione è un invito a riflettere, non una previsione.',
  hubOverview: [
    'Tre linee disegnano il cielo del 2027. Giove, il pianeta dell’espansione, resta in Leone fino al 26 luglio e poi passa in Vergine: la prima metà dell’anno invita a mostrarsi, la seconda a portare a termine le cose con cura. Saturno rimane in Ariete per tutto l’anno e chiede a ogni segno, a modo suo, di quali responsabilità vuole farsi carico.',
    'Le eclissi del 2027 cadono soprattutto sull’asse Leone–Acquario, con l’eclissi solare anulare del 6 febbraio e quella totale del 2 agosto come momenti culminanti. Per Leone e Acquario è un anno per fare il punto su se stessi; per Toro e Scorpione tocca il lavoro e la casa.',
    'Mercurio è retrogrado tre volte, Marte a inizio anno fino al 1° aprile. Venere invece resta diretta per tutto il 2027: sentimenti e relazioni non conoscono nessuna delle famose «retromarce». Quali di queste linee ti riguardano dipende dal settore del tuo tema in cui cadono, e ogni pagina dedicata al singolo segno lo mostra nel dettaglio.',
  ],
  signs: {
    aries: {
      description:
        'Oroscopo Ariete 2027: Saturno nel tuo segno per tutto l’anno. Amore, lavoro e soldi, i due semestri e le date chiave, calcolate con precisione.',
      summary: [
        'Nel 2027 Saturno resta nel tuo segno da gennaio a dicembre: è l’anno in cui lavori sulle tue fondamenta, mattone dopo mattone.',
        'Fino a fine luglio Giove in Leone porta leggerezza in amore, nel gioco e nei progetti creativi.',
        'Poi il tono si fa più pratico: dal 26 luglio al centro ci sono il lavoro di ogni giorno e le abitudini che ti sostengono.',
      ],
      love: [
        'In amore la prima metà dell’anno è la più facile. Fino al 26 luglio Giove attraversa la tua quinta casa, quella dell’innamoramento, del flirt e della gioia. Dal 13 aprile, quando torna diretto, ti viene spesso più naturale mostrare affetto senza filtri. Il tratto più bello cade tra il 20 aprile e il 14 maggio, con Venere nel tuo segno: un buon momento per farti vedere come sei davvero, non come pensi di dover essere.',
        'Saturno nel tuo segno ti rende più serio nei rapporti. Forse ti accorgi che le mezze misure non ti bastano più e che vuoi sapere a che punto sei. Una relazione può approfondirsi, se in coppia parlate di ciò che ciascuno è in grado di portare. Dal 7 al 28 ottobre Mercurio retrogrado entra nel tuo settore di coppia, e i malintesi diventano più probabili del solito. Meglio una domanda in più che una porta sbattuta.',
      ],
      career: [
        'Sul lavoro il 2027 non è un anno di scorciatoie. Saturno premia ciò che costruisci passo dopo passo e ti mostra dove hai preso su di te più del dovuto. A inizio anno Marte, il tuo pianeta guida, è retrogrado dal 10 gennaio al 1° aprile: i progetti si inceppano più facilmente e l’impazienza consuma più energia del solito. Usa queste settimane per chiudere ciò che è rimasto in sospeso invece di avviare cose nuove.',
        'Dal 26 luglio Giove entra nella tua sesta casa, quella del lavoro quotidiano. È un invito a migliorare i processi, ad accettare nuovi compiti o a cercare un ambiente in cui puoi dare di più. L’eclissi lunare di penombra del 18 luglio cade nella tua decima casa, quella di carriera e reputazione: un momento per fare un bilancio onesto di dove vuoi arrivare. Per i soldi Saturno suggerisce visione d’insieme più che rischio: quest’anno un budget chiaro ti lascia più libertà di un guadagno rapido.',
      ],
      firstHalf: [
        'L’anno parte con il freno tirato. Marte è retrogrado e Mercurio, dal 9 febbraio al 3 marzo, procede all’indietro nella tua dodicesima casa, quella del ritiro. In quelle settimane rallenta più di quanto ti verrebbe spontaneo. Ad aprile il nodo si scioglie: Marte torna diretto il 1° aprile, Giove il 13 aprile, e dal 20 aprile Venere è nel tuo segno. La primavera è la tua stagione più forte.',
        'Dal 10 giugno al 4 luglio Mercurio retrogrado si volge alla famiglia e alla casa. Possono tornare a galla vecchi discorsi con i parenti: un’occasione per chiarire, se ascolti prima di rispondere.',
      ],
      secondHalf: [
        'Con il passaggio di Giove in Vergine, il 26 luglio, l’attenzione si sposta dal piacere al lavoro. Dal 9 agosto al 24 dicembre Saturno è retrogrado nel tuo segno: un periodo per verificare se gli impegni presi in primavera ti somigliano ancora.',
        'Ottobre, con Mercurio retrogrado, mette alla prova rapporti e accordi. A fine anno, quando Saturno torna diretto, hai spesso più chiaro per che cosa vuoi spenderti nel 2028.',
      ],
    },
    taurus: {
      description:
        'Oroscopo Toro 2027: le eclissi muovono lavoro e casa, Venere entra nel tuo segno a maggio. Amore, carriera, soldi e tutte le date chiave dell’anno.',
      summary: [
        'Nel 2027 le eclissi agitano per te l’asse tra casa e carriera: dove vuoi mettere radici, e per che cosa vuoi essere riconosciuto?',
        'Fino a fine luglio Giove porta la tua attenzione su famiglia, abitazione e sicurezza interiore.',
        'Dal 26 luglio l’anno si fa più leggero e giocoso, perché Giove passa nel tuo settore dell’amore e del divertimento.',
      ],
      love: [
        'Il tuo anno sentimentale ha due volti. Nella prima metà conta meno il romanticismo e più il bisogno di protezione: Giove è nella tua quarta casa, e molti Toro investono ora in un nido comune o nella famiglia. Dal 14 maggio all’8 giugno Venere, il tuo pianeta, è nel tuo segno. Sono le settimane in cui irradi più calore e ti avvicini agli altri con più facilità.',
        'Dal 26 luglio Giove passa nella tua quinta casa. Più gioco, più flirt, più gioia condivisa, sia per chi è single sia per chi vive in coppia. Dal 7 al 28 ottobre Mercurio inizia la sua fase retrograda nel tuo settore di coppia. Se riaffiorano vecchi motivi di attrito, è l’occasione per affrontarli con più calma della prima volta.',
      ],
      career: [
        'Sul piano professionale due eclissi segnano il ritmo: quella solare anulare del 6 febbraio e quella lunare di penombra del 17 agosto, entrambe nella tua decima casa, quella di carriera e reputazione. Momenti così servono a chiederti se la strada che percorri è ancora la tua. Dal 9 febbraio al 3 marzo Mercurio retrogrado rientra proprio in questo settore: i piani nati a febbraio traggono vantaggio da una seconda lettura a marzo.',
        'Per i soldi Urano resta nella tua seconda casa e tiene in movimento le entrate. Dal 10 giugno al 4 luglio Mercurio retrogrado torna in questo campo: in quelle settimane controlla contratti, abbonamenti e spese prima di firmare. Saturno è nella tua dodicesima casa, e molto di ciò che fai nel 2027 avviene dietro le quinte. Non per questo è fatica sprecata.',
      ],
      firstHalf: [
        'I primi mesi ruotano intorno alla casa e alle origini. Marte è retrogrado dal 10 gennaio al 1° aprile e dal 21 febbraio si trova nella tua quarta casa: tensioni in famiglia o progetti legati all’abitare possono andare per le lunghe. Qui la pazienza rende più della pressione.',
        'L’eclissi del 6 febbraio porta in gioco il lavoro. Da metà maggio, quando Venere entra nel tuo segno, torni a sentirti a tuo agio nella tua pelle.',
      ],
      secondHalf: [
        'L’eclissi solare totale del 2 agosto cade nel tuo settore di casa e famiglia, appena una settimana dopo il passaggio di Giove in Vergine. Può essere il momento per segnare consapevolmente un nuovo inizio nella vita privata. Due settimane dopo, il 17 agosto, l’eclissi di Luna mostra come tutto questo si accorda con i tuoi obiettivi professionali.',
        'Dal 9 agosto al 24 dicembre Saturno è retrogrado nella tua casa del ritiro. Programma delle pause con intenzione. L’autunno è adatto a chiudere i conti con il passato, prima che negli anni a venire Saturno raggiunga il tuo segno.',
      ],
    },
    gemini: {
      description:
        'Oroscopo Gemelli 2027: Urano nel tuo segno, Giove prima negli scambi, poi tra casa e famiglia. Amore, lavoro, soldi e le date chiave dell’anno.',
      summary: [
        'Nel 2027 Urano resta nel tuo segno e tiene sveglio il tuo bisogno di libertà e di cambiamento.',
        'Fino al 26 luglio Giove ti sostiene in tutto ciò che ha a che fare con lo studio, la scrittura e lo scambio di idee.',
        'Nella seconda metà dell’anno la casa passa al centro della scena, e le domande su famiglia e radici si fanno più importanti.',
      ],
      love: [
        'Venere visita il tuo segno dall’8 giugno al 3 luglio, e proprio in queste settimane cade la fase retrograda di Mercurio, il tuo pianeta guida, che il 4 luglio torna diretto in Gemelli. Più che il flirt lampo, questo periodo favorisce gli incontri con persone che conosci già. Una conversazione che mancava da tempo ora può riuscire.',
        'Nel 2027 Saturno occupa la tua casa delle amicizie. Un’amicizia può trasformarsi piano piano in qualcosa di più, e i legami esistenti si rafforzano se coltivate una cerchia comune o un obiettivo condiviso. Urano nel tuo segno ti rende più indipendente: di’ apertamente quanto spazio ti serve, invece di prendere le distanze senza spiegazioni. Dal 7 al 28 ottobre Mercurio retrogrado rientra nel tuo settore dell’amore: utile per riconciliarsi, meno per le decisioni affrettate.',
      ],
      career: [
        'Fino al 26 luglio Giove attraversa la tua terza casa, quella della comunicazione. Corsi, testi, presentazioni e contatti rendono ora particolarmente bene. Saturno nel settore delle reti ti mostra su quali persone puoi contare a lungo termine. Dal 9 febbraio al 3 marzo Mercurio è retrogrado tra la tua decima e la tua nona casa, carriera e formazione: prenditi tempo per esami, candidature e contratti, e leggi due volte le clausole scritte in piccolo.',
        'Sul fronte dei soldi la retrogradazione del 10 giugno parte dalla tua seconda casa: le spese decise d’impulso a giugno potrebbero apparirti diverse a luglio. Dal 26 luglio Giove si attiva nel tuo settore di casa. Per alcuni Gemelli significa trovare nuove possibilità nel lavoro da casa o in un progetto di famiglia.',
      ],
      firstHalf: [
        'Marte è retrogrado dal 10 gennaio al 1° aprile e fino al 21 febbraio si trova nella tua casa delle radici: a inizio anno, tra le mura domestiche, qualcosa può scricchiolare. L’eclissi lunare di penombra nella notte del 21 febbraio cade nello stesso settore e indica che cosa, nella tua vita privata, ha bisogno di cura.',
        'Poi la primavera si apre a scambi, piccoli viaggi e studio. A giugno Venere e Mercurio retrogrado si incontrano nel tuo segno: un buon periodo per rimettere ordine dentro di te.',
      ],
      secondHalf: [
        'Dal 26 luglio Giove è in Vergine, in quadratura al tuo segno. Casa, famiglia o un trasloco possono prendersi più spazio del previsto, e può valere la pena concederglielo.',
        'A ottobre Mercurio torna retrogrado, questa volta tra il settore del lavoro quotidiano e quello dell’amore. Dal 9 agosto al 24 dicembre Saturno procede all’indietro nella casa delle amicizie: a fine anno vedi con più nitidezza quali legami restano.',
      ],
    },
    cancer: {
      description:
        'Oroscopo Cancro 2027: Saturno ti mette alla prova nel lavoro, Giove sostiene i tuoi soldi fino a luglio. Amore, carriera, i due semestri e le date.',
      summary: [
        'Nel 2027 Saturno ti chiede molto sul lavoro: per tutto l’anno è in quadratura al tuo segno, nella tua casa degli obiettivi e delle responsabilità.',
        'Fino al 26 luglio Giove rafforza le tue finanze e il senso del tuo valore.',
        'Luglio diventa il tuo punto di svolta personale, con Venere nel tuo segno e un’eclissi di Luna nel settore di coppia.',
      ],
      love: [
        'Il mese più importante per le tue relazioni è luglio. Dal 3 al 27 luglio Venere è nel tuo segno, e il 18 luglio un’eclissi lunare di penombra cade in Capricorno, il tuo segno opposto. Quanta vicinanza desideri, e quanta ne offri? In quei giorni la domanda può farsi nitida. Le coppie possono ridefinire i ruoli, e chi è single capisce che tipo di partner cerca davvero.',
        'Prima, dal 10 giugno al 4 luglio, Mercurio è retrogrado e parte proprio dal tuo segno. Intorno al tuo compleanno malintesi e messaggi in ritardo sono più probabili: non prenderli sul personale. Nel 2027 Saturno ti lascia poco tempo libero, e l’amore ha bisogno di appuntamenti fissi, altrimenti resta indietro. Dal 7 al 28 ottobre Mercurio riporta in superficie vecchi sentimenti o un amore del passato.',
      ],
      career: [
        'Saturno resta tutto l’anno nella tua decima casa, quella della carriera e delle responsabilità. Un ruolo più importante è possibile, ma di solito arriva con più lavoro e aspettative più precise. Conta meno la scalata veloce e più costruire una reputazione che regga nel tempo. Dal 9 agosto Saturno è retrogrado: fino al 24 dicembre verifichi quale ruolo vuoi davvero assumerti.',
        'Per i soldi la prima metà dell’anno ha il vento in poppa: fino al 26 luglio Giove è nella tua seconda casa. Anche Marte ci transita dal 21 febbraio al 14 maggio, retrogrado fino al 1° aprile, quindi occhio agli acquisti impulsivi e alle spese fatte per consolarti. L’eclissi solare totale del 2 agosto tocca anch’essa la casa del denaro: un buon momento per capire che cosa ti dà sicurezza e che cosa ne ha solo l’aspetto.',
      ],
      firstHalf: [
        'I primi mesi ruotano intorno a guadagni, beni e autostima. Giove è retrogrado fino al 13 aprile, e ciò che prepari prende slancio di solito da metà aprile. Dal 9 febbraio al 3 marzo Mercurio è retrogrado tra la tua nona e la tua ottava casa, studi e risorse condivise. Approfittane per chiarire le questioni aperte sul denaro che condividi con altri.',
        'A giugno Mercurio inizia la sua retrogradazione nel tuo segno. In quelle settimane ritagliati del tempo tutto per te.',
      ],
      secondHalf: [
        'Luglio concentra molto: Venere nel tuo segno, l’eclissi di Luna del 18 luglio e il passaggio di Giove in Vergine il 26 luglio. Da lì Giove si trova nella tua terza casa e sostiene studio, scrittura e dialoghi con fratelli, sorelle o vicini.',
        'In autunno Saturno è retrogrado nel settore della carriera, e a ottobre Mercurio torna indietro tra la casa dell’amore e quella delle radici. A fine anno vale la pena guardarsi alle spalle con calma: che cosa hai costruito nel 2027 sul piano professionale?',
      ],
    },
    leo: {
      description:
        'Oroscopo Leone 2027: Giove nel tuo segno fino a luglio, eclissi solare totale in Leone il 2 agosto. Amore, lavoro, soldi e le date da segnare.',
      summary: [
        'Il 2027 è per te un anno particolarmente intenso: Giove resta nel tuo segno fino al 26 luglio e il 2 agosto un’eclissi solare totale cade proprio in Leone.',
        'Al centro c’è chi vuoi essere e con chi percorrere questa strada, perché le eclissi toccano anche il tuo settore di coppia.',
        'Da fine luglio il tema dei soldi passa in primo piano, quando Giove entra nella tua seconda casa.',
      ],
      love: [
        'Nel 2027 le tue relazioni si muovono alla luce delle eclissi. Quella solare anulare del 6 febbraio e quella lunare di penombra del 17 agosto cadono in Acquario, il tuo segno opposto. Che tu ricominci da capo, scelga un legame stabile o riorganizzi una storia, quest’anno senti più nettamente del solito che cosa ti serve da chi ti sta accanto. Dal 9 febbraio al 3 marzo Mercurio retrogrado torna nel tuo settore di coppia: un chiarimento a febbraio lascia lì un segno duraturo.',
        'Dal 27 luglio al 20 agosto Venere è nel tuo segno, proprio nei giorni dell’eclissi totale. Appari magnetico e aperto. L’importante è mostrare anche ciò che ti rende vulnerabile, non solo quello che ti fa sembrare forte.',
      ],
      career: [
        'Giove nel tuo segno fino al 26 luglio dà slancio a tutto ciò che ti rende visibile: un nuovo ruolo, un progetto tutto tuo, un’apparizione in pubblico. Fino al 13 aprile è ancora retrogrado, e ciò che prepari nel primo trimestre può crescere dalla primavera. Dal 21 febbraio al 14 maggio anche Marte è in Leone, retrogrado fino al 1° aprile: può sembrare di accelerare con il freno a mano tirato. Meglio limare il piano che forzarlo.',
        'Dal 26 luglio Giove passa nella tua seconda casa. Entrate, beni e la percezione del tuo valore diventano centrali: è un buon momento per parlare di compensi o di stipendio. Saturno resta tutto l’anno nella tua nona casa, in trigono al tuo segno, e sostiene formazione, titoli di studio e contatti con l’estero, se resti costante.',
      ],
      firstHalf: [
        'La prima metà dell’anno è tua: Giove è nel tuo segno e dal 21 febbraio anche Marte. L’eclissi del 6 febbraio sposta lo sguardo sulle relazioni. Fino al 1° aprile Marte ti trattiene ancora; da aprile le cose si mettono in moto.',
        'Dal 10 giugno al 4 luglio Mercurio è retrogrado tra la tua dodicesima e l’undicesima casa, ritiro e amicizie. Prima dell’estate concediti una pausa vera.',
      ],
      secondHalf: [
        'A fine luglio Giove lascia il tuo segno, Venere ci entra il 27 luglio e il 2 agosto l’eclissi solare totale cade in Leone. Sono momenti adatti a segnare con consapevolezza una ripartenza. L’eclissi di Luna del 17 agosto chiede come questa ripartenza si concilia con le tue relazioni.',
        'L’autunno è più tranquillo. A ottobre Mercurio è retrogrado tra la casa delle radici e quella della comunicazione, e dal 9 agosto al 24 dicembre Saturno procede all’indietro. Entrambi invitano a digerire l’anno prima di progettare il prossimo.',
      ],
    },
    virgo: {
      description:
        'Oroscopo Vergine 2027: dal 26 luglio Giove entra nel tuo segno e apre un nuovo ciclo. Amore, lavoro, soldi, i due semestri e le date chiave.',
      summary: [
        'Il 2027 si divide per te in due metà: fino a fine luglio Giove in Leone prepara qualcosa in silenzio, dal 26 luglio è nel tuo segno.',
        'Comincia così un nuovo ciclo di crescita lungo dodici anni, che può darti più visibilità e più fiducia in te.',
        'A inizio anno, però, Marte e un’eclissi di Luna nel tuo segno chiedono pazienza verso te stesso.',
      ],
      love: [
        'Mercurio, il tuo pianeta guida, è retrogrado dal 9 febbraio al 3 marzo e comincia il suo moto all’indietro in Pesci, il tuo settore di coppia. L’eclissi lunare di penombra nella notte del 21 febbraio cade nel tuo segno. A febbraio può emergere dove, in una relazione, dai troppo o dici troppo poco: scomodo, ma chiarificatore.',
        'La stagione più bella per l’amore è la fine dell’estate. Dal 26 luglio Giove è nel tuo segno e dal 20 agosto al 14 settembre lo raggiunge Venere: puoi prenderti più spazio e mostrarti per ciò che sei. Nel 2027 Saturno sta nella tua ottava casa. Fiducia e intimità vanno conquistate, ma quando ci sono reggono ancora di più.',
      ],
      career: [
        'A inizio anno Marte è nel tuo segno ed è retrogrado dal 10 gennaio al 1° aprile. I progetti richiedono più tempo e l’irritazione verso te stesso consuma energia: usa questa fase per rivedere e correggere. Dal 14 maggio al 15 luglio Marte torna in Vergine, questa volta diretto, e puoi mettere in pratica ciò che è maturato in primavera. Dal 10 giugno al 4 luglio Mercurio retrogrado rientra nella tua decima casa: verifica gli accordi prima di impegnarti.',
        'Dal 26 luglio Giove nel tuo segno apre porte nuove: più visibilità, più fiducia, forse un ruolo diverso. Per i soldi Saturno si trova nel settore delle finanze condivise, dei prestiti e delle tasse, e lì fare ordine conviene. A ottobre la retrogradazione di Mercurio si conclude nella tua seconda casa: in quel periodo ricontrolla fatture e contratti.',
      ],
      firstHalf: [
        'I primi mesi hanno un tono più raccolto. Fino al 26 luglio Giove è nella tua dodicesima casa, quella del ritiro, e Marte è retrogrado. L’eclissi di Luna del 21 febbraio nel tuo segno può essere il momento giusto per lasciar andare qualcosa che ti stanca da tempo.',
        'Da metà maggio, con Marte nel tuo segno, l’energia ritorna. Ritmi chiari, giornate ben scandite e pause vere ti aiutano a sfruttarla al meglio.',
      ],
      secondHalf: [
        'Dal 26 luglio Giove è in Vergine, e questo dà il tono alla seconda metà dell’anno: ripartenza, nuovi progetti, più fiducia nelle tue capacità. Venere segue dal 20 agosto al 14 settembre.',
        'A ottobre Mercurio è retrogrado tra la tua terza casa e quella del denaro. Dal 9 agosto al 24 dicembre anche Saturno procede all’indietro: a fine anno vale la pena sistemare con calma finanze comuni e impegni presi.',
      ],
    },
    libra: {
      description:
        'Oroscopo Bilancia 2027: Saturno nel tuo settore di coppia per tutto l’anno. Amore, lavoro, soldi, i due semestri e le date chiave del 2027.',
      summary: [
        'Nel 2027 Saturno resta per tutto l’anno in Ariete, il tuo segno opposto, e fa delle relazioni il tema centrale dei tuoi dodici mesi.',
        'Fino a fine luglio Giove ti apre porte attraverso amicizie, squadre e reti di contatti.',
        'In autunno sei tu al centro, con Marte e Venere nel tuo segno e Mercurio che torna diretto il 28 ottobre.',
      ],
      love: [
        'Saturno nella tua settima casa chiede: su che cosa puoi contare nelle tue relazioni, e su che cosa possono contare gli altri con te? Per chi è in coppia il 2027 può essere un anno di impegno vero, per chi è single un anno in cui si chiarisce che cosa si cerca davvero. Dal 9 agosto al 24 dicembre Saturno è retrogrado: ciò che è stato concordato in primavera torna sul tavolo in autunno.',
        'Dal 15 luglio al 2 settembre Marte è nel tuo segno e ti rende più diretto nei desideri. Dal 14 settembre all’8 ottobre arriva Venere, il tuo pianeta guida: settimane particolarmente adatte alla vicinanza e alla riconciliazione. Dal 7 al 28 ottobre Mercurio è retrogrado e torna diretto proprio in Bilancia. In quel periodo affronta i malintesi apertamente, invece di limitarti a smussarli.',
      ],
      career: [
        'Fino al 26 luglio Giove è nella tua undicesima casa, in sestile al tuo segno. Colleghi, amici e reti ti portano più lontano delle battaglie in solitaria. Dal 10 giugno al 4 luglio Mercurio è retrogrado nella tua decima casa: piani e candidature hanno bisogno di un secondo giro. Con Saturno nel settore di coppia lo stesso vale per contratti e collaborazioni: negozia con precisione e metti i ruoli nero su bianco.',
        'Dal 26 luglio Giove passa nella tua dodicesima casa e molto lavoro si svolge lontano dai riflettori. Può essere un buon periodo per bozze e idee, per la formazione o per un progetto non ancora pubblico. Per i soldi la retrogradazione di Mercurio parte il 7 ottobre dalla tua seconda casa: a ottobre controlla con particolare attenzione spese e rendiconti.',
      ],
      firstHalf: [
        'La prima metà dell’anno è socievole. Giove rafforza amicizie e progetti comuni, e dal 13 aprile torna diretto. Dal 9 febbraio al 3 marzo Mercurio è retrogrado tra la tua sesta e la tua quinta casa, lavoro e amore: in quel periodo fissa per iscritto gli accordi in ufficio.',
        'Saturno in Ariete si fa sentire tutto il tempo. Le relazioni chiedono chiarezza, e alla lunga questo fa loro bene.',
      ],
      secondHalf: [
        'Da metà luglio l’anno si fa personale: Marte entra nel tuo segno il 15 luglio, e l’eclissi di Luna del 18 luglio cade nella tua quarta casa, quella di casa e famiglia. Poi Giove scivola nella tua dodicesima casa: concediti calma quando ne senti il bisogno.',
        'Settembre e ottobre appartengono a Venere e Mercurio nel tuo segno. Quando Saturno torna diretto il 24 dicembre, sai di solito con più precisione quali relazioni vuoi portare con te nel nuovo anno.',
      ],
    },
    scorpio: {
      description:
        'Oroscopo Scorpione 2027: Giove spinge la carriera fino a luglio, le eclissi muovono lavoro e casa. Amore, soldi, i due semestri e le date chiave.',
      summary: [
        'Nel 2027 Giove illumina i tuoi obiettivi professionali fino a fine luglio, e le eclissi tengono viva la tensione tra carriera e vita privata.',
        'Saturno chiede disciplina per tutto l’anno nella vita quotidiana: lavoro, routine e il modo in cui gestisci la tua energia.',
        'L’autunno diventa il tuo momento più alto, con Marte e Venere nel tuo segno.',
      ],
      love: [
        'Venere è nel tuo segno a inizio anno fino al 7 gennaio, e di nuovo dall’8 ottobre al 1° novembre. Marte la segue dal 2 settembre al 16 ottobre. L’autunno è quindi il periodo in cui senti e irradi più attrazione. Dal 7 al 28 ottobre Mercurio comincia la sua fase retrograda in Scorpione: possono farsi vivi vecchi temi o un amore passato. In quei giorni non decidere solo di pancia.',
        'Dal 9 febbraio al 3 marzo Mercurio è retrogrado tra la tua quinta e la tua quarta casa, amore e famiglia: i discorsi su come volete vivere insieme chiedono pazienza. Le eclissi del 6 febbraio e del 17 agosto cadono nel tuo settore di casa, e possono portare nella coppia domande sull’abitare e sulla famiglia.',
      ],
      career: [
        'Fino al 26 luglio Giove è nella tua decima casa, in quadratura al tuo segno. Offre occasioni di visibilità e di crescita, ma anche la tentazione di volere troppo tutto insieme. Anche l’eclissi solare totale del 2 agosto cade nel settore della carriera ed è adatta a scegliere con consapevolezza una direzione. Dal 26 luglio Giove passa nell’undicesima casa, dove reti e gruppi ti sostengono.',
        'Saturno resta tutto l’anno nella tua sesta casa e ti domanda se la tua quotidianità lavorativa è sostenibile nel tempo: pause, procedure, la quantità di cose che ti carichi addosso. Per i soldi Mercurio è retrogrado dal 10 giugno al 4 luglio nel settore delle finanze condivise: contratti, prestiti o spese comuni meritano allora un secondo controllo.',
      ],
      firstHalf: [
        'La prima metà dell’anno ha un’impronta professionale. Finché Giove è retrogrado, cioè fino al 13 aprile, molto matura in silenzio; in primavera può prendere forma. L’eclissi solare anulare del 6 febbraio cade nella tua casa delle radici: quanto è davvero accogliente il tuo rifugio quando il lavoro pretende tanto?',
        'Marte è retrogrado dal 10 gennaio al 1° aprile e si muove tra il settore delle reti e quello della carriera, così il lavoro di squadra può sembrare faticoso. Da aprile tutto scorre più facilmente.',
      ],
      secondHalf: [
        'Agosto, con l’eclissi solare totale del 2 agosto e quella lunare del 17 agosto, riporta la domanda su come si incastrano lavoro e vita privata. Poi tutto si fa più personale: Marte entra nel tuo segno il 2 settembre, Venere l’8 ottobre.',
        'Mercurio è retrogrado dal 7 al 28 ottobre: parte dal tuo segno e termina nella tua dodicesima casa. Dal 9 agosto al 24 dicembre Saturno procede all’indietro nel settore del lavoro quotidiano. Vivi il tardo autunno più come tempo per fare ordine che per ripartire a tutta velocità.',
      ],
    },
    sagittarius: {
      description:
        'Oroscopo Sagittario 2027: Giove, il tuo pianeta, apre nuovi orizzonti fino a luglio, poi tocca alla carriera. Amore, soldi, semestri e date chiave.',
      summary: [
        'Nel 2027 Giove, il tuo pianeta guida, resta fino al 26 luglio in trigono al tuo segno e apre orizzonti: viaggi, studio, nuovi punti di vista.',
        'Da fine luglio è la carriera a passare in primo piano, perché Giove entra nel tuo settore degli obiettivi e delle responsabilità.',
        'Per tutto l’anno Saturno rafforza ciò che ti sta a cuore, se sei disposto a prendere un impegno.',
      ],
      love: [
        'Nel 2027 Venere visita il tuo segno due volte: dal 7 gennaio al 3 febbraio e dal 1° al 25 novembre. Sono le settimane in cui ti avvicini agli altri con più naturalezza. Saturno occupa per tutto l’anno la tua quinta casa, quella dell’amore e della creatività. L’amore non diventa più pesante, ma più serio: ciò che coltivi cresce, ciò che lasci andare avanti per inerzia perde fascino.',
        'Urano resta in Gemelli, il tuo settore di coppia. Chi ti sta accanto ha bisogno di libertà, e forse anche tu. Dal 10 giugno al 4 luglio Mercurio retrogrado entra in questo settore: i discorsi su vicinanza e distanza riescono meglio se vi prendete tutto il tempo che serve.',
      ],
      career: [
        'Fino al 26 luglio Giove è nella tua nona casa: formazione, università, progetti con l’estero o scritti personali sono sotto una buona stella. L’eclissi lunare di penombra nella notte del 21 febbraio cade nel tuo settore professionale e mostra che cosa lì chiede di essere concluso. Marte è retrogrado dal 10 gennaio al 1° aprile, prima proprio nella tua decima casa: un progetto può fermarsi prima di ripartire.',
        'Dal 26 luglio Giove è in Vergine, nella tua decima casa. Può portare responsabilità, visibilità o un passo avanti nella carriera, spesso insieme a più lavoro. Per i soldi Mercurio inizia la retrogradazione il 10 giugno nel settore delle finanze condivise: verifica contratti e spese comuni prima di impegnarti.',
      ],
      firstHalf: [
        'L’anno si apre con Venere nel tuo segno e con Giove che ti mette voglia di novità. Dal 9 febbraio al 3 marzo Mercurio è retrogrado tra la tua casa delle radici e quella della comunicazione: i progetti di famiglia richiedono un secondo confronto.',
        'Da aprile Giove torna diretto, e un viaggio o un percorso di studio che rimandi da tempo può finalmente prendere forma.',
      ],
      secondHalf: [
        'A fine luglio Giove passa nel tuo settore professionale e la seconda metà dell’anno diventa più mirata. Dal 9 agosto al 24 dicembre Saturno è retrogrado nella casa dell’amore e della creatività: chiediti per che cosa vuoi davvero mettere in gioco il cuore.',
        'L’autunno ti dà molta energia: Marte è nel tuo segno dal 16 ottobre al 25 novembre, Venere dal 1° al 25 novembre. Mercurio è retrogrado dal 7 al 28 ottobre nella tua dodicesima casa. Concediti calma prima di partire a novembre.',
      ],
    },
    capricorn: {
      description:
        'Oroscopo Capricorno 2027: Saturno, il tuo pianeta, ti mette alla prova tra casa e famiglia. Amore, lavoro, soldi, i due semestri e le date chiave.',
      summary: [
        'Nel 2027 Saturno, il tuo pianeta guida, resta tutto l’anno in Ariete e porta al centro la casa, la famiglia e le tue fondamenta interiori.',
        'Fino a fine luglio, con Giove in Leone, i temi sono fiducia, intimità e denaro condiviso.',
        'Dal 26 luglio Giove in Vergine allarga il tuo sguardo verso viaggi, studio e nuove prospettive.',
      ],
      love: [
        'Nel 2027 Venere entra due volte nel tuo segno: dal 3 febbraio al 1° marzo e dal 25 novembre al 19 dicembre. In queste settimane ti riesce più facile mostrare ciò che provi. Fino al 26 luglio Giove attraversa la tua ottava casa: l’intimità può farsi più profonda, se trovi il coraggio di parlare di ciò che conta davvero per te.',
        'Il 18 luglio un’eclissi lunare di penombra cade nel tuo segno, mentre il Sole è in Cancro, il tuo settore di coppia. Intorno a quel giorno può emergere dove, in una relazione, il dare e il ricevere hanno perso equilibrio. Dal 10 giugno al 4 luglio Mercurio è retrogrado proprio in quel settore: in quelle settimane ascoltare conta più che avere ragione.',
      ],
      career: [
        'Saturno è nella tua quarta casa, in quadratura al tuo segno. Lavoro e vita privata si contendono il tuo tempo, e la domanda su dove ti senti a casa diventa più importante della prossima promozione. A ottobre la retrogradazione di Mercurio termina il 28 ottobre nella tua decima casa: i piani che rivedi in autunno risultano poi più solidi.',
        'Per i soldi il 2027 è un anno di riorganizzazione. Fino al 26 luglio Giove è nel settore delle finanze condivise, dei prestiti e delle eredità, e le eclissi del 6 febbraio e del 17 agosto cadono in Acquario, la tua seconda casa, dove si trova anche Plutone. Guarda da che cosa sei diventato dipendente e costruisciti un margine di manovra. Dal 9 febbraio al 3 marzo Mercurio retrogrado rientra in questo settore: le grandi scelte di denaro meritano sempre un secondo sguardo.',
      ],
      firstHalf: [
        'I primi mesi ruotano intorno ai soldi: l’eclissi del 6 febbraio, Mercurio retrogrado, Venere nel tuo segno fino al 1° marzo. Marte è retrogrado dal 10 gennaio al 1° aprile e si muove tra la tua nona e l’ottava casa, formazione e finanze comuni: gli investimenti in programma chiedono più tempo.',
        'A giugno e luglio le relazioni sono in primo piano, con Mercurio retrogrado nel tuo settore di coppia.',
      ],
      secondHalf: [
        'Dopo l’eclissi di Luna nel tuo segno del 18 luglio, Giove passa in Vergine il 26 luglio, in trigono al tuo segno. La seconda metà dell’anno si apre così a viaggi, studio e fiducia. Dal 9 agosto al 24 dicembre Saturno è retrogrado nella casa delle radici: un buon periodo per sistemare con pazienza le questioni familiari.',
        'A fine anno il movimento arriva nel tuo segno: Venere dal 25 novembre, e lo stesso giorno anche Marte. Entri nel 2028 con slancio.',
      ],
    },
    aquarius: {
      description:
        'Oroscopo Acquario 2027: due eclissi nel tuo segno, Giove nel settore di coppia fino a luglio. Amore, lavoro, soldi e tutte le date chiave dell’anno.',
      summary: [
        'Il 2027 è per te un anno per fare il punto: l’eclissi solare anulare del 6 febbraio e l’eclissi di Luna del 17 agosto cadono nel tuo segno.',
        'Fino al 26 luglio Giove si trova nel tuo segno opposto e fa di relazioni e collaborazioni il terreno fortunato dell’anno.',
        'La seconda metà dell’anno porta verso l’interno, verso fiducia, intimità e il modo di gestire le risorse comuni.',
      ],
      love: [
        'Fino al 26 luglio Giove è in Leone, nella tua settima casa. In questo periodo gli altri possono darti molto, e una relazione può crescere se ti apri. Intanto Marte è retrogrado dal 10 gennaio al 1° aprile e dal 21 febbraio si trova in Leone: in primavera possono riemergere conflitti di coppia che covavano da tempo.',
        'L’eclissi solare totale del 2 agosto cade nel tuo settore di coppia, l’eclissi di Luna del 17 agosto nel tuo segno. Quanto io serve al tuo noi, e quanto noi al tuo io? Venere è nel tuo segno dal 1° al 26 marzo e poi di nuovo dal 19 dicembre: due buoni momenti per farti vedere.',
      ],
      career: [
        'Saturno resta tutto l’anno nella tua terza casa, in sestile al tuo segno, e sostiene tutto ciò che richiede costanza di pensiero: corsi, testi, contratti. Dal 7 al 28 ottobre Mercurio è retrogrado tra la tua decima e la tua nona casa, carriera e formazione: verifica i piani professionali prima di metterli in pratica.',
        'Per i soldi Mercurio comincia la sua prima retrogradazione il 9 febbraio nella tua seconda casa e torna diretto il 3 marzo nel tuo segno: a febbraio entrate e uscite meritano un’occhiata attenta. Dal 26 luglio Giove è nella tua ottava casa: finanze comuni, denaro di coppia, investimenti. Lì può aprirsi qualcosa, se conosci bene le condizioni.',
      ],
      firstHalf: [
        'L’eclissi solare anulare del 6 febbraio nel tuo segno può avere il sapore di un nuovo via. Che cosa vuoi riorientare in te? A marzo segue Venere nel tuo segno. Fino al 1° aprile Marte retrogrado frena, da aprile tutto si fa più leggero.',
        'Dal 10 giugno al 4 luglio Mercurio è retrogrado tra la tua sesta e la tua quinta casa, lavoro e amore: lascia un po’ di margine nell’agenda di tutti i giorni.',
      ],
      secondHalf: [
        'Agosto è il mese più intenso del tuo anno: eclissi solare totale il 2 agosto nel settore di coppia, eclissi di Luna il 17 agosto nel tuo segno. Poi Giove è in Vergine, nella tua casa dell’intimità e della trasformazione, e la seconda metà dell’anno va in profondità.',
        'Dal 9 agosto al 24 dicembre Saturno è retrogrado nel tuo settore della comunicazione: chiudi gli accordi rimasti in sospeso. Dal 19 dicembre Venere torna nel tuo segno e ti accompagna con dolcezza nel nuovo anno.',
      ],
    },
    pisces: {
      description:
        'Oroscopo Pesci 2027: Saturno mette ordine nelle tue finanze, da luglio Giove entra nel tuo settore di coppia. Amore, lavoro, soldi e le date.',
      summary: [
        'Nel 2027 Saturno resta tutto l’anno in Ariete, nella tua casa del denaro e dell’autostima, e ti invita a costruire la tua sicurezza un passo alla volta.',
        'Fino al 26 luglio Giove sostiene il tuo lavoro quotidiano e le tue routine.',
        'Da lì in poi si trova in Vergine, il tuo segno opposto, e le relazioni diventano il campo più importante del tuo anno.',
      ],
      love: [
        'La seconda metà dell’anno è il tuo tempo delle relazioni: dal 26 luglio Giove è nella tua settima casa. Incontri, legami e collaborazioni acquistano più peso e spesso anche più calore. Il preludio arriva già con l’eclissi lunare di penombra nella notte del 21 febbraio in Vergine: a febbraio può farsi chiaro di che cosa hai bisogno in una relazione.',
        'Marte è in Vergine, il tuo segno opposto, fino al 21 febbraio e poi di nuovo dal 14 maggio al 15 luglio. In quei periodi possono nascere attriti, ma anche molta attrazione. Dal 26 marzo al 20 aprile Venere è nel tuo segno: il momento più dolce della prima metà dell’anno per lasciarti coccolare e coccolare a tua volta.',
      ],
      career: [
        'Fino al 26 luglio Giove è nella tua sesta casa, quella del lavoro e della vita di ogni giorno. Nuovi compiti, procedure migliori o un team più cordiale sono possibili, se li cerchi attivamente. Marte è retrogrado dal 10 gennaio al 1° aprile e termina proprio in questo settore: nel primo trimestre rivedere è più saggio che tirare dritto a ogni costo.',
        'Per i soldi Saturno in Ariete mostra quanta struttura ti fa bene: un budget, un piano di risparmio, prezzi chiari per il tuo lavoro. Resta lì tutto l’anno, retrogrado dal 9 agosto: fino al 24 dicembre hai tempo per rivedere le scelte finanziarie della primavera. Dal 7 al 28 ottobre Mercurio è retrogrado tra la tua nona e l’ottava casa, formazione e finanze condivise: in quel periodo leggi i contratti con attenzione.',
      ],
      firstHalf: [
        'L’anno comincia in tono riflessivo. Il 9 febbraio Mercurio diventa retrogrado nel tuo segno e fino al 3 marzo arretra nella tua dodicesima casa. Intorno al tuo compleanno conviene esaminare i progetti con calma invece di realizzarli subito. L’eclissi di Luna del 21 febbraio porta lo sguardo sulle tue relazioni.',
        'In primavera Venere entra nel tuo segno, e con Giove che ti sostiene nella quotidianità molte cose ti riescono più facili. Dal 10 giugno al 4 luglio Mercurio è retrogrado tra la casa dell’amore e quella della famiglia: vecchi sentimenti possono farsi sentire.',
      ],
      secondHalf: [
        'Dal 26 luglio Giove è in Vergine, e la seconda metà dell’anno appartiene ai tuoi legami: la coppia, le amicizie alla pari, le collaborazioni. Dal 9 agosto al 24 dicembre Saturno è retrogrado nel settore del denaro: rivedi con calma spese e impegni.',
        'Ottobre porta la terza retrogradazione di Mercurio. A fine anno, quando Saturno torna diretto, hai spesso una sensazione più chiara di ciò che ti dà davvero sicurezza.',
      ],
    },
  },
}
