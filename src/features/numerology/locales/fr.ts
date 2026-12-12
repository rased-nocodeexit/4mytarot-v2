/**
 * Calcul du chemin de vie, French (/fr/calcul-chemin-de-vie/). Written for the French market
 * from the German page: "chemin de vie" is the dominant term, "tu" as on the rest of the site.
 */
import type { LifePathContent } from '../content'

export const fr: LifePathContent = {
  numberName: 'Chemin de vie {n}',
  colon: '\u202F: ',
  heading: 'Chemin de vie {n} : signification',
  anchor: 'chemin-de-vie',
  keywordsLabel: 'Mots-clés du chemin de vie {n}',
  ids: {
    how: 'calcul',
    overview: 'apercu',
    numbers: 'chemins-de-vie-1-a-9',
    masters: 'nombres-maitres',
    difference: 'chemin-de-vie-et-nombre-d-expression',
    limits: 'limites',
    tarot: 'tarot-et-nombres',
  },
  texts: [
    {
      number: 1,
      name: 'Élan et indépendance',
      keywords: ['Courage', 'Volonté', 'Commencement'],
      essence:
        'Le 1 est le nombre du commencement. Avec un chemin de vie 1, tu cherches ta propre voie et tu as du mal à suivre le mouvement sans réfléchir. Beaucoup de personnes qui portent ce nombre découvrent tôt qu’elles veulent décider par elles-mêmes, même quand une route toute tracée serait plus confortable. La numérologie associe le 1 à la volonté, au courage et à l’envie de mettre les choses en marche.',
      strengths:
        'Tu sais trancher pendant que les autres hésitent encore. Tu prends des responsabilités sans attendre qu’on te donne la permission, et tu offres aux projets leur premier élan. Un échec devient souvent pour toi une raison de recommencer autrement.',
      shadows:
        'Le revers de l’indépendance, c’est l’impatience. Accepter de l’aide peut te sembler un aveu de faiblesse, et celui qui pense autrement passe vite pour un frein. Derrière le goût du cavalier seul se cache parfois la peur de dépendre de quelqu’un.',
      love:
        'En couple, tu as besoin d’espace pour tes propres projets et d’un partenaire qui a lui aussi du caractère. La complicité naît pour toi de projets communs plutôt que d’une concertation permanente. Ton terrain d’apprentissage : écouter avant de croire que tu connais déjà la solution.',
      work:
        'L’entrepreneuriat, la création d’entreprise, les postes de direction ou les missions où tu bâtis quelque chose de neuf conviennent au 1. Les hiérarchies rigides, sans marge de manœuvre, épuisent au contraire ton énergie.',
      question: 'Sur quel chemin avances-tu seul alors qu’un allié te ferait du bien ?',
    },
    {
      number: 2,
      name: 'Lien et sensibilité',
      keywords: ['Empathie', 'Équilibre', 'Coopération'],
      essence:
        'Le 2 représente le duo, le dialogue et l’équilibre entre deux pôles. Avec un chemin de vie 2, tu perçois les ambiances avant que quelqu’un ne les exprime et tu sens ce dont un groupe a besoin. Tu agis souvent en coulisses, mais avec une influence étonnante, parce que les gens te font confiance et se sentent écoutés à tes côtés.',
      strengths:
        'Le tact, la patience et le sens de la diplomatie. Tu sais faire le lien, rapprocher les contraires et remarquer les détails qui échappent aux autres. La coopération n’est pas une obligation pour toi, c’est un talent qui porte des équipes entières.',
      shadows:
        'Comme tu tiens à l’harmonie, tu ravales facilement ta colère et tu dis oui quand tu penses non. Les critiques te touchent profondément, et tes propres besoins passent au second plan jusqu’à ce que la fatigue te les rappelle.',
      love:
        'Le couple est un thème central pour le 2. Tu donnes beaucoup d’attention et tu espères en retour de la fiabilité et de la tendresse. Tu grandis quand tu cesses de voir les conflits comme une menace pour la relation et que tu les acceptes comme une part de la vraie intimité.',
      work:
        'Le conseil, le soin et l’accompagnement, le travail d’équipe, l’assistanat, la médiation ou la musique : partout où le jeu collectif compte, ta force se révèle. Les ambiances où il faut jouer des coudes te coûtent beaucoup, et tu mesures souvent tard à quel point.',
      question: 'Quel non repousses-tu en ce moment pour préserver la paix ?',
    },
    {
      number: 3,
      name: 'Expression et joie de vivre',
      keywords: ['Créativité', 'Parole', 'Légèreté'],
      essence:
        'Le 3 est le nombre de l’expression. Avec un chemin de vie 3, tu as besoin de partager ce qui se passe en toi : par les mots, les images, la musique ou simplement autour d’une table entre amis. Tu apportes de la légèreté là où tu passes et tu trouves souvent un regard plein d’humour sur ce qui pèse aux autres.',
      strengths:
        'La créativité, le sens des mots et l’enthousiasme. Tu sais rallier les gens à une idée et créer des liens sans te travestir. L’optimisme est pour toi une attitude, pas une posture.',
      shadows:
        'Le 3 se disperse facilement : trop d’idées, trop peu de projets menés à terme. Quand les choses deviennent lourdes, tu détournes l’attention par une plaisanterie ou tu passes au sujet suivant. Le besoin d’applaudissements peut, lui aussi, devenir un piège.',
      love:
        'Tu tombes volontiers amoureux et tu montres ton affection ouvertement. Une relation s’épanouit pour toi quand on rit, qu’on parle et qu’on vit des choses ensemble. Les périodes de routine sont plus délicates, tout comme le courage de parler de ta vulnérabilité et pas seulement des beaux moments.',
      work:
        'L’écriture, le graphisme, l’enseignement, le marketing, la scène ou tout métier au contact du public correspondent au 3. Un cadre t’aide à aller au bout de tes idées : des échéances fixes, par exemple, ou quelqu’un qui te demande où tu en es.',
      question: 'Quel projet commencé mérite que tu le termines cette fois-ci ?',
    },
    {
      number: 4,
      name: 'Structure et constance',
      keywords: ['Fiabilité', 'Ordre', 'Persévérance'],
      essence:
        'Le 4 évoque les quatre angles d’une fondation. Avec un chemin de vie 4, tu veux construire quelque chose de solide. Tu apprécies les méthodes claires, les engagements tenus et les résultats concrets. Là où d’autres rêvent, tu demandes quelle est la prochaine étape, puis tu la franchis.',
      strengths:
        'La persévérance, l’ordre et la rigueur. Tu tiens bon quand l’enthousiasme du début est retombé, et tu es la personne sur qui l’on peut compter. Tu sais découper ce qui est complexe en parties réalisables.',
      shadows:
        'Le besoin de sécurité peut tourner à la rigidité. Le changement éveille chez toi plus de résistance que de curiosité, et l’exigence envers toi-même glisse vite vers le perfectionnisme. Les pauses ressemblent alors à du temps perdu.',
      love:
        'Tu montres ton amour par des actes : être là, régler les problèmes, créer un foyer. La fidélité et l’engagement comptent beaucoup pour toi. Ton terrain d’apprentissage consiste à mettre aussi tes sentiments en mots et à laisser place à la spontanéité, sans que tout soit planifié.',
      work:
        'L’artisanat, la technique, l’administration, la finance, le bâtiment, la logistique ou le contrôle qualité correspondent au 4. Tu t’épanouis là où le soin est reconnu, où les résultats se voient et où personne n’exige que tu improvises sans cesse.',
      question: 'Quelle règle que tu t’es fixée ne te sert plus aujourd’hui ?',
    },
    {
      number: 5,
      name: 'Liberté et changement',
      keywords: ['Curiosité', 'Mouvement', 'Aventure'],
      essence:
        'Le 5 se trouve au milieu des nombres de 1 à 9 et passe pour le nombre du mouvement. Avec un chemin de vie 5, tu es curieux de tout ce que tu ne connais pas encore : des lieux, des gens, des idées. L’immobilité te rend nerveux, la variété te rend vivant. Tu apprends de préférence en essayant.',
      strengths:
        'La capacité d’adaptation, le goût du risque et un esprit vif. Tu prends rapidement tes repères dans une situation nouvelle, tu engages la conversation avec les personnes les plus diverses et tu repères les occasions avant les autres.',
      shadows:
        'La liberté peut devenir une fuite : devant les obligations, devant l’ennui, devant les émotions inconfortables. L’agitation et le penchant pour l’excès, que ce soit en faisant la fête, en achetant ou en travaillant, sont les pièges typiques du 5.',
      love:
        'Il te faut une relation qui respire. La jalousie et le contrôle étouffent ton affection, les découvertes à deux la nourrissent. L’une de tes leçons est de vivre l’attachement non comme une cage, mais comme un port sûr d’où tu peux repartir.',
      work:
        'Les voyages, la vente, les médias, le journalisme, l’événementiel, les langues ou le travail en mode projet conviennent au 5. Un poste sans marge de liberté te paraît vite trop étroit. Ce qui te réussit, c’est une mission où aucun jour ne ressemble au précédent, mais qui te relie à un objectif clair.',
      question: 'Qu’est-ce que tu fuis quand tu as soif de changement ?',
    },
    {
      number: 6,
      name: 'Responsabilité et bienveillance',
      keywords: ['Soin', 'Harmonie', 'Justice'],
      essence:
        'Le 6 est le nombre du soin et de l’harmonie dans la vie commune. Avec un chemin de vie 6, tu te sens responsable du bien-être des autres : ta famille, tes amis, ton équipe ou ton voisinage. La beauté, la justice et un intérieur harmonieux comptent davantage pour toi que tu ne l’avoues peut-être.',
      strengths:
        'Le sens du service, la fiabilité et le goût de l’équilibre. On vient te confier ses soucis parce que tu écoutes et que tu proposes des solutions. Tu as aussi un sens aigu de l’esthétique et de l’atmosphère d’un lieu.',
      shadows:
        'La bienveillance peut devenir envahissante : il t’arrive de savoir mieux que les autres ce dont ils ont besoin. Des idéaux élevés mènent à des déceptions, et celui qui donne toujours finit par se sentir exploité, sans le dire.',
      love:
        'Le 6 recherche une relation profonde et engagée, et investit beaucoup dans la famille et dans un foyer commun. Tu grandis quand tu acceptes l’amour sans avoir à le mériter et que tu laisses l’autre libre de faire ses propres erreurs.',
      work:
        'L’éducation, la santé, le travail social, la restauration, la décoration d’intérieur ou le conseil sont proches du 6. Il t’importe que ton travail apporte quelque chose de tangible aux gens. Veille simplement à ne pas combler tous les vides que les autres laissent derrière eux.',
      question: 'Que portes-tu en ce moment à la place de quelqu’un qui pourrait le porter lui-même ?',
    },
    {
      number: 7,
      name: 'Connaissance et introspection',
      keywords: ['Profondeur', 'Analyse', 'Retrait'],
      essence:
        'Le 7 passe pour le nombre de la quête de ce qui se cache derrière les apparences. Avec un chemin de vie 7, tu te contentes rarement de la première réponse. Tu réfléchis, tu observes, tu lis, tu cherches, et tu as besoin de moments de retrait pour mettre de l’ordre dans tes pensées. Le silence n’est pas un vide pour toi, c’est une source.',
      strengths:
        'L’acuité d’analyse, la profondeur et une intuition qui s’appuie sur le savoir. Tu repères les schémas, tu poses les bonnes questions et les modes ne t’impressionnent guère. Ton avis a du poids parce qu’il est mûrement réfléchi.',
      shadows:
        'Le retrait peut devenir isolement, et l’esprit critique méfiance. Tu préfères analyser tes émotions plutôt que les montrer, et tu peux alors sembler distant ou inaccessible.',
      love:
        'Tu t’ouvres lentement, et seulement aux personnes en qui tu as confiance. Une relation a besoin pour toi de vraies conversations et du droit d’être seul. Ton terrain d’apprentissage : accepter la proximité avant d’avoir tout compris.',
      work:
        'La recherche, les sciences, l’informatique, l’analyse, la psychologie, la philosophie ou un artisanat très spécialisé conviennent au 7. Tu travailles au mieux dans le calme, avec de l’autonomie et un sujet dans lequel tu peux plonger en profondeur.',
      question: 'Quelle question te poses-tu depuis longtemps, et à qui pourrais-tu la poser à voix haute ?',
    },
    {
      number: 8,
      name: 'Force et réalisation',
      keywords: ['Détermination', 'Réussite', 'Responsabilité'],
      essence:
        'Le 8 relie le monde des idées à celui des résultats. Avec un chemin de vie 8, tu veux produire un effet visible et durable. La réussite, l’influence, l’argent et la reconnaissance t’accompagnent, pas forcément parce que tu les recherches, mais parce que tu apprends à les manier de façon responsable.',
      strengths:
        'La détermination, le sens de l’organisation et un regard réaliste sur les possibilités. Tu sais rassembler les ressources, diriger des personnes et porter des projets à travers les périodes difficiles. La pression te rend plus lucide que nerveux.',
      shadows:
        'Le 8 se mesure facilement à la performance et au statut. Le contrôle compte alors plus que la confiance, le travail plus que le repos. Les revers peuvent atteindre ton estime de toi bien plus que tu ne le montres.',
      love:
        'En amour, tu es loyal et protecteur, et tu veux offrir de la sécurité à ton couple. Fais attention à ce que la relation ne devienne pas un projet de plus à gérer. L’intimité grandit quand tu t’autorises à montrer tes faiblesses et que l’autre peut te voir sans armure.',
      work:
        'L’entrepreneuriat, le management, le droit, la finance, l’immobilier ou la politique correspondent au 8. Il te faut des responsabilités et une vraie marge de décision, ainsi qu’un but plus grand que le seul profit. Ta loyauté envers les personnes qui travaillent avec toi est ta véritable pierre de touche.',
      question: 'À quoi mesures-tu ta valeur quand personne ne voit tes résultats ?',
    },
    {
      number: 9,
      name: 'Compassion et ouverture',
      keywords: ['Générosité', 'Idéalisme', 'Lâcher-prise'],
      essence:
        'Le 9 referme le cercle des nombres à un chiffre et contient un peu de chacun d’eux. Avec un chemin de vie 9, ton regard porte au-delà de ton propre horizon : la justice, les autres cultures et le monde dans son ensemble te préoccupent. Beaucoup de personnes avec le 9 vivent leur existence comme une suite de fins dont quelque chose de neuf peut naître.',
      strengths:
        'La générosité, la tolérance et un grand cœur. Tu sais inspirer les autres, suivre tes idéaux et lâcher prise là où d’autres s’accrochent. L’art et la spiritualité te parlent souvent tout particulièrement.',
      shadows:
        'Le monde peut te faire oublier ce qui est tout proche : tu prends soin de la planète et tu t’oublies toi-même. Les idéaux déçus rendent amer, et les adieux te coûtent plus qu’il n’y paraît de l’extérieur.',
      love:
        'Tu aimes avec générosité et tu pardonnes beaucoup. Il t’arrive de chercher dans une relation une mission, ou de vouloir sauver quelqu’un au lieu de le rencontrer d’égal à égal. Le couple devient épanouissant quand toi aussi tu t’autorises à recevoir.',
      work:
        'Le travail social et humanitaire, l’art, l’enseignement, la médecine, les organisations internationales ou le développement durable conviennent au 9. Le sens compte au moins autant pour toi que le salaire. Quand tu sens que ton travail agit au-delà de toi, tu trouves une endurance étonnante.',
      question: 'Que peux-tu clore pour laisser de la place à quelque chose de nouveau ?',
    },
    {
      number: 11,
      name: 'Intuition et inspiration',
      keywords: ['Inspiration', 'Sensibilité', 'Vision'],
      essence:
        'Le 11 est le premier nombre maître. Il contient le 1 en double, volonté propre et élan, et se réduit à 2, le nombre de la sensibilité. Avec un chemin de vie 11, tu perçois beaucoup de choses, souvent plus que tu ne le voudrais. Les numérologues décrivent le 11 comme le nombre de l’inspiration : des idées te viennent parfois comme de nulle part, et les autres sentent que tu touches à quelque chose qui dépasse le quotidien.',
      strengths:
        'L’intuition, la force d’inspiration et l’empathie. Tu sais encourager les gens et formuler des visions qui donnent un cap aux autres. Tu comprends souvent les liens entre les choses avant de pouvoir les expliquer.',
      shadows:
        'Ta grande sensibilité demande beaucoup d’énergie. La nervosité, le doute de soi et l’impression de ne jamais être à la hauteur de tes propres exigences font partie des thèmes typiques. Beaucoup de personnes avec le 11 vivent longtemps surtout le 2, et ce n’est pas un manque, c’est un chemin.',
      love:
        'Tu cherches une âme sœur et des échanges profonds. Un partenaire qui ne se moque pas de ta sensibilité et t’apporte du calme compte davantage pour toi que n’importe quelle effervescence.',
      work:
        'Le conseil, le coaching, l’art, l’enseignement, les métiers de la santé, l’accompagnement spirituel ou tout ce qui inspire les gens correspond au 11. Des refuges sont essentiels pour que le flot de stimulations ne te submerge pas.',
      question: 'Quel pressentiment discret as-tu ignoré récemment, et que se passerait-il s’il était juste ?',
    },
    {
      number: 22,
      name: 'Faire exister les visions',
      keywords: ['Clairvoyance', 'Construction', 'Impact'],
      essence:
        'Le 22 passe pour le plus puissant des trois nombres maîtres et on l’appelle souvent « le nombre du bâtisseur ». Il unit l’intuition du 11 aux pieds sur terre du 4, auquel il se réduit. Avec un chemin de vie 22, tu n’as pas seulement de grandes idées : tu as aussi ce qu’il faut pour les réaliser pierre après pierre. Il s’agit moins de gloire personnelle que d’une œuvre utile à beaucoup de monde.',
      strengths:
        'La vision à long terme, le sens de la planification et l’endurance. Tu sais traduire des visions en structures, rassembler des équipes et penser en décennies plutôt qu’en trimestres.',
      shadows:
        'L’exigence d’accomplir de grandes choses peut paralyser. Certaines personnes avec le 22 se sentent dépassées et se replient dans la sécurité du 4, d’autres travaillent jusqu’à l’épuisement. Déléguer te coûte, et tu prends vite personnellement les erreurs des autres.',
      love:
        'Tu cherches une relation solide qui grandit avec toi, une équipe qui construit quelque chose ensemble. Veille à ce qu’il reste, à côté des grands projets, assez de temps pour la tendresse, le jeu et la légèreté.',
      work:
        'L’architecture, l’ingénierie, la création d’entreprise, les fondations, la politique ou les organisations à vocation sociale sont proches du 22. Il te faut des projets dont l’impact se mesure en années, et des personnes à qui tu peux confier des responsabilités.',
      question: 'Quel petit pas concret rendrait ta grande idée un peu plus réelle dès aujourd’hui ?',
    },
    {
      number: 33,
      name: 'Un dévouement qui porte',
      keywords: ['Dévouement', 'Transmission', 'Bienveillance'],
      essence:
        'Le 33 est le plus rare des nombres maîtres : avec cette méthode de calcul, il concerne moins d’un pour cent des dates de naissance depuis 1900. Il se réduit à 6, le nombre du soin, et porte la créativité du 3 sous une forme doublée. Les numérologues l’appellent le nombre du maître enseignant ou de l’amour inconditionnel. Avec un chemin de vie 33, tu ressens un fort besoin d’être là pour les autres et de soulager leur peine, souvent dès ton plus jeune âge.',
      strengths:
        'La compassion, la patience, la créativité et la capacité à soutenir les gens dans les moments difficiles. Tu sais transmettre ton savoir avec chaleur et maintenir la cohésion d’une communauté.',
      shadows:
        'Le danger du 33, c’est le sacrifice de soi : tu mets tes propres besoins de côté jusqu’à ce que ton corps ou ton moral fixent des limites. Des idéaux élevés peuvent se transformer en culpabilité quand tu ne peux pas aider tout le monde.',
      love:
        'Tu aimes avec dévouement et une grande compréhension. Une relation reste saine quand elle ne devient pas une mission de sauvetage et que tu te laisses chouchouter autant que tu chouchoutes les autres.',
      work:
        'L’enseignement, la pédagogie, les soins, la thérapie, l’accompagnement spirituel, les projets sociaux et un travail artistique qui touche les gens correspondent au 33. Des horaires clairs et tes propres rituels de récupération ne sont pas un luxe pour toi, mais une nécessité.',
      question: 'Qui prend soin de toi pendant que tu prends soin de tous les autres ?',
    },
  ],
  copy: {
    title: 'Calcul chemin de vie : numérologie et signification',
    description:
      'Calcul du chemin de vie : entre ta date de naissance, vois chaque étape et lis la signification des nombres 1 à 9 et des nombres maîtres 11, 22, 33.',
    h1: 'Calcul du chemin de vie',
    linkLabel: 'Calculer son chemin de vie',
    home: 'Accueil',
    lead: 'Ton chemin de vie se calcule à partir de ta date de naissance. Indique le jour, le mois et l’année : le calculateur te montre chaque étape, le résultat et sa signification, pour les nombres 1 à 9 et les nombres maîtres 11, 22 et 33.',
    form: { day: 'Jour', month: 'Mois', year: 'Année de naissance', submit: 'Calculer mon chemin de vie' },
    result: {
      overline: 'Ton chemin de vie',
      calc: 'Le calcul',
      day: 'Jour',
      month: 'Mois',
      year: 'Année',
      sum: 'Somme',
      masterKept: 'Nombre maître, conservé',
      master: 'Nombre maître, nombre de base {root}',
      readMore: 'Lire la signification du chemin de vie {n}',
      readRoot: 'Lire le chemin de vie {root}',
      again: 'Calculer une autre date',
      birthCard: 'Calculer la carte de naissance au tarot correspondante',
    },
    howTitle: 'Comment se calcule le chemin de vie',
    how: [
      'Réduis le jour de ta naissance à un seul chiffre : additionne ses chiffres jusqu’à obtenir un nombre de 1 à 9. Le 17 devient 1 + 7 = 8.',
      'Fais de même avec le mois et l’année de naissance. Décembre (12) devient 1 + 2 = 3, l’année 1992 donne 1 + 9 + 9 + 2 = 21, puis 2 + 1 = 3.',
      'Additionne les trois résultats et réduis à nouveau jusqu’à obtenir un seul chiffre : 8 + 3 + 3 = 14, 1 + 4 = 5. C’est ton chemin de vie.',
      'Si tu tombes en route sur 11, 22 ou 33, tu t’arrêtes là. Ce sont les nombres maîtres. On ne les réduit pas davantage, mais on lit aussi leur nombre de base (11 → 2, 22 → 4, 33 → 6).',
    ],
    example:
      'Exemple avec un 29 février : 29 février 1996 → jour 2 + 9 = 11 (nombre maître, conservé), mois 2, année 1 + 9 + 9 + 6 = 25 → 2 + 5 = 7 → 11 + 2 + 7 = 20 → 2 + 0 = 2. Chemin de vie 2.',
    methodTitle: 'Pourquoi d’autres calculateurs affichent parfois un autre résultat',
    method:
      'Il existe deux méthodes répandues. Ce calculateur réduit d’abord séparément le jour, le mois et l’année. Beaucoup de sites français additionnent plutôt les huit chiffres de la date en une seule fois. Pour les nombres 1 à 9, le résultat est toujours le même ; seuls les nombres maîtres peuvent différer. Le 25 décembre 1985 donne, en calculant séparément, 7 + 3 + 5 = 15 → 6, et 33 en additionnant tous les chiffres d’un coup. Le nombre de base est 6 dans les deux cas.',
    overviewTitle: 'Tous les chemins de vie en un coup d’œil',
    numbersTitle: 'Les chemins de vie 1 à 9 et leur signification',
    numbersIntro:
      'Chaque nombre décrit des dispositions, des leçons et des tensions typiques, pas des traits figés. Lis ces textes comme une invitation à t’observer toi-même, et garde ce qui sonne juste pour toi.',
    mastersTitle: 'Les nombres maîtres 11, 22 et 33',
    mastersIntro:
      'Si ton calcul donne 11, 22 ou 33, les numérologues parlent de nombre maître. On le considère comme une forme concentrée de son nombre de base : plus de potentiel, mais aussi plus de tension. Lis donc aussi le texte de ton nombre de base, car beaucoup de personnes avec un nombre maître s’y reconnaissent au moins autant.',
    labels: {
      essence: 'Essence',
      strengths: 'Forces',
      shadows: 'Zones d’ombre',
      love: 'Amour et relations',
      work: 'Vie professionnelle',
      question: 'Question pour réfléchir',
      master: 'Nombre maître · base {root}',
      root: 'Lire le chemin de vie {root}',
    },
    difference: {
      title: 'Chemin de vie et nombre d’expression : la différence',
      paragraphs: [
        'En français, les noms des nombres varient d’un auteur à l’autre. Certains sites parlent de « nombre de destinée » ou de « chemin de destinée » pour désigner exactement le nombre que tu calcules ici à partir de ta date de naissance. Si c’est ce nombre-là que tu cherches, tu es donc au bon endroit.',
        'Dans la numérologie pythagoricienne, le nombre d’expression (parfois aussi appelé nombre de destinée) se calcule en revanche à partir de ton nom de naissance complet. Chaque lettre reçoit une valeur de 1 à 9 – A, J et S valent 1, B, K et T valent 2, et ainsi de suite –, puis la somme est réduite comme pour la date de naissance.',
        'Les deux nombres répondent à des questions différentes : le chemin de vie, tiré de la date, décrit en numérologie la route et les leçons de ta vie ; le nombre tiré du nom parle plutôt de tes talents et de ta manière de t’exprimer. Ce calculateur ne donne que le chemin de vie. Vérifie toujours de quel nombre parle une autre source, sinon tu compares deux choses différentes.',
      ],
    },
    limits: {
      title: 'Les limites de la numérologie',
      paragraphs: [
        'La numérologie est un système symbolique, pas une science. Aucune étude ne montre que la somme des chiffres d’une date de naissance dise quoi que ce soit du caractère, des relations ou de la réussite professionnelle. La signification des nombres repose sur la tradition et l’interprétation, pas sur la mesure.',
        'La méthode de calcul elle-même est une convention : réduire le jour, le mois et l’année séparément ou additionner tous les chiffres, compter ou non le 33 comme nombre maître, tout cela varie d’une école à l’autre. Il n’existe pas de « vrai » chemin de vie au sens scientifique du terme.',
        'Le chemin de vie peut pourtant être utile, comme un miroir. Les textes te proposent des mots pour réfléchir à toi-même : où est-ce que je me reconnais, où est-ce que je ne suis pas d’accord ? Le désaccord en dit souvent long. Ce nombre ne prédit pas ton avenir et ne remplace ni ton propre jugement ni l’avis d’un professionnel sur la santé, l’argent ou le droit lors de décisions importantes.',
      ],
    },
    tarot: {
      title: 'Les nombres dans le tarot : carte de naissance et carte de l’année',
      text: 'Dans le tarot aussi, la date de naissance joue un rôle. Pour la carte de naissance, on additionne le jour, le mois et l’année, puis on réduit jusqu’à tomber sur l’un des 22 Arcanes Majeurs. La carte de l’âme, qui vient en dernier, porte toujours le même nombre que la base de ton chemin de vie : avec un chemin de vie 7, c’est « Le Chariot » (VII), avec le 11, « La Papesse » (II). La carte de l’année, elle, utilise l’année qui t’intéresse au lieu de l’année de naissance et indique un thème pour ces douze mois.',
      birthCard: 'Calculer sa carte de naissance au tarot',
      yearCard: 'Calculer la carte de l’année',
    },
    faqTitle: 'Questions fréquentes sur le chemin de vie',
    faq: [
      {
        question: 'Comment calculer mon chemin de vie ?',
        answer:
          'Réduis séparément le jour, le mois et l’année de naissance en additionnant leurs chiffres, additionne les trois résultats, puis réduis encore jusqu’à obtenir un nombre de 1 à 9. 11, 22 et 33 restent tels quels, ce sont les nombres maîtres. Le calculateur ci-dessus te montre chaque étape.',
      },
      {
        question: 'Quel est le meilleur chemin de vie ?',
        answer:
          'Aucun. Chaque nombre a ses forces et ses zones d’ombre, et les nombres maîtres ne sont pas un rang supérieur, juste une autre nuance. Plutôt que de comparer, demande-toi ce que le texte te donne à penser sur toi.',
      },
      {
        question: 'Qu’est-ce qu’un nombre maître ?',
        answer:
          'En numérologie, 11, 22 et 33 ne sont pas réduits davantage. On les considère comme une forme intensifiée de leurs nombres de base 2, 4 et 6, avec plus de potentiel et plus de tension. L’apparition d’un nombre maître en cours de calcul dépend aussi de la méthode utilisée.',
      },
      {
        question: 'Pourquoi un autre calculateur me donne-t-il un autre chemin de vie ?',
        answer:
          'Le plus souvent parce qu’il additionne tous les chiffres de la date d’un coup au lieu de réduire séparément le jour, le mois et l’année. Pour les nombres 1 à 9, les deux méthodes concordent toujours ; les écarts ne concernent que les nombres maîtres. Le nombre de base reste le même.',
      },
      {
        question: 'Le chemin de vie change-t-il au cours de la vie ?',
        answer:
          'Non, il dépend uniquement de la date de naissance. Ce qui change chaque année, c’est l’année personnelle, qui se calcule avec l’année en cours au lieu de l’année de naissance. Dans le tarot, elle correspond à la carte de l’année.',
      },
      {
        question: 'Le chemin de vie est-il la même chose que le nombre de destinée ?',
        answer:
          'Cela dépend de la source : certains sites emploient « nombre de destinée » pour le nombre tiré de la date de naissance. En numérologie pythagoricienne, il désigne en revanche le plus souvent le nombre tiré du nom de naissance, aussi appelé nombre d’expression. Plus de détails dans la partie « Chemin de vie et nombre d’expression ».',
      },
      {
        question: 'Comment faire si je suis né un 29 février ?',
        answer:
          'Tout simplement avec le jour 29 et le mois 2. Le 29 donne 2 + 9 = 11, un nombre maître qui reste tel quel pour le jour. Un exemple avec cette date figure plus haut, dans la partie sur le calcul.',
      },
    ],
  },
}
