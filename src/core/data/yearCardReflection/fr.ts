import type { YearCardReflectionTexts } from './types'

export const yearCardReflectionFR: YearCardReflectionTexts = {
  labels: {
    path: 'Ton calcul pas à pas',
    questions: 'Des questions pour ton année',
    example: 'Comment travailler avec cette carte',
  },
  method: {
    title: 'Notre méthode de calcul et la numérotation des cartes',
    ours: [
      'Nous ajoutons le jour et le mois de ton anniversaire au nombre complet de l’année que tu choisis. Puis nous additionnons les chiffres du total, autant de fois que nécessaire, jusqu’à obtenir 22 ou moins. Ton année de naissance n’entre pas dans le calcul, et le 29 février compte comme 29 + 2, quelle que soit l’année.',
      'Le résultat correspond au numéro de la carte dans le tarot Rider-Waite-Smith : la Force porte le VIII, la Justice le XI. Le 22 correspond au Mat, qui porte le numéro 0 dans le jeu. Tu obtiens ainsi toujours l’un des 22 arcanes majeurs.',
    ],
    differTitle: 'Pourquoi d’autres calculateurs peuvent donner une autre carte',
    differ: [
      {
        title: 'Des chiffres plutôt que des nombres',
        text: 'Certains calculateurs décomposent d’abord la date et l’année en chiffres isolés. Pour le 14 mars 2027, nous calculons {ourSteps} ({ourCard}), alors que la simple somme des chiffres donne {digitSteps} ({digitCard}).',
      },
      {
        title: 'D’autres règles de réduction',
        text: 'Certains continuent jusqu’à n’avoir plus qu’un seul chiffre de 1 à 9, soustraient 22 des grands totaux au lieu d’additionner les chiffres, ou ne comptent pas le 22 comme le Mat.',
      },
      {
        title: 'Une autre numérotation',
        text: 'Dans le Tarot de Marseille et le tarot Thoth, la Justice porte le VIII et la Force le XI (le tarot Thoth les appelle « Ajustement » et « Luxure »). Si tu calcules avec ces numéros, le 8 et le 11 mènent à l’autre carte.',
      },
      {
        title: 'Une autre année, un autre point de départ',
        text: 'Si tu ajoutes ton année de naissance, tu obtiens ta carte de naissance, pas ta carte de l’année. Et certaines personnes ne font commencer la carte de l’année qu’à leur anniversaire : jusque-là, c’est encore la carte de l’année précédente qui compte. Nous calculons avec exactement l’année que tu choisis.',
      },
      {
        title: 'La carte de l’année pour tout le monde',
        text: 'Certains sites additionnent seulement les chiffres de l’année. Cette carte est la même pour tout le monde ; nous te la montrons aussi, sous le nom de « carte de l’année ».',
      },
    ],
    note: 'Aucune de ces variantes n’est plus juste que les autres. L’important est de t’en tenir à une seule méthode, pour pouvoir comparer tes cartes de l’année d’une année sur l’autre.',
  },
  cards: [
    {
      questions: [
        'Dans quel domaine aimerais-tu essayer quelque chose de nouveau cette année, sans tout savoir à l’avance ?',
        'Quelle inquiétude t’a empêché jusqu’ici de te lancer, tout simplement ?',
        'Que ferais-tu si tu t’autorisais à faire des erreurs ?',
      ],
      example:
        'Prévois chaque trimestre une chose que tu n’as encore jamais faite : un cours, une sortie en solo, un nouveau loisir. Note ensuite en quelques lignes ce que tu as appris sur toi.',
    },
    {
      questions: [
        'Quel talent utilises-tu peu, alors qu’il te vient facilement ?',
        'Quel projet repousses-tu, alors que tu as déjà ce qu’il faut pour le mener ?',
        'Quel premier pas concret pourrais-tu faire cette semaine ?',
      ],
      example:
        'Écris un projet qui te trotte dans la tête depuis longtemps et dresse en dessous la liste de tout ce que tu as déjà pour le réaliser. Puis inscris dans ton agenda une date précise pour la première étape.',
    },
    {
      questions: [
        'Quand ton intuition t’a-t-elle bien guidé pour la dernière fois ?',
        'Où as-tu besoin de plus de silence pour entendre ce que tu veux vraiment ?',
        'Quelle question peux-tu laisser ouverte cette année, au lieu d’y répondre tout de suite ?',
      ],
      example:
        'Avant une décision importante, accorde-toi un jour de recul et note ta première impression avant de rassembler les arguments. À la fin de l’année, regarde combien de fois elle t’a bien conseillé.',
    },
    {
      questions: [
        'Qu’aimerais-tu faire grandir cette année : en toi, dans une relation ou chez toi ?',
        'Prends-tu bien soin de toi pendant que tu es là pour les autres ?',
        'Où pourrais-tu t’accorder plus de plaisir, au lieu de seulement fournir des efforts ?',
      ],
      example:
        'En début d’année, plante quelque chose (un pot d’herbes aromatiques, un coin de jardin) ou commence un projet créatif, et occupe-t’en régulièrement. Pendant ces moments, demande-toi ce qui, dans ta vie, a besoin d’attention en ce moment.',
    },
    {
      questions: [
        'Quel domaine de ta vie a besoin de plus de structure cette année ?',
        'De quoi es-tu prêt à prendre la responsabilité ?',
        'Où aimerais-tu poser des limites plus claires ?',
      ],
      example:
        'Pour un objectif qui compte pour toi, fixe un plan simple en trois étapes et inscris-les dans ton agenda. Prends dix minutes chaque mois pour faire le point.',
    },
    {
      questions: [
        'Quelles valeurs aimerais-tu vivre plus consciemment cette année ?',
        'De qui aimerais-tu apprendre, et à qui pourrais-tu transmettre quelque chose ?',
        'Quelle règle ou habitude t’aide vraiment, et laquelle as-tu simplement reprise des autres ?',
      ],
      example:
        'Choisis un sujet que tu veux approfondir cette année et trouve un cours, un livre ou une personne auprès de qui apprendre. Plus tard, transmets à ton tour ce que tu as appris.',
    },
    {
      questions: [
        'Quelle décision t’attend, que tu aimerais prendre de tout ton cœur ?',
        'Quelles relations te font du bien, et lesquelles te coûtent de l’énergie ?',
        'Où tes décisions ne correspondent-elles pas encore à tes valeurs ?',
      ],
      example:
        'Quand tu dois choisir, note pour chaque option la valeur qu’elle renforce chez toi. Réserve aussi chaque mois un moment pour une personne qui compte pour toi.',
    },
    {
      questions: [
        'Quel objectif aimerais-tu atteindre d’ici la fin de l’année ?',
        'Quelles forces en toi tirent dans des directions opposées ?',
        'Qu’est-ce qui t’aide à garder le cap quand le vent est contraire ?',
      ],
      example:
        'Formule un objectif clair pour l’année et écris-le sur une feuille que tu accroches bien en vue. Chaque dimanche, note une étape qui t’en rapprochera dans la semaine à venir.',
    },
    {
      questions: [
        'Dans quelle situation aimerais-tu réagir avec plus de calme et de patience cette année ?',
        'Où pourrais-tu être plus bienveillant envers toi-même ?',
        'Quel courage portes-tu en toi, que les autres ne voient peut-être pas encore ?',
      ],
      example:
        'Quand quelque chose t’agace, respire profondément trois fois avant de répondre, et note le soir comment la conversation s’est passée. Au bout de quelques semaines, tu verras toute la force qu’il y a dans le calme.',
    },
    {
      questions: [
        'Qu’est-ce qui compte vraiment pour toi quand tu fais taire le bruit du quotidien ?',
        'De combien de temps seul as-tu besoin pour réfléchir clairement ?',
        'Quelle réponse cherches-tu depuis longtemps chez les autres, alors qu’elle se trouve peut-être en toi ?',
      ],
      example:
        'Une fois par mois, garde une demi-journée sans téléphone ni rendez-vous, pour une promenade, ton journal ou simplement le silence. Note ensuite les pensées qui te sont venues.',
    },
    {
      questions: [
        'Quel changement se profile, et comment aimerais-tu l’accueillir ?',
        'Qu’est-ce qui dépend de toi, et que peux-tu laisser aller ?',
        'Quelle occasion pourrait s’ouvrir si tu restes souple ?',
      ],
      example:
        'En début d’année, note les domaines de ta vie qui sont en train de changer. Quand une porte s’ouvre de façon inattendue, demande-toi consciemment si tu veux la franchir, et note ta décision.',
    },
    {
      questions: [
        'Où aimerais-tu être plus honnête envers toi-même et envers les autres cette année ?',
        'Quelle affaire en suspens aimerais-tu régler de manière équitable ?',
        'De quelles conséquences de tes actes aimerais-tu prendre davantage conscience ?',
      ],
      example:
        'Avant une décision importante, écris côte à côte les raisons pour et contre, et demande-toi si le résultat est juste pour toutes les personnes concernées. Au fil de l’année, règle une affaire que tu repousses depuis longtemps.',
    },
    {
      questions: [
        'Où es-tu bloqué en ce moment, et qu’est-ce qui changerait si tu regardais la situation autrement ?',
        'Que peux-tu lâcher, même si tu aimerais le contrôler ?',
        'Pour quoi vaut-il la peine de faire une pause ?',
      ],
      example:
        'Quand tu te sens bloqué, décris la situation du point de vue de quelqu’un d’autre : une amie, un collègue ou toi-même dans dix ans. Un nouvel angle révèle souvent un chemin que tu n’avais pas vu.',
    },
    {
      questions: [
        'Qu’est-ce qui peut prendre fin cette année pour laisser place à du neuf ?',
        'À quoi t’accroches-tu alors que cela ne te fait plus de bien ?',
        'Comment aimerais-tu vivre un adieu en pleine conscience ?',
      ],
      example:
        'En début d’année, dresse la liste des habitudes, objets ou engagements dont tu n’as plus besoin, et sépare-toi de l’un d’eux chaque mois. Note ce qui prend leur place.',
    },
    {
      questions: [
        'Où te manque-t-il la juste mesure en ce moment : est-ce trop ou trop peu ?',
        'Quels contraires dans ta vie aimerais-tu mieux concilier ?',
        'Qu’est-ce qui te réussit quand tu ne forces rien ?',
      ],
      example:
        'Choisis un domaine où tu as perdu l’équilibre, par exemple le travail et le repos, et fais-le évoluer par petites touches, en t’accordant par exemple une demi-heure de pause de plus chaque semaine. Observe l’effet sur ton humeur.',
    },
    {
      questions: [
        'Quelle habitude ou dépendance te tient plus fort que tu ne le voudrais ?',
        'Où dis-tu oui alors que tu penses non ?',
        'Qu’est-ce qui changerait si tu t’accordais plus de liberté ?',
      ],
      example:
        'Choisis une habitude qui te dérange, comme faire défiler ton téléphone sans fin, et observe pendant une semaine à quels moments elle apparaît. Remplace-la ensuite, dans ces moments-là, par quelque chose qui te fait vraiment du bien.',
    },
    {
      questions: [
        'Qu’est-ce qui, dans ta vie, repose sur des bases fragiles ?',
        'Quelle vérité ressens-tu déjà, même si tu ne l’as pas encore dite à voix haute ?',
        'Qu’aimerais-tu reconstruire, plus neuf et plus honnête, après un bouleversement ?',
      ],
      example:
        'Quand quelque chose d’inattendu arrive, écris d’abord ce que cela a mis en lumière, avant de chercher des solutions. Demande-toi ensuite ce que tu aimerais recommencer sur cette base plus honnête.',
    },
    {
      questions: [
        'Qu’espères-tu vraiment pour cette année ?',
        'Qu’est-ce qui t’aide à retrouver confiance après une période difficile ?',
        'Quel objectif pourrait te servir d’étoile pour te guider ?',
      ],
      example:
        'En début d’année, écris-toi une lettre sur ce que tu espères, et relis-la en été puis en fin d’année. Entre-temps, offre-toi régulièrement quelque chose qui te ressource, comme du temps dans la nature.',
    },
    {
      questions: [
        'Quelles peurs influencent tes décisions en ce moment ?',
        'Que pressens-tu, sans pouvoir encore le nommer ?',
        'Comment vivre avec l’incertitude sans agir dans la précipitation ?',
      ],
      example:
        'Tiens un journal de rêves ou d’humeur et note chaque matin, en quelques minutes, ce qui t’occupe l’esprit. Quand quelque chose t’inquiète, parles-en à une personne de confiance avant de décider.',
    },
    {
      questions: [
        'Qu’est-ce qui te procure une vraie joie, et comment en faire plus de place dans ton année ?',
        'Pour quoi aimerais-tu être reconnu cette année ?',
        'Avec qui aimerais-tu partager ta réussite et ta chaleur ?',
      ],
      example:
        'Commence une liste de petites choses qui te rendent heureux et prévois-en au moins une chaque semaine. Fête aussi chaque réussite, même les petites, avec les personnes qui comptent pour toi.',
    },
    {
      questions: [
        'Quel appel intérieur aimerais-tu suivre cette année ?',
        'Qu’as-tu appris ces dernières années que tu peux mettre en pratique maintenant ?',
        'Quelle vieille histoire sur toi-même peux-tu laisser derrière toi ?',
      ],
      example:
        'Fais le bilan en début d’année : écris ce qui t’a marqué ces dernières années et ce que tu en retiens. Choisis ensuite une décision que tu repousses depuis longtemps et prends-la d’ici le milieu de l’année.',
    },
    {
      questions: [
        'Quel chapitre aimerais-tu clore cette année ?',
        'Sur quoi peux-tu revenir avec fierté ?',
        'Qu’aimerais-tu commencer ensuite, une fois ce cycle refermé ?',
      ],
      example:
        'Termine un projet presque achevé depuis longtemps et célèbre consciemment cet aboutissement. Note ensuite tout le chemin parcouru depuis que tu l’as commencé.',
    },
  ],
}
