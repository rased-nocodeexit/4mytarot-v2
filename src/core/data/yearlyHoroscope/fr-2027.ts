/**
 * Horoscope 2027, French. Written natively for French-speaking readers (France, Belgium,
 * Switzerland) from the same computed sky, the same dates and the same per-sign reading as the
 * German edition (de-2027.ts), not translated word for word. Informal "tu" throughout.
 * Every dated statement below follows from the computed sky of 2027
 * (src/features/astro/yearly/transits.ts, Zurich time) and is checked in
 * src/features/astro/yearly/content.test.ts:
 *   Jupiter in Leo until 26 July, then in Virgo; retrograde until 13 April
 *   Saturn in Aries all year; retrograde 9 August – 24 December
 *   Mercury retrograde 9 February – 3 March (Pisces → Aquarius), 10 June – 4 July
 *     (Cancer → Gemini), 7 – 28 October (Scorpio → Libra); Venus never retrograde in 2027
 *   Mars retrograde 10 January – 1 April (Virgo → Leo); in Leo 21 February – 14 May
 *   Eclipses: 6 February annular (Aquarius), 21 February penumbral (Virgo),
 *     18 July penumbral (Capricorn), 2 August total (Leo), 17 August penumbral (Aquarius)
 * Houses ("maisons" / "secteurs") are whole-sign solar houses counted from the sun sign, as in
 * German. French typography: a non-breaking space before « : ; ? ! », as everywhere on the site.
 *
 * Editorial line: astrology as a mirror for reflection. No predictions of events, no health,
 * money or legal advice; "peut", "invite à", never "va arriver".
 */
import type { YearlyTexts } from '../yearlyHoroscopeContent'

export const FR_2027: YearlyTexts = {
  year: 2027,
  published: new Date('2026-12-14T00:00:00Z'),
  modified: new Date('2026-12-14T00:00:00Z'),
  hubIntro:
    'Quel visage aura 2027 pour ton signe ? Pour chacun des 12 signes du zodiaque, voici les grandes tendances de l’année en amour, au travail et côté argent, le premier et le second semestre, ainsi que les périodes clés. Les dates sont calculées astronomiquement ; l’interprétation est une invitation à réfléchir, pas une prédiction.',
  hubOverview: [
    'Trois lignes de force dessinent le ciel de 2027. Jupiter, la planète de l’expansion, reste en Lion jusqu’au 26 juillet avant de passer en Vierge : la première moitié de l’année invite à se montrer, la seconde à terminer avec soin ce qui a été lancé. Saturne, lui, séjourne toute l’année en Bélier et demande à chaque signe, à sa manière, de quoi il est prêt à se porter responsable.',
    'Les éclipses de 2027 se concentrent sur l’axe Lion–Verseau, avec deux temps forts : l’éclipse annulaire de Soleil du 6 février et l’éclipse totale de Soleil du 2 août. Pour le Lion et le Verseau, c’est une année pour faire le point sur sa place ; pour le Taureau et le Scorpion, ces éclipses touchent la carrière et le foyer.',
    'Mercure connaît trois phases rétrogrades, Mars une seule, en début d’année, jusqu’au 1er avril. Vénus, en revanche, reste directe tout au long de 2027 : pas de « marche arrière » cette année pour les sentiments et les relations. Reste à savoir lesquelles de ces lignes te concernent : tout dépend de la maison de ton horoscope qu’elles traversent, et chaque page de signe le détaille.',
  ],
  signs: {
    aries: {
      description:
        'Horoscope Bélier 2027 : Saturne dans ton signe toute l’année. Amour, travail et argent, les deux semestres et les dates clés, calculées.',
      summary: [
        'En 2027, Saturne séjourne toute l’année dans ton signe : c’est une année pour consolider tes propres fondations, pierre après pierre.',
        'Jusqu’à fin juillet, Jupiter en Lion apporte de la légèreté à l’amour, au jeu et aux projets créatifs.',
        'Ensuite, place au concret : à partir du 26 juillet, il est question de ton quotidien de travail et des habitudes qui te portent.',
      ],
      love: [
        'En amour, le premier semestre est le plus doux. Jusqu’au 26 juillet, Jupiter traverse ta maison V, celle du coup de cœur, du flirt et de la joie. Dès le 13 avril, quand il reprend sa marche directe, montrer ton affection ouvertement te demande souvent moins d’effort. La plus belle période se situe entre le 20 avril et le 14 mai, lorsque Vénus passe dans ton propre signe : un bon moment pour te montrer tel que tu es, et non tel que tu crois devoir être.',
        'Saturne dans ton signe te rend plus sérieux en amour. Tu remarques peut-être que les demi-mesures ne te suffisent plus et que tu veux savoir où tu en es. Une relation peut s’en trouver approfondie, à condition de parler de ce que chacun est capable de porter. Du 7 au 28 octobre, Mercure rétrograde glisse vers ta maison VII, celle du couple. Les malentendus y sont plus fréquents qu’à l’ordinaire : pose une question de plus avant de t’agacer.',
      ],
      career: [
        'Professionnellement, 2027 n’est pas une année pour les raccourcis. Saturne récompense ce que tu bâtis pas à pas et te montre où tu as présumé de tes forces. En début d’année, Mars, ton maître, est rétrograde du 10 janvier au 1er avril. Les projets calent plus facilement, et l’impatience coûte plus d’énergie que d’habitude. Profite de ces semaines pour terminer ce qui traîne plutôt que pour lancer du neuf.',
        'À partir du 26 juillet, Jupiter occupe ta maison VI, celle du travail et du quotidien. De quoi favoriser une meilleure organisation, de nouvelles missions ou un environnement où tu peux davantage t’investir. L’éclipse pénombrale de Lune du 18 juillet tombe dans ta maison X, celle de la carrière et de la réputation : l’occasion de faire honnêtement le point sur la direction que tu veux prendre. Côté argent, Saturne plaide pour la clarté plutôt que pour le risque : un budget précis t’offre cette année plus de liberté qu’un gain rapide.',
      ],
      firstHalf: [
        'L’année démarre au ralenti. Mars est rétrograde, et Mercure recule du 9 février au 3 mars dans ta maison XII, celle du retrait. Accorde-toi plus de repos que tu n’en as l’habitude. En avril, le nœud se défait : Mars reprend sa marche directe le 1er avril, Jupiter le 13 avril, et dès le 20 avril Vénus entre dans ton signe. Le printemps est ta saison la plus forte.',
        'Du 10 juin au 4 juillet, Mercure rétrograde se tourne vers la famille et le foyer. De vieilles discussions avec tes proches peuvent refaire surface. C’est une chance de clarifier les choses, si tu écoutes avant de répondre.',
      ],
      secondHalf: [
        'Avec le passage de Jupiter en Vierge le 26 juillet, ton attention glisse du plaisir vers le travail. Dès le 9 août, Saturne devient rétrograde dans ton signe, et ce jusqu’au 24 décembre. Le moment de vérifier si les engagements pris au printemps te ressemblent encore.',
        'En octobre, Mercure rétrograde met à l’épreuve tes relations et tes accords. En fin d’année, quand Saturne repart en marche directe, tu sais souvent plus clairement à quoi tu veux consacrer ton énergie en 2028.',
      ],
    },
    taurus: {
      description:
        'Horoscope Taureau 2027 : les éclipses font bouger carrière et foyer, Vénus entre dans ton signe en mai. Amour, travail, argent et dates clés.',
      summary: [
        'Cette année, les éclipses activent l’axe qui relie ton foyer à ta carrière : où veux-tu t’enraciner, et pour quoi veux-tu être reconnu ?',
        'Jusqu’à fin juillet, Jupiter oriente ton attention vers la famille, le logement et ta sécurité intérieure.',
        'À partir du 26 juillet, l’année se fait plus légère et plus joueuse, car Jupiter rejoint alors ta maison de l’amour et du plaisir.',
      ],
      love: [
        'Ton année amoureuse a deux visages. Dans la première moitié, il s’agit moins de romance que de cocon : Jupiter occupe ta maison IV, et c’est souvent le moment d’investir dans un foyer commun ou dans la vie de famille. Du 14 mai au 8 juin, Vénus, ta planète maîtresse, traverse ton signe. Ce sont les semaines où tu rayonnes le plus de chaleur et où aller vers les autres te paraît plus naturel.',
        'À partir du 26 juillet, Jupiter passe dans ta maison V. Il invite au jeu, au flirt et aux joies partagées, que tu sois célibataire ou en couple. Du 7 au 28 octobre, Mercure entame sa rétrogradation dans ton secteur du couple. Si d’anciens sujets de dispute ressurgissent, c’est l’occasion d’en parler plus calmement que la première fois.',
      ],
      career: [
        'Dans ta carrière, deux éclipses marquent l’année : l’éclipse annulaire de Soleil du 6 février et l’éclipse pénombrale de Lune du 17 août, toutes deux dans ta maison X, celle de la vocation et de l’image publique. Ce sont des moments propices pour vérifier si ton chemin est encore le tien. Du 9 février au 3 mars, Mercure recule justement jusque dans cette maison. Les projets nés en février gagnent à être relus en mars.',
        'Côté argent, Uranus continue de traverser ta maison II et maintient tes revenus en mouvement. Du 10 juin au 4 juillet, Mercure rétrograde y revient. Pendant ces semaines, examine de près contrats, abonnements et dépenses avant de signer quoi que ce soit. Saturne séjourne dans ta maison XII : une bonne part de ce que tu accomplis en 2027 se fait en coulisses. Ce n’est pas pour autant du temps perdu.',
      ],
      firstHalf: [
        'Les premiers mois tournent autour du foyer et des origines. Mars est rétrograde du 10 janvier au 1er avril et, à partir du 21 février, il se trouve dans ta maison IV. Tensions familiales ou projets liés au logement peuvent traîner en longueur. Ici, la patience paie davantage que la pression.',
        'L’éclipse du 6 février ramène la vie professionnelle au premier plan. Dès la mi-mai, quand Vénus entre dans ton signe, tu te sens de nouveau pleinement toi-même.',
      ],
      secondHalf: [
        'L’éclipse totale de Soleil du 2 août tombe dans ta maison du foyer et de la famille, une semaine à peine après l’entrée de Jupiter en Vierge. Ce peut être le moment de choisir, en conscience, un nouveau départ dans ta vie privée. Deux semaines plus tard, le 17 août, l’éclipse de Lune montre comment ce choix s’accorde avec tes objectifs professionnels.',
        'Du 9 août au 24 décembre, Saturne rétrograde traverse ta maison du retrait. Programme délibérément des pauses. L’automne se prête à clore ce qui appartient au passé, avant que Saturne n’atteigne ton propre signe dans les années à venir.',
      ],
    },
    gemini: {
      description:
        'Horoscope Gémeaux 2027 : Uranus dans ton signe, Jupiter côté échanges puis côté foyer et famille. Amour, travail, argent et dates clés.',
      summary: [
        'En 2027, Uranus poursuit sa route dans ton signe et garde bien vivant ton besoin de liberté et de changement.',
        'Jusqu’au 26 juillet, Jupiter soutient tout ce qui touche à l’apprentissage, à l’écriture et aux échanges.',
        'Au second semestre, ton foyer passe au centre, et les questions de famille et de racines prennent de l’importance.',
      ],
      love: [
        'Vénus visite ton signe du 8 juin au 3 juillet, et ces semaines coïncident avec la rétrogradation de Mercure, ton maître, qui reprend sa marche directe le 4 juillet dans les Gémeaux. Le contexte se prête moins au flirt express qu’aux retrouvailles avec des personnes que tu connais déjà. Une conversation qui manquait depuis longtemps peut enfin trouver sa place.',
        'Saturne occupe en 2027 ta maison XI, celle des amitiés. Une amitié peut lentement devenir davantage, et les couples installés gagnent à cultiver un cercle d’amis ou un but commun. Uranus dans ton signe te rend plus indépendant : dis franchement de combien d’espace tu as besoin, plutôt que de prendre tes distances sans un mot. Du 7 au 28 octobre, Mercure rétrograde revient vers ta maison V, celle de l’amour : favorable aux réconciliations, beaucoup moins aux décisions précipitées.',
      ],
      career: [
        'Jusqu’au 26 juillet, Jupiter parcourt ta maison III, celle de la communication. Cours, écrits, présentations et réseaux sont particulièrement porteurs. Saturne, dans ton secteur des réseaux, montre sur quels contacts tu peux compter à long terme. Du 9 février au 3 mars, Mercure rétrograde traverse tes maisons de la carrière et des études. Prends ton temps pour les examens, les candidatures et les contrats, et lis deux fois les petites lignes.',
        'Côté argent, la rétrogradation de Mercure qui débute le 10 juin part de ta maison II. Une dépense décidée sur un coup de tête en juin peut te sembler tout autre en juillet. À partir du 26 juillet, Jupiter s’active dans ta maison du foyer. Pour certains Gémeaux, cela veut dire trouver de nouvelles possibilités dans le télétravail ou dans un projet familial.',
      ],
      firstHalf: [
        'Mars est rétrograde du 10 janvier au 1er avril et occupe jusqu’au 21 février ta maison du foyer. En début d’année, l’ambiance peut y être agitée. L’éclipse pénombrale de Lune, aux premières heures du 21 février, tombe dans cette même maison et montre ce qui, dans ta vie privée, demande du soin.',
        'Ensuite, le printemps s’ouvre aux échanges, aux escapades de proximité et à l’apprentissage. En juin, Vénus et Mercure rétrograde se retrouvent dans ton signe : une bonne période pour faire le tri en toi.',
      ],
      secondHalf: [
        'À partir du 26 juillet, Jupiter est en Vierge, en carré à ton signe. Le foyer, la famille ou un déménagement peuvent prendre plus de place que prévu, et il peut valoir la peine de leur laisser cette place.',
        'En octobre, Mercure rétrograde de nouveau, cette fois entre tes maisons du travail et de l’amour. Saturne recule du 9 août au 24 décembre dans ton secteur des amitiés. En fin d’année, tu vois plus nettement quels liens sont faits pour durer.',
      ],
    },
    cancer: {
      description:
        'Horoscope Cancer 2027 : Saturne te met au défi dans ta carrière, Jupiter soutient tes finances jusqu’en juillet. Amour, travail et dates clés.',
      summary: [
        'En 2027, Saturne te met à l’épreuve sur le plan professionnel : toute l’année, il forme un carré à ton signe depuis ta maison des objectifs et des responsabilités.',
        'Jusqu’au 26 juillet, Jupiter consolide tes finances et le sentiment de ta propre valeur.',
        'Juillet devient un tournant personnel, avec Vénus dans ton signe et une éclipse de Lune dans ton secteur du couple.',
      ],
      love: [
        'Le mois clé pour tes relations, c’est juillet. Du 3 au 27 juillet, Vénus séjourne dans ton signe, et le 18 juillet une éclipse pénombrale de Lune se produit en Capricorne, ton signe opposé. Quelle proximité désires-tu, et combien en donnes-tu ? La question peut alors devenir très nette. Les couples peuvent clarifier leurs rôles ; les célibataires sentent quel type de partenaire leur fait vraiment du bien.',
        'Auparavant, Mercure rétrograde du 10 juin au 4 juillet, en commençant dans ton signe. Autour de ton anniversaire, malentendus et messages en retard sont plus probables : ne les prends pas personnellement. Saturne te laisse peu de temps libre en 2027 ; l’amour a besoin de moments réservés dans l’agenda, sinon il passe au second plan. Du 7 au 28 octobre, Mercure ramène sur le tapis d’anciens sentiments ou un amour passé.',
      ],
      career: [
        'Toute l’année, Saturne occupe ta maison X, celle de la carrière et des responsabilités. Des responsabilités accrues sont possibles, mais elles s’accompagnent le plus souvent de plus de travail et d’attentes plus claires. L’enjeu n’est pas une ascension rapide, mais une réputation solide, qui tienne dans la durée. Saturne devient rétrograde le 9 août : jusqu’au 24 décembre, tu examines quel rôle tu as vraiment envie d’assumer.',
        'Côté argent, tu as le vent dans le dos au premier semestre : Jupiter reste dans ta maison II jusqu’au 26 juillet. Mars s’y trouve aussi du 21 février au 14 mai, rétrograde jusqu’au 1er avril. Prudence donc avec les achats impulsifs et les dépenses qui compensent une frustration. L’éclipse totale de Soleil du 2 août touche elle aussi ta maison de l’argent : un bon moment pour distinguer ce qui te donne une vraie sécurité de ce qui n’en a que l’apparence.',
      ],
      firstHalf: [
        'Les premiers mois tournent autour des revenus, des biens et de l’estime de soi. Jupiter est rétrograde jusqu’au 13 avril ; ce que tu prépares se met en route plus aisément à partir de la mi-avril. Du 9 février au 3 mars, Mercure recule dans tes maisons des études et des finances partagées. Profites-en pour régler les questions en suspens autour de l’argent que tu partages avec d’autres.',
        'En juin, Mercure entame sa rétrogradation dans ton signe. Pendant ces semaines, réserve-toi délibérément du temps rien qu’à toi.',
      ],
      secondHalf: [
        'Juillet concentre beaucoup : Vénus dans ton signe, l’éclipse de Lune du 18 juillet et le passage de Jupiter en Vierge le 26 juillet. Ensuite, Jupiter se tient dans ta maison III et soutient l’apprentissage, l’écriture et les échanges avec tes frères et sœurs ou tes voisins.',
        'À l’automne, Saturne rétrograde dans ton secteur professionnel, et en octobre Mercure recule entre tes maisons de l’amour et du foyer. En fin d’année, un regard posé en arrière vaut la peine : qu’as-tu construit professionnellement en 2027 ?',
      ],
    },
    leo: {
      description:
        'Horoscope Lion 2027 : Jupiter dans ton signe jusqu’en juillet, éclipse totale de Soleil en Lion le 2 août. Amour, travail, argent et dates clés.',
      summary: [
        'Ton année 2027 s’annonce particulièrement mouvementée : Jupiter séjourne dans ton signe jusqu’au 26 juillet, et le 2 août une éclipse totale de Soleil se produit dans le Lion.',
        'La question est de savoir qui tu veux être et avec qui tu fais ce chemin, car les éclipses touchent aussi ton secteur du couple.',
        'Dès la fin juillet, l’argent passe au premier plan, quand Jupiter rejoint ta maison II.',
      ],
      love: [
        'Cette année, tes relations sont éclairées par les éclipses. L’éclipse annulaire de Soleil du 6 février et l’éclipse pénombrale de Lune du 17 août tombent en Verseau, ton signe opposé. Que tu commences une histoire, que tu t’engages ou que tu redéfinisses une relation, tu sens plus nettement que d’habitude ce dont tu as besoin chez un partenaire. Du 9 février au 3 mars, Mercure rétrograde revient dans ton secteur du couple. Une conversation qui clarifie les choses en février y laisse une empreinte durable.',
        'Du 27 juillet au 20 août, Vénus traverse ton signe, en plein dans la période de l’éclipse totale. Tu dégages alors une vraie séduction et une grande ouverture. L’important est de montrer aussi ce qui te rend vulnérable, pas seulement ce qui te fait paraître fort.',
      ],
      career: [
        'Jupiter dans ton signe jusqu’au 26 juillet te donne de l’élan pour tout ce qui te rend visible : un nouveau rôle, un projet personnel, une prise de parole. Jusqu’au 13 avril, il est encore rétrograde ; ce que tu prépares au premier trimestre peut grandir à partir du printemps. Mars se trouve lui aussi en Lion du 21 février au 14 mai, rétrograde jusqu’au 1er avril. La sensation peut ressembler à celle d’accélérer frein à main serré. Mieux vaut peaufiner ton plan que de le forcer.',
        'À partir du 26 juillet, Jupiter passe dans ta maison II. Revenus, biens et sentiment de ta propre valeur occupent alors le devant de la scène : un bon moment pour parler tarifs ou salaire. Saturne séjourne toute l’année dans ta maison IX, en trigone à ton signe. Il soutient la formation, les diplômes et les contacts avec l’étranger, si tu persévères.',
      ],
      firstHalf: [
        'La première moitié de l’année t’appartient : Jupiter est dans ton signe, et Mars le rejoint à partir du 21 février. L’éclipse du 6 février tourne ton regard vers tes relations. Jusqu’au 1er avril, Mars te freine encore ; dès avril, les choses se remettent en mouvement.',
        'Du 10 juin au 4 juillet, Mercure rétrograde traverse tes maisons du retrait et des amitiés. Avant l’été, accorde-toi une vraie pause.',
      ],
      secondHalf: [
        'Fin juillet, Jupiter quitte ton signe, Vénus y entre le 27 juillet, et le 2 août l’éclipse totale de Soleil a lieu dans le Lion. De tels moments se prêtent à marquer consciemment un nouveau départ. L’éclipse de Lune du 17 août demande comment ce nouveau départ s’accorde avec tes relations.',
        'L’automne se fait plus calme. En octobre, Mercure rétrograde dans tes maisons du foyer et de la communication. Saturne recule du 9 août au 24 décembre. Les deux t’invitent à digérer l’année avant de planifier la suivante.',
      ],
    },
    virgo: {
      description:
        'Horoscope Vierge 2027 : Jupiter entre dans ton signe le 26 juillet, un nouveau cycle commence. Amour, travail, argent, semestres et dates.',
      summary: [
        'Ton année 2027 se partage en deux : jusqu’à fin juillet, Jupiter en Lion prépare quelque chose en silence, puis le 26 juillet il entre dans ton signe.',
        'Ainsi commence un nouveau cycle de croissance de douze ans, qui peut te rendre plus visible et plus confiant.',
        'En début d’année, toutefois, Mars et une éclipse de Lune dans ton signe te demandent de la patience envers toi-même.',
      ],
      love: [
        'Mercure, ton maître, rétrograde du 9 février au 3 mars, en commençant dans les Poissons, ton secteur du couple. L’éclipse pénombrale de Lune, au petit matin du 21 février, tombe dans ton signe. En février, tu peux voir où, dans une relation, tu donnes trop ou dis trop peu. C’est inconfortable, mais éclairant.',
        'La plus belle période pour l’amour, c’est la fin de l’été. À partir du 26 juillet, Jupiter est dans ton signe, et Vénus le rejoint du 20 août au 14 septembre. Tu peux alors prendre plus de place et te montrer tel que tu es. Saturne occupe en 2027 ta maison VIII : confiance et intimité se construisent avec le temps. Une fois là, elles n’en sont que plus solides.',
      ],
      career: [
        'En début d’année, Mars se trouve dans ton signe et rétrograde du 10 janvier au 1er avril. Les projets prennent plus de temps, et t’en vouloir à toi-même coûte de l’énergie. Utilise cette période pour retravailler. Du 14 mai au 15 juillet, Mars revient en Vierge, cette fois en marche directe : tu peux mettre en œuvre ce qui a mûri au printemps. Du 10 juin au 4 juillet, Mercure rétrograde revient dans ta maison X. Vérifie les accords avant de t’engager.',
        'À partir du 26 juillet, Jupiter dans ton signe ouvre de nouvelles portes : plus de visibilité, plus d’assurance, peut-être un nouveau rôle. Côté argent, Saturne se trouve dans ta maison des finances communes, des crédits et des impôts : y mettre de l’ordre vaut la peine. En octobre, la rétrogradation de Mercure s’achève dans ta maison II. Contrôle alors factures et contrats.',
      ],
      firstHalf: [
        'Les premiers mois sont plutôt tournés vers l’intérieur. Jusqu’au 26 juillet, Jupiter traverse ta maison XII, celle du retrait, et Mars est rétrograde. L’éclipse de Lune du 21 février dans ton signe peut être un moment pour lâcher quelque chose qui te fatigue depuis longtemps.',
        'À partir de la mi-mai, Mars de retour dans ton signe ramène de l’énergie. Davantage d’activité, des journées bien structurées et de vraies pauses t’aident à en faire bon usage.',
      ],
      secondHalf: [
        'Dès le 26 juillet, Jupiter est en Vierge, et c’est lui qui donne le ton du second semestre : élan, nouveaux projets, confiance en toi. Vénus suit du 20 août au 14 septembre.',
        'En octobre, Mercure rétrograde entre tes maisons de la communication et de l’argent, tandis que Saturne est rétrograde du 9 août au 24 décembre. En fin d’année, prends le temps de mettre en ordre, calmement, finances communes et engagements.',
      ],
    },
    libra: {
      description:
        'Horoscope Balance 2027 : Saturne occupe ton secteur du couple toute l’année. Amour, travail, argent, les deux semestres et les dates clés.',
      summary: [
        'En 2027, Saturne séjourne toute l’année en Bélier, ton signe opposé, et fait des relations le thème central de ton année.',
        'Jusqu’à fin juillet, Jupiter t’ouvre des portes à travers les amitiés, les équipes et les réseaux.',
        'À l’automne, c’est toi qui passes au premier plan, avec Mars et Vénus dans ton signe et le retournement de Mercure le 28 octobre.',
      ],
      love: [
        'Saturne dans ta maison VII pose la question : sur quoi peux-tu compter dans tes relations, et sur quoi les autres peuvent-ils compter chez toi ? Pour les couples, 2027 peut être une année d’engagement ; pour les célibataires, celle où se précise ce qu’ils cherchent vraiment. À partir du 9 août et jusqu’au 24 décembre, Saturne est rétrograde. Ce qui a été convenu au printemps revient sur la table à l’automne.',
        'Du 15 juillet au 2 septembre, Mars traverse ton signe et rend tes désirs plus directs. Vénus, ta planète maîtresse, suit du 14 septembre au 8 octobre. Ces semaines se prêtent particulièrement à la tendresse et à la réconciliation. Du 7 au 28 octobre, Mercure est rétrograde et reprend sa marche directe dans la Balance. Aborde alors ouvertement les malentendus plutôt que de les lisser.',
      ],
      career: [
        'Jusqu’au 26 juillet, Jupiter se trouve dans ta maison XI, en sextile à ton signe. Collègues, amis et réseaux te font avancer davantage que les combats en solitaire. Du 10 juin au 4 juillet, Mercure rétrograde traverse ta maison de la carrière : projets et candidatures demandent alors un second tour. Avec Saturne dans ton secteur des partenariats, il en va de même pour les contrats et les collaborations : négocie avec précision et fixe les rôles par écrit.',
        'À partir du 26 juillet, Jupiter rejoint ta maison XII. Une bonne part du travail se fait alors en coulisses. Ce peut être une belle période pour élaborer des concepts, te former ou mener un projet qui n’est pas encore public. Côté argent, la rétrogradation de Mercure commence le 7 octobre dans ta maison II. En octobre, examine dépenses et décomptes avec un soin particulier.',
      ],
      firstHalf: [
        'Le premier semestre est sociable. Jupiter renforce les amitiés et les projets communs, et dès le 13 avril il reprend sa marche directe. Du 9 février au 3 mars, Mercure rétrograde dans tes maisons du travail et de l’amour : au bureau, mieux vaut alors mettre les accords par écrit.',
        'Saturne en Bélier se fait sentir tout du long. Les relations demandent de la clarté, et cela leur fait du bien sur la durée.',
      ],
      secondHalf: [
        'À partir de la mi-juillet, l’année devient plus personnelle : Mars entre dans ton signe le 15 juillet, et l’éclipse de Lune du 18 juillet tombe dans ta maison du foyer et de la famille. Ensuite, Jupiter se retire dans ta maison XII. Accorde-toi du calme quand tu en as besoin.',
        'Septembre et octobre appartiennent à Vénus et à Mercure dans ton signe. Quand Saturne reprend sa marche directe le 24 décembre, tu sais généralement mieux quelles relations tu veux emmener dans la nouvelle année.',
      ],
    },
    scorpio: {
      description:
        'Horoscope Scorpion 2027 : Jupiter soutient ta carrière jusqu’en juillet, les éclipses relient travail et foyer. Amour, argent et dates clés.',
      summary: [
        'En 2027, Jupiter met tes objectifs professionnels en lumière jusqu’à fin juillet, et les éclipses entretiennent la tension entre carrière et vie de famille.',
        'Toute l’année, Saturne exige de la discipline au quotidien : dans le travail, les routines et la façon dont tu gères ton énergie.',
        'L’automne marque ton point culminant personnel, avec Mars et Vénus dans ton signe.',
      ],
      love: [
        'Vénus se trouve dans ton signe en tout début d’année, jusqu’au 7 janvier, puis de nouveau du 8 octobre au 1er novembre. Mars suit du 2 septembre au 16 octobre. L’automne est donc la période où tu ressens et dégages le plus d’attirance. Du 7 au 28 octobre, Mercure commence sa rétrogradation dans le Scorpion : des thèmes anciens ou un amour passé peuvent se manifester. Durant ces semaines, évite de trancher uniquement à l’instinct.',
        'En hiver, du 9 février au 3 mars, Mercure recule entre tes maisons de l’amour et de la famille. Les discussions sur la vie commune que tu imagines avec ton ou ta partenaire demandent alors de la patience. Les éclipses du 6 février et du 17 août tombent dans ta maison du foyer, ce qui peut faire entrer dans le couple des questions de logement et de famille.',
      ],
      career: [
        'Jusqu’au 26 juillet, Jupiter occupe ta maison X, en carré à ton signe. Il offre des occasions de visibilité et d’évolution, mais aussi la tentation de vouloir trop à la fois. L’éclipse totale de Soleil du 2 août se situe elle aussi dans ton secteur professionnel et se prête à choisir une direction en conscience. Dès le 26 juillet, Jupiter passe dans ta maison XI, où réseaux et groupes te soutiennent.',
        'Saturne séjourne toute l’année dans ta maison VI. Il demande si ton quotidien de travail est tenable sur la durée : les pauses, l’organisation, la charge que tu acceptes de porter. Côté argent, Mercure rétrograde du 10 juin au 4 juillet vers ta maison des finances partagées. Contrats, crédits ou frais communs méritent alors un second examen.',
      ],
      firstHalf: [
        'Le premier semestre est placé sous le signe du métier. Tant que Jupiter est rétrograde, c’est-à-dire jusqu’au 13 avril, beaucoup de choses mûrissent en silence ; au printemps, elles peuvent prendre forme. L’éclipse annulaire de Soleil du 6 février tombe dans ta maison du foyer. Ton refuge est-il vraiment à la hauteur quand le travail te demande autant ?',
        'Mars est rétrograde du 10 janvier au 1er avril, entre tes maisons des réseaux et de la carrière. Le travail d’équipe peut sembler laborieux. À partir d’avril, tout devient plus fluide.',
      ],
      secondHalf: [
        'Avec l’éclipse totale de Soleil du 2 août et l’éclipse de Lune du 17 août, la question de l’équilibre entre vie professionnelle et vie privée revient sur le devant de la scène. Ensuite, l’année devient plus intime : Mars entre dans ton signe le 2 septembre, Vénus le 8 octobre.',
        'Mercure est rétrograde du 7 au 28 octobre : il part de ton signe et termine sa course dans ta maison XII, celle du retrait. Saturne recule du 9 août au 24 décembre dans ton secteur du travail. Envisage la fin de l’automne comme un temps de rangement plutôt que de grand démarrage.',
      ],
    },
    sagittarius: {
      description:
        'Horoscope Sagittaire 2027 : Jupiter, ton maître, ouvre de nouveaux horizons jusqu’en juillet, puis cap sur la carrière. Amour, argent, dates.',
      summary: [
        'En 2027, Jupiter, ton maître, forme jusqu’au 26 juillet un trigone à ton signe et ouvre des horizons : voyages, études, nouveaux points de vue.',
        'À partir de fin juillet, la carrière passe au premier plan, car Jupiter se trouve alors dans ta maison des objectifs et des responsabilités.',
        'Toute l’année, Saturne renforce ce qui te tient à cœur, si tu es prêt à t’engager.',
      ],
      love: [
        'Vénus visite ton signe deux fois en 2027 : du 7 janvier au 3 février, puis du 1er au 25 novembre. Ce sont les semaines où aller vers les autres te semble le plus simple. Saturne occupe toute l’année ta maison V, celle de l’amour et de la créativité. L’amour n’en devient pas plus lourd, mais plus sérieux. Ce que tu entretiens grandit ; ce que tu laisses filer en arrière-plan perd de son charme.',
        'Uranus poursuit sa route en Gémeaux, ton secteur du couple. Ton ou ta partenaire a besoin d’air, et toi aussi peut-être. Du 10 juin au 4 juillet, Mercure rétrograde entre dans cette maison. Les échanges sur la proximité et la distance se passent mieux quand on prend son temps, à deux.',
      ],
      career: [
        'Jusqu’au 26 juillet, Jupiter se tient dans ta maison IX. Formation, études, projets avec l’étranger ou écrits personnels sont placés sous une bonne étoile. L’éclipse pénombrale de Lune, aux premières heures du 21 février, tombe dans ta maison X et montre ce qui, dans ta vie professionnelle, demande à être clos. Mars est rétrograde du 10 janvier au 1er avril, d’abord dans ton secteur professionnel : un projet peut alors stagner avant de repartir.',
        'À partir du 26 juillet, Jupiter est en Vierge, dans ta maison X. Il peut apporter des responsabilités, de la visibilité ou une prochaine étape professionnelle, souvent avec davantage de travail à la clé. Côté argent, Mercure entame sa rétrogradation le 10 juin dans ta maison des finances partagées. Vérifie contrats et dépenses communes avant de t’engager.',
      ],
      firstHalf: [
        'L’année commence avec Vénus dans ton signe et un Jupiter qui te donne envie de nouveauté. Du 9 février au 3 mars, Mercure rétrograde dans tes maisons du foyer et de la communication : les projets familiaux demandent alors une seconde concertation.',
        'Dès avril, Jupiter reprend sa marche directe, et un voyage ou une formation que tu repousses depuis longtemps peut prendre forme.',
      ],
      secondHalf: [
        'Fin juillet, Jupiter rejoint ton secteur professionnel, et le second semestre gagne en direction. Du 9 août au 24 décembre, Saturne rétrograde traverse ta maison de l’amour et de la créativité. Demande-toi à quoi tu veux vraiment donner ton cœur.',
        'L’automne te donne beaucoup d’énergie : Mars traverse ton signe du 16 octobre au 25 novembre, Vénus du 1er au 25 novembre. Du 7 au 28 octobre, Mercure rétrograde dans ta maison XII, celle du retrait. Accorde-toi du repos avant de te lancer en novembre.',
      ],
    },
    capricorn: {
      description:
        'Horoscope Capricorne 2027 : Saturne, ton maître, te met au défi côté foyer et famille. Amour, travail, argent, semestres et dates clés.',
      summary: [
        'En 2027, Saturne, ton maître, séjourne toute l’année en Bélier et place au centre le foyer, la famille et tes fondations intérieures.',
        'Jusqu’à fin juillet, Jupiter en Lion parle de confiance, d’intimité et d’argent partagé.',
        'À partir du 26 juillet, Jupiter en Vierge élargit ton regard : voyages, études, nouvelles perspectives.',
      ],
      love: [
        'Vénus passe deux fois dans ton signe en 2027 : du 3 février au 1er mars, puis du 25 novembre au 19 décembre. Pendant ces semaines, exprimer tes sentiments te coûte moins. Jusqu’au 26 juillet, Jupiter parcourt ta maison VIII. L’intimité peut gagner en profondeur si tu oses parler de ce qui compte vraiment pour toi.',
        'Le 18 juillet, une éclipse pénombrale de Lune se produit dans ton signe, alors que le Soleil traverse le Cancer, ton secteur du couple. Autour de cette date, tu peux voir où, dans une relation, l’équilibre entre donner et recevoir s’est rompu. Du 10 juin au 4 juillet, Mercure rétrograde justement dans cette maison. Pendant ces semaines, écouter compte plus qu’avoir raison.',
      ],
      career: [
        'Saturne occupe ta maison IV, en carré à ton signe. Vie professionnelle et vie privée se disputent ton temps, et la question de savoir où tu te sens chez toi pèse plus lourd que la prochaine promotion. La rétrogradation de Mercure prend fin le 28 octobre dans ta maison X. Les plans retravaillés à l’automne en sortent plus stables.',
        'Côté argent, 2027 est une année de réorganisation. Jusqu’au 26 juillet, Jupiter se trouve dans ta maison des finances partagées, des crédits et des héritages, et les éclipses du 6 février et du 17 août tombent en Verseau, ta maison II, où se trouve aussi Pluton. Regarde de quoi tu t’es rendu dépendant et ménage-toi une marge de manœuvre. Du 9 février au 3 mars, Mercure rétrograde revient dans cette maison : toute décision d’argent importante mérite un second regard.',
      ],
      firstHalf: [
        'Les premiers mois sont marqués par l’argent : éclipse le 6 février, Mercure rétrograde, Vénus dans ton signe jusqu’au 1er mars. Mars est rétrograde du 10 janvier au 1er avril, entre tes maisons des études et des finances partagées. Les investissements prévus demandent alors plus de temps.',
        'En juin et juillet, les relations occupent le centre, avec Mercure rétrograde dans ton secteur du couple.',
      ],
      secondHalf: [
        'Après l’éclipse de Lune dans ton signe le 18 juillet, Jupiter entre en Vierge le 26 juillet, en trigone à ton signe. Le second semestre s’ouvre ainsi aux voyages, aux études et à la confiance. Du 9 août au 24 décembre, Saturne rétrograde traverse ta maison du foyer : une bonne période pour démêler patiemment les questions familiales.',
        'En fin d’année, ton propre signe s’anime : Vénus y entre le 25 novembre, Mars le même jour. Tu abordes 2028 avec de l’élan.',
      ],
    },
    aquarius: {
      description:
        'Horoscope Verseau 2027 : deux éclipses dans ton signe, Jupiter dans ton secteur du couple jusqu’en juillet. Amour, travail, argent et dates.',
      summary: [
        'En 2027, tu fais le point sur ta place : l’éclipse annulaire de Soleil du 6 février et l’éclipse de Lune du 17 août tombent dans ton signe.',
        'Jusqu’au 26 juillet, Jupiter se trouve dans ton signe opposé et fait des relations et des collaborations le terrain porteur de ton année.',
        'Le second semestre te conduit vers l’intérieur : confiance, intimité et gestion des ressources communes.',
      ],
      love: [
        'Jusqu’au 26 juillet, Jupiter est en Lion, dans ta maison VII. Les autres peuvent beaucoup t’apporter pendant cette période, et une relation peut grandir si tu t’y ouvres. Dans le même temps, Mars est rétrograde du 10 janvier au 1er avril et se trouve en Lion à partir du 21 février. Au printemps, des conflits qui couvaient depuis longtemps peuvent remonter à la surface dans tes relations.',
        'L’éclipse totale de Soleil du 2 août tombe dans ton secteur du couple, l’éclipse de Lune du 17 août dans ton signe. De combien de « je » ton « nous » a-t-il besoin, et de combien de « nous » ton « je » ? Vénus traverse ton signe du 1er au 26 mars, puis de nouveau à partir du 19 décembre : deux bons moments pour te montrer.',
      ],
      career: [
        'Toute l’année, Saturne occupe ta maison III, en sextile à ton signe. Il soutient tout ce qui demande de l’endurance intellectuelle : formations, textes, contrats. Du 7 au 28 octobre, Mercure rétrograde entre tes maisons de la carrière et des études. Pendant cette période, revois tes plans professionnels avant de les mettre en œuvre.',
        'Côté argent, Mercure entame sa première rétrogradation le 9 février dans ta maison II et reprend sa marche directe le 3 mars dans ton signe. Revenus et dépenses méritent en février un examen attentif. À partir du 26 juillet, Jupiter se trouve dans ta maison VIII : finances partagées, argent du couple, placements. Quelque chose peut s’y ouvrir, si tu connais précisément les conditions.',
      ],
      firstHalf: [
        'L’éclipse annulaire de Soleil du 6 février dans ton signe peut ressembler à un coup d’envoi. Qu’as-tu envie de réorienter chez toi ? En mars, Vénus suit dans ton signe. Jusqu’au 1er avril, Mars rétrograde freine le mouvement ; à partir d’avril, tout s’allège.',
        'Du 10 juin au 4 juillet, Mercure rétrograde entre tes maisons du travail et de l’amour. Prévois un peu de marge dans ton quotidien pendant cette période.',
      ],
      secondHalf: [
        'Août est le mois le plus intense de ton année : éclipse totale de Soleil le 2 août dans ton secteur du couple, éclipse de Lune le 17 août dans ton signe. Ensuite, Jupiter est en Vierge, dans ta maison de l’intimité et de la transformation. Le second semestre va en profondeur.',
        'Du 9 août au 24 décembre, Saturne rétrograde traverse ta maison de la communication : règle les accords en suspens. À partir du 19 décembre, Vénus revient dans ton signe et t’accompagne avec douceur vers la nouvelle année.',
      ],
    },
    pisces: {
      description:
        'Horoscope Poissons 2027 : Saturne met de l’ordre dans tes finances, Jupiter dans ton secteur du couple dès juillet. Amour, travail et dates.',
      summary: [
        'En 2027, Saturne séjourne toute l’année en Bélier, dans ta maison de l’argent et de l’estime de soi, et t’invite à bâtir ta sécurité pas à pas.',
        'Jusqu’au 26 juillet, Jupiter soutient ton quotidien de travail et tes routines.',
        'Ensuite, il passe en Vierge, ton signe opposé, et les relations deviennent le terrain le plus important de ton année.',
      ],
      love: [
        'Le second semestre est ta saison des relations : à partir du 26 juillet, Jupiter se trouve dans ta maison VII. Rencontres, engagements et collaborations gagnent en poids, et souvent aussi en chaleur. Le prélude se joue dès l’éclipse pénombrale de Lune de la nuit du 21 février, en Vierge. En février, tu peux voir ce dont tu as besoin dans un couple.',
        'Mars se trouve en Vierge, ton signe opposé, jusqu’au 21 février, puis de nouveau du 14 mai au 15 juillet. Ces périodes peuvent apporter des frictions, mais aussi beaucoup d’attirance. Du 26 mars au 20 avril, Vénus traverse ton signe : le plus beau moment du premier semestre pour te laisser choyer et choyer à ton tour.',
      ],
      career: [
        'Jusqu’au 26 juillet, Jupiter occupe ta maison VI, celle du travail et du quotidien. De nouvelles tâches, une meilleure organisation ou une équipe plus bienveillante sont possibles si tu les recherches activement. Mars est rétrograde du 10 janvier au 1er avril et termine sa course précisément dans cette maison. Au premier trimestre, retravailler est plus avisé que forcer.',
        'Côté argent, Saturne en Bélier montre combien la structure te fait du bien : un budget, un plan d’épargne, des tarifs clairs pour ton travail. Il y reste toute l’année, rétrograde à partir du 9 août. Jusqu’au 24 décembre, tu as le temps de revoir les décisions financières prises au printemps. Du 7 au 28 octobre, Mercure rétrograde entre tes maisons des études et des finances partagées : lis alors les contrats attentivement.',
      ],
      firstHalf: [
        'L’année commence sur une note pensive. Le 9 février, Mercure devient rétrograde dans ton signe et recule jusqu’au 3 mars dans ta maison XII, celle du retrait. Autour de ton anniversaire, mieux vaut examiner tes projets tranquillement que les réaliser aussitôt. L’éclipse de Lune du 21 février tourne ton regard vers tes relations.',
        'Au printemps, Vénus entre dans ton signe, et avec Jupiter qui te porte au quotidien, bien des choses deviennent plus faciles. Du 10 juin au 4 juillet, Mercure rétrograde entre tes maisons de l’amour et de la famille : d’anciens sentiments peuvent se manifester.',
      ],
      secondHalf: [
        'À partir du 26 juillet, Jupiter est en Vierge, et le second semestre appartient à tes relations : couple, amitiés d’égal à égal, collaboration. Du 9 août au 24 décembre, Saturne rétrograde traverse ta maison de l’argent : revois calmement dépenses et engagements.',
        'Octobre apporte la troisième rétrogradation de Mercure. En fin d’année, quand Saturne reprend sa marche directe, tu sens souvent plus clairement ce qui te donne une vraie sécurité.',
      ],
    },
  },
}
