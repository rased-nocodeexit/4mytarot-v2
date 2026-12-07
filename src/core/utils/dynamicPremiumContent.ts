import 'server-only';
import type { TarotCardTranslationResolved } from '@core/data/tarotTranslations';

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

// Card energy mapping for dynamic text generation
const cardEnergyMap: Record<string, { energy: string; action: string; focus: string }> = {
  // Major Arcana
  'major-0': { energy: 'new beginnings', action: 'embrace spontaneity', focus: 'trust the journey' },
  'major-1': { energy: 'manifestation', action: 'use your skills', focus: 'take initiative' },
  'major-2': { energy: 'intuition', action: 'listen inward', focus: 'trust your instincts' },
  'major-3': { energy: 'abundance', action: 'nurture growth', focus: 'embrace creativity' },
  'major-4': { energy: 'structure', action: 'establish boundaries', focus: 'create stability' },
  'major-5': { energy: 'tradition', action: 'seek guidance', focus: 'honor wisdom' },
  'major-6': { energy: 'connection', action: 'make heart-centered choices', focus: 'align with values' },
  'major-7': { energy: 'willpower', action: 'move forward with confidence', focus: 'overcome obstacles' },
  'major-8': { energy: 'inner strength', action: 'practice patience', focus: 'gentle persistence' },
  'major-9': { energy: 'introspection', action: 'seek solitude', focus: 'inner wisdom' },
  'major-10': { energy: 'cycles', action: 'embrace change', focus: 'accept transitions' },
  'major-11': { energy: 'balance', action: 'weigh decisions carefully', focus: 'seek fairness' },
  'major-12': { energy: 'surrender', action: 'shift perspective', focus: 'let go of control' },
  'major-13': { energy: 'transformation', action: 'release the old', focus: 'embrace endings' },
  'major-14': { energy: 'harmony', action: 'find middle ground', focus: 'practice moderation' },
  'major-15': { energy: 'liberation', action: 'examine attachments', focus: 'break free' },
  'major-16': { energy: 'awakening', action: 'embrace sudden change', focus: 'rebuild stronger' },
  'major-17': { energy: 'hope', action: 'trust the universe', focus: 'stay optimistic' },
  'major-18': { energy: 'intuition', action: 'navigate uncertainty', focus: 'trust the process' },
  'major-19': { energy: 'vitality', action: 'celebrate success', focus: 'radiate positivity' },
  'major-20': { energy: 'rebirth', action: 'answer the call', focus: 'self-evaluation' },
  'major-21': { energy: 'completion', action: 'celebrate achievements', focus: 'integration' },
  // Minor Arcana - Suits
  'wands': { energy: 'passion', action: 'pursue your goals', focus: 'creative action' },
  'cups': { energy: 'emotions', action: 'honor your feelings', focus: 'emotional healing' },
  'swords': { energy: 'clarity', action: 'think clearly', focus: 'honest communication' },
  'pentacles': { energy: 'material', action: 'build foundations', focus: 'practical steps' },
};

// Get energy for a card
const getCardEnergy = (cardId: number, suit: string): { energy: string; action: string; focus: string } => {
  if (cardId <= 21) {
    return cardEnergyMap[`major-${cardId}`] || { energy: 'mystery', action: 'explore', focus: 'discovery' };
  }
  return cardEnergyMap[suit] || { energy: 'growth', action: 'progress', focus: 'development' };
};

// Zodiac decision style mapping (matches i18n keys)
const zodiacDecisionStyles: Record<string, Record<string, string>> = {
  de: {
    aries: 'folgt dem ersten inneren Impuls',
    taurus: 'wägt lange ab, bleibt dann standhaft',
    gemini: 'denkt in Optionen, wechselt Perspektiven',
    cancer: 'folgt inneren Stimmungen',
    leo: 'entscheidet aus dem Herzen',
    virgo: 'prüft Fakten und Konsequenzen',
    libra: 'braucht Balance und Fairness',
    scorpio: 'geht konsequent in die Tiefe',
    sagittarius: 'folgt dem inneren Sinn',
    capricorn: 'denkt langfristig',
    aquarius: 'folgt eigenen Ideen',
    pisces: 'folgt inneren Bildern',
  },
  en: {
    aries: 'follows the first inner impulse',
    taurus: 'weighs carefully, then stays steadfast',
    gemini: 'thinks in options, shifts perspectives',
    cancer: 'follows inner moods',
    leo: 'decides from the heart',
    virgo: 'checks facts and consequences',
    libra: 'needs balance and fairness',
    scorpio: 'goes consistently deep',
    sagittarius: 'follows inner meaning',
    capricorn: 'thinks long-term',
    aquarius: 'follows own ideas',
    pisces: 'follows inner visions',
  },
  es: {
    aries: 'sigue el primer impulso interior',
    taurus: 'pondera largamente, luego permanece firme',
    gemini: 'piensa en opciones, cambia de perspectiva',
    cancer: 'sigue los estados de ánimo internos',
    leo: 'decide desde el corazón',
    virgo: 'verifica hechos y consecuencias',
    libra: 'necesita equilibrio y justicia',
    scorpio: 'va consistentemente a lo profundo',
    sagittarius: 'sigue el sentido interior',
    capricorn: 'piensa a largo plazo',
    aquarius: 'sigue sus propias ideas',
    pisces: 'sigue visiones interiores',
  },
  fr: {
    aries: 'suit la première impulsion intérieure',
    taurus: 'réfléchit longuement, puis reste ferme',
    gemini: 'pense en options, change de perspective',
    cancer: 'suit les humeurs intérieures',
    leo: 'décide avec le cœur',
    virgo: 'vérifie les faits et conséquences',
    libra: 'a besoin d\'équilibre et d\'équité',
    scorpio: 'va constamment en profondeur',
    sagittarius: 'suit le sens intérieur',
    capricorn: 'pense à long terme',
    aquarius: 'suit ses propres idées',
    pisces: 'suit les visions intérieures',
  },
  it: {
    aries: 'segue il primo impulso interiore',
    taurus: 'pondera a lungo, poi resta saldo',
    gemini: 'pensa in opzioni, cambia prospettiva',
    cancer: 'segue gli stati d\'animo interiori',
    leo: 'decide con il cuore',
    virgo: 'verifica fatti e conseguenze',
    libra: 'ha bisogno di equilibrio ed equità',
    scorpio: 'va costantemente in profondità',
    sagittarius: 'segue il senso interiore',
    capricorn: 'pensa a lungo termine',
    aquarius: 'segue le proprie idee',
    pisces: 'segue visioni interiori',
  },
  tr: {
    aries: 'ilk içsel dürtüyü takip eder',
    taurus: 'uzun uzun tartar, sonra kararlı kalır',
    gemini: 'seçenekler düşünür, perspektif değiştirir',
    cancer: 'iç ruh hallerini takip eder',
    leo: 'kalbiyle karar verir',
    virgo: 'gerçekleri ve sonuçları kontrol eder',
    libra: 'denge ve adalet gerektirir',
    scorpio: 'sürekli derine iner',
    sagittarius: 'iç anlamı takip eder',
    capricorn: 'uzun vadeli düşünür',
    aquarius: 'kendi fikirlerini takip eder',
    pisces: 'iç vizyonları takip eder',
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
    aries: 'Trust your first impulse with this reading – it often carries the most important message.',
    taurus: 'Let the messages of these cards settle before taking action.',
    gemini: 'View the cards from different angles – each perspective reveals new insights.',
    cancer: 'Notice which card creates the strongest emotional resonance within you.',
    leo: 'Ask yourself: Which card speaks most to your heart? Follow that message.',
    virgo: 'Analyze the details and symbols of each card – concrete guidance lies there.',
    libra: 'Seek balance between the messages – truth lies in harmony.',
    scorpio: 'Go beneath the surface of these cards – the deepest meaning awaits your attention.',
    sagittarius: 'Ask what greater significance these cards hold for your life path.',
    capricorn: 'Consider what long-term steps these cards suggest for you.',
    aquarius: 'Allow yourself to interpret the messages in your own unconventional way.',
    pisces: 'Let your intuition read the images – your inner visions complement the card language.',
  },
  es: {
    aries: 'Confía en tu primer impulso con esta lectura – a menudo lleva el mensaje más importante.',
    taurus: 'Deja que los mensajes de estas cartas se asienten antes de actuar.',
    gemini: 'Mira las cartas desde diferentes ángulos – cada perspectiva revela nuevos insights.',
    cancer: 'Nota qué carta crea la resonancia emocional más fuerte en ti.',
    leo: 'Pregúntate: ¿Qué carta habla más a tu corazón? Sigue ese mensaje.',
    virgo: 'Analiza los detalles y símbolos de cada carta – allí hay guía concreta.',
    libra: 'Busca el equilibrio entre los mensajes – la verdad está en la armonía.',
    scorpio: 'Ve bajo la superficie de estas cartas – el significado más profundo espera tu atención.',
    sagittarius: 'Pregunta qué mayor significado tienen estas cartas para tu camino de vida.',
    capricorn: 'Considera qué pasos a largo plazo sugieren estas cartas para ti.',
    aquarius: 'Permítete interpretar los mensajes a tu manera no convencional.',
    pisces: 'Deja que tu intuición lea las imágenes – tus visiones internas complementan el lenguaje de las cartas.',
  },
  fr: {
    aries: 'Faites confiance à votre première impulsion avec ce tirage – elle porte souvent le message le plus important.',
    taurus: 'Laissez les messages de ces cartes se déposer avant d\'agir.',
    gemini: 'Regardez les cartes sous différents angles – chaque perspective révèle de nouveaux insights.',
    cancer: 'Remarquez quelle carte crée la résonance émotionnelle la plus forte en vous.',
    leo: 'Demandez-vous : Quelle carte parle le plus à votre cœur ? Suivez ce message.',
    virgo: 'Analysez les détails et symboles de chaque carte – des conseils concrets s\'y trouvent.',
    libra: 'Cherchez l\'équilibre entre les messages – la vérité réside dans l\'harmonie.',
    scorpio: 'Allez sous la surface de ces cartes – le sens le plus profond attend votre attention.',
    sagittarius: 'Demandez quelle signification plus grande ces cartes ont pour votre chemin de vie.',
    capricorn: 'Considérez quelles étapes à long terme ces cartes suggèrent pour vous.',
    aquarius: 'Permettez-vous d\'interpréter les messages à votre façon non conventionnelle.',
    pisces: 'Laissez votre intuition lire les images – vos visions intérieures complètent le langage des cartes.',
  },
  it: {
    aries: 'Fidati del tuo primo impulso con questa lettura – spesso porta il messaggio più importante.',
    taurus: 'Lascia che i messaggi di queste carte si depositino prima di agire.',
    gemini: 'Guarda le carte da diverse angolazioni – ogni prospettiva rivela nuovi insight.',
    cancer: 'Nota quale carta crea la risonanza emotiva più forte in te.',
    leo: 'Chiediti: Quale carta parla di più al tuo cuore? Segui quel messaggio.',
    virgo: 'Analizza i dettagli e i simboli di ogni carta – lì si trova una guida concreta.',
    libra: 'Cerca l\'equilibrio tra i messaggi – la verità sta nell\'armonia.',
    scorpio: 'Vai sotto la superficie di queste carte – il significato più profondo attende la tua attenzione.',
    sagittarius: 'Chiediti quale significato più grande hanno queste carte per il tuo percorso di vita.',
    capricorn: 'Considera quali passi a lungo termine queste carte suggeriscono per te.',
    aquarius: 'Permettiti di interpretare i messaggi a modo tuo, non convenzionale.',
    pisces: 'Lascia che la tua intuizione legga le immagini – le tue visioni interiori completano il linguaggio delle carte.',
  },
  tr: {
    aries: 'Bu yorumda ilk dürtüne güven – genellikle en önemli mesajı taşır.',
    taurus: 'Harekete geçmeden önce bu kartların mesajlarının oturmasını bekle.',
    gemini: 'Kartlara farklı açılardan bak – her bakış açısı yeni içgörüler ortaya çıkarır.',
    cancer: 'Hangi kartın sende en güçlü duygusal rezonansı yarattığına dikkat et.',
    leo: 'Kendine sor: Hangi kart kalbine en çok konuşuyor? O mesajı takip et.',
    virgo: 'Her kartın detaylarını ve sembollerini analiz et – somut rehberlik orada yatıyor.',
    libra: 'Mesajlar arasında denge ara – gerçek uyumda yatar.',
    scorpio: 'Bu kartların yüzeyinin altına in – en derin anlam dikkatini bekliyor.',
    sagittarius: 'Bu kartların hayat yolun için ne anlama geldiğini sor.',
    capricorn: 'Bu kartların senin için hangi uzun vadeli adımları önerdiğini düşün.',
    aquarius: 'Mesajları kendi alışılmadık şeklinle yorumlamana izin ver.',
    pisces: 'Sezginin görüntüleri okumasına izin ver – iç vizyonların kart dilini tamamlar.',
  },
};

// Perspective-specific labels
const perspectiveLabels: Record<string, Record<PerspectiveType, string>> = {
  de: { current: 'Momentaufnahme', nextWeeks: '3-Wochen-Perspektive', nextStep: 'Dein Wachstumspfad' },
  en: { current: 'Current Snapshot', nextWeeks: '3-Week Perspective', nextStep: 'Your Growth Path' },
  es: { current: 'Instantánea Actual', nextWeeks: 'Perspectiva de 3 Semanas', nextStep: 'Tu Camino de Crecimiento' },
  fr: { current: 'Instantané Actuel', nextWeeks: 'Perspective de 3 Semaines', nextStep: 'Votre Chemin de Croissance' },
  it: { current: 'Istantanea Attuale', nextWeeks: 'Prospettiva di 3 Settimane', nextStep: 'Il Tuo Percorso di Crescita' },
  tr: { current: 'Mevcut Anlık Görünüm', nextWeeks: '3 Haftalık Perspektif', nextStep: 'Büyüme Yolunuz' },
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
        'In den ersten Wochen lädt {card1} dich ein, {action1}. Die Energie von {energy1} begleitet dich auf diesem Weg.',
        'Die kommenden Wochen beginnen unter dem Zeichen von {card1}. Ein sanfter Ruf zu {action1} erklingt, getragen von {energy1}.',
        '{card1} eröffnet einen Pfad: Was geschieht, wenn du dich {action1} öffnest? {energy1} bietet Raum für Entdeckung.',
        'Der Mond der kommenden Zeit trägt das Siegel von {card1}. Eine astrale Melodie ruft zu {action1}, während {energy1} wie Sternenstaub deine Schritte begleitet.'
      ],
      'month2.template': [
        'Die zweite Phase bringt mit {card2} eine Zeit der {energy2}. Konzentriere dich auf {focus2} und nutze {keywords2}.',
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
        'Dein Wachstumspfad beginnt mit {card1}. {action1} ist die erste Einladung, {energy1} der Begleiter auf dieser Reise.',
        '{card1} stellt die erste Frage deiner Entwicklung: Was bedeutet es, {action1}? In {energy1} liegt ein Samen der Möglichkeit.',
        'Das kosmische Rad dreht sich zu {card1}. Ein mystisches Portal öffnet sich für {action1}, während {energy1} wie Alchemie deine Seele transformiert.'
      ],
      'month2.template': [
        'Im nächsten Schritt unterstützt {card2} dich mit {energy2}. {focus2} wird zum Katalysator deines Wachstums.',
        'Der zweite Schritt enthüllt {card2} als Begleiter. {energy2} nährt dein Werden, während {focus2} den Weg erhellt.',
        '{card2} vertieft die Reise: {energy2} ist mehr als Energie – es ist Einladung. Was entsteht, wenn du {focus2} erlaubst?',
        'Im Labyrinth der Entwicklung führt {card2} als leuchtende Fackel. {energy2} wirkt wie ein Zauber der Verwandlung, während {focus2} zum heiligen Gral deiner Reise wird.'
      ],
      'month3.template': [
        'Die {card3}-Energie bringt {energy3} als Ziel. {focus3} zeigt dein Potenzial für diesen Entwicklungsschritt.',
        'Mit {card3} nähert sich der Zyklus der Reife. {energy3} verdichtet sich, und {focus3} offenbart dein innerstes Potenzial.',
        '{card3} vollendet diesen Bogen der Entwicklung. In {energy3} liegt eine Verheißung. {focus3} ist keine Antwort, sondern ein Horizont.',
        'Am Ende des Spiralpfades wartet {card3} als leuchtender Kristall. {energy3} manifestiert sich als kosmisches Geschenk, während {focus3} die Krone deiner spirituellen Reise wird.'
      ],
    },
  },
  en: {
    current: {
      'month1.template': [
        'Right now, {card1} shows the energy of {energy1}. Here and now, the focus is on {focus1}. {keywords1} reflect your current situation.',
        'The energy of {card1} flows through this moment with {energy1}. In the present, {focus1} calls for your attention, while {keywords1} illuminate your situation.',
        '{card1} opens a space for contemplation: {energy1} is present. What does {focus1} mean to you in this moment? {keywords1} offer a mirror.',
        'In the celestial dance, {card1} descends – a cosmic message of {energy1}. The universe whispers of {focus1}, while {keywords1} shine like shooting stars upon your path.'
      ],
      'month2.template': [
        'The second aspect – {card2} – illuminates {focus2}. The energy of {energy2} shapes your present state.',
        'With {card2}, {energy2} unfolds as a second facet. Gazing upon {focus2} deepens understanding of your current path.',
        '{card2} invites reflection on {focus2}. How does {energy2} show up in your life? A quiet moment of recognition.',
        'Like a second moon in the heavens, {card2} reveals hidden truths. {energy2} pulses through the veils, while {focus2} awakens like an ancient secret.'
      ],
      'month3.template': [
        'As a third impulse, {card3} brings {energy3}. {focus3} shows what deserves special attention in this snapshot.',
        'The message of {card3} weaves {energy3} into the greater picture. {focus3} crystallizes as an essential aspect.',
        '{card3} completes the circle with {energy3}. In the stillness of contemplation, {focus3} reveals itself as an invitation to inner seeing.',
        'On the horizon of time, {card3} appears as a radiant star. {energy3} flows like sacred nectar, while {focus3} invites the soul to dance.'
      ],
    },
    nextWeeks: {
      'month1.template': [
        'In the first weeks, {card1} invites you to {action1}. The energy of {energy1} accompanies you on this path.',
        'The coming weeks begin under the sign of {card1}. A gentle call to {action1} echoes, carried by {energy1}.',
        '{card1} opens a path: What happens when you open to {action1}? {energy1} offers space for discovery.',
        'The moon of coming times bears the seal of {card1}. An astral melody calls to {action1}, while {energy1} accompanies your steps like stardust.'
      ],
      'month2.template': [
        'The second phase brings with {card2} a time of {energy2}. Focus on {focus2} and use {keywords2}.',
        '{card2} unfolds its power in the middle of these weeks. {energy2} permeates the days, while {focus2} becomes your compass. {keywords2} point subtle ways.',
        'In the middle of this time, {card2} asks: What does {energy2} mean for your becoming? {focus2} and {keywords2} are gentle guides.',
        'At the heart of the cycle, {card2} dances with the planets. {energy2} weaves like moonlight through {focus2}, while {keywords2} glow like ancient runes.'
      ],
      'month3.template': [
        'At the end of these weeks, {card3} shows {energy3}. {focus3} will gain importance.',
        'The weeks flow into the wisdom of {card3}. {energy3} ripens, and {focus3} emerges more clearly.',
        '{card3} closes this cycle with a quiet question: How do you wish to carry {energy3} within you? {focus3} awaits your answer.',
        'The stars realign under the sign of {card3}. {energy3} streams like cosmic blessing, while {focus3} shines as a sacred promise in the firmament.'
      ],
    },
    nextStep: {
      'month1.template': [
        'The first development impulse from {card1} shows: {action1}. The energy of {energy1} points the way to unfolding.',
        'Your growth path begins with {card1}. {action1} is the first invitation, {energy1} the companion on this journey.',
        '{card1} poses the first question of your development: What does it mean to {action1}? In {energy1} lies a seed of possibility.',
        'The cosmic wheel turns to {card1}. A mystical portal opens for {action1}, while {energy1} transforms your soul like alchemy.'
      ],
      'month2.template': [
        'In the next step, {card2} supports you with {energy2}. {focus2} becomes the catalyst for your growth.',
        'The second step reveals {card2} as a companion. {energy2} nourishes your becoming, while {focus2} illuminates the way.',
        '{card2} deepens the journey: {energy2} is more than energy – it is invitation. What emerges when you allow {focus2}?',
        'In the labyrinth of development, {card2} leads as a luminous torch. {energy2} works like a spell of transformation, while {focus2} becomes the holy grail of your journey.'
      ],
      'month3.template': [
        'The {card3} energy brings {energy3} as the goal. {focus3} shows your potential for this development step.',
        'With {card3}, the cycle approaches maturity. {energy3} condenses, and {focus3} reveals your innermost potential.',
        '{card3} completes this arc of development. In {energy3} lies a promise. {focus3} is not an answer, but a horizon.',
        'At the end of the spiral path, {card3} awaits as a radiant crystal. {energy3} manifests as a cosmic gift, while {focus3} becomes the crown of your spiritual journey.'
      ],
    },
  },
  es: {
    current: {
      'month1.template': [
        'En este momento, {card1} muestra la energía de {energy1}. Aquí y ahora, el enfoque está en {focus1}. {keywords1} reflejan tu situación actual.',
        'La energía de {card1} fluye a través de este momento con {energy1}. En el presente, {focus1} llama tu atención, mientras {keywords1} iluminan tu situación.',
        '{card1} abre un espacio de contemplación: {energy1} está presente. ¿Qué significa {focus1} para ti en este momento? {keywords1} ofrecen un espejo.',
        'En la danza celestial, {card1} desciende – un mensaje cósmico de {energy1}. El universo susurra sobre {focus1}, mientras {keywords1} brillan como estrellas fugaces en tu camino.'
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
        '{card1} abre un camino: ¿Qué sucede cuando te abres a {action1}? {energy1} ofrece espacio para el descubrimiento.',
        'La luna del tiempo venidero lleva el sello de {card1}. Una melodía astral llama a {action1}, mientras {energy1} acompaña tus pasos como polvo de estrellas.'
      ],
      'month2.template': [
        'La segunda fase trae con {card2} un tiempo de {energy2}. Enfócate en {focus2} y usa {keywords2}.',
        '{card2} despliega su poder en medio de estas semanas. {energy2} impregna los días, mientras {focus2} se convierte en tu brújula. {keywords2} señalan caminos sutiles.',
        'En medio de este tiempo, {card2} pregunta: ¿Qué significa {energy2} para tu devenir? {focus2} y {keywords2} son guías suaves.',
        'En el corazón del ciclo, {card2} danza con los planetas. {energy2} se teje como luz de luna a través de {focus2}, mientras {keywords2} brillan como runas antiguas.'
      ],
      'month3.template': [
        'Al final de estas semanas, {card3} muestra {energy3}. {focus3} ganará importancia.',
        'Las semanas fluyen hacia la sabiduría de {card3}. {energy3} madura, y {focus3} emerge más claramente.',
        '{card3} cierra este ciclo con una pregunta silenciosa: ¿Cómo deseas llevar {energy3} dentro de ti? {focus3} espera tu respuesta.',
        'Las estrellas se realinean bajo el signo de {card3}. {energy3} fluye como bendición cósmica, mientras {focus3} brilla como promesa sagrada en el firmamento.'
      ],
    },
    nextStep: {
      'month1.template': [
        'El primer impulso de desarrollo de {card1} muestra: {action1}. La energía de {energy1} señala el camino hacia el despliegue.',
        'Tu camino de crecimiento comienza con {card1}. {action1} es la primera invitación, {energy1} el compañero en este viaje.',
        '{card1} plantea la primera pregunta de tu desarrollo: ¿Qué significa {action1}? En {energy1} yace una semilla de posibilidad.',
        'La rueda cósmica gira hacia {card1}. Un portal místico se abre para {action1}, mientras {energy1} transforma tu alma como alquimia.'
      ],
      'month2.template': [
        'En el siguiente paso, {card2} te apoya con {energy2}. {focus2} se convierte en el catalizador de tu crecimiento.',
        'El segundo paso revela a {card2} como compañero. {energy2} nutre tu devenir, mientras {focus2} ilumina el camino.',
        '{card2} profundiza el viaje: {energy2} es más que energía – es invitación. ¿Qué emerge cuando permites {focus2}?',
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
        'En ce moment, {card1} montre l\'énergie de {energy1}. Ici et maintenant, le focus est sur {focus1}. {keywords1} reflètent ta situation actuelle.',
        'L\'énergie de {card1} traverse ce moment avec {energy1}. Dans le présent, {focus1} appelle ton attention, tandis que {keywords1} éclairent ta situation.',
        '{card1} ouvre un espace de contemplation : {energy1} est présent. Que signifie {focus1} pour toi en ce moment ? {keywords1} offrent un miroir.',
        'Dans la danse céleste, {card1} descend – un message cosmique de {energy1}. L\'univers murmure sur {focus1}, tandis que {keywords1} brillent comme des étoiles filantes sur ton chemin.'
      ],
      'month2.template': [
        'Le deuxième aspect – {card2} – éclaire {focus2}. L\'énergie de {energy2} façonne ton état présent.',
        'Avec {card2}, {energy2} se déploie comme une seconde facette. Le regard sur {focus2} approfondit la compréhension de ton chemin actuel.',
        '{card2} invite à la réflexion sur {focus2}. Comment {energy2} se manifeste-t-il dans ta vie ? Un moment calme de reconnaissance.',
        'Comme une deuxième lune dans le ciel, {card2} révèle des vérités cachées. {energy2} pulse à travers les voiles, tandis que {focus2} s\'éveille comme un ancien secret.'
      ],
      'month3.template': [
        'Comme troisième impulsion, {card3} apporte {energy3}. {focus3} montre ce qui mérite une attention particulière dans cet instantané.',
        'Le message de {card3} tisse {energy3} dans l\'ensemble. {focus3} se cristallise comme un aspect essentiel.',
        '{card3} complète le cercle avec {energy3}. Dans le silence de la contemplation, {focus3} se révèle comme une invitation à la vision intérieure.',
        'À l\'horizon du temps, {card3} apparaît comme une étoile rayonnante. {energy3} coule comme nectar sacré, tandis que {focus3} invite l\'âme à danser.'
      ],
    },
    nextWeeks: {
      'month1.template': [
        'Dans les premières semaines, {card1} t\'invite à {action1}. L\'énergie de {energy1} t\'accompagne sur ce chemin.',
        'Les semaines à venir commencent sous le signe de {card1}. Un appel doux à {action1} résonne, porté par {energy1}.',
        '{card1} ouvre un chemin : Que se passe-t-il quand tu t\'ouvres à {action1} ? {energy1} offre un espace de découverte.',
        'La lune des temps à venir porte le sceau de {card1}. Une mélodie astrale appelle à {action1}, tandis que {energy1} accompagne tes pas comme poussière d\'étoiles.'
      ],
      'month2.template': [
        'La deuxième phase apporte avec {card2} un temps de {energy2}. Concentre-toi sur {focus2} et utilise {keywords2}.',
        '{card2} déploie son pouvoir au milieu de ces semaines. {energy2} imprègne les jours, tandis que {focus2} devient ta boussole. {keywords2} indiquent des voies subtiles.',
        'Au milieu de ce temps, {card2} demande : Que signifie {energy2} pour ton devenir ? {focus2} et {keywords2} sont des guides doux.',
        'Au cœur du cycle, {card2} danse avec les planètes. {energy2} se tisse comme clair de lune à travers {focus2}, tandis que {keywords2} brillent comme d\'anciennes runes.'
      ],
      'month3.template': [
        'À la fin de ces semaines, {card3} montre {energy3}. {focus3} gagnera en importance.',
        'Les semaines coulent vers la sagesse de {card3}. {energy3} mûrit, et {focus3} émerge plus clairement.',
        '{card3} ferme ce cycle avec une question silencieuse : Comment souhaites-tu porter {energy3} en toi ? {focus3} attend ta réponse.',
        'Les étoiles se réalignent sous le signe de {card3}. {energy3} coule comme bénédiction cosmique, tandis que {focus3} brille comme promesse sacrée au firmament.'
      ],
    },
    nextStep: {
      'month1.template': [
        'La première impulsion de développement de {card1} montre : {action1}. L\'énergie de {energy1} indique le chemin vers l\'épanouissement.',
        'Ton chemin de croissance commence avec {card1}. {action1} est la première invitation, {energy1} le compagnon de ce voyage.',
        '{card1} pose la première question de ton développement : Que signifie {action1} ? Dans {energy1} repose une graine de possibilité.',
        'La roue cosmique tourne vers {card1}. Un portail mystique s\'ouvre pour {action1}, tandis que {energy1} transforme ton âme comme l\'alchimie.'
      ],
      'month2.template': [
        'Dans la prochaine étape, {card2} te soutient avec {energy2}. {focus2} devient le catalyseur de ta croissance.',
        'La deuxième étape révèle {card2} comme compagnon. {energy2} nourrit ton devenir, tandis que {focus2} éclaire le chemin.',
        '{card2} approfondit le voyage : {energy2} est plus qu\'énergie – c\'est une invitation. Qu\'émerge quand tu permets {focus2} ?',
        'Dans le labyrinthe du développement, {card2} guide comme torche lumineuse. {energy2} agit comme sortilège de transformation, tandis que {focus2} devient le saint graal de ton voyage.'
      ],
      'month3.template': [
        'L\'énergie de {card3} apporte {energy3} comme objectif. {focus3} montre ton potentiel pour cette étape de développement.',
        'Avec {card3}, le cycle approche de la maturité. {energy3} se condense, et {focus3} révèle ton potentiel le plus intime.',
        '{card3} complète cet arc de développement. Dans {energy3} repose une promesse. {focus3} n\'est pas une réponse, mais un horizon.',
        'Au bout du sentier spiral, {card3} attend comme cristal rayonnant. {energy3} se manifeste comme cadeau cosmique, tandis que {focus3} devient la couronne de ton voyage spirituel.'
      ],
    },
  },
  it: {
    current: {
      'month1.template': [
        'In questo momento, {card1} mostra l\'energia di {energy1}. Qui e ora, il focus è su {focus1}. {keywords1} riflettono la tua situazione attuale.',
        'L\'energia di {card1} scorre attraverso questo momento con {energy1}. Nel presente, {focus1} chiama la tua attenzione, mentre {keywords1} illuminano la tua situazione.',
        '{card1} apre uno spazio di contemplazione: {energy1} è presente. Cosa significa {focus1} per te in questo momento? {keywords1} offrono uno specchio.',
        'Nella danza celeste, {card1} discende – un messaggio cosmico di {energy1}. L\'universo sussurra di {focus1}, mentre {keywords1} brillano come stelle cadenti sul tuo cammino.'
      ],
      'month2.template': [
        'Il secondo aspetto – {card2} – illumina {focus2}. L\'energia di {energy2} plasma il tuo stato presente.',
        'Con {card2}, {energy2} si dispiega come una seconda sfaccettatura. Lo sguardo su {focus2} approfondisce la comprensione del tuo percorso attuale.',
        '{card2} invita alla riflessione su {focus2}. Come si manifesta {energy2} nella tua vita? Un momento tranquillo di riconoscimento.',
        'Come una seconda luna nel cielo, {card2} rivela verità nascoste. {energy2} pulsa attraverso i veli, mentre {focus2} si risveglia come un antico segreto.'
      ],
      'month3.template': [
        'Come terzo impulso, {card3} porta {energy3}. {focus3} mostra ciò che merita attenzione speciale in questa istantanea.',
        'Il messaggio di {card3} intreccia {energy3} nel quadro generale. {focus3} si cristallizza come aspetto essenziale.',
        '{card3} completa il cerchio con {energy3}. Nel silenzio della contemplazione, {focus3} si rivela come invito alla visione interiore.',
        'All\'orizzonte del tempo, {card3} appare come stella radiante. {energy3} fluisce come nettare sacro, mentre {focus3} invita l\'anima a danzare.'
      ],
    },
    nextWeeks: {
      'month1.template': [
        'Nelle prime settimane, {card1} ti invita a {action1}. L\'energia di {energy1} ti accompagna su questo percorso.',
        'Le prossime settimane iniziano sotto il segno di {card1}. Una dolce chiamata a {action1} risuona, portata da {energy1}.',
        '{card1} apre un cammino: Cosa succede quando ti apri a {action1}? {energy1} offre spazio per la scoperta.',
        'La luna dei tempi a venire porta il sigillo di {card1}. Una melodia astrale chiama a {action1}, mentre {energy1} accompagna i tuoi passi come polvere di stelle.'
      ],
      'month2.template': [
        'La seconda fase porta con {card2} un tempo di {energy2}. Concentrati su {focus2} e usa {keywords2}.',
        '{card2} dispiega il suo potere nel mezzo di queste settimane. {energy2} permea i giorni, mentre {focus2} diventa la tua bussola. {keywords2} indicano vie sottili.',
        'Nel mezzo di questo tempo, {card2} chiede: Cosa significa {energy2} per il tuo divenire? {focus2} e {keywords2} sono guide gentili.',
        'Nel cuore del ciclo, {card2} danza con i pianeti. {energy2} si intreccia come luce lunare attraverso {focus2}, mentre {keywords2} brillano come antiche rune.'
      ],
      'month3.template': [
        'Alla fine di queste settimane, {card3} mostra {energy3}. {focus3} acquisirà importanza.',
        'Le settimane fluiscono verso la saggezza di {card3}. {energy3} matura, e {focus3} emerge più chiaramente.',
        '{card3} chiude questo ciclo con una domanda silenziosa: Come desideri portare {energy3} dentro di te? {focus3} attende la tua risposta.',
        'Le stelle si riallineano sotto il segno di {card3}. {energy3} fluisce come benedizione cosmica, mentre {focus3} risplende come promessa sacra nel firmamento.'
      ],
    },
    nextStep: {
      'month1.template': [
        'Il primo impulso di sviluppo da {card1} mostra: {action1}. L\'energia di {energy1} indica la via verso lo sviluppo.',
        'Il tuo percorso di crescita inizia con {card1}. {action1} è il primo invito, {energy1} il compagno di questo viaggio.',
        '{card1} pone la prima domanda del tuo sviluppo: Cosa significa {action1}? In {energy1} giace un seme di possibilità.',
        'La ruota cosmica gira verso {card1}. Un portale mistico si apre per {action1}, mentre {energy1} trasforma la tua anima come alchimia.'
      ],
      'month2.template': [
        'Nel prossimo passo, {card2} ti supporta con {energy2}. {focus2} diventa il catalizzatore della tua crescita.',
        'Il secondo passo rivela {card2} come compagno. {energy2} nutre il tuo divenire, mentre {focus2} illumina la via.',
        '{card2} approfondisce il viaggio: {energy2} è più che energia – è invito. Cosa emerge quando permetti {focus2}?',
        'Nel labirinto dello sviluppo, {card2} guida come fiaccola luminosa. {energy2} agisce come incantesimo di trasformazione, mentre {focus2} diventa il santo graal del tuo viaggio.'
      ],
      'month3.template': [
        'L\'energia di {card3} porta {energy3} come obiettivo. {focus3} mostra il tuo potenziale per questo passo di sviluppo.',
        'Con {card3}, il ciclo si avvicina alla maturità. {energy3} si condensa, e {focus3} rivela il tuo potenziale più intimo.',
        '{card3} completa questo arco di sviluppo. In {energy3} giace una promessa. {focus3} non è una risposta, ma un orizzonte.',
        'Alla fine del sentiero a spirale, {card3} attende come cristallo radiante. {energy3} si manifesta come dono cosmico, mentre {focus3} diventa la corona del tuo viaggio spirituale.'
      ],
    },
  },
  tr: {
    current: {
      'month1.template': [
        'Şu anda, {card1} {energy1} enerjisini gösteriyor. Burada ve şimdi, odak {focus1} üzerinde. {keywords1} mevcut durumunu yansıtıyor.',
        '{card1} enerjisi bu anı {energy1} ile dolduruyor. Şimdiki zamanda {focus1} dikkatini çekiyor, {keywords1} durumunu aydınlatıyor.',
        '{card1} bir düşünce alanı açıyor: {energy1} mevcut. Bu anda {focus1} senin için ne anlama geliyor? {keywords1} bir ayna sunuyor.',
        'Göksel dansta {card1} iniyor – {energy1} kozmik bir mesaj. Evren {focus1} hakkında fısıldıyor, {keywords1} yolunda kayan yıldızlar gibi parlıyor.'
      ],
      'month2.template': [
        'İkinci yön – {card2} – {focus2} aydınlatıyor. {energy2} enerjisi şimdiki durumunu şekillendiriyor.',
        '{card2} ile {energy2} ikinci bir yüz olarak açılıyor. {focus2} bakışı mevcut yolunun anlaşılmasını derinleştiriyor.',
        '{card2} {focus2} üzerine düşünmeye davet ediyor. {energy2} hayatında nasıl görünüyor? Sessiz bir tanıma anı.',
        'Gökyüzündeki ikinci bir ay gibi, {card2} gizli gerçekleri ortaya koyuyor. {energy2} perdeler arasında atıyor, {focus2} kadim bir sır gibi uyanıyor.'
      ],
      'month3.template': [
        'Üçüncü dürtü olarak, {card3} {energy3} getiriyor. {focus3} bu anlık görünümde özel dikkat hak eden şeyi gösteriyor.',
        '{card3} mesajı {energy3} büyük resme dokuyor. {focus3} temel bir yön olarak kristalleşiyor.',
        '{card3} çemberi {energy3} ile tamamlıyor. Düşüncenin sessizliğinde, {focus3} iç görüşe davet olarak kendini gösteriyor.',
        'Zamanın ufkunda {card3} parlayan bir yıldız olarak beliriyor. {energy3} kutsal nektar gibi akıyor, {focus3} ruhu dansa davet ediyor.'
      ],
    },
    nextWeeks: {
      'month1.template': [
        'İlk haftalarda, {card1} seni {action1} için davet ediyor. {energy1} enerjisi bu yolda sana eşlik ediyor.',
        'Gelecek haftalar {card1} işareti altında başlıyor. {action1} yumuşak bir çağrı yankılanıyor, {energy1} tarafından taşınıyor.',
        '{card1} bir yol açıyor: {action1} açıldığında ne olur? {energy1} keşif için alan sunuyor.',
        'Gelecek zamanların ayı {card1} mührünü taşıyor. Astral bir melodi {action1} çağırıyor, {energy1} adımlarına yıldız tozu gibi eşlik ediyor.'
      ],
      'month2.template': [
        'İkinci aşama {card2} ile {energy2} zamanı getiriyor. {focus2} üzerine odaklan ve {keywords2} kullan.',
        '{card2} bu haftaların ortasında gücünü gösteriyor. {energy2} günleri kaplıyor, {focus2} pusulan oluyor. {keywords2} ince yollar işaret ediyor.',
        'Bu zamanın ortasında, {card2} soruyor: {energy2} oluşumun için ne anlama geliyor? {focus2} ve {keywords2} nazik rehberler.',
        'Döngünün kalbinde {card2} gezegenlerle dans ediyor. {energy2} ay ışığı gibi {focus2} boyunca örülüyor, {keywords2} kadim runlar gibi parlıyor.'
      ],
      'month3.template': [
        'Bu haftaların sonunda, {card3} {energy3} gösteriyor. {focus3} önem kazanacak.',
        'Haftalar {card3} bilgeliğine akıyor. {energy3} olgunlaşıyor ve {focus3} daha net ortaya çıkıyor.',
        '{card3} bu döngüyü sessiz bir soruyla kapatıyor: {energy3} içinde nasıl taşımak istersin? {focus3} cevabını bekliyor.',
        'Yıldızlar {card3} işareti altında yeniden hizalanıyor. {energy3} kozmik bereket gibi akıyor, {focus3} gökyüzünde kutsal bir vaat olarak parlıyor.'
      ],
    },
    nextStep: {
      'month1.template': [
        '{card1}\'den ilk gelişim dürtüsü şunu gösteriyor: {action1}. {energy1} enerjisi açılma yolunu işaret ediyor.',
        'Büyüme yolun {card1} ile başlıyor. {action1} ilk davet, {energy1} bu yolculuğun yoldaşı.',
        '{card1} gelişiminin ilk sorusunu soruyor: {action1} ne anlama geliyor? {energy1} bir olasılık tohumu barındırıyor.',
        'Kozmik çark {card1}\'e dönüyor. {action1} için mistik bir portal açılıyor, {energy1} simya gibi ruhunu dönüştürüyor.'
      ],
      'month2.template': [
        'Sonraki adımda, {card2} seni {energy2} ile destekliyor. {focus2} büyümenin katalizörü oluyor.',
        'İkinci adım {card2} yoldaş olarak ortaya çıkıyor. {energy2} oluşumunu besliyor, {focus2} yolu aydınlatıyor.',
        '{card2} yolculuğu derinleştiriyor: {energy2} enerjiden fazlası – bir davet. {focus2} izin verdiğinde ne ortaya çıkıyor?',
        'Gelişim labirentinde {card2} parlak bir meşale olarak yol gösteriyor. {energy2} dönüşüm büyüsü gibi çalışıyor, {focus2} yolculuğunun kutsal kasesi oluyor.'
      ],
      'month3.template': [
        '{card3} enerjisi hedef olarak {energy3} getiriyor. {focus3} bu gelişim adımı için potansiyelini gösteriyor.',
        '{card3} ile döngü olgunluğa yaklaşıyor. {energy3} yoğunlaşıyor ve {focus3} en içteki potansiyelini ortaya koyuyor.',
        '{card3} bu gelişim yayını tamamlıyor. {energy3} bir vaat barındırıyor. {focus3} bir cevap değil, bir ufuk.',
        'Spiral yolun sonunda {card3} parlayan bir kristal olarak bekliyor. {energy3} kozmik bir hediye olarak tezahür ediyor, {focus3} ruhani yolculuğunun tacı oluyor.'
      ],
    },
  },
};

// Translation mappings for action recommendations with 4 variants: Direct, Flowing, Reflective, Mystical
const actionTranslations: Record<string, Record<string, string[]>> = {
  de: {
    'action1.title': ['Reflexion & {keyword}', 'Innenschau & {keyword}', 'Betrachtung & {keyword}', 'Seelenspiegel & {keyword}'],
    'action1.text': [
      'Als {zodiacName} {decisionStyle} – nutze diese Stärke bei {focus1}. Die {card1}-Energie empfiehlt dir, täglich 10 Minuten für Reflexion zu reservieren.',
      'Deine Art als {zodiacName} – {decisionStyle} – ist jetzt wertvoll. {card1} lädt zu {focus1} ein. Gönne dir täglich einen stillen Moment der Innenschau.',
      'Als {zodiacName} hast du die Gabe: {decisionStyle}. {card1} und {focus1} weisen auf innere Arbeit hin. Was entdeckst du in der Stille?',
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
      'Die {card3}-Botschaft verbindet sich mit deiner Art als {zodiacName}: {decisionStyle}. Unternimm einen konkreten Schritt in Richtung {focus3}.',
      '{card3} und deine {zodiacName}-Energie – {decisionStyle} – weisen auf Bewegung hin. Ein kleiner Schritt Richtung {focus3} kann viel verändern.',
      'Dein Wesen als {zodiacName}: {decisionStyle}. Mit {card3} wird {focus3} zur Einladung. Welcher kleine Schritt fühlt sich richtig an?',
      'Die kosmische Spirale ruft dich, {zodiacName}-Seele, auf den Pfad der Manifestation. {card3} ist dein Talisman für {focus3}. Jeder Schritt, den du gehst, hallt durch die Dimensionen – das Universum antwortet auf Bewegung mit Wundern.'
    ],
    'action1.text.noZodiac': [
      'Die {card1}-Energie empfiehlt dir, täglich 10 Minuten für {focus1} zu reservieren. Journaling über {keywords1} kann helfen, die tieferen Botschaften zu integrieren.',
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
      'Die {card3}-Botschaft ermutigt dich, einen konkreten Schritt in Richtung {focus3} zu unternehmen. Beginne klein mit {action3}.',
      '{card3} zeigt auf {focus3}. Ein kleiner Schritt – {action3} – kann den Anfang machen.',
      'Mit {card3} wird {focus3} greifbar. Was wäre ein erster, sanfter Schritt in Richtung {action3}?',
      'Der kosmische Tanz von {card3} zeigt dir den Weg zu {focus3}. Wie ein Alchemist, der Blei in Gold verwandelt, wird dein erster Schritt in Richtung {action3} zum Katalysator einer tiefen Verwandlung.'
    ],
  },
  en: {
    'action1.title': ['Reflection & {keyword}', 'Inner Work & {keyword}', 'Contemplation & {keyword}', 'Soul Mirror & {keyword}'],
    'action1.text': [
      'As a {zodiacName}, you {decisionStyle} – use this strength for {focus1}. The {card1} energy recommends reserving 10 minutes daily for reflection.',
      'Your nature as a {zodiacName} – {decisionStyle} – is valuable now. {card1} invites you to {focus1}. Gift yourself a quiet moment of inner seeing daily.',
      'As a {zodiacName}, you have the gift of {decisionStyle}. {card1} and {focus1} point to inner work. What do you discover in stillness?',
      'The stars whisper to your {zodiacName} soul: {decisionStyle}. {card1} opens a cosmic portal to {focus1}. In the sacred space of silence, your inner wisdom awakens like moonlight on a still lake.'
    ],
    'action2.title': ['Communication & {keyword}', 'Exchange & {keyword}', 'Dialogue & {keyword}', 'Soul Bridge & {keyword}'],
    'action2.text': [
      'Your inner compass as a {zodiacName} shows the way: you {decisionStyle}. Based on {card2}, an open conversation about {energy2} is appropriate.',
      'With your {zodiacName} nature – {decisionStyle} – you find access. {card2} encourages exchange about {energy2}.',
      'As a {zodiacName}, you sense: {decisionStyle}. {card2} opens space for dialogue about {energy2}. Whom would you like to confide in?',
      'The universe weaves invisible threads between you as a {zodiacName} and kindred souls. {card2} reveals: {energy2} seeks resonance. Let your words fall like stardust – those who are ready will receive them.'
    ],
    'action3.title': ['Action & {keyword}', 'Implementation & {keyword}', 'Step & {keyword}', 'Destiny Path & {keyword}'],
    'action3.text': [
      'The {card3} message connects with your nature as a {zodiacName}: you {decisionStyle}. Take a concrete step toward {focus3}.',
      '{card3} and your {zodiacName} energy – {decisionStyle} – point toward movement. A small step toward {focus3} can change much.',
      'Your essence as a {zodiacName}: {decisionStyle}. With {card3}, {focus3} becomes an invitation. What small step feels right?',
      'The cosmic spiral calls you, {zodiacName} soul, onto the path of manifestation. {card3} is your talisman for {focus3}. Every step you take echoes through dimensions – the universe responds to movement with miracles.'
    ],
    'action1.text.noZodiac': [
      'The {card1} energy recommends reserving 10 minutes daily for {focus1}. Journaling about {keywords1} can help integrate the deeper messages.',
      '{card1} invites you to create time for {focus1}. Write about {keywords1} – this deepens insights.',
      'The message of {card1} points to {focus1}. Quiet reflection on {keywords1} opens doors to deeper understanding.',
      'In the sacred temple of your inner being, {card1} awaits with a cosmic message about {focus1}. Write by candlelight about {keywords1} – each word becomes a spell that awakens hidden truths.'
    ],
    'action2.text.noZodiac': [
      'Based on {card2}, an open conversation about {energy2} is appropriate. Share your thoughts on {keywords2} with someone you trust.',
      '{card2} encourages exchange about {energy2}. A conversation about {keywords2} can open new perspectives.',
      'The energy of {card2} flows through {energy2}. To whom could you open about {keywords2}?',
      '{card2} weaves a golden thread through the mystery of {energy2}. The stars whisper: Seek a kindred soul for {keywords2}. Words spoken in trust carry the magic of transformation.'
    ],
    'action3.text.noZodiac': [
      'The {card3} message encourages you to take a concrete step toward {focus3}. Start small by {action3}.',
      '{card3} points toward {focus3}. A small step – {action3} – can be the beginning.',
      'With {card3}, {focus3} becomes tangible. What would be a first, gentle step toward {action3}?',
      'The cosmic dance of {card3} shows you the path to {focus3}. Like an alchemist transforming lead into gold, your first step toward {action3} becomes the catalyst for deep transformation.'
    ],
  },
  es: {
    'action1.title': ['Reflexión y {keyword}', 'Introspección y {keyword}', 'Contemplación y {keyword}', 'Espejo del Alma y {keyword}'],
    'action1.text': [
      'Como {zodiacName}, tú {decisionStyle} – usa esta fortaleza para {focus1}. La energía de {card1} recomienda reservar 10 minutos diarios para reflexión.',
      'Tu naturaleza como {zodiacName} – {decisionStyle} – es valiosa ahora. {card1} te invita a {focus1}. Regálate un momento de visión interior diariamente.',
      'Como {zodiacName}, tienes el don de {decisionStyle}. {card1} y {focus1} señalan trabajo interior. ¿Qué descubres en la quietud?',
      'Las estrellas susurran a tu alma de {zodiacName}: {decisionStyle}. {card1} abre un portal cósmico hacia {focus1}. En el espacio sagrado del silencio, tu sabiduría interior despierta como luz de luna sobre un lago tranquilo.'
    ],
    'action2.title': ['Comunicación y {keyword}', 'Intercambio y {keyword}', 'Diálogo y {keyword}', 'Puente del Alma y {keyword}'],
    'action2.text': [
      'Tu brújula interior como {zodiacName} muestra el camino: {decisionStyle}. Basado en {card2}, una conversación abierta sobre {energy2} es apropiada.',
      'Con tu naturaleza {zodiacName} – {decisionStyle} – encuentras acceso. {card2} anima al intercambio sobre {energy2}.',
      'Como {zodiacName}, sientes: {decisionStyle}. {card2} abre espacio para el diálogo sobre {energy2}. ¿A quién te gustaría confiar?',
      'El universo teje hilos invisibles entre ti como {zodiacName} y las almas afines. {card2} revela: {energy2} busca resonancia. Deja que tus palabras caigan como polvo de estrellas – quienes estén listos las recibirán.'
    ],
    'action3.title': ['Acción y {keyword}', 'Implementación y {keyword}', 'Paso y {keyword}', 'Camino del Destino y {keyword}'],
    'action3.text': [
      'El mensaje de {card3} conecta con tu naturaleza como {zodiacName}: {decisionStyle}. Da un paso concreto hacia {focus3}.',
      '{card3} y tu energía {zodiacName} – {decisionStyle} – señalan movimiento. Un pequeño paso hacia {focus3} puede cambiar mucho.',
      'Tu esencia como {zodiacName}: {decisionStyle}. Con {card3}, {focus3} se convierte en invitación. ¿Qué pequeño paso se siente correcto?',
      'La espiral cósmica te llama, alma de {zodiacName}, al camino de la manifestación. {card3} es tu talismán para {focus3}. Cada paso que das resuena a través de las dimensiones – el universo responde al movimiento con milagros.'
    ],
    'action1.text.noZodiac': [
      'La energía de {card1} recomienda reservar 10 minutos diarios para {focus1}. Escribir sobre {keywords1} puede ayudar a integrar los mensajes.',
      '{card1} te invita a crear tiempo para {focus1}. Escribe sobre {keywords1} – esto profundiza los insights.',
      'El mensaje de {card1} señala hacia {focus1}. La reflexión silenciosa sobre {keywords1} abre puertas a una comprensión más profunda.',
      'En el templo sagrado de tu ser interior, {card1} aguarda con un mensaje cósmico sobre {focus1}. Escribe a la luz de las velas sobre {keywords1} – cada palabra se convierte en un hechizo que despierta verdades ocultas.'
    ],
    'action2.text.noZodiac': [
      'Basado en {card2}, una conversación abierta sobre {energy2} es apropiada. Comparte tus pensamientos sobre {keywords2} con alguien de confianza.',
      '{card2} anima al intercambio sobre {energy2}. Una conversación sobre {keywords2} puede abrir nuevas perspectivas.',
      'La energía de {card2} fluye a través de {energy2}. ¿A quién podrías abrirte sobre {keywords2}?',
      '{card2} teje un hilo dorado a través del misterio de {energy2}. Las estrellas susurran: Busca un alma afín para {keywords2}. Las palabras dichas en confianza llevan la magia de la transformación.'
    ],
    'action3.text.noZodiac': [
      'El mensaje de {card3} te anima a dar un paso concreto hacia {focus3}. Comienza pequeño con {action3}.',
      '{card3} señala hacia {focus3}. Un pequeño paso – {action3} – puede ser el comienzo.',
      'Con {card3}, {focus3} se vuelve tangible. ¿Cuál sería un primer paso suave hacia {action3}?',
      'La danza cósmica de {card3} te muestra el camino hacia {focus3}. Como un alquimista que transforma el plomo en oro, tu primer paso hacia {action3} se convierte en el catalizador de una transformación profunda.'
    ],
  },
  fr: {
    'action1.title': ['Réflexion & {keyword}', 'Introspection & {keyword}', 'Contemplation & {keyword}', 'Miroir de l\'Âme & {keyword}'],
    'action1.text': [
      'En tant que {zodiacName}, tu {decisionStyle} – utilise cette force pour {focus1}. L\'énergie de {card1} recommande de réserver 10 minutes par jour pour la réflexion.',
      'Ta nature de {zodiacName} – {decisionStyle} – est précieuse maintenant. {card1} t\'invite à {focus1}. Offre-toi un moment de vision intérieure quotidien.',
      'En tant que {zodiacName}, tu as le don de {decisionStyle}. {card1} et {focus1} pointent vers le travail intérieur. Que découvres-tu dans le silence ?',
      'Les étoiles murmurent à ton âme de {zodiacName} : {decisionStyle}. {card1} ouvre un portail cosmique vers {focus1}. Dans l\'espace sacré du silence, ta sagesse intérieure s\'éveille comme le clair de lune sur un lac tranquille.'
    ],
    'action2.title': ['Communication & {keyword}', 'Échange & {keyword}', 'Dialogue & {keyword}', 'Pont de l\'Âme & {keyword}'],
    'action2.text': [
      'Ta boussole intérieure en tant que {zodiacName} montre le chemin : tu {decisionStyle}. Basé sur {card2}, une conversation ouverte sur {energy2} est appropriée.',
      'Avec ta nature {zodiacName} – {decisionStyle} – tu trouves l\'accès. {card2} encourage l\'échange sur {energy2}.',
      'En tant que {zodiacName}, tu ressens : {decisionStyle}. {card2} ouvre un espace de dialogue sur {energy2}. À qui aimerais-tu te confier ?',
      'L\'univers tisse des fils invisibles entre toi en tant que {zodiacName} et les âmes sœurs. {card2} révèle : {energy2} cherche la résonance. Laisse tes mots tomber comme de la poussière d\'étoiles – ceux qui sont prêts les recevront.'
    ],
    'action3.title': ['Action & {keyword}', 'Mise en œuvre & {keyword}', 'Étape & {keyword}', 'Chemin du Destin & {keyword}'],
    'action3.text': [
      'Le message de {card3} se connecte à ta nature de {zodiacName} : tu {decisionStyle}. Fais un pas concret vers {focus3}.',
      '{card3} et ton énergie {zodiacName} – {decisionStyle} – pointent vers le mouvement. Un petit pas vers {focus3} peut changer beaucoup.',
      'Ton essence de {zodiacName} : {decisionStyle}. Avec {card3}, {focus3} devient invitation. Quel petit pas te semble juste ?',
      'La spirale cosmique t\'appelle, âme de {zodiacName}, sur le chemin de la manifestation. {card3} est ton talisman pour {focus3}. Chaque pas que tu fais résonne à travers les dimensions – l\'univers répond au mouvement par des miracles.'
    ],
    'action1.text.noZodiac': [
      'L\'énergie de {card1} recommande de réserver 10 minutes par jour pour {focus1}. Écrire sur {keywords1} peut aider à intégrer les messages.',
      '{card1} t\'invite à créer du temps pour {focus1}. Écris sur {keywords1} – cela approfondit les insights.',
      'Le message de {card1} pointe vers {focus1}. La réflexion silencieuse sur {keywords1} ouvre des portes vers une compréhension plus profonde.',
      'Dans le temple sacré de ton être intérieur, {card1} attend avec un message cosmique sur {focus1}. Écris à la lueur des bougies sur {keywords1} – chaque mot devient un sortilège qui éveille des vérités cachées.'
    ],
    'action2.text.noZodiac': [
      'Basé sur {card2}, une conversation ouverte sur {energy2} est appropriée. Partage tes pensées sur {keywords2} avec quelqu\'un de confiance.',
      '{card2} encourage l\'échange sur {energy2}. Une conversation sur {keywords2} peut ouvrir de nouvelles perspectives.',
      'L\'énergie de {card2} coule à travers {energy2}. À qui pourrais-tu t\'ouvrir sur {keywords2} ?',
      '{card2} tisse un fil d\'or à travers le mystère de {energy2}. Les étoiles murmurent : Cherche une âme sœur pour {keywords2}. Les mots prononcés en confiance portent la magie de la transformation.'
    ],
    'action3.text.noZodiac': [
      'Le message de {card3} t\'encourage à faire un pas concret vers {focus3}. Commence petit avec {action3}.',
      '{card3} pointe vers {focus3}. Un petit pas – {action3} – peut être le début.',
      'Avec {card3}, {focus3} devient tangible. Quel serait un premier pas doux vers {action3} ?',
      'La danse cosmique de {card3} te montre le chemin vers {focus3}. Comme un alchimiste transformant le plomb en or, ton premier pas vers {action3} devient le catalyseur d\'une transformation profonde.'
    ],
  },
  it: {
    'action1.title': ['Riflessione & {keyword}', 'Introspezione & {keyword}', 'Contemplazione & {keyword}', 'Specchio dell\'Anima & {keyword}'],
    'action1.text': [
      'Come {zodiacName}, tu {decisionStyle} – usa questa forza per {focus1}. L\'energia di {card1} raccomanda di riservare 10 minuti al giorno per la riflessione.',
      'La tua natura di {zodiacName} – {decisionStyle} – è preziosa ora. {card1} ti invita a {focus1}. Regalati un momento di visione interiore quotidiano.',
      'Come {zodiacName}, hai il dono di {decisionStyle}. {card1} e {focus1} indicano lavoro interiore. Cosa scopri nella quiete?',
      'Le stelle sussurrano alla tua anima di {zodiacName}: {decisionStyle}. {card1} apre un portale cosmico verso {focus1}. Nello spazio sacro del silenzio, la tua saggezza interiore si risveglia come luce lunare su un lago tranquillo.'
    ],
    'action2.title': ['Comunicazione & {keyword}', 'Scambio & {keyword}', 'Dialogo & {keyword}', 'Ponte dell\'Anima & {keyword}'],
    'action2.text': [
      'La tua bussola interiore come {zodiacName} mostra la via : {decisionStyle}. Basato su {card2}, una conversazione aperta su {energy2} è appropriata.',
      'Con la tua natura {zodiacName} – {decisionStyle} – trovi accesso. {card2} incoraggia lo scambio su {energy2}.',
      'Come {zodiacName}, senti: {decisionStyle}. {card2} apre spazio per il dialogo su {energy2}. A chi vorresti confidarti?',
      'L\'universo tesse fili invisibili tra te come {zodiacName} e le anime affini. {card2} rivela: {energy2} cerca risonanza. Lascia che le tue parole cadano come polvere di stelle – chi è pronto le riceverà.'
    ],
    'action3.title': ['Azione & {keyword}', 'Attuazione & {keyword}', 'Passo & {keyword}', 'Sentiero del Destino & {keyword}'],
    'action3.text': [
      'Il messaggio di {card3} si connette alla tua natura di {zodiacName}: {decisionStyle}. Fai un passo concreto verso {focus3}.',
      '{card3} e la tua energia {zodiacName} – {decisionStyle} – indicano movimento. Un piccolo passo verso {focus3} può cambiare molto.',
      'La tua essenza di {zodiacName}: {decisionStyle}. Con {card3}, {focus3} diventa invito. Quale piccolo passo ti sembra giusto?',
      'La spirale cosmica ti chiama, anima di {zodiacName}, sul sentiero della manifestazione. {card3} è il tuo talismano per {focus3}. Ogni passo che fai riecheggia attraverso le dimensioni – l\'universo risponde al movimento con miracoli.'
    ],
    'action1.text.noZodiac': [
      'L\'energia di {card1} raccomanda di riservare 10 minuti al giorno per {focus1}. Scrivere su {keywords1} può aiutare a integrare i messaggi.',
      '{card1} ti invita a creare tempo per {focus1}. Scrivi su {keywords1} – questo approfondisce gli insight.',
      'Il messaggio di {card1} indica {focus1}. La riflessione silenziosa su {keywords1} apre porte a una comprensione più profonda.',
      'Nel tempio sacro del tuo essere interiore, {card1} attende con un messaggio cosmico su {focus1}. Scrivi alla luce delle candele su {keywords1} – ogni parola diventa un incantesimo che risveglia verità nascoste.'
    ],
    'action2.text.noZodiac': [
      'Basato su {card2}, una conversazione aperta su {energy2} è appropriata. Condividi i tuoi pensieri su {keywords2} con qualcuno di fiducia.',
      '{card2} incoraggia lo scambio su {energy2}. Una conversazione su {keywords2} può aprire nuove prospettive.',
      'L\'energia di {card2} scorre attraverso {energy2}. A chi potresti aprirti su {keywords2}?',
      '{card2} tesse un filo d\'oro attraverso il mistero di {energy2}. Le stelle sussurrano: Cerca un\'anima affine per {keywords2}. Le parole dette in fiducia portano la magia della trasformazione.'
    ],
    'action3.text.noZodiac': [
      'Il messaggio di {card3} ti incoraggia a fare un passo concreto verso {focus3}. Inizia in piccolo con {action3}.',
      '{card3} indica {focus3}. Un piccolo passo – {action3} – può essere l\'inizio.',
      'Con {card3}, {focus3} diventa tangibile. Quale sarebbe un primo passo gentile verso {action3}?',
      'La danza cosmica di {card3} ti mostra il sentiero verso {focus3}. Come un alchimista che trasforma il piombo in oro, il tuo primo passo verso {action3} diventa il catalizzatore di una trasformazione profonda.'
    ],
  },
  tr: {
    'action1.title': ['Yansıma & {keyword}', 'İç Bakış & {keyword}', 'Tefekkür & {keyword}', 'Ruh Aynası & {keyword}'],
    'action1.text': [
      'Bir {zodiacName} olarak, sen {decisionStyle} – bu gücü {focus1} için kullan. {card1} enerjisi, günde 10 dakika yansıma için ayırmanı öneriyor.',
      '{zodiacName} doğan – {decisionStyle} – şimdi değerli. {card1} seni {focus1} için davet ediyor. Kendine günlük bir iç görüş anı hediye et.',
      'Bir {zodiacName} olarak, {decisionStyle} yeteneğin var. {card1} ve {focus1} iç çalışmaya işaret ediyor. Sessizlikte ne keşfediyorsun?',
      'Yıldızlar {zodiacName} ruhuna fısıldıyor: {decisionStyle}. {card1} {focus1} için kozmik bir portal açıyor. Sessizliğin kutsal alanında, iç bilgeliğin durgun bir göl üzerinde ay ışığı gibi uyanıyor.'
    ],
    'action2.title': ['İletişim & {keyword}', 'Paylaşım & {keyword}', 'Diyalog & {keyword}', 'Ruh Köprüsü & {keyword}'],
    'action2.text': [
      '{zodiacName} olarak iç pusulan yolu gösteriyor: {decisionStyle}. {card2} temelinde, {energy2} hakkında açık bir konuşma uygundur.',
      '{zodiacName} doğanla – {decisionStyle} – erişim buluyorsun. {card2} {energy2} hakkında paylaşımı teşvik ediyor.',
      'Bir {zodiacName} olarak hissediyorsun: {decisionStyle}. {card2} {energy2} hakkında diyalog için alan açıyor. Kime güvenmek istersin?',
      'Evren, sen {zodiacName} olarak ve ruh yoldaşları arasında görünmez iplikler örüyor. {card2} ortaya koyuyor: {energy2} rezonans arıyor. Sözlerinin yıldız tozu gibi düşmesine izin ver – hazır olanlar onları alacak.'
    ],
    'action3.title': ['Eylem & {keyword}', 'Uygulama & {keyword}', 'Adım & {keyword}', 'Kader Yolu & {keyword}'],
    'action3.text': [
      '{card3} mesajı, {zodiacName} olarak doğanla bağlanıyor: {decisionStyle}. {focus3} yönünde somut bir adım at.',
      '{card3} ve {zodiacName} enerjin – {decisionStyle} – harekete işaret ediyor. {focus3} yönünde küçük bir adım çok şey değiştirebilir.',
      '{zodiacName} olarak özün: {decisionStyle}. {card3} ile {focus3} bir davet oluyor. Hangi küçük adım doğru hissettiriyor?',
      'Kozmik spiral seni, {zodiacName} ruhu, tezahür yoluna çağırıyor. {card3} {focus3} için tılsımın. Attığın her adım boyutlar boyunca yankılanıyor – evren harekete mucizelerle cevap veriyor.'
    ],
    'action1.text.noZodiac': [
      '{card1} enerjisi, {focus1} için günde 10 dakika ayırmanı öneriyor. {keywords1} hakkında yazmak, mesajları özümsemeye yardımcı olabilir.',
      '{card1} seni {focus1} için zaman yaratmaya davet ediyor. {keywords1} hakkında yaz – bu içgörüleri derinleştirir.',
      '{card1} mesajı {focus1} işaret ediyor. {keywords1} üzerine sessiz düşünce, daha derin anlayışa kapılar açar.',
      'İç varlığının kutsal tapınağında, {card1} {focus1} hakkında kozmik bir mesajla bekliyor. {keywords1} hakkında mum ışığında yaz – her kelime gizli gerçekleri uyandıran bir büyüye dönüşür.'
    ],
    'action2.text.noZodiac': [
      '{card2} temelinde, {energy2} hakkında açık bir konuşma uygundur. {keywords2} hakkındaki düşüncelerini güvendiğin biriyle paylaş.',
      '{card2} {energy2} hakkında paylaşımı teşvik ediyor. {keywords2} hakkında bir konuşma yeni perspektifler açabilir.',
      '{card2} enerjisi {energy2} aracılığıyla akıyor. {keywords2} hakkında kime açılabilirsin?',
      '{card2} {energy2} gizeminden altın bir iplik örüyor. Yıldızlar fısıldıyor: {keywords2} için ruh yoldaşı ara. Güvenle söylenen sözler dönüşümün büyüsünü taşır.'
    ],
    'action3.text.noZodiac': [
      '{card3} mesajı, {focus3} yönünde somut bir adım atmana teşvik ediyor. {action3} ile küçük başla.',
      '{card3} {focus3} işaret ediyor. Küçük bir adım – {action3} – başlangıç olabilir.',
      '{card3} ile {focus3} somut hale geliyor. {action3} yönünde ilk nazik adım ne olurdu?',
      '{card3} kozmik dansı sana {focus3} yolunu gösteriyor. Kurşunu altına dönüştüren bir simyacı gibi, {action3} yönündeki ilk adımın derin bir dönüşümün katalizörü olur.'
    ],
  },
};

// Template interpolation
const interpolate = (template: string, values: Record<string, string>): string => {
  return template.replace(/\{(\w+)\}/g, (_, key) => values[key] || key);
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
    const energy = getCardEnergy(card.card.id, card.card.suit);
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
      month1: interpolate(selectVariant(perspectiveTemplateLang['month1.template'], variantIndex), values),
      month2: interpolate(selectVariant(perspectiveTemplateLang['month2.template'], variantIndex), values),
      month3: interpolate(selectVariant(perspectiveTemplateLang['month3.template'], variantIndex), values),
    },
    actionRecommendations: {
      action1: {
        title: interpolate(selectVariant(actionLang['action1.title'], variantIndex), { keyword: data1.keywords[0] || data1.energy.focus }),
        text: interpolate(selectVariant(actionLang[action1Key], variantIndex), values),
      },
      action2: {
        title: interpolate(selectVariant(actionLang['action2.title'], variantIndex), { keyword: data2.keywords[0] || data2.energy.energy }),
        text: interpolate(selectVariant(actionLang[action2Key], variantIndex), values),
      },
      action3: {
        title: interpolate(selectVariant(actionLang['action3.title'], variantIndex), { keyword: data3.keywords[0] || data3.energy.action }),
        text: interpolate(selectVariant(actionLang[action3Key], variantIndex), values),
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
