// Zodiac sign-specific horoscope texts (12 signs × 6 languages)
// Supports: DE, EN, ES, FR, IT, TR

import { Language } from '@core/i18n/types';

export type ZodiacSign = 
  | 'aries' | 'taurus' | 'gemini' | 'cancer' 
  | 'leo' | 'virgo' | 'libra' | 'scorpio' 
  | 'sagittarius' | 'capricorn' | 'aquarius' | 'pisces';

export interface DailyHoroscopeContent {
  theme: string;
  challenges: string;
  opportunities: string;
  advice: string;
  focus: string;
}

export interface WeeklyHoroscopeContent {
  overview: string;
  opportunities: string;
  challenges: string;
  advice: string;
}

type LanguageContent<T> = {
  de: T;
  en: T;
  es: T;
  fr: T;
  it: T;
  tr: T;
};

// ==================== DAILY HOROSCOPE TEXTS ====================

export const dailyHoroscopeTexts: Record<ZodiacSign, LanguageContent<DailyHoroscopeContent>> = {
  aries: {
    de: {
      theme: "Dein inneres Feuer brennt heute besonders hell. Die Sterne laden dich ein, mutig voranzuschreiten und deine natürliche Führungsqualität einzusetzen.",
      challenges: "Deine Ungeduld könnte heute auf die Probe gestellt werden. Achte darauf, andere nicht zu überrollen in deinem Vorwärtsdrang.",
      opportunities: "Spontane Begegnungen bringen heute unerwartete Impulse. Deine Direktheit öffnet Türen, die anderen verschlossen bleiben.",
      advice: "Nutze deine Energie bewusst – ein kurzer Moment des Innehaltens vor wichtigen Entscheidungen verstärkt deine natürliche Durchsetzungskraft.",
      focus: "Pioniergeist und mutige Initiativen"
    },
    en: {
      theme: "Your inner fire burns especially bright today. The stars invite you to move forward boldly and put your natural leadership to use.",
      challenges: "Your impatience could be tested today. Be careful not to steamroll others in your eagerness to push ahead.",
      opportunities: "Chance encounters bring unexpected sparks today. Your directness opens doors that stay closed to others.",
      advice: "Use your energy deliberately – pausing briefly before important decisions makes your natural assertiveness even stronger.",
      focus: "Pioneering spirit and bold initiatives"
    },
    es: {
      theme: "Hoy tu fuego interior arde con especial intensidad. Las estrellas te invitan a avanzar con valentía y a poner en juego tu liderazgo natural.",
      challenges: "Hoy tu paciencia podría ponerse a prueba. Procura no arrollar a los demás en tu afán por avanzar.",
      opportunities: "Los encuentros espontáneos te aportan ideas inesperadas. Tu franqueza abre puertas que para otros siguen cerradas.",
      advice: "Usa tu energía con conciencia: una breve pausa para reflexionar antes de las decisiones importantes refuerza tu asertividad natural.",
      focus: "Espíritu pionero e iniciativas audaces"
    },
    fr: {
      theme: "Ton feu intérieur brûle particulièrement fort aujourd'hui. Les étoiles t'invitent à avancer avec audace et à affirmer ton sens naturel du leadership.",
      challenges: "Ta patience pourrait être mise à rude épreuve. Veille à ne pas bousculer les autres dans ton élan.",
      opportunities: "Des rencontres imprévues t'apportent un nouvel élan. Ta franchise t'ouvre des portes qui restent fermées aux autres.",
      advice: "Canalise ton énergie avec discernement – prendre un instant de recul avant les décisions importantes renforce ton assurance naturelle.",
      focus: "Esprit pionnier et initiatives audacieuses"
    },
    it: {
      theme: "Oggi il tuo fuoco interiore arde più intenso del solito. Le stelle ti invitano ad andare avanti con coraggio e a mettere in gioco le tue doti naturali di leader.",
      challenges: "Oggi la tua impazienza potrebbe essere messa alla prova. Fai attenzione a non travolgere gli altri con il tuo slancio.",
      opportunities: "Incontri casuali ti portano spunti inaspettati. La tua franchezza apre porte che per altri restano chiuse.",
      advice: "Usa la tua energia con consapevolezza: fermarti un attimo prima delle decisioni importanti rafforza la tua naturale capacità di farti valere.",
      focus: "Spirito pionieristico e iniziative audaci"
    },
    tr: {
      theme: "İçindeki ateş bugün özellikle parlak yanıyor. Yıldızlar seni cesurca ilerlemeye ve doğal liderlik özelliklerini kullanmaya davet ediyor.",
      challenges: "Sabırsızlığın bugün sınanabilir. Hızla ilerlerken başkalarını ezip geçmemeye dikkat et.",
      opportunities: "Plansız karşılaşmalar bugün beklenmedik ilhamlar getirebilir. Dobralığın, başkalarına kapalı kalan kapıları açabilir.",
      advice: "Enerjini bilinçli kullan – önemli kararlardan önce kısa bir an durup düşünmek, doğal kararlılığını güçlendirir.",
      focus: "Öncü ruh ve cesur girişimler"
    }
  },
  taurus: {
    de: {
      theme: "Die kosmischen Energien unterstützen heute dein Bedürfnis nach Stabilität und Genuss. Ein Tag, um die kleinen Freuden des Lebens zu würdigen.",
      challenges: "Sturheit könnte dir heute im Weg stehen. Versuche, flexibler auf Veränderungen zu reagieren.",
      opportunities: "Finanzielle Angelegenheiten stehen unter guten Vorzeichen. Dein praktischer Sinn hilft dir, kluge Entscheidungen zu treffen.",
      advice: "Vertraue auf dein bewährtes Tempo. Beständigkeit ist heute deine größte Stärke.",
      focus: "Materielle Sicherheit und sinnliche Freuden"
    },
    en: {
      theme: "Cosmic energies support your need for stability and enjoyment today. A day to appreciate life's small pleasures.",
      challenges: "Stubbornness could stand in your way today. Try to meet change with a little more flexibility.",
      opportunities: "Money matters are favored today. Your practical sense helps you make wise decisions.",
      advice: "Trust your tried-and-true pace. Steadiness is your greatest strength today.",
      focus: "Material security and sensual pleasures"
    },
    es: {
      theme: "Hoy el ambiente favorece tu necesidad de estabilidad y disfrute. Es un día para saborear los pequeños placeres de la vida.",
      challenges: "Hoy la terquedad podría interponerse en tu camino. Intenta afrontar los cambios con más flexibilidad.",
      opportunities: "Los asuntos económicos se presentan con buenos auspicios. Tu sentido práctico te ayuda a tomar decisiones acertadas.",
      advice: "Confía en tu ritmo, que ya ha demostrado funcionar. Hoy la constancia es tu mayor fortaleza.",
      focus: "Seguridad material y placeres de los sentidos"
    },
    fr: {
      theme: "Les énergies du jour soutiennent ton besoin de stabilité et de douceur de vivre. Une journée pour savourer les petits plaisirs de la vie.",
      challenges: "L'entêtement pourrait te barrer la route aujourd'hui. Essaie d'accueillir les changements avec plus de souplesse.",
      opportunities: "Côté finances, les astres te sont favorables. Ton sens pratique t'aide à faire des choix avisés.",
      advice: "Fais confiance à ton rythme, il a fait ses preuves. Aujourd'hui, ta constance est ta plus grande force.",
      focus: "Sécurité matérielle et plaisirs sensuels"
    },
    it: {
      theme: "Oggi le energie cosmiche sostengono il tuo bisogno di stabilità e di benessere. È la giornata giusta per goderti i piccoli piaceri della vita.",
      challenges: "Oggi la testardaggine potrebbe ostacolarti. Cerca di affrontare i cambiamenti con più flessibilità.",
      opportunities: "Le questioni finanziarie sono sotto buoni auspici. Il tuo senso pratico ti aiuta a prendere decisioni sagge.",
      advice: "Fidati del tuo ritmo collaudato: oggi la costanza è la tua forza più grande.",
      focus: "Sicurezza materiale e piaceri dei sensi"
    },
    tr: {
      theme: "Kozmik enerjiler bugün istikrar ve keyif ihtiyacını destekliyor. Hayatın küçük zevklerinin tadını çıkarmak için güzel bir gün.",
      challenges: "İnatçılık bugün önüne engel çıkarabilir. Değişikliklere daha esnek yaklaşmaya çalış.",
      opportunities: "Para konularında işaretler olumlu. Pratik aklın, akıllıca kararlar vermene yardımcı oluyor.",
      advice: "Kendi temponun doğru olduğuna güven. İstikrar bugün en büyük gücün.",
      focus: "Maddi güvence ve duyusal keyifler"
    }
  },
  gemini: {
    de: {
      theme: "Dein Geist ist heute besonders wach und neugierig. Die Sterne begünstigen Kommunikation, Lernen und den Austausch von Ideen.",
      challenges: "Oberflächlichkeit könnte heute ein Thema sein. Versuche, bei wichtigen Gesprächen in die Tiefe zu gehen.",
      opportunities: "Networking-Möglichkeiten zeigen sich unerwartet. Deine Vielseitigkeit ist heute besonders gefragt.",
      advice: "Bleib fokussiert trotz vieler verlockender Ablenkungen. Qualität vor Quantität bei deinen Aktivitäten.",
      focus: "Kommunikation und geistiger Austausch"
    },
    en: {
      theme: "Your mind is particularly alert and curious today. The stars favor communication, learning, and the exchange of ideas.",
      challenges: "Superficiality could be an issue today. Try to go deeper in important conversations.",
      opportunities: "Networking opportunities pop up unexpectedly. Your versatility is especially in demand today.",
      advice: "Stay focused despite many tempting distractions. Choose quality over quantity in what you take on.",
      focus: "Communication and the exchange of ideas"
    },
    es: {
      theme: "Hoy tu mente está especialmente despierta y curiosa. Las estrellas favorecen la comunicación, el aprendizaje y el intercambio de ideas.",
      challenges: "Hoy la superficialidad podría jugarte en contra. Intenta profundizar en las conversaciones importantes.",
      opportunities: "Surgen oportunidades inesperadas para ampliar tus contactos. Hoy tu versatilidad está especialmente solicitada.",
      advice: "Mantén la concentración pese a las muchas distracciones tentadoras. En lo que hagas, prioriza la calidad sobre la cantidad.",
      focus: "Comunicación e intercambio de ideas"
    },
    fr: {
      theme: "Ton esprit est particulièrement vif et curieux aujourd'hui. Les étoiles favorisent la communication, l'apprentissage et l'échange d'idées.",
      challenges: "Attention à ne pas rester en surface aujourd'hui. Prends le temps d'approfondir les conversations importantes.",
      opportunities: "De belles occasions de réseautage se présentent à l'improviste. Ta polyvalence est particulièrement recherchée aujourd'hui.",
      advice: "Garde le cap malgré les nombreuses distractions tentantes. Dans tout ce que tu fais, mise sur la qualité plutôt que sur la quantité.",
      focus: "Communication et échanges d'idées"
    },
    it: {
      theme: "Oggi la tua mente è particolarmente vigile e curiosa. Le stelle favoriscono la comunicazione, l'apprendimento e lo scambio di idee.",
      challenges: "Oggi rischi di restare in superficie. Nelle conversazioni importanti cerca di andare a fondo.",
      opportunities: "Occasioni per creare nuovi contatti arrivano all'improvviso. Oggi la tua versatilità è particolarmente apprezzata.",
      advice: "Resta concentrato nonostante le tante distrazioni allettanti: in quello che fai, punta sulla qualità più che sulla quantità.",
      focus: "Comunicazione e scambio di idee"
    },
    tr: {
      theme: "Zihnin bugün özellikle uyanık ve meraklı. Yıldızlar iletişimi, öğrenmeyi ve fikir alışverişini destekliyor.",
      challenges: "Yüzeysellik bugün sorun olabilir. Önemli konuşmalarda derine inmeye çalış.",
      opportunities: "Beklenmedik yerlerden yeni bağlantılar kurma fırsatları çıkabilir. Çok yönlülüğün bugün özellikle işine yarıyor.",
      advice: "Dikkatini dağıtan cazip şeyler çok olsa da odaklan. Yaptıklarında nicelikten çok niteliğe önem ver.",
      focus: "İletişim ve fikir alışverişi"
    }
  },
  cancer: {
    de: {
      theme: "Emotionale Tiefe prägt diesen Tag. Deine Intuition ist besonders stark, und häusliche Angelegenheiten rücken in den Vordergrund.",
      challenges: "Stimmungsschwankungen könnten dich heute begleiten. Achte darauf, nicht zu viel in dich hineinzufressen.",
      opportunities: "Familienangelegenheiten entwickeln sich positiv. Deine fürsorgliche Art wird heute besonders geschätzt.",
      advice: "Pflege dein emotionales Gleichgewicht durch bewusste Selbstfürsorge. Ein Bad, gutes Essen oder Zeit mit Liebsten nährt deine Seele.",
      focus: "Emotionale Sicherheit und Fürsorge"
    },
    en: {
      theme: "Emotional depth sets the tone today. Your intuition is especially strong, and home life comes to the fore.",
      challenges: "Mood swings may come and go today. Try not to bottle too much up inside.",
      opportunities: "Family matters develop positively. Your caring nature is particularly appreciated today.",
      advice: "Look after your emotional balance with mindful self-care. A bath, good food, or time with loved ones nourishes your soul.",
      focus: "Emotional security and nurturing"
    },
    es: {
      theme: "La profundidad emocional marca este día. Tu intuición es especialmente fuerte y los asuntos del hogar pasan a primer plano.",
      challenges: "Hoy podrías tener altibajos de humor. Procura no guardártelo todo dentro.",
      opportunities: "Los asuntos familiares evolucionan de forma positiva. Hoy tu lado cariñoso se valora especialmente.",
      advice: "Cuida tu equilibrio emocional con un autocuidado consciente. Un baño, una buena comida o un rato con tus seres queridos te alimentan el alma.",
      focus: "Seguridad emocional y cuidado"
    },
    fr: {
      theme: "Cette journée est placée sous le signe de la profondeur émotionnelle. Ton intuition est particulièrement aiguisée, et ton foyer passe au premier plan.",
      challenges: "Tes humeurs pourraient jouer aux montagnes russes aujourd'hui. Veille à ne pas tout garder pour toi.",
      opportunities: "Les relations familiales évoluent dans le bon sens. Ta nature attentionnée est particulièrement appréciée aujourd'hui.",
      advice: "Prends soin de ton équilibre émotionnel en t'accordant de vrais moments pour toi. Un bain, un bon repas ou du temps avec tes proches te ressourcent en profondeur.",
      focus: "Sécurité émotionnelle et bienveillance"
    },
    it: {
      theme: "Una giornata all'insegna della profondità emotiva. La tua intuizione è particolarmente forte e le questioni di casa passano in primo piano.",
      challenges: "Oggi potresti avere qualche sbalzo d'umore. Cerca di non tenerti tutto dentro.",
      opportunities: "In famiglia le cose prendono una piega positiva. Oggi la tua natura premurosa è particolarmente apprezzata.",
      advice: "Coltiva il tuo equilibrio emotivo prendendoti cura di te. Un bagno caldo, un buon pasto o del tempo con le persone care nutrono l'anima.",
      focus: "Sicurezza emotiva e cura di sé"
    },
    tr: {
      theme: "Bugüne duygusal derinlik damgasını vuruyor. Sezgilerin özellikle güçlü; ev ve aile konuları ön plana çıkıyor.",
      challenges: "Bugün ruh halin sık sık değişebilir. Duygularını fazla içine atmamaya dikkat et.",
      opportunities: "Aile ilişkilerinde olumlu gelişmeler var. Şefkatli yapın bugün özellikle takdir görüyor.",
      advice: "Duygusal dengeni bilinçli bir öz bakımla besle. Sıcak bir banyo, güzel bir yemek ya da sevdiklerinle geçirdiğin zaman ruhuna iyi gelir.",
      focus: "Duygusal güvenlik ve şefkat"
    }
  },
  leo: {
    de: {
      theme: "Die Sonne scheint heute besonders auf dich. Kreativität, Selbstausdruck und Herzlichkeit stehen im Mittelpunkt.",
      challenges: "Achte darauf, dass dein Bedürfnis nach Anerkennung dich nicht überwältigt. Nicht jede Bühne braucht einen Auftritt.",
      opportunities: "Kreative Projekte blühen auf. Deine Großzügigkeit öffnet heute Herzen und schafft loyale Verbindungen.",
      advice: "Lass dein Licht scheinen, aber vergiss nicht, auch anderen Raum zum Strahlen zu geben.",
      focus: "Kreativität und herzliche Verbindungen"
    },
    en: {
      theme: "The sun shines especially brightly on you today. Creativity, self-expression, and warmth take center stage.",
      challenges: "Don't let your need for recognition take over. Not every stage calls for a performance.",
      opportunities: "Creative projects flourish. Your generosity opens hearts today and creates loyal connections.",
      advice: "Let your light shine, but don't forget to give others space to shine too.",
      focus: "Creativity and heartfelt connections"
    },
    es: {
      theme: "Hoy el Sol brilla especialmente para ti. La creatividad, la expresión personal y la calidez ocupan el centro del escenario.",
      challenges: "Procura que tu necesidad de reconocimiento no te domine. No todos los escenarios piden una actuación.",
      opportunities: "Los proyectos creativos florecen. Hoy tu generosidad abre corazones y crea vínculos leales.",
      advice: "Deja brillar tu luz, pero no olvides dejar espacio para que los demás también brillen.",
      focus: "Creatividad y conexiones sinceras"
    },
    fr: {
      theme: "Le soleil brille tout particulièrement pour toi aujourd'hui. Créativité, expression de soi et chaleur humaine sont au cœur de ta journée.",
      challenges: "Veille à ce que ton besoin de reconnaissance ne prenne pas le dessus. Inutile de te donner en spectacle à chaque occasion.",
      opportunities: "Tes projets créatifs s'épanouissent. Ta générosité touche les cœurs aujourd'hui et tisse des liens fidèles.",
      advice: "Laisse ta lumière briller, mais pense à laisser aux autres la place de briller aussi.",
      focus: "Créativité et liens sincères"
    },
    it: {
      theme: "Oggi il sole splende soprattutto per te. Creatività, espressione di sé e calore sono al centro della scena.",
      challenges: "Non lasciarti dominare dal bisogno di riconoscimento: non ogni occasione richiede uno spettacolo.",
      opportunities: "I progetti creativi fioriscono. Oggi la tua generosità apre i cuori e crea legami leali.",
      advice: "Lascia brillare la tua luce, ma ricordati di lasciare spazio anche alla luce degli altri.",
      focus: "Creatività e legami sinceri"
    },
    tr: {
      theme: "Güneş bugün sanki senin için parlıyor. Yaratıcılık, kendini ifade etmek ve içten sıcaklık başrolde.",
      challenges: "Takdir görme ihtiyacının seni yönetmesine izin verme. Her an bir sahne performansı gerektirmez.",
      opportunities: "Yaratıcı projelerin gelişiyor. Cömertliğin bugün kalpleri açıyor ve sadık bağlar kurmanı sağlıyor.",
      advice: "Işığının parlamasına izin ver, ama başkalarına da parlayacak alan bırakmayı unutma.",
      focus: "Yaratıcılık ve içten bağlar"
    }
  },
  virgo: {
    de: {
      theme: "Dein analytischer Geist arbeitet heute auf Hochtouren. Die Sterne unterstützen praktische Verbesserungen und gesundheitsbewusste Entscheidungen.",
      challenges: "Perfektionismus könnte dich heute lähmen. Erinnere dich: Gut genug ist manchmal perfekt.",
      opportunities: "Details, die andere übersehen, werden dir heute klare Vorteile bringen. Dein Ordnungssinn ist gefragt.",
      advice: "Nutze deine Fähigkeit zur Analyse, aber vergiss nicht, auch mal loszulassen und das Große Ganze zu sehen.",
      focus: "Praktische Verbesserungen und Ordnung"
    },
    en: {
      theme: "Your analytical mind is working at full speed today. The stars support practical improvements and health-conscious decisions.",
      challenges: "Perfectionism could paralyze you today. Remember: good enough is sometimes perfect.",
      opportunities: "Details others overlook can give you a clear edge today. Your sense of order is in demand.",
      advice: "Use your analytical skills, but remember to step back now and then and see the bigger picture.",
      focus: "Practical improvements and organization"
    },
    es: {
      theme: "Hoy tu mente analítica trabaja a toda máquina. Las estrellas favorecen las mejoras prácticas y las decisiones conscientes sobre tu salud.",
      challenges: "Hoy el perfeccionismo podría paralizarte. Recuerda: a veces, lo suficientemente bueno es perfecto.",
      opportunities: "Hoy los detalles que otros pasan por alto te darán una clara ventaja. Tu sentido del orden está muy solicitado.",
      advice: "Aprovecha tu capacidad de análisis, pero no olvides soltar de vez en cuando y mirar el panorama general.",
      focus: "Mejoras prácticas y organización"
    },
    fr: {
      theme: "Ton esprit d'analyse tourne à plein régime aujourd'hui. Les étoiles soutiennent les améliorations concrètes et les choix bénéfiques pour ta santé.",
      challenges: "Le perfectionnisme pourrait te paralyser aujourd'hui. Rappelle-toi : le mieux est parfois l'ennemi du bien.",
      opportunities: "Les détails que d'autres négligent te donneront aujourd'hui une vraie longueur d'avance. Ton sens de l'ordre est précieux.",
      advice: "Mets à profit ton sens de l'analyse, mais pense aussi à lâcher prise de temps en temps pour garder une vue d'ensemble.",
      focus: "Améliorations pratiques et organisation"
    },
    it: {
      theme: "Oggi la tua mente analitica lavora a pieno ritmo. Le stelle sostengono i miglioramenti pratici e le scelte che fanno bene alla salute.",
      challenges: "Oggi il perfezionismo potrebbe bloccarti. Ricorda: meglio fatto che perfetto.",
      opportunities: "I dettagli che gli altri trascurano oggi ti danno un vantaggio evidente. Il tuo senso dell'ordine è prezioso.",
      advice: "Usa le tue capacità analitiche, ma ogni tanto lascia andare e guarda il quadro d'insieme.",
      focus: "Miglioramenti pratici e organizzazione"
    },
    tr: {
      theme: "Analitik zihnin bugün tam gaz çalışıyor. Yıldızlar pratik iyileştirmeleri ve sağlığını gözeten kararları destekliyor.",
      challenges: "Mükemmeliyetçilik bugün seni kilitleyebilir. Unutma: Bazen yeterince iyi olmak, mükemmel olmaktan iyidir.",
      opportunities: "Başkalarının gözden kaçırdığı ayrıntılar bugün sana açık bir avantaj sağlayabilir. Düzen anlayışın çok işe yarıyor.",
      advice: "Analiz yeteneğini kullan, ama ara sıra bırakıp büyük resme bakmayı da unutma.",
      focus: "Pratik iyileştirmeler ve düzen"
    }
  },
  libra: {
    de: {
      theme: "Harmonie und Schönheit prägen diesen Tag. Die Sterne begünstigen Beziehungen, künstlerische Aktivitäten und diplomatische Lösungen.",
      challenges: "Unentschlossenheit könnte dich heute aufhalten. Vermeide es, wichtige Entscheidungen endlos aufzuschieben.",
      opportunities: "Partnerschaften stehen unter einem guten Stern. Dein Sinn für Fairness hilft dir, Konflikte zu lösen.",
      advice: "Suche die Balance zwischen deinen eigenen Bedürfnissen und denen anderer. Beides ist wichtig.",
      focus: "Beziehungsharmonie und ästhetisches Empfinden"
    },
    en: {
      theme: "Harmony and beauty define the day. The stars favor relationships, artistic activities, and diplomatic solutions.",
      challenges: "Indecisiveness could hold you back today. Try not to put off important decisions indefinitely.",
      opportunities: "Partnerships are favored today. Your sense of fairness helps you resolve conflicts.",
      advice: "Seek balance between your own needs and those of others. Both are important.",
      focus: "Relationship harmony and aesthetic sense"
    },
    es: {
      theme: "La armonía y la belleza marcan este día. Las estrellas favorecen las relaciones, las actividades artísticas y las soluciones diplomáticas.",
      challenges: "Hoy la indecisión podría frenarte. Evita aplazar indefinidamente las decisiones importantes.",
      opportunities: "Las relaciones de pareja y las colaboraciones están bajo una buena estrella. Tu sentido de la justicia te ayuda a resolver conflictos.",
      advice: "Busca el equilibrio entre tus propias necesidades y las de los demás. Ambas son importantes.",
      focus: "Armonía en las relaciones y sentido estético"
    },
    fr: {
      theme: "L'harmonie et la beauté marquent cette journée. Les étoiles favorisent les relations, les activités artistiques et les solutions diplomatiques.",
      challenges: "L'indécision pourrait te freiner aujourd'hui. Évite de repousser indéfiniment les décisions importantes.",
      opportunities: "Tes partenariats sont placés sous une bonne étoile. Ton sens de l'équité t'aide à apaiser les conflits.",
      advice: "Cherche l'équilibre entre tes propres besoins et ceux des autres : les deux comptent.",
      focus: "Harmonie relationnelle et sens esthétique"
    },
    it: {
      theme: "Armonia e bellezza segnano questa giornata. Le stelle favoriscono le relazioni, le attività artistiche e le soluzioni diplomatiche.",
      challenges: "L'indecisione potrebbe trattenerti oggi. Evita di rimandare all'infinito le decisioni importanti.",
      opportunities: "Collaborazioni e rapporti di coppia sono sotto una buona stella. Il tuo senso di equità ti aiuta a risolvere i conflitti.",
      advice: "Cerca l'equilibrio tra i tuoi bisogni e quelli degli altri. Entrambi sono importanti.",
      focus: "Armonia nelle relazioni e senso estetico"
    },
    tr: {
      theme: "Bugüne uyum ve güzellik yön veriyor. Yıldızlar ilişkileri, sanatsal uğraşları ve diplomatik çözümleri destekliyor.",
      challenges: "Kararsızlık bugün seni geride tutabilir. Önemli kararları süresiz ertelemekten kaçın.",
      opportunities: "Ortaklıklar için yıldızlar olumlu. Adalet duygun, anlaşmazlıkları çözmene yardımcı oluyor.",
      advice: "Kendi ihtiyaçlarınla başkalarının ihtiyaçları arasında bir denge bul. İkisi de önemli.",
      focus: "İlişkilerde uyum ve estetik duygusu"
    }
  },
  scorpio: {
    de: {
      theme: "Transformation und Tiefe rufen heute nach dir. Die Sterne unterstützen intensive Prozesse und das Ergründen von Geheimnissen.",
      challenges: "Kontrollbedürfnis und Eifersucht könnten heute Themen sein. Versuche, loszulassen, was du nicht kontrollieren kannst.",
      opportunities: "Tiefe Gespräche führen zu durchbrechenden Erkenntnissen. Deine Intensität zieht heute die richtigen Menschen an.",
      advice: "Nutze deine Fähigkeit zur Regeneration. Was heute stirbt, macht Platz für Neues.",
      focus: "Transformation und emotionale Tiefe"
    },
    en: {
      theme: "Transformation and depth call to you today. The stars support deep inner work and uncovering what is hidden.",
      challenges: "Control issues and jealousy could come up today. Try to let go of what you cannot control.",
      opportunities: "Deep conversations can lead to breakthrough insights. Your intensity draws the right people to you today.",
      advice: "Draw on your power to regenerate. Whatever ends today makes room for something new.",
      focus: "Transformation and emotional depth"
    },
    es: {
      theme: "Hoy te llaman la transformación y la profundidad. Las estrellas favorecen los procesos intensos y el descubrimiento de lo oculto.",
      challenges: "Hoy el afán de control y los celos podrían aflorar. Intenta soltar lo que no puedes controlar.",
      opportunities: "Las conversaciones profundas te aportan revelaciones. Hoy tu intensidad atrae a las personas adecuadas.",
      advice: "Aprovecha tu capacidad de regeneración. Lo que hoy termina deja espacio a lo nuevo.",
      focus: "Transformación y profundidad emocional"
    },
    fr: {
      theme: "La transformation et la profondeur t'appellent aujourd'hui. Les étoiles favorisent les remises en question intenses et la découverte de ce qui était caché.",
      challenges: "Le besoin de contrôle et la jalousie pourraient refaire surface aujourd'hui. Essaie de lâcher prise sur ce qui t'échappe.",
      opportunities: "Les conversations profondes mènent à des prises de conscience marquantes. Ton intensité attire les bonnes personnes aujourd'hui.",
      advice: "Fais confiance à ta capacité à renaître. Ce qui prend fin aujourd'hui laisse place au renouveau.",
      focus: "Transformation et profondeur émotionnelle"
    },
    it: {
      theme: "Oggi trasformazione e profondità ti chiamano. Le stelle favoriscono i cambiamenti intensi e la scoperta di ciò che è nascosto.",
      challenges: "Oggi controllo e gelosia potrebbero diventare un tema. Cerca di lasciar andare ciò che non puoi controllare.",
      opportunities: "Le conversazioni profonde portano a intuizioni decisive. Oggi la tua intensità attira le persone giuste.",
      advice: "Affidati alla tua capacità di rigenerarti: ciò che oggi finisce fa spazio al nuovo.",
      focus: "Trasformazione e profondità emotiva"
    },
    tr: {
      theme: "Bugün dönüşüm ve derinlik seni çağırıyor. Yıldızlar yoğun süreçleri ve gizli kalanların gün yüzüne çıkmasını destekliyor.",
      challenges: "Kontrol ihtiyacı ve kıskançlık bugün gündeme gelebilir. Kontrol edemediğin şeyleri bırakmaya çalış.",
      opportunities: "Derin sohbetler ufuk açıcı içgörüler getirebilir. Yoğunluğun bugün doğru insanları çekiyor.",
      advice: "Yenilenme gücünü kullan. Bugün sona eren şey, yeniye yer açar.",
      focus: "Dönüşüm ve duygusal derinlik"
    }
  },
  sagittarius: {
    de: {
      theme: "Abenteuerlust und Optimismus prägen diesen Tag. Die Sterne laden dich ein, deinen Horizont zu erweitern – geistig oder physisch.",
      challenges: "Übertreibung und Rastlosigkeit könnten heute hinderlich sein. Nicht jede Gelegenheit muss sofort ergriffen werden.",
      opportunities: "Bildung, Reisen oder philosophische Gespräche bringen heute besondere Erfüllung. Dein Enthusiasmus ist ansteckend.",
      advice: "Bewahre dir deinen Optimismus, aber vergiss nicht, auch mal innezuhalten und das Erreichte zu würdigen.",
      focus: "Expansion und Weisheitssuche"
    },
    en: {
      theme: "Adventure and optimism shape this day. The stars invite you to expand your horizons – mentally or physically.",
      challenges: "Excess and restlessness could get in your way today. Not every opportunity needs to be seized immediately.",
      opportunities: "Learning, travel, or philosophical conversations are especially fulfilling today. Your enthusiasm is contagious.",
      advice: "Hold on to your optimism, but remember to pause now and then and appreciate what you've achieved.",
      focus: "Expansion and the search for wisdom"
    },
    es: {
      theme: "La aventura y el optimismo marcan este día. Las estrellas te invitan a ampliar tus horizontes, en lo mental o en lo físico.",
      challenges: "Hoy los excesos y la inquietud podrían ser un obstáculo. No hace falta aprovechar todas las oportunidades al instante.",
      opportunities: "Hoy el estudio, los viajes o las conversaciones filosóficas te aportan una satisfacción especial. Tu entusiasmo es contagioso.",
      advice: "Mantén tu optimismo, pero no olvides detenerte de vez en cuando a valorar lo que has logrado.",
      focus: "Expansión y búsqueda de sabiduría"
    },
    fr: {
      theme: "Aventure et optimisme sont au programme aujourd'hui. Les étoiles t'invitent à élargir tes horizons – au sens propre comme au figuré.",
      challenges: "Les excès et l'agitation pourraient te jouer des tours aujourd'hui. Inutile de saisir toutes les occasions sur-le-champ.",
      opportunities: "Les études, les voyages ou les discussions philosophiques te nourrissent particulièrement aujourd'hui. Ton enthousiasme est contagieux.",
      advice: "Garde ton optimisme, mais pense à faire une pause de temps en temps pour savourer le chemin parcouru.",
      focus: "Expansion et recherche de sagesse"
    },
    it: {
      theme: "Avventura e ottimismo segnano questa giornata. Le stelle ti invitano ad allargare i tuoi orizzonti, con la mente o in senso letterale.",
      challenges: "Oggi eccessi e irrequietezza potrebbero ostacolarti. Non tutte le occasioni vanno colte subito.",
      opportunities: "Oggi studio, viaggi o conversazioni filosofiche ti danno una soddisfazione speciale. Il tuo entusiasmo è contagioso.",
      advice: "Mantieni il tuo ottimismo, ma ogni tanto fermati ad apprezzare ciò che hai già raggiunto.",
      focus: "Espansione e ricerca di saggezza"
    },
    tr: {
      theme: "Bugüne macera ve iyimserlik yön veriyor. Yıldızlar seni ufkunu genişletmeye davet ediyor – zihnen ya da bedenen.",
      challenges: "Abartı ve huzursuzluk bugün önüne engel çıkarabilir. Her fırsatı hemen yakalaman gerekmiyor.",
      opportunities: "Eğitim, seyahat ya da felsefi sohbetler bugün sana ayrı bir doyum verebilir. Coşkun bulaşıcı.",
      advice: "İyimserliğini koru, ama ara sıra durup başardıklarının kıymetini bilmeyi de unutma.",
      focus: "Ufuk genişletmek ve bilgelik arayışı"
    }
  },
  capricorn: {
    de: {
      theme: "Ambition und Verantwortungsbewusstsein stehen heute im Fokus. Die Sterne unterstützen langfristige Ziele und beruflichen Fortschritt.",
      challenges: "Zu viel Ernst und Strenge könnten dich heute isolieren. Erlaube dir auch Momente der Leichtigkeit.",
      opportunities: "Autorität und Kompetenz werden heute anerkannt. Deine Disziplin zahlt sich in konkreten Ergebnissen aus.",
      advice: "Nutze deine natürliche Führungsstärke, aber vergiss nicht, dass auch du manchmal Unterstützung brauchst.",
      focus: "Karrierefortschritt und strukturiertes Vorgehen"
    },
    en: {
      theme: "Ambition and a sense of responsibility are in focus today. The stars support long-term goals and professional progress.",
      challenges: "Too much seriousness and strictness could isolate you today. Allow yourself moments of lightness.",
      opportunities: "Your authority and competence get noticed today. Your discipline pays off in concrete results.",
      advice: "Use your natural leadership, but remember that you need support sometimes too.",
      focus: "Career progress and a structured approach"
    },
    es: {
      theme: "Hoy la ambición y el sentido de la responsabilidad pasan a primer plano. Las estrellas favorecen las metas a largo plazo y el avance profesional.",
      challenges: "Hoy un exceso de seriedad y rigidez podría aislarte. Permítete momentos de ligereza.",
      opportunities: "Hoy se reconocen tu autoridad y tu competencia. Tu disciplina da frutos concretos.",
      advice: "Aprovecha tu liderazgo natural, pero no olvides que a veces tú también necesitas apoyo.",
      focus: "Avance profesional y enfoque estructurado"
    },
    fr: {
      theme: "L'ambition et le sens des responsabilités sont au premier plan aujourd'hui. Les étoiles soutiennent tes objectifs à long terme et ton évolution professionnelle.",
      challenges: "Trop de sérieux et de rigidité pourraient t'isoler aujourd'hui. Accorde-toi des moments de légèreté.",
      opportunities: "Ton autorité et ta compétence sont reconnues aujourd'hui. Ta discipline porte ses fruits de façon concrète.",
      advice: "Appuie-toi sur ton sens naturel du leadership, mais n'oublie pas que toi aussi, tu as parfois besoin de soutien.",
      focus: "Évolution de carrière et approche structurée"
    },
    it: {
      theme: "Oggi ambizione e senso di responsabilità sono in primo piano. Le stelle sostengono gli obiettivi a lungo termine e la crescita professionale.",
      challenges: "Troppa serietà e rigidità potrebbero isolarti oggi. Concediti momenti di leggerezza.",
      opportunities: "Oggi la tua autorevolezza e la tua competenza vengono riconosciute. La disciplina si traduce in risultati concreti.",
      advice: "Usa la tua naturale capacità di guida, ma non dimenticare che a volte anche tu hai bisogno di sostegno.",
      focus: "Crescita professionale e metodo"
    },
    tr: {
      theme: "Hırs ve sorumluluk duygusu bugün odakta. Yıldızlar uzun vadeli hedefleri ve kariyerde ilerlemeyi destekliyor.",
      challenges: "Fazla ciddiyet ve katılık bugün seni yalnızlaştırabilir. Kendine biraz hafiflik tanı.",
      opportunities: "Bugün otoriten ve yetkinliğin fark ediliyor. Disiplinin somut sonuçlarla karşılığını veriyor.",
      advice: "Doğal liderlik gücünü kullan, ama zaman zaman senin de desteğe ihtiyacın olduğunu unutma.",
      focus: "Kariyerde ilerleme ve planlı yaklaşım"
    }
  },
  aquarius: {
    de: {
      theme: "Innovation und Individualität prägen diesen Tag. Die Sterne ermutigen dich, neue Wege zu gehen und deine Einzigartigkeit zu zeigen.",
      challenges: "Emotionale Distanz könnte heute Beziehungen belasten. Versuche, dich auch auf der Gefühlsebene zu verbinden.",
      opportunities: "Gruppenaktivitäten und humanitäre Anliegen stehen unter einem guten Stern. Deine originellen Ideen finden Gehör.",
      advice: "Bleib deiner Vision treu, aber vergiss nicht, dass Veränderung oft gemeinsam besser gelingt.",
      focus: "Innovation und gesellschaftliches Engagement"
    },
    en: {
      theme: "Innovation and individuality shape this day. The stars encourage you to break new ground and show your uniqueness.",
      challenges: "Emotional distance could strain relationships today. Try to connect on an emotional level as well.",
      opportunities: "Group activities and humanitarian causes are favored today. Your original ideas find an audience.",
      advice: "Stay true to your vision, but don't forget that change often works better together.",
      focus: "Innovation and community involvement"
    },
    es: {
      theme: "La innovación y la individualidad marcan este día. Las estrellas te animan a abrir caminos nuevos y a mostrar tu singularidad.",
      challenges: "Hoy la distancia emocional podría tensar tus relaciones. Intenta conectar también en el plano emocional.",
      opportunities: "Las actividades en grupo y las causas solidarias están bajo una buena estrella. Tus ideas originales encuentran eco.",
      advice: "Mantente fiel a tu visión, pero no olvides que el cambio suele funcionar mejor cuando se hace en equipo.",
      focus: "Innovación y compromiso social"
    },
    fr: {
      theme: "Innovation et individualité sont à l'honneur aujourd'hui. Les étoiles t'encouragent à sortir des sentiers battus et à affirmer ta singularité.",
      challenges: "Ta distance émotionnelle pourrait peser sur tes relations aujourd'hui. Essaie aussi de te livrer davantage sur le plan des sentiments.",
      opportunities: "Les activités de groupe et les causes humanitaires sont placées sous une bonne étoile. Tes idées originales trouvent un écho.",
      advice: "Reste fidèle à ta vision, mais n'oublie pas que le changement se construit souvent mieux à plusieurs.",
      focus: "Innovation et engagement social"
    },
    it: {
      theme: "Innovazione e individualità segnano questa giornata. Le stelle ti incoraggiano ad aprire nuove strade e a mostrare la tua unicità.",
      challenges: "Oggi un certo distacco emotivo potrebbe mettere alla prova le tue relazioni. Cerca il contatto anche sul piano del cuore.",
      opportunities: "Le attività di gruppo e le cause umanitarie sono sotto una buona stella. Le tue idee originali trovano un pubblico.",
      advice: "Resta fedele alla tua visione, ma ricorda che spesso il cambiamento riesce meglio quando lo si fa insieme.",
      focus: "Innovazione e impegno sociale"
    },
    tr: {
      theme: "Bugüne yenilik ve bireysellik yön veriyor. Yıldızlar seni yeni yollar açmaya ve farklılığını göstermeye teşvik ediyor.",
      challenges: "Duygusal mesafe bugün ilişkilerini zorlayabilir. Duygusal düzeyde de bağ kurmaya çalış.",
      opportunities: "Grup etkinlikleri ve toplumsal amaçlar için yıldızlar olumlu. Özgün fikirlerin karşılık buluyor.",
      advice: "Vizyonuna sadık kal, ama değişimin çoğu zaman birlikte daha kolay gerçekleştiğini unutma.",
      focus: "Yenilik ve topluma katkı"
    }
  },
  pisces: {
    de: {
      theme: "Spiritualität und Mitgefühl fließen heute besonders stark. Die Sterne laden dich ein, dich deiner intuitiven Seite hinzugeben.",
      challenges: "Die Tendenz zur Flucht vor der Realität könnte heute stark sein. Bleib geerdet trotz deiner Träume.",
      opportunities: "Kreative und spirituelle Aktivitäten bringen tiefe Erfüllung. Deine Empathie hilft anderen, sich verstanden zu fühlen.",
      advice: "Vertraue deiner Intuition, aber überprüfe wichtige Eindrücke auch mit dem Verstand.",
      focus: "Spirituelle Verbindung und kreative Inspiration"
    },
    en: {
      theme: "Spirituality and compassion flow especially strongly today. The stars invite you to surrender to your intuitive side.",
      challenges: "The urge to escape reality could be strong today. Dream all you like, but stay grounded.",
      opportunities: "Creative and spiritual activities bring deep fulfillment. Your empathy helps others feel understood.",
      advice: "Trust your intuition, but check important impressions with your rational mind too.",
      focus: "Spiritual connection and creative inspiration"
    },
    es: {
      theme: "Hoy la espiritualidad y la compasión fluyen con especial fuerza. Las estrellas te invitan a dejarte llevar por tu lado intuitivo.",
      challenges: "Hoy la tendencia a evadirte de la realidad podría ser fuerte. Mantén los pies en la tierra sin renunciar a tus sueños.",
      opportunities: "Las actividades creativas y espirituales te aportan una profunda satisfacción. Tu empatía ayuda a los demás a sentirse comprendidos.",
      advice: "Confía en tu intuición, pero contrasta también con la razón las impresiones importantes.",
      focus: "Conexión espiritual e inspiración creativa"
    },
    fr: {
      theme: "Spiritualité et compassion sont particulièrement présentes aujourd'hui. Les étoiles t'invitent à te laisser guider par ton intuition.",
      challenges: "La tentation de fuir la réalité pourrait être forte aujourd'hui. Garde les pieds sur terre, même en rêvant.",
      opportunities: "Les activités créatives et spirituelles t'apportent un profond épanouissement. Ton empathie aide les autres à se sentir compris.",
      advice: "Fais confiance à ton intuition, mais confronte aussi les impressions importantes à ta raison.",
      focus: "Connexion spirituelle et inspiration créative"
    },
    it: {
      theme: "Oggi spiritualità e compassione sono particolarmente forti. Le stelle ti invitano ad affidarti al tuo lato intuitivo.",
      challenges: "Oggi la tentazione di fuggire dalla realtà potrebbe essere forte. Sogna pure, ma resta con i piedi per terra.",
      opportunities: "Le attività creative e spirituali portano una profonda soddisfazione. La tua empatia aiuta gli altri a sentirsi compresi.",
      advice: "Fidati della tua intuizione, ma passa le impressioni importanti anche al vaglio della ragione.",
      focus: "Connessione spirituale e ispirazione creativa"
    },
    tr: {
      theme: "Maneviyat ve şefkat bugün özellikle güçlü. Yıldızlar seni sezgisel yanına kulak vermeye davet ediyor.",
      challenges: "Gerçeklerden kaçma eğilimi bugün güçlü olabilir. Hayallere dalsan da ayakların yere bassın.",
      opportunities: "Yaratıcı ve manevi uğraşlar sana derin bir doyum verebilir. Empatin, karşındakilerin kendini anlaşılmış hissetmesini sağlıyor.",
      advice: "Sezgine güven, ama önemli izlenimleri aklınla da sına.",
      focus: "Manevi bağ ve yaratıcı ilham"
    }
  }
};

// ==================== WEEKLY HOROSCOPE TEXTS ====================

export const weeklyHoroscopeTexts: Record<ZodiacSign, LanguageContent<WeeklyHoroscopeContent>> = {
  aries: {
    de: {
      overview: "Eine energiegeladene Woche erwartet dich! Dein Pioniergeist wird mehrfach auf die Probe gestellt, aber genau das treibt dich an.",
      opportunities: "Neue Projekte können jetzt erfolgreich gestartet werden. Deine Initiative wird belohnt, besonders in der ersten Wochenhälfte.",
      challenges: "Ungeduld mit anderen könnte zu Konflikten führen. Lerne, das Tempo anderer zu respektieren.",
      advice: "Kanalisiere deine Feuerenergie in Sport oder kreative Projekte. So bleibst du ausgeglichen und produktiv."
    },
    en: {
      overview: "An energetic week awaits you! Your pioneering spirit may be tested more than once – but that's exactly what drives you.",
      opportunities: "This is a good time to launch new projects. Your initiative can pay off, especially in the first half of the week.",
      challenges: "Impatience with others could lead to friction. Try to respect other people's pace.",
      advice: "Channel your fiery energy into exercise or creative projects. This keeps you balanced and productive."
    },
    es: {
      overview: "¡Te espera una semana llena de energía! Tu espíritu pionero se pondrá a prueba varias veces, y eso es justo lo que te impulsa.",
      opportunities: "Es un buen momento para lanzar proyectos nuevos. Tu iniciativa tiene recompensa, sobre todo en la primera mitad de la semana.",
      challenges: "La impaciencia con los demás podría provocar conflictos. Aprende a respetar el ritmo de cada persona.",
      advice: "Canaliza tu energía de fuego en el deporte o en proyectos creativos. Así mantienes el equilibrio y la productividad."
    },
    fr: {
      overview: "Une semaine pleine d'énergie t'attend ! Ton esprit pionnier sera mis à l'épreuve à plusieurs reprises, mais c'est justement ce qui te motive.",
      opportunities: "C'est le bon moment pour lancer de nouveaux projets. Ton sens de l'initiative sera récompensé, surtout en début de semaine.",
      challenges: "Ton impatience envers les autres pourrait créer des tensions. Apprends à respecter le rythme de chacun.",
      advice: "Canalise ton énergie de feu dans le sport ou des projets créatifs : c'est ce qui t'aide à rester équilibré et productif."
    },
    it: {
      overview: "Ti aspetta una settimana piena di energia! Il tuo spirito pionieristico sarà messo alla prova più volte, ma è proprio questo a darti la spinta.",
      opportunities: "È il momento giusto per lanciare nuovi progetti. La tua iniziativa sarà premiata, soprattutto nella prima metà della settimana.",
      challenges: "L'impazienza verso gli altri potrebbe creare attriti. Impara a rispettare i tempi di chi ti sta intorno.",
      advice: "Incanala la tua energia di fuoco nello sport o in progetti creativi: ti aiuta a restare in equilibrio e produttivo."
    },
    tr: {
      overview: "Enerji dolu bir hafta seni bekliyor! Öncü ruhun birkaç kez sınanabilir, ama seni harekete geçiren de tam olarak bu.",
      opportunities: "Yeni projelere başlamak için uygun bir dönem. Girişimciliğin özellikle haftanın ilk yarısında karşılığını bulabilir.",
      challenges: "Sabırsızlığın çatışmalara yol açabilir. Başkalarının temposuna saygı göstermeyi öğren.",
      advice: "Ateşli enerjini spora ya da yaratıcı projelere yönlendir. Bu, seni hem dengede hem üretken tutar."
    }
  },
  taurus: {
    de: {
      overview: "Stabilität und materielle Sicherheit stehen diese Woche im Fokus. Die Sterne begünstigen langfristige finanzielle Entscheidungen.",
      opportunities: "Investitionen und Sparstrategien zeigen sich besonders vielversprechend. Dein praktischer Sinn ist gefragt.",
      challenges: "Widerstand gegen notwendige Veränderungen könnte dich bremsen. Sei offen für neue Ansätze.",
      advice: "Gönne dir regelmäßig kleine Genussmomente – sie sind der Treibstoff für deine Beständigkeit."
    },
    en: {
      overview: "Stability and material security are in focus this week. The stars favor long-term financial decisions.",
      opportunities: "Investments and savings plans look especially promising. Your practical sense is in demand.",
      challenges: "Resistance to necessary changes could slow you down. Be open to new approaches.",
      advice: "Treat yourself to small pleasures regularly – they fuel your staying power."
    },
    es: {
      overview: "Esta semana la estabilidad y la seguridad material pasan a primer plano. Las estrellas favorecen las decisiones económicas a largo plazo.",
      opportunities: "Las inversiones y las estrategias de ahorro resultan especialmente prometedoras. Tu sentido práctico está muy solicitado.",
      challenges: "Resistirte a cambios necesarios podría frenarte. Mantén la mente abierta a nuevos enfoques.",
      advice: "Regálate con frecuencia pequeños momentos de placer: alimentan tu constancia."
    },
    fr: {
      overview: "La stabilité et la sécurité matérielle sont au premier plan cette semaine. Les étoiles favorisent les décisions financières à long terme.",
      opportunities: "Les placements et l'épargne s'annoncent particulièrement prometteurs. Ton sens pratique fait merveille.",
      challenges: "Ta résistance aux changements nécessaires pourrait te freiner. Ouvre-toi à de nouvelles approches.",
      advice: "Accorde-toi régulièrement de petits plaisirs – ils nourrissent ta constance."
    },
    it: {
      overview: "Questa settimana stabilità e sicurezza materiale sono in primo piano. Le stelle favoriscono le decisioni finanziarie a lungo termine.",
      opportunities: "Investimenti e strategie di risparmio appaiono particolarmente promettenti. Il tuo senso pratico fa la differenza.",
      challenges: "La resistenza ai cambiamenti necessari potrebbe rallentarti. Sii aperto a nuovi approcci.",
      advice: "Concediti regolarmente piccoli momenti di piacere – alimentano la tua costanza."
    },
    tr: {
      overview: "Bu hafta istikrar ve maddi güvence odakta. Yıldızlar uzun vadeli mali kararları destekliyor.",
      opportunities: "Yatırım ve birikim planları özellikle umut verici görünüyor. Pratik aklın çok işe yarıyor.",
      challenges: "Gerekli değişikliklere direnmek seni yavaşlatabilir. Yeni yaklaşımlara açık ol.",
      advice: "Kendine düzenli olarak küçük keyif anları tanı – istikrarını besleyen yakıt onlar."
    }
  },
  gemini: {
    de: {
      overview: "Kommunikation ist dein Trumpf diese Woche! Ideen fließen, Kontakte entstehen, und deine Vielseitigkeit öffnet neue Türen.",
      opportunities: "Verhandlungen und Vertragsabschlüsse stehen unter guten Vorzeichen. Deine Eloquenz beeindruckt.",
      challenges: "Zu viele Projekte gleichzeitig könnten dich überfordern. Priorisiere weise.",
      advice: "Führe ein Ideen-Tagebuch – viele deiner Geistesblitze diese Woche verdienen es, festgehalten zu werden."
    },
    en: {
      overview: "Communication is your trump card this week! Ideas flow, connections are made, and your versatility opens new doors.",
      opportunities: "Negotiations and contract signings are favored. Your way with words makes an impression.",
      challenges: "Too many projects at once could overwhelm you. Prioritize wisely.",
      advice: "Keep an idea journal – many of this week's flashes of inspiration deserve to be written down."
    },
    es: {
      overview: "¡Esta semana la comunicación es tu mejor baza! Las ideas fluyen, surgen contactos y tu versatilidad te abre nuevas puertas.",
      opportunities: "Las negociaciones y la firma de contratos se presentan con buenos auspicios. Tu elocuencia causa impresión.",
      challenges: "Demasiados proyectos a la vez podrían abrumarte. Prioriza con criterio.",
      advice: "Lleva un cuaderno de ideas: muchas de tus inspiraciones de esta semana merecen quedar por escrito."
    },
    fr: {
      overview: "Cette semaine, la communication est ton atout maître ! Les idées fusent, les contacts se nouent et ta polyvalence t'ouvre de nouvelles portes.",
      opportunities: "Les négociations et signatures de contrats sont sous de bons auspices. Ton éloquence fait forte impression.",
      challenges: "Mener trop de projets de front pourrait te submerger. Fixe tes priorités avec sagesse.",
      advice: "Tiens un carnet d'idées – bon nombre de tes éclairs d'inspiration cette semaine méritent d'être notés."
    },
    it: {
      overview: "La comunicazione è la tua carta vincente questa settimana! Le idee fluiscono, nascono nuovi contatti e la tua versatilità apre nuove porte.",
      opportunities: "Trattative e firme di contratti sono sotto buoni auspici. La tua eloquenza colpisce.",
      challenges: "Troppi progetti in contemporanea potrebbero sopraffarti. Scegli con saggezza le tue priorità.",
      advice: "Tieni un quaderno delle idee: molte delle intuizioni di questa settimana meritano di essere annotate."
    },
    tr: {
      overview: "İletişim bu hafta en büyük kozun! Fikirler akıyor, bağlantılar kuruluyor ve çok yönlülüğün yeni kapılar açıyor.",
      opportunities: "Pazarlıklar ve sözleşmeler için işaretler olumlu. İkna gücün bu hafta göz dolduruyor.",
      challenges: "Aynı anda çok fazla projeyle uğraşmak seni bunaltabilir. Önceliklerini akıllıca belirle.",
      advice: "Bir fikir defteri tut – bu haftaki anlık ilhamlarının çoğu not edilmeye değer."
    }
  },
  cancer: {
    de: {
      overview: "Diese Woche ruft dich dein Zuhause. Emotionale Themen wollen bearbeitet werden, und deine fürsorgliche Natur ist gefragt.",
      opportunities: "Familienangelegenheiten entwickeln sich positiv. Deine Intuition zeigt dir den richtigen Weg in Beziehungsfragen.",
      challenges: "Lass dich nicht von Stimmungsschwankungen überwältigen. Setze klare Grenzen, auch wenn es schwerfällt.",
      advice: "Pflege dein emotionales Gleichgewicht durch bewusste Selbstfürsorge. Wasser-Elemente bringen dir besondere Kraft."
    },
    en: {
      overview: "This week calls you home. Emotional issues are asking for attention, and your nurturing nature is in demand.",
      opportunities: "Family matters develop positively. Your intuition can guide you in matters of the heart.",
      challenges: "Don't let mood swings overwhelm you. Set clear boundaries, even if it's difficult.",
      advice: "Look after your emotional balance with mindful self-care. Time near water gives you special strength."
    },
    es: {
      overview: "Esta semana el hogar te llama. Hay asuntos emocionales que piden atención, y tu lado protector está muy solicitado.",
      opportunities: "Los asuntos familiares evolucionan de forma positiva. En cuestiones de pareja, tu intuición te señala el camino adecuado.",
      challenges: "No dejes que los altibajos de humor te desborden. Pon límites claros, aunque te cueste.",
      advice: "Cuida tu equilibrio emocional con un autocuidado consciente. El contacto con el agua te da una fuerza especial."
    },
    fr: {
      overview: "Cette semaine, ton foyer t'appelle. Des sujets émotionnels demandent à être abordés, et ta nature bienveillante est très sollicitée.",
      opportunities: "Les relations familiales évoluent dans le bon sens. Ton intuition t'indique la bonne voie dans tes relations.",
      challenges: "Ne te laisse pas submerger par tes sautes d'humeur. Pose des limites claires, même si c'est difficile.",
      advice: "Prends soin de ton équilibre émotionnel en t'accordant de vrais moments pour toi. L'eau, sous toutes ses formes, te ressource particulièrement."
    },
    it: {
      overview: "Questa settimana ti riporta verso casa. Alcune questioni emotive chiedono di essere affrontate e la tua natura premurosa è preziosa.",
      opportunities: "In famiglia le cose prendono una piega positiva. Nelle relazioni la tua intuizione ti indica la strada giusta.",
      challenges: "Non lasciare che gli sbalzi d'umore ti sopraffacciano. Stabilisci confini chiari, anche se è difficile.",
      advice: "Coltiva il tuo equilibrio emotivo prendendoti cura di te. Il contatto con l'acqua ti dà una forza speciale."
    },
    tr: {
      overview: "Bu hafta seni yuvana çağırıyor. Duygusal konular ilgi bekliyor ve şefkatli yapın çok işe yarıyor.",
      opportunities: "Aile ilişkileri olumlu gelişiyor. Sezgilerin, ilişkiyle ilgili sorularda sana doğru yolu gösteriyor.",
      challenges: "Ruh hali değişimlerinin seni bunaltmasına izin verme. Zor gelse de net sınırlar koy.",
      advice: "Duygusal dengeni bilinçli bir öz bakımla besle. Su kenarında geçirdiğin zaman sana ayrı bir güç verir."
    }
  },
  leo: {
    de: {
      overview: "Die Bühne gehört dir diese Woche! Kreativität, Romanzen und das Zusammensein mit Menschen, die du liebst, stehen im Vordergrund.",
      opportunities: "Kreative Projekte erreichen Meilensteine. Deine Großzügigkeit wird mit Loyalität belohnt.",
      challenges: "Das Drama in deinem Leben könnte diese Woche etwas zu intensiv werden. Bleib geerdet.",
      advice: "Teile das Rampenlicht großzügig – wahre Führung zeigt sich im Ermutigen anderer."
    },
    en: {
      overview: "The stage belongs to you this week! Creativity, romance, and being with people you love take center stage.",
      opportunities: "Creative projects hit milestones. Your generosity is repaid with loyalty.",
      challenges: "The drama in your life could get a bit too intense this week. Stay grounded.",
      advice: "Share the spotlight generously – true leadership shows in how you encourage others."
    },
    es: {
      overview: "¡Esta semana el escenario es tuyo! La creatividad, el romance y el tiempo con las personas que quieres ocupan el primer plano.",
      opportunities: "Tus proyectos creativos alcanzan metas importantes. Tu generosidad recibe lealtad a cambio.",
      challenges: "Esta semana el dramatismo podría desbordarse. Mantén los pies en la tierra.",
      advice: "Comparte el protagonismo con generosidad: el verdadero liderazgo se nota en cómo animas a los demás."
    },
    fr: {
      overview: "Cette semaine, la scène est à toi ! Créativité, romance et moments partagés avec ceux que tu aimes sont au premier plan.",
      opportunities: "Tes projets créatifs franchissent des étapes importantes. Ta générosité sera récompensée par la fidélité de ton entourage.",
      challenges: "Les drames pourraient prendre un peu trop de place dans ta vie cette semaine. Garde les pieds sur terre.",
      advice: "Partage volontiers la lumière des projecteurs – le vrai leadership, c'est aussi savoir encourager les autres."
    },
    it: {
      overview: "Il palcoscenico è tutto tuo questa settimana! Creatività, romanticismo e il tempo con le persone che ami sono al centro dell'attenzione.",
      opportunities: "I progetti creativi raggiungono traguardi importanti. La tua generosità sarà ricambiata con lealtà.",
      challenges: "Questa settimana il melodramma potrebbe prendersi un po' troppo spazio. Resta con i piedi per terra.",
      advice: "Condividi i riflettori con generosità: la vera leadership si vede quando incoraggi gli altri."
    },
    tr: {
      overview: "Sahne bu hafta senin! Yaratıcılık, romantizm ve sevdiğin insanlarla geçirdiğin zaman başrolde.",
      opportunities: "Yaratıcı projelerinde önemli aşamalara ulaşabilirsin. Cömertliğinin karşılığını sadakatle alabilirsin.",
      challenges: "Bu hafta hayatındaki dramlar biraz fazla yoğun olabilir. Ayakların yere bassın.",
      advice: "Sahneyi cömertçe paylaş – gerçek liderlik, başkalarına cesaret vermekte kendini gösterir."
    }
  },
  virgo: {
    de: {
      overview: "Ordnung und Effizienz sind deine Superkräfte diese Woche. Zeit für praktische Verbesserungen in Arbeit und Alltag.",
      opportunities: "Gesundheitsroutinen, die du jetzt etablierst, werden langfristig wirken. Dein Auge fürs Detail ist gefragt.",
      challenges: "Übermäßige Selbstkritik könnte dich ausbremsen. Sei auch mal großzügig mit dir selbst.",
      advice: "Plane kleine Auszeiten ein – auch der fleißigste Geist braucht Regeneration."
    },
    en: {
      overview: "Order and efficiency are your superpowers this week. Time for practical improvements in work and daily life.",
      opportunities: "Health routines you start now can have lasting benefits. Your eye for detail is in demand.",
      challenges: "Excessive self-criticism could slow you down. Go easy on yourself now and then.",
      advice: "Schedule small breaks – even the busiest mind needs time to recharge."
    },
    es: {
      overview: "Esta semana el orden y la eficiencia son tus superpoderes. Es buen momento para introducir mejoras prácticas en el trabajo y en el día a día.",
      opportunities: "Las rutinas de salud que adoptes ahora tendrán efectos duraderos. Tu ojo para el detalle está muy solicitado.",
      challenges: "El exceso de autocrítica podría frenarte. Date también un poco de margen a ti.",
      advice: "Reserva pequeñas pausas: hasta la mente más ocupada necesita recargarse."
    },
    fr: {
      overview: "L'ordre et l'efficacité sont tes superpouvoirs cette semaine. C'est le moment d'apporter des améliorations concrètes, au travail comme au quotidien.",
      opportunities: "Les routines santé que tu mets en place maintenant porteront leurs fruits sur la durée. Ton souci du détail est précieux.",
      challenges: "Une autocritique excessive pourrait te freiner. Accorde-toi aussi un peu d'indulgence de temps en temps.",
      advice: "Prévois de petites pauses – même l'esprit le plus actif a besoin de se ressourcer."
    },
    it: {
      overview: "Ordine ed efficienza sono i tuoi superpoteri questa settimana. È tempo di miglioramenti pratici nel lavoro e nella vita quotidiana.",
      opportunities: "Le abitudini sane che inizi ora avranno effetti duraturi. Il tuo occhio per i dettagli è prezioso.",
      challenges: "L'eccessiva autocritica potrebbe rallentarti. Ogni tanto sii più indulgente con te stesso.",
      advice: "Programma delle piccole pause: anche la mente più attiva ha bisogno di ricaricarsi."
    },
    tr: {
      overview: "Düzen ve verimlilik bu hafta süper güçlerin. İşte ve gündelik hayatta pratik iyileştirmeler yapmanın tam zamanı.",
      opportunities: "Şimdi oluşturduğun sağlıklı rutinler uzun vadede etkisini gösterebilir. Ayrıntılara gösterdiğin dikkat çok işe yarıyor.",
      challenges: "Aşırı öz eleştiri seni yavaşlatabilir. Arada bir kendine karşı da cömert ol.",
      advice: "Küçük molalar planla – en yoğun zihnin bile dinlenmeye ihtiyacı var."
    }
  },
  libra: {
    de: {
      overview: "Beziehungen und Partnerschaften stehen diese Woche im Mittelpunkt. Harmonie suchen und finden ist deine Mission.",
      opportunities: "Kooperationen und Verträge entwickeln sich positiv. Dein diplomatisches Geschick ist Gold wert.",
      challenges: "Entscheidungen aufzuschieben, um Konflikte zu vermeiden, wird langfristig nicht funktionieren.",
      advice: "Suche die Balance aktiv – sie kommt nicht von allein, aber du hast das Talent dafür."
    },
    en: {
      overview: "Relationships and partnerships take center stage this week. Seeking and finding harmony is your mission.",
      opportunities: "Collaborations and contracts move in a good direction. Your diplomatic skill is worth its weight in gold.",
      challenges: "Postponing decisions to avoid conflicts won't work in the long run.",
      advice: "Actively seek balance – it won't come on its own, but you have the talent for it."
    },
    es: {
      overview: "Esta semana las relaciones y las colaboraciones pasan a primer plano. Tu misión es buscar y encontrar la armonía.",
      opportunities: "Las colaboraciones y los contratos evolucionan de forma positiva. Tu talento diplomático vale su peso en oro.",
      challenges: "Aplazar decisiones para evitar conflictos no funciona a largo plazo.",
      advice: "Busca activamente el equilibrio: no llegará solo, pero tienes talento para lograrlo."
    },
    fr: {
      overview: "Les relations et les partenariats sont au premier plan cette semaine. Ta mission : chercher l'harmonie et la trouver.",
      opportunities: "Les collaborations et les contrats évoluent favorablement. Ton talent diplomatique vaut son pesant d'or.",
      challenges: "Repousser les décisions pour éviter les conflits ne marchera pas sur la durée.",
      advice: "Cherche activement l'équilibre – il ne viendra pas tout seul, mais tu as le talent pour le trouver."
    },
    it: {
      overview: "Questa settimana relazioni e collaborazioni sono in primo piano. La tua missione: cercare e trovare l'armonia.",
      opportunities: "Collaborazioni e contratti procedono bene. La tua abilità diplomatica vale oro.",
      challenges: "Rimandare le decisioni per evitare conflitti non funzionerà a lungo termine.",
      advice: "Cerca attivamente l'equilibrio: non arriverà da solo, ma hai tutto il talento per trovarlo."
    },
    tr: {
      overview: "İlişkiler ve ortaklıklar bu hafta başrolde. Uyumu aramak ve bulmak sana düşüyor.",
      opportunities: "İşbirlikleri ve sözleşmeler olumlu gelişiyor. Diplomatik becerin altın değerinde.",
      challenges: "Çatışmadan kaçmak için kararları ertelemek uzun vadede işe yaramaz.",
      advice: "Dengeyi bilinçli olarak ara – kendiliğinden gelmeyecek, ama sende bunun yeteneği var."
    }
  },
  scorpio: {
    de: {
      overview: "Intensive Transformation prägt diese Woche. Tief verborgene Themen wollen ans Licht, und du hast den Mut, hinzusehen.",
      opportunities: "Finanzielle Angelegenheiten, besonders gemeinsame Ressourcen, stehen unter gutem Stern. Tiefe Verbindungen entstehen.",
      challenges: "Kontrollbedürfnis und Misstrauen könnten dich isolieren. Lerne, auch mal zu vertrauen.",
      advice: "Lass los, was nicht mehr dient. Deine Regenerationskraft ist gerade besonders stark."
    },
    en: {
      overview: "Intense transformation shapes this week. Deeply buried issues are ready to surface, and you have the courage to look.",
      opportunities: "Financial matters, especially shared resources, are favored. Deep connections can form.",
      challenges: "A need for control and mistrust could isolate you. Allow yourself to trust now and then.",
      advice: "Let go of what no longer serves you. Your regenerative power is particularly strong right now."
    },
    es: {
      overview: "Una transformación intensa marca esta semana. Asuntos muy ocultos piden salir a la luz, y tienes el valor de mirarlos de frente.",
      opportunities: "Los asuntos económicos, sobre todo los recursos compartidos, están bajo una buena estrella. Se crean vínculos profundos.",
      challenges: "El afán de control y la desconfianza podrían aislarte. Aprende a confiar de vez en cuando.",
      advice: "Suelta lo que ya no te sirve. Ahora tu capacidad de regeneración es especialmente fuerte."
    },
    fr: {
      overview: "Une transformation intense marque cette semaine. Des sujets enfouis demandent à remonter à la surface, et tu as le courage de les regarder en face.",
      opportunities: "Côté finances, surtout pour les ressources partagées, les astres te sont favorables. Des liens profonds se tissent.",
      challenges: "Ton besoin de contrôle et ta méfiance pourraient t'isoler. Apprends à faire confiance de temps en temps.",
      advice: "Laisse partir ce qui ne te sert plus. Ta capacité à te régénérer est particulièrement forte en ce moment."
    },
    it: {
      overview: "Una trasformazione intensa segna questa settimana. Questioni rimaste a lungo nascoste chiedono di venire alla luce, e tu hai il coraggio di guardarle.",
      opportunities: "Le questioni finanziarie, soprattutto quelle legate a risorse condivise, sono sotto una buona stella. Nascono legami profondi.",
      challenges: "Il bisogno di controllo e la diffidenza potrebbero isolarti. Prova, ogni tanto, a fidarti.",
      advice: "Lascia andare ciò che non ti serve più. Il tuo potere rigenerativo è particolarmente forte in questo momento."
    },
    tr: {
      overview: "Bu haftaya yoğun bir dönüşüm damgasını vuruyor. Derinlerde saklı konular gün yüzüne çıkmak istiyor ve onlara bakacak cesaretin var.",
      opportunities: "Para konuları, özellikle de ortak kaynaklar için yıldızlar olumlu. Derin bağlar kuruluyor.",
      challenges: "Kontrol ihtiyacı ve güvensizlik seni yalnızlaştırabilir. Zaman zaman güvenmeyi dene.",
      advice: "Artık işine yaramayanı bırak. Yenilenme gücün şu sıralar özellikle yüksek."
    }
  },
  sagittarius: {
    de: {
      overview: "Abenteuer und Horizonterweiterung rufen! Ob durch Reisen, Studium oder philosophische Gespräche – Wachstum ist das Thema.",
      opportunities: "Bildungsprojekte und internationale Kontakte florieren. Dein Optimismus öffnet überraschende Türen.",
      challenges: "Die Tendenz zur Übertreibung könnte diese Woche kontraproduktiv sein. Bleib realistisch.",
      advice: "Kombiniere Vision mit Planung – so werden aus Träumen realisierbare Ziele."
    },
    en: {
      overview: "Adventure and wider horizons are calling! Whether through travel, study, or philosophical conversations – growth is the theme.",
      opportunities: "Educational projects and international contacts flourish. Your optimism opens surprising doors.",
      challenges: "A tendency to overdo things could backfire this week. Stay realistic.",
      advice: "Combine vision with planning – this turns dreams into achievable goals."
    },
    es: {
      overview: "¡La aventura y los nuevos horizontes te llaman! Ya sea a través de viajes, del estudio o de conversaciones filosóficas, el tema de la semana es crecer.",
      opportunities: "Los proyectos de formación y los contactos internacionales florecen. Tu optimismo abre puertas sorprendentes.",
      challenges: "Esta semana la tendencia a exagerar podría volverse en tu contra. Sé realista.",
      advice: "Combina visión y planificación: así los sueños se convierten en metas alcanzables."
    },
    fr: {
      overview: "L'aventure et les grands horizons t'appellent ! Voyages, études ou discussions philosophiques : cette semaine, tout tourne autour de ton évolution.",
      opportunities: "Tes projets d'études et tes contacts internationaux s'épanouissent. Ton optimisme t'ouvre des portes inattendues.",
      challenges: "Ta tendance à en faire trop pourrait jouer contre toi cette semaine. Reste réaliste.",
      advice: "Allie vision et planification – c'est ainsi que les rêves deviennent des objectifs réalisables."
    },
    it: {
      overview: "L'avventura chiama e i tuoi orizzonti si allargano! Viaggi, studio o conversazioni filosofiche: il tema della settimana è la crescita.",
      opportunities: "I progetti educativi e i contatti internazionali fioriscono. Il tuo ottimismo apre porte sorprendenti.",
      challenges: "La tendenza ad esagerare potrebbe essere controproducente questa settimana. Resta realista.",
      advice: "Unisci visione e pianificazione: così i sogni diventano obiettivi raggiungibili."
    },
    tr: {
      overview: "Macera ve yeni ufuklar seni çağırıyor! İster seyahat, ister eğitim, ister felsefi sohbetler – bu haftanın teması büyümek.",
      opportunities: "Eğitim projeleri ve yurt dışı bağlantıları gelişiyor. İyimserliğin şaşırtıcı kapılar açıyor.",
      challenges: "Abartma eğilimin bu hafta ters tepebilir. Gerçekçi kal.",
      advice: "Vizyonunu planlamayla birleştir – hayallerin böylece ulaşılabilir hedeflere dönüşür."
    }
  },
  capricorn: {
    de: {
      overview: "Karriere und öffentliche Anerkennung stehen im Fokus. Die Sterne unterstützen deine Ambitionen und belohnen harte Arbeit.",
      opportunities: "Autoritätspersonen nehmen dich positiv wahr. Langfristige Karriereschritte können jetzt initiiert werden.",
      challenges: "Work-Life-Balance könnte leiden. Vergiss nicht: Beziehungen brauchen auch Aufmerksamkeit.",
      advice: "Setze klare Prioritäten und delegiere, wo möglich. Du musst nicht alles allein tragen."
    },
    en: {
      overview: "Career and public recognition are in focus. The stars support your ambitions and reward hard work.",
      opportunities: "People in authority see you in a positive light. Now is a good time to take long-term career steps.",
      challenges: "Work-life balance could suffer. Don't forget: relationships need attention too.",
      advice: "Set clear priorities and delegate where possible. You don't have to carry everything alone."
    },
    es: {
      overview: "La carrera y el reconocimiento público pasan a primer plano. Las estrellas apoyan tus ambiciones y premian el trabajo constante.",
      opportunities: "Las personas con autoridad te ven con buenos ojos. Es un buen momento para dar pasos profesionales a largo plazo.",
      challenges: "El equilibrio entre trabajo y vida personal podría resentirse. No lo olvides: las relaciones también necesitan atención.",
      advice: "Fija prioridades claras y delega cuando puedas. No tienes por qué cargar con todo tú."
    },
    fr: {
      overview: "Ta carrière et ta reconnaissance sociale sont au premier plan. Les étoiles soutiennent tes ambitions et récompensent tes efforts.",
      opportunities: "Les personnes en position d'autorité te voient d'un bon œil. C'est le moment d'engager des étapes de carrière sur le long terme.",
      challenges: "L'équilibre entre vie pro et vie perso pourrait en pâtir. N'oublie pas : tes relations ont aussi besoin d'attention.",
      advice: "Fixe des priorités claires et délègue quand c'est possible. Tu n'as pas à tout porter sur tes épaules."
    },
    it: {
      overview: "Carriera e riconoscimento pubblico sono in primo piano. Le stelle sostengono le tue ambizioni e premiano il duro lavoro.",
      opportunities: "Chi ha autorità ti guarda con favore. È il momento di avviare passi importanti per la tua carriera a lungo termine.",
      challenges: "L'equilibrio tra lavoro e vita privata potrebbe risentirne. Non dimenticare che anche le relazioni hanno bisogno di attenzione.",
      advice: "Stabilisci priorità chiare e delega dove possibile. Non devi portare tutto da solo."
    },
    tr: {
      overview: "Kariyerin ve görünürlüğün odakta. Yıldızlar hedeflerini destekliyor; emeğinin karşılığını görebilirsin.",
      opportunities: "Yöneticilerin ve otorite figürleri seni olumlu görüyor. Uzun vadeli kariyer adımları atmak için uygun bir dönem.",
      challenges: "İş-özel hayat dengen zarar görebilir. Unutma: İlişkiler de ilgi ister.",
      advice: "Net öncelikler belirle ve mümkün olduğunda iş paylaş. Her şeyi tek başına taşımak zorunda değilsin."
    }
  },
  aquarius: {
    de: {
      overview: "Innovation und soziales Engagement prägen diese Woche. Deine Visionen für eine bessere Zukunft finden Gleichgesinnte.",
      opportunities: "Gruppenaktivitäten und Networking bringen unerwartete Chancen. Deine Originalität wird geschätzt.",
      challenges: "Zu viel emotionale Distanz könnte Nähe verhindern. Öffne dich auch auf persönlicher Ebene.",
      advice: "Bringe Kopf und Herz in Einklang – die besten Innovationen entstehen mit Empathie."
    },
    en: {
      overview: "Innovation and community involvement shape this week. Your vision of a better future finds kindred spirits.",
      opportunities: "Group activities and networking bring unexpected opportunities. Your originality is appreciated.",
      challenges: "Too much emotional distance could prevent closeness. Open up on a personal level too.",
      advice: "Bring head and heart into harmony – the best innovations are created with empathy."
    },
    es: {
      overview: "La innovación y el compromiso social marcan esta semana. Tus ideas para un futuro mejor encuentran almas afines.",
      opportunities: "Las actividades en grupo y los nuevos contactos traen oportunidades inesperadas. Se valora tu originalidad.",
      challenges: "Un exceso de distancia emocional podría impedir la cercanía. Ábrete también en lo personal.",
      advice: "Pon en armonía la cabeza y el corazón: las mejores innovaciones nacen de la empatía."
    },
    fr: {
      overview: "L'innovation et l'engagement social marquent cette semaine. Ta vision d'un avenir meilleur trouve un écho auprès d'esprits qui te ressemblent.",
      opportunities: "Les activités de groupe et le réseautage t'apportent des occasions inattendues. Ton originalité est appréciée.",
      challenges: "Trop de distance émotionnelle pourrait freiner la complicité. Ouvre-toi aussi sur le plan personnel.",
      advice: "Accorde ta tête et ton cœur – les meilleures innovations naissent de l'empathie."
    },
    it: {
      overview: "Innovazione e impegno sociale segnano questa settimana. Le tue visioni per un futuro migliore trovano anime affini.",
      opportunities: "Le attività di gruppo e il networking portano opportunità inaspettate. La tua originalità è apprezzata.",
      challenges: "Troppo distacco emotivo potrebbe ostacolare l'intimità. Apriti anche sul piano personale.",
      advice: "Metti d'accordo testa e cuore: le innovazioni migliori nascono dall'empatia."
    },
    tr: {
      overview: "Bu haftaya yenilik ve toplumsal katılım yön veriyor. Daha iyi bir gelecek için kurduğun hayaller, seninle aynı şeyleri düşünen insanlarla buluşuyor.",
      opportunities: "Grup etkinlikleri ve yeni tanışıklıklar beklenmedik fırsatlar getirebilir. Özgünlüğün takdir görüyor.",
      challenges: "Fazla duygusal mesafe yakınlaşmayı zorlaştırabilir. Kişisel düzeyde de açıl.",
      advice: "Aklınla kalbini uyumlu hale getir – en iyi yenilikler empatiyle doğar."
    }
  },
  pisces: {
    de: {
      overview: "Spiritualität und Kreativität erreichen diese Woche besondere Höhen. Träume könnten wichtige Botschaften enthalten.",
      opportunities: "Künstlerische Projekte fließen mühelos. Deine Intuition ist ein zuverlässiger Kompass für wichtige Entscheidungen.",
      challenges: "Die Grenze zwischen Realität und Fantasie könnte verschwimmen. Bleib in Kontakt mit der Alltagswelt.",
      advice: "Meditiere regelmäßig, um deine empfangenen Eindrücke zu verarbeiten und zu integrieren."
    },
    en: {
      overview: "Spirituality and creativity reach special heights this week. Dreams could contain important messages.",
      opportunities: "Artistic projects flow effortlessly. Your intuition is a reliable compass for important decisions.",
      challenges: "The line between reality and fantasy could blur. Stay in touch with everyday life.",
      advice: "Meditate regularly to process and integrate everything you're taking in."
    },
    es: {
      overview: "Esta semana la espiritualidad y la creatividad alcanzan cotas especiales. Tus sueños podrían traerte mensajes importantes.",
      opportunities: "Los proyectos artísticos fluyen sin esfuerzo. Tu intuición es una brújula fiable para las decisiones importantes.",
      challenges: "La frontera entre realidad y fantasía podría difuminarse. No pierdas el contacto con lo cotidiano.",
      advice: "Medita con regularidad para procesar e integrar todo lo que vives."
    },
    fr: {
      overview: "Ta spiritualité et ta créativité atteignent des sommets cette semaine. Tes rêves pourraient contenir des messages importants.",
      opportunities: "Tes projets artistiques avancent avec une belle fluidité. Ton intuition est une boussole fiable pour les décisions importantes.",
      challenges: "La frontière entre réalité et imaginaire pourrait s'estomper. Garde un pied dans le quotidien.",
      advice: "Médite régulièrement pour digérer et intégrer tout ce que tu ressens."
    },
    it: {
      overview: "Questa settimana spiritualità e creatività toccano vette speciali. I sogni potrebbero contenere messaggi importanti.",
      opportunities: "I progetti artistici procedono senza sforzo. La tua intuizione è una bussola affidabile nelle decisioni importanti.",
      challenges: "Il confine tra realtà e fantasia potrebbe sfumare. Resta in contatto con la vita quotidiana.",
      advice: "Medita regolarmente per elaborare e integrare le impressioni ricevute."
    },
    tr: {
      overview: "Maneviyat ve yaratıcılık bu hafta doruğa çıkıyor. Rüyaların üzerine düşünmeye değer mesajlar taşıyabilir.",
      opportunities: "Sanatsal projeler zahmetsizce akıyor. Sezgilerin önemli kararlarda güvenilir bir pusula.",
      challenges: "Gerçekle hayal arasındaki çizgi bulanıklaşabilir. Gündelik hayatla bağını koru.",
      advice: "Aldığın izlenimleri sindirmek ve hayatına katmak için düzenli olarak meditasyon yap."
    }
  }
};

// Helper function to get daily horoscope for a specific sign
export function getDailyHoroscope(sign: ZodiacSign, language: Language): DailyHoroscopeContent {
  const lang = language as keyof LanguageContent<DailyHoroscopeContent>;
  return dailyHoroscopeTexts[sign]?.[lang] || dailyHoroscopeTexts[sign]?.de;
}

// Helper function to get weekly horoscope for a specific sign
export function getWeeklyHoroscope(sign: ZodiacSign, language: Language): WeeklyHoroscopeContent {
  const lang = language as keyof LanguageContent<WeeklyHoroscopeContent>;
  return weeklyHoroscopeTexts[sign]?.[lang] || weeklyHoroscopeTexts[sign]?.de;
}
