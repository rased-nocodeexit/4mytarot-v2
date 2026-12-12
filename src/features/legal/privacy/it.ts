import type { PrivacyExtra } from './types'

export const it: PrivacyExtra = {
  address: ['Sägeweg 9', '2545 Selzach', 'Svizzera'],
  enteredItems: [
    'Dati dell’account al momento della registrazione: indirizzo e-mail, nome visualizzato e la tua password (conservata solo come hash sicuro, mai in chiaro)',
    'Indirizzo e-mail per la newsletter o l’oroscopo del giorno, se ti iscrivi',
  ],
  legalBases: {
    title: 'Basi giuridiche',
    intro: 'Trattiamo i tuoi dati sulle seguenti basi giuridiche (art. 6, par. 1, GDPR):',
    items: [
      'Consenso (lett. a): cookie di analisi e di marketing, newsletter e oroscopo del giorno via e-mail. Puoi revocarlo in qualsiasi momento con effetto per il futuro.',
      'Contratto (lett. b): account utente, abbonamenti, acquisti e creazione delle tue interpretazioni.',
      'Obbligo legale (lett. c): conservazione dei documenti contabili e di pagamento.',
      'Legittimo interesse (lett. f): funzionamento sicuro e stabile del sito, protezione dagli abusi e log del server.',
    ],
    swiss: 'Per le persone in Svizzera si applica inoltre la legge federale sulla protezione dei dati (LPD).',
  },
  providers: [
    {
      name: 'Hosting – Hostinger International Ltd. (Cipro)',
      text: 'Il sito e il database sono ospitati su un server noleggiato in un data center situato nell’UE. Inviamo le e-mail direttamente da questo server, senza un servizio di invio esterno.',
    },
    {
      name: 'Pagamenti – Stripe Payments Europe Ltd. (Irlanda)',
      text: 'Stripe gestisce abbonamenti e acquisti. Inserisci i tuoi dati di pagamento (ad es. numero di carta, Google Pay o Apple Pay) direttamente su Stripe; noi riceviamo solo lo stato del pagamento, l’importo, la valuta e un ID cliente.',
    },
    {
      name: 'Testi generati con IA – Google (Gemini API), Google Ireland Ltd. / Google LLC',
      text: 'Per le interpretazioni personali e gli oroscopi inviamo le informazioni necessarie – la tua domanda, le carte estratte e, se li hai indicati, i tuoi dati di nascita – al servizio di IA che redige il testo. Il tuo nome e il tuo indirizzo e-mail non vengono trasmessi.',
    },
    {
      name: 'Analisi web – Google Tag Manager e Google Analytics 4, Google Ireland Ltd.',
      text: 'Solo con il tuo consenso ai cookie di analisi. Google Analytics 4 funziona esclusivamente tramite Google Tag Manager. Senza consenso è attivo il Google Consent Mode: non vengono impostati cookie di analisi e Google riceve solo segnali aggregati, senza cookie e senza identificativo.',
    },
    {
      name: 'Misurazione degli annunci in ChatGPT – OpenAI Measurement Pixel e Conversions API, OpenAI OpCo, LLC (Stati Uniti)',
      text: 'Solo con il tuo consenso ai cookie di marketing. Il pixel memorizza un identificativo casuale del browser (cookie __obref) e – se arrivi da noi tramite un annuncio in ChatGPT – l’identificativo del clic su quell’annuncio (__oppref). Se sottoscrivi un abbonamento, il tuo browser e il nostro server segnalano a OpenAI lo stesso evento con lo stesso ID evento (tipo di abbonamento, importo, valuta, URL della pagina e i due identificativi), in modo che venga conteggiato una sola volta. Non trasmettiamo né il tuo nome, né il tuo indirizzo e-mail, né il contenuto delle tue letture dei tarocchi. Senza consenso il pixel non viene caricato e il server non invia alcun evento.',
    },
    {
      name: 'Ricerca del luogo – Nominatim, OpenStreetMap Foundation (Regno Unito)',
      text: 'Se inserisci un luogo di nascita per l’ascendente o per il tuo profilo astrologico, il tuo browser invia il nome del luogo a Nominatim per determinarne le coordinate. In questo modo il servizio vede il tuo indirizzo IP.',
    },
    {
      name: 'Verifica della password – Pwned Passwords (Have I Been Pwned)',
      text: 'Quando imposti una password, verifichiamo se compare in violazioni di dati note. Vengono trasmessi solo i primi cinque caratteri di un valore hash, mai la password stessa.',
    },
  ],
  cookies: {
    categoriesTitle: 'Categorie di cookie',
    categories: [
      {
        name: 'Essenziali',
        text: 'Accesso e sessione, memorizzazione della tua scelta sui cookie (4mytarot_cookie_consent, 12 mesi) ed elaborazione dei pagamenti. Questi cookie sono sempre attivi.',
      },
      {
        name: 'Analisi',
        text: 'Google Analytics 4 tramite Google Tag Manager (cookie _ga e _ga_*, fino a 2 anni). Solo con il tuo consenso.',
      },
      {
        name: 'Marketing',
        text: 'OpenAI Measurement Pixel per gli annunci in ChatGPT (cookie __oppref e __obref) e la relativa Conversions API. Solo con il tuo consenso.',
      },
    ],
    consentText:
      'Alla tua prima visita ti chiediamo il consenso. Puoi modificare o revocare la tua scelta in qualsiasi momento tramite il link «Impostazioni cookie» nel piè di pagina; la revoca ha effetto per il futuro.',
  },
  transfers: {
    title: 'Trasferimenti verso paesi terzi',
    text: 'Alcuni fornitori (Google, Stripe, OpenAI) possono trasferire dati anche negli Stati Uniti. Tali trasferimenti si basano sul quadro UE-USA per la protezione dei dati personali (EU-US Data Privacy Framework) o sul quadro Svizzera-USA per la protezione dei dati personali (Swiss-US Data Privacy Framework), nella misura in cui il fornitore è certificato, nonché sulle clausole contrattuali standard della Commissione europea.',
  },
  retention: {
    title: 'Periodo di conservazione',
    items: [
      'Dati dell’account: finché non elimini il tuo account.',
      'Documenti contabili e di pagamento: 10 anni (obbligo legale di conservazione).',
      'Log del server: 14 giorni.',
      'La tua scelta sui cookie: 12 mesi.',
      'Newsletter e oroscopo del giorno: finché non annulli l’iscrizione.',
      'Richieste di contatto: per il tempo necessario a gestirle.',
    ],
  },
  complaintRight:
    'Diritto di proporre reclamo: puoi presentare un reclamo a un’autorità di protezione dei dati – in Svizzera all’Incaricato federale della protezione dei dati e della trasparenza (IFPDT), nell’UE all’autorità del tuo Paese di residenza.',
}
