/**
 * Horoscope du mois, février 2027, French. Written natively for French-speaking readers from the
 * same computed sky and the same key days as the German issue (de-2027-02.ts), not translated
 * word for word. Every dated statement follows from the computed sky of February 2027
 * (src/features/astro/monthly/sky.ts, Central European Time) and is checked in
 * src/features/astro/monthly/content.test.ts:
 *   1er février  Mercury moves from Aquarius into Pisces (02:26)
 *   3 février    Venus moves from Sagittarius into Capricorn (15:30)
 *   6 février    New Moon in Aquarius (16:56), also an annular solar eclipse (17° Aquarius)
 *   8 février    Uranus stations direct at 1° Gemini (13:23)
 *   9 février    Mercury stations retrograde at 5° Pisces (18:35), until early March
 *   14 février   First Quarter Moon in Taurus (Saint-Valentin)
 *   18 février   Mercury slips back into Aquarius (13:17); Sun enters Pisces (22:33)
 *   21 février   Full Moon in Virgo (00:24) with a penumbral lunar eclipse (2° Virgo);
 *                retrograde Mars moves from Virgo back into Leo (15:15)
 *   28 février   Last Quarter Moon in Sagittarius
 *   all month: Mars retrograde (since 10 January, until 1 April), Jupiter retrograde in Leo
 *   (until 13 April), Saturn and Neptune in Aries, Pluto in Aquarius.
 *   Eclipses: src/features/astro/yearly/transits.ts (eclipsesOfYear).
 *   Moon in the signs: Sagittarius 1–2, Capricorn 2–5, Aquarius 5–7, Pisces 7–10, Aries 10–12,
 *   Taurus 12–14, Gemini 14–16, Cancer 16–18, Leo 18–20, Virgo 20–22, Libra 22–25,
 *   Scorpio 25–27, Sagittarius 27–28.
 * "Maisons" / "secteurs" are whole-sign solar houses counted from the sun sign, as in German.
 * French typography: a non-breaking space before « : ; ? ! », as everywhere on the site.
 *
 * Editorial line: astrology as a mirror for reflection. No predictions of events, no health,
 * money or legal advice; "peut", "invite à", never "va arriver". Informal "tu".
 */
import type { MonthlyIssue } from './index'

export const FR_2027_02: MonthlyIssue = {
  key: '2027-02',
  year: 2027,
  month: 2,
  published: new Date('2026-12-12T00:00:00Z'),
  modified: new Date('2026-12-12T00:00:00Z'),
  hubIntro:
    'Que réserve février 2027 à ton signe ? Pour chacun des 12 signes, cet horoscope du mois explore l’amour, le travail et l’argent, ton bien-être et les journées qui comptent. Les dates sont calculées à partir du ciel réel ; l’interprétation se lit comme un miroir pour tes propres réflexions, pas comme une prévision.',
  hubOverview: [
    'Février démarre par deux changements de décor : Mercure entre en Poissons le 1er février, Vénus en Capricorne le 3 février. Le 6 février à 16h56, la nouvelle lune en Verseau coïncide avec une éclipse solaire annulaire. En astrologie, une éclipse agit comme une nouvelle lune amplifiée : les thèmes du collectif, de la liberté et des projets d’avenir pèsent plus lourd qu’un simple recommencement.',
    'Le 8 février, Uranus reprend sa marche directe à 1° Gémeaux, après cinq mois de recul. Dès le lendemain, le 9 février, Mercure s’arrête à 5° Poissons puis repart en arrière jusqu’au début mars. Le 18 février, il retombe en Verseau, et le soir même le Soleil entre en Poissons. La seconde quinzaine se prête donc mieux aux relectures, aux questions et aux reprises qu’aux signatures précipitées.',
    'Le jour de la Saint-Valentin, le 14 février, le premier quartier se forme en Taureau, signe du plaisir et de la constance. Dans la nuit du 20 au 21 février, la pleine lune en Vierge s’accompagne d’une éclipse lunaire pénombrale. Le 21 février également, Mars, toujours rétrograde, revient en Lion, où Jupiter recule lui aussi. Courage et expression de soi demandent de la patience ces semaines-ci. Le dernier quartier en Sagittaire, le 28 février, clôt le mois sur un regard tourné vers l’avant.',
  ],
  signs: {
    aries: {
      description:
        'Horoscope Bélier février 2027 : Mars revient en Lion le 21 février, éclipse dans ta maison des amis, Vénus en maison X. Amour, travail et dates clés.',
      teaser: 'Mars, ton maître, recule dans ton secteur du cœur à partir du 21 février, et l’éclipse du 6 février redistribue les cartes de tes amitiés.',
      overview: [
        'Ce mois de février opère un glissement que tu perçois surtout de l’intérieur. Le 6 février, la nouvelle lune en Verseau, doublée d’une éclipse solaire annulaire, tombe dans ta maison XI : amis, groupes et projets d’avenir. Tu remarques peut-être qu’un cercle où tu te sentais bien depuis longtemps ne te correspond plus tout à fait, ou qu’une nouvelle communauté t’attire.',
        'Mars, ton maître, reste rétrograde mais quitte la Vierge le 21 février pour revenir en Lion. Ton attention passe alors des obligations et de l’organisation vers la joie, l’amour et la création. Ce que tu avais lancé de ce côté à l’automne peut revenir sur la table. Saturne et Neptune séjournent tout le mois dans ton signe et te rappellent que l’endurance va de pair avec une image claire de toi-même.',
      ],
      love: [
        'En amour, février a des airs de retrouvailles. À partir du 21 février, Mars recule dans ta maison V, où Jupiter est déjà rétrograde depuis un moment. Une ancienne flamme, un vieux rêve de temps partagé ou un loisir que tu partageais avec quelqu’un peut refaire surface. Prends le temps de vérifier si le sentiment appartient au présent ou s’il n’est qu’un joli souvenir.',
        'Pour la Saint-Valentin, le 14 février, le premier quartier se forme en Taureau, dans ton secteur des valeurs et des plaisirs. Un petit cadeau bien choisi en dit plus long qu’un grand geste. Célibataire, demande-toi d’abord ce que tu cherches vraiment avant d’accepter un premier verre.',
      ],
      career: [
        'Vénus entre en Capricorne le 3 février, dans ta maison X, et y reste jusqu’à la fin du mois. Amabilité et fiabilité t’ouvrent des portes, surtout auprès de ta hiérarchie ou de clients importants. Une discussion sur ton rôle peut se dérouler bien plus agréablement que tu ne le crains.',
        'Mercure devient rétrograde le 9 février en Poissons, dans ta maison XII. Des choses restées en coulisses se rappellent à toi. À partir du 18 février, il repasse en Verseau et touche tes réseaux : un ancien contact peut redevenir utile. La pleine lune en Vierge du 21 février éclaire ton quotidien de travail. Côté argent, le premier quartier en Taureau invite à faire un état des lieux sans émotion.',
      ],
      wellbeing: [
        'Dès le 18 février, le Soleil traverse les Poissons, ton secteur de la retraite intérieure. Pour un signe de feu, cela ressemble parfois à un moteur au point mort. Pourtant, c’est maintenant que tu recharges tes forces pour le mois de ton anniversaire. Réserve-toi des soirées sans programme, dors plus longtemps quand tu le peux, et ne laisse pas l’impatience de Mars rétrograde te pousser en avant.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Vénus entre en Capricorne', text: 'Du charme au travail : une bonne journée pour aller vers une personne dont tu aimerais le soutien.' },
        { date: '2027-02-06', title: 'Nouvelle lune en Verseau', text: 'L’éclipse solaire tombe dans ta maison des amis. Quelles personnes veux-tu à tes côtés cette année ?' },
        { date: '2027-02-11', title: 'La Lune dans ton signe', text: 'Ta volonté est nette. Mets-la au service d’une cause qui te tient à cœur.' },
        { date: '2027-02-21', title: 'Mars revient en Lion', text: 'Ton maître retourne dans ton secteur du cœur. Les vieux sentiments méritent un regard honnête.' },
      ],
    },
    taurus: {
      description:
        'Horoscope Taureau février 2027 : éclipse solaire en maison X, premier quartier dans ton signe à la Saint-Valentin, Uranus direct. Amour, argent, dates.',
      teaser: 'L’éclipse du 6 février place ta trajectoire professionnelle au centre, et le jour de la Saint-Valentin, la Lune croissante brille dans ton propre signe.',
      overview: [
        'Pour toi, février est un mois d’aiguillage professionnel. La nouvelle lune du 6 février, une éclipse solaire annulaire, tombe dans ta maison X, celle du parcours, de la réputation et de la direction. Une décision qui mûrit en toi depuis un moment peut gagner en clarté. Pas besoin d’un saut spectaculaire : parfois, il suffit de s’avouer où l’on veut vraiment aller.',
        'Le 8 février, Uranus redevient direct en Gémeaux, dans ton secteur des revenus et des biens. Des évolutions autour de l’argent, bloquées depuis des mois, se remettent en mouvement. Vénus, ta planète maîtresse, entre le 3 février en Capricorne, un signe de terre comme le tien, et réveille l’envie d’horizons, d’apprentissage, peut-être d’un voyage préparé avec soin.',
      ],
      love: [
        'Jusqu’au 3 février, Vénus traverse le Sagittaire, ta maison VIII : les premiers jours appartiennent à l’intimité et à la confiance. Ensuite, l’amour s’élargit et devient plus curieux. Avec Vénus dans ta maison IX, tu peux être attiré par des personnes qui pensent autrement ou viennent d’ailleurs. En couple, un projet commun qui dépasse le quotidien fait du bien à ton couple.',
        'Le 14 février, le premier quartier se forme dans ton signe : une Saint-Valentin où tu sens précisément ce qui te plaît. Mars recule jusqu’au 21 février dans ton secteur du flirt et de la romance ; si l’histoire est toute neuve, mieux vaut laisser le temps faire. La pleine lune en Vierge du 21 février tombe dans ce même secteur et t’invite à célébrer la joie sans arrière-pensée.',
      ],
      career: [
        'L’éclipse dans ta maison X pose une question simple : ton travail correspond-il encore à ce que tu sais faire et à ce que tu veux ? Mercure recule à partir du 9 février en Poissons, ton secteur des équipes et des réseaux. Les accords pris en groupe méritent une seconde lecture. Dès le 18 février, il revient en Verseau, dans ta maison X : une ancienne proposition ou un échange avec un responsable peut alors refaire surface.',
        'Côté finances, Uranus apporte des idées neuves. Examine soigneusement toute piste de revenu complémentaire au lieu de foncer à l’instinct. Saturne et Neptune occupent le Bélier, ta maison XII : toutes les inquiétudes qui surgissent la nuit ne résistent pas à la lumière du jour.',
      ],
      wellbeing: [
        'À partir du 18 février, le Soleil passe en Poissons, dans ton secteur des amitiés. Une soirée avec des proches peut te ressourcer davantage qu’une pause en solitaire. Le 21 février, Mars entre en Lion, dans ta maison du foyer, où l’ambiance risque de s’animer. Garde malgré tout ton chez-toi comme un lieu de repos, et repousse les gros travaux jusqu’à ce que Mars reprenne sa marche directe.',
      ],
      keyDays: [
        { date: '2027-02-06', title: 'Nouvelle lune en Verseau', text: 'Éclipse solaire dans ta maison X : note la direction dans laquelle tu veux évoluer.' },
        { date: '2027-02-08', title: 'Uranus redevient direct', text: 'Du mouvement du côté des revenus. Tes idées pour l’argent peuvent grandir, avec un plan.' },
        { date: '2027-02-14', title: 'Premier quartier en Taureau', text: 'La Lune dans ton signe le jour de la Saint-Valentin : fais-toi plaisir et fais plaisir, à ton rythme.' },
        { date: '2027-02-21', title: 'Pleine lune en Vierge', text: 'Joie et créativité en pleine lumière. Qu’est-ce qui t’amuse sans avoir besoin d’être utile ?' },
      ],
    },
    gemini: {
      description:
        'Horoscope Gémeaux février 2027 : Uranus redevient direct dans ton signe, Mercure rétrograde en maison X. Amour, travail et toutes les dates clés du mois.',
      teaser: 'Uranus reprend sa marche directe dans ton signe le 8 février, la veille du jour où Mercure, ton maître, recule dans ton secteur professionnel.',
      overview: [
        'Le 8 février, Uranus redevient direct à 1° Gémeaux. Depuis la fin de l’été, il reculait dans ton signe, et bien des choses que tu voulais changer chez toi ont plutôt mûri qu’éclos. Elles peuvent maintenant se montrer. Peut-être oses-tu un nouveau style, une nouvelle posture, ou simplement une phrase que tu retiens depuis longtemps.',
        'La nouvelle lune du 6 février, une éclipse solaire annulaire en Verseau, tombe dans ta maison IX, celle des études, des voyages et des convictions. C’est une forte impulsion pour penser au-delà de ton horizon habituel. Une formation, un cours de langue ou un lieu qui t’appelle peut prendre une forme plus concrète ces semaines-ci.',
      ],
      love: [
        'Vénus séjourne jusqu’au 3 février en Sagittaire, ton signe opposé, et offre à tes relations un début de mois chaleureux. Elle passe ensuite en Capricorne, dans ta maison VIII. L’amour devient plus grave et plus profond : il est question de confiance, de ce que tu partages avec l’autre et de la distance à laquelle tu laisses vraiment quelqu’un approcher.',
        'Le 28 février, le dernier quartier en Sagittaire touche ton secteur du couple. Un bon moment pour faire le tri à deux : qu’est-ce qui a fait ses preuves, qu’est-ce qui pèse sur ton couple ? Célibataire, tu remarques peut-être que tu prêtes attention à d’autres qualités qu’autrefois.',
      ],
      career: [
        'Mercure, ton maître, entre en Poissons le 1er février, dans ta maison X, et y devient rétrograde le 9 février. Présentations, candidatures et échanges avec ta hiérarchie demandent une double vigilance. Envoie tes messages importants un peu moins vite. À partir du 18 février, Mercure repasse en Verseau, et la période se prête alors à rafraîchir tes connaissances ou à planifier une formation.',
        'Ce même 18 février, le Soleil entre en Poissons et braque le projecteur sur ta carrière : ce que tu rends visible maintenant se remarque. Saturne en Bélier, dans ton secteur des réseaux, récompense les contacts entretenus avec sincérité. Côté argent, relis les contrats avant que Mercure ne reparte en marche directe début mars.',
      ],
      wellbeing: [
        'Mars recule jusqu’au 21 février dans ta maison du foyer, et la pleine lune en Vierge éclaire justement ce secteur. Tensions familiales ou désordre à la maison peuvent te coûter plus d’énergie que d’habitude. Une pièce rangée, un appel apaisé avec un proche ou un dimanche libre chez toi peuvent te faire du bien. Ensuite, Mars rejoint ton secteur de la communication, et ton esprit retrouve sa vivacité.',
      ],
      keyDays: [
        { date: '2027-02-08', title: 'Uranus redevient direct', text: 'Uranus repart dans ton signe. Quel changement en toi veux-tu montrer maintenant ?' },
        { date: '2027-02-09', title: 'Mercure devient rétrograde', text: 'Ton maître dans ta maison X : relis courriels et dossiers deux fois avant de dire oui.' },
        { date: '2027-02-15', title: 'La Lune dans ton signe', text: 'Une journée débordante d’idées. Note-les et choisis-en une à poursuivre.' },
        { date: '2027-02-21', title: 'Pleine lune en Vierge', text: 'Foyer et famille en lumière : de quoi ton refuge a-t-il besoin pour te porter à nouveau ?' },
        { date: '2027-02-28', title: 'Dernier quartier en Sagittaire', text: 'Le couple passe au crible. Une discussion ouverte fait circuler l’air.' },
      ],
    },
    cancer: {
      description:
        'Horoscope Cancer février 2027 : Vénus dans ton secteur du couple dès le 3, éclipse en maison VIII, Mars en maison II. Amour, travail, argent, dates clés.',
      teaser: 'Vénus entre dans ton signe opposé le 3 février et adoucit tes relations, tandis que Mars met tes finances en discussion à partir du 21 février.',
      overview: [
        'Février t’emmène en profondeur. La nouvelle lune du 6 février, également éclipse solaire annulaire, tombe dans ta maison VIII, celle des liens, de la confiance et des ressources communes. Tu peux te demander sur quoi tu t’appuies et ce que tu retiens peut-être depuis trop longtemps. Signe d’eau, tu ressens souvent ces mouvements avant de pouvoir les nommer.',
        'Le 21 février, Mars rétrograde revient en Lion, dans ton secteur de l’argent et de l’estime de soi, où Jupiter recule aussi. Dépenses, tarifs et valeur de ton travail passent au premier plan. Dès le 18 février, le Soleil traverse les Poissons, un signe d’eau comme le tien, dans ta maison des grands horizons, ce qui allège nettement l’humeur en fin de mois.',
      ],
      love: [
        'Le 3 février, Vénus entre en Capricorne, ton signe opposé, et y reste jusqu’à la fin du mois. Pour le couple, c’est l’une des plus douces périodes de l’hiver. L’affection se montre dans la fiabilité : quelqu’un qui est là quand il l’a promis. Avec ton partenaire, tu peux parler de projets qui dépassent le mois prochain.',
        'Célibataire, tu croises peut-être une personne plus posée et plus mûre que tes coups de cœur habituels. Laisse sa chance à cette rencontre, même si l’étincelle ne jaillit pas tout de suite. Pour la Saint-Valentin, le premier quartier en Taureau tombe dans ta maison des amis : une soirée entre amis peut apporter autant de chaleur qu’un tête-à-tête.',
      ],
      career: [
        'Mars recule jusqu’au 21 février en Vierge, ton secteur de la communication et des petits déplacements, et la pleine lune du 21 février y tombe aussi. Négociations, appels et arrangements avec voisins ou frères et sœurs peuvent traîner. Reste aimable, mais ferme. Saturne et Neptune en Bélier, dans ta maison X, réclament des objectifs clairs plutôt que de vagues espoirs.',
        'Pour l’argent, le milieu du mois compte. Mercure devient rétrograde le 9 février et, dès le 18 février, il recule dans ta maison VIII. Crédits, comptes partagés ou questions d’assurance méritent une lecture attentive. À partir du 21 février, Mars occupe ton secteur financier : les achats de frustration se révèlent rarement payants.',
      ],
      wellbeing: [
        'Le dernier quartier en Sagittaire, le 28 février, tombe dans ton secteur du quotidien et des habitudes. Il t’invite à lâcher une routine qui ne t’apporte plus rien. Uranus redevient direct le 8 février dans ta maison XII : une agitation que tu ne t’expliquais pas peut enfin se dénouer. Chaleur, plat réconfortant et soirée qui se termine tôt ne sont pas une faiblesse ce mois-ci, mais une façon de prendre soin de toi.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Vénus entre en Capricorne', text: 'Vénus dans ton secteur du couple : pour quelques semaines, les relations deviennent plus calmes et plus engagées.' },
        { date: '2027-02-06', title: 'Nouvelle lune en Verseau', text: 'Éclipse dans ta maison de la confiance : que veux-tu relâcher pour respirer plus librement ?' },
        { date: '2027-02-17', title: 'La Lune dans ton signe', text: 'Tes émotions sont claires et fortes. Une bonne journée pour te faire du bien.' },
        { date: '2027-02-21', title: 'Mars revient en Lion', text: 'L’argent et l’estime de soi passent devant. Réfléchis avant de dépenser.' },
      ],
    },
    leo: {
      description:
        'Horoscope Lion février 2027 : Mars revient dans ton signe le 21 février, éclipse solaire dans ton secteur du couple, Jupiter rétrograde. Amour et travail.',
      teaser: 'L’éclipse solaire du 6 février place tes relations sous les projecteurs, et le 21 février, Mars revient dans ton signe.',
      overview: [
        'Le 6 février, la nouvelle lune se forme en Verseau, ton signe opposé, et prend la forme d’une éclipse solaire annulaire. Pour toi, c’est l’éclipse des relations : couple, amitiés proches et alliances professionnelles. Tu sens peut-être plus nettement que d’habitude ce dont tu as besoin chez l’autre et ce que tu veux toi-même apporter.',
        'Le 21 février, Mars rétrograde revient dans ton signe, où Jupiter recule lui aussi depuis décembre. Deux planètes freinent dans ton propre signe : on peut avoir l’impression de rouler frein à main serré. Profite de ce temps pour peaufiner ta façon de te présenter plutôt que de la forcer. Ce que tu prépares maintenant portera d’autant plus loin au printemps.',
      ],
      love: [
        'Avec l’éclipse dans ton secteur du couple, février n’est pas un mois pour les demi-mesures. Dans une relation, un sujet repoussé depuis longtemps peut revenir sur la table. À partir du 18 février, Mercure rétrograde retourne en Verseau : une conversation qui avait mal tourné obtient une seconde chance. Écoute attentivement avant de répondre.',
        'Jusqu’au 3 février, Vénus traverse le Sagittaire, ton secteur du flirt et du jeu, et les premiers jours sont légers et joueurs. Elle passe ensuite en Capricorne, dans ta maison du travail : l’affection se manifeste davantage par l’entraide que par les grandes déclarations. Le 28 février, le dernier quartier en Sagittaire te rappelle que le plaisir aussi a besoin d’être entretenu.',
      ],
      career: [
        'Vénus en Capricorne rend ton quotidien professionnel plus agréable dès le 3 février. La collaboration avec tes collègues devient plus fluide, et de petites améliorations dans ton organisation portent leurs fruits. Le jour de la Saint-Valentin, le premier quartier en Taureau tombe dans ta maison X : une bonne journée pour faire avancer un projet d’un cran.',
        'Côté argent, la prudence s’impose. Mars recule jusqu’au 21 février en Vierge, ta maison II, et la pleine lune de la nuit du 20 au 21 février l’éclaire. Un bilan de tes rentrées et de tes dépenses montre où tu es plus généreux que de raison. Saturne en Bélier, dans ton secteur des études, plaide pour un apprentissage solide plutôt que pour les raccourcis.',
      ],
      wellbeing: [
        'Mars et Jupiter rétrogrades dans ton signe peuvent te rendre impatient : tu voudrais davantage que ce qui est possible pour l’instant. Une activité physique qui te plaît t’aide à évacuer le trop-plein d’énergie sans qu’il se retourne contre toi ou contre les autres. À partir du 18 février, le Soleil, ton maître, passe en Poissons, dans ta maison VIII. Les heures calmes de réflexion font alors autant partie de ton mois que ton éclat.',
      ],
      keyDays: [
        { date: '2027-02-06', title: 'Nouvelle lune en Verseau', text: 'L’éclipse dans ton signe opposé : qu’attends-tu des personnes qui partagent ta route ?' },
        { date: '2027-02-14', title: 'Premier quartier en Taureau', text: 'Un coup de pouce professionnel. Montre ce sur quoi tu travailles.' },
        { date: '2027-02-19', title: 'La Lune dans ton signe', text: 'Tu rayonnes de chaleur et de présence. Une soirée avec des gens qui t’apprécient te fait du bien.' },
        { date: '2027-02-21', title: 'Mars revient en Lion', text: 'Mars retrouve ton signe. Planifie avant de te lancer.' },
      ],
    },
    virgo: {
      description:
        'Horoscope Vierge février 2027 : pleine lune et éclipse lunaire dans ton signe le 21 février, Mercure rétrograde dans ton secteur du couple. Amour, travail.',
      teaser: 'La pleine lune du 21 février se lève dans ton signe, avec une éclipse lunaire, et le même jour Mars rétrograde quitte la Vierge.',
      overview: [
        'Dans la nuit du 20 au 21 février, la pleine lune se forme dans ton signe, accompagnée d’une éclipse lunaire pénombrale. C’est le point culminant de ton mois. Une pleine lune dans son propre signe montre ce que l’on a accompli ces derniers mois et où l’on se surmène. L’éclipse renforce la question : que veux-tu faire autrement à l’avenir pour rester fidèle à toi-même ?',
        'Le même jour, Mars rétrograde quitte ton signe et revient en Lion, dans ta maison XII. La pression qui pesait sur toi depuis la fin de l’automne se relâche. Mars reviendra encore chez toi en mai ; d’ici là, tu as le temps de trier tranquillement à quoi tu veux vraiment consacrer ton énergie.',
      ],
      love: [
        'Mercure, ton maître, entre le 1er février en Poissons, ton signe opposé, et y devient rétrograde le 9 février. Dans le couple, des malentendus peuvent surgir, ou un vieux sujet revenir. Parle lentement, pose des questions et ne suppose pas tout de suite le pire. À partir du 18 février, le Soleil rejoint lui aussi les Poissons et place l’autre au centre pendant quatre semaines.',
        'Vénus entre le 3 février en Capricorne, dans ta maison de l’amour et des joies du cœur. Un signe de terre comme le tien : la romance se vit de façon simple et sincère. Une invitation à un bon repas sans chichis peut toucher davantage qu’une Saint-Valentin planifiée à la minute.',
      ],
      career: [
        'La nouvelle lune du 6 février, une éclipse solaire annulaire, tombe dans ton secteur du quotidien et de l’organisation. Une façon de travailler qui t’épuise depuis longtemps demande à être remplacée. Peut-être une nouvelle tâche se présente-t-elle, ou réalises-tu qu’il te manque un outil pour gagner du temps. Ici, les petits ajustements valent mieux qu’un grand bouleversement.',
        'Le 8 février, Uranus redevient direct en Gémeaux, dans ta maison X. Des projets de changement de poste ou de nouveau rôle, restés au point mort, se remettent à rouler. Avec Mercure rétrograde, la règle reste la même : vérifie contrats et engagements plutôt que de te précipiter. Pour l’argent, Saturne en Bélier, dans ta maison VIII, invite à mettre de l’ordre dans les obligations partagées.',
      ],
      wellbeing: [
        'Une pleine lune dans ton signe peut te rendre plus sensible qu’à l’ordinaire. Autour du 21 février, évite de trop remplir ton agenda. Accorde-toi ce qui t’apaise : une longue promenade, une étagère bien rangée, un livre. À partir du 21 février, avec Mars dans ta maison XII, tu as besoin de davantage de sommeil et de calme. Ce n’est pas un recul, c’est une préparation.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Vénus entre en Capricorne', text: 'Vénus dans ta maison du cœur : la joie et la romance peuvent rester simples et vraies.' },
        { date: '2027-02-08', title: 'Uranus redevient direct', text: 'Les changements professionnels repartent. Mets tes idées par écrit.' },
        { date: '2027-02-09', title: 'Mercure devient rétrograde', text: 'Ton maître dans ton signe opposé : précise une fois de plus ce que tu voulais dire.' },
        { date: '2027-02-21', title: 'Pleine lune en Vierge', text: 'Pleine lune et éclipse dans ton signe. Salue ce que tu as réussi et lâche ce qui t’épuise.' },
      ],
    },
    libra: {
      description:
        'Horoscope Balance février 2027 : éclipse solaire dans ta maison du cœur, Vénus au foyer dès le 3, Mercure rétrograde au travail. Amour et vie pro.',
      teaser: 'L’éclipse du 6 février tombe dans ton secteur de l’amour et de la créativité, pendant que Vénus, ta maîtresse, embellit ton foyer dès le 3 février.',
      overview: [
        'La nouvelle lune du 6 février est pour toi un nouveau départ du cœur. Éclipse solaire annulaire en Verseau, un signe d’air comme le tien, elle tombe dans ta maison V : amour, jeu, créativité et tout ce qui te rend vivant. Tu retrouves peut-être une passion, ou tu sens que tu as envie de t’accorder plus de joie que ces derniers temps.',
        'Vénus, ta planète maîtresse, entre le 3 février en Capricorne, dans ton secteur du foyer et de la famille. Jusqu’à la fin du mois, ton chez-toi devient l’endroit où tu puises ta force. À partir du 18 février, le Soleil traverse les Poissons, ta maison du travail quotidien : le train-train réclame alors de nouveau plus d’attention.',
      ],
      love: [
        'Avec l’éclipse dans ta maison du cœur, un flirt, un coup de foudre ou une rencontre créative peut marquer le mois. Célibataire, tu peux rester ouvert sans t’engager. En couple, propose une nouveauté qui fasse rire l’un comme l’autre.',
        'Saturne et Neptune séjournent tout le mois en Bélier, ton signe opposé. Les relations demandent de l’honnêteté : où idéalises-tu l’autre, et où fais-tu trop de concessions ? Vénus en Capricorne offre un cadre chaleureux à ces questions. Une soirée douillette à la maison peut devenir le plus beau moment de la Saint-Valentin.',
      ],
      career: [
        'Mercure recule à partir du 9 février en Poissons, ton secteur du quotidien professionnel, puis dès le 18 février en Verseau. Au travail, des réunions peuvent être décalées, des logiciels faire des caprices ou des tâches revenir alors que tu les croyais terminées. Prévois des marges et garde une trace écrite de ce qui a été convenu.',
        'Le 21 février, Mars rétrograde revient en Lion, ta maison des réseaux, où Jupiter recule également. Les projets d’équipe demandent de la patience, et un ancien contact peut reprendre de ses nouvelles. Côté argent, le premier quartier en Taureau du 14 février invite à parler des dépenses communes.',
      ],
      wellbeing: [
        'Mars recule jusqu’au 21 février dans ta maison XII, et la pleine lune en Vierge y tombe le même jour. Dans la première quinzaine, tu te sens peut-être plus fatigué que tu ne saurais l’expliquer. Soirées calmes, musique et temps sans obligations t’aident à retrouver ton équilibre intérieur. Après la pleine lune, tout devient sensiblement plus léger.',
        'Le dernier quartier en Sagittaire, le 28 février, tombe dans ton secteur de la communication. Une bonne journée pour répondre aux messages que tu repousses depuis longtemps.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Vénus entre en Capricorne', text: 'Ta planète maîtresse s’installe dans ton secteur du foyer. Embellis ton intérieur avant d’y inviter du monde.' },
        { date: '2027-02-06', title: 'Nouvelle lune en Verseau', text: 'Éclipse solaire dans ta maison du cœur : qu’as-tu envie de refaire avec plaisir ?' },
        { date: '2027-02-18', title: 'Le Soleil entre en Poissons', text: 'Le quotidien de travail passe devant. Organise ta semaine avant qu’elle ne t’organise.' },
        { date: '2027-02-24', title: 'La Lune dans ton signe', text: 'Une journée d’harmonie et de beauté. Tranche enfin une décision que tu repousses depuis longtemps.' },
      ],
    },
    scorpio: {
      description:
        'Horoscope Scorpion février 2027 : éclipse solaire au foyer, premier quartier dans ton secteur du couple à la Saint-Valentin, Mars en maison X. Amour, travail.',
      teaser: 'L’éclipse du 6 février touche ton foyer, et à partir du 21 février, Mars, ton maître, occupe ta maison X.',
      overview: [
        'La nouvelle lune du 6 février, une éclipse solaire annulaire en Verseau, tombe dans ta maison IV : foyer, famille, racines et sentiment d’être enfin arrivé quelque part. Pluton, ton maître moderne, s’y trouve aussi. Le début du mois devient ainsi un temps pour réfléchir à tes origines, ou à la manière dont tu veux habiter et vivre à l’avenir.',
        'Mars, ton maître traditionnel, revient le 21 février en Lion, dans ta maison X, où Jupiter recule également. Les projets professionnels peuvent s’étirer et les décisions venues d’en haut se faire attendre. C’est l’occasion de consolider ta position plutôt que de te battre à l’extérieur.',
      ],
      love: [
        'Le jour de la Saint-Valentin, le premier quartier se forme en Taureau, ton signe opposé et ton secteur du couple. Cette journée t’invite à offrir à l’être aimé quelque chose qui dure : du temps, de l’attention, un mot sincère. Célibataire, tu sens peut-être que tu aspires à la stabilité plus qu’à l’aventure.',
        'Mercure entre le 1er février en Poissons, dans ta maison de la romance, et y devient rétrograde le 9 février. Des lettres d’amour jamais envoyées ou un ancien béguin peuvent te revenir en mémoire. À partir du 18 février, le Soleil occupe ce secteur : l’envie de tendresse et de jeu grandit vers la fin du mois.',
      ],
      career: [
        'Vénus entre le 3 février en Capricorne, dans ton secteur de la communication. Négociations, échanges et demandes écrites passent avec un mélange convaincant de gentillesse et de clarté. Profite de la première partie du mois, avant que Mercure ne devienne rétrograde, pour tout ce qui exige une signature.',
        'Dès le 21 février, Mars se trouve dans ta maison X. Si les choses coincent au travail, demande-toi si tu luttes contre quelque chose que tu ne peux de toute façon pas changer. La pleine lune en Vierge du 21 février tombe dans ton secteur des réseaux : un contact peut t’offrir un nouveau regard sur ton activité. Côté argent, le dernier quartier en Sagittaire du 28 février fournit une bonne occasion de faire le bilan du mois.',
      ],
      wellbeing: [
        'Saturne et Neptune occupent tout le mois le Bélier, ton secteur du quotidien et des habitudes. Des horaires fixes pour dormir, manger et bouger te donnent plus de stabilité que tu ne le penses. L’éclipse dans ta maison du foyer suggère que ton refuge mérite davantage d’attention. Libère un coin qui n’appartient qu’à toi.',
        'Uranus redevient direct le 8 février en Gémeaux, dans ta maison VIII. Les questions de contrôle et de confiance peuvent alors sembler plus légères.',
      ],
      keyDays: [
        { date: '2027-02-06', title: 'Nouvelle lune en Verseau', text: 'Éclipse dans ta maison du foyer : où te sens-tu réellement à l’abri ?' },
        { date: '2027-02-14', title: 'Premier quartier en Taureau', text: 'Saint-Valentin dans ton signe opposé : montre ton affection par la constance.' },
        { date: '2027-02-21', title: 'Mars revient en Lion', text: 'Ton maître dans ta maison X : rassemble tes forces plutôt que de foncer.' },
        { date: '2027-02-26', title: 'La Lune dans ton signe', text: 'Ton intuition est affûtée. Fais-lui confiance pour une question personnelle.' },
      ],
    },
    sagittarius: {
      description:
        'Horoscope Sagittaire février 2027 : Vénus quitte ton signe le 3 février, pleine lune en maison X, dernier quartier chez toi le 28. Amour, travail, argent.',
      teaser: 'Vénus passe dans ton secteur de l’argent le 3 février, et la pleine lune du 21 février met ta direction professionnelle en lumière.',
      overview: [
        'Les premiers jours de février se vivent encore sous le signe de Vénus chez toi. Le 3 février, elle entre en Capricorne, dans ta maison des finances, des biens et de l’estime de soi. Ton regard glisse ainsi de ton rayonnement vers la question de ce qui te porte vraiment. C’est moins glamour, mais peut-être plus important pour ton année.',
        'La nouvelle lune du 6 février, une éclipse solaire annulaire, tombe dans ta maison III, celle de la communication, de l’apprentissage et du voisinage. Des idées neuves, un cours ou un projet où tu écris ou prends la parole peuvent naître ici. Jupiter, ton maître, recule tout le mois en Lion, et Mars l’y rejoint à partir du 21 février. Les projets de voyage et d’études mûrissent avant de décoller.',
      ],
      love: [
        'Le 8 février, Uranus redevient direct en Gémeaux, dans ton secteur du couple. Une relation qui a beaucoup changé ces derniers mois retrouve de l’élan. Célibataire, tu croises peut-être quelqu’un qui te surprend. Laisse de la place à l’inattendu, sans t’y perdre.',
        'Mercure, puis à partir du 18 février le Soleil, traversent les Poissons, ta maison du foyer. Les conversations sur la vie commune, la famille ou un lieu à partager prennent du poids. Avec Mercure rétrograde dès le 9 février, mieux vaut clarifier ce qui reste en suspens entre toi et l’autre plutôt que de faire de nouvelles promesses.',
      ],
      career: [
        'La pleine lune de la nuit du 20 au 21 février tombe dans ta maison X, accompagnée d’une éclipse lunaire pénombrale. Mars occupait ce secteur depuis fin novembre, rétrograde depuis janvier, et le quitte le même jour. Ce qui coinçait au travail devient visible : un projet peut trouver sa conclusion, ou tu réalises qu’une direction ne te convient plus.',
        'Côté argent, Vénus en Capricorne apporte calme et bon sens dès le 3 février et t’aide à établir un budget ou à renégocier des tarifs. Saturne en Bélier, dans ton secteur de la créativité, récompense le travail qui demande de la patience, pas les coups de tête.',
      ],
      wellbeing: [
        'Le 28 février, le dernier quartier se forme dans ton signe : une conclusion paisible pour un mois agité. Lâche ce qui t’a fatigué et fais de la place pour le printemps. Avec Jupiter et Mars rétrogrades en Lion, l’envie d’ailleurs peut te démanger. Une petite escapade près de chez toi, un nouveau livre ou un dîner de cuisine étrangère suffit parfois à apaiser ton besoin d’espace.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Vénus entre en Capricorne', text: 'Vénus quitte ton signe. Place maintenant à ce qui te donne de la sécurité.' },
        { date: '2027-02-06', title: 'Nouvelle lune en Verseau', text: 'Éclipse dans ton secteur de la communication : quelle idée veux-tu porter dans le monde ?' },
        { date: '2027-02-08', title: 'Uranus redevient direct', text: 'Le mouvement revient dans tes relations. Reste curieux.' },
        { date: '2027-02-21', title: 'Pleine lune en Vierge', text: 'Ta carrière en pleine lumière. Nomme ce qui a réussi et ce qui doit changer.' },
        { date: '2027-02-28', title: 'Dernier quartier en Sagittaire', text: 'La Lune dans ton signe : fais le bilan et recharge-toi pour le mois qui vient.' },
      ],
    },
    capricorn: {
      description:
        'Horoscope Capricorne février 2027 : Vénus dans ton signe dès le 3 février, éclipse solaire en maison II, Mercure rétrograde. Amour, travail et dates clés.',
      teaser: 'Vénus entre dans ton signe le 3 février et te rend particulièrement séduisant jusqu’à la fin du mois.',
      overview: [
        'Le 3 février, Vénus entre dans ton signe. Jusqu’à la fin du mois, tu parais plus ouvert, plus chaleureux et plus accessible que d’habitude, et ton entourage le remarque. Un Capricorne montre rarement ses sentiments avec éclat. Ces semaines-ci, il t’est plus facile non seulement de donner affection et reconnaissance, mais aussi de les recevoir.',
        'Trois jours plus tard, le 6 février, la nouvelle lune en Verseau tombe dans ta maison de l’argent et de l’estime de soi. Il s’agit d’une éclipse solaire annulaire, donc d’une impulsion puissante pour réorganiser tes finances. Tu réalises peut-être que tu vends ton travail en dessous de sa valeur, ou qu’une dépense ne correspond plus à tes priorités.',
      ],
      love: [
        'Avec Vénus dans ton signe, février est ton mois pour l’amour. Inutile de te travestir pour plaire. En couple, tu peux montrer combien l’autre compte pour toi. Célibataire, accepte les invitations, même si elles te semblent inhabituelles au départ.',
        'Le 14 février, le premier quartier se forme en Taureau, dans ta maison de la romance et des joies du cœur. Pour un signe de terre comme toi, c’est une Saint-Valentin faite de tendresse et de plaisirs simples : un bon repas, une promenade, un compliment sincère. Jusqu’au 3 février, Vénus traverse encore le Sagittaire, ta maison XII, et les premiers jours restent discrets et tournés vers l’intérieur.',
      ],
      career: [
        'Mercure entre le 1er février en Poissons, dans ton secteur de la communication, et y devient rétrograde le 9 février. Courriels, appels, contrats : tout ce qui passe par les mots réclame une double attention. Une courte question de vérification suffit souvent à dissiper un malentendu. À partir du 18 février, Mercure recule dans ta maison II : des factures en attente et d’anciens devis peuvent refaire surface.',
        'La pleine lune en Vierge du 21 février tombe dans ton secteur des études et des voyages lointains. Un projet de formation ou de départ peut alors prendre une forme nette. Uranus redevient direct le 8 février dans ta maison du travail quotidien : les nouvelles méthodes reprennent de la vitesse.',
      ],
      wellbeing: [
        'Saturne, ton maître, séjourne tout le mois en Bélier, ta maison du foyer. Les responsabilités y restent lourdes. Avec Vénus dans ton signe, tu disposes pourtant de plus de légèreté. Autorise-toi ce qui te plaît, tout simplement : un nouveau vêtement, des fleurs sur la table, une soirée où tu n’as rien à prouver.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Vénus entre en Capricorne', text: 'Vénus dans ton signe : ton charme a le vent en poupe jusqu’à la fin du mois.' },
        { date: '2027-02-06', title: 'Nouvelle lune en Verseau', text: 'Éclipse solaire dans ta maison de l’argent : combien vaut ton temps ?' },
        { date: '2027-02-09', title: 'Mercure devient rétrograde', text: 'Choisis tes mots avec soin : relis les messages importants avant de les envoyer.' },
        { date: '2027-02-14', title: 'Premier quartier en Taureau', text: 'Saint-Valentin dans ta maison du cœur : laisse de la place au plaisir et à la romance.' },
        { date: '2027-02-21', title: 'Pleine lune en Vierge', text: 'Envie d’ailleurs et d’apprendre : quel objectif veux-tu vraiment viser cette année ?' },
      ],
    },
    aquarius: {
      description:
        'Horoscope Verseau février 2027 : nouvelle lune et éclipse solaire dans ton signe le 6 février, Uranus direct, Mars dans ton secteur du couple. Amour, travail.',
      teaser: 'Le 6 février, la nouvelle lune se forme dans ton signe sous forme d’éclipse solaire annulaire : ton vrai nouveau départ de l’année.',
      overview: [
        'Février commence pour toi par un coup de tonnerre. Le 6 février, la nouvelle lune se forme dans ton propre signe, et il s’agit d’une éclipse solaire annulaire. En astrologie, c’est l’un des moments les plus forts pour un recommencement personnel. Quelle version de toi veux-tu vivre dans les mois à venir ? Tu n’as pas besoin de connaître la réponse tout de suite, mais la question mérite d’être prise au sérieux.',
        'Deux jours plus tard, Uranus, ton maître moderne, redevient direct en Gémeaux, dans ta maison de la joie et de la créativité. L’envie de projets personnels revient. Le 18 février, Mercure rétrograde regagne ton signe, et ce même jour le Soleil quitte le Verseau. La seconde quinzaine se prête à retravailler les idées nées en début de mois.',
      ],
      love: [
        'Le 21 février, Mars rétrograde revient en Lion, ton signe opposé, où Jupiter recule également. Dans le couple, cela peut créer des frictions : de vieux conflits se manifestent, ou tu remarques que ton rythme et celui de l’autre ne concordent plus. Plutôt que d’esquiver, dis franchement ce dont tu as besoin, et écoute ce dont l’autre a besoin.',
        'À partir du 3 février, Vénus séjourne en Capricorne, dans ta maison XII. Les sentiments grandissent désormais à l’abri des regards. Un amour silencieux ou une tendresse que tu ne veux pas encore montrer a le droit de prendre son temps.',
      ],
      career: [
        'Mercure entre le 1er février en Poissons, dans ton secteur de l’argent, et y devient rétrograde le 9 février. Factures, questions de salaire et tarifs méritent une double vérification. Dès le 18 février, le Soleil occupe lui aussi ce secteur : la valeur de ton travail devient une vraie question. Prépare soigneusement toute discussion d’argent au lieu de négocier à l’improviste.',
        'La pleine lune du 21 février tombe dans ta maison VIII, celle de l’argent partagé et des engagements. Un bon moment pour mettre de l’ordre dans les frais communs ou les contrats en cours. Saturne en Bélier, dans ton secteur de la communication, exige des mots clairs plutôt que des sous-entendus.',
      ],
      wellbeing: [
        'Une éclipse dans ton propre signe peut bousculer. Tu te sens peut-être plus agité ou plus survolté que d’habitude autour du 6 février. Accorde-toi de l’espace : une promenade seul, une longue nuit de sommeil, une liste de ce que tu veux transformer. Pluton dans ton signe approfondit ce processus ; le changement prend du temps, et tu as le droit de le prendre.',
        'Pour la Saint-Valentin, le premier quartier en Taureau tombe dans ta maison du foyer. Une soirée tranquille entre tes quatre murs peut être exactement ce qu’il te faut.',
      ],
      keyDays: [
        { date: '2027-02-06', title: 'Nouvelle lune en Verseau', text: 'Éclipse solaire dans ton signe : écris ce que tu veux changer en toi cette année.' },
        { date: '2027-02-08', title: 'Uranus redevient direct', text: 'Ton maître moderne repart. Les projets créatifs retrouvent de l’élan.' },
        { date: '2027-02-09', title: 'Mercure devient rétrograde', text: 'Les questions d’argent demandent de la patience. Vérifie les chiffres avant d’approuver.' },
        { date: '2027-02-18', title: 'Mercure revient en Verseau', text: 'Mercure regagne ton signe. Reprends les plans esquissés en début de mois.' },
        { date: '2027-02-21', title: 'Mars revient en Lion', text: 'Mars dans ton signe opposé : les relations demandent franchise et patience.' },
      ],
    },
    pisces: {
      description:
        'Horoscope Poissons février 2027 : Mercure rétrograde dans ton signe, Soleil chez toi dès le 18 février, pleine lune côté couple. Amour, travail.',
      teaser: 'Mercure devient rétrograde dans ton signe le 9 février, et le 18 février le Soleil ouvre ta propre saison.',
      overview: [
        'Le 1er février, Mercure entre dans ton signe, et le 9 février il s’y arrête à 5° Poissons avant de repartir en arrière. Ces semaines-ci, tes pensées tournent souvent autour de toi-même : qui es-tu devenu, et que veux-tu faire autrement ? Ce n’est pas de la rumination, mais un inventaire honnête. Note ce qui te vient à l’esprit.',
        'Le 18 février, le Soleil entre dans ton signe et ta saison commence. Avant cela, le 6 février, la nouvelle lune en Verseau, une éclipse solaire annulaire, tombe dans ta maison XII. La première quinzaine devient ainsi un temps de clôture et d’au revoir. Ce que tu laisses partir consciemment maintenant fait de la place à ce qui veut venir avec le mois de ton anniversaire.',
      ],
      love: [
        'La pleine lune de la nuit du 20 au 21 février se forme en Vierge, ton signe opposé, accompagnée d’une éclipse lunaire pénombrale. Les relations sont en pleine lumière : que donnes-tu, que reçois-tu, et l’équilibre est-il encore juste ? Mars, présent dans ce secteur depuis fin novembre et rétrograde depuis janvier, le quitte le même jour. Les frottements des dernières semaines peuvent ensuite s’apaiser.',
        'Avec Mercure rétrograde dans ton signe, il se peut que tes mots ne disent pas tout à fait ce que tu penses. Demande plutôt comment ils ont été reçus. Vénus en Capricorne dès le 3 février, dans ta maison des amitiés, rend la compagnie des personnes chères particulièrement précieuse.',
      ],
      career: [
        'Vénus apporte de la chaleur à tes réseaux à partir du 3 février. Des contacts issus de groupes, d’associations ou du cercle amical peuvent t’être utiles professionnellement. Le 21 février, Mars rétrograde revient en Lion, dans ton secteur du quotidien de travail, où Jupiter recule aussi. Les processus au bureau peuvent ralentir. Termine ce qui traîne avant d’en prendre davantage.',
        'Côté argent, Saturne et Neptune séjournent en Bélier, ta maison II. De l’ordre et un regard lucide sur tes chiffres t’aident plus que l’espoir. Le dernier quartier en Sagittaire, le 28 février, tombe dans ta maison X et se prête à un bilan de tes objectifs.',
      ],
      wellbeing: [
        'À partir du 18 février, avec le Soleil dans ton signe, ton énergie revient peu à peu. D’ici là, tu as le droit d’y aller doucement. Musique, eau, peinture ou simplement des heures sans plan t’aident à recharger tes batteries. Uranus redevient direct le 8 février dans ton secteur du foyer : des changements dans le logement ou la famille, restés figés, recommencent à couler.',
      ],
      keyDays: [
        { date: '2027-02-01', title: 'Mercure entre en Poissons', text: 'Mercure dans ton signe : tes pensées deviennent plus imagées, tes mots plus personnels.' },
        { date: '2027-02-08', title: 'La Lune dans ton signe', text: 'Une journée où tu peux te fier à ton ressenti. Prends du temps pour toi.' },
        { date: '2027-02-09', title: 'Mercure devient rétrograde', text: 'Mercure recule dans ton signe. Vérifie que tu as vraiment dit ce que tu pensais.' },
        { date: '2027-02-18', title: 'Le Soleil entre en Poissons', text: 'Ta saison commence. Montre-toi, même si cela te semble encore discret.' },
        { date: '2027-02-21', title: 'Pleine lune en Vierge', text: 'Éclipse lunaire dans ton signe opposé : tes relations demandent un équilibre honnête.' },
      ],
    },
  },
}
