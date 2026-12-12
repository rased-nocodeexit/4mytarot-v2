import type { PrivacyExtra } from './types'

export const fr: PrivacyExtra = {
  address: ['Sägeweg 9', '2545 Selzach', 'Suisse'],
  enteredItems: [
    'Données de compte lors de l’inscription : adresse e-mail, nom d’affichage et ton mot de passe (stocké uniquement sous forme de hash sécurisé, jamais en clair)',
    'Adresse e-mail pour la newsletter ou l’horoscope du jour, si tu t’y abonnes',
  ],
  legalBases: {
    title: 'Bases juridiques',
    intro: 'Nous traitons tes données sur les bases juridiques suivantes (art. 6, par. 1, RGPD) :',
    items: [
      'Consentement (let. a) : cookies de mesure d’audience et marketing, newsletter et horoscope du jour par e-mail. Tu peux le retirer à tout moment pour l’avenir.',
      'Contrat (let. b) : compte utilisateur, abonnements, achats et création de tes interprétations.',
      'Obligation légale (let. c) : conservation des pièces comptables et des justificatifs de paiement.',
      'Intérêt légitime (let. f) : exploitation sûre et stable du site, protection contre les abus et journaux du serveur.',
    ],
    swiss: 'Pour les personnes en Suisse, la loi fédérale sur la protection des données (LPD) s’applique en outre.',
  },
  providers: [
    {
      name: 'Hébergement – Hostinger International Ltd. (Chypre)',
      text: 'Le site et la base de données fonctionnent sur un serveur loué dans un centre de données situé dans l’UE. Nous envoyons nous-mêmes les e-mails depuis ce serveur, sans service d’envoi externe.',
    },
    {
      name: 'Paiements – Stripe Payments Europe Ltd. (Irlande)',
      text: 'Stripe traite les abonnements et les achats. Tu saisis tes données de paiement (p. ex. numéro de carte, Google Pay ou Apple Pay) directement chez Stripe ; nous ne recevons que le statut du paiement, le montant, la devise et un identifiant client.',
    },
    {
      name: 'Textes générés par IA – Google (Gemini API), Google Ireland Ltd. / Google LLC',
      text: 'Pour les interprétations personnalisées et les horoscopes, nous envoyons les informations nécessaires – ta question, les cartes tirées et, si tu les as indiquées, tes données de naissance – au service d’IA qui rédige le texte. Ton nom et ton adresse e-mail ne sont pas transmis.',
    },
    {
      name: 'Mesure d’audience – Google Tag Manager et Google Analytics 4, Google Ireland Ltd.',
      text: 'Uniquement si tu as consenti aux cookies de mesure d’audience. Google Analytics 4 fonctionne exclusivement via Google Tag Manager. Sans consentement, le Google Consent Mode est actif : aucun cookie de mesure d’audience n’est déposé et Google ne reçoit que des signaux agrégés, sans cookie et sans identifiant.',
    },
    {
      name: 'Mesure des annonces dans ChatGPT – OpenAI Measurement Pixel et Conversions API, OpenAI OpCo, LLC (États-Unis)',
      text: 'Uniquement si tu as consenti aux cookies marketing. Le pixel enregistre un identifiant de navigateur aléatoire (cookie __obref) et – si tu arrives chez nous via une annonce dans ChatGPT – l’identifiant de clic de cette annonce (__oppref). Si tu souscris un abonnement, ton navigateur et notre serveur signalent le même événement à OpenAI avec le même identifiant d’événement (type d’abonnement, montant, devise, URL de la page et les deux identifiants), afin qu’il ne soit compté qu’une seule fois. Nous ne transmettons ni ton nom, ni ton adresse e-mail, ni le contenu de tes tirages de tarot. Sans consentement, le pixel n’est pas chargé et aucun événement serveur n’est envoyé.',
    },
    {
      name: 'Recherche de lieu – Nominatim, OpenStreetMap Foundation (Royaume-Uni)',
      text: 'Si tu saisis un lieu de naissance pour l’ascendant ou ton profil astral, ton navigateur envoie le nom du lieu à Nominatim afin d’en déterminer les coordonnées. Le service voit alors ton adresse IP.',
    },
    {
      name: 'Vérification des mots de passe – Pwned Passwords (Have I Been Pwned)',
      text: 'Lorsque tu définis un mot de passe, nous vérifions s’il figure dans des fuites de données connues. Seuls les cinq premiers caractères d’une valeur de hachage (hash) sont transmis, jamais le mot de passe lui-même.',
    },
  ],
  cookies: {
    categoriesTitle: 'Catégories de cookies',
    categories: [
      {
        name: 'Essentiels',
        text: 'Connexion et session, enregistrement de ton choix en matière de cookies (4mytarot_cookie_consent, 12 mois) et traitement des paiements. Ces cookies sont toujours actifs.',
      },
      {
        name: 'Mesure d’audience',
        text: 'Google Analytics 4 via Google Tag Manager (cookies _ga et _ga_*, jusqu’à 2 ans). Uniquement avec ton consentement.',
      },
      {
        name: 'Marketing',
        text: 'OpenAI Measurement Pixel pour les annonces dans ChatGPT (cookies __oppref et __obref) et la Conversions API associée. Uniquement avec ton consentement.',
      },
    ],
    consentText:
      'Lors de ta première visite, nous te demandons ton consentement. Tu peux modifier ou retirer ton choix à tout moment via le lien « Paramètres des cookies » en pied de page ; le retrait vaut pour l’avenir.',
  },
  transfers: {
    title: 'Transferts vers des pays tiers',
    text: 'Certains prestataires (Google, Stripe, OpenAI) peuvent aussi transférer des données vers les États-Unis. Ces transferts reposent sur le cadre de protection des données UE–États-Unis (EU-US Data Privacy Framework) ou sur le cadre de protection des données Suisse–États-Unis (Swiss-US Data Privacy Framework), dans la mesure où le prestataire est certifié, ainsi que sur les clauses contractuelles types de la Commission européenne.',
  },
  retention: {
    title: 'Durée de conservation',
    items: [
      'Données de compte : jusqu’à ce que tu supprimes ton compte.',
      'Justificatifs de paiement et pièces comptables : 10 ans (obligation légale de conservation).',
      'Journaux du serveur : 14 jours.',
      'Ton choix en matière de cookies : 12 mois.',
      'Newsletter et horoscope du jour : jusqu’à ce que tu te désabonnes.',
      'Demandes de contact : aussi longtemps que nécessaire pour les traiter.',
    ],
  },
  complaintRight:
    'Droit de réclamation : tu peux introduire une réclamation auprès d’une autorité de protection des données – en Suisse auprès du Préposé fédéral à la protection des données et à la transparence (PFPDT), dans l’UE auprès de l’autorité de ton pays de résidence.',
}
