// Life Area Horoscope texts for 4 areas × 12 signs × 6 languages

export type LifeArea = 'love' | 'career' | 'finance' | 'health';
export type ZodiacSign = 'aries' | 'taurus' | 'gemini' | 'cancer' | 'leo' | 'virgo' | 'libra' | 'scorpio' | 'sagittarius' | 'capricorn' | 'aquarius' | 'pisces';
export type Language = 'de' | 'en' | 'es' | 'fr' | 'it' | 'tr';

export interface LifeAreaHoroscopeContent {
  theme: string;
  currentEnergy: string;
  opportunities: string;
  challenges: string;
  advice: string;
}

type LanguageContent<T> = Record<Language, T>;
type SignContent<T> = Record<ZodiacSign, LanguageContent<T>>;
type AreaContent<T> = Record<LifeArea, SignContent<T>>;

export const LIFE_AREAS: { key: LifeArea; icon: string }[] = [
  { key: 'love', icon: '❤️' },
  { key: 'career', icon: '💼' },
  { key: 'finance', icon: '💰' },
  { key: 'health', icon: '🌿' },
];

export const lifeAreaHoroscopeTexts: AreaContent<LifeAreaHoroscopeContent> = {
  love: {
    aries: {
      de: {
        theme: "Leidenschaft und Mut prägen deine Liebesenergie",
        currentEnergy: "Dein Feuer brennt hell und zieht andere magnetisch an. Deine Direktheit in Herzensangelegenheiten öffnet neue Türen.",
        opportunities: "Spontane Begegnungen bringen unerwartete romantische Impulse. Deine Ehrlichkeit wird geschätzt.",
        challenges: "Ungeduld könnte zu voreiligen Entscheidungen führen. Gib anderen Zeit, dein Tempo mitzugehen.",
        advice: "Zeige Verletzlichkeit neben deiner Stärke – wahre Intimität entsteht durch Offenheit."
      },
      en: {
        theme: "Passion and courage shape your love energy",
        currentEnergy: "Your fire burns bright and draws others to you like a magnet. Your directness in matters of the heart opens new doors.",
        opportunities: "Chance encounters can bring unexpected romantic sparks. Your honesty is appreciated.",
        challenges: "Impatience could lead to hasty decisions. Give others time to match your pace.",
        advice: "Show vulnerability alongside your strength – true intimacy grows from openness."
      },
      es: {
        theme: "La pasión y la valentía marcan tu vida amorosa",
        currentEnergy: "Tu fuego arde con fuerza y atrae a los demás como un imán. Tu franqueza en los asuntos del corazón te abre nuevas puertas.",
        opportunities: "Los encuentros espontáneos pueden traer chispas románticas inesperadas. Se valora tu sinceridad.",
        challenges: "La impaciencia podría llevarte a tomar decisiones precipitadas. Da tiempo a los demás para seguir tu ritmo.",
        advice: "Muestra tu vulnerabilidad además de tu fuerza: la verdadera intimidad nace de la apertura."
      },
      fr: {
        theme: "Passion et courage animent ta vie amoureuse",
        currentEnergy: "Ton feu intérieur brille intensément et attire les autres comme un aimant. Ta franchise en amour t'ouvre de nouvelles portes.",
        opportunities: "Des rencontres spontanées font naître des élans romantiques inattendus. Ton honnêteté est appréciée.",
        challenges: "L'impatience pourrait te pousser à des décisions hâtives. Laisse aux autres le temps de suivre ton rythme.",
        advice: "Ose montrer ta vulnérabilité autant que ta force – la vraie intimité naît de l'ouverture."
      },
      it: {
        theme: "Passione e coraggio plasmano la tua vita sentimentale",
        currentEnergy: "Il tuo fuoco arde intenso e attira gli altri come una calamita. La tua franchezza in amore apre nuove porte.",
        opportunities: "Incontri casuali portano slanci romantici inaspettati. La tua sincerità viene apprezzata.",
        challenges: "L'impazienza potrebbe portare a decisioni affrettate. Dai tempo agli altri di seguire il tuo ritmo.",
        advice: "Mostra la tua vulnerabilità accanto alla tua forza: la vera intimità nasce dall'apertura."
      },
      tr: {
        theme: "Aşk hayatında tutku ve cesaret öne çıkıyor",
        currentEnergy: "İçindeki ateş parlak yanıyor ve insanları mıknatıs gibi çekiyor. Duygularını açıkça göstermen yeni kapılar aralıyor.",
        opportunities: "Beklenmedik karşılaşmalar romantik bir kıvılcım çakabilir. Dürüstlüğün takdir görüyor.",
        challenges: "Sabırsızlık seni aceleci kararlara itebilir. Karşındakine senin hızına yetişmesi için zaman tanı.",
        advice: "Gücünün yanında kırılganlığını da göster – gerçek yakınlık açık yüreklilikten doğar."
      }
    },
    taurus: {
      de: {
        theme: "Beständigkeit und Sinnlichkeit bestimmen deine Liebesenergie",
        currentEnergy: "Deine tiefe Loyalität schafft sichere Verbindungen. Körperliche Nähe und kleine Gesten der Zuneigung nähren dich.",
        opportunities: "Langfristige Beziehungen vertiefen sich. Deine Geduld wird mit stabiler Liebe belohnt.",
        challenges: "Besitzdenken könnte die Beziehung belasten. Lerne, Freiheit zu geben.",
        advice: "Öffne dich für Veränderungen in der Liebe – Wachstum entsteht auch durch Flexibilität."
      },
      en: {
        theme: "Steadiness and sensuality define your love energy",
        currentEnergy: "Your deep loyalty creates secure connections. Physical closeness and small gestures of affection nourish you.",
        opportunities: "Long-term relationships deepen. Your patience is rewarded with stable love.",
        challenges: "Possessiveness could put a strain on your relationship. Learn to give your partner room.",
        advice: "Be open to change in love – flexibility helps you grow, too."
      },
      es: {
        theme: "La constancia y la sensualidad definen tu vida amorosa",
        currentEnergy: "Tu profunda lealtad crea vínculos seguros. La cercanía física y los pequeños gestos de cariño te alimentan.",
        opportunities: "Las relaciones duraderas se hacen más profundas. Tu paciencia tiene como recompensa un amor estable.",
        challenges: "Los celos podrían tensar la relación. Aprende a dar espacio.",
        advice: "Ábrete a los cambios en el amor: crecer también requiere flexibilidad."
      },
      fr: {
        theme: "Stabilité et sensualité colorent ta vie amoureuse",
        currentEnergy: "Ta loyauté profonde crée des liens rassurants. La proximité physique te nourrit.",
        opportunities: "Les relations durables s'approfondissent. Ta patience est récompensée par un amour stable.",
        challenges: "La possessivité pourrait peser sur ta relation. Apprends à laisser de la liberté à l'autre.",
        advice: "Ouvre-toi au changement – on grandit aussi en sachant s'adapter."
      },
      it: {
        theme: "Stabilità e sensualità definiscono la tua vita sentimentale",
        currentEnergy: "La tua profonda lealtà crea legami sicuri. La vicinanza fisica ti nutre.",
        opportunities: "Le relazioni di lunga durata si approfondiscono. La tua pazienza viene ricompensata con un amore stabile.",
        challenges: "La possessività potrebbe pesare sulla relazione. Impara a lasciare libertà.",
        advice: "Apriti ai cambiamenti in amore: si cresce anche grazie alla flessibilità."
      },
      tr: {
        theme: "Aşk hayatında sadakat ve duyusallık ön planda",
        currentEnergy: "Derin sadakatin güven veren bağlar kuruyor. Fiziksel yakınlık ve küçük sevgi jestleri sana iyi geliyor.",
        opportunities: "Uzun süreli ilişkiler derinleşiyor. Sabrının karşılığını istikrarlı bir sevgiyle alıyorsun.",
        challenges: "Sahiplenicilik ilişkini zorlayabilir. Karşındakine alan tanımayı öğren.",
        advice: "Aşkta değişime açık ol – büyümek biraz esneklik de ister."
      }
    },
    gemini: {
      de: {
        theme: "Kommunikation und Vielfalt prägen deine Liebesenergie",
        currentEnergy: "Dein spielerischer Geist macht dich unwiderstehlich. Tiefgründige Gespräche sind der Schlüssel zu deinem Herzen.",
        opportunities: "Neue Verbindungen entstehen durch geistigen Austausch. Deine Vielseitigkeit wird bewundert.",
        challenges: "Unentschlossenheit könnte Partner verunsichern. Stehe zu deinen Gefühlen.",
        advice: "Gehe über oberflächlichen Austausch hinaus – echte Tiefe entsteht durch emotionale Präsenz."
      },
      en: {
        theme: "Communication and variety shape your love energy",
        currentEnergy: "Your playful spirit makes you irresistible. Deep conversations are the key to your heart.",
        opportunities: "New connections spark through stimulating conversation. Your versatility is admired.",
        challenges: "Indecisiveness could unsettle partners. Stand by your feelings.",
        advice: "Go beyond small talk – real depth comes from being emotionally present."
      },
      es: {
        theme: "La comunicación y la variedad marcan tu vida amorosa",
        currentEnergy: "Tu espíritu juguetón resulta irresistible. Las conversaciones profundas son la llave de tu corazón.",
        opportunities: "Del intercambio de ideas surgen nuevos vínculos. Tu versatilidad despierta admiración.",
        challenges: "Tu indecisión podría inquietar a tu pareja. Mantente fiel a lo que sientes.",
        advice: "Ve más allá de la charla superficial: la verdadera profundidad nace de estar presente en lo emocional."
      },
      fr: {
        theme: "Communication et diversité rythment ta vie amoureuse",
        currentEnergy: "Ton esprit joueur te rend irrésistible. Les conversations profondes sont la clé de ton cœur.",
        opportunities: "De nouveaux liens naissent d'échanges intellectuels. Ta polyvalence séduit.",
        challenges: "Ton indécision pourrait déstabiliser l'être aimé. Assume tes sentiments.",
        advice: "Dépasse les échanges superficiels – la profondeur naît d'une vraie présence émotionnelle."
      },
      it: {
        theme: "Comunicazione e varietà plasmano la tua vita sentimentale",
        currentEnergy: "Il tuo spirito giocoso ti rende irresistibile. Le conversazioni profonde sono la chiave del tuo cuore.",
        opportunities: "Nuovi legami nascono dallo scambio di idee. La tua versatilità è ammirata.",
        challenges: "La tua indecisione potrebbe confondere il partner. Resta fedele ai tuoi sentimenti.",
        advice: "Vai oltre le chiacchiere in superficie: la vera profondità nasce dalla presenza emotiva."
      },
      tr: {
        theme: "Aşk hayatında iletişim ve çeşitlilik öne çıkıyor",
        currentEnergy: "Oyunbaz ruhun seni karşı konulmaz kılıyor. Kalbinin anahtarı derin sohbetlerde saklı.",
        opportunities: "Fikir alışverişinden yeni bağlar doğuyor. Çok yönlülüğün hayranlık uyandırıyor.",
        challenges: "Kararsızlığın partnerini tedirgin edebilir. Duygularının arkasında dur.",
        advice: "Yüzeysel sohbetlerin ötesine geç – gerçek derinlik, duygusal olarak orada olmaktan gelir."
      }
    },
    cancer: {
      de: {
        theme: "Emotionale Tiefe und Fürsorge bestimmen deine Liebesenergie",
        currentEnergy: "Deine Empathie schafft tiefe Verbundenheit. Dein Zuhause wird zum Nest der Liebe.",
        opportunities: "Familiäre Bindungen stärken sich. Deine Intuition führt dich zu den richtigen Menschen.",
        challenges: "Stimmungsschwankungen könnten die Harmonie stören. Kommuniziere deine Bedürfnisse klar.",
        advice: "Setze gesunde Grenzen – deine Fürsorge ist wertvoll, aber erschöpfe dich nicht."
      },
      en: {
        theme: "Emotional depth and care define your love energy",
        currentEnergy: "Your empathy creates deep connections. Your home becomes a loving nest.",
        opportunities: "Family bonds grow stronger. Your intuition leads you to the right people.",
        challenges: "Mood swings could upset the harmony. Communicate your needs clearly.",
        advice: "Set healthy boundaries – your care is valuable, but don't exhaust yourself."
      },
      es: {
        theme: "La profundidad emocional y el cuidado definen tu vida amorosa",
        currentEnergy: "Tu empatía crea vínculos profundos. Tu hogar se convierte en un nido de amor.",
        opportunities: "Los lazos familiares se fortalecen. Tu intuición te guía hacia las personas adecuadas.",
        challenges: "Los altibajos de humor podrían alterar la armonía. Expresa tus necesidades con claridad.",
        advice: "Pon límites sanos: tu forma de cuidar es valiosa, pero no te agotes."
      },
      fr: {
        theme: "Profondeur émotionnelle et tendresse guident ta vie amoureuse",
        currentEnergy: "Ton empathie tisse des liens profonds. Ton foyer devient un véritable nid d'amour.",
        opportunities: "Les liens familiaux se resserrent. Ton intuition te guide vers les bonnes personnes.",
        challenges: "Tes sautes d'humeur pourraient troubler l'harmonie. Exprime clairement tes besoins.",
        advice: "Pose des limites saines – ta bienveillance est précieuse, mais ne t'épuise pas."
      },
      it: {
        theme: "Profondità emotiva e premura definiscono la tua vita sentimentale",
        currentEnergy: "La tua empatia crea legami profondi. La tua casa diventa un nido d'amore.",
        opportunities: "I legami familiari si rafforzano. La tua intuizione ti guida verso le persone giuste.",
        challenges: "Gli sbalzi d'umore potrebbero disturbare l'armonia. Comunica chiaramente i tuoi bisogni.",
        advice: "Stabilisci confini sani: la tua premura è preziosa, ma non esaurirti."
      },
      tr: {
        theme: "Aşk hayatında duygusal derinlik ve şefkat ön planda",
        currentEnergy: "Empatin derin bağlar kuruyor. Evin bir sevgi yuvasına dönüşüyor.",
        opportunities: "Aile bağların güçleniyor. Sezgilerin seni doğru insanlara yönlendiriyor.",
        challenges: "Ani duygu değişimleri uyumu bozabilir. İhtiyaçlarını açıkça dile getir.",
        advice: "Sağlıklı sınırlar koy – şefkatin çok değerli ama kendini tüketme."
      }
    },
    leo: {
      de: {
        theme: "Großzügigkeit und Wärme strahlen durch deine Liebesenergie",
        currentEnergy: "Deine strahlende Präsenz zieht Bewunderung an. Du liebst es, deinen Partner zu verwöhnen.",
        opportunities: "Romantische Gesten werden erwidert. Deine Kreativität belebt die Beziehung.",
        challenges: "Der Wunsch nach Anerkennung könnte zu Konflikten führen. Teile das Rampenlicht.",
        advice: "Höre auch auf die Bedürfnisse anderer – wahre Liebe ist ein Geben und Nehmen."
      },
      en: {
        theme: "Generosity and warmth radiate through your love energy",
        currentEnergy: "Your radiant presence attracts admiration. You love to pamper your partner.",
        opportunities: "Romantic gestures are returned. Your creativity keeps the relationship lively.",
        challenges: "Your need for recognition could cause friction. Share the spotlight.",
        advice: "Listen to your partner's needs too – true love is about giving and receiving."
      },
      es: {
        theme: "La generosidad y la calidez irradian de tu vida amorosa",
        currentEnergy: "Tu presencia radiante despierta admiración. Te encanta mimar a tu pareja.",
        opportunities: "Tus gestos románticos son correspondidos. Tu creatividad le da vida a la relación.",
        challenges: "Tu deseo de reconocimiento podría causar conflictos. Comparte el protagonismo.",
        advice: "Escucha también las necesidades de los demás: el amor verdadero consiste en dar y recibir."
      },
      fr: {
        theme: "Générosité et chaleur illuminent ta vie amoureuse",
        currentEnergy: "Ta présence solaire suscite l'admiration. Tu adores choyer l'être aimé.",
        opportunities: "Tes gestes romantiques trouvent un bel écho. Ta créativité ravive la relation.",
        challenges: "Ton besoin de reconnaissance pourrait créer des tensions. Partage la lumière des projecteurs.",
        advice: "Écoute aussi les besoins des autres – le vrai amour est un échange."
      },
      it: {
        theme: "Generosità e calore illuminano la tua vita sentimentale",
        currentEnergy: "La tua presenza radiosa suscita ammirazione. Ami viziare il tuo partner.",
        opportunities: "I gesti romantici vengono ricambiati. La tua creatività ravviva la relazione.",
        challenges: "Il bisogno di riconoscimento potrebbe creare conflitti. Condividi i riflettori.",
        advice: "Ascolta anche i bisogni degli altri – il vero amore è dare e ricevere."
      },
      tr: {
        theme: "Cömertliğin ve sıcaklığın aşk hayatına yansıyor",
        currentEnergy: "Işıltın hayranlık topluyor. Partnerini şımartmaya bayılıyorsun.",
        opportunities: "Romantik jestlerin karşılık buluyor. Yaratıcılığın ilişkine renk katıyor.",
        challenges: "Takdir görme isteği tartışmalara yol açabilir. Sahneyi paylaşmayı dene.",
        advice: "Karşındakinin ihtiyaçlarını da dinle – gerçek sevgi hem vermek hem almaktır."
      }
    },
    virgo: {
      de: {
        theme: "Hingabe und Achtsamkeit prägen deine Liebesenergie",
        currentEnergy: "Deine aufmerksame Art zeigt sich in kleinen Liebesdiensten. Du drückst Liebe durch Handlungen aus.",
        opportunities: "Praktische Unterstützung stärkt die Bindung. Deine Verlässlichkeit wird geschätzt.",
        challenges: "Übermäßige Kritik könnte verletzen. Akzeptiere Unvollkommenheit – auch deine eigene.",
        advice: "Lass auch mal Spontaneität zu – nicht alles muss perfekt geplant sein."
      },
      en: {
        theme: "Devotion and mindfulness shape your love energy",
        currentEnergy: "Your attentive nature shows in small acts of service. You express love through actions.",
        opportunities: "Practical support strengthens the bond. Your reliability is appreciated.",
        challenges: "Being overly critical could hurt. Accept imperfection – including your own.",
        advice: "Allow some spontaneity – not everything needs to be perfectly planned."
      },
      es: {
        theme: "La entrega y la atención marcan tu vida amorosa",
        currentEnergy: "Tu carácter atento se nota en los pequeños gestos de ayuda. Demuestras tu amor con hechos.",
        opportunities: "El apoyo práctico refuerza el vínculo. Se valora que se pueda contar contigo.",
        challenges: "Criticar en exceso podría herir. Acepta la imperfección, también la tuya.",
        advice: "Da cabida a la espontaneidad: no hace falta planificarlo todo a la perfección."
      },
      fr: {
        theme: "Dévouement et attention marquent ta vie amoureuse",
        currentEnergy: "Ta nature attentionnée se révèle dans les petits gestes du quotidien. Tu exprimes ton amour par des actes.",
        opportunities: "Le soutien concret renforce votre lien. Ta fiabilité est appréciée.",
        challenges: "Un excès de critique pourrait blesser. Accepte l'imperfection – y compris la tienne.",
        advice: "Laisse place à la spontanéité – tout n'a pas besoin d'être parfaitement planifié."
      },
      it: {
        theme: "Dedizione e attenzione plasmano la tua vita sentimentale",
        currentEnergy: "La tua natura premurosa si vede nei piccoli gesti di aiuto. Esprimi l'amore con i fatti.",
        opportunities: "Il sostegno concreto rafforza il legame. La tua affidabilità è apprezzata.",
        challenges: "Un eccesso di critica potrebbe ferire. Accetta l'imperfezione, anche la tua.",
        advice: "Lascia spazio alla spontaneità – non tutto deve essere perfettamente pianificato."
      },
      tr: {
        theme: "Aşk hayatında bağlılık ve özen ön planda",
        currentEnergy: "Özenli yapın küçük iyiliklerde kendini gösteriyor. Sevgini sözden çok davranışlarınla ifade ediyorsun.",
        opportunities: "Pratik destek bağınızı güçlendiriyor. Güvenilirliğin takdir görüyor.",
        challenges: "Aşırı eleştirellik karşındakini incitebilir. Kusurları kabullen – kendi kusurlarını da.",
        advice: "Biraz kendiliğindenliğe yer aç – her şeyin kusursuz planlanması gerekmiyor."
      }
    },
    libra: {
      de: {
        theme: "Harmonie und Schönheit bestimmen deine Liebesenergie",
        currentEnergy: "Dein Charme und Diplomatie schaffen romantische Momente. Du strebst nach Gleichgewicht in Beziehungen.",
        opportunities: "Partnerschaften blühen auf. Dein Sinn für Ästhetik bereichert das gemeinsame Leben.",
        challenges: "Der Wunsch, es allen recht zu machen, könnte dich erschöpfen. Stehe zu deinen eigenen Bedürfnissen.",
        advice: "Konflikte gehören zur Liebe – meide sie nicht, sondern löse sie konstruktiv."
      },
      en: {
        theme: "Harmony and beauty define your love energy",
        currentEnergy: "Your charm and diplomacy create romantic moments. You strive for balance in relationships.",
        opportunities: "Partnerships flourish. Your eye for beauty enriches your life together.",
        challenges: "The desire to please everyone could exhaust you. Stand up for your own needs.",
        advice: "Conflicts are part of love – don't avoid them, resolve them constructively."
      },
      es: {
        theme: "La armonía y la belleza definen tu vida amorosa",
        currentEnergy: "Tu encanto y tu diplomacia crean momentos románticos. En las relaciones buscas el equilibrio.",
        opportunities: "La vida en pareja florece. Tu sentido estético enriquece la vida en común.",
        challenges: "Querer complacer a todo el mundo podría agotarte. Defiende tus propias necesidades.",
        advice: "Los conflictos forman parte del amor: no los evites, resuélvelos de forma constructiva."
      },
      fr: {
        theme: "Harmonie et beauté guident ta vie amoureuse",
        currentEnergy: "Ton charme et ton sens de la diplomatie créent des moments romantiques. Tu recherches l'équilibre.",
        opportunities: "Tes relations s'épanouissent. Ton sens de l'esthétique embellit la vie à deux.",
        challenges: "Vouloir plaire à tout le monde pourrait t'épuiser. Fais aussi valoir tes propres besoins.",
        advice: "Les conflits font partie de l'amour – au lieu de les fuir, règle-les de façon constructive."
      },
      it: {
        theme: "Armonia e bellezza definiscono la tua vita sentimentale",
        currentEnergy: "Il tuo fascino e la tua diplomazia creano momenti romantici. Nelle relazioni cerchi l'equilibrio.",
        opportunities: "La vita di coppia fiorisce. Il tuo senso estetico arricchisce la quotidianità condivisa.",
        challenges: "Il desiderio di accontentare tutti potrebbe sfinirti. Difendi i tuoi bisogni.",
        advice: "I conflitti fanno parte dell'amore: non evitarli, risolvili in modo costruttivo."
      },
      tr: {
        theme: "Aşk hayatında uyum ve güzellik öne çıkıyor",
        currentEnergy: "Çekiciliğin ve diplomatik tavrın romantik anlar yaratıyor. İlişkilerinde denge arıyorsun.",
        opportunities: "Birliktelikler çiçek açıyor. Estetik zevkin ortak hayatı zenginleştiriyor.",
        challenges: "Herkesi memnun etme isteği seni yorabilir. Kendi ihtiyaçlarına da sahip çık.",
        advice: "Anlaşmazlıklar aşkın bir parçası – onlardan kaçma, yapıcı bir şekilde çöz."
      }
    },
    scorpio: {
      de: {
        theme: "Intensität und Transformation prägen deine Liebesenergie",
        currentEnergy: "Deine leidenschaftliche Natur schafft tiefe, transformierende Verbindungen. Du liebst ganz oder gar nicht.",
        opportunities: "Emotionale Heilung und tiefere Intimität sind möglich. Deine Treue ist unerschütterlich.",
        challenges: "Eifersucht und Kontrollbedürfnis könnten die Beziehung belasten. Vertraue mehr.",
        advice: "Lass vergangene Verletzungen los – Vergebung befreit dich für neue Liebe."
      },
      en: {
        theme: "Intensity and transformation shape your love energy",
        currentEnergy: "Your passionate nature creates deep, transformative connections. You love completely or not at all.",
        opportunities: "Emotional healing and deeper intimacy are possible. Your loyalty is unwavering.",
        challenges: "Jealousy and the need for control could strain the relationship. Try to trust more.",
        advice: "Let go of past hurts – forgiveness frees you for new love."
      },
      es: {
        theme: "La intensidad y la transformación marcan tu vida amorosa",
        currentEnergy: "Tu carácter apasionado crea vínculos profundos y transformadores. Cuando amas, lo haces por completo o no lo haces.",
        opportunities: "Es posible sanar heridas emocionales y alcanzar una intimidad más profunda. Tu lealtad es inquebrantable.",
        challenges: "Los celos y el afán de control podrían tensar la relación. Confía más.",
        advice: "Suelta las heridas del pasado: el perdón te deja libre para un nuevo amor."
      },
      fr: {
        theme: "Intensité et transformation animent ta vie amoureuse",
        currentEnergy: "Ta nature passionnée crée des liens profonds qui te transforment. Avec toi, c'est tout ou rien.",
        opportunities: "Une guérison émotionnelle et une intimité profonde deviennent possibles. Ta loyauté est inébranlable.",
        challenges: "La jalousie et le besoin de contrôle pourraient peser sur ta relation. Accorde davantage ta confiance.",
        advice: "Laisse partir les blessures du passé – le pardon te rend libre pour un nouvel amour."
      },
      it: {
        theme: "Intensità e trasformazione plasmano la tua vita sentimentale",
        currentEnergy: "La tua natura passionale crea legami profondi e trasformativi. Ami fino in fondo o per niente.",
        opportunities: "Guarigione emotiva e intimità più profonda sono possibili. La tua lealtà è incrollabile.",
        challenges: "Gelosia e bisogno di controllo potrebbero pesare sulla relazione. Fidati di più.",
        advice: "Lascia andare le ferite del passato: il perdono ti rende libero per un nuovo amore."
      },
      tr: {
        theme: "Aşk hayatında yoğunluk ve dönüşüm ön planda",
        currentEnergy: "Tutkulu doğan derin ve dönüştürücü bağlar kuruyor. Ya bütün kalbinle seviyorsun ya da hiç.",
        opportunities: "Duygusal yaraların iyileşmesi ve derin bir yakınlık mümkün. Sadakatin sarsılmaz.",
        challenges: "Kıskançlık ve kontrol ihtiyacı ilişkini zorlayabilir. Biraz daha güvenmeyi dene.",
        advice: "Geçmişin yaralarını bırak – affetmek, yeni bir aşka yer açar."
      }
    },
    sagittarius: {
      de: {
        theme: "Abenteuer und Freiheit bestimmen deine Liebesenergie",
        currentEnergy: "Dein optimistischer Geist macht dich zu einem aufregenden Partner. Du suchst nach Wachstum in der Liebe.",
        opportunities: "Gemeinsame Abenteuer stärken die Bindung. Deine Ehrlichkeit wird geschätzt.",
        challenges: "Bindungsangst könnte Partner verunsichern. Finde Balance zwischen Freiheit und Verbindlichkeit.",
        advice: "Wahre Freiheit kann auch in einer festen Beziehung existieren – es kommt auf den Partner an."
      },
      en: {
        theme: "Adventure and freedom define your love energy",
        currentEnergy: "Your optimistic spirit makes you an exciting partner. You seek growth in love.",
        opportunities: "Shared adventures strengthen the bond. Your honesty is appreciated.",
        challenges: "Fear of commitment could unsettle partners. Find a balance between freedom and commitment.",
        advice: "True freedom can exist within a committed relationship – it all depends on the partner."
      },
      es: {
        theme: "La aventura y la libertad definen tu vida amorosa",
        currentEnergy: "Tu espíritu optimista hace que compartir la vida contigo sea emocionante. En el amor buscas crecer.",
        opportunities: "Las aventuras compartidas fortalecen el vínculo. Se valora tu sinceridad.",
        challenges: "El miedo al compromiso podría inquietar a tu pareja. Busca el equilibrio entre libertad y compromiso.",
        advice: "La verdadera libertad también cabe en una relación comprometida: depende de la pareja."
      },
      fr: {
        theme: "Aventure et liberté rythment ta vie amoureuse",
        currentEnergy: "Ton optimisme rend la vie à deux passionnante. En amour, tu as besoin de grandir.",
        opportunities: "Les aventures partagées renforcent votre lien. Ton honnêteté est appréciée.",
        challenges: "Ta peur de l'engagement pourrait inquiéter l'autre. Trouve le juste équilibre.",
        advice: "La vraie liberté peut exister dans une relation engagée – tout dépend de la personne avec qui tu la vis."
      },
      it: {
        theme: "Avventura e libertà definiscono la tua vita sentimentale",
        currentEnergy: "Il tuo spirito ottimista ti rende un partner entusiasmante. In amore cerchi la crescita.",
        opportunities: "Le avventure condivise rafforzano il legame. La tua onestà è apprezzata.",
        challenges: "La paura di impegnarti potrebbe turbare il partner. Trova un equilibrio tra libertà e impegno.",
        advice: "La vera libertà può esistere anche in una relazione stabile: dipende dalla persona che hai accanto."
      },
      tr: {
        theme: "Aşk hayatında macera ve özgürlük öne çıkıyor",
        currentEnergy: "İyimser ruhun seni heyecan verici bir partner yapıyor. Aşkta da büyümek ve gelişmek istiyorsun.",
        opportunities: "Birlikte yaşanan maceralar bağınızı güçlendiriyor. Dürüstlüğün takdir görüyor.",
        challenges: "Bağlanma korkun partnerini tedirgin edebilir. Özgürlük ile bağlılık arasında bir denge bul.",
        advice: "Gerçek özgürlük bağlı bir ilişkide de mümkün – her şey doğru partnere bağlı."
      }
    },
    capricorn: {
      de: {
        theme: "Stabilität und Engagement prägen deine Liebesenergie",
        currentEnergy: "Deine verlässliche Natur schafft sichere Beziehungen. Du zeigst Liebe durch Taten.",
        opportunities: "Langfristige Partnerschaften gedeihen. Deine Loyalität wird mit Beständigkeit belohnt.",
        challenges: "Zu viel Fokus auf Arbeit könnte die Beziehung vernachlässigen. Setze Prioritäten.",
        advice: "Zeige deine weiche Seite – emotionale Öffnung stärkt die Intimität."
      },
      en: {
        theme: "Stability and commitment shape your love energy",
        currentEnergy: "Your reliable nature creates secure relationships. You show love through actions.",
        opportunities: "Long-term partnerships thrive. Your loyalty is returned in kind.",
        challenges: "Focusing too much on work could mean neglecting your relationship. Set priorities.",
        advice: "Show your soft side – opening up emotionally deepens intimacy."
      },
      es: {
        theme: "La estabilidad y el compromiso marcan tu vida amorosa",
        currentEnergy: "Tu fiabilidad crea relaciones seguras. Demuestras tu amor con hechos.",
        opportunities: "Las relaciones duraderas prosperan. Tu lealtad se ve correspondida con constancia.",
        challenges: "Centrarte demasiado en el trabajo podría hacerte descuidar la relación. Fija prioridades.",
        advice: "Muestra tu lado más tierno: abrirte emocionalmente fortalece la intimidad."
      },
      fr: {
        theme: "Stabilité et engagement guident ta vie amoureuse",
        currentEnergy: "Ta fiabilité rend tes relations sûres. Tu prouves ton amour par des actes.",
        opportunities: "Les relations durables s'épanouissent. Ta loyauté est récompensée.",
        challenges: "À trop te concentrer sur le travail, tu risques de négliger ta relation. Fixe tes priorités.",
        advice: "Montre ton côté doux – l'ouverture émotionnelle renforce l'intimité."
      },
      it: {
        theme: "Stabilità e impegno plasmano la tua vita sentimentale",
        currentEnergy: "La tua natura affidabile crea relazioni sicure. Dimostri l'amore con i fatti.",
        opportunities: "Le relazioni di lunga durata prosperano. La tua lealtà viene ricambiata con costanza.",
        challenges: "Concentrarti troppo sul lavoro potrebbe farti trascurare la relazione. Stabilisci delle priorità.",
        advice: "Mostra il tuo lato più tenero: l'apertura emotiva rafforza l'intimità."
      },
      tr: {
        theme: "Aşk hayatında istikrar ve bağlılık ön planda",
        currentEnergy: "Güvenilir yapın sağlam ilişkiler kuruyor. Sevgini davranışlarınla gösteriyorsun.",
        opportunities: "Uzun soluklu birliktelikler gelişiyor. Sadakatin karşılıksız kalmıyor.",
        challenges: "İşe fazla odaklanmak ilişkini ihmal etmene yol açabilir. Önceliklerini belirle.",
        advice: "Yumuşak yanını göster – duygusal olarak açılmak yakınlığı güçlendirir."
      }
    },
    aquarius: {
      de: {
        theme: "Freiheit und Einzigartigkeit bestimmen deine Liebesenergie",
        currentEnergy: "Dein unkonventioneller Ansatz macht Beziehungen einzigartig. Du schätzt geistige Verbindung.",
        opportunities: "Freundschaftsbasierte Liebe gedeiht. Deine Originalität wird bewundert.",
        challenges: "Emotionale Distanz könnte Partner verunsichern. Zeige deine Gefühle offener.",
        advice: "Lass auch tiefe emotionale Verbindung zu – Intimität ist mehr als geistiger Austausch."
      },
      en: {
        theme: "Freedom and uniqueness define your love energy",
        currentEnergy: "Your unconventional approach makes relationships unique. You value an intellectual connection.",
        opportunities: "Love that grows out of friendship thrives. Your originality is admired.",
        challenges: "Emotional distance could unsettle partners. Show your feelings more openly.",
        advice: "Allow deep emotional connection too – intimacy is more than a meeting of minds."
      },
      es: {
        theme: "La libertad y la singularidad definen tu vida amorosa",
        currentEnergy: "Tu manera poco convencional de vivir el amor hace únicas tus relaciones. Valoras la conexión intelectual.",
        opportunities: "El amor que nace de la amistad prospera. Tu originalidad despierta admiración.",
        challenges: "La distancia emocional podría inquietar a tu pareja. Muestra tus sentimientos abiertamente.",
        advice: "Permítete también una conexión emocional profunda: la intimidad es más que un intercambio de ideas."
      },
      fr: {
        theme: "Liberté et singularité marquent ta vie amoureuse",
        currentEnergy: "Ton approche hors des sentiers battus rend tes relations uniques. Tu accordes une grande valeur à la complicité intellectuelle.",
        opportunities: "L'amour né de l'amitié s'épanouit. Ton originalité séduit.",
        challenges: "Ta distance émotionnelle pourrait déstabiliser l'autre. Montre tes sentiments.",
        advice: "Autorise-toi aussi un lien émotionnel profond – l'intimité va au-delà de l'échange d'idées."
      },
      it: {
        theme: "Libertà e unicità definiscono la tua vita sentimentale",
        currentEnergy: "Il tuo approccio fuori dagli schemi rende uniche le tue relazioni. Apprezzi l'intesa mentale.",
        opportunities: "L'amore che nasce dall'amicizia prospera. La tua originalità è ammirata.",
        challenges: "Il tuo distacco emotivo potrebbe turbare il partner. Mostra i tuoi sentimenti più apertamente.",
        advice: "Concediti anche legami emotivi profondi: l'intimità è più di un'intesa mentale."
      },
      tr: {
        theme: "Aşk hayatında özgürlük ve özgünlük öne çıkıyor",
        currentEnergy: "Alışılmadık yaklaşımın ilişkilerini benzersiz kılıyor. Zihinsel bağa önem veriyorsun.",
        opportunities: "Arkadaşlık üzerine kurulu bir aşk gelişebilir. Özgünlüğün hayranlık uyandırıyor.",
        challenges: "Duygusal mesafen partnerini tedirgin edebilir. Duygularını daha açık göster.",
        advice: "Derin bir duygusal bağa da izin ver – yakınlık, zihinsel uyumdan fazlasıdır."
      }
    },
    pisces: {
      de: {
        theme: "Romantik und Einfühlungsvermögen prägen deine Liebesenergie",
        currentEnergy: "Deine träumerische Natur schafft magische Momente. Du fühlst die Emotionen deines Partners tief.",
        opportunities: "Spirituelle Verbindungen vertiefen sich. Deine bedingungslose Liebe heilt.",
        challenges: "Überidealiserung könnte zur Enttäuschung führen. Sieh den Partner realistisch.",
        advice: "Schütze dich vor emotionaler Erschöpfung – gesunde Grenzen sind Liebe zu dir selbst."
      },
      en: {
        theme: "Romance and empathy shape your love energy",
        currentEnergy: "Your dreamy nature creates magical moments. You feel your partner's emotions deeply.",
        opportunities: "Spiritual connections deepen. Your unconditional love heals.",
        challenges: "Idealizing your partner could lead to disappointment. Try to see them as they really are.",
        advice: "Protect yourself from emotional exhaustion – healthy boundaries are self-love."
      },
      es: {
        theme: "El romanticismo y la empatía marcan tu vida amorosa",
        currentEnergy: "Tu lado soñador crea momentos mágicos. Sientes profundamente las emociones de tu pareja.",
        opportunities: "Los vínculos espirituales se hacen más profundos. Tu amor incondicional reconforta.",
        challenges: "Idealizar en exceso podría llevarte a la decepción. Mira a tu pareja con realismo.",
        advice: "Protégete del agotamiento emocional: poner límites sanos también es quererte."
      },
      fr: {
        theme: "Romantisme et empathie colorent ta vie amoureuse",
        currentEnergy: "Ta nature rêveuse crée des moments magiques. Tu ressens profondément les émotions de l'être aimé.",
        opportunities: "Les liens spirituels s'approfondissent. Ton amour inconditionnel a un pouvoir réparateur.",
        challenges: "Trop idéaliser l'autre pourrait mener à la déception. Regarde l'être aimé avec réalisme.",
        advice: "Protège-toi de l'épuisement émotionnel – poser des limites saines, c'est aussi s'aimer soi-même."
      },
      it: {
        theme: "Romanticismo ed empatia plasmano la tua vita sentimentale",
        currentEnergy: "La tua natura sognatrice crea momenti magici. Senti profondamente le emozioni del tuo partner.",
        opportunities: "I legami spirituali si approfondiscono. Il tuo amore incondizionato guarisce.",
        challenges: "Idealizzare troppo potrebbe portarti alla delusione. Guarda il partner in modo realistico.",
        advice: "Proteggiti dall'esaurimento emotivo: i confini sani sono una forma di amore per te stesso."
      },
      tr: {
        theme: "Aşk hayatında romantizm ve empati ön planda",
        currentEnergy: "Hayalperest doğan büyülü anlar yaratıyor. Partnerinin duygularını derinden hissediyorsun.",
        opportunities: "Ruhsal bağlar derinleşiyor. Koşulsuz sevgin iyileştirici bir etki yaratıyor.",
        challenges: "Aşırı idealleştirmek hayal kırıklığına yol açabilir. Partnerini olduğu gibi gör.",
        advice: "Kendini duygusal tükenmişlikten koru – sağlıklı sınırlar da kendini sevmenin bir parçası."
      }
    }
  },
  career: {
    aries: {
      de: {
        theme: "Führungsstärke und Initiative prägen deine Karriereenergie",
        currentEnergy: "Dein Pioniergeist öffnet neue berufliche Wege. Du bist bereit, Risiken einzugehen.",
        opportunities: "Führungspositionen winken. Deine Durchsetzungskraft wird belohnt.",
        challenges: "Impulsivität könnte zu Konflikten mit Kollegen führen. Übe diplomatische Kommunikation.",
        advice: "Plane langfristig – spontane Entscheidungen sind nicht immer die besten im Beruf."
      },
      en: {
        theme: "Leadership and initiative shape your career energy",
        currentEnergy: "Your pioneering spirit opens new professional paths. You're ready to take risks.",
        opportunities: "Leadership roles beckon. Your assertiveness pays off.",
        challenges: "Impulsivity could lead to conflicts with colleagues. Practice diplomatic communication.",
        advice: "Plan for the long term – snap decisions aren't always best in business."
      },
      es: {
        theme: "El liderazgo y la iniciativa marcan tu vida profesional",
        currentEnergy: "Tu espíritu pionero abre nuevos caminos profesionales. Te sientes con ganas de asumir riesgos.",
        opportunities: "Se abren posibilidades de asumir puestos de responsabilidad. Tu determinación tiene recompensa.",
        challenges: "La impulsividad podría causar roces con tus compañeros de trabajo. Cuida la diplomacia al comunicarte.",
        advice: "Planifica a largo plazo: en el trabajo, las decisiones espontáneas no siempre son las mejores."
      },
      fr: {
        theme: "Leadership et initiative marquent ta vie professionnelle",
        currentEnergy: "Ton esprit pionnier t'ouvre de nouvelles voies professionnelles. Tu oses prendre des risques.",
        opportunities: "Des postes à responsabilités t'attendent. Ton assurance est récompensée.",
        challenges: "Ton impulsivité pourrait créer des conflits. Mise sur une communication diplomatique.",
        advice: "Pense sur le long terme – les décisions spontanées ne sont pas toujours les meilleures."
      },
      it: {
        theme: "Leadership e iniziativa plasmano la tua vita professionale",
        currentEnergy: "Il tuo spirito pionieristico apre nuove strade professionali. Sei pronto a correre rischi.",
        opportunities: "Ti aspettano ruoli di responsabilità. La tua determinazione viene premiata.",
        challenges: "L'impulsività potrebbe creare attriti con i colleghi. Comunica con più diplomazia.",
        advice: "Pianifica a lungo termine: negli affari le decisioni impulsive non sono sempre le migliori."
      },
      tr: {
        theme: "Kariyerinde liderlik ve inisiyatif öne çıkıyor",
        currentEnergy: "Öncü ruhun iş hayatında yeni yollar açıyor. Risk almaya hazırsın.",
        opportunities: "Liderlik rolleri seni bekliyor olabilir. Kararlılığın karşılık buluyor.",
        challenges: "Düşünmeden hareket etmek iş arkadaşlarınla sürtüşmeye yol açabilir. Diplomatik bir dil kullan.",
        advice: "Uzun vadeli planla – anlık kararlar iş hayatında her zaman en iyisi olmayabilir."
      }
    },
    taurus: {
      de: {
        theme: "Beständigkeit und Qualität bestimmen deine Karriereenergie",
        currentEnergy: "Deine Ausdauer führt zu nachhaltigem Erfolg. Du baust solide Fundamente.",
        opportunities: "Finanzielle Stabilität winkt. Deine Verlässlichkeit wird geschätzt.",
        challenges: "Widerstand gegen Veränderung könnte dich zurückhalten. Sei offen für Neues.",
        advice: "Diversifiziere deine Fähigkeiten – Anpassungsfähigkeit sichert langfristigen Erfolg."
      },
      en: {
        theme: "Consistency and quality define your career energy",
        currentEnergy: "Your perseverance leads to sustainable success. You build solid foundations.",
        opportunities: "Financial stability beckons. Your reliability is appreciated.",
        challenges: "Resistance to change could hold you back. Stay open to new ideas.",
        advice: "Broaden your skill set – adaptability supports long-term success."
      },
      es: {
        theme: "La constancia y la calidad definen tu vida profesional",
        currentEnergy: "Tu perseverancia conduce a un éxito duradero. Construyes bases sólidas.",
        opportunities: "La estabilidad económica está a tu alcance. Se valora tu fiabilidad.",
        challenges: "La resistencia al cambio podría frenarte. Ábrete a lo nuevo.",
        advice: "Amplía tus habilidades: saber adaptarte asegura el éxito a largo plazo."
      },
      fr: {
        theme: "Constance et qualité guident ta vie professionnelle",
        currentEnergy: "Ta persévérance mène à un succès durable. Tu bâtis des fondations solides.",
        opportunities: "Une stabilité financière se profile. Ta fiabilité est appréciée.",
        challenges: "Ta résistance au changement pourrait te freiner. Ouvre-toi à la nouveauté.",
        advice: "Diversifie tes compétences – savoir t'adapter garantit ta réussite sur le long terme."
      },
      it: {
        theme: "Costanza e qualità definiscono la tua vita professionale",
        currentEnergy: "La tua perseveranza porta a un successo duraturo. Costruisci basi solide.",
        opportunities: "La stabilità finanziaria ti aspetta. La tua affidabilità è apprezzata.",
        challenges: "La resistenza al cambiamento potrebbe frenarti. Sii aperto alle novità.",
        advice: "Amplia le tue competenze: l'adattabilità garantisce il successo a lungo termine."
      },
      tr: {
        theme: "Kariyerinde istikrar ve kalite ön planda",
        currentEnergy: "Azmin seni kalıcı bir başarıya taşıyor. Sağlam temeller atıyorsun.",
        opportunities: "Maddi istikrar ufukta görünüyor. Güvenilirliğin takdir görüyor.",
        challenges: "Değişime direnmek seni geride tutabilir. Yeniliklere açık ol.",
        advice: "Becerilerini çeşitlendir – uyum sağlayabilmek, uzun vadeli başarının en sağlam dayanağıdır."
      }
    },
    gemini: {
      de: {
        theme: "Vielseitigkeit und Kommunikation prägen deine Karriereenergie",
        currentEnergy: "Deine Anpassungsfähigkeit macht dich wertvoll in wechselnden Umgebungen.",
        opportunities: "Networking bringt neue Möglichkeiten. Deine Ideen werden gehört.",
        challenges: "Zu viele Projekte gleichzeitig könnten dich überfordern. Fokussiere dich.",
        advice: "Bringe Projekte zu Ende – Durchhaltevermögen ist genauso wichtig wie Kreativität."
      },
      en: {
        theme: "Versatility and communication shape your career energy",
        currentEnergy: "Your adaptability makes you valuable in changing environments.",
        opportunities: "Networking opens up new possibilities. Your ideas get heard.",
        challenges: "Too many projects at once could overwhelm you. Stay focused.",
        advice: "Finish what you start – follow-through matters as much as creativity."
      },
      es: {
        theme: "La versatilidad y la comunicación marcan tu vida profesional",
        currentEnergy: "Tu capacidad de adaptación es un gran valor en entornos cambiantes.",
        opportunities: "Ampliar tus contactos trae nuevas posibilidades. Tus ideas encuentran eco.",
        challenges: "Demasiados proyectos a la vez podrían abrumarte. Céntrate en lo esencial.",
        advice: "Termina lo que empiezas: la perseverancia es tan importante como la creatividad."
      },
      fr: {
        theme: "Polyvalence et communication animent ta vie professionnelle",
        currentEnergy: "Ta capacité d'adaptation fait de toi un atout précieux quand tout bouge autour de toi.",
        opportunities: "Ton réseau t'ouvre de nouvelles possibilités. Tes idées sont entendues.",
        challenges: "Mener trop de projets de front pourrait te submerger. Concentre-toi sur l'essentiel.",
        advice: "Va au bout de tes projets – la persévérance compte autant que la créativité."
      },
      it: {
        theme: "Versatilità e comunicazione plasmano la tua vita professionale",
        currentEnergy: "La tua adattabilità ti rende prezioso negli ambienti che cambiano.",
        opportunities: "Le nuove conoscenze aprono nuove possibilità. Le tue idee vengono ascoltate.",
        challenges: "Troppi progetti in contemporanea potrebbero sopraffarti. Concentrati.",
        advice: "Porta a termine i progetti – la perseveranza è importante quanto la creatività."
      },
      tr: {
        theme: "Kariyerinde çok yönlülük ve iletişim öne çıkıyor",
        currentEnergy: "Uyum sağlama becerin seni değişken ortamlarda değerli kılıyor.",
        opportunities: "Yeni bağlantılar kurmak yeni olanaklar getiriyor. Fikirlerin duyuluyor.",
        challenges: "Aynı anda çok fazla proje seni bunaltabilir. Odaklan.",
        advice: "Başladığın işleri bitir – sebat, yaratıcılık kadar önemli."
      }
    },
    cancer: {
      de: {
        theme: "Fürsorge und Intuition bestimmen deine Karriereenergie",
        currentEnergy: "Dein einfühlsamer Führungsstil schafft loyale Teams. Du spürst Markttrends.",
        opportunities: "Betreuende Berufe gedeihen. Deine emotionale Intelligenz ist gefragt.",
        challenges: "Überempfindlichkeit gegenüber Kritik könnte hinderlich sein. Trenne Persönliches von Beruflichem.",
        advice: "Nutze deine Intuition strategisch – sie ist ein wertvolles Geschäftswerkzeug."
      },
      en: {
        theme: "Nurturing and intuition define your career energy",
        currentEnergy: "Your empathetic leadership style creates loyal teams. You have a feel for market trends.",
        opportunities: "Caring professions thrive. Your emotional intelligence is in demand.",
        challenges: "Being oversensitive to criticism could hold you back. Keep the personal and the professional separate.",
        advice: "Use your intuition strategically – it's a valuable business tool."
      },
      es: {
        theme: "El cuidado y la intuición definen tu vida profesional",
        currentEnergy: "Tu forma empática de liderar crea equipos leales. Captas las tendencias del mercado.",
        opportunities: "Las profesiones de cuidado prosperan. Tu inteligencia emocional está muy solicitada.",
        challenges: "Tomarte las críticas demasiado a pecho podría ser un obstáculo. Separa lo personal de lo profesional.",
        advice: "Usa tu intuición con estrategia: es una herramienta profesional muy valiosa."
      },
      fr: {
        theme: "Bienveillance et intuition guident ta vie professionnelle",
        currentEnergy: "Ton leadership empathique fédère des équipes fidèles. Tu sens venir les tendances.",
        opportunities: "Les métiers du soin et de l'accompagnement ont le vent en poupe. Ton intelligence émotionnelle est recherchée.",
        challenges: "Ta sensibilité à la critique pourrait te freiner. Fais la part des choses entre le personnel et le professionnel.",
        advice: "Mets ton intuition au service de ta stratégie – c'est un outil précieux en affaires."
      },
      it: {
        theme: "Premura e intuizione definiscono la tua vita professionale",
        currentEnergy: "Il tuo stile di guida empatico crea squadre leali. Percepisci in anticipo le tendenze del mercato.",
        opportunities: "Le professioni di cura prosperano. La tua intelligenza emotiva è molto richiesta.",
        challenges: "L'ipersensibilità alle critiche potrebbe ostacolarti. Separa la sfera personale da quella professionale.",
        advice: "Usa la tua intuizione in modo strategico: negli affari è uno strumento prezioso."
      },
      tr: {
        theme: "Kariyerinde şefkat ve sezgi ön planda",
        currentEnergy: "Empatik liderlik tarzın sana sadık bir ekip kazandırıyor. Piyasanın nabzını sezgilerinle tutuyorsun.",
        opportunities: "Bakım ve destek odaklı meslekler öne çıkıyor. Duygusal zekâna ihtiyaç duyuluyor.",
        challenges: "Eleştiriye fazla duyarlı olmak önünü kesebilir. Kişisel olanla mesleki olanı ayır.",
        advice: "Sezgilerini stratejik olarak kullan – iş hayatında çok değerli bir araç."
      }
    },
    leo: {
      de: {
        theme: "Kreativität und Präsenz prägen deine Karriereenergie",
        currentEnergy: "Deine natürliche Ausstrahlung macht dich zum Mittelpunkt. Kreative Projekte gedeihen.",
        opportunities: "Öffentliche Auftritte bringen Anerkennung. Deine Vision inspiriert andere.",
        challenges: "Ego-Konflikte mit Autoritäten sind möglich. Lerne, auch mal zurückzutreten.",
        advice: "Fördere andere – wahre Führung zeigt sich im Erfolg des Teams."
      },
      en: {
        theme: "Creativity and presence shape your career energy",
        currentEnergy: "Your natural charisma makes you the center of attention. Creative projects thrive.",
        opportunities: "Public appearances bring recognition. Your vision inspires others.",
        challenges: "Ego clashes with superiors are possible. Learn to step back sometimes.",
        advice: "Help others shine – true leadership shows in the team's success."
      },
      es: {
        theme: "La creatividad y la presencia marcan tu vida profesional",
        currentEnergy: "Tu carisma natural te sitúa en el centro de atención. Los proyectos creativos prosperan.",
        opportunities: "Las apariciones en público te traen reconocimiento. Tu visión inspira a los demás.",
        challenges: "Pueden surgir choques de egos con tus superiores. Aprende a ceder de vez en cuando.",
        advice: "Impulsa a los demás: el verdadero liderazgo se nota en el éxito del equipo."
      },
      fr: {
        theme: "Créativité et prestance marquent ta vie professionnelle",
        currentEnergy: "Ton charisme naturel te place au centre de l'attention. Tes projets créatifs prospèrent.",
        opportunities: "Tes prises de parole en public t'apportent de la reconnaissance. Ta vision inspire les autres.",
        challenges: "Des conflits d'ego avec ta hiérarchie sont possibles. Apprends à t'effacer de temps en temps.",
        advice: "Mets les autres en avant – le vrai leadership se mesure à la réussite de l'équipe."
      },
      it: {
        theme: "Creatività e presenza plasmano la tua vita professionale",
        currentEnergy: "Il tuo carisma naturale ti mette al centro dell'attenzione. I progetti creativi prosperano.",
        opportunities: "Le apparizioni pubbliche portano riconoscimento. La tua visione ispira gli altri.",
        challenges: "Possibili scontri di ego con i superiori. Impara a fare un passo indietro.",
        advice: "Valorizza gli altri: la vera leadership si vede nel successo della squadra."
      },
      tr: {
        theme: "Kariyerinde yaratıcılık ve karizma öne çıkıyor",
        currentEnergy: "Doğal karizman seni ilgi odağı yapıyor. Yaratıcı projeler gelişiyor.",
        opportunities: "Topluluk önüne çıktığın anlar sana tanınırlık getiriyor. Vizyonun başkalarına ilham veriyor.",
        challenges: "Yöneticilerinle ego çatışmaları yaşanabilir. Gerektiğinde geri adım atmayı öğren.",
        advice: "Başkalarını da öne çıkar – gerçek liderlik ekibin başarısında görülür."
      }
    },
    virgo: {
      de: {
        theme: "Präzision und Analyse bestimmen deine Karriereenergie",
        currentEnergy: "Dein Auge für Details macht dich unverzichtbar. Systemoptimierung ist deine Stärke.",
        opportunities: "Spezialisierung bringt Anerkennung. Deine Genauigkeit wird geschätzt.",
        challenges: "Perfektionismus könnte zu Burnout führen. Setze realistische Standards.",
        advice: "Delegiere Aufgaben – du musst nicht alles selbst kontrollieren."
      },
      en: {
        theme: "Precision and analysis define your career energy",
        currentEnergy: "Your eye for detail makes you indispensable. Optimizing systems is your strength.",
        opportunities: "Specialization brings recognition. Your accuracy is appreciated.",
        challenges: "Perfectionism could lead to burnout. Set realistic standards.",
        advice: "Delegate tasks – you don't have to control everything yourself."
      },
      es: {
        theme: "La precisión y el análisis definen tu vida profesional",
        currentEnergy: "Tu ojo para el detalle te vuelve imprescindible. Optimizar procesos es tu fuerte.",
        opportunities: "Especializarte te trae reconocimiento. Se valora tu precisión.",
        challenges: "El perfeccionismo podría llevarte al agotamiento. Fíjate exigencias realistas.",
        advice: "Delega tareas: no tienes por qué controlarlo todo tú."
      },
      fr: {
        theme: "Précision et analyse guident ta vie professionnelle",
        currentEnergy: "Ton souci du détail te rend indispensable. Optimiser les processus, c'est ta force.",
        opportunities: "Te spécialiser t'apporte de la reconnaissance. Ta précision est appréciée.",
        challenges: "Le perfectionnisme pourrait te mener au burn-out. Fixe-toi des exigences réalistes.",
        advice: "Délègue certaines tâches – tu n'as pas besoin de tout contrôler toi-même."
      },
      it: {
        theme: "Precisione e analisi definiscono la tua vita professionale",
        currentEnergy: "Il tuo occhio per i dettagli ti rende indispensabile. Migliorare i processi è il tuo punto di forza.",
        opportunities: "La specializzazione porta riconoscimento. La tua precisione è apprezzata.",
        challenges: "Il perfezionismo potrebbe portare al burnout. Stabilisci standard realistici.",
        advice: "Delega: non devi controllare tutto da solo."
      },
      tr: {
        theme: "Kariyerinde titizlik ve analiz ön planda",
        currentEnergy: "Ayrıntılara gösterdiğin özen seni vazgeçilmez kılıyor. Süreçleri iyileştirmek senin güçlü yanın.",
        opportunities: "Uzmanlaşmak sana tanınırlık getiriyor. Titizliğin takdir görüyor.",
        challenges: "Mükemmeliyetçilik tükenmişliğe yol açabilir. Gerçekçi hedefler koy.",
        advice: "Görev dağıt – her şeyi kendin kontrol etmek zorunda değilsin."
      }
    },
    libra: {
      de: {
        theme: "Zusammenarbeit und Ästhetik prägen deine Karriereenergie",
        currentEnergy: "Deine diplomatischen Fähigkeiten machen dich zum idealen Mediator. Partnerschaften gedeihen.",
        opportunities: "Kreative Branchen rufen. Dein Sinn für Balance wird geschätzt.",
        challenges: "Unentschlossenheit könnte Projekte verzögern. Triff zeitnahe Entscheidungen.",
        advice: "Stehe zu deinen Entscheidungen – nicht jeder wird immer zufrieden sein."
      },
      en: {
        theme: "Collaboration and aesthetics shape your career energy",
        currentEnergy: "Your diplomatic skills make you an ideal mediator. Partnerships thrive.",
        opportunities: "Creative industries call. Your sense of balance is appreciated.",
        challenges: "Indecisiveness could delay projects. Make timely decisions.",
        advice: "Stand by your decisions – not everyone will always be satisfied."
      },
      es: {
        theme: "La colaboración y la estética marcan tu vida profesional",
        currentEnergy: "Tu talento diplomático te convierte en la persona ideal para mediar. Las colaboraciones prosperan.",
        opportunities: "Los sectores creativos te llaman. Se valora tu sentido del equilibrio.",
        challenges: "La indecisión podría retrasar proyectos. Decide a tiempo.",
        advice: "Mantente firme en tus decisiones: nunca vas a contentar a todo el mundo."
      },
      fr: {
        theme: "Coopération et sens esthétique marquent ta vie professionnelle",
        currentEnergy: "Tes talents de diplomate font merveille pour apaiser les tensions. Tes partenariats prospèrent.",
        opportunities: "Les secteurs créatifs t'appellent. Ton sens de l'équilibre est apprécié.",
        challenges: "Ton indécision pourrait retarder tes projets. Tranche en temps voulu.",
        advice: "Assume tes décisions – tout le monde ne sera pas toujours satisfait."
      },
      it: {
        theme: "Collaborazione ed estetica plasmano la tua vita professionale",
        currentEnergy: "Le tue doti diplomatiche fanno di te un mediatore ideale. Le collaborazioni prosperano.",
        opportunities: "Il settore creativo ti chiama. Il tuo senso dell'equilibrio è apprezzato.",
        challenges: "L'indecisione potrebbe ritardare i progetti. Prendi decisioni tempestive.",
        advice: "Resta fedele alle tue decisioni: non potrai mai accontentare tutti."
      },
      tr: {
        theme: "Kariyerinde işbirliği ve estetik öne çıkıyor",
        currentEnergy: "Diplomatik becerilerin seni ideal bir arabulucu yapıyor. Ortaklıklar gelişiyor.",
        opportunities: "Yaratıcı sektörler seni çağırıyor. Denge duygun takdir görüyor.",
        challenges: "Kararsızlık projeleri geciktirebilir. Kararlarını zamanında ver.",
        advice: "Kararlarının arkasında dur – herkesi her zaman memnun edemezsin."
      }
    },
    scorpio: {
      de: {
        theme: "Tiefgang und Strategie bestimmen deine Karriereenergie",
        currentEnergy: "Deine Fähigkeit, unter die Oberfläche zu blicken, bringt Durchbrüche. Du erkennst verborgene Potenziale.",
        opportunities: "Forschung und Transformation bringen Erfolg. Deine Beharrlichkeit zahlt sich aus.",
        challenges: "Kontrollbedürfnis könnte Teams belasten. Vertraue auch anderen.",
        advice: "Teile dein Wissen großzügig – Macht durch Wissen ist keine echte Stärke."
      },
      en: {
        theme: "Depth and strategy define your career energy",
        currentEnergy: "Your ability to see beneath the surface brings breakthroughs. You spot hidden potential.",
        opportunities: "Research and transformation bring success. Your persistence pays off.",
        challenges: "A need for control could weigh on your team. Learn to trust others too.",
        advice: "Share your knowledge generously – hoarding knowledge isn't true strength."
      },
      es: {
        theme: "La profundidad y la estrategia definen tu vida profesional",
        currentEnergy: "Tu capacidad de ver más allá de la superficie te permite avanzar. Reconoces el potencial oculto.",
        opportunities: "La investigación y los procesos de cambio traen éxito. Tu perseverancia da frutos.",
        challenges: "Tu afán de control podría sobrecargar al equipo. Confía también en los demás.",
        advice: "Comparte tus conocimientos con generosidad: guardarse el saber para tener poder no es verdadera fuerza."
      },
      fr: {
        theme: "Profondeur et stratégie guident ta vie professionnelle",
        currentEnergy: "Ta capacité à voir au-delà des apparences mène à de vraies percées. Tu repères les potentiels cachés.",
        opportunities: "La recherche et les projets de transformation te réussissent. Ta persévérance paie.",
        challenges: "Ton besoin de contrôle pourrait peser sur l'équipe. Fais aussi confiance aux autres.",
        advice: "Partage généreusement ton savoir – le garder pour soi afin d'asseoir son pouvoir n'est pas une vraie force."
      },
      it: {
        theme: "Profondità e strategia definiscono la tua vita professionale",
        currentEnergy: "La tua capacità di guardare sotto la superficie porta a nuove scoperte. Riconosci potenzialità nascoste.",
        opportunities: "Ricerca e trasformazione portano successo. La tua tenacia paga.",
        challenges: "Il bisogno di controllo potrebbe pesare sul team. Fidati anche degli altri.",
        advice: "Condividi con generosità ciò che sai: usare il sapere come potere non è vera forza."
      },
      tr: {
        theme: "Kariyerinde derinlik ve strateji ön planda",
        currentEnergy: "Yüzeyin altını görebilmen önemli atılımlar getiriyor. Gizli kalmış potansiyelleri fark ediyorsun.",
        opportunities: "Araştırma ve dönüşüm gerektiren işler başarı getiriyor. Azmin meyvesini veriyor.",
        challenges: "Kontrol ihtiyacın ekibini zorlayabilir. Başkalarına da güven.",
        advice: "Bilgini cömertçe paylaş – bilgiyi kendine saklayarak elde edilen güç gerçek güç değildir."
      }
    },
    sagittarius: {
      de: {
        theme: "Vision und Expansion prägen deine Karriereenergie",
        currentEnergy: "Dein globales Denken eröffnet internationale Möglichkeiten. Du inspirierst mit großen Ideen.",
        opportunities: "Bildung und Reisen fördern die Karriere. Dein Optimismus ist ansteckend.",
        challenges: "Übertreibung und mangelnde Details könnten Probleme verursachen. Sei realistisch.",
        advice: "Arbeite an der Umsetzung – große Visionen brauchen konkrete Schritte."
      },
      en: {
        theme: "Vision and expansion shape your career energy",
        currentEnergy: "Your global outlook opens up international opportunities. You inspire with big ideas.",
        opportunities: "Education and travel help your career move forward. Your optimism is contagious.",
        challenges: "Overreaching and overlooking details could cause problems. Be realistic.",
        advice: "Focus on execution – big visions need concrete steps."
      },
      es: {
        theme: "La visión y la expansión marcan tu vida profesional",
        currentEnergy: "Tu visión global abre oportunidades internacionales. Inspiras con grandes ideas.",
        opportunities: "La formación y los viajes impulsan tu carrera. Tu optimismo es contagioso.",
        challenges: "Exagerar o descuidar los detalles podría causar problemas. Sé realista.",
        advice: "Céntrate en llevar las ideas a la práctica: las grandes visiones necesitan pasos concretos."
      },
      fr: {
        theme: "Vision et expansion animent ta vie professionnelle",
        currentEnergy: "Ta vision globale t'ouvre des perspectives à l'international. Tu inspires par tes grandes idées.",
        opportunities: "Les formations et les voyages font avancer ta carrière. Ton optimisme est contagieux.",
        challenges: "Voir trop grand et négliger les détails pourrait poser problème. Reste réaliste.",
        advice: "Concentre-toi sur la mise en œuvre – les grandes visions ont besoin d'étapes concrètes."
      },
      it: {
        theme: "Visione ed espansione plasmano la tua vita professionale",
        currentEnergy: "La tua visione globale apre opportunità internazionali. Ispiri con le tue grandi idee.",
        opportunities: "Studio e viaggi fanno avanzare la tua carriera. Il tuo ottimismo è contagioso.",
        challenges: "Esagerazioni e poca attenzione ai dettagli potrebbero creare problemi. Sii realista.",
        advice: "Lavora sulla realizzazione: le grandi visioni hanno bisogno di passi concreti."
      },
      tr: {
        theme: "Kariyerinde vizyon ve büyüme öne çıkıyor",
        currentEnergy: "Geniş ufkun uluslararası fırsatlara kapı açıyor. Büyük fikirlerinle ilham veriyorsun.",
        opportunities: "Eğitim ve seyahat kariyerini ileri taşıyor. İyimserliğin bulaşıcı.",
        challenges: "Abartı ve ayrıntıları gözden kaçırmak sorun yaratabilir. Ayaklarını yere bas.",
        advice: "Uygulamaya odaklan – büyük vizyonlar somut adımlarla hayat bulur."
      }
    },
    capricorn: {
      de: {
        theme: "Ambition und Struktur bestimmen deine Karriereenergie",
        currentEnergy: "Dein langfristiges Denken bringt nachhaltige Erfolge. Du kletterst stetig die Karriereleiter hinauf.",
        opportunities: "Führungspositionen sind greifbar. Deine Disziplin wird belohnt.",
        challenges: "Workaholic-Tendenzen könnten Gesundheit und Beziehungen belasten. Setze Grenzen.",
        advice: "Feiere auch kleine Erfolge – der Weg ist genauso wichtig wie das Ziel."
      },
      en: {
        theme: "Ambition and structure define your career energy",
        currentEnergy: "Your long-term thinking brings sustainable success. You steadily climb the career ladder.",
        opportunities: "Leadership positions are within reach. Your discipline is rewarded.",
        challenges: "Workaholic tendencies could strain health and relationships. Set boundaries.",
        advice: "Celebrate small successes too – the journey is as important as the destination."
      },
      es: {
        theme: "La ambición y la estructura definen tu vida profesional",
        currentEnergy: "Tu visión a largo plazo trae un éxito duradero. Avanzas paso a paso en tu carrera.",
        opportunities: "Los puestos de responsabilidad están a tu alcance. Tu disciplina tiene recompensa.",
        challenges: "Tu tendencia a vivir para el trabajo podría afectar a tu salud y a tus relaciones. Pon límites.",
        advice: "Celebra también los pequeños logros: el camino es tan importante como la meta."
      },
      fr: {
        theme: "Ambition et structure guident ta vie professionnelle",
        currentEnergy: "Ta vision à long terme t'apporte un succès durable. Tu gravis les échelons pas à pas.",
        opportunities: "Les postes de direction sont à portée de main. Ta discipline est récompensée.",
        challenges: "Le surmenage pourrait nuire à ta santé et à tes relations. Fixe-toi des limites.",
        advice: "Célèbre aussi les petites victoires – le chemin compte autant que la destination."
      },
      it: {
        theme: "Ambizione e struttura definiscono la tua vita professionale",
        currentEnergy: "Il tuo pensiero a lungo termine porta a un successo duraturo. Sali la scala della carriera un gradino alla volta.",
        opportunities: "Le posizioni di leadership sono a portata di mano. La tua disciplina è premiata.",
        challenges: "La tendenza a lavorare troppo potrebbe pesare su salute e relazioni. Stabilisci dei limiti.",
        advice: "Celebra anche i piccoli successi – il viaggio è importante quanto la destinazione."
      },
      tr: {
        theme: "Kariyerinde hırs ve düzen ön planda",
        currentEnergy: "Uzun vadeli düşünmen kalıcı bir başarı getiriyor. Kariyer basamaklarını istikrarla tırmanıyorsun.",
        opportunities: "Liderlik rolleri artık çok uzakta değil. Disiplinin karşılık buluyor.",
        challenges: "İşkoliklik eğilimin sağlığını ve ilişkilerini zorlayabilir. Sınır koy.",
        advice: "Küçük başarıları da kutla – yol, varılacak yer kadar önemli."
      }
    },
    aquarius: {
      de: {
        theme: "Innovation und Originalität prägen deine Karriereenergie",
        currentEnergy: "Dein unkonventionelles Denken bringt Durchbrüche. Du siehst, was andere übersehen.",
        opportunities: "Technologie und humanitäre Bereiche rufen. Deine Ideen sind ihrer Zeit voraus.",
        challenges: "Zu viel Rebellion könnte die Karriere behindern. Wähle deine Kämpfe weise.",
        advice: "Verbinde Vision mit Pragmatismus – revolutionäre Ideen brauchen auch Umsetzungsstrategien."
      },
      en: {
        theme: "Innovation and originality shape your career energy",
        currentEnergy: "Your unconventional thinking brings breakthroughs. You see what others overlook.",
        opportunities: "Technology and humanitarian fields call. Your ideas are ahead of their time.",
        challenges: "Too much rebellion could hold your career back. Choose your battles wisely.",
        advice: "Combine vision with pragmatism – even revolutionary ideas need a practical plan."
      },
      es: {
        theme: "La innovación y la originalidad marcan tu vida profesional",
        currentEnergy: "Tu forma de pensar poco convencional abre camino. Ves lo que otros pasan por alto.",
        opportunities: "La tecnología y los ámbitos sociales te llaman. Tus ideas se adelantan a su tiempo.",
        challenges: "Un exceso de rebeldía podría frenar tu carrera. Elige bien tus batallas.",
        advice: "Une visión y pragmatismo: hasta las ideas más revolucionarias necesitan un plan para hacerse realidad."
      },
      fr: {
        theme: "Innovation et originalité marquent ta vie professionnelle",
        currentEnergy: "Ta pensée hors des sentiers battus mène à de vraies percées. Tu vois ce qui échappe aux autres.",
        opportunities: "Les nouvelles technologies et l'humanitaire t'appellent. Tes idées ont une longueur d'avance.",
        challenges: "Trop d'esprit de rébellion pourrait freiner ta carrière. Choisis tes combats avec sagesse.",
        advice: "Allie vision et pragmatisme – même les idées révolutionnaires ont besoin d'une stratégie."
      },
      it: {
        theme: "Innovazione e originalità plasmano la tua vita professionale",
        currentEnergy: "Il tuo pensiero fuori dagli schemi porta a nuove scoperte. Vedi ciò che gli altri trascurano.",
        opportunities: "Tecnologia e settore umanitario ti chiamano. Le tue idee sono in anticipo sui tempi.",
        challenges: "Troppa ribellione potrebbe ostacolare la carriera. Scegli le tue battaglie con saggezza.",
        advice: "Unisci visione e pragmatismo: anche le idee rivoluzionarie hanno bisogno di una strategia per realizzarle."
      },
      tr: {
        theme: "Kariyerinde yenilik ve özgünlük öne çıkıyor",
        currentEnergy: "Alışılmadık düşünce tarzın atılımlar getiriyor. Başkalarının gözden kaçırdığını görüyorsun.",
        opportunities: "Teknoloji ve toplumsal fayda odaklı alanlar seni çağırıyor. Fikirlerin zamanının ötesinde.",
        challenges: "Fazla başkaldırı kariyerini sekteye uğratabilir. Mücadelelerini akıllıca seç.",
        advice: "Vizyonunu gerçekçilikle birleştir – devrimci fikirlerin de bir uygulama planına ihtiyacı var."
      }
    },
    pisces: {
      de: {
        theme: "Kreativität und Empathie bestimmen deine Karriereenergie",
        currentEnergy: "Deine künstlerische Sensibilität bringt einzigartige Perspektiven. Du fühlst, was der Markt braucht.",
        opportunities: "Kreative und heilende Berufe gedeihen. Deine Intuition leitet dich.",
        challenges: "Mangelnde Grenzen könnten zur Erschöpfung führen. Strukturiere deinen Arbeitsalltag.",
        advice: "Vertraue deiner kreativen Vision – deine einzigartige Sichtweise ist ein Geschäftsvorteil."
      },
      en: {
        theme: "Creativity and empathy define your career energy",
        currentEnergy: "Your artistic sensitivity brings unique perspectives. You feel what the market needs.",
        opportunities: "Creative and healing professions thrive. Your intuition guides you.",
        challenges: "Lack of boundaries could lead to exhaustion. Structure your workday.",
        advice: "Trust your creative vision – your unique perspective is a business advantage."
      },
      es: {
        theme: "La creatividad y la empatía definen tu vida profesional",
        currentEnergy: "Tu sensibilidad artística aporta perspectivas únicas. Intuyes lo que el mercado necesita.",
        opportunities: "Las profesiones creativas y terapéuticas prosperan. Tu intuición te guía.",
        challenges: "La falta de límites podría llevarte al agotamiento. Organiza bien tu jornada laboral.",
        advice: "Confía en tu visión creativa: tu mirada única es una ventaja profesional."
      },
      fr: {
        theme: "Créativité et empathie guident ta vie professionnelle",
        currentEnergy: "Ta sensibilité artistique t'offre un regard unique. Tu sens ce dont le marché a besoin.",
        opportunities: "Les métiers créatifs et ceux du soin s'épanouissent. Ton intuition te guide.",
        challenges: "Un manque de limites pourrait te mener à l'épuisement. Structure tes journées de travail.",
        advice: "Fais confiance à ta vision créative – ton regard unique est un véritable atout professionnel."
      },
      it: {
        theme: "Creatività ed empatia definiscono la tua vita professionale",
        currentEnergy: "La tua sensibilità artistica porta prospettive uniche. Intuisci di cosa ha bisogno il mercato.",
        opportunities: "Le professioni creative e quelle legate alla cura prosperano. La tua intuizione ti guida.",
        challenges: "La mancanza di confini potrebbe portarti all'esaurimento. Dai una struttura alla tua giornata lavorativa.",
        advice: "Fidati della tua visione creativa – la tua prospettiva unica è un vantaggio commerciale."
      },
      tr: {
        theme: "Kariyerinde yaratıcılık ve empati ön planda",
        currentEnergy: "Sanatsal duyarlılığın kendine özgü bakış açıları getiriyor. Piyasanın neye ihtiyaç duyduğunu seziyorsun.",
        opportunities: "Yaratıcı meslekler ve şifa alanları gelişiyor. Sezgilerin sana yol gösteriyor.",
        challenges: "Sınır koyamamak tükenmişliğe yol açabilir. İş gününü bir düzene oturt.",
        advice: "Yaratıcı vizyonuna güven – kendine özgü bakış açın iş hayatında bir avantaj."
      }
    }
  },
  finance: {
    aries: {
      de: {
        theme: "Mut und schnelle Entscheidungen prägen deine Finanzenergie",
        currentEnergy: "Dein Unternehmergeist kann zu finanziellen Durchbrüchen führen.",
        opportunities: "Investitionen in Start-ups oder eigene Projekte können sich lohnen.",
        challenges: "Impulsive Käufe könnten das Budget belasten. Plane vor größeren Ausgaben.",
        advice: "Balance Risiko mit Strategie – nicht jede schnelle Chance ist eine gute."
      },
      en: {
        theme: "Courage and quick decisions shape your financial energy",
        currentEnergy: "Your entrepreneurial spirit can lead to financial breakthroughs.",
        opportunities: "Investing in startups or your own projects may pay off.",
        challenges: "Impulse buys could strain your budget. Plan ahead before major expenses.",
        advice: "Balance risk with strategy – not every quick opportunity is a good one."
      },
      es: {
        theme: "La valentía y las decisiones rápidas marcan tus finanzas",
        currentEnergy: "Tu espíritu emprendedor puede impulsar tu situación económica.",
        opportunities: "Invertir en empresas emergentes o en proyectos propios puede dar frutos.",
        challenges: "Las compras impulsivas podrían afectar a tu presupuesto. Planifica antes de hacer gastos importantes.",
        advice: "Equilibra riesgo y estrategia: no toda oportunidad rápida es buena."
      },
      fr: {
        theme: "Courage et décisions rapides marquent tes finances",
        currentEnergy: "Ton esprit d'entreprise peut te mener à de belles avancées financières.",
        opportunities: "Investir dans des start-up ou dans tes projets personnels peut s'avérer payant.",
        challenges: "Les achats impulsifs pourraient grever ton budget. Réfléchis avant les grosses dépenses.",
        advice: "Équilibre prise de risque et stratégie – toutes les occasions rapides ne sont pas bonnes à saisir."
      },
      it: {
        theme: "Coraggio e decisioni rapide plasmano il tuo rapporto con il denaro",
        currentEnergy: "Il tuo spirito imprenditoriale può portarti a svolte finanziarie.",
        opportunities: "Investire in startup o in progetti tuoi può dare frutti.",
        challenges: "Gli acquisti d'impulso potrebbero pesare sul budget. Pianifica prima delle spese importanti.",
        advice: "Bilancia il rischio con la strategia: non tutte le occasioni lampo sono buone."
      },
      tr: {
        theme: "Para konularında cesaret ve hızlı kararlar öne çıkıyor",
        currentEnergy: "Girişimci ruhun maddi açıdan önemli atılımlar yapmanı sağlayabilir.",
        opportunities: "Girişimlere ya da kendi projelerine yaptığın yatırımlar karşılık verebilir.",
        challenges: "Anlık alışverişler bütçeni zorlayabilir. Büyük harcamalardan önce plan yap.",
        advice: "Riski stratejiyle dengele – her hızlı fırsat iyi değildir."
      }
    },
    taurus: {
      de: {
        theme: "Sicherheit und langfristiger Aufbau bestimmen deine Finanzenergie",
        currentEnergy: "Dein Gespür für Wert führt zu klugen Investitionen. Geduld zahlt sich aus.",
        opportunities: "Immobilien und materielle Güter bringen Stabilität. Sparen lohnt sich.",
        challenges: "Übermäßiger Materialismus könnte zur Falle werden. Definiere wahren Reichtum neu.",
        advice: "Investiere auch in Erlebnisse – Lebensqualität ist mehr als Kontostand."
      },
      en: {
        theme: "Security and long-term growth define your financial energy",
        currentEnergy: "Your sense of value leads to wise investments. Patience pays off.",
        opportunities: "Real estate and tangible assets can bring stability. Saving is worth it.",
        challenges: "Too much focus on material things could become a trap. Rethink what true wealth means to you.",
        advice: "Invest in experiences too – quality of life is more than a bank balance."
      },
      es: {
        theme: "La seguridad y la visión a largo plazo definen tus finanzas",
        currentEnergy: "Tu olfato para el valor de las cosas te lleva a invertir con acierto. La paciencia da frutos.",
        opportunities: "Los inmuebles y los bienes tangibles aportan estabilidad. Ahorrar merece la pena.",
        challenges: "Un exceso de materialismo podría convertirse en una trampa. Replantéate qué es para ti la verdadera riqueza.",
        advice: "Invierte también en experiencias: la calidad de vida es más que el saldo de tu cuenta."
      },
      fr: {
        theme: "Sécurité et patrimoine durable guident tes finances",
        currentEnergy: "Ton sens de la valeur des choses t'oriente vers des placements avisés. La patience paie.",
        opportunities: "L'immobilier et les biens matériels t'apportent de la stabilité. Épargner en vaut la peine.",
        challenges: "Un excès de matérialisme pourrait devenir un piège. Redéfinis ce qu'est pour toi la vraie richesse.",
        advice: "Investis aussi dans des expériences – la qualité de vie compte plus que le solde de ton compte."
      },
      it: {
        theme: "Sicurezza e crescita a lungo termine definiscono il tuo rapporto con il denaro",
        currentEnergy: "Il tuo senso del valore ti porta a investimenti saggi. La pazienza paga.",
        opportunities: "Immobili e beni materiali portano stabilità. Risparmiare conviene.",
        challenges: "Un eccesso di materialismo potrebbe diventare una trappola. Chiediti che cosa sia per te la vera ricchezza.",
        advice: "Investi anche in esperienze: la qualità della vita va oltre il saldo del conto."
      },
      tr: {
        theme: "Para konularında güvence ve uzun vadeli birikim ön planda",
        currentEnergy: "Değer bilen yapın seni akıllıca yatırımlara yönlendiriyor. Sabrın karşılık buluyor.",
        opportunities: "Gayrimenkul ve somut varlıklar istikrar getiriyor. Birikim yapmak değerli.",
        challenges: "Aşırı maddiyatçılık bir tuzağa dönüşebilir. Gerçek zenginliğin ne olduğunu yeniden düşün.",
        advice: "Deneyimlere de yatırım yap – yaşam kalitesi, banka hesabından fazlasıdır."
      }
    },
    gemini: {
      de: {
        theme: "Flexibilität und multiple Einkommensquellen prägen deine Finanzenergie",
        currentEnergy: "Deine Anpassungsfähigkeit ermöglicht diverse Einnahmemöglichkeiten.",
        opportunities: "Nebengeschäfte und digitale Einkommensquellen prosperieren.",
        challenges: "Zerstreutheit könnte zu finanziellen Verlusten führen. Behalte den Überblick.",
        advice: "Konsolidiere deine Finanzen – klare Struktur hilft bei der Vermögensbildung."
      },
      en: {
        theme: "Flexibility and multiple income streams shape your financial energy",
        currentEnergy: "Your adaptability opens up a variety of ways to earn.",
        opportunities: "Side hustles and digital income streams can prosper.",
        challenges: "Spreading yourself too thin could lead to financial losses. Keep track of your money.",
        advice: "Consolidate your finances – a clear structure helps you build wealth."
      },
      es: {
        theme: "La flexibilidad y las diversas fuentes de ingresos marcan tus finanzas",
        currentEnergy: "Tu capacidad de adaptación te abre distintas vías de ingresos.",
        opportunities: "Los proyectos paralelos y los ingresos digitales prosperan.",
        challenges: "La dispersión podría hacerte perder dinero. No pierdas el control de tus cuentas.",
        advice: "Ordena tus finanzas: una estructura clara ayuda a crear patrimonio."
      },
      fr: {
        theme: "Flexibilité et revenus multiples rythment tes finances",
        currentEnergy: "Ta capacité d'adaptation t'ouvre plusieurs sources de revenus.",
        opportunities: "Les activités complémentaires et les revenus en ligne prospèrent.",
        challenges: "À force de t'éparpiller, tu pourrais perdre de l'argent. Garde une vue d'ensemble.",
        advice: "Consolide tes finances – une structure claire t'aide à bâtir ton patrimoine."
      },
      it: {
        theme: "Flessibilità e più fonti di reddito plasmano il tuo rapporto con il denaro",
        currentEnergy: "La tua adattabilità ti apre diverse possibilità di guadagno.",
        opportunities: "Lavori extra e fonti di reddito online prosperano.",
        challenges: "Disperdere le energie potrebbe farti perdere denaro. Tieni traccia delle spese.",
        advice: "Metti ordine nelle tue finanze: una struttura chiara aiuta a costruire un patrimonio."
      },
      tr: {
        theme: "Para konularında esneklik ve birden fazla gelir kaynağı öne çıkıyor",
        currentEnergy: "Uyum sağlama becerin farklı gelir fırsatlarına kapı açıyor.",
        opportunities: "Yan işler ve dijital gelir kaynakları gelişiyor.",
        challenges: "Dağınıklık maddi kayıplara yol açabilir. Harcamalarının takibini kaybetme.",
        advice: "Gelir ve giderlerini tek bir düzende topla – net bir yapı birikim yapmayı kolaylaştırır."
      }
    },
    cancer: {
      de: {
        theme: "Sicherheit und Familienwohl bestimmen deine Finanzenergie",
        currentEnergy: "Dein Wunsch nach finanzieller Geborgenheit motiviert kluges Sparen.",
        opportunities: "Investitionen in Heim und Familie bringen emotionale Rendite.",
        challenges: "Emotionales Ausgeben in Stresssituationen könnte das Budget belasten.",
        advice: "Trenne emotionale Bedürfnisse von finanziellen Entscheidungen."
      },
      en: {
        theme: "Security and family well-being define your financial energy",
        currentEnergy: "Your desire for financial security motivates you to save wisely.",
        opportunities: "Investing in your home and family pays emotional dividends.",
        challenges: "Emotional spending when you're stressed could strain your budget.",
        advice: "Keep emotional needs separate from financial decisions."
      },
      es: {
        theme: "La seguridad y el bienestar familiar definen tus finanzas",
        currentEnergy: "Tu deseo de seguridad económica te anima a ahorrar con inteligencia.",
        opportunities: "Lo que inviertes en tu hogar y tu familia te devuelve bienestar emocional.",
        challenges: "Gastar para calmar las emociones en momentos de estrés podría afectar a tu presupuesto.",
        advice: "Separa tus necesidades emocionales de tus decisiones económicas."
      },
      fr: {
        theme: "Sécurité et bien-être familial guident tes finances",
        currentEnergy: "Ton besoin de sécurité financière t'encourage à épargner avec sagesse.",
        opportunities: "Investir dans ton foyer et ta famille t'apporte une vraie satisfaction affective.",
        challenges: "Les achats émotionnels en période de stress pourraient grever ton budget.",
        advice: "Ne laisse pas tes émotions dicter tes décisions financières."
      },
      it: {
        theme: "Sicurezza e benessere familiare definiscono il tuo rapporto con il denaro",
        currentEnergy: "Il tuo bisogno di sicurezza economica ti spinge a risparmiare con saggezza.",
        opportunities: "Investire nella casa e nella famiglia ti ripaga anche sul piano emotivo.",
        challenges: "Gli acquisti per consolarti nei momenti di stress potrebbero pesare sul budget.",
        advice: "Separa i bisogni emotivi dalle decisioni finanziarie."
      },
      tr: {
        theme: "Para konularında güvence ve ailenin refahı ön planda",
        currentEnergy: "Maddi güvence isteğin seni akıllıca birikim yapmaya yöneltiyor.",
        opportunities: "Eve ve aileye yaptığın yatırımlar duygusal açıdan da karşılık veriyor.",
        challenges: "Stresli anlarda duygusal harcamalar bütçeni zorlayabilir.",
        advice: "Duygusal ihtiyaçlarını maddi kararlarından ayrı tut."
      }
    },
    leo: {
      de: {
        theme: "Großzügigkeit und Selbstausdruck prägen deine Finanzenergie",
        currentEnergy: "Dein Wunsch nach Qualität führt zu Investitionen in Exzellenz.",
        opportunities: "Kreative Projekte und Selbstständigkeit können lukrativ sein.",
        challenges: "Der Wunsch zu imponieren könnte zu übermäßigen Ausgaben führen.",
        advice: "Wahrer Reichtum zeigt sich nicht nur im Äußeren – investiere auch in innere Werte."
      },
      en: {
        theme: "Generosity and self-expression shape your financial energy",
        currentEnergy: "Your love of quality leads you to invest in the very best.",
        opportunities: "Creative projects and self-employment can be lucrative.",
        challenges: "The desire to impress could lead to excessive spending.",
        advice: "True wealth isn't just external – invest in inner values too."
      },
      es: {
        theme: "La generosidad y la expresión personal marcan tus finanzas",
        currentEnergy: "Tu gusto por la calidad te lleva a invertir en lo excelente.",
        opportunities: "Los proyectos creativos y el trabajo por cuenta propia pueden ser rentables.",
        challenges: "El deseo de impresionar podría llevarte a gastar de más.",
        advice: "La verdadera riqueza no es solo exterior: invierte también en tu mundo interior."
      },
      fr: {
        theme: "Générosité et expression de soi marquent tes finances",
        currentEnergy: "Ton goût pour la qualité t'oriente vers des investissements haut de gamme.",
        opportunities: "Les projets créatifs et le travail en indépendant peuvent être lucratifs.",
        challenges: "L'envie d'impressionner pourrait te pousser à des dépenses excessives.",
        advice: "La vraie richesse n'est pas seulement extérieure – investis aussi dans ce qui compte vraiment pour toi."
      },
      it: {
        theme: "Generosità ed espressione di sé plasmano il tuo rapporto con il denaro",
        currentEnergy: "Il tuo amore per la qualità ti porta a investire nell'eccellenza.",
        opportunities: "Progetti creativi e lavoro autonomo possono essere redditizi.",
        challenges: "Il desiderio di impressionare potrebbe portare a spese eccessive.",
        advice: "La vera ricchezza non è solo esterna – investi anche in valori interiori."
      },
      tr: {
        theme: "Para konularında cömertlik ve kendini ifade etme öne çıkıyor",
        currentEnergy: "Kaliteye düşkünlüğün seni en iyisine yatırım yapmaya yöneltiyor.",
        opportunities: "Yaratıcı projeler ve serbest çalışma kazançlı olabilir.",
        challenges: "Etki bırakma isteği aşırı harcamaya yol açabilir.",
        advice: "Gerçek zenginlik yalnızca dışarıda değil – iç değerlerine de yatırım yap."
      }
    },
    virgo: {
      de: {
        theme: "Analyse und Sparsamkeit bestimmen deine Finanzenergie",
        currentEnergy: "Dein detailliertes Budgetmanagement führt zu finanzieller Stabilität.",
        opportunities: "Langfristige Sparpläne und durchdachte Investitionen zahlen sich aus.",
        challenges: "Übertriebene Sparsamkeit könnte Lebensfreude einschränken. Gönne dir auch etwas.",
        advice: "Finde Balance zwischen Sparen und Leben – Geld ist ein Werkzeug, kein Ziel."
      },
      en: {
        theme: "Analysis and frugality define your financial energy",
        currentEnergy: "Your careful budgeting leads to financial stability.",
        opportunities: "Long-term savings plans and thoughtful investments pay off.",
        challenges: "Being too frugal could take the joy out of life. Treat yourself sometimes, too.",
        advice: "Find a balance between saving and living – money is a tool, not a goal."
      },
      es: {
        theme: "El análisis y la austeridad definen tus finanzas",
        currentEnergy: "Tu cuidadosa gestión del presupuesto te da estabilidad económica.",
        opportunities: "Los planes de ahorro a largo plazo y las inversiones meditadas dan frutos.",
        challenges: "Un exceso de austeridad podría quitarte las ganas de disfrutar. Date algún capricho también.",
        advice: "Busca el equilibrio entre ahorrar y vivir: el dinero es una herramienta, no un fin en sí mismo."
      },
      fr: {
        theme: "Analyse et sens de l'économie guident tes finances",
        currentEnergy: "Ta gestion rigoureuse de ton budget te mène à la stabilité financière.",
        opportunities: "L'épargne à long terme et les placements réfléchis sont payants.",
        challenges: "Trop d'économies pourraient brider ta joie de vivre. Fais-toi plaisir aussi.",
        advice: "Trouve l'équilibre entre épargner et vivre – l'argent est un outil, pas un but."
      },
      it: {
        theme: "Analisi e parsimonia definiscono il tuo rapporto con il denaro",
        currentEnergy: "La tua gestione accurata del budget porta stabilità economica.",
        opportunities: "Piani di risparmio a lungo termine e investimenti ponderati danno frutti.",
        challenges: "Un'eccessiva parsimonia potrebbe toglierti il gusto della vita. Concediti qualcosa.",
        advice: "Trova un equilibrio tra risparmiare e vivere: il denaro è uno strumento, non un obiettivo."
      },
      tr: {
        theme: "Para konularında analiz ve tutumluluk ön planda",
        currentEnergy: "Titiz bütçe yönetimin seni maddi istikrara taşıyor.",
        opportunities: "Uzun vadeli birikim planları ve iyi düşünülmüş yatırımlar karşılık veriyor.",
        challenges: "Aşırı tutumluluk hayattan aldığın keyfi kısıtlayabilir. Arada kendini de şımart.",
        advice: "Biriktirmek ile yaşamak arasında denge kur – para bir araçtır, amaç değil."
      }
    },
    libra: {
      de: {
        theme: "Balance und Partnerschaften prägen deine Finanzenergie",
        currentEnergy: "Dein Sinn für Fairness führt zu ausgewogenen finanziellen Entscheidungen.",
        opportunities: "Geschäftspartnerschaften können profitabel sein. Kunst als Anlage lohnt sich.",
        challenges: "Unentschlossenheit könnte zu verpassten Chancen führen.",
        advice: "Triff auch unbequeme finanzielle Entscheidungen – Harmonie ist nicht immer möglich."
      },
      en: {
        theme: "Balance and partnerships shape your financial energy",
        currentEnergy: "Your sense of fairness leads to balanced financial decisions.",
        opportunities: "Business partnerships can be profitable. Art can be a worthwhile investment.",
        challenges: "Indecisiveness could lead to missed opportunities.",
        advice: "Don't shy away from uncomfortable financial decisions – harmony isn't always possible."
      },
      es: {
        theme: "El equilibrio y las alianzas marcan tus finanzas",
        currentEnergy: "Tu sentido de la justicia te lleva a tomar decisiones económicas equilibradas.",
        opportunities: "Las alianzas comerciales pueden ser rentables. Invertir en arte puede merecer la pena.",
        challenges: "La indecisión podría hacerte perder oportunidades.",
        advice: "Atrévete también con las decisiones económicas incómodas: la armonía no siempre es posible."
      },
      fr: {
        theme: "Équilibre et partenariats marquent tes finances",
        currentEnergy: "Ton sens de l'équité t'aide à prendre des décisions financières équilibrées.",
        opportunities: "Les associations professionnelles peuvent être rentables. Investir dans l'art peut rapporter.",
        challenges: "Ton indécision pourrait te faire passer à côté de belles occasions.",
        advice: "Ose aussi prendre des décisions financières inconfortables – l'harmonie n'est pas toujours possible."
      },
      it: {
        theme: "Equilibrio e collaborazione plasmano il tuo rapporto con il denaro",
        currentEnergy: "Il tuo senso di equità porta a decisioni finanziarie equilibrate.",
        opportunities: "Società e collaborazioni d'affari possono essere redditizie. Anche l'arte può essere un buon investimento.",
        challenges: "L'indecisione potrebbe farti perdere delle occasioni.",
        advice: "Prendi anche le decisioni finanziarie scomode: l'armonia non è sempre possibile."
      },
      tr: {
        theme: "Para konularında denge ve ortaklıklar öne çıkıyor",
        currentEnergy: "Adalet duygun seni dengeli maddi kararlara yönlendiriyor.",
        opportunities: "İş ortaklıkları kârlı olabilir. Sanata yapılan yatırımlar da karşılık verebilir.",
        challenges: "Kararsızlık fırsatları kaçırmana yol açabilir.",
        advice: "Rahatsız edici olsa da gerekli maddi kararları al – uyum her zaman mümkün değil."
      }
    },
    scorpio: {
      de: {
        theme: "Transformation und Tiefgang bestimmen deine Finanzenergie",
        currentEnergy: "Dein Instinkt für verborgene Möglichkeiten kann zu signifikanten Gewinnen führen.",
        opportunities: "Investitionen in unterbewertete Vermögenswerte können sich vervielfachen.",
        challenges: "Obsessives Kontrollverhalten könnte zu Stress führen.",
        advice: "Nutze deine finanzielle Macht verantwortungsvoll – Integrität ist langfristig wertvoller."
      },
      en: {
        theme: "Transformation and depth define your financial energy",
        currentEnergy: "Your instinct for hidden opportunities can lead to significant gains.",
        opportunities: "Undervalued assets can grow considerably in value.",
        challenges: "Obsessively controlling everything could cause stress.",
        advice: "Use your financial power responsibly – in the long run, integrity is worth more."
      },
      es: {
        theme: "La transformación y la profundidad definen tus finanzas",
        currentEnergy: "Tu instinto para detectar oportunidades ocultas puede traerte ganancias importantes.",
        opportunities: "Invertir en activos infravalorados puede multiplicar su valor.",
        challenges: "Querer controlarlo todo de forma obsesiva podría causarte estrés.",
        advice: "Usa tu poder económico con responsabilidad: a largo plazo, la integridad vale más."
      },
      fr: {
        theme: "Transformation et profondeur guident tes finances",
        currentEnergy: "Ton flair pour les occasions cachées peut te mener à des gains importants.",
        opportunities: "Les investissements dans des actifs sous-évalués peuvent prendre beaucoup de valeur.",
        challenges: "Un besoin de contrôle obsessionnel pourrait te causer du stress.",
        advice: "Exerce ton pouvoir financier de façon responsable – sur la durée, l'intégrité vaut bien plus."
      },
      it: {
        theme: "Trasformazione e profondità definiscono il tuo rapporto con il denaro",
        currentEnergy: "Il tuo fiuto per le opportunità nascoste può portarti guadagni significativi.",
        opportunities: "Investire in beni sottovalutati può moltiplicare il tuo capitale.",
        challenges: "Il bisogno ossessivo di controllo potrebbe causarti stress.",
        advice: "Usa il tuo potere economico con responsabilità: a lungo termine l'integrità vale di più."
      },
      tr: {
        theme: "Para konularında dönüşüm ve derinlik ön planda",
        currentEnergy: "Gizli fırsatları sezme yeteneğin önemli kazançlar getirebilir.",
        opportunities: "Değeri henüz anlaşılmamış varlıklara yapılan yatırımlar katlanabilir.",
        challenges: "Her şeyi kontrol etme takıntısı strese yol açabilir.",
        advice: "Maddi gücünü sorumlulukla kullan – dürüstlük uzun vadede daha değerlidir."
      }
    },
    sagittarius: {
      de: {
        theme: "Expansion und Risiko prägen deine Finanzenergie",
        currentEnergy: "Dein Optimismus kann zu mutigen, aber gewinnbringenden Investitionen führen.",
        opportunities: "Internationale Geschäfte und Bildungsinvestitionen können profitabel sein.",
        challenges: "Übermäßiges Risiko und Spielermentalität könnten gefährlich werden.",
        advice: "Bilde Rücklagen – nicht jedes Abenteuer finanziert sich selbst."
      },
      en: {
        theme: "Expansion and risk shape your financial energy",
        currentEnergy: "Your optimism can lead to bold, potentially profitable investments.",
        opportunities: "International business and investing in education can be profitable.",
        challenges: "Taking too many risks with a gambler's mindset could be dangerous.",
        advice: "Build up reserves – not every adventure pays for itself."
      },
      es: {
        theme: "La expansión y el riesgo marcan tus finanzas",
        currentEnergy: "Tu optimismo puede llevarte a inversiones audaces pero rentables.",
        opportunities: "Los negocios internacionales y la inversión en formación pueden ser rentables.",
        challenges: "Arriesgar demasiado y tomarte el dinero como un juego podría salirte caro.",
        advice: "Crea un colchón de reservas: no todas las aventuras se pagan solas."
      },
      fr: {
        theme: "Expansion et prise de risque rythment tes finances",
        currentEnergy: "Ton optimisme peut te mener à des investissements audacieux mais rentables.",
        opportunities: "Les affaires à l'international et les investissements dans ta formation peuvent être rentables.",
        challenges: "Trop de prise de risque et un esprit de joueur pourraient te coûter cher.",
        advice: "Constitue des réserves – toutes les aventures ne se financent pas toutes seules."
      },
      it: {
        theme: "Espansione e rischio plasmano il tuo rapporto con il denaro",
        currentEnergy: "Il tuo ottimismo può portare a investimenti audaci ma redditizi.",
        opportunities: "Affari internazionali e investimenti nella formazione possono essere redditizi.",
        challenges: "Rischi eccessivi e una mentalità da giocatore d'azzardo potrebbero essere pericolosi.",
        advice: "Crea delle riserve: non tutte le avventure si ripagano da sole."
      },
      tr: {
        theme: "Para konularında büyüme ve risk öne çıkıyor",
        currentEnergy: "İyimserliğin seni cesur ama kârlı yatırımlara yöneltebilir.",
        opportunities: "Uluslararası işler ve eğitime yapılan yatırımlar kârlı olabilir.",
        challenges: "Aşırı risk almak ve kumar oynar gibi davranmak tehlikeli olabilir.",
        advice: "Kenara bir yedek akçe koy – her macera kendi masrafını karşılamaz."
      }
    },
    capricorn: {
      de: {
        theme: "Langfristigkeit und Disziplin bestimmen deine Finanzenergie",
        currentEnergy: "Dein strategisches Denken führt zu nachhaltigem Vermögensaufbau.",
        opportunities: "Traditionelle Investitionen und Altersvorsorge gedeihen.",
        challenges: "Geiz könnte Beziehungen belasten. Lerne, auch zu genießen.",
        advice: "Teile deinen Wohlstand – Großzügigkeit kehrt vervielfacht zurück."
      },
      en: {
        theme: "Long-term thinking and discipline define your financial energy",
        currentEnergy: "Your strategic thinking helps you build wealth that lasts.",
        opportunities: "Traditional investments and retirement planning are favored.",
        challenges: "Stinginess could strain relationships. Allow yourself to enjoy life, too.",
        advice: "Share your prosperity – generosity often comes back to you many times over."
      },
      es: {
        theme: "La visión a largo plazo y la disciplina definen tus finanzas",
        currentEnergy: "Tu mentalidad estratégica te ayuda a crear patrimonio de forma sostenible.",
        opportunities: "Las inversiones tradicionales y la planificación de la jubilación dan buenos resultados.",
        challenges: "Ahorrar en exceso podría tensar tus relaciones. Aprende también a disfrutar.",
        advice: "Comparte tu prosperidad: la generosidad vuelve multiplicada."
      },
      fr: {
        theme: "Vision à long terme et discipline guident tes finances",
        currentEnergy: "Ta pensée stratégique te permet de bâtir un patrimoine durable.",
        opportunities: "Les placements classiques et l'épargne retraite prospèrent.",
        challenges: "Une tendance à l'avarice pourrait peser sur tes relations. Apprends aussi à profiter.",
        advice: "Partage ta prospérité – la générosité revient souvent au centuple."
      },
      it: {
        theme: "Pensiero a lungo termine e disciplina definiscono il tuo rapporto con il denaro",
        currentEnergy: "Il tuo pensiero strategico ti aiuta a costruire nel tempo un patrimonio solido.",
        opportunities: "Investimenti tradizionali e previdenza per la pensione danno buoni frutti.",
        challenges: "L'avarizia potrebbe pesare sulle relazioni. Impara anche a goderti ciò che hai.",
        advice: "Condividi la tua prosperità: la generosità torna moltiplicata."
      },
      tr: {
        theme: "Para konularında uzun vadeli düşünce ve disiplin ön planda",
        currentEnergy: "Stratejik düşüncen seni kalıcı bir birikime yönlendiriyor.",
        opportunities: "Geleneksel yatırımlar ve emeklilik planlaması meyvesini veriyor.",
        challenges: "Cimrilik ilişkilerini zorlayabilir. Hayatın tadını çıkarmayı da öğren.",
        advice: "Bolluğunu paylaş – cömertlik kat kat geri döner."
      }
    },
    aquarius: {
      de: {
        theme: "Innovation und humanitäre Werte prägen deine Finanzenergie",
        currentEnergy: "Dein Gespür für Zukunftstrends kann zu innovativen Investitionen führen.",
        opportunities: "Technologie und nachhaltige Anlagen können profitabel sein.",
        challenges: "Zu unkonventionelle Strategien könnten riskant sein.",
        advice: "Balance Innovation mit bewährten Finanzprinzipien."
      },
      en: {
        theme: "Innovation and humanitarian values shape your financial energy",
        currentEnergy: "Your feel for future trends can lead to innovative investments.",
        opportunities: "Technology and sustainable investments can be profitable.",
        challenges: "Overly unconventional strategies could be risky.",
        advice: "Balance innovation with proven financial principles."
      },
      es: {
        theme: "La innovación y los valores solidarios marcan tus finanzas",
        currentEnergy: "Tu olfato para las tendencias de futuro puede llevarte a inversiones innovadoras.",
        opportunities: "La tecnología y la inversión sostenible pueden ser rentables.",
        challenges: "Las estrategias demasiado poco convencionales podrían resultar arriesgadas.",
        advice: "Combina la innovación con principios financieros de eficacia probada."
      },
      fr: {
        theme: "Innovation et valeurs humanitaires marquent tes finances",
        currentEnergy: "Ton flair pour les tendances de demain peut te mener à des investissements innovants.",
        opportunities: "Les nouvelles technologies et les placements durables peuvent être rentables.",
        challenges: "Des stratégies trop atypiques pourraient s'avérer risquées.",
        advice: "Concilie innovation et principes financiers éprouvés."
      },
      it: {
        theme: "Innovazione e valori umanitari plasmano il tuo rapporto con il denaro",
        currentEnergy: "Il tuo fiuto per le tendenze future può portarti a investimenti innovativi.",
        opportunities: "Tecnologia e investimenti sostenibili possono essere redditizi.",
        challenges: "Strategie troppo fuori dagli schemi potrebbero essere rischiose.",
        advice: "Bilancia l'innovazione con principi finanziari collaudati."
      },
      tr: {
        theme: "Para konularında yenilik ve insani değerler öne çıkıyor",
        currentEnergy: "Geleceğin trendlerini sezmen seni yenilikçi yatırımlara yöneltebilir.",
        opportunities: "Teknoloji ve sürdürülebilirlik odaklı yatırımlar kârlı olabilir.",
        challenges: "Fazla sıra dışı stratejiler riskli olabilir.",
        advice: "Yeniliği, zamanla kendini kanıtlamış finansal ilkelerle dengele."
      }
    },
    pisces: {
      de: {
        theme: "Intuition und Mitgefühl bestimmen deine Finanzenergie",
        currentEnergy: "Deine Intuition kann dich zu unerwarteten finanziellen Möglichkeiten führen.",
        opportunities: "Kreative Branchen und spirituelle Geschäfte können prosperieren.",
        challenges: "Naive Großzügigkeit könnte ausgenutzt werden. Sei vorsichtig mit Geldverleih.",
        advice: "Schütze deine Finanzen mit klaren Grenzen – Helfen ist gut, aber nicht auf eigene Kosten."
      },
      en: {
        theme: "Intuition and compassion define your financial energy",
        currentEnergy: "Your intuition can lead you to unexpected financial opportunities.",
        opportunities: "Creative industries and spiritual businesses can prosper.",
        challenges: "Others could take advantage of naive generosity. Be careful about lending money.",
        advice: "Protect your finances with clear boundaries – helping is good, but not at your own expense."
      },
      es: {
        theme: "La intuición y la compasión definen tus finanzas",
        currentEnergy: "Tu intuición puede llevarte a oportunidades económicas inesperadas.",
        opportunities: "Los sectores creativos y los proyectos de tipo espiritual pueden prosperar.",
        challenges: "Alguien podría aprovecharse de tu generosidad. Ten cuidado al prestar dinero.",
        advice: "Protege tus finanzas con límites claros: ayudar está bien, pero no a tu costa."
      },
      fr: {
        theme: "Intuition et compassion guident tes finances",
        currentEnergy: "Ton intuition peut te mener vers des opportunités financières inattendues.",
        opportunities: "Les secteurs créatifs et les activités tournées vers la spiritualité peuvent prospérer.",
        challenges: "Ta générosité un peu naïve pourrait être exploitée. Réfléchis bien avant de prêter de l'argent.",
        advice: "Protège tes finances avec des limites claires – aider, c'est bien, mais pas à tes dépens."
      },
      it: {
        theme: "Intuizione e compassione definiscono il tuo rapporto con il denaro",
        currentEnergy: "La tua intuizione può portarti a opportunità finanziarie inaspettate.",
        opportunities: "Settore creativo e attività spirituali possono prosperare.",
        challenges: "Una generosità ingenua potrebbe essere sfruttata. Fai attenzione quando presti denaro.",
        advice: "Proteggi le tue finanze con confini chiari: aiutare è giusto, ma non a tue spese."
      },
      tr: {
        theme: "Para konularında sezgi ve şefkat ön planda",
        currentEnergy: "Sezgilerin seni beklenmedik maddi fırsatlara yönlendirebilir.",
        opportunities: "Yaratıcı sektörler ve manevi alanlardaki işler gelişebilir.",
        challenges: "Saf iyi niyetin ve cömertliğin istismar edilebilir. Borç verirken dikkatli ol.",
        advice: "Paranı net sınırlarla koru – yardım etmek güzel ama kendi zararına değil."
      }
    }
  },
  health: {
    aries: {
      de: {
        theme: "Dynamik und Energie prägen deine Gesundheitsenergie",
        currentEnergy: "Dein hoher Energielevel braucht körperliche Entladung. Sport ist essenziell.",
        opportunities: "Kampfsport oder intensive Workouts stärken Körper und Geist.",
        challenges: "Impulsivität könnte zu Verletzungen führen. Wärme dich auf!",
        advice: "Lerne auch Entspannung – dein Körper braucht Regenerationsphasen."
      },
      en: {
        theme: "Drive and dynamism shape your health energy",
        currentEnergy: "Your high energy needs a physical outlet. Exercise is essential.",
        opportunities: "Martial arts or intense workouts strengthen body and mind.",
        challenges: "Impulsivity could lead to injuries. Warm up!",
        advice: "Learn to relax, too – your body needs time to recover."
      },
      es: {
        theme: "El dinamismo y la vitalidad marcan tu salud",
        currentEnergy: "Tu gran energía necesita una salida física. El deporte es imprescindible para ti.",
        opportunities: "Las artes marciales o los entrenamientos intensos fortalecen cuerpo y mente.",
        challenges: "La impulsividad podría causarte lesiones. ¡No te saltes el calentamiento!",
        advice: "Aprende también a relajarte: tu cuerpo necesita tiempo para recuperarse."
      },
      fr: {
        theme: "Dynamisme et vitalité rythment ton bien-être",
        currentEnergy: "Ton énergie débordante a besoin de se dépenser physiquement. Le sport t'est indispensable.",
        opportunities: "Les arts martiaux ou les entraînements intenses renforcent ton corps et ton esprit.",
        challenges: "Ton impulsivité pourrait te valoir des blessures. Pense à bien t'échauffer !",
        advice: "Apprends aussi à te détendre – ton corps a besoin de phases de récupération."
      },
      it: {
        theme: "Dinamismo ed energia plasmano il tuo benessere",
        currentEnergy: "La tua grande energia ha bisogno di uno sfogo fisico. Lo sport è essenziale.",
        opportunities: "Arti marziali o allenamenti intensi rafforzano corpo e mente.",
        challenges: "L'impulsività potrebbe causare infortuni. Fai riscaldamento!",
        advice: "Impara anche a rilassarti: il tuo corpo ha bisogno di fasi di recupero."
      },
      tr: {
        theme: "Sağlığında dinamizm ve enerji öne çıkıyor",
        currentEnergy: "Yüksek enerjin fiziksel olarak boşalmak istiyor. Spor senin için şart.",
        opportunities: "Dövüş sanatları ya da yoğun antrenmanlar bedenini ve zihnini güçlendirir.",
        challenges: "Aceleci hareketler sakatlanmalara yol açabilir. Isınmayı ihmal etme!",
        advice: "Dinlenmeyi de öğren – bedenin toparlanmak için zamana ihtiyaç duyar."
      }
    },
    taurus: {
      de: {
        theme: "Sinnlichkeit und Rhythmus bestimmen deine Gesundheitsenergie",
        currentEnergy: "Dein Körper reagiert auf regelmäßige Routinen und sinnliche Genüsse.",
        opportunities: "Naturaufenthalte und sanfte Bewegung wie Yoga stärken dich.",
        challenges: "Trägheit und Übergenuss könnten Probleme verursachen. Bewege dich regelmäßig.",
        advice: "Höre auf deinen Körper – er zeigt dir, was er braucht."
      },
      en: {
        theme: "Sensuality and rhythm define your health energy",
        currentEnergy: "Your body responds to regular routines and sensual pleasures.",
        opportunities: "Time in nature and gentle movement like yoga strengthen you.",
        challenges: "Sluggishness and overindulgence could cause problems. Keep moving regularly.",
        advice: "Listen to your body – it shows you what it needs."
      },
      es: {
        theme: "La sensualidad y el ritmo definen tu salud",
        currentEnergy: "Tu cuerpo responde bien a las rutinas regulares y a los placeres de los sentidos.",
        opportunities: "Pasar tiempo en la naturaleza y el movimiento suave, como el yoga, te fortalecen.",
        challenges: "La pereza y los excesos podrían pasarte factura. Muévete con regularidad.",
        advice: "Escucha a tu cuerpo: te dice lo que necesita."
      },
      fr: {
        theme: "Sensualité et régularité guident ton bien-être",
        currentEnergy: "Ton corps apprécie les routines régulières et les plaisirs des sens.",
        opportunities: "Passer du temps dans la nature et pratiquer des activités douces comme le yoga te ressource.",
        challenges: "La paresse et les excès pourraient te jouer des tours. Bouge régulièrement.",
        advice: "Écoute ton corps – il te dit ce dont il a besoin."
      },
      it: {
        theme: "Sensualità e ritmo definiscono il tuo benessere",
        currentEnergy: "Il tuo corpo risponde bene alle routine regolari e ai piaceri dei sensi.",
        opportunities: "Il tempo nella natura e i movimenti dolci come lo yoga ti rafforzano.",
        challenges: "Pigrizia ed eccessi potrebbero crearti problemi. Muoviti con regolarità.",
        advice: "Ascolta il tuo corpo – ti mostra ciò di cui ha bisogno."
      },
      tr: {
        theme: "Sağlığında duyusallık ve ritim ön planda",
        currentEnergy: "Bedenin düzenli rutinlere ve duyusal keyiflere iyi yanıt veriyor.",
        opportunities: "Doğada vakit geçirmek ve yoga gibi yumuşak hareketler seni güçlendirir.",
        challenges: "Hareketsizlik ve aşırılıklar sorun yaratabilir. Düzenli hareket et.",
        advice: "Bedenini dinle – neye ihtiyacı olduğunu sana söylüyor."
      }
    },
    gemini: {
      de: {
        theme: "Vielfalt und mentale Stimulation prägen deine Gesundheitsenergie",
        currentEnergy: "Dein aktiver Geist braucht mentale Herausforderungen für das Wohlbefinden.",
        opportunities: "Abwechslungsreiche Sportarten und soziale Aktivitäten tun dir gut.",
        challenges: "Nervosität und Schlafprobleme könnten auftreten. Praktiziere Achtsamkeit.",
        advice: "Beruhige deinen Geist – Meditation hilft, die Gedanken zu sortieren."
      },
      en: {
        theme: "Variety and mental stimulation shape your health energy",
        currentEnergy: "Your active mind needs mental challenges to feel good.",
        opportunities: "Varied sports and social activities do you good.",
        challenges: "Restlessness and trouble sleeping could crop up. Practice mindfulness.",
        advice: "Calm your mind – meditation helps you sort your thoughts."
      },
      es: {
        theme: "La variedad y el estímulo mental marcan tu salud",
        currentEnergy: "Tu mente inquieta necesita retos intelectuales para sentirse bien.",
        opportunities: "Practicar deportes variados y hacer actividades en compañía te sienta bien.",
        challenges: "Podrías sufrir nerviosismo o problemas de sueño. Practica la atención plena.",
        advice: "Calma tu mente: la meditación ayuda a ordenar los pensamientos."
      },
      fr: {
        theme: "Variété et stimulation intellectuelle rythment ton bien-être",
        currentEnergy: "Ton esprit vif a besoin de défis intellectuels pour se sentir bien.",
        opportunities: "Varier les sports et multiplier les activités sociales te fait du bien.",
        challenges: "Nervosité et troubles du sommeil pourraient apparaître. Pratique la pleine conscience.",
        advice: "Apaise ton esprit – la méditation t'aide à mettre de l'ordre dans tes pensées."
      },
      it: {
        theme: "Varietà e stimoli mentali plasmano il tuo benessere",
        currentEnergy: "La tua mente vivace ha bisogno di sfide intellettuali per stare bene.",
        opportunities: "Sport diversi e attività sociali ti fanno bene.",
        challenges: "Potrebbero presentarsi nervosismo e disturbi del sonno. Pratica la mindfulness.",
        advice: "Calma la tua mente – la meditazione aiuta a ordinare i pensieri."
      },
      tr: {
        theme: "Sağlığında çeşitlilik ve zihinsel uyarım öne çıkıyor",
        currentEnergy: "Hareketli zihnin, iyi hissetmek için zihinsel meydan okumalara ihtiyaç duyuyor.",
        opportunities: "Çeşitli sporlar ve sosyal aktiviteler sana iyi geliyor.",
        challenges: "Gerginlik ve uyku sorunları baş gösterebilir. Farkındalık egzersizleri yap.",
        advice: "Zihnini sakinleştir – meditasyon düşüncelerini toparlamana yardımcı olur."
      }
    },
    cancer: {
      de: {
        theme: "Emotionale und körperliche Fürsorge bestimmen deine Gesundheitsenergie",
        currentEnergy: "Dein Wohlbefinden ist eng mit deinem emotionalen Zustand verknüpft.",
        opportunities: "Wasser-basierte Aktivitäten und häusliche Entspannung stärken dich.",
        challenges: "Emotionales Essen und Rückzug könnten problematisch werden.",
        advice: "Pflege dich selbst so, wie du andere pflegst – du verdienst es auch."
      },
      en: {
        theme: "Emotional and physical care define your health energy",
        currentEnergy: "Your well-being is closely linked to your emotional state.",
        opportunities: "Time in or near water and relaxing at home strengthen you.",
        challenges: "Emotional eating and withdrawal could become problematic.",
        advice: "Care for yourself as you care for others – you deserve it too."
      },
      es: {
        theme: "El cuidado emocional y físico define tu salud",
        currentEnergy: "Tu bienestar está muy ligado a tu estado emocional.",
        opportunities: "Las actividades en el agua y los ratos de descanso en casa te fortalecen.",
        challenges: "Comer por ansiedad y aislarte podrían convertirse en un problema.",
        advice: "Cuídate como cuidas a los demás: tú también lo mereces."
      },
      fr: {
        theme: "Prendre soin du corps et du cœur guide ton bien-être",
        currentEnergy: "Ton bien-être est étroitement lié à ton état émotionnel.",
        opportunities: "Les activités aquatiques et les moments de détente à la maison te ressourcent.",
        challenges: "Manger sous le coup de l'émotion ou te replier sur toi-même pourrait devenir problématique.",
        advice: "Prends soin de toi comme tu prends soin des autres – tu le mérites aussi."
      },
      it: {
        theme: "La cura del corpo e delle emozioni definisce il tuo benessere",
        currentEnergy: "Il tuo benessere è strettamente legato al tuo stato emotivo.",
        opportunities: "Attività in acqua e momenti di relax a casa ti rafforzano.",
        challenges: "Mangiare per consolarti e chiuderti in te stesso potrebbero diventare un problema.",
        advice: "Prenditi cura di te come ti prendi cura degli altri – lo meriti anche tu."
      },
      tr: {
        theme: "Sağlığında duygusal ve fiziksel öz bakım ön planda",
        currentEnergy: "Kendini iyi hissetmen, duygusal durumunla yakından bağlantılı.",
        opportunities: "Suyla ilgili aktiviteler ve evde dinlenmek seni güçlendirir.",
        challenges: "Duygusal yeme ve içine kapanma sorun haline gelebilir.",
        advice: "Başkalarına baktığın gibi kendine de bak – sen de bunu hak ediyorsun."
      }
    },
    leo: {
      de: {
        theme: "Vitalität und Selbstausdruck prägen deine Gesundheitsenergie",
        currentEnergy: "Deine natürliche Lebenskraft strahlt aus, wenn du dich ausdrücken kannst.",
        opportunities: "Tanz, Performance und kreative Bewegung stärken dich.",
        challenges: "Überanstrengung aus Stolz könnte dem Herzen schaden. Höre auf Warnsignale.",
        advice: "Feiere deinen Körper – er ist das Gefäß deiner strahlenden Energie."
      },
      en: {
        theme: "Vitality and self-expression shape your health energy",
        currentEnergy: "Your natural life force radiates when you can express yourself.",
        opportunities: "Dance, performance and creative movement strengthen you.",
        challenges: "Pushing yourself too hard out of pride could take its toll. Listen to your body's warning signs.",
        advice: "Celebrate your body – it's the vessel of your radiant energy."
      },
      es: {
        theme: "La vitalidad y la expresión personal marcan tu salud",
        currentEnergy: "Tu vitalidad natural brilla cuando puedes expresarte.",
        opportunities: "El baile, el teatro y el movimiento creativo te fortalecen.",
        challenges: "Forzarte por orgullo podría pasarte factura. Presta atención a las señales de alarma.",
        advice: "Celebra tu cuerpo: es el hogar de tu energía radiante."
      },
      fr: {
        theme: "Vitalité et expression de soi animent ton bien-être",
        currentEnergy: "Ta force vitale naturelle rayonne quand tu peux t'exprimer librement.",
        opportunities: "La danse, la scène et l'expression corporelle te donnent de la force.",
        challenges: "Te surmener par fierté pourrait fatiguer ton cœur. Reste à l'écoute des signaux d'alarme.",
        advice: "Célèbre ton corps – c'est lui qui porte ton énergie rayonnante."
      },
      it: {
        theme: "Vitalità ed espressione di sé plasmano il tuo benessere",
        currentEnergy: "La tua naturale forza vitale risplende quando puoi esprimerti.",
        opportunities: "Danza, performance e movimento creativo ti rafforzano.",
        challenges: "Strafare per orgoglio potrebbe affaticare il cuore. Ascolta i segnali d'allarme.",
        advice: "Celebra il tuo corpo: è il contenitore della tua energia radiosa."
      },
      tr: {
        theme: "Sağlığında canlılık ve kendini ifade etme öne çıkıyor",
        currentEnergy: "Doğal yaşam enerjin, kendini ifade edebildiğinde ışıldıyor.",
        opportunities: "Dans, sahne ve yaratıcı hareket seni güçlendirir.",
        challenges: "Gururdan kendini aşırı yormak kalbini zorlayabilir. Bedeninin uyarılarına kulak ver.",
        advice: "Bedenini kutla – o, ışıldayan enerjinin evi."
      }
    },
    virgo: {
      de: {
        theme: "Ordnung und Achtsamkeit bestimmen deine Gesundheitsenergie",
        currentEnergy: "Dein Körperbewusstsein hilft, Probleme früh zu erkennen.",
        opportunities: "Strukturierte Fitness-Routinen und gesunde Ernährung gedeihen.",
        challenges: "Hypochondrie und Überanalyse könnten Stress verursachen.",
        advice: "Vertraue auch deinem Körper – nicht jedes Symptom ist eine Krankheit."
      },
      en: {
        theme: "Order and mindfulness define your health energy",
        currentEnergy: "Your body awareness helps you notice early when something feels off.",
        opportunities: "Structured fitness routines and healthy eating suit you well.",
        challenges: "Health worries and overanalyzing could cause stress.",
        advice: "Trust your body too – not every symptom is an illness."
      },
      es: {
        theme: "El orden y la atención definen tu salud",
        currentEnergy: "Tu conciencia corporal te ayuda a detectar molestias a tiempo.",
        opportunities: "Las rutinas de ejercicio bien organizadas y una alimentación sana te sientan muy bien.",
        challenges: "Preocuparte en exceso por tu salud y analizarlo todo podría causarte estrés.",
        advice: "Confía también en tu cuerpo: no todo síntoma es una enfermedad."
      },
      fr: {
        theme: "Ordre et vigilance guident ton bien-être",
        currentEnergy: "Ton écoute du corps t'aide à repérer tôt ce qui ne va pas.",
        opportunities: "Des routines sportives structurées et une alimentation saine te réussissent.",
        challenges: "L'hypocondrie et la tendance à tout suranalyser pourraient te stresser.",
        advice: "Fais aussi confiance à ton corps – tout symptôme n'est pas forcément une maladie."
      },
      it: {
        theme: "Ordine e attenzione definiscono il tuo benessere",
        currentEnergy: "La tua consapevolezza del corpo ti aiuta a riconoscere presto i problemi.",
        opportunities: "Allenamenti ben strutturati e un'alimentazione sana ti fanno bene.",
        challenges: "Ipocondria e un eccesso di analisi potrebbero causarti stress.",
        advice: "Fidati anche del tuo corpo: non ogni sintomo è una malattia."
      },
      tr: {
        theme: "Sağlığında düzen ve farkındalık ön planda",
        currentEnergy: "Beden farkındalığın, sorunları erken fark etmene yardımcı oluyor.",
        opportunities: "Düzenli egzersiz programları ve sağlıklı beslenme sana iyi geliyor.",
        challenges: "Sağlık kaygısı ve aşırı analiz strese yol açabilir.",
        advice: "Bedenine de güven – her belirti bir hastalık anlamına gelmez."
      }
    },
    libra: {
      de: {
        theme: "Harmonie und Gleichgewicht prägen deine Gesundheitsenergie",
        currentEnergy: "Dein Wohlbefinden hängt von innerem und äußerem Gleichgewicht ab.",
        opportunities: "Partner-Workouts und ästhetische Umgebungen motivieren dich.",
        challenges: "Vernachlässigung eigener Bedürfnisse zugunsten anderer könnte schaden.",
        advice: "Setze deine Gesundheit an erste Stelle – du kannst anderen nur helfen, wenn du fit bist."
      },
      en: {
        theme: "Harmony and balance shape your health energy",
        currentEnergy: "Your well-being depends on inner and outer balance.",
        opportunities: "Partner workouts and aesthetic environments motivate you.",
        challenges: "Neglecting your own needs for the sake of others could take its toll.",
        advice: "Put your health first – you can only help others when you're well yourself."
      },
      es: {
        theme: "La armonía y el equilibrio marcan tu salud",
        currentEnergy: "Tu bienestar depende del equilibrio interior y exterior.",
        opportunities: "Entrenar en compañía y en entornos agradables te motiva.",
        challenges: "Descuidar tus propias necesidades por atender a los demás podría perjudicarte.",
        advice: "Pon tu salud en primer lugar: solo puedes ayudar a los demás si tú estás bien."
      },
      fr: {
        theme: "Harmonie et équilibre rythment ton bien-être",
        currentEnergy: "Ton bien-être dépend de ton équilibre intérieur comme de ton environnement.",
        opportunities: "Faire du sport à deux et évoluer dans un beau cadre te motivent.",
        challenges: "Négliger tes propres besoins au profit des autres pourrait te nuire.",
        advice: "Fais passer ta santé en premier – tu ne peux aider les autres que si tu vas bien."
      },
      it: {
        theme: "Armonia ed equilibrio plasmano il tuo benessere",
        currentEnergy: "Il tuo benessere dipende dall'equilibrio interiore ed esteriore.",
        opportunities: "Allenarti in coppia e stare in ambienti belli ti motiva.",
        challenges: "Trascurare i tuoi bisogni per gli altri potrebbe nuocerti.",
        advice: "Metti la tua salute al primo posto – puoi aiutare gli altri solo quando stai bene."
      },
      tr: {
        theme: "Sağlığında uyum ve denge öne çıkıyor",
        currentEnergy: "Kendini iyi hissetmen, iç ve dış dengene bağlı.",
        opportunities: "Birlikte yapılan antrenmanlar ve estetik ortamlar seni motive ediyor.",
        challenges: "Başkaları için kendi ihtiyaçlarını ihmal etmek sana zarar verebilir.",
        advice: "Sağlığını önceliğin yap – başkalarına ancak kendin iyiyken yardım edebilirsin."
      }
    },
    scorpio: {
      de: {
        theme: "Intensität und Regeneration bestimmen deine Gesundheitsenergie",
        currentEnergy: "Dein Körper hat erstaunliche Selbstheilungskräfte, wenn du ihn lässt.",
        opportunities: "Transformierende Praktiken wie tiefes Atmen oder Fasten können heilsam sein.",
        challenges: "Unterdrückte Emotionen könnten sich körperlich manifestieren.",
        advice: "Verarbeite emotionale Themen – sie beeinflussen deine körperliche Gesundheit."
      },
      en: {
        theme: "Intensity and regeneration define your health energy",
        currentEnergy: "Your body has a remarkable ability to regenerate when you give it the chance.",
        opportunities: "Transformative practices like breathwork or mindful fasting can feel deeply renewing.",
        challenges: "Bottled-up emotions could show up as physical tension.",
        advice: "Work through emotional issues – they affect how you feel physically, too."
      },
      es: {
        theme: "La intensidad y la regeneración definen tu salud",
        currentEnergy: "Tu cuerpo tiene una asombrosa capacidad de recuperación cuando le das la oportunidad.",
        opportunities: "Prácticas como la respiración profunda o el ayuno pueden ayudarte a renovarte.",
        challenges: "Las emociones reprimidas podrían manifestarse en el cuerpo.",
        advice: "Trabaja tus asuntos emocionales: también afectan a tu salud física."
      },
      fr: {
        theme: "Intensité et régénération guident ton bien-être",
        currentEnergy: "Ton corps a d'étonnantes capacités de récupération si tu le laisses faire.",
        opportunities: "Des pratiques profondes comme la respiration consciente peuvent te faire beaucoup de bien.",
        challenges: "Les émotions refoulées pourraient se manifester dans ton corps.",
        advice: "Occupe-toi de ce qui te pèse émotionnellement – cela se répercute sur ta santé physique."
      },
      it: {
        theme: "Intensità e rigenerazione definiscono il tuo benessere",
        currentEnergy: "Il tuo corpo ha una straordinaria capacità di rigenerarsi, se glielo permetti.",
        opportunities: "Pratiche trasformative come la respirazione profonda o il digiuno possono aiutarti a rigenerarti.",
        challenges: "Le emozioni represse potrebbero manifestarsi nel corpo.",
        advice: "Affronta i nodi emotivi: influiscono anche sulla tua salute fisica."
      },
      tr: {
        theme: "Sağlığında yoğunluk ve yenilenme ön planda",
        currentEnergy: "Bedenin, fırsat verdiğinde şaşırtıcı bir toparlanma gücüne sahip.",
        opportunities: "Derin nefes çalışmaları ya da oruç gibi dönüştürücü uygulamalar iyi gelebilir.",
        challenges: "Bastırılmış duygular bedeninde kendini gösterebilir.",
        advice: "Duygusal meselelerinle yüzleş – bunlar fiziksel sağlığını da etkiler."
      }
    },
    sagittarius: {
      de: {
        theme: "Freiheit und Abenteuer prägen deine Gesundheitsenergie",
        currentEnergy: "Outdoor-Aktivitäten und Bewegungsfreiheit sind essenziell für dich.",
        opportunities: "Wandern, Reiten und internationale Sportarten begeistern dich.",
        challenges: "Übertreibung und Vernachlässigung von Grenzen könnten zu Verletzungen führen.",
        advice: "Höre auch auf Warnsignale deines Körpers – er ist kein unzerstörbares Abenteuer-Vehikel."
      },
      en: {
        theme: "Freedom and adventure shape your health energy",
        currentEnergy: "Outdoor activities and freedom of movement are essential for you.",
        opportunities: "Hiking, horseback riding and sports from other cultures excite you.",
        challenges: "Overdoing it and ignoring your limits could lead to injuries.",
        advice: "Listen to your body's warning signs too – it isn't an indestructible all-terrain vehicle."
      },
      es: {
        theme: "La libertad y la aventura marcan tu salud",
        currentEnergy: "Las actividades al aire libre y la libertad de movimiento son esenciales para ti.",
        opportunities: "El senderismo, la equitación y los deportes de aventura te entusiasman.",
        challenges: "Exagerar e ignorar tus límites podría causarte lesiones.",
        advice: "Escucha también las señales de alarma de tu cuerpo: no es una máquina de aventuras indestructible."
      },
      fr: {
        theme: "Liberté et aventure animent ton bien-être",
        currentEnergy: "Les activités de plein air et la liberté de mouvement te sont essentielles.",
        opportunities: "Randonnée, équitation et sports découverts en voyage t'enthousiasment.",
        challenges: "En faire trop et ignorer tes limites pourrait te valoir des blessures.",
        advice: "Écoute aussi les signaux d'alarme de ton corps – ce n'est pas une machine d'aventure indestructible."
      },
      it: {
        theme: "Libertà e avventura plasmano il tuo benessere",
        currentEnergy: "Attività all'aperto e libertà di movimento sono essenziali per te.",
        opportunities: "Trekking, equitazione e sport da praticare in viaggio ti entusiasmano.",
        challenges: "Esagerare e ignorare i tuoi limiti potrebbe causare infortuni.",
        advice: "Ascolta anche i segnali d'allarme del tuo corpo: non è un mezzo indistruttibile per le tue avventure."
      },
      tr: {
        theme: "Sağlığında özgürlük ve macera öne çıkıyor",
        currentEnergy: "Açık hava aktiviteleri ve özgürce hareket edebilmek senin için vazgeçilmez.",
        opportunities: "Doğa yürüyüşleri, binicilik ve farklı kültürlerden sporlar seni heyecanlandırıyor.",
        challenges: "Abartmak ve sınırları görmezden gelmek sakatlanmalara yol açabilir.",
        advice: "Bedeninin uyarılarına da kulak ver – o, yıpranmaz bir macera aracı değil."
      }
    },
    capricorn: {
      de: {
        theme: "Disziplin und Langlebigkeit bestimmen deine Gesundheitsenergie",
        currentEnergy: "Dein strukturierter Ansatz kann zu dauerhafter Gesundheit führen.",
        opportunities: "Langfristige Fitness-Pläne und Knochen-stärkende Übungen zahlen sich aus.",
        challenges: "Vernachlässigung von Erholung zugunsten von Arbeit könnte schaden.",
        advice: "Balance Arbeit und Erholung – dein Körper ist kein Werkzeug, sondern dein Zuhause."
      },
      en: {
        theme: "Discipline and longevity define your health energy",
        currentEnergy: "Your structured approach can support lasting health.",
        opportunities: "Long-term fitness plans and bone-strengthening exercises pay off.",
        challenges: "Skipping recovery time for the sake of work could take its toll.",
        advice: "Balance work and recovery – your body isn't a tool, it's your home."
      },
      es: {
        theme: "La disciplina y la longevidad definen tu salud",
        currentEnergy: "Tu forma ordenada de cuidarte puede darte una salud duradera.",
        opportunities: "Los planes de ejercicio a largo plazo y los ejercicios para fortalecer los huesos dan frutos.",
        challenges: "Descuidar el descanso por el trabajo podría pasarte factura.",
        advice: "Equilibra trabajo y descanso: tu cuerpo no es una herramienta, es tu hogar."
      },
      fr: {
        theme: "Discipline et longévité guident ton bien-être",
        currentEnergy: "Ton approche structurée peut t'aider à rester en forme sur la durée.",
        opportunities: "Un programme sportif sur le long terme et des exercices de renforcement osseux portent leurs fruits.",
        challenges: "Sacrifier ta récupération au travail pourrait te nuire.",
        advice: "Équilibre travail et récupération – ton corps n'est pas un outil, c'est ta maison."
      },
      it: {
        theme: "Disciplina e longevità definiscono il tuo benessere",
        currentEnergy: "Il tuo approccio strutturato può portare a una salute duratura.",
        opportunities: "Programmi di allenamento a lungo termine ed esercizi per rinforzare le ossa danno frutti.",
        challenges: "Trascurare il recupero per lavorare potrebbe nuocerti.",
        advice: "Trova un equilibrio tra lavoro e recupero: il tuo corpo non è uno strumento, è la tua casa."
      },
      tr: {
        theme: "Sağlığında disiplin ve uzun ömür ön planda",
        currentEnergy: "Planlı yaklaşımın kalıcı bir sağlığın temelini atabilir.",
        opportunities: "Uzun vadeli spor planları ve kemikleri güçlendiren egzersizler karşılığını veriyor.",
        challenges: "İş uğruna dinlenmeyi ihmal etmek sana zarar verebilir.",
        advice: "İş ile dinlenme arasında denge kur – bedenin bir araç değil, senin evin."
      }
    },
    aquarius: {
      de: {
        theme: "Innovation und Experimentierfreude prägen deine Gesundheitsenergie",
        currentEnergy: "Deine Offenheit für neue Wellness-Trends kann förderlich sein.",
        opportunities: "Technologie-gestützte Fitness und unkonventionelle Methoden sprechen dich an.",
        challenges: "Zu viel Experimentieren ohne Grundlagen könnte riskant sein.",
        advice: "Verbinde Innovation mit bewährten Gesundheitspraktiken."
      },
      en: {
        theme: "Innovation and experimentation shape your health energy",
        currentEnergy: "Your openness to new wellness trends can be beneficial.",
        opportunities: "Tech-supported fitness and unconventional methods appeal to you.",
        challenges: "Too much experimenting without covering the basics could be risky.",
        advice: "Combine innovation with tried-and-tested health habits."
      },
      es: {
        theme: "La innovación y la experimentación marcan tu salud",
        currentEnergy: "Tu apertura a las nuevas tendencias de bienestar puede beneficiarte.",
        opportunities: "Te atraen el entrenamiento apoyado en la tecnología y los métodos poco convencionales.",
        challenges: "Experimentar demasiado sin una base sólida podría resultar arriesgado.",
        advice: "Combina la innovación con hábitos de salud de eficacia probada."
      },
      fr: {
        theme: "Innovation et expérimentation rythment ton bien-être",
        currentEnergy: "Ton ouverture aux nouvelles tendances bien-être peut t'être bénéfique.",
        opportunities: "Le sport connecté et les méthodes alternatives t'attirent.",
        challenges: "Trop expérimenter sans bases solides pourrait être risqué.",
        advice: "Associe l'innovation à des pratiques de santé qui ont fait leurs preuves."
      },
      it: {
        theme: "Innovazione e sperimentazione plasmano il tuo benessere",
        currentEnergy: "La tua apertura alle nuove tendenze del benessere può essere benefica.",
        opportunities: "Il fitness con l'aiuto della tecnologia e i metodi non convenzionali ti attirano.",
        challenges: "Sperimentare troppo senza basi solide potrebbe essere rischioso.",
        advice: "Unisci l'innovazione a pratiche per la salute collaudate."
      },
      tr: {
        theme: "Sağlığında yenilik ve deneme merakı öne çıkıyor",
        currentEnergy: "Yeni sağlıklı yaşam akımlarına açık olman sana fayda sağlayabilir.",
        opportunities: "Teknoloji destekli egzersizler ve alışılmadık yöntemler ilgini çekiyor.",
        challenges: "Sağlam bir temel olmadan çok fazla şey denemek riskli olabilir.",
        advice: "Yeniliği, etkisi kanıtlanmış sağlık alışkanlıklarıyla birleştir."
      }
    },
    pisces: {
      de: {
        theme: "Spiritualität und Empfindsamkeit bestimmen deine Gesundheitsenergie",
        currentEnergy: "Dein Körper reagiert stark auf emotionale und spirituelle Einflüsse.",
        opportunities: "Meditation, Schwimmen und heilende Künste stärken dich.",
        challenges: "Überempfindlichkeit gegenüber Substanzen und Umgebungen könnte problematisch sein.",
        advice: "Schütze deine Energie – nicht jede Umgebung ist förderlich für dich."
      },
      en: {
        theme: "Spirituality and sensitivity define your health energy",
        currentEnergy: "Your body responds strongly to emotional and spiritual influences.",
        opportunities: "Meditation, swimming and healing arts strengthen you.",
        challenges: "Being highly sensitive to substances and surroundings could be a challenge.",
        advice: "Protect your energy – not every environment is beneficial for you."
      },
      es: {
        theme: "La espiritualidad y la sensibilidad definen tu salud",
        currentEnergy: "Tu cuerpo reacciona con fuerza a las influencias emocionales y espirituales.",
        opportunities: "La meditación, la natación y las terapias holísticas te fortalecen.",
        challenges: "Tu gran sensibilidad a ciertas sustancias y entornos podría darte problemas.",
        advice: "Protege tu energía: no todos los entornos te hacen bien."
      },
      fr: {
        theme: "Spiritualité et sensibilité guident ton bien-être",
        currentEnergy: "Ton corps réagit fortement aux influences émotionnelles et spirituelles.",
        opportunities: "La méditation, la natation et les pratiques de soin douces te ressourcent.",
        challenges: "Ta grande sensibilité à certaines substances et à ton environnement pourrait te poser problème.",
        advice: "Protège ton énergie – tous les environnements ne te sont pas bénéfiques."
      },
      it: {
        theme: "Spiritualità e sensibilità definiscono il tuo benessere",
        currentEnergy: "Il tuo corpo risponde fortemente alle influenze emotive e spirituali.",
        opportunities: "Meditazione, nuoto e discipline olistiche ti rafforzano.",
        challenges: "L'ipersensibilità a sostanze e ambienti potrebbe crearti problemi.",
        advice: "Proteggi la tua energia: non tutti gli ambienti ti fanno bene."
      },
      tr: {
        theme: "Sağlığında maneviyat ve hassasiyet ön planda",
        currentEnergy: "Bedenin duygusal ve manevi etkilere güçlü tepki veriyor.",
        opportunities: "Meditasyon, yüzme ve şifa çalışmaları seni güçlendirir.",
        challenges: "Bazı maddelere ve ortamlara karşı aşırı hassasiyet sorun yaratabilir.",
        advice: "Enerjini koru – her ortam sana iyi gelmez."
      }
    }
  }
};

// Helper function to get life area horoscope for a specific sign and language
export function getLifeAreaHoroscope(
  area: LifeArea,
  sign: ZodiacSign,
  language: Language
): LifeAreaHoroscopeContent {
  const areaData = lifeAreaHoroscopeTexts[area];
  const signData = areaData[sign];
  return signData[language] || signData.de;
}

// Get translated area name
export function getLifeAreaName(area: LifeArea, language: Language): string {
  const areaNames: Record<LifeArea, Record<Language, string>> = {
    love: {
      de: 'Liebe',
      en: 'Love',
      es: 'Amor',
      fr: 'Amour',
      it: 'Amore',
      tr: 'Aşk'
    },
    career: {
      de: 'Karriere',
      en: 'Career',
      es: 'Carrera',
      fr: 'Carrière',
      it: 'Carriera',
      tr: 'Kariyer'
    },
    finance: {
      de: 'Finanzen',
      en: 'Finance',
      es: 'Finanzas',
      fr: 'Finances',
      it: 'Finanze',
      tr: 'Finans'
    },
    health: {
      de: 'Gesundheit',
      en: 'Health',
      es: 'Salud',
      fr: 'Santé',
      it: 'Salute',
      tr: 'Sağlık'
    }
  };
  return areaNames[area][language] || areaNames[area].de;
}
