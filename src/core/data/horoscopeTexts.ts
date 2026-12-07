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
      theme: "Your inner fire burns particularly bright today. The stars invite you to move forward courageously and use your natural leadership qualities.",
      challenges: "Your impatience could be tested today. Be careful not to steamroll others in your drive forward.",
      opportunities: "Spontaneous encounters bring unexpected impulses today. Your directness opens doors that remain closed to others.",
      advice: "Use your energy consciously – a brief moment of reflection before important decisions strengthens your natural assertiveness.",
      focus: "Pioneer spirit and bold initiatives"
    },
    es: {
      theme: "Tu fuego interior arde con especial intensidad hoy. Las estrellas te invitan a avanzar con valentía y usar tus cualidades naturales de liderazgo.",
      challenges: "Tu impaciencia podría ponerse a prueba hoy. Ten cuidado de no atropellar a otros en tu impulso hacia adelante.",
      opportunities: "Encuentros espontáneos traen impulsos inesperados. Tu franqueza abre puertas que permanecen cerradas para otros.",
      advice: "Usa tu energía conscientemente – un breve momento de reflexión antes de decisiones importantes fortalece tu asertividad natural.",
      focus: "Espíritu pionero e iniciativas audaces"
    },
    fr: {
      theme: "Ton feu intérieur brûle particulièrement fort aujourd'hui. Les étoiles t'invitent à avancer courageusement et à utiliser tes qualités naturelles de leader.",
      challenges: "Ton impatience pourrait être mise à l'épreuve. Fais attention à ne pas écraser les autres dans ton élan.",
      opportunities: "Des rencontres spontanées apportent des impulsions inattendues. Ta franchise ouvre des portes fermées aux autres.",
      advice: "Utilise ton énergie consciemment – un bref moment de réflexion avant les décisions importantes renforce ton assurance naturelle.",
      focus: "Esprit pionnier et initiatives audacieuses"
    },
    it: {
      theme: "Il tuo fuoco interiore brucia particolarmente intenso oggi. Le stelle ti invitano ad andare avanti coraggiosamente e usare le tue qualità naturali di leadership.",
      challenges: "La tua impazienza potrebbe essere messa alla prova oggi. Fai attenzione a non travolgere gli altri nella tua spinta in avanti.",
      opportunities: "Incontri spontanei portano impulsi inaspettati. La tua franchezza apre porte che rimangono chiuse agli altri.",
      advice: "Usa la tua energia consapevolmente – un breve momento di riflessione prima delle decisioni importanti rafforza la tua naturale assertività.",
      focus: "Spirito pionieristico e iniziative audaci"
    },
    tr: {
      theme: "İçindeki ateş bugün özellikle parlak yanıyor. Yıldızlar seni cesurca ilerlemeye ve doğal liderlik özelliklerini kullanmaya davet ediyor.",
      challenges: "Sabırsızlığın bugün teste tabi tutulabilir. İleri doğru hamlenizde başkalarını ezmemeye dikkat edin.",
      opportunities: "Spontan karşılaşmalar beklenmedik dürtüler getirir. Doğrudan yaklaşımın başkalarına kapalı kalan kapıları açar.",
      advice: "Enerjini bilinçli kullan – önemli kararlardan önce kısa bir düşünme anı doğal kararlılığını güçlendirir.",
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
      challenges: "Stubbornness could stand in your way today. Try to respond more flexibly to changes.",
      opportunities: "Financial matters are under good signs. Your practical sense helps you make wise decisions.",
      advice: "Trust your proven pace. Consistency is your greatest strength today.",
      focus: "Material security and sensual pleasures"
    },
    es: {
      theme: "Las energías cósmicas apoyan tu necesidad de estabilidad y disfrute hoy. Un día para apreciar los pequeños placeres de la vida.",
      challenges: "La terquedad podría interponerse en tu camino hoy. Intenta responder con más flexibilidad a los cambios.",
      opportunities: "Los asuntos financieros están bajo buenos auspicios. Tu sentido práctico te ayuda a tomar decisiones sabias.",
      advice: "Confía en tu ritmo probado. La constancia es tu mayor fortaleza hoy.",
      focus: "Seguridad material y placeres sensuales"
    },
    fr: {
      theme: "Les énergies cosmiques soutiennent ton besoin de stabilité et de plaisir aujourd'hui. Un jour pour apprécier les petits plaisirs de la vie.",
      challenges: "L'entêtement pourrait te barrer la route aujourd'hui. Essaie de répondre plus flexiblement aux changements.",
      opportunities: "Les affaires financières sont sous de bons auspices. Ton sens pratique t'aide à prendre des décisions sages.",
      advice: "Fais confiance à ton rythme éprouvé. La constance est ta plus grande force aujourd'hui.",
      focus: "Sécurité matérielle et plaisirs sensuels"
    },
    it: {
      theme: "Le energie cosmiche supportano il tuo bisogno di stabilità e piacere oggi. Un giorno per apprezzare i piccoli piaceri della vita.",
      challenges: "La testardaggine potrebbe ostacolarti oggi. Cerca di rispondere in modo più flessibile ai cambiamenti.",
      opportunities: "Le questioni finanziarie sono sotto buoni auspici. Il tuo senso pratico ti aiuta a prendere decisioni sagge.",
      advice: "Fidati del tuo ritmo collaudato. La costanza è la tua più grande forza oggi.",
      focus: "Sicurezza materiale e piaceri sensuali"
    },
    tr: {
      theme: "Kozmik enerjiler bugün istikrar ve keyif ihtiyacını destekliyor. Hayatın küçük zevklerini takdir etmek için bir gün.",
      challenges: "İnatçılık bugün yoluna çıkabilir. Değişikliklere daha esnek tepki vermeye çalış.",
      opportunities: "Mali konular iyi işaretler altında. Pratik anlayışın akıllıca kararlar almana yardımcı oluyor.",
      advice: "Kanıtlanmış tempona güven. Tutarlılık bugün en büyük gücün.",
      focus: "Maddi güvenlik ve duyusal zevkler"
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
      opportunities: "Networking opportunities appear unexpectedly. Your versatility is particularly in demand today.",
      advice: "Stay focused despite many tempting distractions. Quality over quantity in your activities.",
      focus: "Communication and mental exchange"
    },
    es: {
      theme: "Tu mente está particularmente alerta y curiosa hoy. Las estrellas favorecen la comunicación, el aprendizaje y el intercambio de ideas.",
      challenges: "La superficialidad podría ser un problema hoy. Intenta profundizar en las conversaciones importantes.",
      opportunities: "Las oportunidades de networking aparecen inesperadamente. Tu versatilidad está especialmente demandada hoy.",
      advice: "Mantente enfocado a pesar de muchas distracciones tentadoras. Calidad sobre cantidad en tus actividades.",
      focus: "Comunicación e intercambio mental"
    },
    fr: {
      theme: "Ton esprit est particulièrement alerte et curieux aujourd'hui. Les étoiles favorisent la communication, l'apprentissage et l'échange d'idées.",
      challenges: "La superficialité pourrait être un problème aujourd'hui. Essaie d'approfondir les conversations importantes.",
      opportunities: "Des opportunités de networking apparaissent de manière inattendue. Ta polyvalence est particulièrement demandée aujourd'hui.",
      advice: "Reste concentré malgré de nombreuses distractions tentantes. La qualité plutôt que la quantité dans tes activités.",
      focus: "Communication et échange mental"
    },
    it: {
      theme: "La tua mente è particolarmente vigile e curiosa oggi. Le stelle favoriscono la comunicazione, l'apprendimento e lo scambio di idee.",
      challenges: "La superficialità potrebbe essere un problema oggi. Cerca di approfondire nelle conversazioni importanti.",
      opportunities: "Opportunità di networking appaiono inaspettatamente. La tua versatilità è particolarmente richiesta oggi.",
      advice: "Resta concentrato nonostante le molte distrazioni allettanti. Qualità piuttosto che quantità nelle tue attività.",
      focus: "Comunicazione e scambio mentale"
    },
    tr: {
      theme: "Zihnin bugün özellikle uyanık ve meraklı. Yıldızlar iletişimi, öğrenmeyi ve fikir alışverişini destekliyor.",
      challenges: "Yüzeysellik bugün bir sorun olabilir. Önemli konuşmalarda derinleşmeye çalış.",
      opportunities: "Ağ kurma fırsatları beklenmedik şekilde ortaya çıkıyor. Çok yönlülüğün bugün özellikle talep görüyor.",
      advice: "Birçok cazip dikkat dağıtıcıya rağmen odaklan. Aktivitelerinde nicelikten çok nitelik.",
      focus: "İletişim ve zihinsel alışveriş"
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
      theme: "Emotional depth shapes this day. Your intuition is particularly strong, and domestic matters come to the fore.",
      challenges: "Mood swings might accompany you today. Be careful not to bottle up too much inside.",
      opportunities: "Family matters develop positively. Your caring nature is particularly appreciated today.",
      advice: "Nurture your emotional balance through conscious self-care. A bath, good food, or time with loved ones nourishes your soul.",
      focus: "Emotional security and nurturing"
    },
    es: {
      theme: "La profundidad emocional marca este día. Tu intuición es particularmente fuerte, y los asuntos domésticos pasan al primer plano.",
      challenges: "Los cambios de humor podrían acompañarte hoy. Ten cuidado de no guardarte demasiado dentro.",
      opportunities: "Los asuntos familiares se desarrollan positivamente. Tu naturaleza cariñosa es particularmente apreciada hoy.",
      advice: "Nutre tu equilibrio emocional a través del autocuidado consciente. Un baño, buena comida o tiempo con seres queridos alimenta tu alma.",
      focus: "Seguridad emocional y cuidado"
    },
    fr: {
      theme: "La profondeur émotionnelle marque cette journée. Ton intuition est particulièrement forte, et les affaires domestiques passent au premier plan.",
      challenges: "Des sautes d'humeur pourraient t'accompagner aujourd'hui. Fais attention à ne pas trop garder en toi.",
      opportunities: "Les affaires familiales évoluent positivement. Ta nature attentionnée est particulièrement appréciée aujourd'hui.",
      advice: "Nourris ton équilibre émotionnel par des soins personnels conscients. Un bain, un bon repas ou du temps avec tes proches nourrit ton âme.",
      focus: "Sécurité émotionnelle et bienveillance"
    },
    it: {
      theme: "La profondità emotiva caratterizza questa giornata. La tua intuizione è particolarmente forte, e le questioni domestiche passano in primo piano.",
      challenges: "Sbalzi d'umore potrebbero accompagnarti oggi. Fai attenzione a non tenere troppo dentro di te.",
      opportunities: "Le questioni familiari si sviluppano positivamente. La tua natura premurosa è particolarmente apprezzata oggi.",
      advice: "Nutri il tuo equilibrio emotivo attraverso la cura consapevole di te stesso. Un bagno, buon cibo o tempo con i cari nutre la tua anima.",
      focus: "Sicurezza emotiva e cura"
    },
    tr: {
      theme: "Duygusal derinlik bu güne damgasını vuruyor. Sezgilen özellikle güçlü ve ev içi meseleler ön plana çıkıyor.",
      challenges: "Ruh hali değişimleri bugün sana eşlik edebilir. İçinde çok fazla biriktirmemeye dikkat et.",
      opportunities: "Aile meseleleri olumlu gelişiyor. Şefkatli yapın bugün özellikle takdir görüyor.",
      advice: "Bilinçli öz bakımla duygusal dengesini besle. Bir banyo, iyi yemek veya sevdiklerinle zaman ruhunu besler.",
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
      theme: "The sun shines particularly on you today. Creativity, self-expression, and warmth take center stage.",
      challenges: "Be careful that your need for recognition doesn't overwhelm you. Not every stage needs a performance.",
      opportunities: "Creative projects flourish. Your generosity opens hearts today and creates loyal connections.",
      advice: "Let your light shine, but don't forget to give others space to shine too.",
      focus: "Creativity and heartfelt connections"
    },
    es: {
      theme: "El sol brilla especialmente sobre ti hoy. La creatividad, la autoexpresión y la calidez ocupan el centro del escenario.",
      challenges: "Ten cuidado de que tu necesidad de reconocimiento no te abrume. No todos los escenarios necesitan una actuación.",
      opportunities: "Los proyectos creativos florecen. Tu generosidad abre corazones hoy y crea conexiones leales.",
      advice: "Deja que tu luz brille, pero no olvides dar espacio a otros para que brillen también.",
      focus: "Creatividad y conexiones sinceras"
    },
    fr: {
      theme: "Le soleil brille particulièrement sur toi aujourd'hui. La créativité, l'expression de soi et la chaleur sont au centre.",
      challenges: "Fais attention à ce que ton besoin de reconnaissance ne te submerge pas. Toutes les scènes n'ont pas besoin d'une performance.",
      opportunities: "Les projets créatifs s'épanouissent. Ta générosité ouvre les cœurs aujourd'hui et crée des liens loyaux.",
      advice: "Laisse ta lumière briller, mais n'oublie pas de donner aux autres de l'espace pour briller aussi.",
      focus: "Créativité et connexions sincères"
    },
    it: {
      theme: "Il sole splende particolarmente su di te oggi. Creatività, espressione di sé e calore sono al centro dell'attenzione.",
      challenges: "Fai attenzione che il tuo bisogno di riconoscimento non ti sopraffaccia. Non tutti i palcoscenici hanno bisogno di una performance.",
      opportunities: "I progetti creativi fioriscono. La tua generosità apre i cuori oggi e crea legami leali.",
      advice: "Lascia brillare la tua luce, ma non dimenticare di dare agli altri spazio per brillare anche loro.",
      focus: "Creatività e connessioni sincere"
    },
    tr: {
      theme: "Güneş bugün özellikle üzerine parlıyor. Yaratıcılık, kendini ifade etme ve sıcaklık merkez sahneyi alıyor.",
      challenges: "Tanınma ihtiyacının seni bunaltmamasına dikkat et. Her sahne bir performans gerektirmez.",
      opportunities: "Yaratıcı projeler gelişiyor. Cömertliğin bugün kalpleri açıyor ve sadık bağlar yaratıyor.",
      advice: "Işığının parlamasına izin ver, ama başkalarına da parlama alanı vermeyi unutma.",
      focus: "Yaratıcılık ve içten bağlantılar"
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
      challenges: "Perfectionism could paralyze you today. Remember: Good enough is sometimes perfect.",
      opportunities: "Details that others overlook will bring you clear advantages today. Your sense of order is in demand.",
      advice: "Use your analytical abilities, but don't forget to let go sometimes and see the bigger picture.",
      focus: "Practical improvements and organization"
    },
    es: {
      theme: "Tu mente analítica está trabajando a toda velocidad hoy. Las estrellas apoyan mejoras prácticas y decisiones conscientes de la salud.",
      challenges: "El perfeccionismo podría paralizarte hoy. Recuerda: Suficientemente bueno a veces es perfecto.",
      opportunities: "Los detalles que otros pasan por alto te traerán claras ventajas hoy. Tu sentido del orden está en demanda.",
      advice: "Usa tus habilidades analíticas, pero no olvides soltar a veces y ver el panorama general.",
      focus: "Mejoras prácticas y organización"
    },
    fr: {
      theme: "Ton esprit analytique fonctionne à plein régime aujourd'hui. Les étoiles soutiennent les améliorations pratiques et les décisions soucieuses de la santé.",
      challenges: "Le perfectionnisme pourrait te paralyser aujourd'hui. Rappelle-toi : Assez bien est parfois parfait.",
      opportunities: "Les détails que d'autres négligent t'apporteront de clairs avantages aujourd'hui. Ton sens de l'ordre est demandé.",
      advice: "Utilise tes capacités analytiques, mais n'oublie pas de lâcher prise parfois et de voir la vue d'ensemble.",
      focus: "Améliorations pratiques et organisation"
    },
    it: {
      theme: "La tua mente analitica lavora a pieno ritmo oggi. Le stelle supportano miglioramenti pratici e decisioni attente alla salute.",
      challenges: "Il perfezionismo potrebbe paralizzarti oggi. Ricorda: Abbastanza buono a volte è perfetto.",
      opportunities: "I dettagli che altri trascurano ti porteranno chiari vantaggi oggi. Il tuo senso dell'ordine è richiesto.",
      advice: "Usa le tue capacità analitiche, ma non dimenticare di lasciar andare a volte e vedere il quadro generale.",
      focus: "Miglioramenti pratici e organizzazione"
    },
    tr: {
      theme: "Analitik zihnin bugün tam hızda çalışıyor. Yıldızlar pratik iyileştirmeleri ve sağlık bilincine sahip kararları destekliyor.",
      challenges: "Mükemmeliyetçilik bugün seni felç edebilir. Unutma: Yeterince iyi bazen mükemmeldir.",
      opportunities: "Başkalarının gözden kaçırdığı detaylar bugün sana açık avantajlar getirecek. Düzen anlayışın talep görüyor.",
      advice: "Analitik yeteneklerini kullan, ama bazen bırakmayı ve büyük resmi görmeyi de unutma.",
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
      theme: "Harmony and beauty shape this day. The stars favor relationships, artistic activities, and diplomatic solutions.",
      challenges: "Indecisiveness could hold you back today. Avoid postponing important decisions endlessly.",
      opportunities: "Partnerships are under a good star. Your sense of fairness helps you resolve conflicts.",
      advice: "Seek balance between your own needs and those of others. Both are important.",
      focus: "Relationship harmony and aesthetic sense"
    },
    es: {
      theme: "La armonía y la belleza marcan este día. Las estrellas favorecen las relaciones, las actividades artísticas y las soluciones diplomáticas.",
      challenges: "La indecisión podría frenarte hoy. Evita posponer decisiones importantes indefinidamente.",
      opportunities: "Las asociaciones están bajo una buena estrella. Tu sentido de la justicia te ayuda a resolver conflictos.",
      advice: "Busca el equilibrio entre tus propias necesidades y las de los demás. Ambas son importantes.",
      focus: "Armonía en las relaciones y sentido estético"
    },
    fr: {
      theme: "L'harmonie et la beauté marquent cette journée. Les étoiles favorisent les relations, les activités artistiques et les solutions diplomatiques.",
      challenges: "L'indécision pourrait te freiner aujourd'hui. Évite de repousser indéfiniment les décisions importantes.",
      opportunities: "Les partenariats sont sous une bonne étoile. Ton sens de l'équité t'aide à résoudre les conflits.",
      advice: "Cherche l'équilibre entre tes propres besoins et ceux des autres. Les deux sont importants.",
      focus: "Harmonie relationnelle et sens esthétique"
    },
    it: {
      theme: "Armonia e bellezza segnano questa giornata. Le stelle favoriscono le relazioni, le attività artistiche e le soluzioni diplomatiche.",
      challenges: "L'indecisione potrebbe trattenerti oggi. Evita di rimandare all'infinito le decisioni importanti.",
      opportunities: "I partenariati sono sotto una buona stella. Il tuo senso di equità ti aiuta a risolvere i conflitti.",
      advice: "Cerca l'equilibrio tra i tuoi bisogni e quelli degli altri. Entrambi sono importanti.",
      focus: "Armonia nelle relazioni e senso estetico"
    },
    tr: {
      theme: "Uyum ve güzellik bu günü şekillendiriyor. Yıldızlar ilişkileri, sanatsal aktiviteleri ve diplomatik çözümleri destekliyor.",
      challenges: "Kararsızlık bugün seni geride tutabilir. Önemli kararları süresiz ertelemekten kaçın.",
      opportunities: "Ortaklıklar iyi bir yıldız altında. Adalet duygun çatışmaları çözmene yardımcı oluyor.",
      advice: "Kendi ihtiyaçların ve başkalarının ihtiyaçları arasında denge ara. İkisi de önemli.",
      focus: "İlişki uyumu ve estetik anlayış"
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
      theme: "Transformation and depth call to you today. The stars support intensive processes and uncovering secrets.",
      challenges: "Control issues and jealousy could be themes today. Try to let go of what you cannot control.",
      opportunities: "Deep conversations lead to breakthrough insights. Your intensity attracts the right people today.",
      advice: "Use your capacity for regeneration. What dies today makes room for the new.",
      focus: "Transformation and emotional depth"
    },
    es: {
      theme: "La transformación y la profundidad te llaman hoy. Las estrellas apoyan procesos intensivos y descubrir secretos.",
      challenges: "Los problemas de control y los celos podrían ser temas hoy. Intenta soltar lo que no puedes controlar.",
      opportunities: "Las conversaciones profundas conducen a percepciones reveladoras. Tu intensidad atrae a las personas correctas hoy.",
      advice: "Usa tu capacidad de regeneración. Lo que muere hoy hace espacio para lo nuevo.",
      focus: "Transformación y profundidad emocional"
    },
    fr: {
      theme: "La transformation et la profondeur t'appellent aujourd'hui. Les étoiles soutiennent les processus intensifs et la découverte de secrets.",
      challenges: "Les problèmes de contrôle et la jalousie pourraient être des thèmes aujourd'hui. Essaie de lâcher ce que tu ne peux pas contrôler.",
      opportunities: "Les conversations profondes mènent à des révélations percutantes. Ton intensité attire les bonnes personnes aujourd'hui.",
      advice: "Utilise ta capacité de régénération. Ce qui meurt aujourd'hui fait place au nouveau.",
      focus: "Transformation et profondeur émotionnelle"
    },
    it: {
      theme: "La trasformazione e la profondità ti chiamano oggi. Le stelle supportano processi intensivi e la scoperta di segreti.",
      challenges: "Problemi di controllo e gelosia potrebbero essere temi oggi. Cerca di lasciar andare ciò che non puoi controllare.",
      opportunities: "Le conversazioni profonde portano a intuizioni rivoluzionarie. La tua intensità attrae le persone giuste oggi.",
      advice: "Usa la tua capacità di rigenerazione. Ciò che muore oggi fa spazio al nuovo.",
      focus: "Trasformazione e profondità emotiva"
    },
    tr: {
      theme: "Dönüşüm ve derinlik bugün seni çağırıyor. Yıldızlar yoğun süreçleri ve sırları ortaya çıkarmayı destekliyor.",
      challenges: "Kontrol sorunları ve kıskançlık bugün temalar olabilir. Kontrol edemediğin şeyleri bırakmaya çalış.",
      opportunities: "Derin sohbetler çığır açan içgörülere yol açıyor. Yoğunluğun bugün doğru insanları çekiyor.",
      advice: "Yenilenme kapasiteni kullan. Bugün ölen şey yeniye yer açar.",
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
      challenges: "Exaggeration and restlessness could be hindering today. Not every opportunity needs to be seized immediately.",
      opportunities: "Education, travel, or philosophical conversations bring special fulfillment today. Your enthusiasm is contagious.",
      advice: "Maintain your optimism, but don't forget to pause sometimes and appreciate what you've achieved.",
      focus: "Expansion and seeking wisdom"
    },
    es: {
      theme: "La aventura y el optimismo marcan este día. Las estrellas te invitan a expandir tus horizontes – mental o físicamente.",
      challenges: "La exageración y la inquietud podrían ser obstáculos hoy. No todas las oportunidades necesitan ser aprovechadas inmediatamente.",
      opportunities: "La educación, los viajes o las conversaciones filosóficas traen una satisfacción especial hoy. Tu entusiasmo es contagioso.",
      advice: "Mantén tu optimismo, pero no olvides pausar a veces y apreciar lo que has logrado.",
      focus: "Expansión y búsqueda de sabiduría"
    },
    fr: {
      theme: "L'aventure et l'optimisme marquent cette journée. Les étoiles t'invitent à élargir tes horizons – mentalement ou physiquement.",
      challenges: "L'exagération et l'agitation pourraient être des obstacles aujourd'hui. Toutes les opportunités n'ont pas besoin d'être saisies immédiatement.",
      opportunities: "L'éducation, les voyages ou les conversations philosophiques apportent un épanouissement particulier aujourd'hui. Ton enthousiasme est contagieux.",
      advice: "Garde ton optimisme, mais n'oublie pas de faire une pause parfois et d'apprécier ce que tu as accompli.",
      focus: "Expansion et recherche de sagesse"
    },
    it: {
      theme: "Avventura e ottimismo segnano questa giornata. Le stelle ti invitano ad espandere i tuoi orizzonti – mentalmente o fisicamente.",
      challenges: "L'esagerazione e l'irrequietezza potrebbero essere ostacoli oggi. Non tutte le opportunità devono essere colte immediatamente.",
      opportunities: "L'istruzione, i viaggi o le conversazioni filosofiche portano una soddisfazione speciale oggi. Il tuo entusiasmo è contagioso.",
      advice: "Mantieni il tuo ottimismo, ma non dimenticare di fermarti a volte e apprezzare ciò che hai raggiunto.",
      focus: "Espansione e ricerca di saggezza"
    },
    tr: {
      theme: "Macera ve iyimserlik bu günü şekillendiriyor. Yıldızlar seni ufkunu genişletmeye davet ediyor – zihinsel veya fiziksel olarak.",
      challenges: "Abartı ve huzursuzluk bugün engel olabilir. Her fırsat hemen yakalanmak zorunda değil.",
      opportunities: "Eğitim, seyahat veya felsefi sohbetler bugün özel tatmin getiriyor. Coşkun bulaşıcı.",
      advice: "İyimserliğini koru, ama bazen durup başardıklarını takdir etmeyi de unutma.",
      focus: "Genişleme ve bilgelik arayışı"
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
      theme: "Ambition and sense of responsibility are in focus today. The stars support long-term goals and professional progress.",
      challenges: "Too much seriousness and strictness could isolate you today. Allow yourself moments of lightness.",
      opportunities: "Authority and competence are recognized today. Your discipline pays off in concrete results.",
      advice: "Use your natural leadership strength, but don't forget that you sometimes need support too.",
      focus: "Career progress and structured approach"
    },
    es: {
      theme: "La ambición y el sentido de responsabilidad están en foco hoy. Las estrellas apoyan metas a largo plazo y progreso profesional.",
      challenges: "Demasiada seriedad y rigidez podrían aislarte hoy. Permítete momentos de ligereza.",
      opportunities: "La autoridad y la competencia son reconocidas hoy. Tu disciplina da frutos en resultados concretos.",
      advice: "Usa tu fuerza natural de liderazgo, pero no olvides que a veces también necesitas apoyo.",
      focus: "Progreso profesional y enfoque estructurado"
    },
    fr: {
      theme: "L'ambition et le sens des responsabilités sont au centre aujourd'hui. Les étoiles soutiennent les objectifs à long terme et le progrès professionnel.",
      challenges: "Trop de sérieux et de rigidité pourraient t'isoler aujourd'hui. Accorde-toi des moments de légèreté.",
      opportunities: "L'autorité et la compétence sont reconnues aujourd'hui. Ta discipline porte ses fruits en résultats concrets.",
      advice: "Utilise ta force naturelle de leadership, mais n'oublie pas que tu as parfois aussi besoin de soutien.",
      focus: "Progrès de carrière et approche structurée"
    },
    it: {
      theme: "Ambizione e senso di responsabilità sono al centro dell'attenzione oggi. Le stelle supportano obiettivi a lungo termine e progresso professionale.",
      challenges: "Troppa serietà e rigidità potrebbero isolarti oggi. Concediti momenti di leggerezza.",
      opportunities: "Autorità e competenza sono riconosciute oggi. La tua disciplina paga in risultati concreti.",
      advice: "Usa la tua naturale forza di leadership, ma non dimenticare che a volte anche tu hai bisogno di supporto.",
      focus: "Progresso di carriera e approccio strutturato"
    },
    tr: {
      theme: "Hırs ve sorumluluk duygusu bugün odakta. Yıldızlar uzun vadeli hedefleri ve mesleki ilerlemeyi destekliyor.",
      challenges: "Çok fazla ciddiyet ve katılık bugün seni izole edebilir. Kendine hafiflik anları tanı.",
      opportunities: "Otorite ve yetkinlik bugün tanınıyor. Disiplinin somut sonuçlarla karşılığını veriyor.",
      advice: "Doğal liderlik gücünü kullan, ama bazen senin de desteğe ihtiyacın olduğunu unutma.",
      focus: "Kariyer ilerlemesi ve yapılandırılmış yaklaşım"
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
      opportunities: "Group activities and humanitarian causes are under a good star. Your original ideas find an audience.",
      advice: "Stay true to your vision, but don't forget that change often works better together.",
      focus: "Innovation and social engagement"
    },
    es: {
      theme: "La innovación y la individualidad marcan este día. Las estrellas te animan a abrir nuevos caminos y mostrar tu singularidad.",
      challenges: "La distancia emocional podría tensar las relaciones hoy. Intenta conectar también a nivel emocional.",
      opportunities: "Las actividades grupales y las causas humanitarias están bajo una buena estrella. Tus ideas originales encuentran audiencia.",
      advice: "Mantente fiel a tu visión, pero no olvides que el cambio a menudo funciona mejor juntos.",
      focus: "Innovación y compromiso social"
    },
    fr: {
      theme: "L'innovation et l'individualité marquent cette journée. Les étoiles t'encouragent à ouvrir de nouvelles voies et à montrer ton unicité.",
      challenges: "La distance émotionnelle pourrait peser sur les relations aujourd'hui. Essaie de te connecter aussi au niveau émotionnel.",
      opportunities: "Les activités de groupe et les causes humanitaires sont sous une bonne étoile. Tes idées originales trouvent un public.",
      advice: "Reste fidèle à ta vision, mais n'oublie pas que le changement fonctionne souvent mieux ensemble.",
      focus: "Innovation et engagement social"
    },
    it: {
      theme: "Innovazione e individualità segnano questa giornata. Le stelle ti incoraggiano ad aprire nuove strade e mostrare la tua unicità.",
      challenges: "La distanza emotiva potrebbe mettere a dura prova le relazioni oggi. Cerca di connetterti anche a livello emotivo.",
      opportunities: "Le attività di gruppo e le cause umanitarie sono sotto una buona stella. Le tue idee originali trovano un pubblico.",
      advice: "Resta fedele alla tua visione, ma non dimenticare che il cambiamento spesso funziona meglio insieme.",
      focus: "Innovazione e impegno sociale"
    },
    tr: {
      theme: "Yenilik ve bireysellik bu günü şekillendiriyor. Yıldızlar seni yeni yollar açmaya ve benzersizliğini göstermeye teşvik ediyor.",
      challenges: "Duygusal mesafe bugün ilişkileri zorlayabilir. Duygusal düzeyde de bağlantı kurmaya çalış.",
      opportunities: "Grup aktiviteleri ve insani davalar iyi bir yıldız altında. Özgün fikirlerinin bir izleyici kitlesi buluyor.",
      advice: "Vizyonuna sadık kal, ama değişimin genellikle birlikte daha iyi çalıştığını unutma.",
      focus: "Yenilik ve toplumsal katılım"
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
      theme: "Spirituality and compassion flow particularly strong today. The stars invite you to surrender to your intuitive side.",
      challenges: "The tendency to escape reality could be strong today. Stay grounded despite your dreams.",
      opportunities: "Creative and spiritual activities bring deep fulfillment. Your empathy helps others feel understood.",
      advice: "Trust your intuition, but also verify important impressions with your mind.",
      focus: "Spiritual connection and creative inspiration"
    },
    es: {
      theme: "La espiritualidad y la compasión fluyen con especial fuerza hoy. Las estrellas te invitan a rendirte a tu lado intuitivo.",
      challenges: "La tendencia a escapar de la realidad podría ser fuerte hoy. Mantente con los pies en la tierra a pesar de tus sueños.",
      opportunities: "Las actividades creativas y espirituales traen una profunda satisfacción. Tu empatía ayuda a otros a sentirse comprendidos.",
      advice: "Confía en tu intuición, pero también verifica las impresiones importantes con tu mente.",
      focus: "Conexión espiritual e inspiración creativa"
    },
    fr: {
      theme: "La spiritualité et la compassion coulent particulièrement fort aujourd'hui. Les étoiles t'invitent à t'abandonner à ton côté intuitif.",
      challenges: "La tendance à fuir la réalité pourrait être forte aujourd'hui. Reste ancré malgré tes rêves.",
      opportunities: "Les activités créatives et spirituelles apportent un épanouissement profond. Ton empathie aide les autres à se sentir compris.",
      advice: "Fais confiance à ton intuition, mais vérifie aussi les impressions importantes avec ta raison.",
      focus: "Connexion spirituelle et inspiration créative"
    },
    it: {
      theme: "Spiritualità e compassione scorrono particolarmente forti oggi. Le stelle ti invitano ad arrenderti al tuo lato intuitivo.",
      challenges: "La tendenza a fuggire dalla realtà potrebbe essere forte oggi. Resta con i piedi per terra nonostante i tuoi sogni.",
      opportunities: "Le attività creative e spirituali portano una profonda soddisfazione. La tua empatia aiuta gli altri a sentirsi compresi.",
      advice: "Fidati della tua intuizione, ma verifica anche le impressioni importanti con la mente.",
      focus: "Connessione spirituale e ispirazione creativa"
    },
    tr: {
      theme: "Maneviyat ve şefkat bugün özellikle güçlü akıyor. Yıldızlar seni sezgisel tarafına teslim olmaya davet ediyor.",
      challenges: "Gerçeklikten kaçma eğilimi bugün güçlü olabilir. Hayallerine rağmen ayakların yere bassın.",
      opportunities: "Yaratıcı ve manevi aktiviteler derin tatmin getiriyor. Empatinin başkalarının anlaşıldığını hissetmesine yardımcı oluyor.",
      advice: "Sezgine güven, ama önemli izlenimleri aklınla da doğrula.",
      focus: "Manevi bağlantı ve yaratıcı ilham"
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
      overview: "An energetic week awaits you! Your pioneer spirit will be tested several times, but that's exactly what drives you.",
      opportunities: "New projects can now be launched successfully. Your initiative will be rewarded, especially in the first half of the week.",
      challenges: "Impatience with others could lead to conflicts. Learn to respect others' pace.",
      advice: "Channel your fire energy into sports or creative projects. This keeps you balanced and productive."
    },
    es: {
      overview: "¡Una semana llena de energía te espera! Tu espíritu pionero será puesto a prueba varias veces, pero eso es exactamente lo que te impulsa.",
      opportunities: "Nuevos proyectos pueden lanzarse con éxito ahora. Tu iniciativa será recompensada, especialmente en la primera mitad de la semana.",
      challenges: "La impaciencia con otros podría llevar a conflictos. Aprende a respetar el ritmo de los demás.",
      advice: "Canaliza tu energía de fuego en deportes o proyectos creativos. Esto te mantiene equilibrado y productivo."
    },
    fr: {
      overview: "Une semaine énergique t'attend ! Ton esprit pionnier sera mis à l'épreuve plusieurs fois, mais c'est exactement ce qui te motive.",
      opportunities: "De nouveaux projets peuvent maintenant être lancés avec succès. Ton initiative sera récompensée, surtout dans la première moitié de la semaine.",
      challenges: "L'impatience envers les autres pourrait mener à des conflits. Apprends à respecter le rythme des autres.",
      advice: "Canalise ton énergie de feu dans le sport ou les projets créatifs. Cela te garde équilibré et productif."
    },
    it: {
      overview: "Una settimana energica ti aspetta! Il tuo spirito pionieristico sarà messo alla prova più volte, ma è esattamente ciò che ti spinge.",
      opportunities: "Nuovi progetti possono ora essere lanciati con successo. La tua iniziativa sarà premiata, specialmente nella prima metà della settimana.",
      challenges: "L'impazienza con gli altri potrebbe portare a conflitti. Impara a rispettare il ritmo degli altri.",
      advice: "Canalizza la tua energia di fuoco nello sport o in progetti creativi. Questo ti mantiene equilibrato e produttivo."
    },
    tr: {
      overview: "Enerji dolu bir hafta seni bekliyor! Öncü ruhun birçok kez teste tabi tutulacak, ama seni harekete geçiren tam da bu.",
      opportunities: "Yeni projeler artık başarıyla başlatılabilir. Girişimin ödüllendirilecek, özellikle haftanın ilk yarısında.",
      challenges: "Başkalarına karşı sabırsızlık çatışmalara yol açabilir. Başkalarının temposuna saygı göstermeyi öğren.",
      advice: "Ateş enerjini spora veya yaratıcı projelere kanalize et. Bu seni dengeli ve üretken tutar."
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
      opportunities: "Investments and saving strategies appear particularly promising. Your practical sense is in demand.",
      challenges: "Resistance to necessary changes could slow you down. Be open to new approaches.",
      advice: "Treat yourself to regular small moments of pleasure – they fuel your consistency."
    },
    es: {
      overview: "La estabilidad y la seguridad material están en foco esta semana. Las estrellas favorecen decisiones financieras a largo plazo.",
      opportunities: "Las inversiones y estrategias de ahorro aparecen particularmente prometedoras. Tu sentido práctico está en demanda.",
      challenges: "La resistencia a cambios necesarios podría frenarte. Mantente abierto a nuevos enfoques.",
      advice: "Date pequeños momentos de placer regularmente – alimentan tu constancia."
    },
    fr: {
      overview: "La stabilité et la sécurité matérielle sont au centre cette semaine. Les étoiles favorisent les décisions financières à long terme.",
      opportunities: "Les investissements et les stratégies d'épargne apparaissent particulièrement prometteurs. Ton sens pratique est demandé.",
      challenges: "La résistance aux changements nécessaires pourrait te ralentir. Sois ouvert aux nouvelles approches.",
      advice: "Accorde-toi régulièrement de petits moments de plaisir – ils alimentent ta constance."
    },
    it: {
      overview: "Stabilità e sicurezza materiale sono al centro dell'attenzione questa settimana. Le stelle favoriscono le decisioni finanziarie a lungo termine.",
      opportunities: "Gli investimenti e le strategie di risparmio appaiono particolarmente promettenti. Il tuo senso pratico è richiesto.",
      challenges: "La resistenza ai cambiamenti necessari potrebbe rallentarti. Sii aperto a nuovi approcci.",
      advice: "Concediti regolarmente piccoli momenti di piacere – alimentano la tua costanza."
    },
    tr: {
      overview: "Bu hafta istikrar ve maddi güvenlik odakta. Yıldızlar uzun vadeli finansal kararları destekliyor.",
      opportunities: "Yatırımlar ve tasarruf stratejileri özellikle umut verici görünüyor. Pratik anlayışın talep görüyor.",
      challenges: "Gerekli değişikliklere direnç seni yavaşlatabilir. Yeni yaklaşımlara açık ol.",
      advice: "Düzenli olarak kendine küçük zevk anları tanı – tutarlılığının yakıtı onlar."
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
      opportunities: "Negotiations and contract conclusions are under good signs. Your eloquence impresses.",
      challenges: "Too many projects at once could overwhelm you. Prioritize wisely.",
      advice: "Keep an idea journal – many of your flashes of insight this week deserve to be recorded."
    },
    es: {
      overview: "¡La comunicación es tu carta de triunfo esta semana! Las ideas fluyen, se hacen conexiones, y tu versatilidad abre nuevas puertas.",
      opportunities: "Las negociaciones y cierres de contratos están bajo buenos auspicios. Tu elocuencia impresiona.",
      challenges: "Demasiados proyectos a la vez podrían abrumarte. Prioriza sabiamente.",
      advice: "Lleva un diario de ideas – muchos de tus destellos de inspiración esta semana merecen ser registrados."
    },
    fr: {
      overview: "La communication est ton atout cette semaine ! Les idées coulent, les connexions se font, et ta polyvalence ouvre de nouvelles portes.",
      opportunities: "Les négociations et conclusions de contrats sont sous de bons auspices. Ton éloquence impressionne.",
      challenges: "Trop de projets à la fois pourraient te submerger. Priorise sagement.",
      advice: "Tiens un journal d'idées – beaucoup de tes éclairs d'inspiration cette semaine méritent d'être enregistrés."
    },
    it: {
      overview: "La comunicazione è la tua carta vincente questa settimana! Le idee scorrono, si creano connessioni, e la tua versatilità apre nuove porte.",
      opportunities: "Le negoziazioni e le conclusioni di contratti sono sotto buoni auspici. La tua eloquenza impressiona.",
      challenges: "Troppi progetti contemporaneamente potrebbero sopraffarti. Dai priorità saggiamente.",
      advice: "Tieni un diario delle idee – molti dei tuoi lampi di intuizione questa settimana meritano di essere registrati."
    },
    tr: {
      overview: "İletişim bu hafta kozun! Fikirler akıyor, bağlantılar kuruluyor ve çok yönlülüğün yeni kapılar açıyor.",
      opportunities: "Müzakereler ve sözleşme sonuçları iyi işaretler altında. Etkili konuşman etkileyici.",
      challenges: "Aynı anda çok fazla proje seni bunaltabilir. Akıllıca öncelik ver.",
      advice: "Bir fikir günlüğü tut – bu haftaki birçok anlık ilhamın kaydedilmeyi hak ediyor."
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
      overview: "This week calls you home. Emotional themes want to be addressed, and your nurturing nature is in demand.",
      opportunities: "Family matters develop positively. Your intuition shows you the right path in relationship questions.",
      challenges: "Don't let mood swings overwhelm you. Set clear boundaries, even if it's difficult.",
      advice: "Nurture your emotional balance through conscious self-care. Water elements bring you special strength."
    },
    es: {
      overview: "Esta semana te llama a casa. Los temas emocionales quieren ser abordados, y tu naturaleza protectora está en demanda.",
      opportunities: "Los asuntos familiares se desarrollan positivamente. Tu intuición te muestra el camino correcto en cuestiones de relaciones.",
      challenges: "No dejes que los cambios de humor te abrumen. Establece límites claros, aunque sea difícil.",
      advice: "Nutre tu equilibrio emocional a través del autocuidado consciente. Los elementos de agua te dan fuerza especial."
    },
    fr: {
      overview: "Cette semaine t'appelle chez toi. Les thèmes émotionnels veulent être abordés, et ta nature bienveillante est demandée.",
      opportunities: "Les affaires familiales évoluent positivement. Ton intuition te montre le bon chemin dans les questions relationnelles.",
      challenges: "Ne te laisse pas submerger par les sautes d'humeur. Pose des limites claires, même si c'est difficile.",
      advice: "Nourris ton équilibre émotionnel par des soins personnels conscients. Les éléments d'eau t'apportent une force particulière."
    },
    it: {
      overview: "Questa settimana ti chiama a casa. I temi emotivi vogliono essere affrontati, e la tua natura premurosa è richiesta.",
      opportunities: "Le questioni familiari si sviluppano positivamente. La tua intuizione ti mostra la strada giusta nelle questioni relazionali.",
      challenges: "Non lasciare che gli sbalzi d'umore ti sopraffacciano. Stabilisci confini chiari, anche se è difficile.",
      advice: "Nutri il tuo equilibrio emotivo attraverso la cura consapevole di te stesso. Gli elementi acqua ti portano forza speciale."
    },
    tr: {
      overview: "Bu hafta seni eve çağırıyor. Duygusal temalar ele alınmak istiyor ve şefkatli doğan talep görüyor.",
      opportunities: "Aile meseleleri olumlu gelişiyor. Sezgilen ilişki sorularında doğru yolu gösteriyor.",
      challenges: "Ruh hali değişimlerinin seni bunaltmasına izin verme. Zor olsa bile net sınırlar koy.",
      advice: "Bilinçli öz bakımla duygusal dengesini besle. Su elementleri sana özel güç getiriyor."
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
      opportunities: "Creative projects reach milestones. Your generosity will be rewarded with loyalty.",
      challenges: "The drama in your life could get a bit too intense this week. Stay grounded.",
      advice: "Share the spotlight generously – true leadership shows itself in encouraging others."
    },
    es: {
      overview: "¡El escenario te pertenece esta semana! La creatividad, el romance y estar con personas que amas ocupan el centro del escenario.",
      opportunities: "Los proyectos creativos alcanzan hitos. Tu generosidad será recompensada con lealtad.",
      challenges: "El drama en tu vida podría volverse demasiado intenso esta semana. Mantente con los pies en la tierra.",
      advice: "Comparte el protagonismo generosamente – el verdadero liderazgo se muestra en animar a otros."
    },
    fr: {
      overview: "La scène t'appartient cette semaine ! La créativité, la romance et être avec les personnes que tu aimes sont au centre.",
      opportunities: "Les projets créatifs atteignent des jalons. Ta générosité sera récompensée par la loyauté.",
      challenges: "Le drame dans ta vie pourrait devenir un peu trop intense cette semaine. Reste ancré.",
      advice: "Partage les projecteurs généreusement – le vrai leadership se montre en encourageant les autres."
    },
    it: {
      overview: "Il palcoscenico appartiene a te questa settimana! Creatività, romanticismo e stare con le persone che ami sono al centro dell'attenzione.",
      opportunities: "I progetti creativi raggiungono traguardi. La tua generosità sarà premiata con lealtà.",
      challenges: "Il dramma nella tua vita potrebbe diventare un po' troppo intenso questa settimana. Resta con i piedi per terra.",
      advice: "Condividi i riflettori generosamente – la vera leadership si mostra nell'incoraggiare gli altri."
    },
    tr: {
      overview: "Sahne bu hafta senin! Yaratıcılık, romantizm ve sevdiğin insanlarla birlikte olmak merkez sahneyi alıyor.",
      opportunities: "Yaratıcı projeler kilometre taşlarına ulaşıyor. Cömertliğin sadakatle ödüllendirilecek.",
      challenges: "Hayatındaki drama bu hafta biraz fazla yoğun olabilir. Ayakların yere bassın.",
      advice: "Spot ışığını cömertçe paylaş – gerçek liderlik başkalarını cesaretlendirmekte kendini gösterir."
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
      opportunities: "Health routines you establish now will have long-term effects. Your eye for detail is in demand.",
      challenges: "Excessive self-criticism could slow you down. Be generous with yourself sometimes too.",
      advice: "Schedule small breaks – even the busiest mind needs regeneration."
    },
    es: {
      overview: "El orden y la eficiencia son tus superpoderes esta semana. Tiempo para mejoras prácticas en el trabajo y la vida diaria.",
      opportunities: "Las rutinas de salud que establezcas ahora tendrán efectos a largo plazo. Tu ojo para el detalle está en demanda.",
      challenges: "La autocrítica excesiva podría frenarte. Sé generoso contigo mismo a veces también.",
      advice: "Programa pequeños descansos – incluso la mente más ocupada necesita regeneración."
    },
    fr: {
      overview: "L'ordre et l'efficacité sont tes superpouvoirs cette semaine. C'est le moment pour des améliorations pratiques au travail et dans la vie quotidienne.",
      opportunities: "Les routines de santé que tu établis maintenant auront des effets à long terme. Ton œil pour le détail est demandé.",
      challenges: "L'autocritique excessive pourrait te ralentir. Sois parfois généreux avec toi-même aussi.",
      advice: "Planifie de petites pauses – même l'esprit le plus occupé a besoin de régénération."
    },
    it: {
      overview: "Ordine ed efficienza sono i tuoi superpoteri questa settimana. È tempo di miglioramenti pratici nel lavoro e nella vita quotidiana.",
      opportunities: "Le routine di salute che stabilisci ora avranno effetti a lungo termine. Il tuo occhio per i dettagli è richiesto.",
      challenges: "L'eccessiva autocritica potrebbe rallentarti. Sii generoso con te stesso a volte.",
      advice: "Programma piccole pause – anche la mente più impegnata ha bisogno di rigenerazione."
    },
    tr: {
      overview: "Düzen ve verimlilik bu hafta süper güçlerin. İş ve günlük yaşamda pratik iyileştirmeler için zaman.",
      opportunities: "Şimdi kurduğun sağlık rutinleri uzun vadeli etkilere sahip olacak. Detaylara göz gezdirmen talep görüyor.",
      challenges: "Aşırı öz eleştiri seni yavaşlatabilir. Bazen kendine de cömert ol.",
      advice: "Küçük molalar planla – en meşgul zihin bile yenilenmeye ihtiyaç duyar."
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
      opportunities: "Cooperations and contracts develop positively. Your diplomatic skill is worth its weight in gold.",
      challenges: "Postponing decisions to avoid conflicts won't work in the long run.",
      advice: "Actively seek balance – it won't come on its own, but you have the talent for it."
    },
    es: {
      overview: "Las relaciones y asociaciones ocupan el centro del escenario esta semana. Buscar y encontrar armonía es tu misión.",
      opportunities: "Las cooperaciones y contratos se desarrollan positivamente. Tu habilidad diplomática vale su peso en oro.",
      challenges: "Posponer decisiones para evitar conflictos no funcionará a largo plazo.",
      advice: "Busca activamente el equilibrio – no vendrá solo, pero tienes el talento para ello."
    },
    fr: {
      overview: "Les relations et les partenariats sont au centre cette semaine. Chercher et trouver l'harmonie est ta mission.",
      opportunities: "Les coopérations et les contrats évoluent positivement. Ton talent diplomatique vaut son pesant d'or.",
      challenges: "Reporter les décisions pour éviter les conflits ne fonctionnera pas à long terme.",
      advice: "Cherche activement l'équilibre – il ne viendra pas tout seul, mais tu as le talent pour ça."
    },
    it: {
      overview: "Relazioni e partnership sono al centro dell'attenzione questa settimana. Cercare e trovare l'armonia è la tua missione.",
      opportunities: "Le cooperazioni e i contratti si sviluppano positivamente. La tua abilità diplomatica vale oro.",
      challenges: "Rimandare le decisioni per evitare conflitti non funzionerà a lungo termine.",
      advice: "Cerca attivamente l'equilibrio – non verrà da solo, ma hai il talento per questo."
    },
    tr: {
      overview: "İlişkiler ve ortaklıklar bu hafta merkez sahneyi alıyor. Uyum aramak ve bulmak senin görevin.",
      opportunities: "İşbirlikleri ve sözleşmeler olumlu gelişiyor. Diplomatik becerin altın değerinde.",
      challenges: "Çatışmalardan kaçınmak için kararları ertelemek uzun vadede işe yaramayacak.",
      advice: "Aktif olarak denge ara – kendiliğinden gelmeyecek, ama bunun için yeteneğin var."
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
      overview: "Intense transformation shapes this week. Deeply hidden themes want to come to light, and you have the courage to look.",
      opportunities: "Financial matters, especially shared resources, are under a good star. Deep connections form.",
      challenges: "Need for control and mistrust could isolate you. Learn to trust sometimes.",
      advice: "Let go of what no longer serves you. Your regenerative power is particularly strong right now."
    },
    es: {
      overview: "Una transformación intensa marca esta semana. Temas profundamente ocultos quieren salir a la luz, y tienes el coraje de mirar.",
      opportunities: "Los asuntos financieros, especialmente los recursos compartidos, están bajo una buena estrella. Se forman conexiones profundas.",
      challenges: "La necesidad de control y desconfianza podrían aislarte. Aprende a confiar a veces.",
      advice: "Suelta lo que ya no te sirve. Tu poder regenerativo es particularmente fuerte ahora."
    },
    fr: {
      overview: "Une transformation intense marque cette semaine. Des thèmes profondément cachés veulent venir à la lumière, et tu as le courage de regarder.",
      opportunities: "Les affaires financières, surtout les ressources partagées, sont sous une bonne étoile. Des connexions profondes se forment.",
      challenges: "Le besoin de contrôle et la méfiance pourraient t'isoler. Apprends à faire confiance parfois.",
      advice: "Laisse aller ce qui ne te sert plus. Ton pouvoir régénérateur est particulièrement fort en ce moment."
    },
    it: {
      overview: "Una trasformazione intensa segna questa settimana. Temi profondamente nascosti vogliono venire alla luce, e hai il coraggio di guardare.",
      opportunities: "Le questioni finanziarie, specialmente le risorse condivise, sono sotto una buona stella. Si formano connessioni profonde.",
      challenges: "Il bisogno di controllo e la diffidenza potrebbero isolarti. Impara a fidarti a volte.",
      advice: "Lascia andare ciò che non ti serve più. Il tuo potere rigenerativo è particolarmente forte in questo momento."
    },
    tr: {
      overview: "Yoğun dönüşüm bu haftayı şekillendiriyor. Derinde gizli temalar gün yüzüne çıkmak istiyor ve bakmaya cesaretin var.",
      opportunities: "Finansal konular, özellikle paylaşılan kaynaklar, iyi bir yıldız altında. Derin bağlantılar oluşuyor.",
      challenges: "Kontrol ihtiyacı ve güvensizlik seni izole edebilir. Bazen güvenmeyi öğren.",
      advice: "Artık işine yaramayanı bırak. Yenilenme gücün şu anda özellikle güçlü."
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
      overview: "Adventure and horizon expansion are calling! Whether through travel, study, or philosophical conversations – growth is the theme.",
      opportunities: "Educational projects and international contacts flourish. Your optimism opens surprising doors.",
      challenges: "The tendency to exaggerate could be counterproductive this week. Stay realistic.",
      advice: "Combine vision with planning – this turns dreams into achievable goals."
    },
    es: {
      overview: "¡La aventura y la expansión de horizontes llaman! Ya sea a través de viajes, estudio o conversaciones filosóficas – el crecimiento es el tema.",
      opportunities: "Los proyectos educativos y contactos internacionales florecen. Tu optimismo abre puertas sorprendentes.",
      challenges: "La tendencia a exagerar podría ser contraproducente esta semana. Mantente realista.",
      advice: "Combina visión con planificación – esto convierte los sueños en metas alcanzables."
    },
    fr: {
      overview: "L'aventure et l'expansion des horizons appellent ! Que ce soit par les voyages, les études ou les conversations philosophiques – la croissance est le thème.",
      opportunities: "Les projets éducatifs et les contacts internationaux s'épanouissent. Ton optimisme ouvre des portes surprenantes.",
      challenges: "La tendance à exagérer pourrait être contre-productive cette semaine. Reste réaliste.",
      advice: "Combine vision et planification – cela transforme les rêves en objectifs réalisables."
    },
    it: {
      overview: "L'avventura e l'espansione degli orizzonti chiamano! Che sia attraverso viaggi, studio o conversazioni filosofiche – la crescita è il tema.",
      opportunities: "I progetti educativi e i contatti internazionali fioriscono. Il tuo ottimismo apre porte sorprendenti.",
      challenges: "La tendenza ad esagerare potrebbe essere controproducente questa settimana. Resta realista.",
      advice: "Combina visione e pianificazione – questo trasforma i sogni in obiettivi raggiungibili."
    },
    tr: {
      overview: "Macera ve ufuk genişletme çağırıyor! Seyahat, çalışma veya felsefi sohbetler yoluyla olsun – büyüme tema.",
      opportunities: "Eğitim projeleri ve uluslararası temaslar gelişiyor. İyimserliğin şaşırtıcı kapılar açıyor.",
      challenges: "Abartma eğilimi bu hafta ters tepebilir. Gerçekçi kal.",
      advice: "Vizyonu planlamayla birleştir – bu hayalleri ulaşılabilir hedeflere dönüştürür."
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
      opportunities: "Authority figures perceive you positively. Long-term career steps can now be initiated.",
      challenges: "Work-life balance could suffer. Don't forget: Relationships also need attention.",
      advice: "Set clear priorities and delegate where possible. You don't have to carry everything alone."
    },
    es: {
      overview: "La carrera y el reconocimiento público están en foco. Las estrellas apoyan tus ambiciones y recompensan el trabajo duro.",
      opportunities: "Las figuras de autoridad te perciben positivamente. Los pasos de carrera a largo plazo pueden iniciarse ahora.",
      challenges: "El equilibrio trabajo-vida podría sufrir. No olvides: Las relaciones también necesitan atención.",
      advice: "Establece prioridades claras y delega cuando sea posible. No tienes que cargar todo solo."
    },
    fr: {
      overview: "La carrière et la reconnaissance publique sont au centre. Les étoiles soutiennent tes ambitions et récompensent le travail acharné.",
      opportunities: "Les figures d'autorité te perçoivent positivement. Des étapes de carrière à long terme peuvent maintenant être initiées.",
      challenges: "L'équilibre travail-vie pourrait souffrir. N'oublie pas : Les relations ont aussi besoin d'attention.",
      advice: "Fixe des priorités claires et délègue quand c'est possible. Tu n'as pas à tout porter seul."
    },
    it: {
      overview: "Carriera e riconoscimento pubblico sono al centro. Le stelle supportano le tue ambizioni e premiano il duro lavoro.",
      opportunities: "Le figure di autorità ti percepiscono positivamente. Passi di carriera a lungo termine possono ora essere avviati.",
      challenges: "L'equilibrio lavoro-vita potrebbe soffrire. Non dimenticare: Anche le relazioni hanno bisogno di attenzione.",
      advice: "Stabilisci priorità chiare e delega dove possibile. Non devi portare tutto da solo."
    },
    tr: {
      overview: "Kariyer ve kamusal tanınma odakta. Yıldızlar hırslarını destekliyor ve sıkı çalışmayı ödüllendiriyor.",
      opportunities: "Otorite figürleri seni olumlu algılıyor. Uzun vadeli kariyer adımları artık başlatılabilir.",
      challenges: "İş-yaşam dengesi zarar görebilir. Unutma: İlişkiler de ilgi gerektiriyor.",
      advice: "Net öncelikler koy ve mümkün olduğunda delege et. Her şeyi tek başına taşımak zorunda değilsin."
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
      overview: "Innovation and social engagement shape this week. Your visions for a better future find like-minded souls.",
      opportunities: "Group activities and networking bring unexpected chances. Your originality is appreciated.",
      challenges: "Too much emotional distance could prevent closeness. Open up on a personal level too.",
      advice: "Bring head and heart into harmony – the best innovations are created with empathy."
    },
    es: {
      overview: "La innovación y el compromiso social marcan esta semana. Tus visiones para un futuro mejor encuentran almas afines.",
      opportunities: "Las actividades grupales y el networking traen oportunidades inesperadas. Tu originalidad es apreciada.",
      challenges: "Demasiada distancia emocional podría impedir la cercanía. Ábrete también a nivel personal.",
      advice: "Pon cabeza y corazón en armonía – las mejores innovaciones se crean con empatía."
    },
    fr: {
      overview: "L'innovation et l'engagement social marquent cette semaine. Tes visions pour un avenir meilleur trouvent des âmes sœurs.",
      opportunities: "Les activités de groupe et le networking apportent des chances inattendues. Ton originalité est appréciée.",
      challenges: "Trop de distance émotionnelle pourrait empêcher la proximité. Ouvre-toi aussi au niveau personnel.",
      advice: "Mets tête et cœur en harmonie – les meilleures innovations naissent avec empathie."
    },
    it: {
      overview: "Innovazione e impegno sociale segnano questa settimana. Le tue visioni per un futuro migliore trovano anime affini.",
      opportunities: "Le attività di gruppo e il networking portano opportunità inaspettate. La tua originalità è apprezzata.",
      challenges: "Troppa distanza emotiva potrebbe impedire la vicinanza. Apriti anche a livello personale.",
      advice: "Porta testa e cuore in armonia – le migliori innovazioni nascono con empatia."
    },
    tr: {
      overview: "Yenilik ve sosyal katılım bu haftayı şekillendiriyor. Daha iyi bir gelecek için vizyonların benzer düşünen ruhlar buluyor.",
      opportunities: "Grup aktiviteleri ve ağ kurma beklenmedik şanslar getiriyor. Özgünlüğün takdir ediliyor.",
      challenges: "Çok fazla duygusal mesafe yakınlığı engelleyebilir. Kişisel düzeyde de açıl.",
      advice: "Kafa ve kalbi uyuma getir – en iyi yenilikler empatiyle yaratılır."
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
      advice: "Meditate regularly to process and integrate your received impressions."
    },
    es: {
      overview: "La espiritualidad y la creatividad alcanzan alturas especiales esta semana. Los sueños podrían contener mensajes importantes.",
      opportunities: "Los proyectos artísticos fluyen sin esfuerzo. Tu intuición es una brújula confiable para decisiones importantes.",
      challenges: "La línea entre realidad y fantasía podría difuminarse. Mantente en contacto con la vida cotidiana.",
      advice: "Medita regularmente para procesar e integrar las impresiones recibidas."
    },
    fr: {
      overview: "La spiritualité et la créativité atteignent des sommets particuliers cette semaine. Les rêves pourraient contenir des messages importants.",
      opportunities: "Les projets artistiques coulent sans effort. Ton intuition est une boussole fiable pour les décisions importantes.",
      challenges: "La frontière entre réalité et fantaisie pourrait s'estomper. Reste en contact avec la vie quotidienne.",
      advice: "Médite régulièrement pour traiter et intégrer les impressions reçues."
    },
    it: {
      overview: "Spiritualità e creatività raggiungono altezze speciali questa settimana. I sogni potrebbero contenere messaggi importanti.",
      opportunities: "I progetti artistici scorrono senza sforzo. La tua intuizione è una bussola affidabile per decisioni importanti.",
      challenges: "Il confine tra realtà e fantasia potrebbe sfumare. Resta in contatto con la vita quotidiana.",
      advice: "Medita regolarmente per elaborare e integrare le impressioni ricevute."
    },
    tr: {
      overview: "Maneviyat ve yaratıcılık bu hafta özel yüksekliklere ulaşıyor. Rüyalar önemli mesajlar içerebilir.",
      opportunities: "Sanatsal projeler zahmetsizce akıyor. Sezgilen önemli kararlar için güvenilir bir pusula.",
      challenges: "Gerçeklik ve fantezi arasındaki çizgi bulanıklaşabilir. Günlük yaşamla temasta kal.",
      advice: "Aldığın izlenimleri işlemek ve entegre etmek için düzenli olarak meditasyon yap."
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
