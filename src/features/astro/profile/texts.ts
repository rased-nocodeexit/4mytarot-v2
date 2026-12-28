/**
 * Per-language text tables that v1 kept inline in the astro-profile components
 * (components/astro/*.tsx). Verbatim; German is the fallback like in v1.
 */
import type { ZodiacElement } from '@core/data/zodiacSigns'
import type { Locale } from '@/routes/locales'

type PerLocale<T> = Record<Locale, T>

export function pick<T>(table: PerLocale<T>, locale: Locale): T {
  return table[locale] ?? table.de
}

// ---- AscendantSelector ---------------------------------------------------

export const ASCENDANT_TEXTS: PerLocale<{
  description: string
  hint: string
  missingData: string
  title: string
  placeholder: string
  unknown: string
}> = {
  de: {
    description:
      'Dein Aszendent (AC) ist das Zeichen, das zum Zeitpunkt deiner Geburt am östlichen Horizont aufging. Er beeinflusst, wie andere dich beim ersten Eindruck wahrnehmen.',
    hint: 'Für eine genaue Berechnung benötigst du deine genaue Geburtszeit und deinen Geburtsort. Falls unbekannt, kannst du dieses Feld leer lassen oder einen Online-Rechner nutzen.',
    missingData: 'Um deinen Aszendenten automatisch zu berechnen, trage bitte Geburtszeit und Geburtsort im Astro-Profil ein.',
    title: 'Aszendent (AC)',
    placeholder: 'Wähle deinen Aszendenten',
    unknown: 'Unbekannt / Nicht angeben',
  },
  en: {
    description:
      'Your Ascendant (AC) is the sign that was rising on the eastern horizon at the time of your birth. It shapes the first impression you make on others.',
    hint: 'For an accurate calculation, you need your exact birth time and location. If unknown, you can leave this field empty or use an online calculator.',
    missingData: 'To calculate your Ascendant automatically, please enter your birth time and birth place in the Astro Profile.',
    title: 'Ascendant (AC)',
    placeholder: 'Select your ascendant',
    unknown: 'Unknown / Not specified',
  },
  fr: {
    description:
      "Ton ascendant (AC) est le signe qui se levait à l'horizon est au moment de ta naissance. Il influence la façon dont les autres te perçoivent au premier abord.",
    hint: "Pour un calcul précis, il te faut ton heure et ton lieu de naissance exacts. Si tu ne les connais pas, tu peux laisser ce champ vide ou utiliser un calculateur en ligne.",
    missingData: 'Pour calculer automatiquement ton ascendant, indique ton heure et ton lieu de naissance dans ton Profil Astro.',
    title: 'Ascendant (AC)',
    placeholder: 'Choisis ton ascendant',
    unknown: 'Inconnu / non renseigné',
  },
  es: {
    description:
      'Tu ascendente (AC) es el signo que ascendía por el horizonte oriental en el momento de tu nacimiento. Influye en la primera impresión que causas en los demás.',
    hint: 'Para calcularlo con precisión necesitas tu hora y tu lugar de nacimiento exactos. Si no los conoces, puedes dejar este campo vacío o usar una calculadora en línea.',
    missingData: 'Para calcular tu ascendente automáticamente, introduce tu hora y tu lugar de nacimiento en tu Perfil Astro.',
    title: 'Ascendente (AC)',
    placeholder: 'Selecciona tu ascendente',
    unknown: 'Desconocido / sin especificar',
  },
  it: {
    description:
      "Il tuo ascendente (AC) è il segno che sorgeva all'orizzonte orientale nel momento in cui sei nato. Influenza la prima impressione che dai agli altri.",
    hint: "Per un calcolo preciso servono l'ora e il luogo di nascita esatti. Se non li conosci, puoi lasciare vuoto questo campo o usare un calcolatore online.",
    missingData: "Per calcolare automaticamente il tuo ascendente, inserisci l'ora e il luogo di nascita nel tuo profilo astrologico.",
    title: 'Ascendente (AC)',
    placeholder: 'Seleziona il tuo ascendente',
    unknown: 'Non lo so / Non indicato',
  },
  tr: {
    description:
      'Yükselen burcun (AC), doğduğun anda doğu ufkunda yükselen burçtur. Başkalarının seni ilk izlenimde nasıl algıladığını etkiler.',
    hint: 'Doğru bir hesaplama için tam doğum saatine ve doğum yerine ihtiyacın var. Bilmiyorsan bu alanı boş bırakabilir ya da çevrimiçi bir hesaplayıcı kullanabilirsin.',
    missingData: 'Yükselen burcunu otomatik olarak hesaplamak için Astro Profiline doğum saatini ve doğum yerini gir.',
    title: 'Yükselen Burç (AC)',
    placeholder: 'Yükselen burcunu seç',
    unknown: 'Bilmiyorum / Belirtmek istemiyorum',
  },
}

// ---- ElementBalance ------------------------------------------------------

export const ELEMENT_LABELS: PerLocale<Record<ZodiacElement, string>> = {
  de: { fire: 'Feuer', earth: 'Erde', air: 'Luft', water: 'Wasser' },
  en: { fire: 'Fire', earth: 'Earth', air: 'Air', water: 'Water' },
  fr: { fire: 'Feu', earth: 'Terre', air: 'Air', water: 'Eau' },
  es: { fire: 'Fuego', earth: 'Tierra', air: 'Aire', water: 'Agua' },
  it: { fire: 'Fuoco', earth: 'Terra', air: 'Aria', water: 'Acqua' },
  tr: { fire: 'Ateş', earth: 'Toprak', air: 'Hava', water: 'Su' },
}

export const ELEMENT_BALANCE_TITLE: PerLocale<string> = {
  de: 'Elementare Balance',
  en: 'Elemental Balance',
  fr: 'Équilibre des éléments',
  es: 'Equilibrio de elementos',
  it: 'Equilibrio degli elementi',
  tr: 'Element Dengesi',
}

export const ELEMENT_INTERPRETATIONS: PerLocale<Record<ZodiacElement, string>> = {
  de: {
    fire: 'Deine Energie ist geprägt von Leidenschaft, Initiative und Enthusiasmus. Du handelst instinktiv und inspirierst andere durch deine Begeisterung.',
    earth: 'Stabilität und Pragmatismus prägen dein Wesen. Du bist geerdet, verlässlich und schätzt das Greifbare im Leben.',
    air: 'Kommunikation und Ideen sind dein Element. Du denkst analytisch, bist neugierig und liebst den geistigen Austausch.',
    water: 'Emotionale Tiefe und Intuition leiten dich. Du bist empathisch, kreativ und navigierst durch das Leben mit deinem Gefühl.',
  },
  en: {
    fire: 'Your energy is shaped by passion, initiative, and enthusiasm. You act instinctively and inspire others through your excitement.',
    earth: 'Stability and pragmatism define your nature. You are grounded, reliable, and value the tangible things in life.',
    air: 'Communication and ideas are your element. You think analytically, are curious, and love intellectual exchange.',
    water: 'Emotional depth and intuition guide you. You are empathetic, creative, and navigate life through feeling.',
  },
  fr: {
    fire: "La passion, l'initiative et l'enthousiasme animent ton énergie. Tu agis d'instinct et ton élan inspire les autres.",
    earth: "La stabilité et le pragmatisme définissent ta nature. Tu es ancré, fiable et tu apprécies ce qui est concret dans la vie.",
    air: "La communication et les idées sont ton élément. Tu as l'esprit d'analyse, tu es curieux de tout et tu aimes les échanges d'idées.",
    water: "La profondeur émotionnelle et l'intuition te guident. Tu es empathique, créatif et tu avances dans la vie en te fiant à ton ressenti.",
  },
  es: {
    fire: 'Tu energía nace de la pasión, la iniciativa y el entusiasmo. Actúas por instinto y tu ímpetu inspira a los demás.',
    earth: 'La estabilidad y el pragmatismo definen tu naturaleza. Tienes los pies en la tierra, eres de fiar y valoras lo tangible de la vida.',
    air: 'La comunicación y las ideas son tu elemento. Piensas de forma analítica, sientes curiosidad por todo y disfrutas del intercambio de ideas.',
    water: 'La profundidad emocional y la intuición te guían. Tienes empatía y creatividad, y te orientas en la vida a través de lo que sientes.',
  },
  it: {
    fire: "La tua energia nasce da passione, iniziativa e slancio. Agisci d'istinto e contagi gli altri con il tuo entusiasmo.",
    earth: 'Stabilità e senso pratico definiscono la tua natura. Hai i piedi per terra, sei affidabile e apprezzi le cose concrete della vita.',
    air: 'Comunicazione e idee sono il tuo elemento. Hai una mente analitica, sei curioso e ami il confronto di idee.',
    water: 'Profondità emotiva e intuizione ti guidano. Sei empatico, creativo e ti orienti nella vita seguendo ciò che senti.',
  },
  tr: {
    fire: 'Enerjini tutku, girişkenlik ve coşku şekillendiriyor. İçgüdülerinle hareket eder, heyecanınla başkalarına ilham verirsin.',
    earth: 'İstikrar ve pratiklik doğanın temelidir. Ayakların yere basar, güvenilirsin ve hayatın somut yanlarına değer verirsin.',
    air: 'İletişim ve fikirler senin elementin. Analitik düşünürsün, meraklısın ve fikir alışverişini seversin.',
    water: 'Duygusal derinlik ve sezgi sana rehberlik eder. Empatiksin, yaratıcısın ve hayatta hislerinle yön bulursun.',
  },
}

// ---- PersonalityInsights -------------------------------------------------

export const INSIGHTS_TEXTS: PerLocale<{
  title: string
  generateBtn: string
  regenerateBtn: string
  generating: string
  premiumTeaser: string
  premiumCta: string
  noSigns: string
  freeTeaser: string
}> = {
  de: {
    title: 'Persönlichkeitsprofil',
    generateBtn: 'Analyse generieren',
    regenerateBtn: 'Neue Analyse',
    generating: 'Analyse wird erstellt...',
    premiumTeaser: 'Schalte dein vollständiges Persönlichkeitsprofil frei',
    premiumCta: 'Premium freischalten',
    noSigns: 'Gib zuerst dein Sonnen- und Mondzeichen an, um deine Analyse zu erhalten.',
    freeTeaser: 'Diese tiefgreifende Analyse ist für Premium-Mitglieder verfügbar.',
  },
  en: {
    title: 'Personality Profile',
    generateBtn: 'Generate Analysis',
    regenerateBtn: 'New Analysis',
    generating: 'Creating analysis...',
    premiumTeaser: 'Unlock your complete personality profile',
    premiumCta: 'Unlock Premium',
    noSigns: 'Enter your sun and moon sign first to get your analysis.',
    freeTeaser: 'This in-depth analysis is available for premium members.',
  },
  fr: {
    title: 'Profil de personnalité',
    generateBtn: "Générer l'analyse",
    regenerateBtn: 'Nouvelle analyse',
    generating: "Création de l'analyse…",
    premiumTeaser: 'Débloque ton profil de personnalité complet',
    premiumCta: 'Débloquer Premium',
    noSigns: "Indique d'abord ton signe solaire et ton signe lunaire pour obtenir ton analyse.",
    freeTeaser: 'Cette analyse approfondie est disponible pour les membres premium.',
  },
  es: {
    title: 'Perfil de personalidad',
    generateBtn: 'Generar análisis',
    regenerateBtn: 'Nuevo análisis',
    generating: 'Creando el análisis…',
    premiumTeaser: 'Desbloquea tu perfil de personalidad completo',
    premiumCta: 'Desbloquear Premium',
    noSigns: 'Introduce primero tu signo solar y tu signo lunar para obtener tu análisis.',
    freeTeaser: 'Este análisis en profundidad está disponible para los miembros Premium.',
  },
  it: {
    title: 'Profilo della personalità',
    generateBtn: 'Genera analisi',
    regenerateBtn: 'Nuova analisi',
    generating: 'Analisi in corso...',
    premiumTeaser: 'Sblocca il tuo profilo di personalità completo',
    premiumCta: 'Sblocca Premium',
    noSigns: 'Inserisci prima il tuo segno solare e lunare per ottenere la tua analisi.',
    freeTeaser: 'Questa analisi approfondita è riservata agli utenti Premium.',
  },
  tr: {
    title: 'Kişilik Profili',
    generateBtn: 'Analiz Oluştur',
    regenerateBtn: 'Yeni Analiz',
    generating: 'Analiz oluşturuluyor...',
    premiumTeaser: 'Kişilik profilinin tamamını aç',
    premiumCta: 'Premium’u Aç',
    noSigns: 'Analizini almak için önce güneş ve ay burcunu gir.',
    freeTeaser: 'Bu ayrıntılı analiz yalnızca premium üyelere açık.',
  },
}

// ---- StrengthsWeaknesses -------------------------------------------------

export const STRENGTHS_TEXTS: PerLocale<{
  strengthsTitle: string
  weaknessesTitle: string
  growthLabel: string
  premiumTeaser: string
  premiumCta: string
  generateFirst: string
}> = {
  de: {
    strengthsTitle: 'Deine Stärken',
    weaknessesTitle: 'Deine Schattenseiten',
    growthLabel: 'Wachstumspotenzial',
    premiumTeaser: 'Entdecke deine vollständige Stärken- und Schwächenanalyse',
    premiumCta: 'Premium freischalten',
    generateFirst: 'Generiere zuerst dein Persönlichkeitsprofil',
  },
  en: {
    strengthsTitle: 'Your Strengths',
    weaknessesTitle: 'Your Shadow Side',
    growthLabel: 'Growth Potential',
    premiumTeaser: 'Discover the full analysis of your strengths and weaknesses',
    premiumCta: 'Unlock Premium',
    generateFirst: 'Generate your personality profile first',
  },
  fr: {
    strengthsTitle: 'Tes forces',
    weaknessesTitle: "Tes zones d'ombre",
    growthLabel: 'Potentiel de croissance',
    premiumTeaser: "Découvre l'analyse complète de tes forces et de tes faiblesses",
    premiumCta: 'Débloquer Premium',
    generateFirst: "Génère d'abord ton profil de personnalité",
  },
  es: {
    strengthsTitle: 'Tus fortalezas',
    weaknessesTitle: 'Tu lado sombra',
    growthLabel: 'Potencial de crecimiento',
    premiumTeaser: 'Descubre el análisis completo de tus fortalezas y debilidades',
    premiumCta: 'Desbloquear Premium',
    generateFirst: 'Genera primero tu perfil de personalidad',
  },
  it: {
    strengthsTitle: 'I tuoi punti di forza',
    weaknessesTitle: "I tuoi lati d'ombra",
    growthLabel: 'Potenziale di crescita',
    premiumTeaser: "Scopri l'analisi completa dei tuoi punti di forza e dei tuoi punti deboli",
    premiumCta: 'Sblocca Premium',
    generateFirst: 'Genera prima il tuo profilo di personalità',
  },
  tr: {
    strengthsTitle: 'Güçlü Yönlerin',
    weaknessesTitle: 'Gölge Tarafların',
    growthLabel: 'Gelişim Potansiyeli',
    premiumTeaser: 'Güçlü ve zayıf yönlerin analizini keşfet',
    premiumCta: 'Premium’u Aç',
    generateFirst: 'Önce kişilik profilini oluştur',
  },
}

// ---- RelationshipProfile / CareerGuidance --------------------------------

export interface TextPanelTexts {
  title: string
  subtitle: string
  premiumTeaser: string
  premiumCta: string
  generateFirst: string
}

export const RELATIONSHIP_TEXTS: PerLocale<TextPanelTexts> = {
  de: {
    title: 'Beziehungsprofil',
    subtitle: 'Deine idealen Partner & Beziehungsdynamiken',
    premiumTeaser: 'Entdecke, welche Sternzeichen am besten zu dir passen und wie du in Beziehungen agierst',
    premiumCta: 'Premium freischalten',
    generateFirst: 'Generiere zuerst dein Persönlichkeitsprofil',
  },
  en: {
    title: 'Relationship Profile',
    subtitle: 'Your ideal partners & relationship dynamics',
    premiumTeaser: 'Discover which zodiac signs match you best and how you act in relationships',
    premiumCta: 'Unlock Premium',
    generateFirst: 'Generate your personality profile first',
  },
  fr: {
    title: 'Profil relationnel',
    subtitle: 'Tes partenaires idéaux et ta façon de vivre tes relations',
    premiumTeaser: 'Découvre avec quels signes du zodiaque tu t’accordes le mieux et comment tu fonctionnes en couple',
    premiumCta: 'Débloquer Premium',
    generateFirst: "Génère d'abord ton profil de personnalité",
  },
  es: {
    title: 'Perfil de relaciones',
    subtitle: 'Tus parejas ideales y tus dinámicas en las relaciones',
    premiumTeaser: 'Descubre con qué signos del zodiaco encajas mejor y cómo te comportas en pareja',
    premiumCta: 'Desbloquear Premium',
    generateFirst: 'Genera primero tu perfil de personalidad',
  },
  it: {
    title: 'Profilo relazionale',
    subtitle: 'I tuoi partner ideali e le tue dinamiche di coppia',
    premiumTeaser: 'Scopri quali segni zodiacali sono più compatibili con te e come ti comporti nelle relazioni',
    premiumCta: 'Sblocca Premium',
    generateFirst: 'Genera prima il tuo profilo di personalità',
  },
  tr: {
    title: 'İlişki Profili',
    subtitle: 'İdeal partnerlerin ve ilişki dinamiklerin',
    premiumTeaser: 'Hangi burçların sana en uygun olduğunu ve ilişkilerde nasıl davrandığını keşfet',
    premiumCta: 'Premium’u Aç',
    generateFirst: 'Önce kişilik profilini oluştur',
  },
}

export const CAREER_TEXTS: PerLocale<TextPanelTexts> = {
  de: {
    title: 'Beruf & Lebensweg',
    subtitle: 'Basierend auf deiner kosmischen Signatur',
    premiumTeaser: 'Entdecke, welche Karrierewege zu deiner astrologischen Konstellation passen',
    premiumCta: 'Premium freischalten',
    generateFirst: 'Generiere zuerst dein Persönlichkeitsprofil',
  },
  en: {
    title: 'Career & Life Path',
    subtitle: 'Based on your cosmic signature',
    premiumTeaser: 'Discover which career paths suit your astrological makeup',
    premiumCta: 'Unlock Premium',
    generateFirst: 'Generate your personality profile first',
  },
  fr: {
    title: 'Carrière et chemin de vie',
    subtitle: 'D’après ton profil astrologique',
    premiumTeaser: 'Découvre quelles voies professionnelles correspondent à ton profil astrologique',
    premiumCta: 'Débloquer Premium',
    generateFirst: "Génère d'abord ton profil de personnalité",
  },
  es: {
    title: 'Carrera y camino vital',
    subtitle: 'Según tu perfil astrológico',
    premiumTeaser: 'Descubre qué caminos profesionales encajan con tu perfil astrológico',
    premiumCta: 'Desbloquear Premium',
    generateFirst: 'Genera primero tu perfil de personalidad',
  },
  it: {
    title: 'Carriera e percorso di vita',
    subtitle: 'In base al tuo profilo astrologico',
    premiumTeaser: 'Scopri quali percorsi professionali si addicono al tuo profilo astrologico',
    premiumCta: 'Sblocca Premium',
    generateFirst: 'Genera prima il tuo profilo di personalità',
  },
  tr: {
    title: 'Kariyer ve Yaşam Yolu',
    subtitle: 'Doğum haritana göre',
    premiumTeaser: 'Astrolojik profiline hangi kariyer yollarının uyduğunu keşfet',
    premiumCta: 'Premium’u Aç',
    generateFirst: 'Önce kişilik profilini oluştur',
  },
}

/** v1 useAscendantCalculator error messages (German only in v1, kept verbatim). */
export const ASCENDANT_ERRORS = {
  missing: 'Geburtsdatum, -zeit und -ort sind erforderlich',
  failed: 'Berechnung fehlgeschlagen. Bitte überprüfe den Geburtsort.',
  error: 'Ein Fehler ist aufgetreten. Bitte versuche es erneut.',
} as const
