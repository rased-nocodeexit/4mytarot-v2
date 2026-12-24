import type { BirthCardCopy } from '../birthCardContent'

export const fr: BirthCardCopy = {
  title: 'Arcane de naissance : calcul gratuit de ta carte tarot',
  description:
    'Calcule gratuitement ton arcane de naissance, ta carte de naissance au tarot : carte de personnalité et carte de l’âme, calcul détaillé et les 22 arcanes.',
  h1: 'Calcule ton arcane de naissance au tarot',
  lead:
    'Ton arcane de naissance, ou carte de naissance au tarot, vient de ta date de naissance, et ce sont en fait deux cartes des Arcanes Majeurs : la carte de personnalité et la carte de l’âme. Elles ne se tirent pas, elles se calculent, et le résultat affiche tout le calcul pour que tu puisses le vérifier.',
  linkLabel: 'Calculer sa carte de naissance au tarot',
  form: { day: 'Jour', month: 'Mois', year: 'Année de naissance', submit: 'Calculer ma carte' },
  result: {
    overline: 'Tes cartes de naissance',
    personality: 'Carte de personnalité',
    soul: 'Carte de l’âme',
    both: 'Carte de personnalité et de l’âme',
    middle: 'Carte de liaison',
    calc: 'Le calcul',
    again: 'Calculer une autre date',
    lexicon: '{card} dans le lexique du tarot',
    yearCard: 'Calculer la carte de l’année',
    reading: 'Commencer un tirage',
  },
  howTitle: 'Comment se calcule la carte de naissance',
  how: [
    'Additionne le jour, le mois et l’année de ta naissance comme des nombres entiers. Le 6 mai 1969 donne 6 + 5 + 1969 = 1980.',
    'Additionne les chiffres de ce nombre. Si le résultat dépasse 22, additionne encore ses chiffres. Le nombre obtenu est celui de ta carte de personnalité parmi les Arcanes Majeurs du tarot Rider-Waite-Smith. Le 22 correspond à la carte {c0}, qui porte le numéro 0 dans le jeu.',
    'Pour la carte de l’âme, additionne les chiffres du nombre de la carte de personnalité jusqu’à ce qu’il ne reste qu’un chiffre. Si le premier résultat n’a déjà qu’un chiffre, la carte de personnalité et la carte de l’âme sont la même carte.',
    'Un cas est particulier : le 19 devient d’abord 10, puis 1. Avec le 19, on a donc trois cartes : {c19}, {c10} et {c1}.',
    'Cette méthode a été diffusée dans les années 1980 par les autrices américaines Angeles Arrien et Mary K. Greer. On parle aussi de carte de vie ou d’arcane de naissance.',
  ],
  example:
    'Exemple : 6 mai 1969 → 6 + 5 + 1969 = 1980 → 1 + 9 + 8 + 0 = 18 → {c18} (carte de personnalité) → 1 + 8 = 9 → {c9} (carte de l’âme).',
  termsTitle: 'Carte de naissance, de personnalité, de l’âme : qui est qui ?',
  terms: [
    {
      term: 'Carte de naissance ou carte de vie',
      text: 'Deux noms pour la même chose : les cartes qui découlent de la date de naissance et ne changent pas de toute la vie. Certains réservent ce nom à la carte de personnalité, d’autres l’emploient pour la paire.',
    },
    {
      term: 'Carte de personnalité',
      text: 'La carte du premier nombre jusqu’à 22. Elle décrit ta façon d’aller vers le monde : les qualités que les autres voient, ta manière d’agir et les thèmes auxquels tu te heurtes au quotidien.',
    },
    {
      term: 'Carte de l’âme',
      text: 'La carte du nombre à un chiffre, toujours l’une des neuf cartes de 1 à 9. Elle décrit ce qui te pousse en profondeur : ce qui compte pour toi même quand personne ne regarde.',
    },
    {
      term: 'Carte de l’année',
      text: 'Elle se calcule de la même façon, mais avec l’année qui t’intéresse à la place de l’année de naissance. C’est pourquoi elle change chaque année alors que les cartes de naissance restent.',
    },
  ],
  tableTitle: 'Toutes les cartes de naissance : nombre, personnalité, âme',
  tableIntro: 'Le tableau indique quelles cartes correspondent à chaque nombre : tu peux ainsi vérifier ton résultat à la main.',
  tableHead: { number: 'Nombre', personality: 'Carte de personnalité', soul: 'Carte de l’âme' },
  tableNote:
    'Le 1 ne figure pas dans le tableau, car il ne sort jamais comme premier nombre. Pour les dates de naissance de 1900 à 2100, la somme du jour, du mois et de l’année se situe entre 1902 et 2143, et les chiffres d’aucun de ces nombres ne donnent 1. La carte {c1} n’apparaît donc que comme carte de l’âme du 10 et du 19.',
  listTitle: 'Les 22 Arcanes Majeurs comme carte de naissance',
  listIntro:
    'Chaque carte décrit une disposition et quelque chose à apprendre, pas un destin tracé. Lis le texte de ta carte de personnalité et celui de ta carte de l’âme : l’image ne se forme que lorsqu’on les réunit.',
  cards: [
    'Comme carte de naissance, elle vient du 22, le seul résultat à deux chiffres qui n’a pas de numéro à lui dans le jeu. Elle décrit des personnes qui préfèrent partir plutôt que planifier longtemps, et qu’une issue ouverte effraie moins qu’une issue arrêtée. Ta force est un regard sans a priori : tu poses la question que les autres croient réglée. Ce qu’il y a à apprendre, c’est de tenir quand le charme du début est passé. La carte de l’âme qui l’accompagne est {c4} : elle rappelle que la liberté a besoin d’un sol où se poser.',
    'Avec les dates de naissance actuelles, cette carte n’est jamais la carte de personnalité : c’est la carte de l’âme qui accompagne {c10} et {c19}. Elle représente la capacité de faire quelque chose de ce qui est là : sur la table se trouvent le bâton, la coupe, l’épée et le pentacle, et rien ne manque. Comme carte de l’âme, elle interroge moins le talent que la visée : à quoi donnes-tu ton attention ? Ceux qui l’ont apprennent souvent que les choses portent quand la parole et l’acte s’accordent. Sa part d’ombre, c’est l’esbroufe : briller sans rien vouloir dire.',
    'C’est la carte de ceux qui écoutent d’abord et parlent ensuite. Comme carte de naissance, elle décrit une perception fine des ambiances et de ce qui reste non dit. Tu as besoin de retrait pour savoir ce que tu penses, et les décisions prises dans l’urgence te conviennent moins que celles qui ont pu mûrir. Ce qu’il y a à apprendre : te fier à ce que tu sais et le dire, au lieu de le garder pour toi. Comme carte de l’âme, elle accompagne {c11} et {c20}, et leur laisse la même question : que dit la voix intérieure avant de juger ?',
    'Cette carte parle d’une croissance à laquelle on laisse du temps. Comme carte de naissance, elle décrit des personnes qui savent faire prospérer les choses : un projet, un jardin, un foyer, d’autres personnes. Tu perçois le monde surtout par les sens et tu te sens bien là où il y a de l’abondance et de la beauté. Ce qu’il y a à apprendre, c’est la mesure du soin : donner sans t’oublier, et laisser partir ce qui a grandi. Comme carte de l’âme, elle accompagne {c12} et {c21} et leur apporte la patience. Certaines choses ne s’accélèrent pas, elles se nourrissent.',
    'C’est la carte de l’ordre qui porte. Comme carte de naissance, elle décrit des personnes qui prennent des responsabilités, bâtissent des structures et tiennent parole. Tu penses en termes de rôles et de limites, et tu donnes ainsi un appui aux autres, parfois plus qu’ils n’en demandent. Ce qu’il y a à apprendre, c’est la différence entre diriger et contrôler : la règle est faite pour les gens, non l’inverse. Comme carte de l’âme, elle accompagne {c13} et {c0}. À l’une elle donne la force de rebâtir après une fin, à l’autre un point fixe d’où partir.',
    'Cette carte représente le savoir qui se transmet. Comme carte de naissance, elle décrit des personnes pour qui les valeurs, les rites et l’appartenance comptent, et qui aiment enseigner, accompagner ou servir d’intermédiaire. Tu demandes à quoi sert une règle, et tu te sens chez toi là où un groupe porte quelque chose en commun. Ce qu’il y a à apprendre : examiner ce qui t’a été transmis au lieu de l’accepter ou de le rejeter en bloc, et trouver la conviction qui reste quand personne ne regarde. Comme carte de l’âme, elle accompagne {c14} et lui donne un étalon intérieur pour le bon dosage.',
    'Cette carte parle moins de romance que de choix. Comme carte de naissance, elle décrit des personnes qui se comprennent à travers la relation : dans l’échange, face à l’autre, en pesant deux possibilités. Tu sens vite si une chose te correspond, et tu souffres quand il faut agir contre tes valeurs. Ce qu’il y a à apprendre, c’est la décision entière : dire oui et laisser vraiment partir ce que ce oui écarte. Comme carte de l’âme, elle accompagne {c15}, où elle montre que derrière tout lien devenu étroit il y a eu un choix libre.',
    'C’est la carte de la direction. Comme carte de naissance, elle décrit des personnes à la volonté forte, qui ont besoin d’un but et s’agitent quand rien n’avance. Les deux sphinx devant le char regardent dans des sens différents, et ton art consiste à tenir ensemble des élans contraires sans en faire taire aucun. Ce qu’il y a à apprendre : la vitesse n’est pas le progrès, et toute résistance n’est pas un adversaire. Comme carte de l’âme, elle accompagne {c16} et lui donne la capacité de retrouver un cap après une rupture.',
    'La carte montre une femme qui referme calmement la gueule d’un lion, sans aucune arme. Comme carte de naissance, elle décrit des personnes dont la force est discrète : patience, chaleur, endurance. Tu sais faire avec les émotions violentes, les tiennes et celles des autres, sans les écraser. Ce qu’il y a à apprendre : ne pas dompter la colère et le désir jusqu’à ce qu’il n’en reste rien, mais t’en servir comme d’un moteur. Comme carte de l’âme, elle accompagne {c17}, car l’espoir a besoin de ténacité pour être plus qu’une jolie pensée.',
    'Le personnage de cette carte porte lui-même sa lanterne. Comme carte de naissance, elle décrit des personnes qui vont au fond des choses et ont besoin de distance pour cela. Tu apprends mieux seul et à ton rythme, et les réponses de surface te suffisent rarement. Beaucoup de personnes qui ont cette carte deviennent des conseillers recherchés, justement parce qu’elles ne s’imposent pas. Ce qu’il y a à apprendre : faire du retrait une source et non une cachette, et partager ce que tu trouves. Comme carte de l’âme, elle accompagne {c18} et lui prête une lumière pour les passages flous.',
    'Comme carte de personnalité, elle décrit des personnes qui remarquent tôt le changement et savent s’ajuster à une situation nouvelle. Tu penses en cycles : ce qui est en haut n’y reste pas, ce qui est en bas non plus, et cela te garde plus calme que d’autres quand les choses tournent. Ce qu’il y a à apprendre : distinguer ce que tu peux influencer de ce qu’on ne peut qu’accompagner. Ta carte de l’âme est alors {c1} : là où la roue amène le changement, elle demande ce que tu en fais. Dans le trio du 19, cette carte se place aussi entre {c19} et {c1}.',
    'Le personnage tient une balance et une épée : peser et trancher. Comme carte de personnalité, elle décrit des personnes au sens aigu de l’équité, qui pensent ensemble la cause et l’effet et répondent de leurs décisions. Tu supportes mal ce qui ne colle pas et tu veux savoir comment les choses se sont vraiment passées. Ce qu’il y a à apprendre : être juste sans devenir dur, y compris envers toi. La carte de l’âme qui l’accompagne est {c2}. Elle ajoute au jugement net ce qui ne se prouve pas, et rappelle que le non-dit fait aussi partie de la vérité.',
    'Le personnage est suspendu de son plein gré : le visage est paisible, une auréole entoure la tête. Comme carte de personnalité, elle décrit des personnes qui voient les choses autrement que la majorité et savent attendre qu’une réponse soit mûre. Tu trouves souvent la solution au moment précis où tu cesses de la forcer. Ce qu’il y a à apprendre : distinguer le lâcher-prise de l’immobilité, et ne pas te sacrifier pour les autres là où il faudrait un non clair. La carte de l’âme qui l’accompagne est {c3} : elle fait de la pause un temps où quelque chose pousse.',
    'Au tarot, cette carte désigne la fin d’une étape et non la mort physique ; cela vaut aussi pour la carte de naissance. Comme carte de personnalité, elle décrit des personnes qui connaissent bien les passages : tu sens tôt quand une chose est finie et tu sais lâcher là où d’autres s’accrochent encore. Souvent, tu accompagnes les autres dans leurs changements. Ce qu’il y a à apprendre : ne pas clore trop vite, et dire vraiment adieu à ce qui s’achève. La carte de l’âme qui l’accompagne est {c4} : une fois le terrain dégagé, elle rebâtit et donne au changement une forme solide.',
    'La carte montre un ange qui fait passer de l’eau d’une coupe à l’autre. Comme carte de personnalité, elle décrit des personnes qui relient les contraires : tu fais le médiateur, tu mélanges, tu trouves la dose qui convient. Les extrêmes ne te ressemblent pas, et tu atteins tes buts par la constance plus que par les coups de force. Ce qu’il y a à apprendre : ne pas confondre l’équilibre avec la peur du conflit, car un mélange a parfois besoin d’un ingrédient franc. La carte de l’âme qui l’accompagne est {c5}. Elle donne à ton sens de la mesure une conviction sur laquelle te régler.',
    'Cette carte nomme ce à quoi nous tenons trop. Comme carte de personnalité, elle décrit des personnes qui ont un grand appétit de vivre, de l’humour et un œil précis pour le pouvoir, le désir et la dépendance, chez elles comme chez les autres. Les tabous t’impressionnent peu et tu dis ce qu’on tait d’habitude. Sur l’image, les chaînes pendent, lâches, autour du cou. Ce qu’il y a à apprendre : voir ce qui t’attache et décider si tu le veux. La carte de l’âme qui l’accompagne est {c6} : elle rappelle que tout lien reste un choix, qu’on peut renouveler ou défaire.',
    'La carte montre l’instant où quelque chose d’intenable s’effondre. Comme carte de personnalité, elle décrit des personnes qui supportent mal les fausses sécurités : tu dis la vérité qui dérange et tu remets en mouvement les situations bloquées, pas toujours pour le plaisir de tous. Les crises t’effraient moins que d’autres, parce que tu sais que la clarté vient après. Ce qu’il y a à apprendre : ne pas abattre ce qui n’avait besoin que d’une réparation. La carte de l’âme qui l’accompagne est {c7} : elle donne à cette énergie libératrice une direction, pour qu’un chemin commence après la secousse.',
    'Dans le jeu, cette carte suit la tour qui tombe : ensuite, on revoit le ciel. Comme carte de personnalité, elle décrit des personnes qui donnent confiance aux autres sans rien enjoliver. Tu as du flair pour ce qui serait possible et tu restes fidèle à tes idéaux même quand le quotidien est plus terne. La femme de l’image verse de l’eau sur la terre et dans le bassin, car donner et remplir vont ensemble. Ce qu’il y a à apprendre : faire de la vision un premier pas. La carte de l’âme {c8} y aide, avec patience et endurance.',
    'La lumière de cette carte n’éclaire qu’à moitié : on voit les contours, pas les détails. Comme carte de personnalité, elle décrit des personnes à l’imagination forte, aux rêves vifs et au sens fin des ambiances. Tu perçois ce qui se trouve sous la surface, et tu as souvent un talent créatif ou le don du contact. Ce qu’il y a à apprendre : séparer le pressentiment de la crainte, car toute sensation n’est pas un fait. La carte de l’âme {c9} y aide. Elle représente ta propre lumière, avec laquelle tu vérifies pas à pas ce qui est vraiment là.',
    'C’est la seule carte de personnalité à deux compagnes : le 19 devient 10, et le 10 devient 1. Elle décrit des personnes qui dégagent de la chaleur, aiment être vues et communiquent leur joie de vivre. Tu vas vers le monde ouvertement et tu montres ce que tu sais faire. Ce qu’il y a à apprendre : accepter aussi les jours où tu ne rayonnes pas, et laisser les autres briller à côté de toi. La carte {c10} rappelle que tout avance par cycles. La carte de l’âme {c1} demande vers quoi tu veux diriger ton énergie.',
    'Sur l’image, des personnes se lèvent parce qu’on les appelle. Comme carte de personnalité, elle décrit ceux qui réexaminent leur vie encore et encore et sont capables d’un nouveau départ qui est plus qu’un changement d’adresse. Tu sais faire un bilan, pardonner et clore en conscience une étape ancienne. Souvent, tu sens nettement à quoi tu es appelé. Ce qu’il y a à apprendre : garder un jugement doux sur toi et sur les autres, et ne pas attendre le grand appel. La carte de l’âme {c2} t’aide à entendre cet appel à voix basse, de l’intérieur.',
    'Les Arcanes Majeurs s’achèvent avec cette carte : un cercle se ferme. Comme carte de personnalité, elle décrit des personnes qui gardent l’ensemble en vue, mènent les choses à leur terme et se sentent chez elles dans bien des milieux. Tu relies ce qui va ensemble et tu es en paix quand une chose tombe juste. Ce qu’il y a à apprendre vient après la fin : ne pas t’installer dans l’accompli, mais commencer le cercle suivant, et supporter l’inachevé. La carte de l’âme {c3} veille à ce que le plaisir de grandir compte plus que le résultat fini.',
  ],
  useTitle: 'Que faire de tes cartes de naissance',
  use: [
    'Lis les deux cartes comme une paire : la carte de personnalité montre comment tu agis, la carte de l’âme pourquoi.',
    'Regarde bien les images. Quel détail vois-tu en premier, lequel te gêne ? Cela en dit souvent plus que n’importe quelle interprétation.',
    'Remarque quand l’une de tes cartes de naissance sort dans un tirage : elle touche un thème qui t’accompagne en toile de fond.',
    'Compare-les à ta carte de l’année : les cartes de naissance restent, la carte de l’année montre où porte l’accent des douze prochains mois.',
    'Prends la description comme une proposition. Laisse ce qui ne te correspond pas : un calcul ne te connaît pas mieux que toi.',
  ],
  faq: [
    {
      q: 'Quelle différence entre la carte de personnalité et la carte de l’âme ?',
      a: 'La carte de personnalité correspond au premier nombre jusqu’à 22 et décrit la façon dont tu te présentes et agis. La carte de l’âme correspond au chiffre unique tiré de ce nombre et décrit ce qui te pousse à le faire. Ensemble, on les appelle cartes de naissance ou cartes de vie.',
    },
    {
      q: 'Pourquoi n’ai-je qu’une seule carte de naissance ?',
      a: 'Quand la première somme des chiffres n’a déjà qu’un chiffre, par exemple 2002 → 4, il n’y a plus rien à réduire. Ta carte de personnalité et ta carte de l’âme sont alors la même, et son thème se voit chez toi avec une netteté particulière.',
    },
    {
      q: 'Pourquoi ai-je trois cartes ?',
      a: 'Cela n’arrive qu’avec le 19. Ses chiffres donnent 10, et ceux de 10 donnent 1. À la carte de personnalité {c19} s’ajoutent donc {c10} comme carte de liaison et {c1} comme carte de l’âme.',
    },
    {
      q: 'Existe-t-il d’autres façons de calculer la carte de naissance ?',
      a: 'Oui. Certains additionnent un à un tous les chiffres de la date au lieu d’additionner d’abord le jour, le mois et l’année. La carte de l’âme est la même dans les deux cas ; la carte de personnalité peut différer. La numérotation compte aussi : dans le tarot Rider-Waite-Smith, {c8} porte le 8 et {c11} le 11 ; dans le Tarot de Marseille, c’est l’inverse. Cette page suit Arrien et Greer avec la numérotation Rider-Waite-Smith.',
    },
    {
      q: 'Ma carte de naissance dit-elle quelque chose de mon avenir ?',
      a: 'Non. La carte de naissance est une image pour réfléchir sur soi, pas une prédiction ni un test de personnalité. Elle ne remplace pas un avis psychologique, médical ou juridique.',
    },
    {
      q: 'Quelle différence avec la carte de l’année ?',
      a: 'La carte de naissance se calcule avec ton année de naissance et ne change jamais. La carte de l’année se calcule avec l’année dont il est question et change donc chaque année. Beaucoup lisent leur carte de l’année à la lumière de leurs cartes de naissance.',
    },
  ],
}
