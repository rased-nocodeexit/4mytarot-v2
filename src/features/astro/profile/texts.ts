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
      'Your Ascendant (AC) is the sign that was rising on the eastern horizon at the time of your birth. It influences how others perceive you at first impression.',
    hint: 'For an accurate calculation, you need your exact birth time and location. If unknown, you can leave this field empty or use an online calculator.',
    missingData: 'To calculate your Ascendant automatically, please enter your birth time and birth place in the Astro Profile.',
    title: 'Ascendant (AC)',
    placeholder: 'Select your ascendant',
    unknown: 'Unknown / Not specified',
  },
  fr: {
    description:
      "Votre Ascendant (AC) est le signe qui se levait à l'horizon oriental au moment de votre naissance. Il influence la façon dont les autres vous perçoivent à première vue.",
    hint: 'Pour un calcul précis, vous avez besoin de votre heure et lieu de naissance exacts. Si inconnu, vous pouvez laisser ce champ vide ou utiliser un calculateur en ligne.',
    missingData: 'Pour calculer automatiquement votre Ascendant, veuillez entrer votre heure et lieu de naissance dans le Profil Astro.',
    title: 'Ascendant (AC)',
    placeholder: 'Sélectionnez votre ascendant',
    unknown: 'Inconnu / Non spécifié',
  },
  es: {
    description:
      'Tu Ascendente (AC) es el signo que estaba saliendo en el horizonte oriental en el momento de tu nacimiento. Influye en cómo te perciben los demás a primera vista.',
    hint: 'Para un cálculo preciso, necesitas tu hora y lugar de nacimiento exactos. Si es desconocido, puedes dejar este campo vacío o usar una calculadora en línea.',
    missingData: 'Para calcular automáticamente tu Ascendente, ingresa tu hora y lugar de nacimiento en el Perfil Astro.',
    title: 'Ascendente (AC)',
    placeholder: 'Selecciona tu ascendente',
    unknown: 'Desconocido / No especificado',
  },
  it: {
    description:
      "Il tuo Ascendente (AC) è il segno che stava sorgendo all'orizzonte orientale al momento della tua nascita. Influenza come gli altri ti percepiscono alla prima impressione.",
    hint: "Per un calcolo accurato, hai bisogno dell'ora e del luogo di nascita esatti. Se sconosciuto, puoi lasciare questo campo vuoto o usare un calcolatore online.",
    missingData: "Per calcolare automaticamente il tuo Ascendente, inserisci l'ora e il luogo di nascita nel Profilo Astro.",
    title: 'Ascendente (AC)',
    placeholder: 'Seleziona il tuo ascendente',
    unknown: 'Sconosciuto / Non specificato',
  },
  tr: {
    description:
      'Yükselen burcunuz (AC), doğduğunuz anda doğu ufkunda yükselen burçtur. Başkalarının sizi ilk izlenimde nasıl algıladığını etkiler.',
    hint: 'Doğru bir hesaplama için tam doğum saatinize ve yerinize ihtiyacınız var. Bilinmiyorsa, bu alanı boş bırakabilir veya çevrimiçi bir hesaplayıcı kullanabilirsiniz.',
    missingData: 'Yükselen burcunuzu otomatik olarak hesaplamak için Astro Profilinize doğum saatinizi ve yerinizi girin.',
    title: 'Yükselen Burç (AC)',
    placeholder: 'Yükselen burcunuzu seçin',
    unknown: 'Bilinmiyor / Belirtilmemiş',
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
  fr: 'Équilibre Élémentaire',
  es: 'Balance Elemental',
  it: 'Equilibrio Elementale',
  tr: 'Elemental Denge',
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
    earth: 'Stability and pragmatism define your nature. You are grounded, reliable, and appreciate the tangible in life.',
    air: 'Communication and ideas are your element. You think analytically, are curious, and love intellectual exchange.',
    water: 'Emotional depth and intuition guide you. You are empathetic, creative, and navigate life through feeling.',
  },
  fr: {
    fire: "Votre énergie est façonnée par la passion, l'initiative et l'enthousiasme. Vous agissez instinctivement et inspirez les autres par votre excitation.",
    earth: 'La stabilité et le pragmatisme définissent votre nature. Vous êtes ancré, fiable et appréciez le tangible dans la vie.',
    air: "La communication et les idées sont votre élément. Vous pensez analytiquement, êtes curieux et aimez l'échange intellectuel.",
    water: "La profondeur émotionnelle et l'intuition vous guident. Vous êtes empathique, créatif et naviguez dans la vie par le sentiment.",
  },
  es: {
    fire: 'Tu energía está moldeada por la pasión, la iniciativa y el entusiasmo. Actúas instintivamente e inspiras a otros con tu emoción.',
    earth: 'La estabilidad y el pragmatismo definen tu naturaleza. Eres sólido, confiable y aprecias lo tangible en la vida.',
    air: 'La comunicación y las ideas son tu elemento. Piensas analíticamente, eres curioso y amas el intercambio intelectual.',
    water: 'La profundidad emocional y la intuición te guían. Eres empático, creativo y navegas la vida a través del sentimiento.',
  },
  it: {
    fire: "La tua energia è plasmata dalla passione, dall'iniziativa e dall'entusiasmo. Agisci istintivamente e ispiri gli altri con il tuo entusiasmo.",
    earth: 'Stabilità e pragmatismo definiscono la tua natura. Sei radicato, affidabile e apprezzi il tangibile nella vita.',
    air: 'Comunicazione e idee sono il tuo elemento. Pensi analiticamente, sei curioso e ami lo scambio intellettuale.',
    water: 'Profondità emotiva e intuizione ti guidano. Sei empatico, creativo e navighi nella vita attraverso il sentimento.',
  },
  tr: {
    fire: 'Enerjin tutku, inisiyatif ve coşku ile şekilleniyor. İçgüdüsel hareket edersin ve heyecanınla başkalarına ilham verirsin.',
    earth: 'İstikrar ve pragmatizm doğanı tanımlar. Ayakların yere basar, güvenilirsin ve hayattaki somut şeyleri takdir edersin.',
    air: 'İletişim ve fikirler senin elementindir. Analitik düşünür, meraklısın ve entelektüel alışverişi seversin.',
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
    title: 'Profil de Personnalité',
    generateBtn: "Générer l'analyse",
    regenerateBtn: 'Nouvelle Analyse',
    generating: "Création de l'analyse...",
    premiumTeaser: 'Débloquez votre profil de personnalité complet',
    premiumCta: 'Débloquer Premium',
    noSigns: "Entrez d'abord votre signe solaire et lunaire pour obtenir votre analyse.",
    freeTeaser: 'Cette analyse approfondie est disponible pour les membres premium.',
  },
  es: {
    title: 'Perfil de Personalidad',
    generateBtn: 'Generar Análisis',
    regenerateBtn: 'Nuevo Análisis',
    generating: 'Creando análisis...',
    premiumTeaser: 'Desbloquea tu perfil de personalidad completo',
    premiumCta: 'Desbloquear Premium',
    noSigns: 'Ingresa primero tu signo solar y lunar para obtener tu análisis.',
    freeTeaser: 'Este análisis profundo está disponible para miembros premium.',
  },
  it: {
    title: 'Profilo della Personalità',
    generateBtn: 'Genera Analisi',
    regenerateBtn: 'Nuova Analisi',
    generating: 'Creazione analisi...',
    premiumTeaser: 'Sblocca il tuo profilo di personalità completo',
    premiumCta: 'Sblocca Premium',
    noSigns: 'Inserisci prima il tuo segno solare e lunare per ottenere la tua analisi.',
    freeTeaser: 'Questa analisi approfondita è disponibile per i membri premium.',
  },
  tr: {
    title: 'Kişilik Profili',
    generateBtn: 'Analiz Oluştur',
    regenerateBtn: 'Yeni Analiz',
    generating: 'Analiz oluşturuluyor...',
    premiumTeaser: 'Tam kişilik profilinizi açın',
    premiumCta: 'Premium Aç',
    noSigns: 'Analizinizi almak için önce güneş ve ay burcunuzu girin.',
    freeTeaser: 'Bu derinlemesine analiz premium üyeler için kullanılabilir.',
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
    weaknessesTitle: 'Your Shadow Sides',
    growthLabel: 'Growth Potential',
    premiumTeaser: 'Discover your complete strengths and weaknesses analysis',
    premiumCta: 'Unlock Premium',
    generateFirst: 'Generate your personality profile first',
  },
  fr: {
    strengthsTitle: 'Vos Forces',
    weaknessesTitle: "Vos Zones d'Ombre",
    growthLabel: 'Potentiel de Croissance',
    premiumTeaser: 'Découvrez votre analyse complète des forces et faiblesses',
    premiumCta: 'Débloquer Premium',
    generateFirst: "Générez d'abord votre profil de personnalité",
  },
  es: {
    strengthsTitle: 'Tus Fortalezas',
    weaknessesTitle: 'Tus Lados Oscuros',
    growthLabel: 'Potencial de Crecimiento',
    premiumTeaser: 'Descubre tu análisis completo de fortalezas y debilidades',
    premiumCta: 'Desbloquear Premium',
    generateFirst: 'Genera primero tu perfil de personalidad',
  },
  it: {
    strengthsTitle: 'I Tuoi Punti di Forza',
    weaknessesTitle: 'I Tuoi Lati Ombra',
    growthLabel: 'Potenziale di Crescita',
    premiumTeaser: 'Scopri la tua analisi completa di punti di forza e debolezze',
    premiumCta: 'Sblocca Premium',
    generateFirst: 'Genera prima il tuo profilo di personalità',
  },
  tr: {
    strengthsTitle: 'Güçlü Yönlerin',
    weaknessesTitle: 'Gölge Tarafların',
    growthLabel: 'Büyüme Potansiyeli',
    premiumTeaser: 'Güçlü ve zayıf yönlerin analizini keşfet',
    premiumCta: 'Premium Aç',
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
    title: 'Profil Relationnel',
    subtitle: 'Vos partenaires idéaux & dynamiques relationnelles',
    premiumTeaser: 'Découvrez quels signes du zodiaque vous correspondent le mieux et comment vous agissez en relation',
    premiumCta: 'Débloquer Premium',
    generateFirst: "Générez d'abord votre profil de personnalité",
  },
  es: {
    title: 'Perfil de Relaciones',
    subtitle: 'Tus parejas ideales & dinámicas de relación',
    premiumTeaser: 'Descubre qué signos del zodíaco te combinan mejor y cómo actúas en las relaciones',
    premiumCta: 'Desbloquear Premium',
    generateFirst: 'Genera primero tu perfil de personalidad',
  },
  it: {
    title: 'Profilo Relazionale',
    subtitle: 'I tuoi partner ideali & dinamiche relazionali',
    premiumTeaser: 'Scopri quali segni zodiacali ti corrispondono meglio e come agisci nelle relazioni',
    premiumCta: 'Sblocca Premium',
    generateFirst: 'Genera prima il tuo profilo di personalità',
  },
  tr: {
    title: 'İlişki Profili',
    subtitle: 'İdeal partnerlerin & ilişki dinamiklerin',
    premiumTeaser: 'Hangi burçların sana en uygun olduğunu ve ilişkilerde nasıl davrandığını keşfet',
    premiumCta: 'Premium Aç',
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
    premiumTeaser: 'Discover which career paths match your astrological constellation',
    premiumCta: 'Unlock Premium',
    generateFirst: 'Generate your personality profile first',
  },
  fr: {
    title: 'Carrière & Chemin de Vie',
    subtitle: 'Basé sur votre signature cosmique',
    premiumTeaser: 'Découvrez quels chemins de carrière correspondent à votre constellation astrologique',
    premiumCta: 'Débloquer Premium',
    generateFirst: "Générez d'abord votre profil de personnalité",
  },
  es: {
    title: 'Carrera & Camino de Vida',
    subtitle: 'Basado en tu firma cósmica',
    premiumTeaser: 'Descubre qué caminos profesionales coinciden con tu constelación astrológica',
    premiumCta: 'Desbloquear Premium',
    generateFirst: 'Genera primero tu perfil de personalidad',
  },
  it: {
    title: 'Carriera & Percorso di Vita',
    subtitle: 'Basato sulla tua firma cosmica',
    premiumTeaser: 'Scopri quali percorsi di carriera corrispondono alla tua costellazione astrologica',
    premiumCta: 'Sblocca Premium',
    generateFirst: 'Genera prima il tuo profilo di personalità',
  },
  tr: {
    title: 'Kariyer & Yaşam Yolu',
    subtitle: 'Kozmik imzana dayanarak',
    premiumTeaser: 'Astrolojik takımyıldızına hangi kariyer yollarının uyduğunu keşfet',
    premiumCta: 'Premium Aç',
    generateFirst: 'Önce kişilik profilini oluştur',
  },
}

/** v1 useAscendantCalculator error messages (German only in v1, kept verbatim). */
export const ASCENDANT_ERRORS = {
  missing: 'Geburtsdatum, -zeit und -ort sind erforderlich',
  failed: 'Berechnung fehlgeschlagen. Bitte überprüfe den Geburtsort.',
  error: 'Ein Fehler ist aufgetreten. Bitte versuche es erneut.',
} as const
