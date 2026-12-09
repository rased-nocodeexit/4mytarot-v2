import 'server-only';
import type { TarotCardTranslationResolved } from '@core/data/tarotTranslations';
import type { Language } from '@core/i18n/types';

/*
 * The 3-month perspective and action steps of a premium reading. Server only: the result
 * is built in POST /api/readings/unlock after the access check, so these templates never
 * ship to the browser (src/features/reading/unlock.ts).
 */

export interface PremiumDrawnCard {
  card: {
    id: number;
    suit: string;
    keywords: string[];
  };
  position: string;
  isReversed?: boolean;
}

interface ZodiacDecisionStyle {
  sign: string;
  style: string;
}

// Perspective type
export type PerspectiveType = "current" | "nextWeeks" | "nextStep";

export interface DynamicPremiumContent {
  timePerspective: {
    month1: string;
    month2: string;
    month3: string;
  };
  actionRecommendations: {
    action1: { title: string; text: string };
    action2: { title: string; text: string };
    action3: { title: string; text: string };
  };
  perspectiveLabel: string;
  decisionStyleHighlight: {
    hasZodiac: boolean;
    zodiacName: string;
    decisionStyle: string;
    applicationTip: string;
  } | null;
}

interface CardEnergy {
  energy: string;
  action: string;
  focus: string;
}

/*
 * Card energy phrases for {energyN}, {actionN} and {focusN}, per language. Each language's
 * phrases have the form its templates below expect:
 * - de: energy and focus are article-less nouns that read in every case ("von Hoffnung", "auf
 *   Geduld"), no leading adjective; action is a noun too ("Ruf nach Geduld", "Beginne mit …").
 * - en: bare nouns / gerunds for energy and focus, a bare infinitive for action ("to …").
 * - es, fr, it: energy and focus are singular nouns with their article; action is an infinitive.
 *   joinPreposition() fuses the preposition in front ("de el" → "del", "à le" → "au",
 *   "di la" → "della").
 * - tr: energy and focus are suffix-free nouns (the templates add "enerjisi", "konusu", …);
 *   action is an imperative (sen).
 */
const cardEnergyMap: Record<Language, Record<string, CardEnergy>> = {
  de: {
    'major-0': { energy: 'Neubeginn', action: 'Spontaneität', focus: 'Vertrauen in den Weg' },
    'major-1': { energy: 'Schöpferkraft', action: 'Einsatz deiner Fähigkeiten', focus: 'Eigeninitiative' },
    'major-2': { energy: 'Intuition', action: 'Einkehr', focus: 'Vertrauen in dein Bauchgefühl' },
    'major-3': { energy: 'Fülle', action: 'Pflege des Wachstums', focus: 'Schaffensfreude' },
    'major-4': { energy: 'Struktur', action: 'Abgrenzung', focus: 'Stabilität' },
    'major-5': { energy: 'Tradition', action: 'Offenheit für Rat', focus: 'Wertschätzung von Bewährtem' },
    'major-6': { energy: 'Verbundenheit', action: 'Mut zur Herzensentscheidung', focus: 'Treue zu deinen Werten' },
    'major-7': { energy: 'Willenskraft', action: 'Vorangehen mit Zuversicht', focus: 'Überwindung von Hindernissen' },
    'major-8': { energy: 'Seelenstärke', action: 'Geduld', focus: 'Beharrlichkeit ohne Härte' },
    'major-9': { energy: 'Selbstbesinnung', action: 'Rückzug in die Stille', focus: 'Weisheit aus dem Inneren' },
    'major-10': { energy: 'Wandel', action: 'Offenheit für Veränderung', focus: 'Akzeptanz von Übergängen' },
    'major-11': { energy: 'Gleichgewicht', action: 'Sorgfalt bei Entscheidungen', focus: 'Fairness' },
    'major-12': { energy: 'Hingabe', action: 'Perspektivwechsel', focus: 'Vertrauen statt Kontrolle' },
    'major-13': { energy: 'Transformation', action: 'Abschied vom Alten', focus: 'Frieden mit Abschieden' },
    'major-14': { energy: 'Harmonie', action: 'Ausgleich', focus: 'Augenmaß' },
    'major-15': { energy: 'Befreiung', action: 'Prüfung deiner Bindungen', focus: 'Freiheit von alten Mustern' },
    'major-16': { energy: 'Erwachen', action: 'Mut zum Umbruch', focus: 'Neuaufbau auf festerem Grund' },
    'major-17': { energy: 'Hoffnung', action: 'Vertrauen ins Leben', focus: 'Zuversicht' },
    'major-18': { energy: 'Intuition', action: 'Orientierung im Ungewissen', focus: 'Vertrauen in den Prozess' },
    'major-19': { energy: 'Lebenskraft', action: 'Freude am Erfolg', focus: 'Lebensfreude' },
    'major-20': { energy: 'Wiedergeburt', action: 'Hinwendung zu deiner Berufung', focus: 'Selbstreflexion' },
    'major-21': { energy: 'Vollendung', action: 'Würdigung des Erreichten', focus: 'Integration' },
    'wands': { energy: 'Leidenschaft', action: 'Einsatz für deine Ziele', focus: 'Tatkraft' },
    'cups': { energy: 'Gefühlstiefe', action: 'Achtsamkeit für deine Gefühle', focus: 'Heilung im Herzen' },
    'swords': { energy: 'Klarheit', action: 'Ordnung in deinen Gedanken', focus: 'Ehrlichkeit im Gespräch' },
    'pentacles': { energy: 'Sicherheit', action: 'Fundamentarbeit', focus: 'Umsetzung im Alltag' },
  },
  en: {
    'major-0': { energy: 'renewal', action: 'embrace spontaneity', focus: 'trusting the journey' },
    'major-1': { energy: 'manifestation', action: 'use your skills', focus: 'taking initiative' },
    'major-2': { energy: 'intuition', action: 'listen inward', focus: 'trusting your instincts' },
    'major-3': { energy: 'abundance', action: 'nurture growth', focus: 'creative expression' },
    'major-4': { energy: 'structure', action: 'establish boundaries', focus: 'creating stability' },
    'major-5': { energy: 'tradition', action: 'seek guidance', focus: 'honoring tradition' },
    'major-6': { energy: 'connection', action: 'make heart-centered choices', focus: 'living by your values' },
    'major-7': { energy: 'willpower', action: 'move forward with confidence', focus: 'overcoming obstacles' },
    'major-8': { energy: 'inner strength', action: 'practice patience', focus: 'gentle persistence' },
    'major-9': { energy: 'introspection', action: 'seek solitude', focus: 'inner wisdom' },
    'major-10': { energy: 'change', action: 'go with the flow', focus: 'accepting transitions' },
    'major-11': { energy: 'balance', action: 'weigh decisions carefully', focus: 'fairness' },
    'major-12': { energy: 'surrender', action: 'shift perspective', focus: 'letting go of control' },
    'major-13': { energy: 'transformation', action: 'release the old', focus: 'making peace with endings' },
    'major-14': { energy: 'harmony', action: 'find middle ground', focus: 'moderation' },
    'major-15': { energy: 'liberation', action: 'examine attachments', focus: 'breaking free' },
    'major-16': { energy: 'awakening', action: 'embrace sudden change', focus: 'rebuilding on firmer ground' },
    'major-17': { energy: 'hope', action: 'trust the universe', focus: 'staying hopeful' },
    'major-18': { energy: 'intuition', action: 'navigate uncertainty', focus: 'trusting the process' },
    'major-19': { energy: 'vitality', action: 'celebrate success', focus: 'letting your joy shine' },
    'major-20': { energy: 'rebirth', action: 'answer the call', focus: 'honest self-reflection' },
    'major-21': { energy: 'completion', action: 'celebrate achievements', focus: 'integration' },
    'wands': { energy: 'passion', action: 'pursue your goals', focus: 'creative action' },
    'cups': { energy: 'emotional depth', action: 'honor your feelings', focus: 'emotional healing' },
    'swords': { energy: 'clarity', action: 'think clearly', focus: 'honest communication' },
    'pentacles': { energy: 'material security', action: 'build foundations', focus: 'steady, practical progress' },
  },
  es: {
    'major-0': { energy: 'el nuevo comienzo', action: 'abrirte a la espontaneidad', focus: 'la confianza en el camino' },
    'major-1': { energy: 'la manifestación', action: 'poner en juego tus talentos', focus: 'la iniciativa propia' },
    'major-2': { energy: 'la intuición', action: 'escuchar tu voz interior', focus: 'la confianza en tu instinto' },
    'major-3': { energy: 'la abundancia', action: 'cuidar lo que crece', focus: 'la expresión creativa' },
    'major-4': { energy: 'la estructura', action: 'poner límites claros', focus: 'la estabilidad' },
    'major-5': { energy: 'la tradición', action: 'buscar consejo', focus: 'la sabiduría heredada' },
    'major-6': { energy: 'la conexión', action: 'elegir con el corazón', focus: 'la fidelidad a tus valores' },
    'major-7': { energy: 'la fuerza de voluntad', action: 'avanzar con confianza', focus: 'la superación de obstáculos' },
    'major-8': { energy: 'la fuerza interior', action: 'cultivar la paciencia', focus: 'la constancia serena' },
    'major-9': { energy: 'la introspección', action: 'buscar momentos de soledad', focus: 'la sabiduría interior' },
    'major-10': { energy: 'el ciclo de la vida', action: 'aceptar el cambio', focus: 'la apertura a las transiciones' },
    'major-11': { energy: 'el equilibrio', action: 'sopesar bien cada decisión', focus: 'la equidad' },
    'major-12': { energy: 'la entrega', action: 'cambiar de perspectiva', focus: 'el arte de soltar el control' },
    'major-13': { energy: 'la transformación', action: 'despedirte de lo viejo', focus: 'la paz con los finales' },
    'major-14': { energy: 'la armonía', action: 'buscar el punto medio', focus: 'la moderación' },
    'major-15': { energy: 'la liberación', action: 'revisar tus ataduras', focus: 'la ruptura de viejas cadenas' },
    'major-16': { energy: 'el despertar', action: 'acoger los cambios repentinos', focus: 'la reconstrucción sobre bases más firmes' },
    'major-17': { energy: 'la esperanza', action: 'confiar en el universo', focus: 'la fe en lo que viene' },
    'major-18': { energy: 'la intuición', action: 'moverte en la incertidumbre', focus: 'la confianza en el proceso' },
    'major-19': { energy: 'la vitalidad', action: 'celebrar tus éxitos', focus: 'la alegría que brilla en ti' },
    'major-20': { energy: 'el renacer', action: 'responder a tu llamada interior', focus: 'la autorreflexión sincera' },
    'major-21': { energy: 'la plenitud', action: 'valorar el camino recorrido', focus: 'la integración' },
    'wands': { energy: 'la pasión', action: 'perseguir tus metas', focus: 'la acción creativa' },
    'cups': { energy: 'la profundidad emocional', action: 'honrar tus sentimientos', focus: 'la sanación emocional' },
    'swords': { energy: 'la claridad', action: 'ordenar tus pensamientos', focus: 'la comunicación sincera' },
    'pentacles': { energy: 'la seguridad material', action: 'construir bases sólidas', focus: 'el sentido práctico' },
  },
  fr: {
    'major-0': { energy: 'le renouveau', action: 'laisser place à la spontanéité', focus: 'la confiance dans le chemin' },
    'major-1': { energy: 'la manifestation', action: 'mettre tes talents en œuvre', focus: 'l\'esprit d\'initiative' },
    'major-2': { energy: 'l\'intuition', action: 'écouter ta voix intérieure', focus: 'la confiance en ton instinct' },
    'major-3': { energy: 'l\'abondance', action: 'nourrir ce qui grandit', focus: 'l\'expression créative' },
    'major-4': { energy: 'la structure', action: 'poser des limites claires', focus: 'la stabilité' },
    'major-5': { energy: 'la tradition', action: 'chercher conseil', focus: 'la sagesse transmise' },
    'major-6': { energy: 'le lien', action: 'choisir avec le cœur', focus: 'la fidélité à tes valeurs' },
    'major-7': { energy: 'la volonté', action: 'avancer avec assurance', focus: 'le dépassement des obstacles' },
    'major-8': { energy: 'la force intérieure', action: 'cultiver la patience', focus: 'la persévérance en douceur' },
    'major-9': { energy: 'l\'introspection', action: 'chercher la solitude', focus: 'la sagesse intérieure' },
    'major-10': { energy: 'le cycle de la vie', action: 'accueillir le changement', focus: 'l\'acceptation des transitions' },
    'major-11': { energy: 'l\'équilibre', action: 'peser chaque décision avec soin', focus: 'l\'équité' },
    'major-12': { energy: 'l\'abandon', action: 'changer de regard', focus: 'le lâcher-prise' },
    'major-13': { energy: 'la transformation', action: 'laisser partir l\'ancien', focus: 'la paix avec ce qui se termine' },
    'major-14': { energy: 'l\'harmonie', action: 'trouver le juste milieu', focus: 'la modération' },
    'major-15': { energy: 'la libération', action: 'examiner tes attachements', focus: 'l\'affranchissement de tes chaînes' },
    'major-16': { energy: 'l\'éveil', action: 'oser le bouleversement', focus: 'la reconstruction sur des bases plus solides' },
    'major-17': { energy: 'l\'espoir', action: 'faire confiance à la vie', focus: 'la confiance en l\'avenir' },
    'major-18': { energy: 'l\'intuition', action: 'traverser l\'incertitude', focus: 'la confiance dans le processus' },
    'major-19': { energy: 'la vitalité', action: 'célébrer tes réussites', focus: 'la joie qui rayonne en toi' },
    'major-20': { energy: 'la renaissance', action: 'répondre à l\'appel', focus: 'le regard honnête sur toi-même' },
    'major-21': { energy: 'l\'accomplissement', action: 'savourer le chemin parcouru', focus: 'l\'intégration' },
    'wands': { energy: 'la passion', action: 'poursuivre tes objectifs', focus: 'l\'action créatrice' },
    'cups': { energy: 'la profondeur émotionnelle', action: 'respecter tes émotions', focus: 'la guérison émotionnelle' },
    'swords': { energy: 'la clarté', action: 'mettre de l\'ordre dans tes pensées', focus: 'la communication sincère' },
    'pentacles': { energy: 'la sécurité matérielle', action: 'bâtir des fondations solides', focus: 'le sens pratique' },
  },
  it: {
    'major-0': { energy: 'il nuovo inizio', action: 'lasciare spazio alla spontaneità', focus: 'la fiducia nel cammino' },
    'major-1': { energy: 'la manifestazione', action: 'mettere in gioco i tuoi talenti', focus: 'lo spirito d\'iniziativa' },
    'major-2': { energy: 'l\'intuizione', action: 'ascoltare la tua voce interiore', focus: 'la fiducia nel tuo istinto' },
    'major-3': { energy: 'l\'abbondanza', action: 'coltivare ciò che cresce', focus: 'l\'espressione creativa' },
    'major-4': { energy: 'la struttura', action: 'stabilire confini chiari', focus: 'la stabilità' },
    'major-5': { energy: 'la tradizione', action: 'chiedere consiglio', focus: 'la saggezza tramandata' },
    'major-6': { energy: 'il legame', action: 'scegliere con il cuore', focus: 'la fedeltà ai tuoi valori' },
    'major-7': { energy: 'la forza di volontà', action: 'andare avanti con fiducia', focus: 'il superamento degli ostacoli' },
    'major-8': { energy: 'la forza interiore', action: 'esercitare la pazienza', focus: 'la perseveranza gentile' },
    'major-9': { energy: 'l\'introspezione', action: 'cercare la solitudine', focus: 'la saggezza interiore' },
    'major-10': { energy: 'il ciclo della vita', action: 'accogliere il cambiamento', focus: 'l\'accettazione dei passaggi' },
    'major-11': { energy: 'l\'equilibrio', action: 'soppesare con cura ogni decisione', focus: 'l\'equità' },
    'major-12': { energy: 'la resa', action: 'cambiare prospettiva', focus: 'la rinuncia al controllo' },
    'major-13': { energy: 'la trasformazione', action: 'lasciare andare il vecchio', focus: 'la pace con ciò che finisce' },
    'major-14': { energy: 'l\'armonia', action: 'trovare una via di mezzo', focus: 'la moderazione' },
    'major-15': { energy: 'la liberazione', action: 'esaminare ciò che ti lega', focus: 'la libertà dalle vecchie catene' },
    'major-16': { energy: 'il risveglio', action: 'abbracciare i cambiamenti improvvisi', focus: 'la ricostruzione su basi più solide' },
    'major-17': { energy: 'la speranza', action: 'fidarti dell\'universo', focus: 'la fiducia nel futuro' },
    'major-18': { energy: 'l\'intuizione', action: 'muoverti nell\'incertezza', focus: 'la fiducia nel processo' },
    'major-19': { energy: 'la vitalità', action: 'celebrare i tuoi successi', focus: 'la gioia che risplende in te' },
    'major-20': { energy: 'la rinascita', action: 'rispondere alla chiamata', focus: 'l\'autoriflessione sincera' },
    'major-21': { energy: 'la completezza', action: 'goderti il cammino percorso', focus: 'l\'integrazione' },
    'wands': { energy: 'la passione', action: 'perseguire i tuoi obiettivi', focus: 'l\'azione creativa' },
    'cups': { energy: 'la profondità emotiva', action: 'onorare i tuoi sentimenti', focus: 'la guarigione emotiva' },
    'swords': { energy: 'la chiarezza', action: 'fare ordine nei tuoi pensieri', focus: 'la comunicazione sincera' },
    'pentacles': { energy: 'la sicurezza materiale', action: 'costruire basi solide', focus: 'il senso pratico' },
  },
  tr: {
    'major-0': { energy: 'yeni başlangıç', action: 'kendini akışa bırak', focus: 'yolculuğa güvenmek' },
    'major-1': { energy: 'gerçekleştirme', action: 'yeteneklerini kullan', focus: 'inisiyatif almak' },
    'major-2': { energy: 'sezgi', action: 'iç sesini dinle', focus: 'içgüdülerine güvenmek' },
    'major-3': { energy: 'bolluk', action: 'büyümekte olanı besle', focus: 'yaratıcı ifade' },
    'major-4': { energy: 'düzen', action: 'sınırlarını net çiz', focus: 'istikrar' },
    'major-5': { energy: 'gelenek', action: 'rehberlik ara', focus: 'geleneğe saygı' },
    'major-6': { energy: 'yakınlık', action: 'kalbinin sesine göre seç', focus: 'değerlerine göre yaşamak' },
    'major-7': { energy: 'irade gücü', action: 'kendinden emin ilerle', focus: 'engelleri aşmak' },
    'major-8': { energy: 'iç güç', action: 'sabırlı ol', focus: 'yumuşak bir kararlılık' },
    'major-9': { energy: 'içe dönüş', action: 'yalnız kalmaya zaman ayır', focus: 'iç bilgelik' },
    'major-10': { energy: 'kader', action: 'değişime açık ol', focus: 'geçişleri kabullenmek' },
    'major-11': { energy: 'denge', action: 'kararlarını özenle tart', focus: 'adalet' },
    'major-12': { energy: 'teslimiyet', action: 'bakış açını değiştir', focus: 'kontrolü bırakmak' },
    'major-13': { energy: 'dönüşüm', action: 'eskiyi geride bırak', focus: 'bitişlerle barışmak' },
    'major-14': { energy: 'uyum', action: 'orta yolu bul', focus: 'ölçülülük' },
    'major-15': { energy: 'özgürleşme', action: 'bağımlılıklarına dürüstçe bak', focus: 'zincirlerinden kurtulmak' },
    'major-16': { energy: 'uyanış', action: 'ani değişimi kabullen', focus: 'sağlam bir zeminde yeniden yapılanma' },
    'major-17': { energy: 'umut', action: 'evrene güven', focus: 'umudunu korumak' },
    'major-18': { energy: 'sezgi', action: 'belirsizlikte yolunu bul', focus: 'sürece güvenmek' },
    'major-19': { energy: 'canlılık', action: 'başarılarını kutla', focus: 'neşenin parlamasına izin vermek' },
    'major-20': { energy: 'yeniden doğuş', action: 'içindeki çağrıya kulak ver', focus: 'kendine dürüstçe bakmak' },
    'major-21': { energy: 'tamamlanma', action: 'kat ettiğin yolu takdir et', focus: 'bütünleşme' },
    'wands': { energy: 'tutku', action: 'hedeflerinin peşinden git', focus: 'yaratıcı eylem' },
    'cups': { energy: 'duygusal derinlik', action: 'duygularına saygı göster', focus: 'duygusal şifa' },
    'swords': { energy: 'netlik', action: 'zihnini berraklaştır', focus: 'dürüst iletişim' },
    'pentacles': { energy: 'maddi güvence', action: 'sağlam temeller at', focus: 'pratik adımlar' },
  },
};

/** For a card outside the map (Major Arcana / suit). */
const cardEnergyFallback: Record<Language, { major: CardEnergy; minor: CardEnergy }> = {
  de: {
    major: { energy: 'Geheimnis', action: 'Erkundung', focus: 'Entdeckung' },
    minor: { energy: 'Wachstum', action: 'Fortschritt', focus: 'Entwicklung' },
  },
  en: {
    major: { energy: 'mystery', action: 'explore', focus: 'discovery' },
    minor: { energy: 'growth', action: 'progress', focus: 'development' },
  },
  es: {
    major: { energy: 'el misterio', action: 'explorar', focus: 'el descubrimiento' },
    minor: { energy: 'el crecimiento', action: 'avanzar', focus: 'el desarrollo' },
  },
  fr: {
    major: { energy: 'le mystère', action: 'explorer', focus: 'la découverte' },
    minor: { energy: 'la croissance', action: 'progresser', focus: 'l\'évolution' },
  },
  it: {
    major: { energy: 'il mistero', action: 'esplorare', focus: 'la scoperta' },
    minor: { energy: 'la crescita', action: 'progredire', focus: 'lo sviluppo' },
  },
  tr: {
    major: { energy: 'gizem', action: 'keşfet', focus: 'keşif' },
    minor: { energy: 'büyüme', action: 'ilerle', focus: 'gelişim' },
  },
};

const isLanguage = (language: string): language is Language => language in cardEnergyMap;

// Get energy for a card, in the reading's language (English for an unknown language, like the templates)
const getCardEnergy = (cardId: number, suit: string, language: string): CardEnergy => {
  const lang = isLanguage(language) ? language : 'en';
  if (cardId <= 21) {
    return cardEnergyMap[lang][`major-${cardId}`] || cardEnergyFallback[lang].major;
  }
  return cardEnergyMap[lang][suit] || cardEnergyFallback[lang].minor;
};

// Zodiac decision style mapping (matches i18n keys)
const zodiacDecisionStyles: Record<string, Record<string, string>> = {
  de: {
    aries: 'du folgst dem ersten inneren Impuls',
    taurus: 'du wägst lange ab und bleibst dann standhaft',
    gemini: 'du denkst in Optionen und wechselst die Perspektive',
    cancer: 'du folgst deinen inneren Stimmungen',
    leo: 'du entscheidest aus dem Herzen',
    virgo: 'du prüfst Fakten und Konsequenzen',
    libra: 'du brauchst Balance und Fairness',
    scorpio: 'du gehst konsequent in die Tiefe',
    sagittarius: 'du folgst deinem inneren Sinn',
    capricorn: 'du denkst langfristig',
    aquarius: 'du folgst deinen eigenen Ideen',
    pisces: 'du folgst deinen inneren Bildern',
  },
  en: {
    aries: 'following your first gut instinct',
    taurus: 'weighing things carefully, then standing firm',
    gemini: 'thinking in options, switching perspectives',
    cancer: 'following your inner moods',
    leo: 'deciding from the heart',
    virgo: 'checking facts and consequences',
    libra: 'seeking balance and fairness',
    scorpio: 'getting to the bottom of things',
    sagittarius: 'following your sense of meaning',
    capricorn: 'thinking long-term',
    aquarius: 'following your own ideas',
    pisces: 'following your inner images',
  },
  es: {
    aries: 'seguir tu primer impulso interior',
    taurus: 'sopesar con calma y después mantenerte firme',
    gemini: 'pensar en opciones y cambiar de perspectiva',
    cancer: 'dejarte guiar por tus estados de ánimo',
    leo: 'decidir con el corazón',
    virgo: 'comprobar los hechos y sus consecuencias',
    libra: 'buscar el equilibrio y la justicia',
    scorpio: 'ir siempre al fondo de las cosas',
    sagittarius: 'seguir lo que tiene sentido para ti',
    capricorn: 'pensar a largo plazo',
    aquarius: 'seguir tus propias ideas',
    pisces: 'seguir tus visiones interiores',
  },
  fr: {
    aries: 'suivre ton premier élan',
    taurus: 'peser longuement le pour et le contre, puis tenir bon',
    gemini: 'penser en options et changer de point de vue',
    cancer: 'suivre tes humeurs intérieures',
    leo: 'décider avec le cœur',
    virgo: 'vérifier les faits et les conséquences',
    libra: 'chercher l\'équilibre et l\'équité',
    scorpio: 'creuser jusqu\'au fond des choses',
    sagittarius: 'suivre ce qui a du sens pour toi',
    capricorn: 'penser à long terme',
    aquarius: 'suivre tes propres idées',
    pisces: 'suivre tes images intérieures',
  },
  it: {
    aries: 'segui il primo impulso interiore',
    taurus: 'ponderi a lungo, poi resti saldo',
    gemini: 'ragioni per alternative e cambi prospettiva',
    cancer: 'segui i tuoi stati d\'animo',
    leo: 'decidi con il cuore',
    virgo: 'verifichi fatti e conseguenze',
    libra: 'hai bisogno di equilibrio ed equità',
    scorpio: 'vai sempre fino in fondo',
    sagittarius: 'cerchi un significato più profondo',
    capricorn: 'pensi a lungo termine',
    aquarius: 'segui le tue idee',
    pisces: 'segui le tue visioni interiori',
  },
  tr: {
    aries: 'ilk iç dürtünü izlersin',
    taurus: 'uzun uzun tartar, sonra kararından dönmezsin',
    gemini: 'seçenekleri düşünür, bakış açını değiştirirsin',
    cancer: 'iç sesine ve ruh hâline kulak verirsin',
    leo: 'kalbinle karar verirsin',
    virgo: 'gerçekleri ve sonuçları tartarsın',
    libra: 'denge ve adalet ararsın',
    scorpio: 'her konunun derinine inersin',
    sagittarius: 'işin özündeki anlamı ararsın',
    capricorn: 'uzun vadeli düşünürsün',
    aquarius: 'kendi fikirlerinin peşinden gidersin',
    pisces: 'iç imgelerinin peşinden gidersin',
  },
};

// Zodiac sign names for templates
const zodiacNames: Record<string, Record<string, string>> = {
  de: { aries: 'Widder', taurus: 'Stier', gemini: 'Zwillinge', cancer: 'Krebs', leo: 'Löwe', virgo: 'Jungfrau', libra: 'Waage', scorpio: 'Skorpion', sagittarius: 'Schütze', capricorn: 'Steinbock', aquarius: 'Wassermann', pisces: 'Fische' },
  en: { aries: 'Aries', taurus: 'Taurus', gemini: 'Gemini', cancer: 'Cancer', leo: 'Leo', virgo: 'Virgo', libra: 'Libra', scorpio: 'Scorpio', sagittarius: 'Sagittarius', capricorn: 'Capricorn', aquarius: 'Aquarius', pisces: 'Pisces' },
  es: { aries: 'Aries', taurus: 'Tauro', gemini: 'Géminis', cancer: 'Cáncer', leo: 'Leo', virgo: 'Virgo', libra: 'Libra', scorpio: 'Escorpio', sagittarius: 'Sagitario', capricorn: 'Capricornio', aquarius: 'Acuario', pisces: 'Piscis' },
  fr: { aries: 'Bélier', taurus: 'Taureau', gemini: 'Gémeaux', cancer: 'Cancer', leo: 'Lion', virgo: 'Vierge', libra: 'Balance', scorpio: 'Scorpion', sagittarius: 'Sagittaire', capricorn: 'Capricorne', aquarius: 'Verseau', pisces: 'Poissons' },
  it: { aries: 'Ariete', taurus: 'Toro', gemini: 'Gemelli', cancer: 'Cancro', leo: 'Leone', virgo: 'Vergine', libra: 'Bilancia', scorpio: 'Scorpione', sagittarius: 'Sagittario', capricorn: 'Capricorno', aquarius: 'Acquario', pisces: 'Pesci' },
  tr: { aries: 'Koç', taurus: 'Boğa', gemini: 'İkizler', cancer: 'Yengeç', leo: 'Aslan', virgo: 'Başak', libra: 'Terazi', scorpio: 'Akrep', sagittarius: 'Yay', capricorn: 'Oğlak', aquarius: 'Kova', pisces: 'Balık' },
};

// Decision style application tips - how to apply the decision style to the current reading
const decisionStyleApplicationTips: Record<string, Record<string, string>> = {
  de: {
    aries: 'Vertraue deinem ersten Impuls bei dieser Legung – er trägt oft die wichtigste Botschaft.',
    taurus: 'Lass die Botschaften dieser Karten in Ruhe auf dich wirken, bevor du handelst.',
    gemini: 'Betrachte die Karten aus verschiedenen Blickwinkeln – jede Perspektive offenbart neue Einsichten.',
    cancer: 'Achte darauf, welche Karte die stärkste emotionale Resonanz in dir auslöst.',
    leo: 'Frage dich: Welche Karte spricht am meisten zu deinem Herzen? Folge dieser Botschaft.',
    virgo: 'Analysiere die Details und Symbole jeder Karte – dort liegen konkrete Hinweise für dich.',
    libra: 'Suche nach dem Gleichgewicht zwischen den Botschaften – die Wahrheit liegt in der Balance.',
    scorpio: 'Geh unter die Oberfläche dieser Karten – die tiefste Bedeutung wartet auf deine Aufmerksamkeit.',
    sagittarius: 'Frage dich, welche grössere Bedeutung diese Karten für deinen Lebensweg haben.',
    capricorn: 'Überlege, welche langfristigen Schritte diese Karten für dich nahelegen.',
    aquarius: 'Erlaube dir, die Botschaften auf deine ganz eigene, unkonventionelle Weise zu interpretieren.',
    pisces: 'Lass deine Intuition die Bilder deuten – deine inneren Visionen ergänzen die Kartensprache.',
  },
  en: {
    aries: 'Trust your first instinct with this reading – it often carries the most important message.',
    taurus: 'Let the messages of these cards settle before taking action.',
    gemini: 'View the cards from different angles – each perspective reveals new insights.',
    cancer: 'Notice which card resonates with you most strongly on an emotional level.',
    leo: 'Ask yourself: which card speaks most to your heart? Follow that message.',
    virgo: 'Analyze the details and symbols of each card – that is where the practical guidance lies.',
    libra: 'Seek balance between the messages – truth lies in harmony.',
    scorpio: 'Go beneath the surface of these cards – the deepest meaning awaits your attention.',
    sagittarius: 'Ask what deeper meaning these cards hold for your life path.',
    capricorn: 'Consider what long-term steps these cards suggest for you.',
    aquarius: 'Allow yourself to interpret the messages in your own unconventional way.',
    pisces: 'Let your intuition read the images – your inner visions add to the language of the cards.',
  },
  es: {
    aries: 'Confía en tu primer impulso ante esta lectura: a menudo contiene el mensaje más importante.',
    taurus: 'Deja que los mensajes de estas cartas reposen antes de actuar.',
    gemini: 'Mira las cartas desde distintos ángulos: cada perspectiva te revela algo nuevo.',
    cancer: 'Fíjate en qué carta te toca más en lo emocional.',
    leo: 'Pregúntate: ¿qué carta le habla más a tu corazón? Sigue ese mensaje.',
    virgo: 'Analiza los detalles y los símbolos de cada carta: ahí encontrarás pistas concretas.',
    libra: 'Busca el equilibrio entre los mensajes: la verdad está en la armonía.',
    scorpio: 'Mira más allá de la superficie de estas cartas: su significado más profundo espera tu atención.',
    sagittarius: 'Pregúntate qué sentido más amplio tienen estas cartas para tu camino vital.',
    capricorn: 'Piensa qué pasos a largo plazo te sugieren estas cartas.',
    aquarius: 'Permítete interpretar los mensajes a tu manera, aunque sea poco convencional.',
    pisces: 'Deja que tu intuición lea las imágenes: tus visiones interiores completan el lenguaje de las cartas.',
  },
  fr: {
    aries: 'Fais confiance à ton premier élan face à ce tirage – il porte souvent le message le plus important.',
    taurus: 'Laisse les messages de ces cartes se poser avant d\'agir.',
    gemini: 'Regarde les cartes sous différents angles – chaque point de vue apporte un nouvel éclairage.',
    cancer: 'Remarque quelle carte te touche le plus profondément.',
    leo: 'Demande-toi : quelle carte parle le plus à ton cœur ? Suis ce message.',
    virgo: 'Analyse les détails et les symboles de chaque carte – c\'est là que se trouvent les conseils concrets.',
    libra: 'Cherche l\'équilibre entre les messages – la vérité réside dans l\'harmonie.',
    scorpio: 'Regarde sous la surface de ces cartes – leur sens le plus profond attend ton attention.',
    sagittarius: 'Demande-toi quel sens plus large ces cartes ont pour ton chemin de vie.',
    capricorn: 'Demande-toi quelles étapes à long terme ces cartes te suggèrent.',
    aquarius: 'Autorise-toi à interpréter les messages à ta manière, hors des sentiers battus.',
    pisces: 'Laisse ton intuition lire les images – tes visions intérieures complètent le langage des cartes.',
  },
  it: {
    aries: 'Fidati del tuo primo impulso in questa lettura: spesso porta il messaggio più importante.',
    taurus: 'Lascia sedimentare i messaggi di queste carte prima di agire.',
    gemini: 'Guarda le carte da diverse angolazioni: ogni prospettiva rivela nuovi spunti.',
    cancer: 'Nota quale carta ti tocca più nel profondo.',
    leo: 'Chiediti: quale carta parla di più al tuo cuore? Segui quel messaggio.',
    virgo: 'Analizza i dettagli e i simboli di ogni carta: lì trovi indicazioni concrete.',
    libra: 'Cerca l\'equilibrio tra i messaggi: la verità sta nell\'armonia.',
    scorpio: 'Guarda sotto la superficie di queste carte: il significato più profondo aspetta la tua attenzione.',
    sagittarius: 'Chiediti quale significato più grande hanno queste carte per il tuo percorso di vita.',
    capricorn: 'Chiediti quali passi a lungo termine ti suggeriscono queste carte.',
    aquarius: 'Concediti di interpretare i messaggi a modo tuo, fuori dagli schemi.',
    pisces: 'Lascia che la tua intuizione legga le immagini: le tue visioni interiori completano il linguaggio delle carte.',
  },
  tr: {
    aries: 'Bu açılımda ilk dürtüne güven – çoğu zaman en önemli mesajı o taşır.',
    taurus: 'Harekete geçmeden önce bu kartların mesajlarının içine sinmesine izin ver.',
    gemini: 'Kartlara farklı açılardan bak – her bakış açısı yeni içgörüler getirir.',
    cancer: 'Hangi kartın sende en güçlü duygusal yankıyı uyandırdığına dikkat et.',
    leo: 'Kendine sor: Hangi kart kalbine en çok dokunuyor? O mesajın peşinden git.',
    virgo: 'Her kartın ayrıntılarını ve sembollerini incele – somut ipuçları orada saklı.',
    libra: 'Mesajlar arasında denge ara – asıl uyum orada.',
    scorpio: 'Bu kartların yüzeyinin altına in – en derin anlam senin dikkatini bekliyor.',
    sagittarius: 'Bu kartların hayat yolun için ne anlama geldiğini kendine sor.',
    capricorn: 'Bu kartların senin için hangi uzun vadeli adımları önerdiğini düşün.',
    aquarius: 'Mesajları kendi alışılmadık tarzınla yorumlamaktan çekinme.',
    pisces: 'Bırak, sezgin resimleri okusun – iç imgelerin kartların dilini tamamlar.',
  },
};

// Perspective-specific labels
const perspectiveLabels: Record<string, Record<PerspectiveType, string>> = {
  de: { current: 'Momentaufnahme', nextWeeks: '3-Wochen-Perspektive', nextStep: 'Dein Wachstumspfad' },
  en: { current: 'Current Snapshot', nextWeeks: '3-Week Outlook', nextStep: 'Your Growth Path' },
  es: { current: 'Tu situación actual', nextWeeks: 'Las próximas 3 semanas', nextStep: 'Tu camino de crecimiento' },
  fr: { current: 'Ta situation actuelle', nextWeeks: 'Les 3 prochaines semaines', nextStep: 'Ton chemin de croissance' },
  it: { current: 'La situazione attuale', nextWeeks: 'Le prossime 3 settimane', nextStep: 'Il tuo percorso di crescita' },
  tr: { current: 'Şu Anki Durum', nextWeeks: 'Önümüzdeki 3 Hafta', nextStep: 'Gelişim Yolun' },
};

// Perspective-specific templates for time perspective section
// Now with 3 variants per template: Direct, Flowing, Reflective
const perspectiveTemplates: Record<string, Record<PerspectiveType, Record<string, string[]>>> = {
  de: {
    current: {
      'month1.template': [
        'Im Moment zeigt {card1} die Energie von {energy1}. Hier und jetzt liegt der Fokus auf {focus1}. {keywords1} spiegeln deine aktuelle Situation.',
        'Die Energie von {card1} durchströmt diesen Augenblick mit {energy1}. In der Gegenwart ruft {focus1} nach deiner Aufmerksamkeit, während {keywords1} deine Situation erhellen.',
        '{card1} öffnet einen Raum der Betrachtung: {energy1} ist gegenwärtig. Was bedeutet {focus1} für dich in diesem Moment? {keywords1} bieten einen Spiegel.',
        'In den Sternen tanzt {card1} – eine kosmische Botschaft von {energy1}. Das Universum flüstert von {focus1}, während {keywords1} wie Sternschnuppen deinen Weg erhellen.'
      ],
      'month2.template': [
        'Der zweite Aspekt – {card2} – beleuchtet {focus2}. Die Energie von {energy2} prägt deinen gegenwärtigen Zustand.',
        'Mit {card2} entfaltet sich {energy2} als zweite Facette. Der Blick auf {focus2} vertieft das Verständnis deines jetzigen Weges.',
        '{card2} lädt zur Reflexion über {focus2} ein. Wie zeigt sich {energy2} in deinem Leben? Ein stiller Moment der Erkenntnis.',
        'Wie ein zweiter Mond am Himmel offenbart {card2} verborgene Wahrheiten. {energy2} pulsiert durch die Schleier, während {focus2} wie ein altes Geheimnis erwacht.'
      ],
      'month3.template': [
        'Als dritten Impuls bringt {card3} {energy3}. {focus3} zeigt, was in dieser Momentaufnahme besondere Aufmerksamkeit verdient.',
        'Die Botschaft von {card3} webt {energy3} in das Gesamtbild. {focus3} kristallisiert sich als wesentlicher Aspekt heraus.',
        '{card3} schließt den Kreis mit {energy3}. In der Stille der Betrachtung offenbart sich {focus3} als Einladung zur inneren Schau.',
        'Am Horizont der Zeit erscheint {card3} als leuchtender Stern. {energy3} fliesst wie heiliger Nektar, während {focus3} die Seele zum Tanz einlädt.'
      ],
    },
    nextWeeks: {
      'month1.template': [
        'In den ersten Wochen lädt {card1} dich ein, dich auf {action1} einzulassen. Die Energie von {energy1} begleitet dich auf diesem Weg.',
        'Die kommenden Wochen beginnen unter dem Zeichen von {card1}. Ein sanfter Ruf nach {action1} erklingt, getragen von {energy1}.',
        '{card1} eröffnet einen Pfad: Was geschieht, wenn du dich für {action1} öffnest? {energy1} bietet Raum für Entdeckung.',
        'Der Mond der kommenden Zeit trägt das Siegel von {card1}. Eine astrale Melodie ruft nach {action1}, während {energy1} wie Sternenstaub deine Schritte begleitet.'
      ],
      'month2.template': [
        'Die zweite Phase steht mit {card2} im Zeichen von {energy2}. Konzentriere dich auf {focus2} und nutze {keywords2}.',
        '{card2} entfaltet in der Mitte dieser Wochen seine Kraft. {energy2} durchzieht die Tage, während {focus2} zum Kompass wird. {keywords2} weisen subtile Wege.',
        'In der Mitte dieser Zeit fragt {card2}: Was bedeutet {energy2} für dein Werden? {focus2} und {keywords2} sind sanfte Wegweiser.',
        'Im Herzen des Zyklus tanzt {card2} mit den Planeten. {energy2} webt sich wie Mondschein durch {focus2}, während {keywords2} wie alte Runen leuchten.'
      ],
      'month3.template': [
        'Zum Abschluss dieser Wochen zeigt {card3} {energy3}. {focus3} wird an Bedeutung gewinnen.',
        'Die Wochen münden in die Weisheit von {card3}. {energy3} reift heran, und {focus3} tritt klarer hervor.',
        '{card3} schließt diesen Zyklus mit einer stillen Frage: Wie möchtest du {energy3} in dir tragen? {focus3} wartet auf deine Antwort.',
        'Die Sterne ordnen sich neu unter dem Zeichen von {card3}. {energy3} strömt wie kosmischer Segen, während {focus3} als heilige Verheissung am Firmament erstrahlt.'
      ],
    },
    nextStep: {
      'month1.template': [
        'Der erste Entwicklungsimpuls von {card1} zeigt: {action1}. Die Energie von {energy1} weist den Weg zur Entfaltung.',
        'Dein Wachstumspfad beginnt mit {card1}. {action1} ist die erste Einladung, und {energy1} begleitet dich auf dieser Reise.',
        '{card1} stellt die erste Frage deiner Entwicklung: Was bedeutet {action1} für dich? In {energy1} liegt ein Samen der Möglichkeit.',
        'Das kosmische Rad dreht sich zu {card1}. Ein mystisches Portal öffnet sich für {action1}, während {energy1} wie Alchemie deine Seele transformiert.'
      ],
      'month2.template': [
        'Im nächsten Schritt unterstützt {card2} dich mit {energy2}. {focus2} wird zum Katalysator deines Wachstums.',
        'Der zweite Schritt enthüllt {card2} als Begleiter. {energy2} nährt dein Werden, während {focus2} den Weg erhellt.',
        '{card2} vertieft die Reise: {energy2} ist mehr als Energie – es ist Einladung. Was entsteht, wenn du {focus2} Raum gibst?',
        'Im Labyrinth der Entwicklung führt {card2} als leuchtende Fackel. {energy2} wirkt wie ein Zauber der Verwandlung, während {focus2} zum heiligen Gral deiner Reise wird.'
      ],
      'month3.template': [
        'Die Energie der Karte „{card3}“ bringt {energy3} als Ziel. {focus3} zeigt dein Potenzial für diesen Entwicklungsschritt.',
        'Mit {card3} nähert sich der Zyklus der Reife. {energy3} verdichtet sich, und {focus3} offenbart dein innerstes Potenzial.',
        '{card3} vollendet diesen Bogen der Entwicklung. In {energy3} liegt eine Verheißung. {focus3} ist keine Antwort, sondern ein Horizont.',
        'Am Ende des Spiralpfades wartet {card3} als leuchtender Kristall. {energy3} manifestiert sich als kosmisches Geschenk, während {focus3} die Krone deiner spirituellen Reise wird.'
      ],
    },
  },
  en: {
    current: {
      'month1.template': [
        'Right now, {card1} brings the energy of {energy1}. Here and now, the focus is on {focus1}. {keywords1} reflect your current situation.',
        'The energy of {card1} flows through this moment, carrying {energy1}. In the present, {focus1} calls for your attention, while {keywords1} shed light on your situation.',
        '{card1} opens a space for contemplation: {energy1} is present. What does {focus1} mean to you right now? {keywords1} hold up a mirror.',
        'In the celestial dance, {card1} descends – a cosmic message of {energy1}. The universe whispers of {focus1}, while {keywords1} shine like shooting stars upon your path.'
      ],
      'month2.template': [
        'The second aspect – {card2} – illuminates {focus2}. The energy of {energy2} shapes your present state.',
        'With {card2}, {energy2} unfolds as a second facet. Looking closely at {focus2} deepens your understanding of the path you are on.',
        '{card2} invites you to reflect on {focus2}. How does {energy2} show up in your life? A quiet moment of recognition.',
        'Like a second moon in the heavens, {card2} reveals hidden truths. The energy of {energy2} pulses through the veils, while {focus2} awakens like an ancient secret.'
      ],
      'month3.template': [
        'As the third card, {card3} brings {energy3}. In this snapshot, {focus3} deserves special attention.',
        'The message of {card3} weaves {energy3} into the bigger picture. Here, {focus3} emerges as an essential theme.',
        '{card3} completes the circle with {energy3}. In the stillness of contemplation, {focus3} reveals itself as an invitation to look within.',
        'On the horizon of time, {card3} appears as a radiant star. The energy of {energy3} flows like sacred nectar, while {focus3} invites the soul to dance.'
      ],
    },
    nextWeeks: {
      'month1.template': [
        'In the first weeks, {card1} invites you to {action1}. The energy of {energy1} accompanies you on this path.',
        'The coming weeks begin under the sign of {card1}. A gentle call to {action1} rings out, carried by {energy1}.',
        '{card1} opens a path: what happens when you allow yourself to {action1}? The energy of {energy1} leaves room for discovery.',
        'The moon of the times ahead bears the seal of {card1}. An astral melody calls you to {action1}, while the energy of {energy1} follows your steps like stardust.'
      ],
      'month2.template': [
        'In the second phase, {card2} brings a time of {energy2}. Focus on {focus2} and draw on {keywords2}.',
        '{card2} unfolds its power in the middle of these weeks. The energy of {energy2} fills the days, while {focus2} becomes your compass. {keywords2} point to subtle paths.',
        'Midway through this time, {card2} asks: what does {energy2} mean for your growth? Let {focus2} and {keywords2} be your gentle guides.',
        'At the heart of the cycle, {card2} dances with the planets. The energy of {energy2} weaves like moonlight through {focus2}, while {keywords2} glow like ancient runes.'
      ],
      'month3.template': [
        'By the end of these weeks, {card3} brings {energy3}, and {focus3} grows in importance.',
        'The weeks flow into the wisdom of {card3}. The energy of {energy3} ripens, and {focus3} comes into clearer view.',
        '{card3} closes this cycle with a quiet question: how do you want to carry {energy3} within you? The theme of {focus3} awaits your answer.',
        'The stars realign under the sign of {card3}. The energy of {energy3} streams like a cosmic blessing, while {focus3} shines as a sacred promise in the firmament.'
      ],
    },
    nextStep: {
      'month1.template': [
        '{card1} names the first step of your growth: {action1}. The energy of {energy1} points the way forward.',
        'Your growth path begins with {card1}. The first invitation: {action1}. The energy of {energy1} is your companion on this journey.',
        '{card1} poses the first question of your growth: what does it mean to {action1}? In {energy1} lies a seed of possibility.',
        'The cosmic wheel turns to {card1}. A mystical portal opens, calling you to {action1}, while the energy of {energy1} transforms your soul like alchemy.'
      ],
      'month2.template': [
        'In the next step, {card2} supports you with {energy2}, and {focus2} becomes the catalyst for your growth.',
        'In the second step, {card2} walks beside you. The energy of {energy2} nourishes your growth, while {focus2} lights the way.',
        '{card2} deepens the journey: {energy2} is more than energy – it is an invitation. What emerges when you make room for {focus2}?',
        'In the labyrinth of growth, {card2} leads the way like a luminous torch. The energy of {energy2} works like a spell of transformation, while {focus2} becomes the holy grail of your journey.'
      ],
      'month3.template': [
        'The energy of {card3} sets {energy3} as the goal, and {focus3} shows your potential for this next stage of growth.',
        'With {card3}, the cycle comes to maturity. The energy of {energy3} gathers, and {focus3} reveals your deepest potential.',
        '{card3} completes this arc of growth. In {energy3} lies a promise – and {focus3} is not an answer but a horizon.',
        'At the end of the spiral path, {card3} awaits as a radiant crystal. The energy of {energy3} manifests as a cosmic gift, while {focus3} becomes the crown of your spiritual journey.'
      ],
    },
  },
  es: {
    current: {
      'month1.template': [
        'En este momento, {card1} muestra la energía de {energy1}. Aquí y ahora, lo importante es {focus1}. {keywords1} reflejan tu situación actual.',
        'La energía de {card1} fluye a través de este momento con {energy1}. En el presente, {focus1} llama tu atención, mientras {keywords1} iluminan tu situación.',
        '{card1} abre un espacio de contemplación: {energy1} está presente. ¿Qué significa {focus1} para ti en este momento? {keywords1} ofrecen un espejo.',
        'En la danza celestial, {card1} desciende – un mensaje cósmico que habla de {energy1}. El universo susurra sobre {focus1}, mientras {keywords1} brillan como estrellas fugaces en tu camino.'
      ],
      'month2.template': [
        'El segundo aspecto – {card2} – ilumina {focus2}. La energía de {energy2} moldea tu estado presente.',
        'Con {card2}, {energy2} se despliega como una segunda faceta. Mirar hacia {focus2} profundiza la comprensión de tu camino actual.',
        '{card2} invita a la reflexión sobre {focus2}. ¿Cómo se manifiesta {energy2} en tu vida? Un momento tranquilo de reconocimiento.',
        'Como una segunda luna en el cielo, {card2} revela verdades ocultas. {energy2} pulsa a través de los velos, mientras {focus2} despierta como un antiguo secreto.'
      ],
      'month3.template': [
        'Como tercer impulso, {card3} trae {energy3}. {focus3} muestra lo que merece atención especial en esta instantánea.',
        'El mensaje de {card3} teje {energy3} en el cuadro mayor. {focus3} se cristaliza como un aspecto esencial.',
        '{card3} completa el círculo con {energy3}. En la quietud de la contemplación, {focus3} se revela como una invitación a la visión interior.',
        'En el horizonte del tiempo, {card3} aparece como una estrella radiante. {energy3} fluye como néctar sagrado, mientras {focus3} invita al alma a bailar.'
      ],
    },
    nextWeeks: {
      'month1.template': [
        'En las primeras semanas, {card1} te invita a {action1}. La energía de {energy1} te acompaña en este camino.',
        'Las próximas semanas comienzan bajo el signo de {card1}. Una suave llamada a {action1} resuena, llevada por {energy1}.',
        '{card1} abre un camino: ¿Qué sucede cuando te atreves a {action1}? {energy1} ofrece espacio para el descubrimiento.',
        'La luna del tiempo venidero lleva el sello de {card1}. Una melodía astral llama a {action1}, mientras {energy1} acompaña tus pasos como polvo de estrellas.'
      ],
      'month2.template': [
        'Con {card2}, la segunda fase llega marcada por {energy2}. Céntrate en {focus2} y apóyate en {keywords2}.',
        '{card2} despliega su poder en medio de estas semanas. {energy2} impregna los días, mientras {focus2} se convierte en tu brújula. {keywords2} señalan caminos sutiles.',
        'En medio de este tiempo, {card2} pregunta: ¿Qué significa {energy2} para tu devenir? {focus2} y {keywords2} son guías suaves.',
        'En el corazón del ciclo, {card2} danza con los planetas. {energy2} se teje como luz de luna a través de {focus2}, mientras {keywords2} brillan como runas antiguas.'
      ],
      'month3.template': [
        'Al final de estas semanas, {card3} muestra {energy3}. {focus3} irá ganando importancia.',
        'Las semanas fluyen hacia la sabiduría de {card3}. {energy3} madura, y {focus3} emerge más claramente.',
        '{card3} cierra este ciclo con una pregunta silenciosa: ¿Cómo deseas llevar {energy3} dentro de ti? {focus3} espera tu respuesta.',
        'Las estrellas se realinean bajo el signo de {card3}. {energy3} fluye como bendición cósmica, mientras {focus3} brilla como promesa sagrada en el firmamento.'
      ],
    },
    nextStep: {
      'month1.template': [
        'El primer impulso de desarrollo de {card1} muestra: {action1}. La energía de {energy1} señala el camino hacia el despliegue.',
        'Tu camino de crecimiento comienza con {card1}. {action1} es la primera invitación; {energy1} te acompaña en este viaje.',
        '{card1} plantea la primera pregunta de tu desarrollo: ¿Qué significa {action1}? En {energy1} yace una semilla de posibilidad.',
        'La rueda cósmica gira hacia {card1}. Un portal místico se abre para {action1}, mientras {energy1} transforma tu alma como alquimia.'
      ],
      'month2.template': [
        'En el siguiente paso, {card2} te apoya con {energy2}. {focus2} se convierte en el catalizador de tu crecimiento.',
        'El segundo paso revela a {card2} como compañero. {energy2} nutre tu devenir, mientras {focus2} ilumina el camino.',
        '{card2} profundiza el viaje: {energy2} es más que energía – es invitación. ¿Qué emerge cuando le haces sitio a {focus2}?',
        'En el laberinto del desarrollo, {card2} guía como antorcha luminosa. {energy2} obra como hechizo de transformación, mientras {focus2} se convierte en el santo grial de tu viaje.'
      ],
      'month3.template': [
        'La energía de {card3} trae {energy3} como meta. {focus3} muestra tu potencial para este paso de desarrollo.',
        'Con {card3}, el ciclo se acerca a la madurez. {energy3} se condensa, y {focus3} revela tu potencial más íntimo.',
        '{card3} completa este arco de desarrollo. En {energy3} yace una promesa. {focus3} no es una respuesta, sino un horizonte.',
        'Al final del sendero espiral, {card3} espera como cristal radiante. {energy3} se manifiesta como regalo cósmico, mientras {focus3} se convierte en la corona de tu viaje espiritual.'
      ],
    },
  },
  fr: {
    current: {
      'month1.template': [
        'En ce moment, {card1} montre l\'énergie de {energy1}. Ici et maintenant, l\'accent est mis sur {focus1}. {keywords1} reflètent ta situation actuelle.',
        'L\'énergie de {card1} traverse ce moment et y apporte {energy1}. Dans le présent, {focus1} réclame ton attention, tandis que {keywords1} éclairent ta situation.',
        '{card1} ouvre un espace de réflexion : {energy1} est là. Que signifie {focus1} pour toi en ce moment ? {keywords1} te tendent un miroir.',
        'Dans la danse céleste, {card1} se dévoile – un message cosmique placé sous le signe de {energy1}. L\'univers te murmure {focus1}, tandis que {keywords1} brillent comme des étoiles filantes sur ton chemin.'
      ],
      'month2.template': [
        'Deuxième aspect : {card2} éclaire {focus2}. L\'énergie de {energy2} façonne ton présent.',
        'Avec {card2}, {energy2} se déploie comme une autre facette de ta situation. Regarder {focus2} t\'aide à mieux comprendre ton chemin actuel.',
        '{card2} t\'invite à réfléchir à {focus2}. Comment l\'énergie de {energy2} se manifeste-t-elle dans ta vie ? Prends un moment calme pour la reconnaître.',
        'Comme une deuxième lune dans le ciel, {card2} révèle des vérités cachées. {energy2} vibre derrière les voiles, tandis que {focus2} s\'éveille comme un secret ancien.'
      ],
      'month3.template': [
        'Troisième élan : {card3} apporte {energy3}. {focus3} montre ce qui mérite une attention particulière en ce moment.',
        'Le message de {card3} intègre {energy3} à l\'ensemble. {focus3} se dessine comme un point essentiel.',
        '{card3} referme le cercle avec {energy3}. Dans le silence de la réflexion, {focus3} se révèle comme une invitation à regarder en toi.',
        'À l\'horizon du temps, {card3} apparaît comme une étoile rayonnante. {energy3} se répand comme un nectar sacré, tandis que {focus3} invite ton âme à danser.'
      ],
    },
    nextWeeks: {
      'month1.template': [
        'Dans les premières semaines, {card1} t\'invite à {action1}. L\'énergie de {energy1} t\'accompagne sur ce chemin.',
        'Les semaines à venir s\'ouvrent sous le signe de {card1}. Un doux appel à {action1} résonne, porté par l\'énergie de {energy1}.',
        '{card1} ouvre un chemin : que se passe-t-il si tu choisis de {action1} ? {energy1} t\'offre un espace de découverte.',
        'La lune des jours à venir porte le sceau de {card1}. Une mélodie astrale t\'appelle à {action1}, tandis que {energy1} accompagne tes pas comme une poussière d\'étoiles.'
      ],
      'month2.template': [
        'Avec {card2}, la deuxième phase est placée sous le signe de {energy2}. Concentre-toi sur {focus2} et appuie-toi sur {keywords2}.',
        '{card2} déploie sa force au milieu de ces semaines. {energy2} imprègne les jours, tandis que {focus2} devient ta boussole. {keywords2} t\'indiquent des pistes subtiles.',
        'Au milieu de cette période, {card2} te demande : que signifie {energy2} pour ton évolution ? {focus2} et {keywords2} sont de précieux guides.',
        'Au cœur du cycle, {card2} danse avec les planètes. {energy2} se tisse comme un clair de lune à travers {focus2}, tandis que {keywords2} brillent comme d\'anciennes runes.'
      ],
      'month3.template': [
        'À la fin de ces semaines, {card3} met en lumière {energy3}. {focus3} prendra de l\'importance.',
        'Les semaines mènent vers la sagesse de {card3}. {energy3} mûrit, et {focus3} se dessine plus clairement.',
        '{card3} clôt ce cycle sur une question silencieuse : comment veux-tu porter {energy3} en toi ? {focus3} attend ta réponse.',
        'Les étoiles se réalignent sous le signe de {card3}. {energy3} se répand comme une bénédiction cosmique, tandis que {focus3} brille au firmament comme une promesse sacrée.'
      ],
    },
    nextStep: {
      'month1.template': [
        'Première étape de ton évolution, {card1} te montre : {action1}. L\'énergie de {energy1} t\'indique le chemin vers l\'épanouissement.',
        'Ton chemin de croissance commence avec {card1}. Première invitation : {action1}. {energy1} t\'accompagne dans ce voyage.',
        '{card1} pose la première question de ton évolution : que signifie {action1} pour toi ? Dans {energy1} se cache une graine de possibilités.',
        'La roue cosmique tourne vers {card1}. Un portail mystique s\'ouvre pour t\'inviter à {action1}, tandis que {energy1} transforme ton âme comme une alchimie.'
      ],
      'month2.template': [
        'À l\'étape suivante, {card2} te soutient avec {energy2}. {focus2} devient le moteur de ta croissance.',
        'La deuxième étape te fait découvrir {card2} comme compagnon de route. {energy2} nourrit ton évolution, tandis que {focus2} éclaire le chemin.',
        '{card2} approfondit le voyage : {energy2} est plus qu\'une énergie, c\'est une invitation. Qu\'est-ce qui émerge quand tu laisses de la place à {focus2} ?',
        'Dans le labyrinthe de ton évolution, {card2} te guide comme une torche. {energy2} agit comme un charme de transformation, tandis que {focus2} devient le Graal de ton voyage.'
      ],
      'month3.template': [
        'L\'énergie de {card3} te donne un cap : {energy3}. {focus3} montre ton potentiel pour cette étape de ton évolution.',
        'Avec {card3}, le cycle arrive à maturité. {energy3} prend forme, et {focus3} révèle ton potentiel le plus intime.',
        '{card3} complète cet arc de croissance. Dans {energy3} se cache une promesse. {focus3} n\'est pas une réponse, mais un horizon.',
        'Au bout du sentier en spirale, {card3} t\'attend comme un cristal rayonnant. {energy3} se manifeste comme un cadeau cosmique, tandis que {focus3} devient la couronne de ton voyage spirituel.'
      ],
    },
  },
  it: {
    current: {
      'month1.template': [
        'In questo momento {card1} mostra l\'energia di {energy1}. Qui e ora l\'attenzione va a {focus1}. {keywords1} rispecchiano la tua situazione attuale.',
        'L\'energia di {card1} attraversa questo momento con {energy1}. Nel presente {focus1} richiama la tua attenzione, mentre {keywords1} illuminano la tua situazione.',
        '{card1} apre uno spazio di riflessione: {energy1} è presente. Che cosa significa per te {focus1} in questo momento? {keywords1} ti offrono uno specchio.',
        'Nella danza celeste scende {card1}, messaggio cosmico all\'insegna di {energy1}. L\'universo sussurra di {focus1}, mentre {keywords1} brillano come stelle cadenti sul tuo cammino.'
      ],
      'month2.template': [
        'Il secondo aspetto, {card2}, illumina {focus2}. L\'energia di {energy2} dà forma al tuo presente.',
        'Con {card2}, {energy2} si apre come una seconda sfaccettatura. Guardare a {focus2} ti aiuta a comprendere meglio il tuo percorso attuale.',
        '{card2} ti invita a riflettere su {focus2}. Come si manifesta {energy2} nella tua vita? Un momento di quieta consapevolezza.',
        'Come una seconda luna nel cielo, {card2} rivela verità nascoste. {energy2} pulsa oltre i veli, mentre {focus2} si risveglia come un antico segreto.'
      ],
      'month3.template': [
        'Come terzo impulso, {card3} porta {energy3}. {focus3} mostra ciò che in questo momento merita un\'attenzione speciale.',
        'Il messaggio di {card3} intreccia {energy3} nel quadro d\'insieme. {focus3} emerge come aspetto essenziale.',
        '{card3} chiude il cerchio con {energy3}. Nel silenzio della riflessione, {focus3} si rivela come un invito a guardarti dentro.',
        'All\'orizzonte del tempo {card3} appare come una stella radiosa. {energy3} scorre come nettare sacro, mentre {focus3} invita l\'anima a danzare.'
      ],
    },
    nextWeeks: {
      'month1.template': [
        'Nelle prime settimane, {card1} ti invita a {action1}. L\'energia di {energy1} ti accompagna su questo percorso.',
        'Le prossime settimane iniziano sotto il segno di {card1}. Risuona un dolce invito a {action1}, sostenuto da {energy1}.',
        '{card1} apre un cammino: che cosa succede se provi a {action1}? {energy1} offre spazio alla scoperta.',
        'La luna dei giorni a venire porta il sigillo di {card1}. Una melodia astrale ti chiama a {action1}, mentre {energy1} accompagna i tuoi passi come polvere di stelle.'
      ],
      'month2.template': [
        'Nella seconda fase {card2} porta un tempo all\'insegna di {energy2}. Concentrati su {focus2} e fai tesoro di {keywords2}.',
        '{card2} dispiega la sua forza a metà di queste settimane. {energy2} permea i giorni, mentre {focus2} diventa la tua bussola. {keywords2} indicano strade sottili.',
        'A metà di questo periodo {card2} ti chiede: che cosa significa {energy2} per la tua crescita? {focus2} e {keywords2} sono guide gentili.',
        'Nel cuore del ciclo, {card2} danza con i pianeti. {energy2} si intreccia come luce lunare attraverso {focus2}, mentre {keywords2} brillano come antiche rune.'
      ],
      'month3.template': [
        'Alla fine di queste settimane {card3} mostra {energy3}. {focus3} acquisterà importanza.',
        'Le settimane fluiscono verso la saggezza di {card3}. {energy3} matura, e {focus3} emerge più chiaramente.',
        '{card3} chiude questo ciclo con una domanda silenziosa: come vuoi portare {energy3} dentro di te? {focus3} attende la tua risposta.',
        'Le stelle si riallineano sotto il segno di {card3}. {energy3} fluisce come benedizione cosmica, mentre {focus3} risplende come promessa sacra nel firmamento.'
      ],
    },
    nextStep: {
      'month1.template': [
        'Il primo impulso di crescita arriva da {card1}: {action1}. L\'energia di {energy1} ti indica la strada.',
        'Il tuo percorso di crescita inizia con {card1}. {action1} è il primo invito; {energy1} ti accompagna in questo viaggio.',
        '{card1} pone la prima domanda del tuo percorso: che cosa significa {action1}? In {energy1} si nasconde un seme di possibilità.',
        'La ruota cosmica gira verso {card1}. Si apre un portale mistico per {action1}, mentre {energy1} trasforma la tua anima come un\'alchimia.'
      ],
      'month2.template': [
        'Nel prossimo passo {card2} ti sostiene con {energy2}. {focus2} diventa il motore della tua crescita.',
        'Nel secondo passo {card2} si rivela come compagno di viaggio. {energy2} nutre la tua crescita, mentre {focus2} illumina la via.',
        '{card2} approfondisce il viaggio: {energy2} è più di un\'energia, è un invito. Che cosa emerge quando fai spazio a {focus2}?',
        'Nel labirinto della crescita {card2} ti guida come una fiaccola. {energy2} agisce come un incantesimo di trasformazione, mentre {focus2} diventa il sacro Graal del tuo viaggio.'
      ],
      'month3.template': [
        '{card3} indica {energy3} come meta. {focus3} mostra il tuo potenziale in questa fase di crescita.',
        'Con {card3} il ciclo giunge a maturazione. {energy3} prende forma e {focus3} rivela il tuo potenziale più intimo.',
        '{card3} completa questo arco di crescita. In {energy3} si nasconde una promessa. {focus3} non è una risposta, ma un orizzonte.',
        'Alla fine del sentiero a spirale, {card3} ti attende come un cristallo radioso. {energy3} si manifesta come dono cosmico, mentre {focus3} diventa la corona del tuo viaggio spirituale.'
      ],
    },
  },
  tr: {
    current: {
      'month1.template': [
        'Şu anda {card1} kartı {energy1} enerjisini gösteriyor. Burada ve şimdi odak noktası: {focus1}. {keywords1} şu anki durumunu yansıtıyor.',
        '{card1} kartının enerjisi bu ana {energy1} katıyor. Şu sıralar {focus1} dikkatini istiyor; {keywords1} durumuna ışık tutuyor.',
        '{card1} kartı bir düşünme alanı açıyor: {energy1} şu an seninle. {focus1} bu anda senin için ne anlama geliyor? {keywords1} sana bir ayna tutuyor.',
        'Göksel dansta {card1} kartı beliriyor; kozmik mesajı: {energy1}. Evren {focus1} hakkında fısıldıyor, {keywords1} ise yolunda kayan yıldızlar gibi parlıyor.'
      ],
      'month2.template': [
        'İkinci yön olan {card2} kartı, {focus2} konusuna ışık tutuyor. {energy2} enerjisi şu anki durumunu şekillendiriyor.',
        '{card2} kartıyla {energy2} ikinci bir yüz olarak beliriyor. {focus2} konusuna bakmak, şu anki yolunu daha iyi anlamanı sağlıyor.',
        '{card2} kartı seni {focus2} üzerine düşünmeye davet ediyor. {energy2} hayatında kendini nasıl gösteriyor? Sessiz bir farkındalık anı.',
        'Gökyüzündeki ikinci bir ay gibi {card2} kartı gizli gerçekleri ortaya koyuyor. {energy2} perdelerin ardında atıyor, {focus2} ise kadim bir sır gibi uyanıyor.'
      ],
      'month3.template': [
        'Üçüncü itki olarak {card3} kartı şu enerjiyi getiriyor: {energy3}. {focus3}, bu anlık tabloda özellikle dikkat etmeye değer olanı gösteriyor.',
        '{card3} kartının mesajı {energy3} enerjisini büyük resme dokuyor. {focus3} temel bir yön olarak netleşiyor.',
        '{card3} kartı çemberi {energy3} ile tamamlıyor. Düşüncenin sessizliğinde {focus3}, seni içine bakmaya davet ediyor.',
        'Zamanın ufkunda {card3} kartı parlayan bir yıldız gibi beliriyor. {energy3} kutsal bir nektar gibi akıyor, {focus3} ise ruhunu dansa davet ediyor.'
      ],
    },
    nextWeeks: {
      'month1.template': [
        'İlk haftalarda {card1} kartı seni şuna davet ediyor: {action1}. {energy1} enerjisi bu yolda sana eşlik ediyor.',
        'Önümüzdeki haftalar {card1} kartının işaretiyle başlıyor. Yumuşak bir çağrı yankılanıyor: {action1}. Bu çağrıyı {energy1} taşıyor.',
        '{card1} kartı bir yol açıyor ve sana sesleniyor: {action1}. Bu çağrıya kulak verdiğinde neler değişir? {energy1}, keşfetmen için alan sunuyor.',
        'Önümüzdeki zamanın ayı {card1} kartının mührünü taşıyor. Astral bir melodi çağırıyor: {action1}. {energy1} ise adımlarına yıldız tozu gibi eşlik ediyor.'
      ],
      'month2.template': [
        'İkinci aşamada {card2} kartı {energy2} zamanını getiriyor. {focus2} konusuna odaklan ve {keywords2} temalarından yararlan.',
        '{card2} kartı bu haftaların ortasında gücünü gösteriyor. {energy2} günlerine yayılıyor, {focus2} pusulan oluyor. {keywords2} sana ince yollar gösteriyor.',
        'Bu dönemin ortasında {card2} kartı soruyor: {energy2} senin gelişimin için ne anlama geliyor? {focus2} ve {keywords2} sana nazikçe yol gösteriyor.',
        'Döngünün kalbinde {card2} kartı gezegenlerle dans ediyor. {energy2} ay ışığı gibi {focus2} temasına işliyor, {keywords2} ise kadim runlar gibi parlıyor.'
      ],
      'month3.template': [
        'Bu haftaların sonunda {card3} kartı {energy3} enerjisini gösteriyor. {focus3} önem kazanabilir.',
        'Haftalar {card3} kartının bilgeliğine akıyor. {energy3} olgunlaşıyor ve {focus3} daha net ortaya çıkıyor.',
        '{card3} kartı bu döngüyü sessiz bir soruyla kapatıyor: {energy3} enerjisini içinde nasıl taşımak istersin? {focus3} cevabını bekliyor.',
        'Yıldızlar {card3} kartının işareti altında yeniden hizalanıyor. {energy3} kozmik bir bereket gibi akıyor, {focus3} gökyüzünde kutsal bir vaat gibi parlıyor.'
      ],
    },
    nextStep: {
      'month1.template': [
        '{card1} kartından gelen ilk gelişim itkisi şunu gösteriyor: {action1}. {energy1} enerjisi açılmanın yolunu işaret ediyor.',
        'Gelişim yolun {card1} kartıyla başlıyor. İlk davet: {action1}. {energy1} ise bu yolculukta sana yoldaşlık ediyor.',
        '{card1} kartı gelişiminin ilk sorusunu soruyor ve seni çağırıyor: {action1}. Bu çağrı senin için ne anlama geliyor? {energy1} bir olasılık tohumu barındırıyor.',
        'Kozmik çark {card1} kartına dönüyor. Mistik bir kapı aralanıyor: {action1}. {energy1} ruhunu bir simya gibi dönüştürüyor.'
      ],
      'month2.template': [
        'Sonraki adımda {card2} kartı seni {energy2} ile destekliyor. {focus2} gelişiminin katalizörü oluyor.',
        'İkinci adımda {card2} kartı yol arkadaşın oluyor. {energy2} gelişimini besliyor, {focus2} yolunu aydınlatıyor.',
        '{card2} kartı yolculuğu derinleştiriyor: {energy2} bir enerjiden fazlası, bir davet. {focus2} konusuna alan açtığında neler ortaya çıkıyor?',
        'Gelişim labirentinde {card2} kartı parlak bir meşale gibi yol gösteriyor. {energy2} bir dönüşüm büyüsü gibi işliyor, {focus2} yolculuğunun kutsal kâsesi oluyor.'
      ],
      'month3.template': [
        '{card3} kartı hedef olarak {energy3} enerjisini getiriyor. {focus3}, bu gelişim adımındaki potansiyelini gösteriyor.',
        '{card3} kartıyla döngü olgunluğa yaklaşıyor. {energy3} yoğunlaşıyor ve {focus3} en derindeki potansiyelini ortaya koyuyor.',
        '{card3} kartı bu gelişim yayını tamamlıyor. {energy3} bir vaat barındırıyor. {focus3} bir cevap değil, bir ufuk.',
        'Sarmal yolun sonunda {card3} kartı parlayan bir kristal gibi seni bekliyor. {energy3} kozmik bir armağan olarak kendini gösteriyor, {focus3} ruhsal yolculuğunun tacı oluyor.'
      ],
    },
  },
};

// Translation mappings for action recommendations with 4 variants: Direct, Flowing, Reflective, Mystical
const actionTranslations: Record<string, Record<string, string[]>> = {
  de: {
    'action1.title': ['Reflexion & {keyword}', 'Innenschau & {keyword}', 'Betrachtung & {keyword}', 'Seelenspiegel & {keyword}'],
    'action1.text': [
      'Als {zodiacName} gilt für dich: {decisionStyle} – nutze diese Stärke bei {focus1}. Die Energie der Karte „{card1}“ empfiehlt dir, täglich 10 Minuten für Reflexion zu reservieren.',
      'Deine Art als {zodiacName} – {decisionStyle} – ist jetzt wertvoll. {card1} lädt zu {focus1} ein. Gönne dir täglich einen stillen Moment der Innenschau.',
      'Als {zodiacName} weißt du: {decisionStyle}. {card1} und {focus1} weisen auf innere Arbeit hin. Was entdeckst du in der Stille?',
      'Die Sterne flüstern deiner {zodiacName}-Seele zu: {decisionStyle}. {card1} öffnet ein kosmisches Portal zu {focus1}. Im heiligen Raum der Stille erwacht deine innere Weisheit wie Mondlicht auf einem stillen See.'
    ],
    'action2.title': ['Kommunikation & {keyword}', 'Austausch & {keyword}', 'Dialog & {keyword}', 'Seelenbrücke & {keyword}'],
    'action2.text': [
      'Dein innerer Kompass als {zodiacName} zeigt dir den Weg: {decisionStyle}. Basierend auf {card2} ist ein offenes Gespräch über {energy2} angebracht.',
      'Mit deiner {zodiacName}-Natur – {decisionStyle} – findest du Zugang. {card2} regt an, über {energy2} in Austausch zu treten.',
      'Als {zodiacName} spürst du: {decisionStyle}. {card2} öffnet einen Raum für Dialog über {energy2}. Wem möchtest du dich anvertrauen?',
      'Das Universum webt unsichtbare Fäden zwischen dir als {zodiacName} und anderen Seelen. {card2} enthüllt: {energy2} sucht Resonanz. Lass deine Worte wie Sternenstaub fallen – wer bereit ist, wird sie empfangen.'
    ],
    'action3.title': ['Handlung & {keyword}', 'Umsetzung & {keyword}', 'Schritt & {keyword}', 'Schicksalsweg & {keyword}'],
    'action3.text': [
      'Die Botschaft der Karte „{card3}“ verbindet sich mit deiner Art als {zodiacName}: {decisionStyle}. Unternimm einen konkreten Schritt in Richtung {focus3}.',
      '{card3} und deine {zodiacName}-Energie – {decisionStyle} – weisen auf Bewegung hin. Ein kleiner Schritt Richtung {focus3} kann viel verändern.',
      'Dein Wesen als {zodiacName}: {decisionStyle}. Mit {card3} wird {focus3} zur Einladung. Welcher kleine Schritt fühlt sich richtig an?',
      'Die kosmische Spirale ruft dich, {zodiacName}-Seele, auf den Pfad der Manifestation. {card3} ist dein Talisman für {focus3}. Jeder Schritt, den du gehst, hallt durch die Dimensionen – das Universum antwortet auf Bewegung mit Wundern.'
    ],
    'action1.text.noZodiac': [
      'Die Energie der Karte „{card1}“ empfiehlt dir, täglich 10 Minuten für {focus1} zu reservieren. Journaling über {keywords1} kann helfen, die tieferen Botschaften zu integrieren.',
      '{card1} lädt dich ein, Zeit für {focus1} zu schaffen. Schreibe über {keywords1} – so vertiefen sich die Erkenntnisse.',
      'Die Botschaft von {card1} weist auf {focus1}. Stille Reflexion über {keywords1} öffnet Türen zu tieferem Verstehen.',
      'Im heiligen Tempel deines Inneren wartet {card1} mit einer kosmischen Botschaft über {focus1}. Schreibe bei Kerzenlicht über {keywords1} – jedes Wort wird zum Zauberspruch, der verborgene Wahrheiten erweckt.'
    ],
    'action2.text.noZodiac': [
      'Basierend auf {card2} ist ein offenes Gespräch über {energy2} angebracht. Teile deine Gedanken zu {keywords2} mit einer Vertrauensperson.',
      '{card2} regt zum Austausch über {energy2} an. Ein Gespräch über {keywords2} kann neue Perspektiven eröffnen.',
      'Die Energie von {card2} fließt durch {energy2}. Wem könntest du dich zu {keywords2} öffnen?',
      '{card2} webt einen goldenen Faden durch das Geheimnis von {energy2}. Die Sterne flüstern: Suche eine verwandte Seele für {keywords2}. Worte, die im Vertrauen gesprochen werden, tragen die Magie der Transformation.'
    ],
    'action3.text.noZodiac': [
      'Die Botschaft der Karte „{card3}“ ermutigt dich, einen konkreten Schritt in Richtung {focus3} zu unternehmen. Beginne klein mit {action3}.',
      '{card3} zeigt auf {focus3}. Ein kleiner Schritt – {action3} – kann den Anfang machen.',
      'Mit {card3} wird {focus3} greifbar. Was wäre ein erster, sanfter Schritt in Richtung {action3}?',
      'Der kosmische Tanz von {card3} zeigt dir den Weg zu {focus3}. Wie ein Alchemist, der Blei in Gold verwandelt, wird dein erster Schritt in Richtung {action3} zum Katalysator einer tiefen Verwandlung.'
    ],
  },
  en: {
    'action1.title': ['Reflection & {keyword}', 'Inner Work & {keyword}', 'Contemplation & {keyword}', 'Soul Mirror & {keyword}'],
    'action1.text': [
      'Your {zodiacName} way of deciding – {decisionStyle} – is a strength: use it for {focus1}. The energy of {card1} suggests setting aside 10 minutes a day for reflection.',
      'Your {zodiacName} nature – {decisionStyle} – is valuable now. {card1} invites you to explore {focus1}. Give yourself a quiet moment to look within each day.',
      'Your {zodiacName} nature gives you a gift: {decisionStyle}. {card1} and {focus1} point to inner work. What do you discover in stillness?',
      'The stars whisper to your {zodiacName} soul: {decisionStyle}. {card1} opens a cosmic portal to {focus1}. In the sacred space of silence, your inner wisdom awakens like moonlight on a still lake.'
    ],
    'action2.title': ['Communication & {keyword}', 'Sharing & {keyword}', 'Dialogue & {keyword}', 'Soul Bridge & {keyword}'],
    'action2.text': [
      'Your {zodiacName} inner compass shows the way: {decisionStyle}. {card2} suggests that an open conversation about {energy2} would help now.',
      'Your {zodiacName} nature – {decisionStyle} – helps you connect with others. {card2} encourages you to talk openly about {energy2}.',
      'Your {zodiacName} intuition knows its way: {decisionStyle}. {card2} opens space for dialogue about {energy2}. Who would you like to confide in?',
      'The universe weaves invisible threads between your {zodiacName} soul and kindred spirits. {card2} reveals: {energy2} seeks resonance. Let your words fall like stardust – those who are ready will receive them.'
    ],
    'action3.title': ['Action & {keyword}', 'Follow-Through & {keyword}', 'Next Step & {keyword}', 'Destiny Path & {keyword}'],
    'action3.text': [
      'The message of {card3} speaks to your {zodiacName} nature: {decisionStyle}. Take a concrete step toward {focus3}.',
      '{card3} and your {zodiacName} energy – {decisionStyle} – point toward movement. A small step toward {focus3} can change a lot.',
      'Your {zodiacName} essence: {decisionStyle}. With {card3}, {focus3} becomes an invitation. What small step feels right?',
      'The cosmic spiral calls you, {zodiacName} soul, onto the path of manifestation. {card3} is your talisman for {focus3}. Every step you take echoes through dimensions – the universe responds to movement with miracles.'
    ],
    'action1.text.noZodiac': [
      'The energy of {card1} suggests setting aside 10 minutes a day for {focus1}. Journaling about {keywords1} can help you integrate the deeper messages.',
      '{card1} invites you to make time for {focus1}. Write about {keywords1} – it deepens your insights.',
      'The message of {card1} points to {focus1}. Quiet reflection on {keywords1} opens doors to deeper understanding.',
      'In the sacred temple of your inner being, {card1} awaits with a cosmic message about {focus1}. Write by candlelight about {keywords1} – each word becomes a spell that awakens hidden truths.'
    ],
    'action2.text.noZodiac': [
      '{card2} suggests that an open conversation about {energy2} would help now. Share your thoughts on {keywords2} with someone you trust.',
      '{card2} encourages you to talk openly about {energy2}. A conversation about {keywords2} can open up new perspectives.',
      'The energy of {card2} flows through {energy2}. Who could you open up to about {keywords2}?',
      '{card2} weaves a golden thread through the mystery of {energy2}. The stars whisper: Seek a kindred soul for {keywords2}. Words spoken in trust carry the magic of transformation.'
    ],
    'action3.text.noZodiac': [
      'The message of {card3} encourages you to take a concrete step toward {focus3}. Start small: {action3}.',
      '{card3} points toward {focus3}. A small step – {action3} – can be the beginning.',
      'With {card3}, {focus3} becomes tangible. What would be a gentle first step to {action3}?',
      'The cosmic dance of {card3} shows you the path to {focus3}. Like an alchemist turning lead into gold, your first step to {action3} becomes the catalyst for deep transformation.'
    ],
  },
  es: {
    'action1.title': ['Reflexión y {keyword}', 'Introspección y {keyword}', 'Contemplación y {keyword}', 'Espejo del Alma y {keyword}'],
    'action1.text': [
      'Como {zodiacName}, sabes {decisionStyle}: usa esa fortaleza para {focus1}. {card1} te sugiere reservar 10 minutos al día para reflexionar.',
      'Tu forma de ser como {zodiacName} ({decisionStyle}) es muy valiosa ahora. {card1} te invita a explorar {focus1}. Regálate cada día un momento de introspección.',
      'Como {zodiacName}, tienes el don de {decisionStyle}. {card1} y {focus1} apuntan a un trabajo interior. ¿Qué descubres en la calma?',
      'Las estrellas susurran a tu alma de {zodiacName}: {decisionStyle}. {card1} abre un portal cósmico hacia {focus1}. En el espacio sagrado del silencio, tu sabiduría interior despierta como luz de luna sobre un lago tranquilo.'
    ],
    'action2.title': ['Comunicación y {keyword}', 'Intercambio y {keyword}', 'Diálogo y {keyword}', 'Puente del Alma y {keyword}'],
    'action2.text': [
      'Tu brújula interior como {zodiacName} te marca el camino: {decisionStyle}. {card2} sugiere que es buen momento para hablar abiertamente de {energy2}.',
      'Con tu forma de ser de {zodiacName} ({decisionStyle}) encuentras la manera de abrirte. {card2} te anima a conversar sobre {energy2}.',
      'Como {zodiacName}, tu fuerza está en {decisionStyle}. {card2} abre espacio para dialogar sobre {energy2}. ¿En quién te gustaría confiar?',
      'El universo teje hilos invisibles entre ti como {zodiacName} y las almas afines. {card2} revela: {energy2} busca resonancia. Deja que tus palabras caigan como polvo de estrellas – quienes estén listos las recibirán.'
    ],
    'action3.title': ['Acción y {keyword}', 'Implementación y {keyword}', 'Paso y {keyword}', 'Camino del Destino y {keyword}'],
    'action3.text': [
      'El mensaje de {card3} conecta con tu forma de ser como {zodiacName}: {decisionStyle}. Da un paso concreto hacia {focus3}.',
      '{card3} y tu energía {zodiacName} – {decisionStyle} – señalan movimiento. Un pequeño paso hacia {focus3} puede cambiar mucho.',
      'Tu esencia como {zodiacName}: {decisionStyle}. Con {card3}, {focus3} se convierte en una invitación. ¿Qué pequeño paso te parece el adecuado?',
      'La espiral cósmica te llama, alma de {zodiacName}, al camino de la manifestación. {card3} es tu talismán para {focus3}. Cada paso que das resuena a través de las dimensiones – el universo responde al movimiento con milagros.'
    ],
    'action1.text.noZodiac': [
      '{card1} te sugiere reservar 10 minutos al día para {focus1}. Escribir sobre {keywords1} puede ayudarte a integrar los mensajes.',
      '{card1} te invita a hacer hueco para {focus1}. Escribe sobre {keywords1}: te ayudará a comprender mejor.',
      'El mensaje de {card1} señala hacia {focus1}. La reflexión silenciosa sobre {keywords1} abre puertas a una comprensión más profunda.',
      'En el templo sagrado de tu ser interior, {card1} aguarda con un mensaje cósmico sobre {focus1}. Escribe a la luz de las velas sobre {keywords1} – cada palabra se convierte en un hechizo que despierta verdades ocultas.'
    ],
    'action2.text.noZodiac': [
      '{card2} sugiere que es buen momento para hablar abiertamente de {energy2}. Comparte lo que piensas sobre {keywords2} con alguien de confianza.',
      '{card2} te anima a conversar sobre {energy2}. Hablar de {keywords2} puede abrirte nuevas perspectivas.',
      'La energía de {card2} fluye a través de {energy2}. ¿A quién podrías abrirte sobre {keywords2}?',
      '{card2} teje un hilo dorado a través del misterio de {energy2}. Las estrellas susurran: Busca un alma afín para {keywords2}. Las palabras dichas en confianza llevan la magia de la transformación.'
    ],
    'action3.text.noZodiac': [
      'El mensaje de {card3} te anima a dar un paso concreto hacia {focus3}. Empieza con algo pequeño: {action3}.',
      '{card3} señala hacia {focus3}. Un pequeño paso – {action3} – puede ser el comienzo.',
      'Con {card3}, {focus3} se vuelve tangible. ¿Cuál sería un primer paso sencillo para {action3}?',
      'La danza cósmica de {card3} te muestra el camino hacia {focus3}. Como un alquimista que transforma el plomo en oro, tu primer paso para {action3} se convierte en el catalizador de una transformación profunda.'
    ],
  },
  fr: {
    'action1.title': ['Réflexion & {keyword}', 'Introspection & {keyword}', 'Contemplation & {keyword}', 'Miroir de l\'âme & {keyword}'],
    'action1.text': [
      'Ta façon de décider en tant que {zodiacName} – {decisionStyle} – est une force : mets-la au service de {focus1}. L\'énergie de {card1} te conseille de réserver 10 minutes par jour à la réflexion.',
      'Ta nature de {zodiacName} – {decisionStyle} – est précieuse en ce moment. {card1} t\'invite à explorer {focus1}. Offre-toi chaque jour un moment pour regarder en toi.',
      'En tant que {zodiacName}, tu as le don de {decisionStyle}. {card1} et {focus1} t\'orientent vers un travail intérieur. Que découvres-tu dans le silence ?',
      'Les étoiles murmurent à ton âme de {zodiacName} : {decisionStyle}. {card1} ouvre un portail cosmique vers {focus1}. Dans l\'espace sacré du silence, ta sagesse intérieure s\'éveille comme le clair de lune sur un lac tranquille.'
    ],
    'action2.title': ['Communication & {keyword}', 'Échange & {keyword}', 'Dialogue & {keyword}', 'Pont de l\'âme & {keyword}'],
    'action2.text': [
      'En tant que {zodiacName}, ta boussole intérieure t\'indique la voie : {decisionStyle}. À la lumière de {card2}, c\'est le bon moment pour une conversation ouverte sur {energy2}.',
      'Ta nature de {zodiacName} – {decisionStyle} – t\'aide à aller vers les autres. {card2} t\'encourage à échanger autour de {energy2}.',
      'En tant que {zodiacName}, ton instinct te dit : {decisionStyle}. {card2} ouvre un espace de dialogue sur {energy2}. À qui aimerais-tu te confier ?',
      'L\'univers tisse des fils invisibles entre ton âme de {zodiacName} et les âmes sœurs. {card2} révèle : {energy2} cherche un écho. Laisse tes mots tomber comme de la poussière d\'étoiles – ceux qui sont prêts les recevront.'
    ],
    'action3.title': ['Action & {keyword}', 'Mise en œuvre & {keyword}', 'Étape & {keyword}', 'Chemin du destin & {keyword}'],
    'action3.text': [
      'Le message de {card3} rejoint ta nature de {zodiacName} : {decisionStyle}. Fais un pas concret vers {focus3}.',
      '{card3} et ton énergie de {zodiacName} – {decisionStyle} – appellent au mouvement. Un petit pas vers {focus3} peut changer beaucoup de choses.',
      'Ton essence de {zodiacName} : {decisionStyle}. Avec {card3}, {focus3} devient une invitation. Quel petit pas te semble juste ?',
      'La spirale cosmique t\'appelle, âme de {zodiacName}, sur le chemin de la manifestation. {card3} est ton talisman pour {focus3}. Chaque pas que tu fais résonne à travers les dimensions – l\'univers répond au mouvement par des miracles.'
    ],
    'action1.text.noZodiac': [
      'L\'énergie de {card1} te conseille de réserver 10 minutes par jour à {focus1}. Écrire sur {keywords1} peut t\'aider à intégrer les messages des cartes.',
      '{card1} t\'invite à prendre du temps pour {focus1}. Écris sur {keywords1} – cela approfondit ce que tu comprends.',
      'Le message de {card1} te ramène à {focus1}. Réfléchir en silence à {keywords1} ouvre la voie à une compréhension plus profonde.',
      'Dans le temple sacré de ton être intérieur, {card1} t\'attend avec un message cosmique sur {focus1}. Écris à la lueur des bougies sur {keywords1} – chaque mot devient une formule qui éveille des vérités cachées.'
    ],
    'action2.text.noZodiac': [
      'À la lumière de {card2}, c\'est le bon moment pour une conversation ouverte sur {energy2}. Partage tes pensées sur {keywords2} avec une personne de confiance.',
      '{card2} t\'encourage à échanger autour de {energy2}. Une conversation sur {keywords2} peut ouvrir de nouvelles perspectives.',
      'L\'énergie de {card2} passe par {energy2}. À qui pourrais-tu te confier au sujet de {keywords2} ?',
      '{card2} tisse un fil d\'or à travers le mystère de {energy2}. Les étoiles murmurent : cherche une âme sœur avec qui partager {keywords2}. Les mots prononcés en confiance portent la magie de la transformation.'
    ],
    'action3.text.noZodiac': [
      'Le message de {card3} t\'encourage à faire un pas concret vers {focus3}. Commence petit : {action3}.',
      '{card3} te montre {focus3}. Un petit pas – {action3} – peut suffire pour commencer.',
      'Avec {card3}, {focus3} prend une forme concrète. Quel premier pas en douceur pourrais-tu faire pour {action3} ?',
      'La danse cosmique de {card3} te montre le chemin vers {focus3}. Comme l\'alchimiste qui change le plomb en or, ton premier pas pour {action3} devient le catalyseur d\'une transformation profonde.'
    ],
  },
  it: {
    'action1.title': ['Riflessione & {keyword}', 'Introspezione & {keyword}', 'Contemplazione & {keyword}', 'Specchio dell\'anima & {keyword}'],
    'action1.text': [
      'Il tuo stile decisionale da {zodiacName} ({decisionStyle}) è una forza: usala per {focus1}. {card1} ti suggerisce di riservare 10 minuti al giorno alla riflessione.',
      'La tua natura di {zodiacName} ({decisionStyle}) è preziosa adesso. {card1} ti invita a dedicarti a {focus1}. Regalati ogni giorno un momento per guardarti dentro.',
      'Il tuo dono come {zodiacName}: {decisionStyle}. {card1} e {focus1} indicano un lavoro interiore. Che cosa scopri nel silenzio?',
      'Le stelle sussurrano alla tua anima di {zodiacName}: {decisionStyle}. {card1} apre un portale cosmico verso {focus1}. Nello spazio sacro del silenzio la tua saggezza interiore si risveglia, come la luce della luna su un lago tranquillo.'
    ],
    'action2.title': ['Comunicazione & {keyword}', 'Scambio & {keyword}', 'Dialogo & {keyword}', 'Ponte dell\'anima & {keyword}'],
    'action2.text': [
      'Come {zodiacName}, la tua bussola interiore ti indica la via: {decisionStyle}. Alla luce di {card2}, è il momento giusto per una conversazione aperta su {energy2}.',
      'La tua natura di {zodiacName} ({decisionStyle}) ti aiuta ad aprirti. {card2} ti incoraggia a confrontarti con gli altri su {energy2}.',
      'Come {zodiacName}, lo senti dentro: {decisionStyle}. {card2} apre uno spazio di dialogo su {energy2}. Con chi vorresti confidarti?',
      'L\'universo tesse fili invisibili tra te, {zodiacName}, e le anime affini. {card2} rivela: {energy2} cerca risonanza. Lascia che le tue parole cadano come polvere di stelle: chi è pronto le accoglierà.'
    ],
    'action3.title': ['Azione & {keyword}', 'Attuazione & {keyword}', 'Passo & {keyword}', 'Sentiero del destino & {keyword}'],
    'action3.text': [
      'Il messaggio di {card3} si lega alla tua natura di {zodiacName}: {decisionStyle}. Fai un passo concreto verso {focus3}.',
      '{card3} e la tua energia di {zodiacName} ({decisionStyle}) indicano movimento. Un piccolo passo verso {focus3} può cambiare molto.',
      'La tua essenza di {zodiacName}: {decisionStyle}. Con {card3}, {focus3} diventa un invito. Quale piccolo passo ti sembra giusto?',
      'La spirale cosmica ti chiama, anima di {zodiacName}, sul sentiero della manifestazione. {card3} è il tuo talismano per {focus3}. Ogni passo che fai riecheggia attraverso le dimensioni: l\'universo risponde al movimento con piccoli miracoli.'
    ],
    'action1.text.noZodiac': [
      '{card1} ti suggerisce di riservare 10 minuti al giorno a {focus1}. Scrivere su {keywords1} può aiutarti a far tuoi i messaggi delle carte.',
      '{card1} ti invita a trovare del tempo per {focus1}. Scrivi su {keywords1}: ti aiuta ad approfondire le tue intuizioni.',
      'Il messaggio di {card1} indica {focus1}. Riflettere in silenzio su {keywords1} apre le porte a una comprensione più profonda.',
      'Nel tempio sacro del tuo essere interiore, {card1} attende con un messaggio cosmico su {focus1}. Scrivi a lume di candela su {keywords1}: ogni parola diventa un incantesimo che risveglia verità nascoste.'
    ],
    'action2.text.noZodiac': [
      'Alla luce di {card2}, è il momento giusto per una conversazione aperta su {energy2}. Condividi i tuoi pensieri su {keywords2} con una persona di fiducia.',
      '{card2} ti incoraggia a confrontarti con gli altri su {energy2}. Una conversazione su {keywords2} può aprire nuove prospettive.',
      '{card2} porta con sé {energy2}. Con chi potresti aprirti su {keywords2}?',
      '{card2} tesse un filo d\'oro attraverso il mistero di {energy2}. Le stelle sussurrano: cerca un\'anima affine con cui parlare di {keywords2}. Le parole dette in fiducia portano la magia della trasformazione.'
    ],
    'action3.text.noZodiac': [
      'Il messaggio di {card3} ti incoraggia a fare un passo concreto verso {focus3}. Inizia in piccolo: {action3}.',
      '{card3} indica {focus3}. Un piccolo passo – {action3} – può essere l\'inizio.',
      'Con {card3}, {focus3} diventa tangibile. Quale sarebbe un primo, piccolo passo per {action3}?',
      'La danza cosmica di {card3} ti mostra il sentiero verso {focus3}. Come un alchimista che trasforma il piombo in oro, il tuo primo passo per {action3} diventa il catalizzatore di una trasformazione profonda.'
    ],
  },
  tr: {
    'action1.title': ['Düşünme & {keyword}', 'İç Gözlem & {keyword}', 'Tefekkür & {keyword}', 'Ruh Aynası & {keyword}'],
    'action1.text': [
      'Bir {zodiacName} olarak karar tarzın belli: {decisionStyle}. Bu gücü {focus1} konusunda kullan. {card1} kartı, her gün 10 dakikanı düşünmeye ayırmanı öneriyor.',
      '{zodiacName} doğan şu an çok değerli: {decisionStyle}. {card1} kartı seni {focus1} konusuna davet ediyor. Kendine her gün sessiz bir iç gözlem anı tanı.',
      'Bir {zodiacName} olarak sende şu yetenek var: {decisionStyle}. {card1} kartı ve {focus1} konusu, içsel bir çalışmaya işaret ediyor. Sessizlikte neler keşfediyorsun?',
      'Yıldızlar {zodiacName} ruhuna fısıldıyor: {decisionStyle}. {card1} kartı, {focus1} konusuna kozmik bir kapı aralıyor. Sessizliğin kutsal alanında iç bilgeliğin, durgun bir gölün üzerindeki ay ışığı gibi uyanıyor.'
    ],
    'action2.title': ['İletişim & {keyword}', 'Paylaşım & {keyword}', 'Diyalog & {keyword}', 'Ruh Köprüsü & {keyword}'],
    'action2.text': [
      '{zodiacName} olarak iç pusulan sana yolu gösteriyor: {decisionStyle}. {card2} kartına göre {energy2} hakkında açık bir konuşma yapmanın zamanı.',
      '{zodiacName} doğanla – {decisionStyle} – insanlara kolayca ulaşıyorsun. {card2} kartı, {energy2} hakkında fikir alışverişine teşvik ediyor.',
      'Bir {zodiacName} olarak bunu hissediyorsun: {decisionStyle}. {card2} kartı, {energy2} hakkında bir sohbete alan açıyor. Kime içini açmak istersin?',
      'Evren, bir {zodiacName} olarak seninle diğer ruhlar arasında görünmez iplikler örüyor. {card2} kartı gösteriyor ki {energy2} bir yankı arıyor. Sözlerin yıldız tozu gibi dökülsün – hazır olanlar onları duyacak.'
    ],
    'action3.title': ['Eylem & {keyword}', 'Uygulama & {keyword}', 'Adım & {keyword}', 'Kader Yolu & {keyword}'],
    'action3.text': [
      '{card3} kartının mesajı, {zodiacName} olarak doğanla buluşuyor: {decisionStyle}. {focus3} yönünde somut bir adım at.',
      '{card3} kartı ve {zodiacName} enerjin – {decisionStyle} – harekete geçmeye işaret ediyor. {focus3} yönünde atacağın küçük bir adım çok şey değiştirebilir.',
      '{zodiacName} olarak özün şu: {decisionStyle}. {card3} kartıyla {focus3} bir davete dönüşüyor. Hangi küçük adım sana doğru geliyor?',
      'Kozmik sarmal seni, {zodiacName} ruhunu, gerçekleştirme yoluna çağırıyor. {card3} kartı, {focus3} yolunda tılsımın. Attığın her adım boyutlar boyunca yankılanıyor – evren harekete mucizelerle karşılık veriyor.'
    ],
    'action1.text.noZodiac': [
      '{card1} kartı, {focus1} için her gün 10 dakika ayırmanı öneriyor. {keywords1} hakkında yazmak, mesajları sindirmene yardımcı olabilir.',
      '{card1} kartı seni {focus1} için zaman ayırmaya davet ediyor. {keywords1} hakkında yaz – bu, içgörülerini derinleştirir.',
      '{card1} kartının mesajı {focus1} konusuna işaret ediyor. {keywords1} üzerine sessizce düşünmek, daha derin bir anlayışın kapılarını açar.',
      'İç dünyanın kutsal tapınağında {card1} kartı, {focus1} hakkında kozmik bir mesajla seni bekliyor. {keywords1} hakkında mum ışığında yaz – her kelime, gizli gerçekleri uyandıran bir büyüye dönüşür.'
    ],
    'action2.text.noZodiac': [
      '{card2} kartına göre {energy2} hakkında açık bir konuşma yapmanın zamanı. {keywords2} hakkındaki düşüncelerini güvendiğin biriyle paylaş.',
      '{card2} kartı, {energy2} hakkında fikir alışverişine teşvik ediyor. {keywords2} üzerine bir sohbet sana yeni bakış açıları kazandırabilir.',
      '{card2} kartının enerjisi {energy2} üzerinden akıyor. {keywords2} hakkında kime içini açabilirsin?',
      '{card2} kartı, {energy2} gizeminden altın bir iplik örüyor. Yıldızlar fısıldıyor: {keywords2} için bir ruh yoldaşı ara. Güvenle söylenen sözler dönüşümün büyüsünü taşır.'
    ],
    'action3.text.noZodiac': [
      '{card3} kartının mesajı, seni {focus3} yönünde somut bir adım atmaya teşvik ediyor. Küçük başla: {action3}.',
      '{card3} kartı {focus3} konusuna işaret ediyor. Küçük bir adım – {action3} – iyi bir başlangıç olabilir.',
      '{card3} kartıyla {focus3} somutlaşıyor. Bu yönde atabileceğin ilk nazik adımı düşün: {action3}.',
      '{card3} kartının kozmik dansı sana {focus3} yolunu gösteriyor. Kurşunu altına çeviren bir simyacı gibi, bu yöndeki ilk adımın ({action3}) derin bir dönüşümün katalizörü olabilir.'
    ],
  },
};

// Placeholders filled from cardEnergyMap (energyN, actionN, focusN)
const PHRASE_KEY = /^(energy|action|focus)\d$/;

const FRENCH_CONTRACTIONS: Record<string, Record<string, string>> = {
  de: { le: 'du', les: 'des' },
  'à': { le: 'au', les: 'aux' },
};
// Italian articulated prepositions: stem + article ending ("de" + "lla" → "della", "ne" + "l" → "nel")
const ITALIAN_PREPOSITION_STEMS: Record<string, string> = { di: 'de', a: 'a', da: 'da', in: 'ne', su: 'su' };
const ITALIAN_ARTICLE_ENDINGS: Record<string, string> = { il: 'l', lo: 'llo', la: 'lla', i: 'i', gli: 'gli', le: 'lle' };

/**
 * Joins a preposition of the template with the phrase inserted after it, fusing it with the
 * phrase's article where the language requires it: es "de el" → "del", fr "à le" → "au",
 * "de écouter" → "d'écouter", it "di la" → "della", "a ascoltare" → "ad ascoltare".
 */
function joinPreposition(language: string, preposition: string, phrase: string): string {
  const prep = preposition.toLowerCase();
  const keepCase = (fused: string) => (preposition[0] === prep[0] ? fused : fused[0].toUpperCase() + fused.slice(1));
  if (language === 'es' && (prep === 'de' || prep === 'a') && phrase.startsWith('el ')) {
    return `${keepCase(prep === 'de' ? 'del' : 'al')} ${phrase.slice(3)}`;
  }
  if (language === 'fr' && FRENCH_CONTRACTIONS[prep]) {
    const article = /^(les?) (.*)$/.exec(phrase);
    if (article) return `${keepCase(FRENCH_CONTRACTIONS[prep][article[1]])} ${article[2]}`;
    if (prep === 'de' && /^[aeiouyàâæéèêëîïôœùûü]/i.test(phrase)) return `${keepCase('d')}'${phrase}`;
  }
  if (language === 'it' && ITALIAN_PREPOSITION_STEMS[prep]) {
    const stem = ITALIAN_PREPOSITION_STEMS[prep];
    const elided = /^l'(.*)$/.exec(phrase);
    if (elided) return `${keepCase(`${stem}ll`)}'${elided[1]}`;
    const article = /^(il|lo|la|i|gli|le) (.*)$/.exec(phrase);
    if (article) return `${keepCase(stem + ITALIAN_ARTICLE_ENDINGS[article[1]])} ${article[2]}`;
    if (prep === 'a' && /^a/i.test(phrase)) return `${keepCase('ad')} ${phrase}`;
  }
  return `${preposition} ${phrase}`;
}

/**
 * Template interpolation. A value that opens a sentence gets a capital letter; a card energy
 * phrase is joined with the preposition in front of it (joinPreposition).
 */
const interpolate = (template: string, values: Record<string, string>, language: string): string => {
  return template.replace(/(?:(\p{L}+) )?\{(\w+)\}/gu, (_, word: string | undefined, key: string, offset: number) => {
    const value = values[key] || key;
    if (word !== undefined) {
      return PHRASE_KEY.test(key) ? joinPreposition(language, word, value) : `${word} ${value}`;
    }
    const before = template.slice(0, offset);
    const opensSentence = before.trim() === '' || /[.!?]\s+$/.test(before);
    return opensSentence ? value.charAt(0).toLocaleUpperCase(isLanguage(language) ? language : undefined) + value.slice(1) : value;
  });
};

// Select a variant from array by index
const selectVariant = (variants: string[], index: number): string => {
  return variants[index % variants.length] || variants[0];
};

/**
 * 6 variants: Direct (0), Flowing (1), Reflective (2), Mystical (3), Contemporary (4), Empathic (5).
 * `cardTranslations` needs name and keywords of each card, keyed "<id>-<position>".
 */
export function generateDynamicPremiumContent(
  cards: PremiumDrawnCard[],
  cardTranslations: Record<string, Pick<TarotCardTranslationResolved, 'name' | 'keywords'>>,
  language: string,
  zodiacSign: string | undefined,
  variantIndex: number,
  perspective: PerspectiveType = 'current'
): DynamicPremiumContent {
  const perspectiveTemplateLang = perspectiveTemplates[language]?.[perspective] || perspectiveTemplates.en[perspective];
  const actionLang = actionTranslations[language] || actionTranslations.en;
  const zodiacStyles = zodiacDecisionStyles[language] || zodiacDecisionStyles.en;
  const zodiacNameMap = zodiacNames[language] || zodiacNames.en;
  
  const card1 = cards[0];
  const card2 = cards[1];
  const card3 = cards[2] || cards[cards.length - 1];
  
  const getCardData = (card: PremiumDrawnCard | undefined, position: string) => {
    if (!card) return { name: '', keywords: [], energy: { energy: '', action: '', focus: '' } };
    const key = `${card.card.id}-${position}`;
    const translation = cardTranslations[key];
    const energy = getCardEnergy(card.card.id, card.card.suit, language);
    return {
      name: translation?.name || '',
      keywords: translation?.keywords || card.card.keywords || [],
      energy,
    };
  };
  
  const data1 = getCardData(card1, card1?.position || 'past');
  const data2 = getCardData(card2, card2?.position || 'present');
  const data3 = getCardData(card3, card3?.position || 'future');
  
  // Get zodiac info if available
  const zodiacKey = zodiacSign?.toLowerCase().replace('zodiac.', '') || '';
  const hasZodiac = zodiacKey && zodiacStyles[zodiacKey];
  const decisionStyle = hasZodiac ? zodiacStyles[zodiacKey] : '';
  const zodiacName = hasZodiac ? zodiacNameMap[zodiacKey] : '';
  
  const values = {
    card1: data1.name,
    card2: data2.name,
    card3: data3.name,
    keywords1: data1.keywords.slice(0, 2).join(', '),
    keywords2: data2.keywords.slice(0, 2).join(', '),
    keywords3: data3.keywords.slice(0, 2).join(', '),
    energy1: data1.energy.energy,
    energy2: data2.energy.energy,
    energy3: data3.energy.energy,
    action1: data1.energy.action,
    action2: data2.energy.action,
    action3: data3.energy.action,
    focus1: data1.energy.focus,
    focus2: data2.energy.focus,
    focus3: data3.energy.focus,
    keyword: data1.keywords[0] || data1.energy.focus,
    zodiacName,
    decisionStyle,
  };
  
  // Choose template based on whether zodiac is available
  const action1Key = hasZodiac ? 'action1.text' : 'action1.text.noZodiac';
  const action2Key = hasZodiac ? 'action2.text' : 'action2.text.noZodiac';
  const action3Key = hasZodiac ? 'action3.text' : 'action3.text.noZodiac';
  
  // Get application tip for decision style
  const applicationTips = decisionStyleApplicationTips[language] || decisionStyleApplicationTips.en;
  const applicationTip = hasZodiac ? applicationTips[zodiacKey] : '';
  
  return {
    timePerspective: {
      month1: interpolate(selectVariant(perspectiveTemplateLang['month1.template'], variantIndex), values, language),
      month2: interpolate(selectVariant(perspectiveTemplateLang['month2.template'], variantIndex), values, language),
      month3: interpolate(selectVariant(perspectiveTemplateLang['month3.template'], variantIndex), values, language),
    },
    actionRecommendations: {
      action1: {
        title: interpolate(selectVariant(actionLang['action1.title'], variantIndex), { keyword: data1.keywords[0] || data1.energy.focus }, language),
        text: interpolate(selectVariant(actionLang[action1Key], variantIndex), values, language),
      },
      action2: {
        title: interpolate(selectVariant(actionLang['action2.title'], variantIndex), { keyword: data2.keywords[0] || data2.energy.energy }, language),
        text: interpolate(selectVariant(actionLang[action2Key], variantIndex), values, language),
      },
      action3: {
        title: interpolate(selectVariant(actionLang['action3.title'], variantIndex), { keyword: data3.keywords[0] || data3.energy.action }, language),
        text: interpolate(selectVariant(actionLang[action3Key], variantIndex), values, language),
      },
    },
    perspectiveLabel: (perspectiveLabels[language] || perspectiveLabels.en)[perspective],
    decisionStyleHighlight: hasZodiac ? {
      hasZodiac: true,
      zodiacName,
      decisionStyle,
      applicationTip,
    } : null,
  };
}
