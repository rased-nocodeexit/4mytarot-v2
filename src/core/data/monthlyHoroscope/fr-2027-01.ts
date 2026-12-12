/**
 * Horoscope du mois, janvier 2027, French. Written natively for French-speaking readers from the
 * same computed sky and the same key days as the German issue (de-2027-01.ts), not translated
 * word for word. Every dated statement follows from the computed sky of January 2027
 * (src/features/astro/monthly/sky.ts, Central European Time) and is checked in
 * src/features/astro/monthly/content.test.ts:
 *   7 janvier   Venus moves from Scorpio into Sagittarius (09:53); New Moon in Capricorn (21:25)
 *   10 janvier  Mars stations retrograde at 10° Virgo (14:01), until spring
 *   13 janvier  Mercury moves from Capricorn into Aquarius (07:06)
 *   15 janvier  First Quarter Moon in Aries
 *   20 janvier  Sun enters Aquarius (08:29)
 *   22 janvier  Full Moon in Leo (13:17)
 *   29 janvier  Last Quarter Moon in Scorpio
 *   all month: Jupiter retrograde in Leo (since mid-December), Uranus retrograde in Gemini,
 *   Saturn and Neptune in Aries, Pluto in Aquarius.
 *   Moon in the signs: Scorpio 1–3, Sagittarius 3–6, Capricorn 6–8, Aquarius 8–11, Pisces 11–13,
 *   Aries 13–16, Taurus 16–18, Gemini 18–20, Cancer 20–22, Leo 22–24, Virgo 24–26, Libra 26–28,
 *   Scorpio 28–31, Sagittarius from 31.
 * "Maisons" / "secteurs" are whole-sign solar houses counted from the sun sign, as in German.
 * French typography: a non-breaking space before « : ; ? ! », as everywhere on the site.
 *
 * Editorial line: astrology as a mirror for reflection. No predictions of events, no health,
 * money or legal advice; "peut", "invite à", never "va arriver". Informal "tu".
 */
import type { MonthlyIssue } from './index'

export const FR_2027_01: MonthlyIssue = {
  key: '2027-01',
  year: 2027,
  month: 1,
  published: new Date('2026-12-12T00:00:00Z'),
  modified: new Date('2026-12-12T00:00:00Z'),
  hubIntro:
    'Quelle couleur aura janvier 2027 pour ton signe ? Voici, pour les 12 signes du zodiaque, un horoscope du mois consacré à l’amour, au travail et à l’argent, à ton bien-être et aux dates clés. Les dates sont calculées astronomiquement ; l’interprétation est une invitation à réfléchir, pas une prédiction.',
  hubOverview: [
    'Janvier s’ouvre avec le Soleil en Capricorne, et le 7 janvier à 21h25 la nouvelle lune se forme dans ce même signe. C’est cohérent avec un début d’année : le Capricorne parle de structure, d’engagement et d’endurance. Le même jour, Vénus quitte le Scorpion pour le Sagittaire. En amour comme en amitié, l’atmosphère devient plus ouverte, plus curieuse, moins pesante.',
    'Le tournant le plus net arrive le 10 janvier : Mars s’immobilise à 10° Vierge puis repart en arrière, et restera rétrograde jusqu’au printemps. Quand Mars recule, les projets avancent souvent moins vite que prévu ; c’est le moment de vérifier ce qui est en cours plutôt que d’en lancer sans cesse de nouveaux. Jupiter est déjà rétrograde en Lion depuis la mi-décembre, tout comme Uranus en Gémeaux. Dans l’ensemble, le mois invite davantage au bilan qu’au départ en trombe.',
    'Dans la seconde quinzaine, le ciel bascule vers le Verseau : Mercure y entre le 13 janvier, le Soleil le 20 janvier. Échanges, idées et vie collective passent au premier plan. La pleine lune du 22 janvier en Lion fait contrepoids et pose une question simple : quelle place laisses-tu à toi-même et à ton cœur ? Avec le dernier quartier en Scorpion, le 29 janvier, le mois se termine sur une note plus feutrée.',
  ],
  signs: {
    aries: {
      description:
        'Horoscope Bélier janvier 2027 : Saturne dans ton signe, nouvelle lune en maison X, Mars rétrograde. Amour, travail, bien-être et dates clés du mois.',
      teaser: 'La nouvelle lune en Capricorne touche ta carrière, pendant que Mars, ton maître, passe en marche arrière dès le 10 janvier.',
      overview: [
        'Ton mois de janvier porte une double signature : la nouvelle lune du 7 janvier tombe dans ta maison X, celle de la carrière, des objectifs et de la réputation, et Saturne séjourne tout le mois dans ton propre signe. Les deux parlent de responsabilité. Il s’agit moins de foncer vers un résultat rapide que de décider honnêtement à quoi tu veux associer ton nom cette année.',
        'Ironie du ciel, ton maître Mars devient rétrograde le 10 janvier en Vierge, dans ton secteur du quotidien et des routines. Pour un signe qui aime démarrer au quart de tour, c’est une vraie leçon de patience. Tu sens peut-être le moteur tousser dès que tu veux tout faire en même temps. Le conseil du mois : remettre de l’ordre dans ton organisation avant d’accélérer.',
      ],
      love: [
        'Jusqu’au 7 janvier, Vénus traverse le Scorpion, ta maison de l’intimité et des liens profonds. Les premiers jours de l’année peuvent donc être intenses, avec des conversations qui vont plus loin que d’habitude. Ensuite, Vénus rejoint le Sagittaire, un signe de feu comme le tien : l’amour devient plus léger, plus aventureux, avec l’envie de projets à deux, de voyages ou de nouvelles idées. Célibataire, tu pourrais être attiré par des personnes venues d’un autre horizon.',
        'La pleine lune du 22 janvier en Lion éclaire ton secteur du flirt, du jeu et des coups de cœur. Comme Jupiter y est rétrograde, un ancien sentiment ou un enthousiasme oublié peut refaire surface. Regarde ce qui, là-dedans, est encore bien vivant aujourd’hui.',
      ],
      career: [
        'Côté travail, la nouvelle lune du 7 janvier est ton point de départ. Formule pour toi un objectif qui tienne encore debout quand l’euphorie des débuts sera retombée. Saturne dans ton signe récompense la constance plutôt que le coup d’éclat. Avec Mars rétrograde dans ton secteur du quotidien, mieux vaut boucler les dossiers en suspens avant d’accepter de nouvelles missions.',
        'À partir du 13 janvier, Mercure passe en Verseau, dans ta maison des réseaux et des amitiés. Une discussion d’équipe ou un contact issu d’un groupe peut faire germer une idée. Pour l’argent, le mois favorise la vue d’ensemble plutôt que les achats impulsifs.',
      ],
      wellbeing: [
        'Mars, c’est ton moteur intérieur ; quand il recule, ton énergie peut sembler bridée. Au lieu de lutter, essaie de découvrir quel rythme de journée te convient vraiment. Ce mois-ci, quelques petites habitudes régulières te portent mieux que les grands efforts ponctuels.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Nouvelle lune en Capricorne', text: 'La nouvelle lune dans ton secteur professionnel : une bonne soirée pour résumer ton objectif de l’année en une seule phrase.' },
        { date: '2027-01-10', title: 'Mars devient rétrograde', text: 'Ton maître se tourne vers l’intérieur. Regarde quelles tâches du quotidien demandent à être terminées d’abord.' },
        { date: '2027-01-15', title: 'Premier quartier en Bélier', text: 'La Lune est dans ton signe : tu sens plus nettement ce que tu veux et tu peux oser un premier pas.' },
        { date: '2027-01-22', title: 'Pleine lune en Lion', text: 'Joie, séduction et créativité sont dans la lumière. Offre-toi quelque chose qui te fait simplement plaisir.' },
      ],
    },
    taurus: {
      description:
        'Horoscope Taureau janvier 2027 : Vénus dans ton secteur du couple, Mercure et Soleil en maison X, pleine lune au foyer. Amour, travail, argent, dates.',
      teaser: 'Janvier t’emmène de l’horizon élargi de la nouvelle lune en Capricorne vers plus de visibilité professionnelle, quand Mercure et le Soleil passent en Verseau.',
      overview: [
        'La nouvelle lune en Capricorne du 7 janvier tombe dans ta maison IX, celle des études, des voyages et de la vision du monde. En signe de terre, tu te sens à l’aise avec cette énergie : on parle de projets solides, qui tiennent la route. Peut-être as-tu envie cette année d’apprendre quelque chose qui élargit ton horizon, ou de partir enfin vers un lieu qui t’attire depuis longtemps.',
        'Dans la seconde moitié du mois, le centre de gravité se déplace. Mercure entre le 13 janvier dans ta maison de la carrière, le Soleil le suit le 20 janvier. Te voilà plus visible, et les autres veulent savoir ce que tu prépares. En même temps, la pleine lune du 22 janvier en Lion te rappelle que ton foyer, lui aussi, réclame de l’attention.',
      ],
      love: [
        'Vénus, ta planète maîtresse, commence le mois en Scorpion, ton signe opposé et ton secteur du couple. Les premiers jours de janvier peuvent rendre les relations intenses ; une discussion franche sur les envies et les attentes de chacun peut rapprocher les cœurs. À partir du 7 janvier, Vénus file en Sagittaire, dans ta maison VIII : la confiance, l’intimité et ce que tu partages avec l’autre passent au centre.',
        'Mars avance à reculons dès le 10 janvier dans ton secteur du flirt et des plaisirs du cœur. Une histoire toute neuve demande peut-être un peu de patience. Et si tu es célibataire, une personne du passé pourrait revenir dans le paysage. Inutile de décider tout de suite si cela doit aller plus loin.',
      ],
      career: [
        'Dès le 13 janvier, Mercure se trouve en Verseau, dans ta maison X. C’est un bon moment pour présenter tes idées ou parler de ta trajectoire avec ta hiérarchie. À partir du 20 janvier, quand le Soleil s’y installe aussi, ton profil professionnel prend du poids. Montre ce sur quoi tu travailles au lieu d’espérer en silence que quelqu’un le remarque.',
        'Pour l’argent, jette un œil aux dépenses communes : Vénus en Sagittaire active ton secteur des ressources partagées. Mieux vaut clarifier tôt les questions en suspens, ce qui détend aussi la relation.',
      ],
      wellbeing: [
        'La pleine lune en Lion tombe dans ton secteur du foyer et de la famille, là où Jupiter est rétrograde. Tu rêves peut-être d’un refuge où personne n’attend rien de toi. Des soirées douillettes, une pièce bien rangée ou un long repas avec des proches peuvent te redonner une énergie étonnante ce mois-ci.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Vénus entre en Sagittaire', text: 'Ta planète maîtresse quitte ton signe opposé. Dans tes relations, la confiance compte désormais plus que l’équilibre.' },
        { date: '2027-01-13', title: 'Mercure entre en Verseau', text: 'Parler de tes projets professionnels devient plus facile. Prépare ce que tu veux dire.' },
        { date: '2027-01-17', title: 'La Lune dans ton signe', text: 'Une journée où tu sens bien ce qui te fait du bien. Garde-la un peu pour toi.' },
        { date: '2027-01-20', title: 'Le Soleil entre en Verseau', text: 'Pendant quatre semaines, ta carrière est sous les projecteurs. Pour quoi veux-tu être reconnu ?' },
        { date: '2027-01-22', title: 'Pleine lune en Lion', text: 'La maison et la famille demandent de l’attention. Une soirée chez toi peut valoir plus que n’importe quel agenda.' },
      ],
    },
    gemini: {
      description:
        'Horoscope Gémeaux janvier 2027 : Vénus dans ton secteur du couple, Mercure en Verseau dès le 13, Mars rétrograde au foyer. Amour, travail, dates clés.',
      teaser: 'Vénus entre dans ton signe opposé et réchauffe tes relations, tandis que Mars freine certains projets à la maison.',
      overview: [
        'Pour toi, l’année démarre avec une nouvelle lune dans ta maison VIII, celle de la confiance, des liens profonds et des ressources partagées. Le 7 janvier t’invite à observer sur qui tu t’appuies et qui s’appuie sur toi. Il est question de connexions profondes, pas de bavardage léger, et pour un signe d’air comme le tien, l’expérience peut se révéler passionnante.',
        'Ton maître Mercure entre le 13 janvier en Verseau, un signe d’air lui aussi, dans ta maison des études, des voyages et des grandes idées. À partir de là, les pensées circulent plus librement. Uranus reste tout le mois rétrograde dans ton propre signe : un changement qui t’accompagne depuis un moment se digère désormais plus qu’il ne s’accélère.',
      ],
      love: [
        'Le plus beau moment amoureux du mois : le 7 janvier, Vénus entre en Sagittaire, dans ton secteur du couple. Elle y reste jusqu’au début février et rend les rencontres plus faciles. Dans une relation, une chaleur nouvelle peut naître, surtout si tu proposes à l’autre quelque chose d’inédit. Célibataire, tu remarques peut-être que tu vas plus spontanément vers les autres.',
        'La pleine lune du 22 janvier en Lion éclaire ta maison de la communication. Une conversation qui flottait dans l’air depuis longtemps demande à avoir lieu. Dis ce que tu penses, et demande ce que l’autre entend vraiment.',
      ],
      career: [
        'Avec Mercure en Verseau à partir du 13 janvier, ton appétit de nouveauté grimpe : une formation, un cours, un projet à dimension internationale. Dès le 20 janvier, le Soleil rejoint lui aussi ce secteur. Vérifie toutefois quels plans tu veux vraiment mener à bien, car tu as souvent plus d’idées que de temps.',
        'Pour l’argent, la nouvelle lune en Capricorne oriente ton regard vers ce qui est commun : contrats, frais partagés, accords avec des associés. Un point lucide en début d’année peut t’épargner bien des tracas.',
        'Saturne reste tout le mois en Bélier, dans ton secteur des amitiés et des réseaux. Quelques contacts fiables valent désormais mieux qu’une foule de relations lâches. Demande-toi dans quels groupes tu veux vraiment t’investir, et où tu restes seulement par habitude.',
      ],
      wellbeing: [
        'Mars devient rétrograde en Vierge le 10 janvier, dans ta maison du foyer et de la famille. Des projets pour le logement peuvent prendre du retard, de vieilles tensions familiales refaire brièvement surface. Un coin tranquille t’aide à trier tes pensées. Repère le moment où ta tête déborde, et accorde-toi alors un vrai silence.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Vénus entre en Sagittaire', text: 'Vénus arrive dans ton signe opposé. Tes relations ont le vent en poupe pour quelques semaines.' },
        { date: '2027-01-10', title: 'Mars devient rétrograde', text: 'À la maison, tout ne suit pas le plan. Reporte les travaux plutôt que de les précipiter.' },
        { date: '2027-01-13', title: 'Mercure entre en Verseau', text: 'Ton maître en signe d’air : apprendre, lire et échanger te viennent particulièrement facilement.' },
        { date: '2027-01-19', title: 'La Lune dans ton signe', text: 'Curieux et bavard, tu es dans ton élément. Profite de la journée pour des rencontres qui t’inspirent.' },
        { date: '2027-01-22', title: 'Pleine lune en Lion', text: 'Un mot franc peut éclaircir ce qui restait longtemps non dit.' },
      ],
    },
    cancer: {
      description:
        'Horoscope Cancer janvier 2027 : nouvelle lune dans ton secteur du couple, pleine lune et Jupiter côté argent, Mars rétrograde. Amour, travail et dates.',
      teaser: 'La nouvelle lune dans ton signe opposé, le Capricorne, met tes relations au centre ; la pleine lune en Lion, tes finances.',
      overview: [
        'La nouvelle lune du 7 janvier se forme en Capricorne, ton signe opposé. Pour toi, c’est la nouvelle lune des relations : couple, amitiés proches, alliances professionnelles. Tu te demandes peut-être quels liens te portent et où tu donnes plus que tu ne reçois. Ce n’est pas une raison de trancher brutalement, mais un bon moment pour y voir clair.',
        'Deux semaines plus tard, le 22 janvier, la pleine lune brille en Lion, dans ta maison de l’argent et de l’estime de soi. Jupiter y est rétrograde depuis la mi-décembre. Les deux t’invitent à ne pas mesurer ta valeur seulement en chiffres, mais aussi à ce que tu donnes aux autres et à ce que tu t’accordes à toi-même.',
      ],
      love: [
        'Avec la nouvelle lune dans ton secteur du couple et Mercure qui y reste jusqu’au 13 janvier, les conversations à deux comptent particulièrement. Exprime ce que tu souhaites pour la nouvelle année, même si cela te coûte. Jusqu’au 7 janvier, Vénus est en Scorpion, dans ta maison des amours et du plaisir : les premiers jours de l’année ont une tonalité romantique.',
        'Ensuite, Vénus file en Sagittaire, dans ton secteur du travail quotidien. L’amour devient plus concret, mais pas moins précieux : petites attentions, routines partagées et soutien mutuel pèsent désormais plus lourd que les grandes déclarations.',
        'En toile de fond, Uranus recule à travers les Gémeaux, ta maison XII. Parfois surgissent des émotions que tu ne sais pas encore nommer. Laisse-leur du temps avant de les expliquer à l’autre ; souvent, c’est avec le recul seulement qu’on comprend ce qu’elles voulaient dire.',
      ],
      career: [
        'Saturne reste tout le mois en Bélier, dans ta maison de la carrière. Il te demande quelle responsabilité tu veux réellement porter. Quand Mars devient rétrograde le 10 janvier dans ton secteur de la communication, mails, accords et négociations peuvent traîner. Relis les contrats deux fois et prévois une marge dans ton agenda.',
        'Côté argent, la pleine lune du 22 janvier est un moment de bilan. Qu’as-tu gagné ces derniers mois, et à quoi l’as-tu dépensé ? Un regard clair t’aidera bien plus que l’inquiétude.',
      ],
      wellbeing: [
        'Mercure le 13 janvier, puis le Soleil le 20 janvier passent dans ta maison VIII, celle des transformations et des émotions profondes. Dans la seconde quinzaine, tu as peut-être besoin de plus de temps pour toi, pour digérer ce qui te remue. Un carnet, une promenade au bord de l’eau ou une conversation de confiance peuvent t’aider à te retrouver.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Nouvelle lune en Capricorne', text: 'La nouvelle lune dans ton secteur du couple : qu’attends-tu des personnes qui partagent ta route ?' },
        { date: '2027-01-10', title: 'Mars devient rétrograde', text: 'Les échanges et les trajets du quotidien peuvent s’étirer. La patience t’évite bien des agacements.' },
        { date: '2027-01-21', title: 'La Lune dans ton signe', text: 'Une journée où tu peux te fier à tes émotions. Écoute ton intuition.' },
        { date: '2027-01-22', title: 'Pleine lune en Lion', text: 'Bilan dans ta maison de l’argent : qu’est-ce qui a vraiment de la valeur pour toi ?' },
      ],
    },
    leo: {
      description:
        'Horoscope Lion janvier 2027 : pleine lune dans ton signe le 22 janvier, Jupiter rétrograde, Vénus côté séduction. Amour, travail, argent, dates clés.',
      teaser: 'La pleine lune du 22 janvier se lève dans ton propre signe, et Vénus illumine ta vie amoureuse.',
      overview: [
        'Ce mois de janvier t’appartient d’une façon particulière : le 22 janvier, la pleine lune se forme dans ton propre signe. Jupiter, la planète de l’expansion, est lui aussi en Lion et rétrograde depuis la mi-décembre. Le mois devient ainsi un temps de regard sur toi-même. Comment t’es-tu montré l’an dernier, et comment veux-tu être perçu désormais ?',
        'À partir du 20 janvier, le Soleil passe en Verseau, ton signe opposé. Le projecteur se déplace vers les autres : partenaires de cœur, associés, clients. La pleine lune relie ces deux pôles et interroge la place que tu prends et celle que tu laisses à ton entourage.',
      ],
      love: [
        'Le 7 janvier, Vénus entre en Sagittaire, dans ta maison du flirt, du jeu et des coups de cœur. Pour un signe de feu comme toi, c’est l’une des plus jolies configurations de l’hiver. Romantisme, fous rires et plans improvisés trouvent leur place. Célibataire, tu peux te montrer sans tout verrouiller d’emblée.',
        'Dès le 13 janvier, Mercure se trouve dans ton secteur du couple. Parler d’avenir commun, ou des petites habitudes qui t’agacent chez l’autre, devient plus simple. Écoute aussi bien que tu parles.',
      ],
      career: [
        'La nouvelle lune du 7 janvier tombe dans ta maison du travail quotidien et de l’organisation. Ce n’est pas un départ glamour, mais un départ utile : quelles routines t’aident, lesquelles te freinent ? De petites améliorations peuvent porter toute l’année.',
        'Mars devient rétrograde le 10 janvier dans ton secteur de l’argent. Gros achats ou négociation salariale demandent plus de préparation que d’ordinaire. Examine tes dépenses avec lucidité et ne te laisse pas pousser par l’impatience.',
        'À partir du 20 janvier, avec le Soleil dans ton secteur des partenariats, les collaborations profitent de ton ouverture. Un échange d’égal à égal avec une associée ou un client peut faire bouger plus de choses qu’une action en solo. Saturne en Bélier, dans ta maison des études, t’encourage à apprendre en profondeur plutôt qu’en vitesse.',
      ],
      wellbeing: [
        'Une pleine lune dans son propre signe peut chambouler. Autour du 22 janvier, tu te sens peut-être plus sensible, ou au contraire débordant d’énergie. Accorde-toi ces jours-là des moments où tu n’as pas besoin de briller. Même le Lion a besoin de repos pour garder sa chaleur.',
        'Jusqu’au 7 janvier, Vénus est en Scorpion, dans ta maison du foyer. Les premiers jours de l’année se prêtent à merveille pour embellir ton intérieur et recharger tes batteries avant que le mois ne s’anime.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Vénus entre en Sagittaire', text: 'Vénus en signe de feu : flirt, jeu et romantisme reçoivent un souffle neuf.' },
        { date: '2027-01-10', title: 'Mars devient rétrograde', text: 'Les questions d’argent demandent de la patience. Reporte les grosses dépenses si tu hésites.' },
        { date: '2027-01-20', title: 'Le Soleil entre en Verseau', text: 'Ton signe opposé est éclairé. Pendant quatre semaines, les relations passent au premier plan.' },
        { date: '2027-01-22', title: 'Pleine lune en Lion', text: 'La pleine lune dans ton signe : un moment pour fêter ce que tu as accompli et lâcher ce qui te rapetisse.' },
      ],
    },
    virgo: {
      description:
        'Horoscope Vierge janvier 2027 : Mars devient rétrograde dans ton signe le 10 janvier, nouvelle lune côté cœur. Amour, travail et dates clés du mois.',
      teaser: 'Mars devient rétrograde dans ton signe le 10 janvier et t’invite à retrouver ton propre tempo.',
      overview: [
        'Mars se trouve dans ton signe depuis fin novembre, et le 10 janvier il s’immobilise à 10° Vierge pour repartir ensuite en arrière. C’est pour toi le grand tournant du mois. L’énergie qui partait jusqu’ici vers l’extérieur se tourne vers l’intérieur. Tu remarques peut-être que des projets lancés avec beaucoup d’élan ont besoin d’être retravaillés.',
        'Dans le même temps, la nouvelle lune du 7 janvier en Capricorne, un signe de terre comme le tien, t’offre un nouveau départ chaleureux dans ta maison de la joie, de la créativité et de l’amour. Joli contraste : tandis que Mars te freine, la nouvelle lune t’encourage à t’offrir ce qui te rend simplement heureux.',
      ],
      love: [
        'Avec la nouvelle lune dans ton secteur du cœur, janvier peut se révéler plus romantique que tu ne l’imagines. Mercure, ton maître, s’y trouve aussi jusqu’au 13 janvier : des mots tendres, une lettre ou un compliment sincère peuvent faire beaucoup. Dès le 7 janvier, Vénus est en Sagittaire, dans ta maison du foyer ; les soirées à deux chez toi gagnent en importance.',
        'Mars rétrograde dans ton signe peut te rendre plus impatient, y compris avec les personnes que tu aimes. Si tu te surprends à réagir sèchement, demande-toi si l’agacement vise vraiment l’autre.',
      ],
      career: [
        'Mercure passe le 13 janvier dans ton secteur du travail, le Soleil suit le 20 janvier. Tu peux améliorer tes méthodes, ranger tes listes, simplifier les process : c’est ton terrain. Veille seulement à ne pas te perdre dans les détails, alors que Mars te ralentit déjà.',
        'Uranus reste tout le mois rétrograde en Gémeaux, dans ta maison de la carrière. Les changements professionnels qui se dessinaient ont encore besoin de temps. Pour l’argent, le mois appelle la rigueur, pas les expériences.',
        'Saturne demeure tout janvier en Bélier, dans ta maison VIII, celle de l’argent partagé et des engagements. Si tu veux mettre de l’ordre dans des contrats, des assurances ou des frais communs, commence par une vue d’ensemble au calme. Avec des chiffres clairs, les décisions te paraîtront plus simples ensuite.',
      ],
      wellbeing: [
        'La pleine lune du 22 janvier tombe dans ta maison XII, celle du retrait et de l’introspection. Combinée à Mars rétrograde dans ton signe, elle plaide pour des pauses programmées ce mois-ci. Offre-toi des moments calmes, sans écran ni liste de tâches. Le repos n’est pas un luxe, c’est une partie de ton plan.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Nouvelle lune en Capricorne', text: 'Un nouveau départ pour la joie et la créativité. Qu’aimerais-tu refaire juste pour le plaisir ?' },
        { date: '2027-01-10', title: 'Mars devient rétrograde dans ton signe', text: 'Ton rythme change. Repère les projets qui réclament une révision plutôt que de la vitesse.' },
        { date: '2027-01-13', title: 'Mercure entre en Verseau', text: 'Ton maître dans ton secteur du travail : faire de l’ordre devient facile.' },
        { date: '2027-01-22', title: 'Pleine lune en Lion', text: 'Une journée pour le calme et l’introspection. Ce que tu lâches libère de la place.' },
        { date: '2027-01-25', title: 'La Lune dans ton signe', text: 'Tu vois plus clairement ce qui compte pour toi. Un bon jour pour un bilan personnel.' },
      ],
    },
    libra: {
      description:
        'Horoscope Balance janvier 2027 : nouvelle lune au foyer, Saturne dans ton secteur du couple, Soleil côté cœur dès le 20. Amour, travail, dates clés.',
      teaser: 'Janvier commence chez toi et se termine avec plus de légèreté, quand le Soleil rejoint ton secteur du cœur le 20 janvier.',
      overview: [
        'La nouvelle lune en Capricorne du 7 janvier tombe dans ta maison du foyer, de la famille et des racines. Tu cherches un sol stable pour l’année qui commence. Peut-être as-tu envie de réaménager ton logement, de clarifier de vieilles histoires familiales ou simplement de passer plus de temps là où tu te sens en sécurité.',
        'À partir du milieu du mois, tout s’allège. Mercure le 13 janvier, puis le Soleil le 20 janvier entrent en Verseau, un signe d’air comme le tien, dans ta maison de la joie, de l’amour et de la créativité. La seconde quinzaine t’apporte davantage le goût du jeu, des rencontres et de tout ce qui fait battre le cœur plus légèrement.',
      ],
      love: [
        'Saturne reste tout le mois en Bélier, ton signe opposé. Dans le couple, la question est celle de l’engagement : qu’es-tu prêt à porter à deux ? Cela peut sembler sérieux, mais c’est ainsi que naît la confiance. À partir du 20 janvier, le Soleil dans ton secteur du cœur ramène chaleur et spontanéité.',
        'Vénus, ta planète maîtresse, entre le 7 janvier en Sagittaire, dans ta maison de la communication. Flirts par messages, longues discussions et petites escapades peuvent créer beaucoup de complicité.',
      ],
      career: [
        'Jusqu’au 7 janvier, Vénus est en Scorpion, dans ton secteur de l’argent et de l’estime de soi. Bon moment pour regarder où part ton argent et si cela correspond à tes valeurs. Ensuite, les échanges prennent le dessus : avec Vénus en Sagittaire, négocier avec amabilité et conviction te vient naturellement.',
        'La pleine lune du 22 janvier en Lion éclaire ta maison des réseaux et des amitiés, où Jupiter est rétrograde. Un ancien contact peut redevenir important. Entretiens tes relations sans en attendre aussitôt quelque chose.',
        'Uranus rétrograde en Gémeaux traverse ta maison des études et de la vision du monde. Un projet qui t’occupe depuis longtemps a encore besoin de mûrir.',
      ],
      wellbeing: [
        'Mars recule dès le 10 janvier à travers ta maison XII, celle du retrait. Tu ressens peut-être une agitation intérieure sans cause évidente. Bouger au grand air, une soirée tranquille ou une conversation avec une personne de confiance peuvent la dénouer. Tu n’as pas toujours besoin de tout équilibrer.',
        'Avec le Soleil en Verseau à partir du 20 janvier, l’envie de culture, de musique et de belles choses revient. Un concert, un après-midi au musée ou un projet créatif peuvent t’offrir exactement la légèreté qui t’a peut-être manqué en début de mois.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Nouvelle lune en Capricorne', text: 'La nouvelle lune dans ta maison du foyer. De quoi as-tu besoin pour te sentir à l’abri cette année ?' },
        { date: '2027-01-13', title: 'Mercure entre en Verseau', text: 'Idées créatives et conversations joueuses ont le vent dans le dos.' },
        { date: '2027-01-20', title: 'Le Soleil entre en Verseau', text: 'Quatre semaines de légèreté en amour et dans tes loisirs commencent.' },
        { date: '2027-01-22', title: 'Pleine lune en Lion', text: 'Les amitiés sont dans la lumière. Qui est là pour toi, et pour qui es-tu là ?' },
        { date: '2027-01-27', title: 'La Lune dans ton signe', text: 'Une journée pour la beauté et l’harmonie. Offre-toi ce qui te remet d’aplomb.' },
      ],
    },
    scorpio: {
      description:
        'Horoscope Scorpion janvier 2027 : Vénus quitte ton signe, pleine lune et Jupiter en maison X, dernier quartier le 29 janvier. Amour, travail, argent.',
      teaser: 'Vénus quitte ton signe le 7 janvier, et la pleine lune en Lion met ta carrière en pleine lumière.',
      overview: [
        'Tu commences l’année avec Vénus dans ton signe. Jusqu’au 7 janvier, elle agit comme une lumière chaude : tu attires, et les autres recherchent ta présence. Ensuite, elle passe en Sagittaire, dans ta maison de l’argent et de l’estime de soi. Le regard glisse de ton magnétisme vers une question : ce que tu vaux, et ce qui a de la valeur à tes yeux.',
        'Le 22 janvier, la pleine lune se forme en Lion, dans ta maison X, où Jupiter est rétrograde depuis la mi-décembre. Un projet ou un rôle peut atteindre un sommet, ou réclamer une évaluation honnête. Le 29 janvier, le dernier quartier dans ton signe t’invite à faire le point.',
      ],
      love: [
        'Les premiers jours de janvier sont particulièrement tendres pour toi. Vénus dans ton signe renforce ta profondeur et ta capacité d’intimité. Si tu veux dire quelque chose d’important, fais-le de préférence avant le 7 janvier. Ensuite, l’amour devient plus concret : avec Vénus dans ton secteur de l’argent, l’affection passe par les gestes, le partage et le fait de prendre soin l’un de l’autre.',
        'Mercure à partir du 13 janvier, le Soleil à partir du 20 janvier s’installent dans ta maison du foyer et de la famille. Les discussions sur la vie commune, les origines ou les projets pour la maison prennent du poids.',
      ],
      career: [
        'La pleine lune du 22 janvier est ton grand moment professionnel du mois. Ce que tu as construit ces six derniers mois devient visible, avec ses réussites et ses zones floues. Jupiter rétrograde invite à regarder en arrière : quels objectifs te ressemblent encore ? Saturne en Bélier te pousse à structurer davantage ton quotidien de travail.',
        'Mars, l’un de tes deux maîtres, devient rétrograde le 10 janvier dans ta maison des réseaux. Les projets d’équipe peuvent caler. Clarifie qui fait quoi avant que les malentendus ne s’installent. Pour l’argent, Vénus en Sagittaire encourage des choix généreux mais réfléchis.',
      ],
      wellbeing: [
        'La nouvelle lune du 7 janvier tombe dans ta maison de la communication et des petits trajets. De petits changements dans ta journée, un nouvel itinéraire de promenade ou un livre qui te bouscule peuvent t’apporter une énergie fraîche. Si les émotions se densifient en fin de mois, prends le temps de les trier plutôt que de les refouler.',
        'Uranus recule en Gémeaux, à travers ta maison VIII. De vieilles questions de confiance et de contrôle peuvent refaire discrètement surface. Tu n’as pas à les résoudre tout de suite ; les reconnaître honnêtement suffit.',
      ],
      keyDays: [
        { date: '2027-01-02', title: 'La Lune dans ton signe', text: 'La Lune et Vénus sont toutes deux chez toi. Une belle journée pour la tendresse et les conversations profondes.' },
        { date: '2027-01-07', title: 'Vénus entre en Sagittaire', text: 'Vénus quitte ton signe. Place à l’estime de soi et à ce qui compte vraiment pour toi.' },
        { date: '2027-01-22', title: 'Pleine lune en Lion', text: 'Ta carrière sous les projecteurs : célèbre ce qui a réussi et nomme ce qui doit changer.' },
        { date: '2027-01-29', title: 'Dernier quartier en Scorpion', text: 'La Lune dans ton signe : laisse partir ce que tu ne veux pas emporter dans la nouvelle année.' },
      ],
    },
    sagittarius: {
      description:
        'Horoscope Sagittaire janvier 2027 : Vénus dans ton signe dès le 7 janvier, nouvelle lune côté argent, Mars rétrograde au travail. Amour et dates clés.',
      teaser: 'Vénus entre dans ton signe le 7 janvier et te rend particulièrement séduisant pendant quelques semaines.',
      overview: [
        'Le 7 janvier, Vénus entre dans ton signe et y reste jusqu’au début février. Un vrai cadeau de début d’année : tu dégages de la chaleur, de l’ouverture et de la joie de vivre, et les autres le sentent. Le même soir, la nouvelle lune se forme en Capricorne, dans ta maison de l’argent, des biens et de l’estime de soi. Janvier associe ainsi ton rayonnement à une question : qu’est-ce qui te porte vraiment ?',
        'Ton maître Jupiter reste rétrograde tout le mois en Lion, dans ta maison des voyages, des études et de la vision du monde. La pleine lune du 22 janvier tombe elle aussi dans ce secteur. Tu repenses peut-être à un voyage prévu depuis longtemps, ou à une conviction qui a évolué.',
      ],
      love: [
        'Avec Vénus dans ton signe, janvier est ton mois pour l’amour. Tu peux montrer ce que tu ressens sans jouer un rôle. En couple, tu apportes de l’air frais et de l’humour. Célibataire, ose la curiosité et accepte les invitations, même inhabituelles. Les jours avant le 7 janvier, tant que Vénus est encore en Scorpion, ta maison XII, sont plutôt calmes et intimes, avec peut-être un sentiment que tu gardes encore pour toi.',
        'Uranus reste tout le mois rétrograde en Gémeaux, ton signe opposé. Les relations qui ont beaucoup changé récemment ont besoin de temps pour trouver leur nouvelle forme. Laisse de la place à ce qui est encore en train de se dessiner.',
      ],
      career: [
        'Mars devient rétrograde le 10 janvier dans ta maison de la carrière. Des projets peuvent prendre du retard, des décisions d’en haut se faire attendre. C’est frustrant quand tu veux avancer. Profite de ce temps pour finaliser proprement ce qui traîne et consolider ta position.',
        'La nouvelle lune en Capricorne t’invite à organiser tes finances pour l’année. Dès le 13 janvier, Mercure passe dans ton secteur de la communication, et négociations ou demandes deviennent plus fluides. Vérifie quand même les chiffres avant de dire oui.',
        'À partir du 20 janvier, le Soleil rejoint lui aussi le Verseau, ta maison des échanges. Les circuits courts, les appels et les rencontres improvisées rapportent davantage que les longues réunions. Note tes idées avant qu’elles ne se perdent dans le quotidien.',
      ],
      wellbeing: [
        'Saturne reste tout le mois en Bélier, dans ta maison de la joie et de la créativité. Le plaisir ressemble peut-être un peu à une corvée en ce moment. Autorise-toi des loisirs sans pression de performance. Une activité physique qui te plaît et du temps dehors t’aident à entretenir ton feu intérieur. Le 31 janvier, la Lune revient dans ton signe : une jolie conclusion pour le mois.',
      ],
      keyDays: [
        { date: '2027-01-04', title: 'La Lune dans ton signe', text: 'Une bonne journée pour faire des plans et te réjouir de l’année qui commence.' },
        { date: '2027-01-07', title: 'Vénus entre en Sagittaire', text: 'Vénus dans ton signe : ton charme a le vent dans le dos pour quelques semaines.' },
        { date: '2027-01-10', title: 'Mars devient rétrograde', text: 'Au travail, il s’agit désormais de peaufiner plutôt que de foncer.' },
        { date: '2027-01-22', title: 'Pleine lune en Lion', text: 'Envie d’ailleurs et idées neuves : qu’aimerais-tu apprendre ou découvrir cette année ?' },
      ],
    },
    capricorn: {
      description:
        'Horoscope Capricorne janvier 2027 : nouvelle lune dans ton signe le 7 janvier, Mercure et Soleil côté argent. Amour, travail, argent et dates clés.',
      teaser: 'La nouvelle lune du 7 janvier se forme dans ton propre signe : ton nouvel an personnel.',
      overview: [
        'Pour toi, l’année commence deux fois : avec le calendrier et avec la nouvelle lune du 7 janvier dans ton propre signe. Le Soleil reste chez toi jusqu’au 20 janvier, Mercure jusqu’au 13 janvier. C’est ton nouvel an personnel. Quelle intention veux-tu porter cette année, et à quoi verras-tu que tu lui restes fidèle ?',
        'Ensuite, le centre de gravité glisse vers ta maison de l’argent et de l’estime de soi. Mercure le 13 janvier, puis le Soleil le 20 janvier entrent en Verseau. La seconde moitié du mois se prête à remettre de l’ordre dans tes finances, à revoir tes tarifs ou à prendre conscience de ce que vaut ton travail.',
      ],
      love: [
        'Jusqu’au 7 janvier, Vénus est en Scorpion, dans ta maison des amitiés. Une amitié peut gagner en proximité, ou tu réalises combien ton cercle compte pour toi. Ensuite, Vénus passe en Sagittaire, dans ta maison XII : l’amour devient plus discret, plus intime, peut-être un peu secret. Tout n’a pas besoin d’être rendu public tout de suite.',
        'La pleine lune du 22 janvier tombe dans ta maison de la confiance et des liens profonds. Parler de sentiments que tu préfères d’habitude garder sous contrôle peut te libérer.',
      ],
      career: [
        'Avec la nouvelle lune dans ton signe, tu as beaucoup de pouvoir pour donner forme à ton année. Fixe-toi des objectifs qui te correspondent, pas ceux que les autres attendent. Mars devient rétrograde le 10 janvier dans ta maison des études et des voyages. Formations, projets d’études ou déplacements professionnels peuvent être décalés. Demande-toi s’ils te servent vraiment avant d’y investir temps et argent.',
        'Côté argent, la seconde quinzaine est porteuse. Avec Mercure en Verseau à partir du 13 janvier, tu peux mener de bonnes discussions sur tes honoraires ou ton salaire, à condition de connaître tes chiffres. Et la pleine lune du 22 janvier montre où l’argent commun réclame des accords clairs.',
      ],
      wellbeing: [
        'Ton maître Saturne reste tout le mois en Bélier, dans ta maison du foyer et de la famille. Tu portes peut-être beaucoup de responsabilités de ce côté-là. Veille à ce que ton refuge en reste vraiment un. Une heure fixe de fin de journée et du temps sans obligations t’aident à doser tes forces.',
        'Uranus, rétrograde en Gémeaux, touche ta maison du quotidien et des routines. Les habitudes que tu as changées l’an dernier peuvent être réexaminées tranquillement : qu’est-ce qui a fait ses preuves, et qu’est-ce qui n’était qu’un essai ?',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Nouvelle lune en Capricorne', text: 'La nouvelle lune dans ton signe : écris ton intention pour l’année, avec tes propres mots.' },
        { date: '2027-01-10', title: 'Mars devient rétrograde', text: 'Formations et projets de voyage demandent une révision. Mieux vaut vérifier que réserver.' },
        { date: '2027-01-13', title: 'Mercure entre en Verseau', text: 'Les questions d’argent passent au premier plan. Bon moment pour une conversation claire sur les chiffres.' },
        { date: '2027-01-20', title: 'Le Soleil entre en Verseau', text: 'Le Soleil quitte ton signe. Il s’agit maintenant de ce que tu veux bâtir.' },
        { date: '2027-01-22', title: 'Pleine lune en Lion', text: 'Émotions profondes et confiance sont éclairées. Laisse venir ce que tu gardes d’ordinaire bien rangé.' },
      ],
    },
    aquarius: {
      description:
        'Horoscope Verseau janvier 2027 : Mercure dès le 13 et Soleil dès le 20 janvier dans ton signe, pleine lune côté couple. Amour, travail, dates clés.',
      teaser: 'Mercure arrive dans ton signe le 13 janvier, le Soleil le 20 janvier : ta saison commence.',
      overview: [
        'Janvier a deux visages pour toi. Jusqu’au milieu du mois, le Soleil et Mercure sont en Capricorne, dans ta maison du retrait et de l’introspection, et la nouvelle lune du 7 janvier tombe là aussi. C’est un temps silencieux pour rassembler tes forces, dire au revoir à l’ancien et t’accorder intérieurement à la nouvelle année.',
        'Puis l’ambiance s’inverse. Mercure entre dans ton signe le 13 janvier, le Soleil le suit le 20 janvier. Tes idées prennent du volume, ta présence devient plus nette. Pluton est déjà dans ton signe et approfondit le mouvement : il ne s’agit pas seulement de te montrer, mais aussi de te transformer.',
      ],
      love: [
        'Vénus entre en Sagittaire le 7 janvier, dans ta maison des amitiés et des réseaux. Les nouveaux contacts se nouent facilement, et une rencontre dans un groupe peut devenir plus personnelle. La pleine lune du 22 janvier se forme en Lion, ton signe opposé, où Jupiter est rétrograde. Tes relations sont dans la lumière : que donnes-tu, que reçois-tu, et est-ce juste pour toi comme pour l’autre ?',
        'Si tu vis en couple, un vieux sujet peut refaire surface. C’est l’occasion de le régler autrement cette fois.',
      ],
      career: [
        'Jusqu’au 7 janvier, Vénus est en Scorpion, dans ta maison de la carrière. Charme et diplomatie t’aident durant les premiers jours de l’année. À partir du 13 janvier, Mercure est dans ton signe : tu peux présenter des idées, proposer des projets et défendre tes causes.',
        'Mars devient rétrograde le 10 janvier dans ta maison VIII, celle de l’argent commun et des engagements. Contrats, crédits ou frais partagés méritent une attention particulière. Examine les détails au calme plutôt que de signer dans l’urgence.',
        'Saturne reste tout le mois en Bélier, dans ta maison de la communication et de l’apprentissage. Ce que tu dis a du poids. Choisis tes mots avec soin, notamment dans les mails et les messages, et prends le temps d’approfondir une compétence qui te tient à cœur depuis longtemps.',
      ],
      wellbeing: [
        'La nouvelle lune dans ta maison XII t’invite à commencer l’année en douceur. Sommeil, silence et temps pour toi ne sont pas une faiblesse dans la première quinzaine, mais une préparation. À partir du 20 janvier, l’énergie revient. Mets-la au service de quelque chose qui t’enthousiasme vraiment.',
        'Uranus, ton maître moderne, recule en Gémeaux, à travers ta maison de la joie et de la créativité. Des projets laissés de côté peuvent redonner envie, si tu les reprends sans pression.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Nouvelle lune en Capricorne', text: 'Un nouveau départ en sourdine : que veux-tu laisser derrière toi avant que ta saison commence ?' },
        { date: '2027-01-09', title: 'La Lune dans ton signe', text: 'Une journée pour tes propres idées. Note ce qui te vient.' },
        { date: '2027-01-13', title: 'Mercure entre en Verseau', text: 'Mercure dans ton signe : les pensées s’éclaircissent, les mots tombent juste.' },
        { date: '2027-01-20', title: 'Le Soleil entre en Verseau', text: 'Ta saison commence. Le moment de te montrer tel que tu es.' },
        { date: '2027-01-22', title: 'Pleine lune en Lion', text: 'Ton signe opposé est éclairé. Tes relations demandent des réponses sincères.' },
      ],
    },
    pisces: {
      description:
        'Horoscope Poissons janvier 2027 : Vénus en maison X dès le 7 janvier, Mars rétrograde dans ton signe opposé. Amour, travail, retrait et dates clés.',
      teaser: 'Vénus apporte du charme à ta carrière dès le 7 janvier, tandis que Mars, dans ton signe opposé, met tes relations à l’épreuve.',
      overview: [
        'La nouvelle lune du 7 janvier tombe dans ta maison des amitiés, de la vie collective et des projets d’avenir. De quelles personnes veux-tu t’entourer cette année ? Quel groupe te correspond ? La nouvelle lune en Capricorne t’offre pour cela un regard sobre mais bienveillant.',
        'Le même jour, Vénus entre en Sagittaire, dans ta maison de la carrière, et y reste jusqu’au début février. À partir du 20 janvier, le Soleil passe en Verseau, dans ta maison XII : juste avant ta propre saison, le mois devient plus calme et plus méditatif.',
      ],
      love: [
        'Mars devient rétrograde le 10 janvier en Vierge, ton signe opposé. Dans les relations, cela peut créer des frictions ; d’anciens conflits reviennent peut-être. Plutôt que de te replier, tu peux dire calmement ce dont tu as besoin. Mars rétrograde est une occasion de repérer des schémas, pas un verdict sur ta relation.',
        'Jusqu’au 7 janvier, Vénus est en Scorpion, un signe d’eau comme le tien, dans ta maison des grands horizons. Les premiers jours de l’année peuvent être romantiques et profonds, peut-être avec quelqu’un qui t’ouvre un autre regard sur le monde.',
        'Dès le 13 janvier, Mercure se trouve dans ta maison XII. Certains sentiments s’écrivent plus facilement qu’ils ne se disent. Une lettre ou un long message peut montrer ce qui te tient à cœur.',
      ],
      career: [
        'Avec Vénus dans ta maison de la carrière à partir du 7 janvier, tu dégages au travail de la sympathie et de la force de conviction. Un bon mois pour soigner tes relations avec collègues, clients ou supérieurs. La pleine lune du 22 janvier tombe dans ton secteur du travail quotidien, où Jupiter est rétrograde. Tu remarques peut-être que certaines façons de faire te coûtent plus d’énergie qu’elles ne devraient.',
        'Pour l’argent, Saturne et Neptune restent tout le mois en Bélier, dans ta maison des biens et des revenus. Cela appelle de la clarté et de l’ordre. Prendre tes désirs pour des réalités t’aide moins qu’un état des lieux honnête de tes comptes.',
      ],
      wellbeing: [
        'À partir du 13 janvier pour Mercure, du 20 janvier pour le Soleil, ta maison XII est activée. Tu as besoin de plus de repos que d’habitude, et c’est très bien ainsi. Musique, eau, heures créatives ou simplement du temps sans obligations t’aident à préparer ta saison. Comme signe d’eau, tu captes souvent très fort l’humeur des autres ; ce mois-ci, veille à ne pas te sentir responsable de tout ce qui se passe autour de toi.',
        'Uranus avance à reculons en Gémeaux, dans ta maison du foyer et de la famille. Si des changements domestiques te préoccupent, laisse les décisions mûrir avant de les relier à d’autres projets.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Vénus entre en Sagittaire', text: 'Vénus dans ta maison de la carrière : la gentillesse ouvre des portes.' },
        { date: '2027-01-10', title: 'Mars devient rétrograde', text: 'Mars dans ton signe opposé : de vieux sujets de couple demandent à être regardés.' },
        { date: '2027-01-12', title: 'La Lune dans ton signe', text: 'Une journée où tu peux faire confiance à ton intuition.' },
        { date: '2027-01-20', title: 'Le Soleil entre en Verseau', text: 'Quatre semaines de retrait commencent. Offre-toi du silence avant que ta saison arrive.' },
        { date: '2027-01-22', title: 'Pleine lune en Lion', text: 'Ton quotidien de travail est éclairé. Que peux-tu simplifier ?' },
      ],
    },
  },
}
