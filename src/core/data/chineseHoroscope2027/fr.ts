/**
 * Horoscope chinois 2027 (année de la Chèvre de Feu) en français : France, Belgique, Suisse,
 * Québec. Écrit pour ce marché, pas traduit de l'allemand. Tutoiement, typographie française
 * (espace insécable avant les signes doubles et à l'intérieur des guillemets).
 */
import type { Chinese2027Texts } from '../chineseHoroscope2027'
import { chineseDateFormatter } from '../chineseNewYear'
import { capitalize, ofSign, signWithArticle } from '../chineseSignGrammar'

/** French readers search for the Ox as "Buffle" and as "Bœuf". */
const withAlias = (sign: string, name: string) => (sign === 'ox' ? `${name} (Bœuf)` : name)

export const FR: Chinese2027Texts = {
  year: 2027,
  modified: new Date('2026-12-14T00:00:00Z'),
  hubMeta: {
    title: "Horoscope chinois 2027 : l'année de la Chèvre de Feu",
    description:
      "Horoscope chinois 2027 : l'année de la Chèvre de Feu commence le 6 février. Calcule ton signe chinois selon ta date de naissance et découvre ton année.",
  },
  hubH1: "Horoscope chinois 2027 : l'année de la Chèvre de Feu",
  hubIntro:
    "Trouve ton signe chinois à partir de ta date de naissance, avec les dates exactes du Nouvel An depuis 1930, puis lis ce que l'année de la Chèvre de Feu représente, selon la tradition, pour chacun des douze animaux.",
  animalH1: (sign, name) => `${withAlias(sign, name)} : signe chinois et horoscope chinois 2027`,
  animalMeta: {
    title: (sign, name) =>
      sign === 'ox' ? `Horoscope chinois 2027 ${ofSign('fr', sign, name)} (Bœuf) : amour, travail` : `Horoscope chinois 2027 ${ofSign('fr', sign, name)} : amour, travail, années`,
    description: (sign, name, years) =>
      `Horoscope chinois 2027 ${ofSign('fr', sign, name)} : amour, travail, famille sous la Chèvre de Feu. Années de naissance : ${years}.`,
  },
  bannerTitle: '2027 : année de la Chèvre de Feu (à partir du 6 février)',
  bannerText:
    "L'année de la Chèvre de Feu (Dīng Wèi, 丁未) s'étend du 6 février 2027 au 25 janvier 2028. Jusqu'au 5 février 2027 inclus, c'est encore l'année du Cheval de Feu.",
  newYearTitle: 'Nouvel An chinois 2027 : date, heure et animal',
  newYear: [
    "En 2027, le Nouvel An chinois tombe le samedi 6 février. Il commence avec la nouvelle lune, en général la deuxième après le solstice d'hiver, calculée à l'heure de Pékin. L'année du Cheval de Feu se termine alors et celle de la Chèvre commence. Son tronc céleste est Dīng, le Feu yin, et sa branche terrestre Wèi, la Chèvre : ensemble, ils donnent Dīng Wèi (丁未), la Chèvre de Feu, 44e année du cycle de soixante ans. La précédente avait commencé le 9 février 1967 ; la suivante reviendra en 2087. L'année 2027 s'achève le 25 janvier 2028.",
    "La date est la même partout où l'on fête le Nouvel An, puisque le calendrier se règle sur Pékin, où la nouvelle lune survient à 23 h 56. En heure locale, elle a lieu à 16 h 56 à Paris, à Bruxelles, à Genève et à Zurich, et à 10 h 56 à Montréal, au Québec. Les familles se retrouvent la veille au soir, le vendredi 5 février, pour le repas du réveillon. Les festivités se prolongent ensuite deux semaines, jusqu'à la fête des Lanternes du 20 février 2027, le quinzième jour du premier mois. Dans beaucoup de villes, les défilés des communautés chinoises ont souvent lieu le week-end le plus proche.",
    "La tradition décrit la Chèvre comme un animal doux, attentionné et artiste. Le Feu yin du tronc Dīng est souvent comparé à la flamme d'une bougie : il éclaire et réchauffe sans dévorer. Une année de la Chèvre de Feu se lit donc davantage comme une invitation à soigner les liens, la beauté et la patience que comme une course aux conquêtes. Ce sont des pistes de réflexion, pas des prévisions.",
    "Tous les systèmes ne changent pas d'animal le jour du Nouvel An. En astrologie des Quatre Piliers (BaZi), l'année bascule à Lìchūn, le début du printemps, le 4 février 2027 à l'heure de Pékin (au Québec, c'est encore le soir du 3 février). Les animaux de ce site suivent le calendrier lunaire, donc la date du Nouvel An. Pour une naissance en janvier ou au début de février, c'est donc la date du Nouvel An qui tranche : le tableau ci-dessous donne le premier et le dernier jour de chaque année.",
  ],
  tableTitle: 'Quel est mon signe chinois ? Années de naissance de 1930 à 2031',
  tableIntro:
    "L'année chinoise ne commence pas le 1er janvier, mais au Nouvel An, entre le 21 janvier et le 20 février. Une naissance en janvier ou au début de février relève donc souvent de l'animal de l'année précédente. Exemple : en 1985, le Nouvel An tombait le 20 février, si bien qu'une personne née le 10 février 1985 est encore Rat de Bois (ligne 1984). Pour chaque année, le tableau indique l'animal, l'élément, le yin ou le yang, ainsi que le premier et le dernier jour.",
  calculatorNote:
    'Né en janvier ou au début de février ? Vérifie dans le tableau des années si ton anniversaire tombe avant ou après le Nouvel An chinois.',
  newYearFacts: [
    { label: 'Date', value: 'samedi 6 février 2027' },
    { label: 'Animal', value: 'Chèvre (yin)' },
    { label: 'Élément', value: 'Feu (tronc céleste Dīng)' },
    { label: 'Durée', value: 'du 6 février 2027 au 25 janvier 2028' },
    { label: 'Nouvelle lune', value: '16 h 56 à Paris, Bruxelles, Genève et Zurich (10 h 56 à Montréal)' },
    { label: 'Fête des Lanternes', value: 'samedi 20 février 2027' },
  ],
  relationsTitle: 'Les douze animaux face à la Chèvre de Feu',
  animalTitle: (sign, name) => {
    if (sign === 'goat') return `La Chèvre en 2027 : ton année, celle de la Chèvre de Feu`
    return `${capitalize(signWithArticle('fr', sign, name))} en 2027, année de la Chèvre de Feu`
  },
  formatDate: chineseDateFormatter('fr-FR'),
  anchors: { year: (y) => `annee-${y}`, animal: 'horoscope-2027', newYear: 'nouvel-an-chinois-2027', table: 'annees' },
  labels: {
    newYearOn: 'Nouvel An',
    tableLink: 'Voir le tableau des années',
    yearHeader: 'Année',
    animalHeader: 'Animal',
    elementHeader: 'Élément',
    startHeader: 'Premier jour',
    endHeader: 'Dernier jour',
    goatYears: 'Années de la Chèvre',
    love: 'Amour',
    career: 'Travail et carrière',
    family: 'Famille et amis',
    wellbeing: 'Bien-être',
    tradition: 'Tradition et porte-bonheur',
    mantra: 'Mantra',
    question: 'Une question pour toi',
    hubLink: 'Nouvel An chinois 2027 et toutes les années depuis 1930',
  },
  animals: {
    rat: {
      relation: "Nuisance (Liù Hài) · l'Eau face au Feu",
      intro:
        "Entre le Rat et la Chèvre, la doctrine des branches terrestres parle de nuisance (Liù Hài, 子未害). Il ne s'agit pas d'un affrontement déclaré, plutôt d'une suite de petits décalages, de phrases qui tombent à côté. L'élément ajoute sa nuance : ton signe porte l'Eau, l'année brûle d'un Feu yin. L'Eau peut tempérer la flamme, mais une chaleur douce et continue finit aussi par la faire s'évaporer. Cette année t'invite donc moins aux coups d'éclat qu'à repérer où ton énergie s'échappe sans que personne, pas même toi, ne s'en aperçoive. Douceur, patience, goût du beau : les qualités de la Chèvre ne sont pas tes réflexes premiers, et c'est justement ce qui les rend instructives.",
      love:
        "Ton esprit vif trouve toujours la bonne réplique. En 2027, l'écoute pourrait pourtant peser plus lourd que l'esprit. Une remarque anodine, un oubli, un « on verra » lancé trop vite : ce sont ces petites choses que la Chèvre met en lumière, avant qu'elles ne se transforment en rancœur muette. En couple, une soirée sans programme, où personne n'organise rien, rapproche parfois plus qu'un week-end millimétré. Si ton cœur est libre, demande-toi si tu observes les gens pour les comprendre ou pour te protéger d'eux.",
      career:
        "Au travail, tu flaires souvent les occasions avant tout le monde. La tradition associe pourtant l'année de la Chèvre à la coopération, à la création et à la patience plutôt qu'au coup gagnant. C'est peut-être le moment d'entretenir ton réseau au lieu de t'en servir : prendre des nouvelles d'une ancienne collègue, partager une information utile, présenter deux personnes faites pour s'entendre. Une question peut t'accompagner : quand tu anticipes, est-ce par lucidité ou par inquiétude ? La reconnaissance naît parfois de ce que tu transmets plus que de ce que tu remportes.",
      family:
        "Dans ton entourage, c'est souvent toi qui organises, retiens les anniversaires et trouves les solutions. En 2027, tu peux desserrer un peu cette fonction. La nuisance entre Rat et Chèvre se lit, dans la sagesse populaire, comme une affaire de malentendus entre proches : un mot reçu autrement qu'il était pensé. Plutôt que de tirer tes conclusions en silence, pose une question de plus. Un repas où personne n'a rien à préparer éclaire parfois davantage qu'une longue explication.",
      wellbeing:
        "L'Eau longtemps exposée à la chaleur finit par s'évaporer. Prends cette image comme un repère : remarque les soirs où ta tête continue de calculer alors que la journée est finie. Une promenade le long d'une rivière, un carnet pour y déposer les pensées en suspens ou une heure sans écran peuvent t'aider à revenir à toi.",
      tradition:
        "Pour le Rat, la nuisance de 2027 fait partie des cas où la coutume conseille de « saluer Tai Sui », la divinité de l'année : certains se rendent au temple au début de l'année, d'autres gardent sur eux un petit objet rouge ou une amulette. C'est un geste de respect, pas une protection. Dans la lecture populaire, l'année sourit surtout au Lapin, au Cochon et au Cheval. L'astrologie chinoise te donne traditionnellement les chiffres 2 et 3, avec le bleu, l'or et le vert pour couleurs.",
      mantra: "« La douceur ne m'enlève rien. »",
      question: "Qui, autour de toi, n'attend pas une solution, mais simplement ta présence ?",
    },
    ox: {
      relation: 'Opposition (Chōng) · Terre nourrie par le Feu',
      intro:
        "Sur la roue des douze animaux, le Buffle, que beaucoup appellent aussi le Bœuf, fait exactement face à la Chèvre. La tradition parle d'opposition (Chōng, 丑未冲) et dit qu'en 2027 ton signe « heurte Tai Sui », la divinité qui préside à l'année. S'y ajoute la punition (Xíng) qui relie Buffle, Chèvre et Chien, dite « punition du pouvoir » (恃势之刑). Le vocabulaire est sévère ; l'idée l'est moins. Un vis-à-vis te montre surtout ce que ta propre place te cache. La Chèvre suit l'humeur et l'émotion, toi le plan et la parole donnée. Pourtant, les deux signes appartiennent à la Terre, et le Feu de l'année nourrit la Terre : le point de friction peut aussi devenir un point de chaleur.",
      love:
        "En couple, 2027 peut poser une question simple : quelle marge laisses-tu à l'autre ? Le Buffle aime avec ses mains. Il répare l'étagère, porte les cartons, reste quand d'autres partent. L'année de la Chèvre t'invite à rendre cette tendresse audible, avec des mots. Si la personne que tu aimes paraît plus changeante ou plus sensible que d'habitude, ce n'est pas forcément un problème à régler ; parfois, il suffit de laisser passer l'humeur comme on laisse passer une averse. Célibataire, tu peux remarquer si tu écartes d'emblée celles et ceux qui fonctionnent autrement que toi.",
      career:
        "Ta force professionnelle, c'est l'endurance. Quand une organisation change, que les rôles sont redistribués ou qu'un dossier réclame soudain un virage créatif, ta patience peut être mise à l'épreuve. Le face-à-face avec la Chèvre rappelle que constance et souplesse ne s'excluent pas. Tu peux te demander si ton besoin de sécurité te donne de la liberté ou t'en retire. Les grandes décisions n'ont pas à être prises dans l'urgence : de bonnes raisons suffisent, et la fiabilité tranquille finit souvent par être reconnue.",
      family:
        "En famille, tu es souvent le pilier contre lequel on s'appuie sans y penser. L'année de ton vis-à-vis peut bousculer les rôles anciens : quelqu'un attend peut-être plus de légèreté de ta part, ou c'est toi qui aimerais être un peu porté à ton tour. Comme Buffle, Chèvre et Chien forment aussi un groupe de tension, observe le sens du devoir entre parents, frères et sœurs. Quelles tâches assumes-tu par habitude, lesquelles par conviction ? Une amitié avec quelqu'un dont la vie ne ressemble pas du tout à la tienne peut élargir ton regard.",
      wellbeing:
        "Une terre qui reçoit beaucoup de feu devient chaude, mais aussi sèche. Accorde-toi des moments où tu ne portes rien : du temps dehors, de la musique, un travail manuel juste pour le plaisir, comme poncer un vieux meuble ou rempoter des plantes. Prendre soin de toi commence peut-être par poser le fardeau avant que quelqu'un ne te le demande.",
      tradition:
        "Opposition et punition à la fois : le Buffle fait partie des signes à qui la coutume suggère de rendre hommage à Tai Sui en 2027. Selon les familles, on visite un temple, on porte un bracelet rouge ou l'on garde une amulette, en signe de respect plutôt que comme un bouclier. Les alliés traditionnels de l'année sont le Lapin, le Cochon et le Cheval. Tes chiffres porte-bonheur sont traditionnellement le 1 et le 4, tes couleurs le blanc, le jaune et le vert.",
      mantra: "« Rester solide n'empêche pas de plier un peu. »",
      question: "Quelle règle de ton quotidien mériterait une exception pendant l'année de la Chèvre ?",
    },
    tiger: {
      relation: 'Aucun lien de branches · le Bois nourrit le Feu',
      intro:
        "Le Tigre et la Chèvre n'ont aucun lien classique dans les branches terrestres : ni harmonie, ni opposition. Le jeu se situe ailleurs, du côté des éléments. Ton signe appartient au Bois, et le Bois alimente le Feu. Sous la Chèvre de Feu, tu deviens en quelque sorte le combustible de l'année : ton courage, tes idées et ton enthousiasme réchauffent ceux qui t'entourent. L'image est belle, mais elle a un revers, car une bûche qui donne sans compter finit par se consumer. 2027 peut être l'année où tu choisis en conscience ce qui mérite ta flamme.",
      love:
        "En amour, tu fonces, tu dis les choses, tu aimes fort. La Chèvre apporte une note plus tendre, presque joueuse, qui peut adoucir ta fougue sans l'éteindre. Tu découvres peut-être que la délicatesse n'a rien d'une faiblesse. Dans une relation installée, regarde qui soutient qui en ce moment : si c'est surtout toi qui donnes, apprendre à recevoir fait aussi partie de l'amour. Et si une histoire commence, rien n'oblige à tout décider dès le premier mois. L'année préfère les rapprochements lents, les lettres qu'on relit, les secondes rencontres.",
      career:
        "Côté travail, l'année peut t'offrir des terrains où entraîner les autres : une équipe à lancer, un projet collectif, une initiative dans ton association ou ton quartier. Veille à ce que ton engagement soit vu et qu'il te revienne de manière juste. L'enthousiasme ne remplace pas un accord clair sur qui fait quoi et à qui revient le mérite. Si tu portes un projet à bout de bras, dis-le tôt, avant que la fatigue ne parle à ta place. Ta meilleure contribution n'est pas forcément la plus bruyante.",
      family:
        "Avec tes amis, tout prend vite des airs d'aventure : projets communs, voyages, longues soirées. Sous la Chèvre, des formes de lien plus discrètes peuvent compter davantage, comme un appel sans raison ou une visite quand quelqu'un traverse un moment difficile. En famille, ta franchise rafraîchit, mais elle peut aussi blesser sans que tu t'en rendes compte. Demander de temps en temps comment tes mots ont été reçus montre à tes proches une force attentive, et pas seulement une force.",
      wellbeing:
        "Pour un Tigre, s'arrêter demande souvent un effort. Pendant cette année de Feu, il peut être utile de prévoir le repos comme un engagement : des plages où tu n'es pas joignable, une activité physique choisie pour le plaisir plutôt que pour la performance, et des soirées où tu n'as personne à motiver.",
      tradition:
        "Comme aucun lien de branches ne relie le Tigre à la Chèvre, la tradition ne te range ni parmi les alliés de l'année ni parmi les signes qui saluent Tai Sui. Ces alliés sont le Lapin et le Cochon, réunis avec la Chèvre dans le trio du Bois, ainsi que le Cheval, l'ami secret de la Chèvre. Dans l'astrologie chinoise, tes chiffres porte-bonheur sont traditionnellement le 1, le 3 et le 4 ; tes couleurs, le bleu, le gris et l'orange.",
      mantra: '« Je choisis ce qui mérite ma flamme. »',
      question: 'À qui ou à quoi donnes-tu de ton énergie en ce moment sans que rien ne te revienne ?',
    },
    rabbit: {
      relation: "Trio d'harmonie (Sān Hé) avec la Chèvre et le Cochon",
      intro:
        "La tradition chinoise réunit le Lapin, la Chèvre et le Cochon dans un triangle d'harmonie (Sān Hé, 亥卯未) placé sous le signe du Bois, et c'est toi qui en occupes le centre. L'année de la Chèvre te met donc en terrain connu : gentillesse, goût du beau, égards pour les autres, ses valeurs sont aussi les tiennes. Ton Bois nourrit en même temps le Feu de l'année. Ce sont peut-être tes talents les plus doux qui sont appelés en premier : apaiser, embellir, créer des lieux où chacun se sent bien.",
      love:
        "Pour l'amour, la tradition considère l'année de la Chèvre comme bienveillante envers ton signe. Plutôt que de t'y reposer, prends-la comme une occasion de dire plus nettement ce que tu souhaites. Le Lapin contourne volontiers les conflits, et ce qui lui tient à cœur reste parfois non dit. En 2027, l'harmonie peut prendre un autre visage que le silence : celui d'une franchise chaleureuse. Côté rencontres, les liens naissent peut-être là où il fait bon vivre, dans un atelier de céramique, un jardin partagé ou un dîner chez des amis.",
      career:
        "Au travail, l'ambiance de l'année peut porter les métiers de création, de conseil ou d'accompagnement, comme un climat favorable et non comme une promesse. Si une idée liée à l'écriture, au design ou au soin des autres mûrit en toi depuis longtemps, elle mérite d'être prise au sérieux. Ta prudence naturelle est un atout. La vraie question est ailleurs : connais-tu ta valeur ? Tu défends souvent mieux les intérêts des autres que les tiens, et une demande de reconnaissance formulée calmement n'a rien d'égoïste.",
      family:
        "Entre amis, c'est souvent toi qui arrondis les angles et réunis tout le monde autour d'une table. En 2027, ce rôle peut être à la fois beau et fatigant. On peut lire le trio avec la Chèvre et le Cochon comme une image de tes liens : les proches qui ressentent les choses comme toi te font du bien. C'est peut-être le moment de raviver une vieille amitié ou un rituel familial oublié, un goûter du dimanche, une soirée jeux, une balade comme autrefois.",
      wellbeing:
        "Le Bois qui alimente le Feu peut s'épuiser, même dans une année harmonieuse, si tu veilles sans cesse à l'humeur de chacun. Les refuges ne sont pas un luxe pour toi. Une pièce calme, quelques plantes, une matinée sans obligation : ces petites îles comptent beaucoup en 2027. Et si quelque chose te dérange, tu as le droit de le dire, même quand l'année se veut douce.",
      tradition:
        "Allié naturel de la Chèvre, le Lapin figure parmi les signes que la tradition voit à l'aise en 2027, aux côtés du Cochon, troisième membre du trio, et du Cheval, l'ami secret de la Chèvre. Aucun rite envers Tai Sui ne te concerne cette année. En astrologie chinoise, tes chiffres porte-bonheur sont traditionnellement le 3, le 4 et le 6, et tes couleurs le rouge, le rose, le violet et le bleu : de quoi glisser une touche de rouge dans la fête du Nouvel An.",
      mantra: '« Ma douceur a aussi une voix. »',
      question: 'Quel souhait as-tu gardé pour toi, ces derniers temps, afin de préserver la paix ?',
    },
    dragon: {
      relation: 'Aucun lien de branches · le Feu nourrit la Terre',
      intro:
        "Le Dragon et la Chèvre n'ont aucun lien fixe dans la doctrine classique des branches, ni harmonie, ni opposition. Pour comprendre l'année, c'est l'élément qui parle le plus : ton signe appartient à la Terre, et le Feu nourrit la Terre. La Chèvre de Feu peut donc t'apporter chaleur et appui, mais d'une manière discrète qui tranche avec ton goût des grandes entrées. La leçon tient peut-être là : une force n'a pas besoin de se montrer pour agir. Un feu de bougie sous une terre solide, c'est une chaleur qui se diffuse lentement, de l'intérieur.",
      love:
        "Tu aimes en grand, avec éclat et conviction. La Chèvre, elle, s'intéresse aux petites choses : le café apporté au lit, la question posée au bon moment, la date dont on se souvient. En 2027, ta relation peut gagner à ce que tu traduises ton attention en détails concrets. Si tu te sens parfois mal compris, demande-toi si ta puissance n'impressionne pas, voire n'intimide pas. Côté rencontres, laisse-toi surprendre par des personnes qui n'éblouissent pas au premier regard, mais qui restent.",
      career:
        "Ambition et charisme te mènent loin. Une année de la Chèvre repose pourtant davantage sur la coopération que sur l'exploit individuel. Partager une responsabilité, laisser grandir l'idée d'un collègue ou accompagner une personne qui débute peut devenir ta manière de briller autrement. Le lien entre Feu et Terre invite aussi à un regard posé sur ce que tu bâtis : qu'est-ce qui a de quoi tenir cinq ans ou plus ? Les raccourcis brillants méritent un second examen, surtout quand ils flattent ton envie d'aller vite.",
      family:
        "Dans ta famille comme entre amis, beaucoup de choses tournent autour de toi. L'année de la Chèvre peut tourner ton regard vers ceux qui restent en marge : la sœur silencieuse, l'ami qui donne rarement des nouvelles, le cousin qui ne contredit jamais personne. Leur faire de la place approfondit ton cercle au lieu de seulement l'agrandir. Et une question a toute sa place en 2027 : qui te soutient, toi, les jours où tu n'es pas au sommet de ta forme ?",
      wellbeing:
        "Le Dragon se charge volontiers de trop, simplement parce qu'il en est capable. Se sentir bien peut signifier, cette année, caler ton rythme sur ta vie plutôt que l'inverse. Un dimanche dessiné à ta façon, un loisir sans public, une nuit sans réveil : pour toi, ce sont de petites rébellions.",
      tradition:
        "Ni allié de la Chèvre ni concerné par Tai Sui, le Dragon traverse 2027 sans rite particulier, ce qui laisse de la place à tes propres choix. La tradition voit le Lapin, le Cochon et le Cheval comme les compagnons les plus favorisés de l'année. Selon l'astrologie chinoise, tes chiffres porte-bonheur sont traditionnellement le 1, le 6 et le 7 ; côté couleurs, ce sont les tons or, argent et gris qui te sont associés.",
      mantra: "« Je n'ai pas besoin d'une scène pour exister. »",
      question: "Quand as-tu fait pour la dernière fois quelque chose de bien que personne n'avait besoin de voir ?",
    },
    snake: {
      relation: "Groupe du Feu de l'été (Serpent, Cheval, Chèvre)",
      intro:
        "En dehors des grandes relations par paires, le calendrier chinois range le Serpent, le Cheval et la Chèvre dans une même saison, l'été, et une même direction, le Sud : c'est le regroupement saisonnier du Feu (巳午未). Ton signe est lui-même de Feu, et en 2027 le Feu occupe aussi le tronc céleste. Cela fait beaucoup de chaleur à la fois. L'année peut te sembler familière, un peu comme jouer à domicile. C'est précisément pour cela qu'il vaut la peine de remarquer le moment où l'intensité tourne à la surchauffe.",
      love:
        "Ton charme agit en silence, mais il agit. Sous la Chèvre de Feu, les émotions peuvent remonter à la surface plus directement que tu n'en as l'habitude. Le Serpent observe longtemps avant de s'ouvrir ; l'année t'invite non seulement à mettre la confiance à l'épreuve, mais aussi à l'offrir. La jalousie ou le retrait signalent souvent un besoin resté muet. À deux, un projet tourné vers la beauté peut créer de la proximité : un appartement à repeindre, un voyage en train, un balcon à fleurir.",
      career:
        "Au travail, ta force tient à la stratégie et à la profondeur. Quand l'enthousiasme gagne une équipe, c'est souvent toi qui demandes si le plan tient la route. Ce rôle est précieux en 2027, tant qu'il ne se transforme pas en scepticisme permanent. Le Feu de l'année peut aussi te pousser à te lancer par passion : qu'est-ce qui te motive vraiment, et qu'est-ce qui brille seulement sur le moment ? Laisser mûrir une décision quelques jours correspond bien à ta nature.",
      family:
        "Tes amitiés sont peu nombreuses, mais profondes. Dans l'année du groupe de l'été, la tradition voit les natifs du Cheval et de la Chèvre comme particulièrement proches de toi. Prends-le comme une piste plutôt qu'une règle : remarque ceux qui te font rire et te sortent de ta réserve. 2027 peut être un bon moment pour confier à ta famille quelque chose que tu as longtemps gardé pour toi, ou pour lâcher enfin une vieille rancune.",
      wellbeing:
        "Là où il y a beaucoup de feu, il faut de la fraîcheur : de l'eau, de l'ombre, du silence. En image, cela peut vouloir dire chercher des contrepoids frais, comme nager, marcher au crépuscule ou parler sans but précis. Tu n'as pas à entretenir chaque braise. Te retirer n'est pas reculer, c'est ta façon de rassembler tes forces.",
      tradition:
        "Par le groupe de l'été qu'il forme avec le Cheval et la Chèvre, le Serpent fait partie des signes que la tradition voit en bonne compagnie en 2027, aux côtés du Lapin et du Cochon, alliés du trio de la Chèvre. Aucun hommage à Tai Sui n'est attendu de toi. L'astrologie chinoise te donne traditionnellement les chiffres 2, 8 et 9, et pour couleurs le noir, le rouge et le jaune : le rouge du Nouvel An te va donc doublement.",
      mantra: "« J'accueille la chaleur sans me brûler. »",
      question: "Quel feu de ta vie peut brûler moins fort en 2027 pour laisser de la place à un autre ?",
    },
    horse: {
      relation: "Ami secret (Liù Hé) · le duo le plus proche de la Chèvre",
      intro:
        "Dans la tradition chinoise, le Cheval et la Chèvre forment un couple : l'une des six harmonies (Liù Hé, 午未合), le lien le plus étroit qui puisse unir deux animaux. 2026 était en plus ton année, celle du Cheval de Feu. Le 6 février 2027, tu passes en quelque sorte le relais à ta partenaire du zodiaque. Après douze mois où ton signe tenait le devant de la scène, l'année de la Chèvre peut ressembler à une longue expiration : moins de galop, plus de haltes. Le Feu, ton propre élément, reste présent, mais il brûle plus bas, comme une lampe qu'on garde allumée le soir.",
      love:
        "En amour, la tradition voit d'un très bon œil l'harmonie entre Cheval et Chèvre. Prends-la comme une invitation, pas comme une promesse. Tu as besoin de liberté, la Chèvre incarne le foyer, et 2027 peut te montrer que les deux vont ensemble. Un chez-soi, une routine partagée, une parole tenue prennent peut-être plus d'importance qu'avant. Sans partenaire en ce moment ? Regarde du côté des rencontres qui semblent calmes et évidentes. Un feu n'a pas besoin de flamber pour réchauffer.",
      career:
        "Au travail, l'année peut te faire repérer tes alliés, ces personnes avec qui tout circule facilement. Appuie-toi sur eux pour donner une forme stable aux projets nés pendant l'année du Cheval : ce qui a démarré en 2026 peut maintenant prendre racine. Après une période agitée, un bilan honnête a du sens. Où la vitesse t'a-t-elle servi, où t'a-t-elle coûté de l'énergie ou des liens ? Un rythme plus calme n'est pas un arrêt, c'est une autre allure.",
      family:
        "En 2026, tu as peut-être reçu, ou réclamé, beaucoup d'attention de la part de ta famille et de tes amis. Sous la Chèvre, le regard peut s'inverser : qui a marché à tes côtés pendant ton année, et à qui as-tu envie de rendre la pareille ? Un merci sincère, une sortie ensemble ou simplement du temps comptent beaucoup. Le Cheval file vite ; reprendre soin des liens négligés dans l'agitation en vaut la peine. Un dîner chaque semaine ou une marche régulière donne de l'assise à une amitié.",
      wellbeing:
        "Après ton propre année, que la croyance populaire dit souvent agitée, le repos peut passer en premier. Avec son amour du beau et du confort, l'année de la Chèvre se prête aux longs dîners, aux randonnées sans destination, au temps passé avec des animaux ou en musique. Tu découvres peut-être que le calme n'est pas une pause dans ta vie, mais une part d'elle.",
      tradition:
        "Ami secret de la Chèvre, le Cheval compte parmi les signes que la tradition dit soutenus en 2027, avec le Lapin et le Cochon du trio du Bois, et le Serpent, voisin de saison. Ton année de Tai Sui est derrière toi : le rouge porté en 2026 peut céder la place à des tons plus légers. En astrologie chinoise, tes chiffres porte-bonheur sont traditionnellement le 2, le 3 et le 7, et tes couleurs le jaune et le vert.",
      mantra: "« Je peux me poser sans cesser d'avancer. »",
      question: "Que veux-tu cultiver de ton année du Cheval, plutôt que de galoper déjà vers la suite ?",
    },
    goat: {
      relation: 'Ta propre année (Běnmìngnián) · Tai Sui',
      intro:
        "2027 est ton année, en chinois ton Běnmìngnián (本命年), l'année de ton propre animal. Contrairement à ce qu'on pourrait croire, la tradition n'y voit pas une année de chance, mais celle où l'on « rencontre Tai Sui » (值太岁), la divinité qui veille sur l'année. On l'aborde avec soin et attention : ce qui restait à l'arrière-plan passe au premier plan. Pour les personnes nées en 1967 s'ajoute le retour de la Chèvre de Feu après exactement soixante ans, un cycle complet qui se referme et un autre qui s'ouvre. Ton élément fixe, la Terre, reçoit en plus la chaleur du Feu de l'année.",
      love:
        "En amour, ton année peut tourner ton regard vers l'intérieur. La Chèvre prend soin des autres et capte les ambiances avant même qu'on les nomme. 2027 t'invite à accorder la même délicatesse à tes propres besoins. De quoi as-tu besoin pour te sentir en sécurité, et est-ce que tu le dis ? À deux, une conversation sincère sur les attentes de chacun peut alléger bien des tensions. Seul ou seule, prends ton temps : cette année ressemble plus à un miroir qu'à une vitrine.",
      career:
        "Au travail, des sujets présents depuis longtemps peuvent devenir visibles : un poste qui ne te stimule plus, une charge trop lourde, l'envie d'un travail plus créatif. Plutôt que de tout changer d'un coup, choisis un seul terrain et avance là. Le Feu de l'année nourrit ta Terre et peut te donner le courage de défendre tes propres idées. Ta générosité profite souvent d'abord aux autres, en temps comme en aide ; pendant ton année, demande-toi si elle t'inclut aussi.",
      family:
        "Pendant ton année, la famille peut prendre une place particulière, comme appui ou comme miroir de vieux schémas. Des souvenirs des années de la Chèvre précédentes remontent peut-être : 2015, 2003, 1991 ou 1979. Qu'est-ce qui a changé depuis ? En 2027, les amitiés où tu ne fais pas que donner méritent ton attention. Et si un proche t'offre quelque chose de rouge, accepte le cadeau : c'est l'occasion de te laisser gâter par ceux qui t'aiment.",
      wellbeing:
        "Le Běnmìngnián invite traditionnellement à se traiter avec douceur. Très concrètement, cela peut signifier moins d'engagements, plus de calme et des lieux où tu te sens bien et en sécurité. Ta sensibilité fine est un don ; elle a simplement besoin, elle aussi, d'un endroit où se reposer.",
      tradition:
        "Pour ton année, la coutume la plus connue consiste à porter du rouge : un bracelet, un fil noué au poignet, des chaussettes, idéalement offerts par la famille. Certains vont aussi au temple saluer Tai Sui au début de l'année. Ce sont des gestes de respect et d'attention à soi, pas des boucliers. Tes alliés traditionnels sont le Lapin, le Cochon et le Cheval. L'astrologie chinoise te donne traditionnellement les chiffres 2 et 7, et le marron, le rouge et le violet comme couleurs.",
      mantra: '« Je reviens à moi pour mieux recommencer. »',
      question: 'Que veux-tu emporter dans ton prochain cycle de douze ans, et que peux-tu laisser derrière toi ?',
    },
    monkey: {
      relation: 'Voisin sur la roue · le Feu forge le Métal',
      intro:
        "Sur la roue, le Singe vient juste après la Chèvre, et c'est ton tour en 2028. Entre les deux signes, pourtant, la tradition ne connaît ni harmonie ni opposition. La tension vient de l'élément : ton signe est de Métal, et le Feu fait fondre et façonne le Métal. Sous la Chèvre de Feu, tu peux sentir davantage de pression que d'habitude. Mais c'est aussi le feu de la forge qui transforme un métal brut en outil. 2027 peut être l'année où tes talents trouvent une forme plus nette, plus utile, plus à toi.",
      love:
        "En amour, tu apportes l'humour, la curiosité et le mouvement. La Chèvre, elle, cherche la constance et la profondeur. Tu remarques peut-être, en 2027, les moments où une blague te sert de porte de sortie. Laisser un silence s'installer, sans le combler par un bon mot, peut dire beaucoup à l'autre. Côté rencontres, il peut être passionnant de croiser des gens qui t'apprécient moins pour ton esprit que pour ce que tu laisses voir de fragile.",
      career:
        "Professionnellement, tu es rapide, inventif et touche-à-tout. Une pression extérieure, comme de nouvelles exigences, des cadres plus stricts ou des retours critiques, peut ressembler à la chaleur d'une forge pendant cette année de Feu. Au lieu de lutter contre, demande-toi quelle compétence est en train de s'affûter. La Chèvre rappelle aussi qu'on se fie plus volontiers à quelqu'un de constant qu'à quelqu'un d'habile. La reconnaissance vient souvent de la fiabilité, pas seulement de l'astuce.",
      family:
        "Avec tes amis, tu aimes bouger, et ton cercle est souvent large et coloré. Pendant l'année de la Chèvre, approfondir quelques-uns de ces liens peut valoir plus que d'en collectionner de nouveaux. En famille, c'est peut-être toi qui désamorces les tensions par une plaisanterie. Vérifie seulement qu'un trait d'esprit ne remplace pas une conversation sérieuse qui attend son heure depuis un moment.",
      wellbeing:
        "Un métal resté trop longtemps dans le feu perd de sa souplesse. Offre-toi en 2027 des moments où tu n'as pas à réagir : du temps sans téléphone, des jeux sans gagnant, de l'air frais. Ton esprit récupère quand il n'a pas besoin d'être le plus malin de la pièce. L'ennui aussi a sa place ; c'est souvent dans les heures vides que naissent tes meilleures idées.",
      tradition:
        "Aucune relation de branches ne lie le Singe à la Chèvre : tu n'as donc ni rite envers Tai Sui à accomplir ni place parmi les alliés de l'année, qui sont le Lapin, le Cochon et le Cheval. Tu peux plutôt voir 2027 comme une année de préparation avant le Singe de Terre de 2028. En astrologie chinoise, tes chiffres porte-bonheur sont traditionnellement le 4 et le 9 ; tes couleurs, le blanc, le bleu et l'or.",
      mantra: '« La chaleur me façonne, elle ne me fait pas fondre. »',
      question: "Lequel de tes nombreux talents mérite vraiment d'être approfondi en 2027 ?",
    },
    rooster: {
      relation: 'Aucun lien de branches · Feu yin sur Métal yin',
      intro:
        "Le Coq et la Chèvre n'ont pas de lien direct dans la doctrine des branches terrestres. Du côté des éléments, en revanche, 2027 place un Feu yin face à ton Métal yin : une chaleur fine et régulière, qui n'explose pas, mais ne faiblit pas non plus. Imagine une bougie qui réchauffe lentement une pièce d'argenterie. Pour toi qui aimes tout maîtriser, l'année peut devenir un exercice de sérénité. Nul besoin de polir chaque aspérité pour que quelque chose brille, et ce qui est un peu de travers a parfois plus de charme que ce qui est droit.",
      love:
        "Tu montres ton affection en améliorant les choses : un conseil, une organisation, un regard exigeant. Sous la Chèvre, l'amour peut se vivre davantage comme une façon d'accueillir. Qu'est-ce que tu aimes chez l'autre justement à cause de ses imperfections ? Un mot tendre laissé sur la table du petit-déjeuner peut toucher plus qu'un agenda impeccable. Si tu cherches quelqu'un, jette un œil à ta liste de critères intérieure : la bonne personne n'y figure peut-être pas.",
      career:
        "Au travail, on compte sur ta minutie, ta précision et ta fiabilité. Si l'on attend de toi en 2027 plus de souplesse, d'improvisation ou d'égards pour l'humeur de chacun, cela peut t'agacer. Pourtant, dans une année douce, ton exactitude vaut d'autant plus que tu l'apportes avec bienveillance. Tu peux aussi te demander si ton agenda laisse une place à la joie : une tâche qui n'a pas besoin d'être utile, juste belle.",
      family:
        "En famille, tu prends souvent en charge le planning, les horaires et l'ordre. C'est précieux, mais certains peuvent s'en sentir infantilisés. L'année de la Chèvre te propose de lâcher les rênes de temps en temps et d'observer ce qui arrive quand les choses se font autrement que prévu. Des amitiés avec des personnes créatives et peu conventionnelles peuvent te détendre en 2027 et réveiller un côté joueur qui a peu de place au quotidien.",
      wellbeing:
        "Une pression lente se remarque tard. Guette en 2027 les signes discrets de tension, par exemple quand des détails t'irritent plus que d'habitude. Un rituel du matin rien qu'à toi évite de commencer la journée en mode combat. La beauté rééquilibre aussi : un bouquet sans occasion, un concert, une table qui ne sert pas au travail.",
      tradition:
        "Le Coq n'entretient aucune relation classique avec la Chèvre : pas d'hommage à Tai Sui attendu, et pas de place non plus parmi les alliés de l'année, le Lapin, le Cochon et le Cheval. Le calme peut justement venir de là. L'astrologie chinoise associe traditionnellement à ton signe les chiffres 5, 7 et 8, ainsi que l'or, le marron et le jaune, des teintes chaudes qui s'accordent bien avec la flamme de bougie de l'année.",
      mantra: "« Assez bien, c'est parfois exactement juste. »",
      question: "Qu'est-ce qui n'est pas parfait, mais déjà bien, et que tu pourrais laisser tel quel cette année ?",
    },
    dog: {
      relation: 'Punition (Xíng) et rupture (Pò) · Terre',
      intro:
        "Le Chien et la Chèvre sont liés par une double tension dans la doctrine classique. Ils appartiennent au groupe de la punition (Xíng) qui réunit Buffle, Chèvre et Chien (丑未戌), appelé « punition du pouvoir », et forment en plus une rupture (Pò, 戌未破). Derrière ces termes sévères se cache un thème simple : le devoir, la loyauté et la reconnaissance qui tarde. Cette année peut t'inviter à regarder où tu donnes beaucoup pour peu de retour, et si tu le veux vraiment. Ton signe est de Terre, et le Feu de l'année la nourrit : la chaleur est là, encore faut-il l'accepter.",
      love:
        "Ta fidélité et ton instinct de protection sont connus. C'est justement pour cela qu'une année de la Chèvre peut te blesser quand l'affection ne revient pas sous la forme que tu offres. Au lieu de tenir des comptes en silence, une parole franche aide : que souhaites-tu, concrètement ? Tu découvres peut-être que la personne aimée exprime simplement son amour autrement. Sans partenaire, tu peux te demander si tu attires des gens qui ont besoin de ta protection plutôt que des gens capables de te la rendre.",
      career:
        "Professionnellement, tu défends la justice et le travail bien fait. Si des décisions te paraissent injustes en 2027, ton sens de l'équité peut s'enflammer. L'art de l'année consiste à garder une ligne claire sans t'user dans chaque conflit : choisis tes combats. Mettre les accords par écrit peut aider, non par méfiance, mais pour que ta loyauté repose sur de la clarté. Le respect que tu mérites passe aussi par des limites nommées à voix haute.",
      family:
        "Ta famille et tes amis comptent plus que tout pour toi. C'est pour cela qu'il peut être douloureux de te retrouver dans un rôle que tu n'as pas choisi : médiateur, gardienne de la paix ou sauveur de service. La vieille doctrine de la punition entre Buffle, Chèvre et Chien peut se lire comme un rappel : loyauté ne veut pas dire oubli de soi. Ceux qui t'aiment vraiment comprennent aussi un non. Cette année peut servir à trouver avec tes proches de nouveaux arrangements, vivables pour tout le monde.",
      wellbeing:
        "Qui monte la garde sans relâche peine à se reposer. Autorise-toi en 2027 des moments où tu n'es responsable de personne. De longues balades, une soirée avec de vieux amis devant qui tu n'as rien à prouver ou une journée sans actualités peuvent te rendre le sentiment d'être soutenu à ton tour. Être juste envers toi-même en fait partie.",
      tradition:
        "Avec la punition et la rupture, le Chien figure parmi les signes à qui la coutume conseille de « saluer Tai Sui » en 2027. Certains passent au temple pendant les fêtes, d'autres glissent un ruban rouge dans leur sac : des marques de respect, rien qui fonctionne comme un rempart. Le Lapin, le Cochon et le Cheval passent pour les favoris de l'année. Tes chiffres porte-bonheur sont traditionnellement le 3, le 4 et le 9, tes couleurs le rouge, le vert et le violet.",
      mantra: '« Je donne par amour, pas par devoir. »',
      question: "Où attends-tu une reconnaissance que tu pourrais d'abord t'accorder toi-même ?",
    },
    pig: {
      relation: "Trio d'harmonie (Sān Hé) · l'Eau face au Feu",
      intro:
        "Le Cochon, le Lapin et la Chèvre forment dans la tradition chinoise le triangle d'harmonie du Bois (Sān Hé, 亥卯未) : le Cochon l'ouvre, la Chèvre le referme. En 2027, tu entretiens donc un lien presque familial avec l'année. Côté éléments, il y a cependant un frottement intéressant : ton signe est d'Eau, l'année de Feu. Harmonie et tension à la fois, voilà ce qui peut faire de 2027 une année où tu réajustes l'équilibre entre proximité et limites. Comme une bouilloire sur le feu, l'Eau chauffée peut devenir thé partagé ou vapeur qui s'échappe.",
      love:
        "Avec ta chaleur et ta générosité, tu aimes savourer la vie à deux. L'année de la Chèvre partage ton goût du confort et des plaisirs simples, et l'amour peut y prendre une couleur sensuelle et tendre. L'image de l'Eau et du Feu rappelle pourtant que deux personnes ont le droit de ne pas avoir la même température. Si tu t'adaptes sans cesse pour préserver l'harmonie, demande-toi si ton propre rythme a encore sa place. Les rencontres naissent peut-être autour d'une table, d'un fou rire ou d'une fête de quartier.",
      career:
        "Au travail, l'année peut créer un bon climat pour le travail d'équipe, l'accueil, le soin ou les projets créatifs. Ta bonne nature est un atout, mais elle peut t'amener à prendre en charge plus que ce qui était convenu. Une limite simple, dite avec le sourire, préserve à la fois ton plaisir et ta clarté. Les grandes promesses des autres, tu as le droit de les examiner à tête reposée avant de dire oui.",
      family:
        "L'hospitalité est l'une de tes plus belles qualités. En 2027, ta maison peut devenir un point de ralliement pour ta famille et tes amis, ce qui colle bien à l'humeur conviviale de l'année. Veille seulement à ce que donner et recevoir restent en équilibre. L'harmonie avec le Lapin et la Chèvre peut aussi se traduire par une proximité particulière avec des personnes de ces signes ; vois-y une idée aimable, pas une règle. Ce qui compte, c'est qui te fait du bien.",
      wellbeing:
        "L'Eau peut éteindre le Feu ou se laisser réchauffer par lui. Pour ton bien-être, l'image invite à choisir en conscience ce qui te réchauffe et ce qui t'épuise. Les plaisirs sont pour toi une source d'énergie ; l'équilibre se trouve peut-être dans une promenade au bord de l'eau ou des heures tranquilles que personne ne planifie. Une soirée en solo avec un bon livre peut te nourrir autant qu'une maison pleine.",
      tradition:
        "Membre du trio du Bois avec le Lapin et la Chèvre, le Cochon compte parmi les signes que la tradition voit soutenus en 2027, comme le Cheval, ami secret de la Chèvre. Aucun hommage à Tai Sui ne t'est demandé. L'astrologie chinoise te donne traditionnellement les chiffres porte-bonheur 2, 5 et 8, et les couleurs jaune, gris et marron, des tons doux pour une table de fête du Nouvel An.",
      mantra: "« J'ai le droit de savourer et de poser des limites. »",
      question: 'Quelle invitation veux-tu accepter en 2027, et laquelle peux-tu décliner avec gentillesse ?',
    },
  },
}
