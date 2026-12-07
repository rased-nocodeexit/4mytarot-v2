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
        currentEnergy: "Your fire burns bright and attracts others magnetically. Your directness in heart matters opens new doors.",
        opportunities: "Spontaneous encounters bring unexpected romantic impulses. Your honesty is appreciated.",
        challenges: "Impatience could lead to hasty decisions. Give others time to match your pace.",
        advice: "Show vulnerability alongside your strength – true intimacy comes through openness."
      },
      es: {
        theme: "Pasión y coraje moldean tu energía amorosa",
        currentEnergy: "Tu fuego brilla intensamente y atrae a otros magnéticamente. Tu franqueza en asuntos del corazón abre nuevas puertas.",
        opportunities: "Encuentros espontáneos traen impulsos románticos inesperados. Tu honestidad es apreciada.",
        challenges: "La impaciencia podría llevar a decisiones precipitadas. Da tiempo a otros para seguir tu ritmo.",
        advice: "Muestra vulnerabilidad junto a tu fuerza – la verdadera intimidad viene a través de la apertura."
      },
      fr: {
        theme: "Passion et courage façonnent ton énergie amoureuse",
        currentEnergy: "Ton feu brûle intensément et attire les autres magnétiquement. Ta franchise ouvre de nouvelles portes.",
        opportunities: "Des rencontres spontanées apportent des élans romantiques inattendus. Ton honnêteté est appréciée.",
        challenges: "L'impatience pourrait mener à des décisions hâtives. Laisse le temps aux autres de suivre ton rythme.",
        advice: "Montre ta vulnérabilité à côté de ta force – la vraie intimité naît de l'ouverture."
      },
      it: {
        theme: "Passione e coraggio plasmano la tua energia amorosa",
        currentEnergy: "Il tuo fuoco brucia intensamente e attrae gli altri magneticamente. La tua franchezza apre nuove porte.",
        opportunities: "Incontri spontanei portano impulsi romantici inaspettati. La tua onestà è apprezzata.",
        challenges: "L'impazienza potrebbe portare a decisioni affrettate. Dai tempo agli altri di seguire il tuo ritmo.",
        advice: "Mostra vulnerabilità accanto alla tua forza – la vera intimità nasce dall'apertura."
      },
      tr: {
        theme: "Tutku ve cesaret aşk enerjini şekillendiriyor",
        currentEnergy: "Ateşin parlak yanıyor ve diğerlerini manyetik olarak çekiyor. Kalp meselelerindeki açıklığın yeni kapılar açıyor.",
        opportunities: "Spontan karşılaşmalar beklenmedik romantik dürtüler getiriyor. Dürüstlüğün takdir ediliyor.",
        challenges: "Sabırsızlık aceleci kararlara yol açabilir. Başkalarına hızına yetişmeleri için zaman ver.",
        advice: "Gücünün yanında kırılganlık göster – gerçek yakınlık açıklıktan doğar."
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
        challenges: "Possessiveness could strain the relationship. Learn to give freedom.",
        advice: "Open yourself to changes in love – growth also comes through flexibility."
      },
      es: {
        theme: "Constancia y sensualidad definen tu energía amorosa",
        currentEnergy: "Tu profunda lealtad crea conexiones seguras. La cercanía física y los pequeños gestos de afecto te nutren.",
        opportunities: "Las relaciones a largo plazo se profundizan. Tu paciencia es recompensada con amor estable.",
        challenges: "Los celos podrían tensar la relación. Aprende a dar libertad.",
        advice: "Ábrete a los cambios en el amor – el crecimiento también viene a través de la flexibilidad."
      },
      fr: {
        theme: "Stabilité et sensualité définissent ton énergie amoureuse",
        currentEnergy: "Ta loyauté profonde crée des connexions sécurisantes. La proximité physique te nourrit.",
        opportunities: "Les relations à long terme s'approfondissent. Ta patience est récompensée par un amour stable.",
        challenges: "La possessivité pourrait peser sur la relation. Apprends à donner de la liberté.",
        advice: "Ouvre-toi aux changements – la croissance vient aussi de la flexibilité."
      },
      it: {
        theme: "Stabilità e sensualità definiscono la tua energia amorosa",
        currentEnergy: "La tua profonda lealtà crea connessioni sicure. La vicinanza fisica ti nutre.",
        opportunities: "Le relazioni a lungo termine si approfondiscono. La tua pazienza è ricompensata con amore stabile.",
        challenges: "Il possessivismo potrebbe pesare sulla relazione. Impara a dare libertà.",
        advice: "Apriti ai cambiamenti nell'amore – la crescita viene anche dalla flessibilità."
      },
      tr: {
        theme: "Kararlılık ve duyusallık aşk enerjini tanımlıyor",
        currentEnergy: "Derin sadakatin güvenli bağlar yaratıyor. Fiziksel yakınlık ve küçük sevgi jestleri seni besliyor.",
        opportunities: "Uzun vadeli ilişkiler derinleşiyor. Sabrın istikrarlı aşkla ödüllendiriliyor.",
        challenges: "Sahiplenme ilişkiyi zorlayabilir. Özgürlük vermeyi öğren.",
        advice: "Aşkta değişimlere açıl – büyüme esneklikten de gelir."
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
        opportunities: "New connections arise through mental exchange. Your versatility is admired.",
        challenges: "Indecisiveness could unsettle partners. Stand by your feelings.",
        advice: "Go beyond superficial exchange – real depth comes through emotional presence."
      },
      es: {
        theme: "Comunicación y variedad moldean tu energía amorosa",
        currentEnergy: "Tu espíritu juguetón te hace irresistible. Las conversaciones profundas son la llave de tu corazón.",
        opportunities: "Nuevas conexiones surgen a través del intercambio mental. Tu versatilidad es admirada.",
        challenges: "La indecisión podría inquietar a las parejas. Mantente fiel a tus sentimientos.",
        advice: "Ve más allá del intercambio superficial – la verdadera profundidad viene de la presencia emocional."
      },
      fr: {
        theme: "Communication et variété façonnent ton énergie amoureuse",
        currentEnergy: "Ton esprit ludique te rend irrésistible. Les conversations profondes sont la clé de ton cœur.",
        opportunities: "De nouvelles connexions naissent de l'échange intellectuel. Ta polyvalence est admirée.",
        challenges: "L'indécision pourrait déstabiliser tes partenaires. Assume tes sentiments.",
        advice: "Va au-delà des échanges superficiels – la profondeur vient de la présence émotionnelle."
      },
      it: {
        theme: "Comunicazione e varietà plasmano la tua energia amorosa",
        currentEnergy: "Il tuo spirito giocoso ti rende irresistibile. Le conversazioni profonde sono la chiave del tuo cuore.",
        opportunities: "Nuove connessioni nascono dallo scambio mentale. La tua versatilità è ammirata.",
        challenges: "L'indecisione potrebbe turbare i partner. Rimani fedele ai tuoi sentimenti.",
        advice: "Vai oltre lo scambio superficiale – la vera profondità viene dalla presenza emotiva."
      },
      tr: {
        theme: "İletişim ve çeşitlilik aşk enerjini şekillendiriyor",
        currentEnergy: "Oyuncu ruhun seni karşı konulmaz kılıyor. Derin sohbetler kalbinin anahtarı.",
        opportunities: "Zihinsel alışveriş yoluyla yeni bağlantılar doğuyor. Çok yönlülüğün hayranlık uyandırıyor.",
        challenges: "Kararsızlık partnerleri tedirgin edebilir. Duygularının arkasında dur.",
        advice: "Yüzeysel alışverişin ötesine geç – gerçek derinlik duygusal varlıktan gelir."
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
        theme: "Emotional depth and caring define your love energy",
        currentEnergy: "Your empathy creates deep connections. Your home becomes a nest of love.",
        opportunities: "Family bonds strengthen. Your intuition leads you to the right people.",
        challenges: "Mood swings could disturb harmony. Communicate your needs clearly.",
        advice: "Set healthy boundaries – your care is valuable, but don't exhaust yourself."
      },
      es: {
        theme: "Profundidad emocional y cuidado definen tu energía amorosa",
        currentEnergy: "Tu empatía crea conexiones profundas. Tu hogar se convierte en un nido de amor.",
        opportunities: "Los vínculos familiares se fortalecen. Tu intuición te guía hacia las personas correctas.",
        challenges: "Los cambios de humor podrían perturbar la armonía. Comunica tus necesidades claramente.",
        advice: "Establece límites saludables – tu cuidado es valioso, pero no te agotes."
      },
      fr: {
        theme: "Profondeur émotionnelle et bienveillance définissent ton énergie amoureuse",
        currentEnergy: "Ton empathie crée des liens profonds. Ton foyer devient un nid d'amour.",
        opportunities: "Les liens familiaux se renforcent. Ton intuition te guide vers les bonnes personnes.",
        challenges: "Les sautes d'humeur pourraient perturber l'harmonie. Communique clairement tes besoins.",
        advice: "Pose des limites saines – ta bienveillance est précieuse, mais ne t'épuise pas."
      },
      it: {
        theme: "Profondità emotiva e premura definiscono la tua energia amorosa",
        currentEnergy: "La tua empatia crea connessioni profonde. La tua casa diventa un nido d'amore.",
        opportunities: "I legami familiari si rafforzano. La tua intuizione ti guida verso le persone giuste.",
        challenges: "Gli sbalzi d'umore potrebbero disturbare l'armonia. Comunica chiaramente i tuoi bisogni.",
        advice: "Stabilisci confini sani – la tua premura è preziosa, ma non esaurirti."
      },
      tr: {
        theme: "Duygusal derinlik ve şefkat aşk enerjini tanımlıyor",
        currentEnergy: "Empatın derin bağlar yaratıyor. Evin bir aşk yuvasına dönüşüyor.",
        opportunities: "Aile bağları güçleniyor. Sezgin seni doğru insanlara yönlendiriyor.",
        challenges: "Ruh hali değişimleri uyumu bozabilir. İhtiyaçlarını açıkça ifade et.",
        advice: "Sağlıklı sınırlar koy – şefkatin değerli ama kendini tüketme."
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
        opportunities: "Romantic gestures are reciprocated. Your creativity enlivens the relationship.",
        challenges: "The desire for recognition could lead to conflicts. Share the spotlight.",
        advice: "Listen to others' needs too – true love is about giving and receiving."
      },
      es: {
        theme: "Generosidad y calidez irradian a través de tu energía amorosa",
        currentEnergy: "Tu presencia radiante atrae admiración. Te encanta mimar a tu pareja.",
        opportunities: "Los gestos románticos son correspondidos. Tu creatividad vivifica la relación.",
        challenges: "El deseo de reconocimiento podría causar conflictos. Comparte el protagonismo.",
        advice: "Escucha también las necesidades de otros – el amor verdadero es dar y recibir."
      },
      fr: {
        theme: "Générosité et chaleur rayonnent à travers ton énergie amoureuse",
        currentEnergy: "Ta présence rayonnante attire l'admiration. Tu adores choyer ton partenaire.",
        opportunities: "Les gestes romantiques sont réciproques. Ta créativité vivifie la relation.",
        challenges: "Le désir de reconnaissance pourrait créer des conflits. Partage les projecteurs.",
        advice: "Écoute aussi les besoins des autres – le vrai amour est un échange."
      },
      it: {
        theme: "Generosità e calore irradiano attraverso la tua energia amorosa",
        currentEnergy: "La tua presenza radiosa attira ammirazione. Ami viziare il tuo partner.",
        opportunities: "I gesti romantici sono ricambiati. La tua creatività vivacizza la relazione.",
        challenges: "Il desiderio di riconoscimento potrebbe causare conflitti. Condividi i riflettori.",
        advice: "Ascolta anche i bisogni degli altri – il vero amore è dare e ricevere."
      },
      tr: {
        theme: "Cömertlik ve sıcaklık aşk enerjinden yayılıyor",
        currentEnergy: "Işıldayan varlığın hayranlık çekiyor. Partnerini şımartmayı seviyorsun.",
        opportunities: "Romantik jestler karşılık buluyor. Yaratıcılığın ilişkiyi canlandırıyor.",
        challenges: "Takdir arzusu çatışmalara yol açabilir. Spot ışığını paylaş.",
        advice: "Başkalarının ihtiyaçlarını da dinle – gerçek aşk vermek ve almaktır."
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
        challenges: "Excessive criticism could hurt. Accept imperfection – including your own.",
        advice: "Allow some spontaneity – not everything needs to be perfectly planned."
      },
      es: {
        theme: "Devoción y atención moldean tu energía amorosa",
        currentEnergy: "Tu naturaleza atenta se muestra en pequeños actos de servicio. Expresas amor a través de acciones.",
        opportunities: "El apoyo práctico fortalece el vínculo. Tu confiabilidad es apreciada.",
        challenges: "La crítica excesiva podría herir. Acepta la imperfección – incluyendo la tuya.",
        advice: "Permite algo de espontaneidad – no todo necesita ser perfectamente planeado."
      },
      fr: {
        theme: "Dévouement et attention façonnent ton énergie amoureuse",
        currentEnergy: "Ta nature attentive se montre dans de petits actes de service. Tu exprimes l'amour par des actions.",
        opportunities: "Le soutien pratique renforce le lien. Ta fiabilité est appréciée.",
        challenges: "La critique excessive pourrait blesser. Accepte l'imperfection – y compris la tienne.",
        advice: "Laisse place à la spontanéité – tout ne doit pas être parfaitement planifié."
      },
      it: {
        theme: "Devozione e attenzione plasmano la tua energia amorosa",
        currentEnergy: "La tua natura attenta si mostra in piccoli atti di servizio. Esprimi amore attraverso le azioni.",
        opportunities: "Il supporto pratico rafforza il legame. La tua affidabilità è apprezzata.",
        challenges: "La critica eccessiva potrebbe ferire. Accetta l'imperfezione – compresa la tua.",
        advice: "Lascia spazio alla spontaneità – non tutto deve essere perfettamente pianificato."
      },
      tr: {
        theme: "Bağlılık ve dikkat aşk enerjini şekillendiriyor",
        currentEnergy: "Dikkatli doğan küçük hizmet eylemlerinde kendini gösteriyor. Aşkı eylemlerle ifade ediyorsun.",
        opportunities: "Pratik destek bağı güçlendiriyor. Güvenilirliğin takdir ediliyor.",
        challenges: "Aşırı eleştiri incitebilir. Kusursuzluğu kabul et – kendininkini de.",
        advice: "Biraz spontanlığa izin ver – her şeyin mükemmel planlanması gerekmiyor."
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
        opportunities: "Partnerships flourish. Your sense of aesthetics enriches shared life.",
        challenges: "The desire to please everyone could exhaust you. Stand up for your own needs.",
        advice: "Conflicts are part of love – don't avoid them, resolve them constructively."
      },
      es: {
        theme: "Armonía y belleza definen tu energía amorosa",
        currentEnergy: "Tu encanto y diplomacia crean momentos románticos. Buscas equilibrio en las relaciones.",
        opportunities: "Las parejas florecen. Tu sentido de la estética enriquece la vida compartida.",
        challenges: "El deseo de complacer a todos podría agotarte. Defiende tus propias necesidades.",
        advice: "Los conflictos son parte del amor – no los evites, resuélvelos constructivamente."
      },
      fr: {
        theme: "Harmonie et beauté définissent ton énergie amoureuse",
        currentEnergy: "Ton charme et ta diplomatie créent des moments romantiques. Tu cherches l'équilibre.",
        opportunities: "Les partenariats s'épanouissent. Ton sens de l'esthétique enrichit la vie commune.",
        challenges: "Vouloir plaire à tout le monde pourrait t'épuiser. Défends tes propres besoins.",
        advice: "Les conflits font partie de l'amour – ne les évite pas, résous-les de manière constructive."
      },
      it: {
        theme: "Armonia e bellezza definiscono la tua energia amorosa",
        currentEnergy: "Il tuo fascino e diplomazia creano momenti romantici. Cerchi equilibrio nelle relazioni.",
        opportunities: "Le partnership fioriscono. Il tuo senso estetico arricchisce la vita condivisa.",
        challenges: "Il desiderio di accontentare tutti potrebbe esaurirti. Difendi i tuoi bisogni.",
        advice: "I conflitti fanno parte dell'amore – non evitarli, risolvili costruttivamente."
      },
      tr: {
        theme: "Uyum ve güzellik aşk enerjini tanımlıyor",
        currentEnergy: "Çekiciliğin ve diplomasin romantik anlar yaratıyor. İlişkilerde denge arıyorsun.",
        opportunities: "Ortaklıklar çiçek açıyor. Estetik anlayışın ortak yaşamı zenginleştiriyor.",
        challenges: "Herkesi memnun etme isteği seni yorabilir. Kendi ihtiyaçlarını savun.",
        advice: "Çatışmalar aşkın bir parçası – onlardan kaçınma, yapıcı bir şekilde çöz."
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
        challenges: "Jealousy and the need for control could strain the relationship. Trust more.",
        advice: "Let go of past hurts – forgiveness frees you for new love."
      },
      es: {
        theme: "Intensidad y transformación moldean tu energía amorosa",
        currentEnergy: "Tu naturaleza apasionada crea conexiones profundas y transformadoras. Amas completamente o no amas.",
        opportunities: "La sanación emocional y una intimidad más profunda son posibles. Tu lealtad es inquebrantable.",
        challenges: "Los celos y la necesidad de control podrían tensar la relación. Confía más.",
        advice: "Deja ir las heridas del pasado – el perdón te libera para un nuevo amor."
      },
      fr: {
        theme: "Intensité et transformation façonnent ton énergie amoureuse",
        currentEnergy: "Ta nature passionnée crée des connexions profondes et transformatrices. Tu aimes totalement ou pas du tout.",
        opportunities: "Guérison émotionnelle et intimité profonde sont possibles. Ta loyauté est inébranlable.",
        challenges: "La jalousie et le besoin de contrôle pourraient peser. Fais davantage confiance.",
        advice: "Laisse aller les blessures passées – le pardon te libère pour un nouvel amour."
      },
      it: {
        theme: "Intensità e trasformazione plasmano la tua energia amorosa",
        currentEnergy: "La tua natura passionale crea connessioni profonde e trasformative. Ami completamente o per niente.",
        opportunities: "Guarigione emotiva e intimità più profonda sono possibili. La tua lealtà è incrollabile.",
        challenges: "Gelosia e bisogno di controllo potrebbero pesare sulla relazione. Fidati di più.",
        advice: "Lascia andare le ferite passate – il perdono ti libera per un nuovo amore."
      },
      tr: {
        theme: "Yoğunluk ve dönüşüm aşk enerjini şekillendiriyor",
        currentEnergy: "Tutkulu doğan derin, dönüştürücü bağlantılar yaratıyor. Ya tamamen seviyorsun ya da hiç.",
        opportunities: "Duygusal iyileşme ve derin yakınlık mümkün. Sadakatin sarsılmaz.",
        challenges: "Kıskançlık ve kontrol ihtiyacı ilişkiyi zorlayabilir. Daha fazla güven.",
        advice: "Geçmiş yaraları bırak – affetmek seni yeni aşka özgürleştirir."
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
        challenges: "Fear of commitment could unsettle partners. Find balance between freedom and commitment.",
        advice: "True freedom can exist in a committed relationship – it depends on the partner."
      },
      es: {
        theme: "Aventura y libertad definen tu energía amorosa",
        currentEnergy: "Tu espíritu optimista te hace un compañero emocionante. Buscas crecimiento en el amor.",
        opportunities: "Las aventuras compartidas fortalecen el vínculo. Tu honestidad es apreciada.",
        challenges: "El miedo al compromiso podría inquietar a las parejas. Encuentra equilibrio entre libertad y compromiso.",
        advice: "La verdadera libertad puede existir en una relación comprometida – depende de la pareja."
      },
      fr: {
        theme: "Aventure et liberté définissent ton énergie amoureuse",
        currentEnergy: "Ton esprit optimiste fait de toi un partenaire passionnant. Tu cherches la croissance dans l'amour.",
        opportunities: "Les aventures partagées renforcent le lien. Ton honnêteté est appréciée.",
        challenges: "La peur de l'engagement pourrait inquiéter les partenaires. Trouve l'équilibre.",
        advice: "La vraie liberté peut exister dans une relation engagée – tout dépend du partenaire."
      },
      it: {
        theme: "Avventura e libertà definiscono la tua energia amorosa",
        currentEnergy: "Il tuo spirito ottimista ti rende un partner emozionante. Cerchi crescita nell'amore.",
        opportunities: "Le avventure condivise rafforzano il legame. La tua onestà è apprezzata.",
        challenges: "La paura dell'impegno potrebbe turbare i partner. Trova equilibrio tra libertà e impegno.",
        advice: "La vera libertà può esistere in una relazione impegnata – dipende dal partner."
      },
      tr: {
        theme: "Macera ve özgürlük aşk enerjini tanımlıyor",
        currentEnergy: "İyimser ruhun seni heyecan verici bir partner yapıyor. Aşkta büyüme arıyorsun.",
        opportunities: "Paylaşılan maceralar bağı güçlendiriyor. Dürüstlüğün takdir ediliyor.",
        challenges: "Bağlanma korkusu partnerleri tedirgin edebilir. Özgürlük ve bağlılık arasında denge bul.",
        advice: "Gerçek özgürlük bağlı bir ilişkide de var olabilir – partnere bağlı."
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
        opportunities: "Long-term partnerships thrive. Your loyalty is rewarded with consistency.",
        challenges: "Too much focus on work could neglect the relationship. Set priorities.",
        advice: "Show your soft side – emotional opening strengthens intimacy."
      },
      es: {
        theme: "Estabilidad y compromiso moldean tu energía amorosa",
        currentEnergy: "Tu naturaleza confiable crea relaciones seguras. Muestras amor a través de acciones.",
        opportunities: "Las parejas a largo plazo prosperan. Tu lealtad es recompensada con constancia.",
        challenges: "Demasiado enfoque en el trabajo podría descuidar la relación. Establece prioridades.",
        advice: "Muestra tu lado suave – la apertura emocional fortalece la intimidad."
      },
      fr: {
        theme: "Stabilité et engagement façonnent ton énergie amoureuse",
        currentEnergy: "Ta nature fiable crée des relations sûres. Tu montres l'amour par des actes.",
        opportunities: "Les partenariats à long terme prospèrent. Ta loyauté est récompensée.",
        challenges: "Trop de focus sur le travail pourrait négliger la relation. Définis tes priorités.",
        advice: "Montre ton côté doux – l'ouverture émotionnelle renforce l'intimité."
      },
      it: {
        theme: "Stabilità e impegno plasmano la tua energia amorosa",
        currentEnergy: "La tua natura affidabile crea relazioni sicure. Mostri amore attraverso le azioni.",
        opportunities: "Le partnership a lungo termine prosperano. La tua lealtà è ricompensata con costanza.",
        challenges: "Troppo focus sul lavoro potrebbe trascurare la relazione. Stabilisci priorità.",
        advice: "Mostra il tuo lato morbido – l'apertura emotiva rafforza l'intimità."
      },
      tr: {
        theme: "İstikrar ve bağlılık aşk enerjini şekillendiriyor",
        currentEnergy: "Güvenilir doğan güvenli ilişkiler yaratıyor. Aşkı eylemlerle gösteriyorsun.",
        opportunities: "Uzun vadeli ortaklıklar gelişiyor. Sadakatin tutarlılıkla ödüllendiriliyor.",
        challenges: "İşe çok fazla odaklanmak ilişkiyi ihmal edebilir. Öncelikler belirle.",
        advice: "Yumuşak tarafını göster – duygusal açılma yakınlığı güçlendirir."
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
        currentEnergy: "Your unconventional approach makes relationships unique. You value mental connection.",
        opportunities: "Friendship-based love thrives. Your originality is admired.",
        challenges: "Emotional distance could unsettle partners. Show your feelings more openly.",
        advice: "Allow deep emotional connection too – intimacy is more than mental exchange."
      },
      es: {
        theme: "Libertad y singularidad definen tu energía amorosa",
        currentEnergy: "Tu enfoque poco convencional hace las relaciones únicas. Valoras la conexión mental.",
        opportunities: "El amor basado en la amistad prospera. Tu originalidad es admirada.",
        challenges: "La distancia emocional podría inquietar a las parejas. Muestra tus sentimientos abiertamente.",
        advice: "Permite también una conexión emocional profunda – la intimidad es más que intercambio mental."
      },
      fr: {
        theme: "Liberté et unicité définissent ton énergie amoureuse",
        currentEnergy: "Ton approche non conventionnelle rend les relations uniques. Tu valorises la connexion mentale.",
        opportunities: "L'amour basé sur l'amitié prospère. Ton originalité est admirée.",
        challenges: "La distance émotionnelle pourrait déstabiliser les partenaires. Montre tes sentiments.",
        advice: "Permets aussi une connexion émotionnelle profonde – l'intimité va au-delà de l'échange mental."
      },
      it: {
        theme: "Libertà e unicità definiscono la tua energia amorosa",
        currentEnergy: "Il tuo approccio non convenzionale rende le relazioni uniche. Apprezzi la connessione mentale.",
        opportunities: "L'amore basato sull'amicizia prospera. La tua originalità è ammirata.",
        challenges: "La distanza emotiva potrebbe turbare i partner. Mostra i tuoi sentimenti più apertamente.",
        advice: "Permetti anche connessioni emotive profonde – l'intimità è più dello scambio mentale."
      },
      tr: {
        theme: "Özgürlük ve benzersizlik aşk enerjini tanımlıyor",
        currentEnergy: "Alışılmadık yaklaşımın ilişkileri benzersiz kılıyor. Zihinsel bağlantıya değer veriyorsun.",
        opportunities: "Arkadaşlığa dayalı aşk gelişiyor. Özgünlüğün hayranlık uyandırıyor.",
        challenges: "Duygusal mesafe partnerleri tedirgin edebilir. Duygularını daha açık göster.",
        advice: "Derin duygusal bağlantıya da izin ver – yakınlık zihinsel alışverişten fazlası."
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
        challenges: "Over-idealization could lead to disappointment. See your partner realistically.",
        advice: "Protect yourself from emotional exhaustion – healthy boundaries are self-love."
      },
      es: {
        theme: "Romance y empatía moldean tu energía amorosa",
        currentEnergy: "Tu naturaleza soñadora crea momentos mágicos. Sientes las emociones de tu pareja profundamente.",
        opportunities: "Las conexiones espirituales se profundizan. Tu amor incondicional sana.",
        challenges: "La idealización excesiva podría llevar a la decepción. Ve a tu pareja de forma realista.",
        advice: "Protégete del agotamiento emocional – los límites saludables son amor propio."
      },
      fr: {
        theme: "Romance et empathie façonnent ton énergie amoureuse",
        currentEnergy: "Ta nature rêveuse crée des moments magiques. Tu ressens profondément les émotions de ton partenaire.",
        opportunities: "Les connexions spirituelles s'approfondissent. Ton amour inconditionnel guérit.",
        challenges: "L'idéalisation excessive pourrait mener à la déception. Vois ton partenaire de façon réaliste.",
        advice: "Protège-toi de l'épuisement émotionnel – les limites saines sont de l'amour-propre."
      },
      it: {
        theme: "Romanticismo ed empatia plasmano la tua energia amorosa",
        currentEnergy: "La tua natura sognante crea momenti magici. Senti profondamente le emozioni del tuo partner.",
        opportunities: "Le connessioni spirituali si approfondiscono. Il tuo amore incondizionato guarisce.",
        challenges: "L'idealizzazione eccessiva potrebbe portare alla delusione. Vedi il partner realisticamente.",
        advice: "Proteggiti dall'esaurimento emotivo – i confini sani sono amore per te stesso."
      },
      tr: {
        theme: "Romantizm ve empati aşk enerjini şekillendiriyor",
        currentEnergy: "Hayalci doğan büyülü anlar yaratıyor. Partnerinin duygularını derinden hissediyorsun.",
        opportunities: "Ruhsal bağlantılar derinleşiyor. Koşulsuz aşkın iyileştirir.",
        challenges: "Aşırı idealleştirme hayal kırıklığına yol açabilir. Partnerini gerçekçi gör.",
        advice: "Kendini duygusal tükenmişlikten koru – sağlıklı sınırlar öz-sevgidir."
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
        opportunities: "Leadership positions beckon. Your assertiveness is rewarded.",
        challenges: "Impulsivity could lead to conflicts with colleagues. Practice diplomatic communication.",
        advice: "Plan long-term – spontaneous decisions aren't always best in business."
      },
      es: {
        theme: "Liderazgo e iniciativa moldean tu energía profesional",
        currentEnergy: "Tu espíritu pionero abre nuevos caminos profesionales. Estás listo para tomar riesgos.",
        opportunities: "Posiciones de liderazgo te esperan. Tu asertividad es recompensada.",
        challenges: "La impulsividad podría causar conflictos con colegas. Practica comunicación diplomática.",
        advice: "Planifica a largo plazo – las decisiones espontáneas no siempre son las mejores en los negocios."
      },
      fr: {
        theme: "Leadership et initiative façonnent ton énergie professionnelle",
        currentEnergy: "Ton esprit pionnier ouvre de nouvelles voies professionnelles. Tu es prêt à prendre des risques.",
        opportunities: "Des postes de leadership t'attendent. Ton assurance est récompensée.",
        challenges: "L'impulsivité pourrait créer des conflits. Pratique la communication diplomatique.",
        advice: "Planifie à long terme – les décisions spontanées ne sont pas toujours les meilleures."
      },
      it: {
        theme: "Leadership e iniziativa plasmano la tua energia professionale",
        currentEnergy: "Il tuo spirito pionieristico apre nuove strade professionali. Sei pronto a correre rischi.",
        opportunities: "Posizioni di leadership ti aspettano. La tua assertività è premiata.",
        challenges: "L'impulsività potrebbe causare conflitti con i colleghi. Pratica comunicazione diplomatica.",
        advice: "Pianifica a lungo termine – le decisioni spontanee non sono sempre le migliori negli affari."
      },
      tr: {
        theme: "Liderlik ve inisiyatif kariyer enerjini şekillendiriyor",
        currentEnergy: "Öncü ruhun yeni profesyonel yollar açıyor. Risk almaya hazırsın.",
        opportunities: "Liderlik pozisyonları el sallıyor. Kararlılığın ödüllendiriliyor.",
        challenges: "Dürtüsellik meslektaşlarla çatışmalara yol açabilir. Diplomatik iletişim uygula.",
        advice: "Uzun vadeli planla – anlık kararlar iş hayatında her zaman en iyisi değil."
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
        challenges: "Resistance to change could hold you back. Be open to new things.",
        advice: "Diversify your skills – adaptability ensures long-term success."
      },
      es: {
        theme: "Constancia y calidad definen tu energía profesional",
        currentEnergy: "Tu perseverancia lleva al éxito sostenible. Construyes bases sólidas.",
        opportunities: "La estabilidad financiera te espera. Tu confiabilidad es apreciada.",
        challenges: "La resistencia al cambio podría frenarte. Sé abierto a lo nuevo.",
        advice: "Diversifica tus habilidades – la adaptabilidad asegura el éxito a largo plazo."
      },
      fr: {
        theme: "Constance et qualité définissent ton énergie professionnelle",
        currentEnergy: "Ta persévérance mène au succès durable. Tu construis des fondations solides.",
        opportunities: "La stabilité financière t'attend. Ta fiabilité est appréciée.",
        challenges: "La résistance au changement pourrait te freiner. Sois ouvert à la nouveauté.",
        advice: "Diversifie tes compétences – l'adaptabilité assure le succès à long terme."
      },
      it: {
        theme: "Costanza e qualità definiscono la tua energia professionale",
        currentEnergy: "La tua perseveranza porta al successo sostenibile. Costruisci basi solide.",
        opportunities: "La stabilità finanziaria ti aspetta. La tua affidabilità è apprezzata.",
        challenges: "La resistenza al cambiamento potrebbe frenarti. Sii aperto alle novità.",
        advice: "Diversifica le tue competenze – l'adattabilità assicura il successo a lungo termine."
      },
      tr: {
        theme: "Tutarlılık ve kalite kariyer enerjini tanımlıyor",
        currentEnergy: "Azmin sürdürülebilir başarıya götürüyor. Sağlam temeller inşa ediyorsun.",
        opportunities: "Finansal istikrar seni bekliyor. Güvenilirliğin takdir ediliyor.",
        challenges: "Değişime direnç seni geri tutabilir. Yeniliklere açık ol.",
        advice: "Becerilerini çeşitlendir – uyum sağlama yeteneği uzun vadeli başarıyı garantiler."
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
        opportunities: "Networking brings new possibilities. Your ideas are heard.",
        challenges: "Too many projects at once could overwhelm you. Focus.",
        advice: "Finish projects – perseverance is as important as creativity."
      },
      es: {
        theme: "Versatilidad y comunicación moldean tu energía profesional",
        currentEnergy: "Tu adaptabilidad te hace valioso en entornos cambiantes.",
        opportunities: "El networking trae nuevas posibilidades. Tus ideas son escuchadas.",
        challenges: "Demasiados proyectos a la vez podrían abrumarte. Concéntrate.",
        advice: "Termina los proyectos – la perseverancia es tan importante como la creatividad."
      },
      fr: {
        theme: "Polyvalence et communication façonnent ton énergie professionnelle",
        currentEnergy: "Ton adaptabilité te rend précieux dans les environnements changeants.",
        opportunities: "Le networking apporte de nouvelles possibilités. Tes idées sont entendues.",
        challenges: "Trop de projets à la fois pourraient te submerger. Concentre-toi.",
        advice: "Termine tes projets – la persévérance est aussi importante que la créativité."
      },
      it: {
        theme: "Versatilità e comunicazione plasmano la tua energia professionale",
        currentEnergy: "La tua adattabilità ti rende prezioso in ambienti mutevoli.",
        opportunities: "Il networking porta nuove possibilità. Le tue idee vengono ascoltate.",
        challenges: "Troppi progetti contemporaneamente potrebbero sopraffarti. Concentrati.",
        advice: "Porta a termine i progetti – la perseveranza è importante quanto la creatività."
      },
      tr: {
        theme: "Çok yönlülük ve iletişim kariyer enerjini şekillendiriyor",
        currentEnergy: "Uyum yeteneğin seni değişen ortamlarda değerli kılıyor.",
        opportunities: "Networking yeni olanaklar getiriyor. Fikirlerin duyuluyor.",
        challenges: "Aynı anda çok fazla proje seni bunaltabilir. Odaklan.",
        advice: "Projeleri bitir – sebat yaratıcılık kadar önemli."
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
        currentEnergy: "Your empathetic leadership style creates loyal teams. You sense market trends.",
        opportunities: "Caring professions thrive. Your emotional intelligence is in demand.",
        challenges: "Oversensitivity to criticism could be hindering. Separate personal from professional.",
        advice: "Use your intuition strategically – it's a valuable business tool."
      },
      es: {
        theme: "Cuidado e intuición definen tu energía profesional",
        currentEnergy: "Tu estilo de liderazgo empático crea equipos leales. Percibes tendencias del mercado.",
        opportunities: "Las profesiones de cuidado prosperan. Tu inteligencia emocional está en demanda.",
        challenges: "La hipersensibilidad a las críticas podría ser un obstáculo. Separa lo personal de lo profesional.",
        advice: "Usa tu intuición estratégicamente – es una herramienta de negocios valiosa."
      },
      fr: {
        theme: "Bienveillance et intuition définissent ton énergie professionnelle",
        currentEnergy: "Ton style de leadership empathique crée des équipes loyales. Tu sens les tendances.",
        opportunities: "Les métiers du soin prospèrent. Ton intelligence émotionnelle est recherchée.",
        challenges: "L'hypersensibilité aux critiques pourrait te freiner. Sépare personnel et professionnel.",
        advice: "Utilise ton intuition stratégiquement – c'est un outil précieux en affaires."
      },
      it: {
        theme: "Premura e intuizione definiscono la tua energia professionale",
        currentEnergy: "Il tuo stile di leadership empatico crea team leali. Percepisci le tendenze del mercato.",
        opportunities: "Le professioni di cura prosperano. La tua intelligenza emotiva è richiesta.",
        challenges: "L'ipersensibilità alle critiche potrebbe essere un ostacolo. Separa personale e professionale.",
        advice: "Usa la tua intuizione strategicamente – è uno strumento prezioso negli affari."
      },
      tr: {
        theme: "Şefkat ve sezgi kariyer enerjini tanımlıyor",
        currentEnergy: "Empatik liderlik tarzın sadık takımlar yaratıyor. Pazar eğilimlerini hissediyorsun.",
        opportunities: "Bakım meslekleri gelişiyor. Duygusal zekan talep görüyor.",
        challenges: "Eleştiriye aşırı duyarlılık engel olabilir. Kişisel ve profesyonel olanı ayır.",
        advice: "Sezgini stratejik kullan – değerli bir iş aracı."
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
        challenges: "Ego conflicts with authorities are possible. Learn to step back sometimes.",
        advice: "Promote others – true leadership shows in the team's success."
      },
      es: {
        theme: "Creatividad y presencia moldean tu energía profesional",
        currentEnergy: "Tu carisma natural te convierte en el centro de atención. Los proyectos creativos prosperan.",
        opportunities: "Las apariciones públicas traen reconocimiento. Tu visión inspira a otros.",
        challenges: "Los conflictos de ego con autoridades son posibles. Aprende a retroceder a veces.",
        advice: "Promueve a otros – el verdadero liderazgo se muestra en el éxito del equipo."
      },
      fr: {
        theme: "Créativité et présence façonnent ton énergie professionnelle",
        currentEnergy: "Ton charisme naturel fait de toi le centre de l'attention. Les projets créatifs prospèrent.",
        opportunities: "Les apparitions publiques apportent la reconnaissance. Ta vision inspire les autres.",
        challenges: "Des conflits d'ego avec les autorités sont possibles. Apprends à te retirer parfois.",
        advice: "Mets les autres en avant – le vrai leadership se montre dans le succès de l'équipe."
      },
      it: {
        theme: "Creatività e presenza plasmano la tua energia professionale",
        currentEnergy: "Il tuo carisma naturale ti rende il centro dell'attenzione. I progetti creativi prosperano.",
        opportunities: "Le apparizioni pubbliche portano riconoscimento. La tua visione ispira gli altri.",
        challenges: "Conflitti di ego con le autorità sono possibili. Impara a fare un passo indietro.",
        advice: "Promuovi gli altri – la vera leadership si mostra nel successo del team."
      },
      tr: {
        theme: "Yaratıcılık ve varlık kariyer enerjini şekillendiriyor",
        currentEnergy: "Doğal karizma seni ilgi odağı yapıyor. Yaratıcı projeler gelişiyor.",
        opportunities: "Kamusal görünümler tanınırlık getiriyor. Vizyonun başkalarına ilham veriyor.",
        challenges: "Otoritelerle ego çatışmaları mümkün. Bazen geri adım atmayı öğren.",
        advice: "Başkalarını yükselt – gerçek liderlik takımın başarısında gösterilir."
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
        currentEnergy: "Your eye for detail makes you indispensable. System optimization is your strength.",
        opportunities: "Specialization brings recognition. Your accuracy is appreciated.",
        challenges: "Perfectionism could lead to burnout. Set realistic standards.",
        advice: "Delegate tasks – you don't have to control everything yourself."
      },
      es: {
        theme: "Precisión y análisis definen tu energía profesional",
        currentEnergy: "Tu ojo para el detalle te hace indispensable. La optimización de sistemas es tu fortaleza.",
        opportunities: "La especialización trae reconocimiento. Tu precisión es apreciada.",
        challenges: "El perfeccionismo podría llevar al agotamiento. Establece estándares realistas.",
        advice: "Delega tareas – no tienes que controlarlo todo tú mismo."
      },
      fr: {
        theme: "Précision et analyse définissent ton énergie professionnelle",
        currentEnergy: "Ton œil pour le détail te rend indispensable. L'optimisation des systèmes est ta force.",
        opportunities: "La spécialisation apporte la reconnaissance. Ta précision est appréciée.",
        challenges: "Le perfectionnisme pourrait mener au burnout. Fixe des standards réalistes.",
        advice: "Délègue des tâches – tu n'as pas besoin de tout contrôler toi-même."
      },
      it: {
        theme: "Precisione e analisi definiscono la tua energia professionale",
        currentEnergy: "Il tuo occhio per i dettagli ti rende indispensabile. L'ottimizzazione dei sistemi è il tuo punto di forza.",
        opportunities: "La specializzazione porta riconoscimento. La tua precisione è apprezzata.",
        challenges: "Il perfezionismo potrebbe portare al burnout. Stabilisci standard realistici.",
        advice: "Delega compiti – non devi controllare tutto da solo."
      },
      tr: {
        theme: "Hassasiyet ve analiz kariyer enerjini tanımlıyor",
        currentEnergy: "Detaylara dikkat seni vazgeçilmez kılıyor. Sistem optimizasyonu güçlü yanın.",
        opportunities: "Uzmanlaşma tanınırlık getiriyor. Doğruluğun takdir ediliyor.",
        challenges: "Mükemmeliyetçilik tükenmişliğe yol açabilir. Gerçekçi standartlar belirle.",
        advice: "Görevleri delege et – her şeyi kendin kontrol etmek zorunda değilsin."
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
        theme: "Colaboración y estética moldean tu energía profesional",
        currentEnergy: "Tus habilidades diplomáticas te hacen un mediador ideal. Las asociaciones prosperan.",
        opportunities: "Las industrias creativas llaman. Tu sentido del equilibrio es apreciado.",
        challenges: "La indecisión podría retrasar proyectos. Toma decisiones oportunas.",
        advice: "Mantente firme en tus decisiones – no todos estarán siempre satisfechos."
      },
      fr: {
        theme: "Collaboration et esthétique façonnent ton énergie professionnelle",
        currentEnergy: "Tes compétences diplomatiques font de toi un médiateur idéal. Les partenariats prospèrent.",
        opportunities: "Les industries créatives t'appellent. Ton sens de l'équilibre est apprécié.",
        challenges: "L'indécision pourrait retarder les projets. Prends des décisions en temps voulu.",
        advice: "Assume tes décisions – tout le monde ne sera pas toujours satisfait."
      },
      it: {
        theme: "Collaborazione ed estetica plasmano la tua energia professionale",
        currentEnergy: "Le tue capacità diplomatiche ti rendono un mediatore ideale. Le partnership prosperano.",
        opportunities: "Le industrie creative chiamano. Il tuo senso dell'equilibrio è apprezzato.",
        challenges: "L'indecisione potrebbe ritardare i progetti. Prendi decisioni tempestive.",
        advice: "Mantieni le tue decisioni – non tutti saranno sempre soddisfatti."
      },
      tr: {
        theme: "İşbirliği ve estetik kariyer enerjini şekillendiriyor",
        currentEnergy: "Diplomatik becerilerin seni ideal bir arabulucu yapıyor. Ortaklıklar gelişiyor.",
        opportunities: "Yaratıcı sektörler çağırıyor. Denge anlayışın takdir ediliyor.",
        challenges: "Kararsızlık projeleri geciktirebilir. Zamanında kararlar al.",
        advice: "Kararlarının arkasında dur – herkes her zaman memnun olmayacak."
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
        currentEnergy: "Your ability to see beneath the surface brings breakthroughs. You recognize hidden potentials.",
        opportunities: "Research and transformation bring success. Your persistence pays off.",
        challenges: "Need for control could burden teams. Trust others too.",
        advice: "Share your knowledge generously – power through knowledge isn't true strength."
      },
      es: {
        theme: "Profundidad y estrategia definen tu energía profesional",
        currentEnergy: "Tu capacidad de ver bajo la superficie trae avances. Reconoces potenciales ocultos.",
        opportunities: "La investigación y transformación traen éxito. Tu persistencia da frutos.",
        challenges: "La necesidad de control podría sobrecargar equipos. Confía también en otros.",
        advice: "Comparte tu conocimiento generosamente – el poder a través del conocimiento no es verdadera fuerza."
      },
      fr: {
        theme: "Profondeur et stratégie définissent ton énergie professionnelle",
        currentEnergy: "Ta capacité à voir sous la surface apporte des percées. Tu reconnais les potentiels cachés.",
        opportunities: "Recherche et transformation apportent le succès. Ta persévérance paie.",
        challenges: "Le besoin de contrôle pourrait peser sur les équipes. Fais aussi confiance aux autres.",
        advice: "Partage tes connaissances généreusement – le pouvoir par le savoir n'est pas une vraie force."
      },
      it: {
        theme: "Profondità e strategia definiscono la tua energia professionale",
        currentEnergy: "La tua capacità di vedere sotto la superficie porta scoperte. Riconosci potenziali nascosti.",
        opportunities: "Ricerca e trasformazione portano successo. La tua persistenza paga.",
        challenges: "Il bisogno di controllo potrebbe gravare sui team. Fidati anche degli altri.",
        advice: "Condividi la tua conoscenza generosamente – il potere attraverso la conoscenza non è vera forza."
      },
      tr: {
        theme: "Derinlik ve strateji kariyer enerjini tanımlıyor",
        currentEnergy: "Yüzeyin altını görme yeteneğin atılımlar getiriyor. Gizli potansiyelleri fark ediyorsun.",
        opportunities: "Araştırma ve dönüşüm başarı getiriyor. Azmin karşılığını veriyor.",
        challenges: "Kontrol ihtiyacı takımları zorlayabilir. Başkalarına da güven.",
        advice: "Bilgini cömertçe paylaş – bilgi yoluyla güç gerçek güç değil."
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
        currentEnergy: "Your global thinking opens international opportunities. You inspire with big ideas.",
        opportunities: "Education and travel advance career. Your optimism is contagious.",
        challenges: "Exaggeration and lack of details could cause problems. Be realistic.",
        advice: "Work on implementation – big visions need concrete steps."
      },
      es: {
        theme: "Visión y expansión moldean tu energía profesional",
        currentEnergy: "Tu pensamiento global abre oportunidades internacionales. Inspiras con grandes ideas.",
        opportunities: "La educación y los viajes impulsan la carrera. Tu optimismo es contagioso.",
        challenges: "La exageración y falta de detalles podrían causar problemas. Sé realista.",
        advice: "Trabaja en la implementación – las grandes visiones necesitan pasos concretos."
      },
      fr: {
        theme: "Vision et expansion façonnent ton énergie professionnelle",
        currentEnergy: "Ta pensée globale ouvre des opportunités internationales. Tu inspires avec de grandes idées.",
        opportunities: "L'éducation et les voyages font avancer la carrière. Ton optimisme est contagieux.",
        challenges: "L'exagération et le manque de détails pourraient poser problème. Sois réaliste.",
        advice: "Travaille sur la mise en œuvre – les grandes visions ont besoin d'étapes concrètes."
      },
      it: {
        theme: "Visione ed espansione plasmano la tua energia professionale",
        currentEnergy: "Il tuo pensiero globale apre opportunità internazionali. Ispiri con grandi idee.",
        opportunities: "Istruzione e viaggi fanno avanzare la carriera. Il tuo ottimismo è contagioso.",
        challenges: "L'esagerazione e la mancanza di dettagli potrebbero causare problemi. Sii realistico.",
        advice: "Lavora sull'implementazione – le grandi visioni hanno bisogno di passi concreti."
      },
      tr: {
        theme: "Vizyon ve genişleme kariyer enerjini şekillendiriyor",
        currentEnergy: "Küresel düşüncen uluslararası fırsatlar açıyor. Büyük fikirlerle ilham veriyorsun.",
        opportunities: "Eğitim ve seyahat kariyeri ilerletiyor. İyimserliğin bulaşıcı.",
        challenges: "Abartma ve detay eksikliği sorunlara neden olabilir. Gerçekçi ol.",
        advice: "Uygulama üzerinde çalış – büyük vizyonlar somut adımlara ihtiyaç duyar."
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
        theme: "Ambición y estructura definen tu energía profesional",
        currentEnergy: "Tu pensamiento a largo plazo trae éxito sostenible. Subes constantemente la escalera profesional.",
        opportunities: "Las posiciones de liderazgo están al alcance. Tu disciplina es recompensada.",
        challenges: "Las tendencias adictas al trabajo podrían afectar la salud y las relaciones. Establece límites.",
        advice: "Celebra también los pequeños éxitos – el camino es tan importante como el destino."
      },
      fr: {
        theme: "Ambition et structure définissent ton énergie professionnelle",
        currentEnergy: "Ta pensée à long terme apporte un succès durable. Tu gravis régulièrement les échelons.",
        opportunities: "Les postes de direction sont à portée de main. Ta discipline est récompensée.",
        challenges: "Le workaholisme pourrait affecter santé et relations. Fixe des limites.",
        advice: "Célèbre aussi les petits succès – le voyage compte autant que la destination."
      },
      it: {
        theme: "Ambizione e struttura definiscono la tua energia professionale",
        currentEnergy: "Il tuo pensiero a lungo termine porta successo sostenibile. Sali costantemente la scala della carriera.",
        opportunities: "Le posizioni di leadership sono a portata di mano. La tua disciplina è premiata.",
        challenges: "Le tendenze workaholic potrebbero gravare su salute e relazioni. Stabilisci confini.",
        advice: "Celebra anche i piccoli successi – il viaggio è importante quanto la destinazione."
      },
      tr: {
        theme: "Hırs ve yapı kariyer enerjini tanımlıyor",
        currentEnergy: "Uzun vadeli düşüncen sürdürülebilir başarı getiriyor. Kariyer merdivenini istikrarlı tırmanıyorsun.",
        opportunities: "Liderlik pozisyonları erişim mesafesinde. Disiplinin ödüllendiriliyor.",
        challenges: "İş bağımlılığı eğilimleri sağlık ve ilişkileri zorlayabilir. Sınırlar koy.",
        advice: "Küçük başarıları da kutla – yolculuk varış noktası kadar önemli."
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
        challenges: "Too much rebellion could hinder career. Choose your battles wisely.",
        advice: "Connect vision with pragmatism – revolutionary ideas need implementation strategies too."
      },
      es: {
        theme: "Innovación y originalidad moldean tu energía profesional",
        currentEnergy: "Tu pensamiento poco convencional trae avances. Ves lo que otros pasan por alto.",
        opportunities: "La tecnología y campos humanitarios llaman. Tus ideas están adelantadas a su tiempo.",
        challenges: "Demasiada rebelión podría obstaculizar la carrera. Elige tus batallas sabiamente.",
        advice: "Conecta la visión con el pragmatismo – las ideas revolucionarias también necesitan estrategias de implementación."
      },
      fr: {
        theme: "Innovation et originalité façonnent ton énergie professionnelle",
        currentEnergy: "Ta pensée non conventionnelle apporte des percées. Tu vois ce que les autres manquent.",
        opportunities: "Technologie et domaines humanitaires t'appellent. Tes idées sont en avance.",
        challenges: "Trop de rébellion pourrait freiner la carrière. Choisis tes batailles sagement.",
        advice: "Allie vision et pragmatisme – les idées révolutionnaires ont aussi besoin de stratégies."
      },
      it: {
        theme: "Innovazione e originalità plasmano la tua energia professionale",
        currentEnergy: "Il tuo pensiero non convenzionale porta scoperte. Vedi ciò che gli altri trascurano.",
        opportunities: "Tecnologia e settori umanitari chiamano. Le tue idee sono in anticipo sui tempi.",
        challenges: "Troppa ribellione potrebbe ostacolare la carriera. Scegli le tue battaglie con saggezza.",
        advice: "Collega visione e pragmatismo – le idee rivoluzionarie hanno bisogno anche di strategie di implementazione."
      },
      tr: {
        theme: "Yenilik ve özgünlük kariyer enerjini şekillendiriyor",
        currentEnergy: "Alışılmadık düşüncen atılımlar getiriyor. Başkalarının gözden kaçırdığını görüyorsun.",
        opportunities: "Teknoloji ve insani alanlar çağırıyor. Fikirlerin zamanının ötesinde.",
        challenges: "Çok fazla isyan kariyeri engelleyebilir. Savaşlarını akıllıca seç.",
        advice: "Vizyonu pragmatizmle birleştir – devrimci fikirler de uygulama stratejilerine ihtiyaç duyar."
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
        theme: "Creatividad y empatía definen tu energía profesional",
        currentEnergy: "Tu sensibilidad artística aporta perspectivas únicas. Sientes lo que el mercado necesita.",
        opportunities: "Las profesiones creativas y de sanación prosperan. Tu intuición te guía.",
        challenges: "La falta de límites podría llevar al agotamiento. Estructura tu jornada laboral.",
        advice: "Confía en tu visión creativa – tu perspectiva única es una ventaja comercial."
      },
      fr: {
        theme: "Créativité et empathie définissent ton énergie professionnelle",
        currentEnergy: "Ta sensibilité artistique apporte des perspectives uniques. Tu sens ce dont le marché a besoin.",
        opportunities: "Les métiers créatifs et de guérison prospèrent. Ton intuition te guide.",
        challenges: "Le manque de limites pourrait mener à l'épuisement. Structure ta journée de travail.",
        advice: "Fais confiance à ta vision créative – ta perspective unique est un avantage commercial."
      },
      it: {
        theme: "Creatività ed empatia definiscono la tua energia professionale",
        currentEnergy: "La tua sensibilità artistica porta prospettive uniche. Senti ciò di cui il mercato ha bisogno.",
        opportunities: "Le professioni creative e di guarigione prosperano. La tua intuizione ti guida.",
        challenges: "La mancanza di confini potrebbe portare all'esaurimento. Struttura la tua giornata lavorativa.",
        advice: "Fidati della tua visione creativa – la tua prospettiva unica è un vantaggio commerciale."
      },
      tr: {
        theme: "Yaratıcılık ve empati kariyer enerjini tanımlıyor",
        currentEnergy: "Sanatsal duyarlılığın benzersiz perspektifler getiriyor. Pazarın neye ihtiyacı olduğunu hissediyorsun.",
        opportunities: "Yaratıcı ve şifa meslekleri gelişiyor. Sezgin seni yönlendiriyor.",
        challenges: "Sınır eksikliği tükenmişliğe yol açabilir. İş gününü yapılandır.",
        advice: "Yaratıcı vizyonuna güven – benzersiz bakış açın bir iş avantajı."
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
        opportunities: "Investments in startups or own projects may pay off.",
        challenges: "Impulsive purchases could strain the budget. Plan before major expenses.",
        advice: "Balance risk with strategy – not every quick opportunity is a good one."
      },
      es: {
        theme: "Coraje y decisiones rápidas moldean tu energía financiera",
        currentEnergy: "Tu espíritu emprendedor puede llevar a avances financieros.",
        opportunities: "Las inversiones en startups o proyectos propios pueden dar frutos.",
        challenges: "Las compras impulsivas podrían afectar el presupuesto. Planifica antes de gastos mayores.",
        advice: "Equilibra el riesgo con la estrategia – no toda oportunidad rápida es buena."
      },
      fr: {
        theme: "Courage et décisions rapides façonnent ton énergie financière",
        currentEnergy: "Ton esprit entrepreneurial peut mener à des percées financières.",
        opportunities: "Les investissements dans des startups ou projets personnels peuvent rapporter.",
        challenges: "Les achats impulsifs pourraient grever le budget. Planifie avant les grandes dépenses.",
        advice: "Équilibre le risque avec la stratégie – chaque opportunité rapide n'est pas bonne."
      },
      it: {
        theme: "Coraggio e decisioni rapide plasmano la tua energia finanziaria",
        currentEnergy: "Il tuo spirito imprenditoriale può portare a scoperte finanziarie.",
        opportunities: "Gli investimenti in startup o progetti propri possono dare frutti.",
        challenges: "Gli acquisti impulsivi potrebbero gravare sul budget. Pianifica prima delle spese maggiori.",
        advice: "Bilancia il rischio con la strategia – non ogni opportunità veloce è buona."
      },
      tr: {
        theme: "Cesaret ve hızlı kararlar finansal enerjini şekillendiriyor",
        currentEnergy: "Girişimci ruhun finansal atılımlara yol açabilir.",
        opportunities: "Startup'lara veya kendi projelerine yatırımlar karşılık verebilir.",
        challenges: "Dürtüsel alışverişler bütçeyi zorlayabilir. Büyük harcamalardan önce planla.",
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
        theme: "Security and long-term building define your financial energy",
        currentEnergy: "Your sense of value leads to wise investments. Patience pays off.",
        opportunities: "Real estate and material goods bring stability. Saving is worthwhile.",
        challenges: "Excessive materialism could become a trap. Redefine true wealth.",
        advice: "Invest in experiences too – quality of life is more than account balance."
      },
      es: {
        theme: "Seguridad y construcción a largo plazo definen tu energía financiera",
        currentEnergy: "Tu sentido del valor lleva a inversiones sabias. La paciencia da frutos.",
        opportunities: "Los bienes raíces y materiales traen estabilidad. Ahorrar vale la pena.",
        challenges: "El materialismo excesivo podría convertirse en una trampa. Redefine la verdadera riqueza.",
        advice: "Invierte también en experiencias – la calidad de vida es más que el saldo de la cuenta."
      },
      fr: {
        theme: "Sécurité et construction à long terme définissent ton énergie financière",
        currentEnergy: "Ton sens de la valeur mène à des investissements sages. La patience paie.",
        opportunities: "L'immobilier et les biens matériels apportent la stabilité. Épargner vaut le coup.",
        challenges: "Le matérialisme excessif pourrait devenir un piège. Redéfinis la vraie richesse.",
        advice: "Investis aussi dans les expériences – la qualité de vie dépasse le solde du compte."
      },
      it: {
        theme: "Sicurezza e costruzione a lungo termine definiscono la tua energia finanziaria",
        currentEnergy: "Il tuo senso del valore porta a investimenti saggi. La pazienza paga.",
        opportunities: "Immobili e beni materiali portano stabilità. Risparmiare vale la pena.",
        challenges: "L'eccessivo materialismo potrebbe diventare una trappola. Ridefinisci la vera ricchezza.",
        advice: "Investi anche in esperienze – la qualità della vita è più del saldo del conto."
      },
      tr: {
        theme: "Güvenlik ve uzun vadeli inşa finansal enerjini tanımlıyor",
        currentEnergy: "Değer anlayışın akıllı yatırımlara yönlendiriyor. Sabır karşılık veriyor.",
        opportunities: "Gayrimenkul ve maddi varlıklar istikrar getiriyor. Tasarruf değerli.",
        challenges: "Aşırı materyalizm bir tuzağa dönüşebilir. Gerçek zenginliği yeniden tanımla.",
        advice: "Deneyimlere de yatırım yap – yaşam kalitesi hesap bakiyesinden fazlası."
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
        currentEnergy: "Your adaptability enables diverse income opportunities.",
        opportunities: "Side businesses and digital income sources prosper.",
        challenges: "Scatteredness could lead to financial losses. Keep track.",
        advice: "Consolidate your finances – clear structure helps with wealth building."
      },
      es: {
        theme: "Flexibilidad y múltiples fuentes de ingresos moldean tu energía financiera",
        currentEnergy: "Tu adaptabilidad permite diversas oportunidades de ingresos.",
        opportunities: "Los negocios secundarios y las fuentes de ingresos digitales prosperan.",
        challenges: "La dispersión podría llevar a pérdidas financieras. Mantén el control.",
        advice: "Consolida tus finanzas – una estructura clara ayuda a construir riqueza."
      },
      fr: {
        theme: "Flexibilité et sources de revenus multiples façonnent ton énergie financière",
        currentEnergy: "Ton adaptabilité permet diverses opportunités de revenus.",
        opportunities: "Les activités secondaires et revenus numériques prospèrent.",
        challenges: "L'éparpillement pourrait mener à des pertes. Garde une vue d'ensemble.",
        advice: "Consolide tes finances – une structure claire aide à construire la richesse."
      },
      it: {
        theme: "Flessibilità e molteplici fonti di reddito plasmano la tua energia finanziaria",
        currentEnergy: "La tua adattabilità permette diverse opportunità di reddito.",
        opportunities: "Attività secondarie e fonti di reddito digitali prosperano.",
        challenges: "La dispersione potrebbe portare a perdite finanziarie. Tieni traccia.",
        advice: "Consolida le tue finanze – una struttura chiara aiuta nella costruzione del patrimonio."
      },
      tr: {
        theme: "Esneklik ve çoklu gelir kaynakları finansal enerjini şekillendiriyor",
        currentEnergy: "Uyum yeteneğin çeşitli gelir fırsatları sağlıyor.",
        opportunities: "Yan işler ve dijital gelir kaynakları gelişiyor.",
        challenges: "Dağınıklık finansal kayıplara yol açabilir. Takibi kaybet.",
        advice: "Finanslarını konsolide et – net yapı servet oluşturmaya yardımcı olur."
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
        theme: "Security and family welfare define your financial energy",
        currentEnergy: "Your desire for financial security motivates wise saving.",
        opportunities: "Investments in home and family bring emotional returns.",
        challenges: "Emotional spending in stressful situations could strain the budget.",
        advice: "Separate emotional needs from financial decisions."
      },
      es: {
        theme: "Seguridad y bienestar familiar definen tu energía financiera",
        currentEnergy: "Tu deseo de seguridad financiera motiva el ahorro inteligente.",
        opportunities: "Las inversiones en hogar y familia traen retornos emocionales.",
        challenges: "Gastar emocionalmente en situaciones estresantes podría afectar el presupuesto.",
        advice: "Separa las necesidades emocionales de las decisiones financieras."
      },
      fr: {
        theme: "Sécurité et bien-être familial définissent ton énergie financière",
        currentEnergy: "Ton désir de sécurité financière motive une épargne sage.",
        opportunities: "Les investissements dans le foyer et la famille apportent des retours émotionnels.",
        challenges: "Les dépenses émotionnelles en situation de stress pourraient grever le budget.",
        advice: "Sépare les besoins émotionnels des décisions financières."
      },
      it: {
        theme: "Sicurezza e benessere familiare definiscono la tua energia finanziaria",
        currentEnergy: "Il tuo desiderio di sicurezza finanziaria motiva un risparmio saggio.",
        opportunities: "Gli investimenti in casa e famiglia portano rendimenti emotivi.",
        challenges: "Le spese emotive in situazioni stressanti potrebbero gravare sul budget.",
        advice: "Separa i bisogni emotivi dalle decisioni finanziarie."
      },
      tr: {
        theme: "Güvenlik ve aile refahı finansal enerjini tanımlıyor",
        currentEnergy: "Finansal güvenlik arzun akıllı tasarrufu motive ediyor.",
        opportunities: "Ev ve aileye yatırımlar duygusal getiri sağlıyor.",
        challenges: "Stresli durumlarda duygusal harcama bütçeyi zorlayabilir.",
        advice: "Duygusal ihtiyaçları finansal kararlardan ayır."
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
        currentEnergy: "Your desire for quality leads to investments in excellence.",
        opportunities: "Creative projects and self-employment can be lucrative.",
        challenges: "The desire to impress could lead to excessive spending.",
        advice: "True wealth isn't just external – invest in inner values too."
      },
      es: {
        theme: "Generosidad y autoexpresión moldean tu energía financiera",
        currentEnergy: "Tu deseo de calidad lleva a inversiones en excelencia.",
        opportunities: "Los proyectos creativos y el autoempleo pueden ser lucrativos.",
        challenges: "El deseo de impresionar podría llevar a gastos excesivos.",
        advice: "La verdadera riqueza no es solo externa – invierte también en valores internos."
      },
      fr: {
        theme: "Générosité et expression personnelle façonnent ton énergie financière",
        currentEnergy: "Ton désir de qualité mène à des investissements d'excellence.",
        opportunities: "Projets créatifs et travail indépendant peuvent être lucratifs.",
        challenges: "Le désir d'impressionner pourrait mener à des dépenses excessives.",
        advice: "La vraie richesse n'est pas qu'extérieure – investis aussi dans les valeurs intérieures."
      },
      it: {
        theme: "Generosità e autoespressione plasmano la tua energia finanziaria",
        currentEnergy: "Il tuo desiderio di qualità porta a investimenti nell'eccellenza.",
        opportunities: "Progetti creativi e lavoro autonomo possono essere redditizi.",
        challenges: "Il desiderio di impressionare potrebbe portare a spese eccessive.",
        advice: "La vera ricchezza non è solo esterna – investi anche in valori interiori."
      },
      tr: {
        theme: "Cömertlik ve kendini ifade finansal enerjini şekillendiriyor",
        currentEnergy: "Kalite arzun mükemmelliğe yatırımlara yönlendiriyor.",
        opportunities: "Yaratıcı projeler ve serbest çalışma kazançlı olabilir.",
        challenges: "Etkileme arzusu aşırı harcamaya yol açabilir.",
        advice: "Gerçek zenginlik sadece dışsal değil – iç değerlere de yatırım yap."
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
        currentEnergy: "Your detailed budget management leads to financial stability.",
        opportunities: "Long-term savings plans and thoughtful investments pay off.",
        challenges: "Excessive frugality could limit enjoyment of life. Treat yourself too.",
        advice: "Find balance between saving and living – money is a tool, not a goal."
      },
      es: {
        theme: "Análisis y frugalidad definen tu energía financiera",
        currentEnergy: "Tu gestión detallada del presupuesto lleva a la estabilidad financiera.",
        opportunities: "Los planes de ahorro a largo plazo e inversiones reflexivas dan frutos.",
        challenges: "La frugalidad excesiva podría limitar el disfrute de la vida. Date un gusto también.",
        advice: "Encuentra equilibrio entre ahorrar y vivir – el dinero es una herramienta, no un objetivo."
      },
      fr: {
        theme: "Analyse et frugalité définissent ton énergie financière",
        currentEnergy: "Ta gestion budgétaire détaillée mène à la stabilité financière.",
        opportunities: "Les plans d'épargne à long terme et investissements réfléchis rapportent.",
        challenges: "Une frugalité excessive pourrait limiter la joie de vivre. Fais-toi plaisir aussi.",
        advice: "Trouve l'équilibre entre épargner et vivre – l'argent est un outil, pas un but."
      },
      it: {
        theme: "Analisi e frugalità definiscono la tua energia finanziaria",
        currentEnergy: "La tua gestione dettagliata del budget porta alla stabilità finanziaria.",
        opportunities: "Piani di risparmio a lungo termine e investimenti ponderati pagano.",
        challenges: "L'eccessiva frugalità potrebbe limitare il godimento della vita. Concediti qualcosa.",
        advice: "Trova equilibrio tra risparmiare e vivere – il denaro è uno strumento, non un obiettivo."
      },
      tr: {
        theme: "Analiz ve tutumluluk finansal enerjini tanımlıyor",
        currentEnergy: "Detaylı bütçe yönetimin finansal istikrara yönlendiriyor.",
        opportunities: "Uzun vadeli tasarruf planları ve düşünceli yatırımlar karşılık veriyor.",
        challenges: "Aşırı tutumluluk yaşam keyfini sınırlayabilir. Kendine de bir şeyler al.",
        advice: "Tasarruf ve yaşam arasında denge bul – para bir araç, hedef değil."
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
        opportunities: "Business partnerships can be profitable. Art as investment pays off.",
        challenges: "Indecisiveness could lead to missed opportunities.",
        advice: "Make uncomfortable financial decisions too – harmony isn't always possible."
      },
      es: {
        theme: "Equilibrio y asociaciones moldean tu energía financiera",
        currentEnergy: "Tu sentido de la justicia lleva a decisiones financieras equilibradas.",
        opportunities: "Las asociaciones comerciales pueden ser rentables. El arte como inversión vale la pena.",
        challenges: "La indecisión podría llevar a oportunidades perdidas.",
        advice: "Toma también decisiones financieras incómodas – la armonía no siempre es posible."
      },
      fr: {
        theme: "Équilibre et partenariats façonnent ton énergie financière",
        currentEnergy: "Ton sens de l'équité mène à des décisions financières équilibrées.",
        opportunities: "Les partenariats d'affaires peuvent être rentables. L'art comme investissement rapporte.",
        challenges: "L'indécision pourrait mener à des opportunités manquées.",
        advice: "Prends aussi des décisions financières inconfortables – l'harmonie n'est pas toujours possible."
      },
      it: {
        theme: "Equilibrio e partnership plasmano la tua energia finanziaria",
        currentEnergy: "Il tuo senso di equità porta a decisioni finanziarie equilibrate.",
        opportunities: "Le partnership commerciali possono essere redditizie. L'arte come investimento vale.",
        challenges: "L'indecisione potrebbe portare a opportunità mancate.",
        advice: "Prendi anche decisioni finanziarie scomode – l'armonia non è sempre possibile."
      },
      tr: {
        theme: "Denge ve ortaklıklar finansal enerjini şekillendiriyor",
        currentEnergy: "Adalet anlayışın dengeli finansal kararlara yönlendiriyor.",
        opportunities: "İş ortaklıkları karlı olabilir. Yatırım olarak sanat karşılık veriyor.",
        challenges: "Kararsızlık kaçırılmış fırsatlara yol açabilir.",
        advice: "Rahatsız edici finansal kararlar da al – uyum her zaman mümkün değil."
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
        opportunities: "Investments in undervalued assets can multiply.",
        challenges: "Obsessive control behavior could cause stress.",
        advice: "Use your financial power responsibly – integrity is more valuable long-term."
      },
      es: {
        theme: "Transformación y profundidad definen tu energía financiera",
        currentEnergy: "Tu instinto para oportunidades ocultas puede llevar a ganancias significativas.",
        opportunities: "Las inversiones en activos infravalorados pueden multiplicarse.",
        challenges: "El comportamiento de control obsesivo podría causar estrés.",
        advice: "Usa tu poder financiero responsablemente – la integridad es más valiosa a largo plazo."
      },
      fr: {
        theme: "Transformation et profondeur définissent ton énergie financière",
        currentEnergy: "Ton instinct pour les opportunités cachées peut mener à des gains significatifs.",
        opportunities: "Les investissements dans des actifs sous-évalués peuvent se multiplier.",
        challenges: "Un comportement de contrôle obsessionnel pourrait causer du stress.",
        advice: "Utilise ton pouvoir financier de façon responsable – l'intégrité est plus précieuse à long terme."
      },
      it: {
        theme: "Trasformazione e profondità definiscono la tua energia finanziaria",
        currentEnergy: "Il tuo istinto per opportunità nascoste può portare a guadagni significativi.",
        opportunities: "Gli investimenti in asset sottovalutati possono moltiplicarsi.",
        challenges: "Un comportamento di controllo ossessivo potrebbe causare stress.",
        advice: "Usa il tuo potere finanziario responsabilmente – l'integrità è più preziosa a lungo termine."
      },
      tr: {
        theme: "Dönüşüm ve derinlik finansal enerjini tanımlıyor",
        currentEnergy: "Gizli fırsatlar için içgüdün önemli kazançlara yol açabilir.",
        opportunities: "Değeri düşük varlıklara yatırımlar katlanabilir.",
        challenges: "Obsesif kontrol davranışı strese neden olabilir.",
        advice: "Finansal gücünü sorumlu kullan – dürüstlük uzun vadede daha değerli."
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
        currentEnergy: "Your optimism can lead to bold but profitable investments.",
        opportunities: "International business and education investments can be profitable.",
        challenges: "Excessive risk and gambling mentality could be dangerous.",
        advice: "Build reserves – not every adventure finances itself."
      },
      es: {
        theme: "Expansión y riesgo moldean tu energía financiera",
        currentEnergy: "Tu optimismo puede llevar a inversiones audaces pero rentables.",
        opportunities: "Los negocios internacionales e inversiones en educación pueden ser rentables.",
        challenges: "El riesgo excesivo y la mentalidad de juego podrían ser peligrosos.",
        advice: "Construye reservas – no toda aventura se financia sola."
      },
      fr: {
        theme: "Expansion et risque façonnent ton énergie financière",
        currentEnergy: "Ton optimisme peut mener à des investissements audacieux mais rentables.",
        opportunities: "Les affaires internationales et investissements éducatifs peuvent être rentables.",
        challenges: "Le risque excessif et la mentalité de joueur pourraient être dangereux.",
        advice: "Constitue des réserves – chaque aventure ne se finance pas toute seule."
      },
      it: {
        theme: "Espansione e rischio plasmano la tua energia finanziaria",
        currentEnergy: "Il tuo ottimismo può portare a investimenti audaci ma redditizi.",
        opportunities: "Affari internazionali e investimenti nell'istruzione possono essere redditizi.",
        challenges: "Rischio eccessivo e mentalità da giocatore potrebbero essere pericolosi.",
        advice: "Costruisci riserve – non ogni avventura si finanzia da sola."
      },
      tr: {
        theme: "Genişleme ve risk finansal enerjini şekillendiriyor",
        currentEnergy: "İyimserliğin cesur ama karlı yatırımlara yol açabilir.",
        opportunities: "Uluslararası iş ve eğitim yatırımları karlı olabilir.",
        challenges: "Aşırı risk ve kumar zihniyeti tehlikeli olabilir.",
        advice: "Rezervler oluştur – her macera kendini finanse etmez."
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
        currentEnergy: "Your strategic thinking leads to sustainable wealth building.",
        opportunities: "Traditional investments and retirement planning thrive.",
        challenges: "Stinginess could strain relationships. Learn to enjoy too.",
        advice: "Share your prosperity – generosity returns multiplied."
      },
      es: {
        theme: "Pensamiento a largo plazo y disciplina definen tu energía financiera",
        currentEnergy: "Tu pensamiento estratégico lleva a la construcción sostenible de riqueza.",
        opportunities: "Las inversiones tradicionales y la planificación de jubilación prosperan.",
        challenges: "La tacañería podría tensar las relaciones. Aprende también a disfrutar.",
        advice: "Comparte tu prosperidad – la generosidad regresa multiplicada."
      },
      fr: {
        theme: "Vision à long terme et discipline définissent ton énergie financière",
        currentEnergy: "Ta pensée stratégique mène à une construction durable de patrimoine.",
        opportunities: "Les investissements traditionnels et la retraite prospèrent.",
        challenges: "L'avarice pourrait peser sur les relations. Apprends aussi à profiter.",
        advice: "Partage ta prospérité – la générosité revient multipliée."
      },
      it: {
        theme: "Pensiero a lungo termine e disciplina definiscono la tua energia finanziaria",
        currentEnergy: "Il tuo pensiero strategico porta alla costruzione sostenibile della ricchezza.",
        opportunities: "Investimenti tradizionali e pianificazione pensionistica prosperano.",
        challenges: "L'avarizia potrebbe pesare sulle relazioni. Impara anche a goderti.",
        advice: "Condividi la tua prosperità – la generosità ritorna moltiplicata."
      },
      tr: {
        theme: "Uzun vadeli düşünce ve disiplin finansal enerjini tanımlıyor",
        currentEnergy: "Stratejik düşüncen sürdürülebilir servet oluşturmaya yönlendiriyor.",
        opportunities: "Geleneksel yatırımlar ve emeklilik planlaması gelişiyor.",
        challenges: "Cimrilik ilişkileri zorlayabilir. Zevk almayı da öğren.",
        advice: "Refahını paylaş – cömertlik katlanarak geri döner."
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
        currentEnergy: "Your sense for future trends can lead to innovative investments.",
        opportunities: "Technology and sustainable investments can be profitable.",
        challenges: "Too unconventional strategies could be risky.",
        advice: "Balance innovation with proven financial principles."
      },
      es: {
        theme: "Innovación y valores humanitarios moldean tu energía financiera",
        currentEnergy: "Tu sentido para las tendencias futuras puede llevar a inversiones innovadoras.",
        opportunities: "La tecnología y las inversiones sostenibles pueden ser rentables.",
        challenges: "Estrategias demasiado poco convencionales podrían ser riesgosas.",
        advice: "Equilibra la innovación con principios financieros probados."
      },
      fr: {
        theme: "Innovation et valeurs humanitaires façonnent ton énergie financière",
        currentEnergy: "Ton sens des tendances futures peut mener à des investissements innovants.",
        opportunities: "Technologie et investissements durables peuvent être rentables.",
        challenges: "Des stratégies trop non conventionnelles pourraient être risquées.",
        advice: "Équilibre l'innovation avec des principes financiers éprouvés."
      },
      it: {
        theme: "Innovazione e valori umanitari plasmano la tua energia finanziaria",
        currentEnergy: "Il tuo senso per le tendenze future può portare a investimenti innovativi.",
        opportunities: "Tecnologia e investimenti sostenibili possono essere redditizi.",
        challenges: "Strategie troppo non convenzionali potrebbero essere rischiose.",
        advice: "Bilancia l'innovazione con principi finanziari collaudati."
      },
      tr: {
        theme: "Yenilik ve insani değerler finansal enerjini şekillendiriyor",
        currentEnergy: "Gelecek trendleri için sezgin yenilikçi yatırımlara yol açabilir.",
        opportunities: "Teknoloji ve sürdürülebilir yatırımlar karlı olabilir.",
        challenges: "Çok alışılmadık stratejiler riskli olabilir.",
        advice: "Yeniliği kanıtlanmış finansal ilkelerle dengele."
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
        challenges: "Naive generosity could be exploited. Be careful with lending money.",
        advice: "Protect your finances with clear boundaries – helping is good, but not at your own expense."
      },
      es: {
        theme: "Intuición y compasión definen tu energía financiera",
        currentEnergy: "Tu intuición puede llevarte a oportunidades financieras inesperadas.",
        opportunities: "Las industrias creativas y los negocios espirituales pueden prosperar.",
        challenges: "La generosidad ingenua podría ser explotada. Ten cuidado con prestar dinero.",
        advice: "Protege tus finanzas con límites claros – ayudar es bueno, pero no a costa propia."
      },
      fr: {
        theme: "Intuition et compassion définissent ton énergie financière",
        currentEnergy: "Ton intuition peut te mener à des opportunités financières inattendues.",
        opportunities: "Les industries créatives et entreprises spirituelles peuvent prospérer.",
        challenges: "Une générosité naïve pourrait être exploitée. Sois prudent avec les prêts.",
        advice: "Protège tes finances avec des limites claires – aider c'est bien, mais pas à tes dépens."
      },
      it: {
        theme: "Intuizione e compassione definiscono la tua energia finanziaria",
        currentEnergy: "La tua intuizione può portarti a opportunità finanziarie inaspettate.",
        opportunities: "Industrie creative e attività spirituali possono prosperare.",
        challenges: "La generosità ingenua potrebbe essere sfruttata. Fai attenzione con i prestiti.",
        advice: "Proteggi le tue finanze con confini chiari – aiutare è buono, ma non a tue spese."
      },
      tr: {
        theme: "Sezgi ve şefkat finansal enerjini tanımlıyor",
        currentEnergy: "Sezgin seni beklenmedik finansal fırsatlara yönlendirebilir.",
        opportunities: "Yaratıcı sektörler ve ruhani işler gelişebilir.",
        challenges: "Naif cömertlik sömürülebilir. Borç verirken dikkatli ol.",
        advice: "Finanslarını net sınırlarla koru – yardım etmek iyi ama kendi zararına değil."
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
        theme: "Dynamism and energy shape your health energy",
        currentEnergy: "Your high energy level needs physical release. Sport is essential.",
        opportunities: "Martial arts or intense workouts strengthen body and mind.",
        challenges: "Impulsivity could lead to injuries. Warm up!",
        advice: "Learn relaxation too – your body needs recovery phases."
      },
      es: {
        theme: "Dinamismo y energía moldean tu energía de salud",
        currentEnergy: "Tu alto nivel de energía necesita liberación física. El deporte es esencial.",
        opportunities: "Las artes marciales o entrenamientos intensos fortalecen cuerpo y mente.",
        challenges: "La impulsividad podría causar lesiones. ¡Calienta!",
        advice: "Aprende también la relajación – tu cuerpo necesita fases de recuperación."
      },
      fr: {
        theme: "Dynamisme et énergie façonnent ton énergie santé",
        currentEnergy: "Ton niveau d'énergie élevé a besoin d'exutoire physique. Le sport est essentiel.",
        opportunities: "Arts martiaux ou entraînements intenses renforcent corps et esprit.",
        challenges: "L'impulsivité pourrait causer des blessures. Échauffe-toi!",
        advice: "Apprends aussi la relaxation – ton corps a besoin de phases de récupération."
      },
      it: {
        theme: "Dinamismo ed energia plasmano la tua energia della salute",
        currentEnergy: "Il tuo alto livello di energia ha bisogno di sfogo fisico. Lo sport è essenziale.",
        opportunities: "Arti marziali o allenamenti intensi rafforzano corpo e mente.",
        challenges: "L'impulsività potrebbe causare infortuni. Fai riscaldamento!",
        advice: "Impara anche il rilassamento – il tuo corpo ha bisogno di fasi di recupero."
      },
      tr: {
        theme: "Dinamizm ve enerji sağlık enerjini şekillendiriyor",
        currentEnergy: "Yüksek enerji seviyen fiziksel boşalım gerektiriyor. Spor şart.",
        opportunities: "Dövüş sanatları veya yoğun antrenmanlar bedeni ve zihni güçlendirir.",
        challenges: "Dürtüsellik yaralanmalara yol açabilir. Isın!",
        advice: "Gevşemeyi de öğren – bedenin iyileşme fazlarına ihtiyaç duyar."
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
        challenges: "Lethargy and overindulgence could cause problems. Move regularly.",
        advice: "Listen to your body – it shows you what it needs."
      },
      es: {
        theme: "Sensualidad y ritmo definen tu energía de salud",
        currentEnergy: "Tu cuerpo responde a rutinas regulares y placeres sensoriales.",
        opportunities: "Tiempo en la naturaleza y movimiento suave como yoga te fortalecen.",
        challenges: "La letargia y el exceso podrían causar problemas. Muévete regularmente.",
        advice: "Escucha a tu cuerpo – te muestra lo que necesita."
      },
      fr: {
        theme: "Sensualité et rythme définissent ton énergie santé",
        currentEnergy: "Ton corps répond aux routines régulières et aux plaisirs sensuels.",
        opportunities: "Le temps dans la nature et les mouvements doux comme le yoga te renforcent.",
        challenges: "La léthargie et les excès pourraient causer des problèmes. Bouge régulièrement.",
        advice: "Écoute ton corps – il te montre ce dont il a besoin."
      },
      it: {
        theme: "Sensualità e ritmo definiscono la tua energia della salute",
        currentEnergy: "Il tuo corpo risponde a routine regolari e piaceri sensoriali.",
        opportunities: "Tempo nella natura e movimenti dolci come lo yoga ti rafforzano.",
        challenges: "Letargia ed eccessi potrebbero causare problemi. Muoviti regolarmente.",
        advice: "Ascolta il tuo corpo – ti mostra ciò di cui ha bisogno."
      },
      tr: {
        theme: "Duyusallık ve ritim sağlık enerjini tanımlıyor",
        currentEnergy: "Bedenin düzenli rutinlere ve duyusal zevklere yanıt veriyor.",
        opportunities: "Doğada zaman ve yoga gibi nazik hareketler seni güçlendirir.",
        challenges: "Durgunluk ve aşırılık sorunlara neden olabilir. Düzenli hareket et.",
        advice: "Bedenini dinle – neye ihtiyacı olduğunu gösteriyor."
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
        currentEnergy: "Your active mind needs mental challenges for wellbeing.",
        opportunities: "Varied sports and social activities do you good.",
        challenges: "Nervousness and sleep problems could occur. Practice mindfulness.",
        advice: "Calm your mind – meditation helps sort thoughts."
      },
      es: {
        theme: "Variedad y estimulación mental moldean tu energía de salud",
        currentEnergy: "Tu mente activa necesita desafíos mentales para el bienestar.",
        opportunities: "Deportes variados y actividades sociales te hacen bien.",
        challenges: "Nerviosismo y problemas de sueño podrían ocurrir. Practica mindfulness.",
        advice: "Calma tu mente – la meditación ayuda a ordenar los pensamientos."
      },
      fr: {
        theme: "Variété et stimulation mentale façonnent ton énergie santé",
        currentEnergy: "Ton esprit actif a besoin de défis mentaux pour le bien-être.",
        opportunities: "Sports variés et activités sociales te font du bien.",
        challenges: "Nervosité et problèmes de sommeil pourraient survenir. Pratique la pleine conscience.",
        advice: "Calme ton esprit – la méditation aide à trier les pensées."
      },
      it: {
        theme: "Varietà e stimolazione mentale plasmano la tua energia della salute",
        currentEnergy: "La tua mente attiva ha bisogno di sfide mentali per il benessere.",
        opportunities: "Sport vari e attività sociali ti fanno bene.",
        challenges: "Nervosismo e problemi di sonno potrebbero verificarsi. Pratica la mindfulness.",
        advice: "Calma la tua mente – la meditazione aiuta a ordinare i pensieri."
      },
      tr: {
        theme: "Çeşitlilik ve zihinsel uyarım sağlık enerjini şekillendiriyor",
        currentEnergy: "Aktif zihnin refah için zihinsel meydan okumalara ihtiyaç duyuyor.",
        opportunities: "Çeşitli sporlar ve sosyal aktiviteler sana iyi geliyor.",
        challenges: "Sinirlilik ve uyku problemleri oluşabilir. Farkındalık uygula.",
        advice: "Zihnini sakinleştir – meditasyon düşünceleri sıralamaya yardımcı olur."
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
        currentEnergy: "Your wellbeing is closely linked to your emotional state.",
        opportunities: "Water-based activities and home relaxation strengthen you.",
        challenges: "Emotional eating and withdrawal could become problematic.",
        advice: "Care for yourself as you care for others – you deserve it too."
      },
      es: {
        theme: "Cuidado emocional y físico definen tu energía de salud",
        currentEnergy: "Tu bienestar está estrechamente vinculado a tu estado emocional.",
        opportunities: "Actividades acuáticas y relajación en casa te fortalecen.",
        challenges: "Comer emocional y el aislamiento podrían volverse problemáticos.",
        advice: "Cuídate como cuidas a otros – tú también lo mereces."
      },
      fr: {
        theme: "Soins émotionnels et physiques définissent ton énergie santé",
        currentEnergy: "Ton bien-être est étroitement lié à ton état émotionnel.",
        opportunities: "Activités aquatiques et détente à la maison te renforcent.",
        challenges: "Manger émotionnel et repli pourraient devenir problématiques.",
        advice: "Prends soin de toi comme tu prends soin des autres – tu le mérites aussi."
      },
      it: {
        theme: "Cura emotiva e fisica definiscono la tua energia della salute",
        currentEnergy: "Il tuo benessere è strettamente legato al tuo stato emotivo.",
        opportunities: "Attività acquatiche e relax a casa ti rafforzano.",
        challenges: "Mangiare emotivo e ritiro potrebbero diventare problematici.",
        advice: "Prenditi cura di te come ti prendi cura degli altri – lo meriti anche tu."
      },
      tr: {
        theme: "Duygusal ve fiziksel bakım sağlık enerjini tanımlıyor",
        currentEnergy: "Refahın duygusal durumunla yakından bağlantılı.",
        opportunities: "Su temelli aktiviteler ve evde gevşeme seni güçlendirir.",
        challenges: "Duygusal yeme ve geri çekilme sorunlu hale gelebilir.",
        advice: "Başkalarına baktığın gibi kendine de bak – sen de hak ediyorsun."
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
        challenges: "Overexertion from pride could harm the heart. Listen to warning signs.",
        advice: "Celebrate your body – it's the vessel of your radiant energy."
      },
      es: {
        theme: "Vitalidad y autoexpresión moldean tu energía de salud",
        currentEnergy: "Tu fuerza vital natural irradia cuando puedes expresarte.",
        opportunities: "Danza, actuación y movimiento creativo te fortalecen.",
        challenges: "El sobreesfuerzo por orgullo podría dañar el corazón. Escucha las señales de advertencia.",
        advice: "Celebra tu cuerpo – es el recipiente de tu energía radiante."
      },
      fr: {
        theme: "Vitalité et expression personnelle façonnent ton énergie santé",
        currentEnergy: "Ta force vitale naturelle rayonne quand tu peux t'exprimer.",
        opportunities: "Danse, performance et mouvement créatif te renforcent.",
        challenges: "Le surmenage par fierté pourrait nuire au cœur. Écoute les signaux d'alarme.",
        advice: "Célèbre ton corps – c'est le vaisseau de ton énergie rayonnante."
      },
      it: {
        theme: "Vitalità e autoespressione plasmano la tua energia della salute",
        currentEnergy: "La tua forza vitale naturale irradia quando puoi esprimerti.",
        opportunities: "Danza, performance e movimento creativo ti rafforzano.",
        challenges: "Lo sforzo eccessivo per orgoglio potrebbe danneggiare il cuore. Ascolta i segnali d'allarme.",
        advice: "Celebra il tuo corpo – è il contenitore della tua energia radiante."
      },
      tr: {
        theme: "Canlılık ve kendini ifade sağlık enerjini şekillendiriyor",
        currentEnergy: "Doğal yaşam gücün kendini ifade edebildiğinde ışıldar.",
        opportunities: "Dans, performans ve yaratıcı hareket seni güçlendirir.",
        challenges: "Gururdan aşırı yorulma kalbe zarar verebilir. Uyarı işaretlerini dinle.",
        advice: "Bedenini kutla – ışıldayan enerjinin kabı."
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
        currentEnergy: "Your body awareness helps detect problems early.",
        opportunities: "Structured fitness routines and healthy eating thrive.",
        challenges: "Hypochondria and over-analysis could cause stress.",
        advice: "Trust your body too – not every symptom is an illness."
      },
      es: {
        theme: "Orden y atención definen tu energía de salud",
        currentEnergy: "Tu conciencia corporal ayuda a detectar problemas temprano.",
        opportunities: "Rutinas de fitness estructuradas y alimentación saludable prosperan.",
        challenges: "La hipocondría y el sobreanálisis podrían causar estrés.",
        advice: "Confía también en tu cuerpo – no todo síntoma es una enfermedad."
      },
      fr: {
        theme: "Ordre et attention définissent ton énergie santé",
        currentEnergy: "Ta conscience corporelle aide à détecter les problèmes tôt.",
        opportunities: "Routines fitness structurées et alimentation saine prospèrent.",
        challenges: "L'hypocondrie et la suranalyse pourraient causer du stress.",
        advice: "Fais aussi confiance à ton corps – chaque symptôme n'est pas une maladie."
      },
      it: {
        theme: "Ordine e attenzione definiscono la tua energia della salute",
        currentEnergy: "La tua consapevolezza corporea aiuta a rilevare problemi precocemente.",
        opportunities: "Routine fitness strutturate e alimentazione sana prosperano.",
        challenges: "Ipocondria e sovraanalisi potrebbero causare stress.",
        advice: "Fidati anche del tuo corpo – non ogni sintomo è una malattia."
      },
      tr: {
        theme: "Düzen ve farkındalık sağlık enerjini tanımlıyor",
        currentEnergy: "Beden farkındalığın sorunları erken tespit etmeye yardımcı oluyor.",
        opportunities: "Yapılandırılmış fitness rutinleri ve sağlıklı beslenme gelişiyor.",
        challenges: "Hastalık hastalığı ve aşırı analiz strese neden olabilir.",
        advice: "Bedenine de güven – her semptom bir hastalık değil."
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
        currentEnergy: "Your wellbeing depends on inner and outer balance.",
        opportunities: "Partner workouts and aesthetic environments motivate you.",
        challenges: "Neglecting your own needs for others could harm.",
        advice: "Put your health first – you can only help others when you're fit."
      },
      es: {
        theme: "Armonía y equilibrio moldean tu energía de salud",
        currentEnergy: "Tu bienestar depende del equilibrio interno y externo.",
        opportunities: "Entrenamientos en pareja y entornos estéticos te motivan.",
        challenges: "Descuidar tus propias necesidades por otros podría perjudicarte.",
        advice: "Pon tu salud primero – solo puedes ayudar a otros cuando estás en forma."
      },
      fr: {
        theme: "Harmonie et équilibre façonnent ton énergie santé",
        currentEnergy: "Ton bien-être dépend de l'équilibre intérieur et extérieur.",
        opportunities: "Entraînements à deux et environnements esthétiques te motivent.",
        challenges: "Négliger tes propres besoins pour les autres pourrait nuire.",
        advice: "Mets ta santé en premier – tu ne peux aider les autres que si tu vas bien."
      },
      it: {
        theme: "Armonia ed equilibrio plasmano la tua energia della salute",
        currentEnergy: "Il tuo benessere dipende dall'equilibrio interiore ed esteriore.",
        opportunities: "Allenamenti in coppia e ambienti estetici ti motivano.",
        challenges: "Trascurare i propri bisogni per gli altri potrebbe danneggiare.",
        advice: "Metti la tua salute al primo posto – puoi aiutare gli altri solo quando stai bene."
      },
      tr: {
        theme: "Uyum ve denge sağlık enerjini şekillendiriyor",
        currentEnergy: "Refahın iç ve dış dengeye bağlı.",
        opportunities: "Partner antrenmanları ve estetik ortamlar seni motive ediyor.",
        challenges: "Başkaları için kendi ihtiyaçlarını ihmal etmek zarar verebilir.",
        advice: "Sağlığını öncelikli tut – başkalarına sadece formda olduğunda yardım edebilirsin."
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
        currentEnergy: "Your body has amazing self-healing powers when you let it.",
        opportunities: "Transformative practices like deep breathing or fasting can be healing.",
        challenges: "Suppressed emotions could manifest physically.",
        advice: "Process emotional issues – they affect your physical health."
      },
      es: {
        theme: "Intensidad y regeneración definen tu energía de salud",
        currentEnergy: "Tu cuerpo tiene asombrosos poderes de autocuración cuando lo permites.",
        opportunities: "Prácticas transformadoras como respiración profunda o ayuno pueden sanar.",
        challenges: "Las emociones reprimidas podrían manifestarse físicamente.",
        advice: "Procesa los temas emocionales – afectan tu salud física."
      },
      fr: {
        theme: "Intensité et régénération définissent ton énergie santé",
        currentEnergy: "Ton corps a d'étonnants pouvoirs d'auto-guérison si tu le laisses faire.",
        opportunities: "Des pratiques transformatrices comme la respiration profonde peuvent guérir.",
        challenges: "Les émotions refoulées pourraient se manifester physiquement.",
        advice: "Traite les problèmes émotionnels – ils affectent ta santé physique."
      },
      it: {
        theme: "Intensità e rigenerazione definiscono la tua energia della salute",
        currentEnergy: "Il tuo corpo ha straordinari poteri di autoguarigione quando glielo permetti.",
        opportunities: "Pratiche trasformative come respirazione profonda o digiuno possono guarire.",
        challenges: "Le emozioni represse potrebbero manifestarsi fisicamente.",
        advice: "Elabora i problemi emotivi – influenzano la tua salute fisica."
      },
      tr: {
        theme: "Yoğunluk ve yenilenme sağlık enerjini tanımlıyor",
        currentEnergy: "Bedenin izin verdiğinde şaşırtıcı iyileşme güçlerine sahip.",
        opportunities: "Derin nefes veya oruç gibi dönüştürücü uygulamalar iyileştirici olabilir.",
        challenges: "Bastırılmış duygular fiziksel olarak ortaya çıkabilir.",
        advice: "Duygusal konuları işle – fiziksel sağlığını etkiler."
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
        opportunities: "Hiking, riding and international sports excite you.",
        challenges: "Exaggeration and ignoring limits could lead to injuries.",
        advice: "Listen to your body's warning signs too – it's not an indestructible adventure vehicle."
      },
      es: {
        theme: "Libertad y aventura moldean tu energía de salud",
        currentEnergy: "Las actividades al aire libre y la libertad de movimiento son esenciales para ti.",
        opportunities: "Senderismo, equitación y deportes internacionales te emocionan.",
        challenges: "La exageración e ignorar límites podrían causar lesiones.",
        advice: "Escucha también las señales de advertencia de tu cuerpo – no es un vehículo de aventura indestructible."
      },
      fr: {
        theme: "Liberté et aventure façonnent ton énergie santé",
        currentEnergy: "Les activités de plein air et la liberté de mouvement sont essentielles pour toi.",
        opportunities: "Randonnée, équitation et sports internationaux t'enthousiasment.",
        challenges: "L'exagération et ignorer les limites pourraient causer des blessures.",
        advice: "Écoute aussi les signaux d'alarme de ton corps – ce n'est pas un véhicule d'aventure indestructible."
      },
      it: {
        theme: "Libertà e avventura plasmano la tua energia della salute",
        currentEnergy: "Attività all'aperto e libertà di movimento sono essenziali per te.",
        opportunities: "Trekking, equitazione e sport internazionali ti entusiasmano.",
        challenges: "Esagerare e ignorare i limiti potrebbe causare infortuni.",
        advice: "Ascolta anche i segnali d'allarme del tuo corpo – non è un veicolo d'avventura indistruttibile."
      },
      tr: {
        theme: "Özgürlük ve macera sağlık enerjini şekillendiriyor",
        currentEnergy: "Açık hava aktiviteleri ve hareket özgürlüğü senin için şart.",
        opportunities: "Yürüyüş, binicilik ve uluslararası sporlar seni heyecanlandırıyor.",
        challenges: "Abartma ve sınırları görmezden gelme yaralanmalara yol açabilir.",
        advice: "Bedeninin uyarı işaretlerini de dinle – yok edilemez bir macera aracı değil."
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
        currentEnergy: "Your structured approach can lead to lasting health.",
        opportunities: "Long-term fitness plans and bone-strengthening exercises pay off.",
        challenges: "Neglecting recovery for work could harm.",
        advice: "Balance work and recovery – your body isn't a tool, it's your home."
      },
      es: {
        theme: "Disciplina y longevidad definen tu energía de salud",
        currentEnergy: "Tu enfoque estructurado puede llevar a una salud duradera.",
        opportunities: "Los planes de fitness a largo plazo y ejercicios para fortalecer huesos dan frutos.",
        challenges: "Descuidar la recuperación por el trabajo podría dañar.",
        advice: "Equilibra trabajo y recuperación – tu cuerpo no es una herramienta, es tu hogar."
      },
      fr: {
        theme: "Discipline et longévité définissent ton énergie santé",
        currentEnergy: "Ton approche structurée peut mener à une santé durable.",
        opportunities: "Plans fitness à long terme et exercices de renforcement osseux rapportent.",
        challenges: "Négliger la récupération pour le travail pourrait nuire.",
        advice: "Équilibre travail et récupération – ton corps n'est pas un outil, c'est ta maison."
      },
      it: {
        theme: "Disciplina e longevità definiscono la tua energia della salute",
        currentEnergy: "Il tuo approccio strutturato può portare a una salute duratura.",
        opportunities: "Piani fitness a lungo termine ed esercizi per rafforzare le ossa pagano.",
        challenges: "Trascurare il recupero per il lavoro potrebbe danneggiare.",
        advice: "Bilancia lavoro e recupero – il tuo corpo non è uno strumento, è la tua casa."
      },
      tr: {
        theme: "Disiplin ve uzun ömür sağlık enerjini tanımlıyor",
        currentEnergy: "Yapılandırılmış yaklaşımın kalıcı sağlığa yol açabilir.",
        opportunities: "Uzun vadeli fitness planları ve kemik güçlendirici egzersizler karşılık veriyor.",
        challenges: "İş için iyileşmeyi ihmal etmek zarar verebilir.",
        advice: "İş ve iyileşmeyi dengele – bedenin bir araç değil, evin."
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
        challenges: "Too much experimenting without basics could be risky.",
        advice: "Connect innovation with proven health practices."
      },
      es: {
        theme: "Innovación y experimentación moldean tu energía de salud",
        currentEnergy: "Tu apertura a nuevas tendencias de bienestar puede ser beneficiosa.",
        opportunities: "El fitness apoyado en tecnología y métodos no convencionales te atraen.",
        challenges: "Demasiada experimentación sin bases podría ser riesgosa.",
        advice: "Conecta la innovación con prácticas de salud probadas."
      },
      fr: {
        theme: "Innovation et expérimentation façonnent ton énergie santé",
        currentEnergy: "Ton ouverture aux nouvelles tendances bien-être peut être bénéfique.",
        opportunities: "Fitness assisté par la technologie et méthodes non conventionnelles t'attirent.",
        challenges: "Trop d'expérimentation sans bases pourrait être risqué.",
        advice: "Allie l'innovation aux pratiques de santé éprouvées."
      },
      it: {
        theme: "Innovazione e sperimentazione plasmano la tua energia della salute",
        currentEnergy: "La tua apertura alle nuove tendenze del benessere può essere benefica.",
        opportunities: "Fitness supportato dalla tecnologia e metodi non convenzionali ti attraggono.",
        challenges: "Troppa sperimentazione senza basi potrebbe essere rischioso.",
        advice: "Collega l'innovazione con pratiche di salute collaudate."
      },
      tr: {
        theme: "Yenilik ve deneysellik sağlık enerjini şekillendiriyor",
        currentEnergy: "Yeni wellness trendlerine açıklığın faydalı olabilir.",
        opportunities: "Teknoloji destekli fitness ve alışılmadık yöntemler sana hitap ediyor.",
        challenges: "Temel olmadan çok fazla denemek riskli olabilir.",
        advice: "Yeniliği kanıtlanmış sağlık uygulamalarıyla birleştir."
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
        challenges: "Oversensitivity to substances and environments could be problematic.",
        advice: "Protect your energy – not every environment is beneficial for you."
      },
      es: {
        theme: "Espiritualidad y sensibilidad definen tu energía de salud",
        currentEnergy: "Tu cuerpo responde fuertemente a influencias emocionales y espirituales.",
        opportunities: "Meditación, natación y artes curativas te fortalecen.",
        challenges: "La hipersensibilidad a sustancias y entornos podría ser problemática.",
        advice: "Protege tu energía – no todo entorno es beneficioso para ti."
      },
      fr: {
        theme: "Spiritualité et sensibilité définissent ton énergie santé",
        currentEnergy: "Ton corps réagit fortement aux influences émotionnelles et spirituelles.",
        opportunities: "Méditation, natation et arts de guérison te renforcent.",
        challenges: "L'hypersensibilité aux substances et environnements pourrait être problématique.",
        advice: "Protège ton énergie – chaque environnement n'est pas bénéfique pour toi."
      },
      it: {
        theme: "Spiritualità e sensibilità definiscono la tua energia della salute",
        currentEnergy: "Il tuo corpo risponde fortemente alle influenze emotive e spirituali.",
        opportunities: "Meditazione, nuoto e arti di guarigione ti rafforzano.",
        challenges: "L'ipersensibilità a sostanze e ambienti potrebbe essere problematica.",
        advice: "Proteggi la tua energia – non ogni ambiente è benefico per te."
      },
      tr: {
        theme: "Maneviyat ve hassasiyet sağlık enerjini tanımlıyor",
        currentEnergy: "Bedenin duygusal ve manevi etkilere güçlü yanıt veriyor.",
        opportunities: "Meditasyon, yüzme ve şifa sanatları seni güçlendirir.",
        challenges: "Maddelere ve ortamlara aşırı hassasiyet sorunlu olabilir.",
        advice: "Enerjini koru – her ortam senin için faydalı değil."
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
