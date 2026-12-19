/**
 * Answers of the local AI stand-in (scripts/e2e/mocks.mjs): for each prompt the server sends,
 * an answer in the format its parser accepts and in the language it asks for, with realistic
 * length (several sentences, paragraphs) so the website and the app can be checked with real
 * looking text instead of fallbacks. Development and test fixture only: never used in production.
 *
 * Formats: the prompt builders in src/features/personal/generators/*, the reading interpretation
 * (src/features/reading/interpretationPrompt.ts + interpretationRules.ts). Every text is plain
 * text without links or markdown (the interpretation rules reject both).
 */

const LANGS = ['de', 'en', 'es', 'fr', 'it', 'tr']

// ---- language detection ---------------------------------------------------------------
const NATIVE = { Deutsch: 'de', English: 'en', Español: 'es', Français: 'fr', Italiano: 'it', Türkçe: 'tr' }
const ENGLISH = { German: 'de', English: 'en', Spanish: 'es', French: 'fr', Italian: 'it', Turkish: 'tr' }
const STARTS = [
  // astro chart, fusion, annual reading (the prompt is written in the language)
  ['Erstelle eine umfassende Persönlichkeitsanalyse', 'de'],
  ['Create a comprehensive personality analysis', 'en'],
  ['Rédige une analyse de personnalité complète', 'fr'],
  ['Crea un análisis de personalidad completo', 'es'],
  ["Crea un'analisi completa della personalità", 'it'],
  ['kapsamlı bir kişilik analizi oluşturun', 'tr'],
  ['Erstelle eine tägliche Tarot-Astro-Fusion', 'de'],
  ['Create a daily Tarot-Astro Fusion', 'en'],
  ['Crea una Fusión Tarot-Astro', 'es'],
  ['Rédige la fusion tarot-astro', 'fr'],
  ['Crea una Fusione Tarot-Astro', 'it'],
  ['Tarot-Astro Füzyonu', 'tr'],
  ['JAHRESTHEMA:', 'de'],
  ['YEAR_THEME:', 'en'],
  ['TEMA_ANUAL:', 'es'],
  ['THEME_ANNUEL:', 'fr'],
  ['TEMA_ANNUALE:', 'it'],
  ['YIL_TEMASI:', 'tr'],
]

export function detectLang(prompt) {
  let m = /Write ALL content (?:values strictly )?in (Deutsch|English|Español|Français|Italiano|Türkçe)/.exec(prompt)
  if (m) return NATIVE[m[1]]
  m = /Antworte in (Deutsch|English|Español|Français|Italiano|Türkçe)/.exec(prompt)
  if (m) return NATIVE[m[1]]
  m = /(?:Respond in|Write every text value in|"language": ")\s*(German|English|Spanish|French|Italian|Turkish)/.exec(prompt)
  if (m) return ENGLISH[m[1]]
  for (const [needle, lang] of STARTS) if (prompt.includes(needle)) return lang
  return 'de'
}

// ---- text banks -------------------------------------------------------------------------
/** Warm, reflective sentences in the informal address the site uses; no promises, no links. */
const S = {
  de: [
    'Heute lohnt es sich, einen Moment innezuhalten und ehrlich hinzuspüren, was dich gerade wirklich bewegt.',
    'Du musst nicht alles auf einmal lösen; ein kleiner, klarer Schritt bringt oft mehr als ein großer Plan.',
    'Achte darauf, wo du Energie gibst und wo du sie zurückbekommst, denn dieses Gleichgewicht trägt dich durch die Woche.',
    'Ein offenes Gespräch kann Spannungen lösen, die sich schon länger angestaut haben.',
    'Deine Intuition ist im Moment besonders feinfühlig, vertraue den leisen Hinweisen in dir.',
    'Was du in den letzten Wochen angestoßen hast, beginnt langsam Früchte zu tragen.',
    'Gönn dir bewusst Pausen, damit neue Ideen Raum bekommen und sich setzen können.',
    'Manchmal liegt die Kraft darin, eine Entscheidung noch einen Tag reifen zu lassen.',
    'Begegnungen mit anderen Menschen spiegeln dir gerade, was dir selbst wichtig ist.',
    'Bleib neugierig auf das, was sich zeigt, auch wenn es anders kommt als erwartet.',
    'Schreib dir am Abend auf, wofür du heute dankbar bist, und nimm dieses Gefühl mit in den nächsten Tag.',
    'Deine Geduld mit dir selbst ist jetzt ein stilles, aber wirksames Geschenk.',
  ],
  en: [
    'Today it is worth pausing for a moment and noticing honestly what is really moving you right now.',
    'You do not have to solve everything at once; one small, clear step often does more than a big plan.',
    'Notice where you give energy and where it comes back to you, because that balance carries you through the week.',
    'An open conversation can ease tensions that have been building up for a while.',
    'Your intuition is especially sensitive at the moment, so trust the quiet signals inside you.',
    'What you set in motion over the last few weeks is slowly beginning to bear fruit.',
    'Give yourself real breaks so that new ideas have room to arrive and settle.',
    'Sometimes the strength lies in letting a decision ripen for one more day.',
    'Meeting other people right now mirrors back to you what truly matters to you.',
    'Stay curious about what shows up, even when it turns out differently than you expected.',
    'In the evening, write down what you are grateful for today and carry that feeling into tomorrow.',
    'Being patient with yourself is a quiet but powerful gift right now.',
  ],
  es: [
    'Hoy vale la pena detenerte un momento y sentir con sinceridad qué es lo que realmente te mueve.',
    'No tienes que resolverlo todo a la vez; un paso pequeño y claro suele aportar más que un gran plan.',
    'Observa dónde das energía y dónde la recibes, porque ese equilibrio te sostiene durante la semana.',
    'Una conversación abierta puede aliviar tensiones que llevan tiempo acumulándose.',
    'Tu intuición está especialmente despierta en este momento, así que confía en las señales suaves que sientes.',
    'Lo que pusiste en marcha en las últimas semanas empieza poco a poco a dar frutos.',
    'Regálate pausas conscientes para que las ideas nuevas tengan espacio y puedan asentarse.',
    'A veces la fuerza está en dejar que una decisión madure un día más.',
    'Los encuentros con otras personas te reflejan ahora lo que de verdad es importante para ti.',
    'Mantén la curiosidad por lo que aparece, aunque llegue de una forma distinta a la esperada.',
    'Por la noche, anota aquello por lo que hoy sientes gratitud y llévalo contigo al día siguiente.',
    'Tu paciencia contigo misma o contigo mismo es ahora un regalo silencioso pero valioso.',
  ],
  fr: [
    "Aujourd'hui, prends un moment pour ressentir honnêtement ce qui te touche vraiment en ce moment.",
    "Tu n'as pas besoin de tout résoudre d'un coup ; un petit pas clair apporte souvent plus qu'un grand plan.",
    "Observe où tu donnes de l'énergie et où elle te revient, car cet équilibre te porte tout au long de la semaine.",
    'Une conversation sincère peut apaiser des tensions qui se sont accumulées depuis un moment.',
    'Ton intuition est particulièrement fine ces jours-ci, alors fais confiance aux signaux discrets en toi.',
    'Ce que tu as mis en mouvement ces dernières semaines commence doucement à porter ses fruits.',
    "Accorde-toi de vraies pauses pour que les idées nouvelles aient la place de s'installer.",
    "Parfois, la force consiste à laisser mûrir une décision un jour de plus.",
    "Les rencontres avec les autres te renvoient en ce moment ce qui compte vraiment pour toi.",
    "Reste curieuse ou curieux face à ce qui se présente, même si cela arrive autrement que prévu.",
    "Le soir, note ce pour quoi tu es reconnaissant aujourd'hui et emporte ce sentiment avec toi demain.",
    'Ta patience envers toi-même est en ce moment un cadeau discret mais précieux.',
  ],
  it: [
    'Oggi vale la pena fermarti un momento e sentire con sincerità che cosa ti muove davvero.',
    'Non devi risolvere tutto in una volta; un passo piccolo e chiaro spesso porta più di un grande piano.',
    "Osserva dove dai energia e dove la ricevi, perché questo equilibrio ti sostiene per tutta la settimana.",
    'Una conversazione aperta può sciogliere tensioni che si sono accumulate da tempo.',
    'La tua intuizione è particolarmente sensibile in questo periodo, quindi fidati dei segnali sottili dentro di te.',
    'Ciò che hai avviato nelle ultime settimane inizia lentamente a dare i suoi frutti.',
    'Concediti pause consapevoli, così le nuove idee hanno lo spazio per arrivare e sedimentare.',
    'A volte la forza sta nel lasciare maturare una decisione ancora per un giorno.',
    'Gli incontri con le altre persone ti rimandano ora ciò che per te conta davvero.',
    'Resta curiosa o curioso verso ciò che si presenta, anche quando arriva in modo diverso dal previsto.',
    'La sera scrivi ciò per cui oggi provi gratitudine e porta questa sensazione con te nel giorno dopo.',
    'La pazienza verso te stessa o te stesso è ora un dono silenzioso ma prezioso.',
  ],
  tr: [
    'Bugün bir an durup seni gerçekten neyin harekete geçirdiğini dürüstçe fark etmeye değer.',
    'Her şeyi bir anda çözmek zorunda değilsin; küçük ve net bir adım çoğu zaman büyük bir plandan daha fazlasını sağlar.',
    'Enerjini nereye verdiğine ve nereden geri aldığına dikkat et, çünkü bu denge seni hafta boyunca taşır.',
    'Açık bir konuşma, bir süredir biriken gerginlikleri yumuşatabilir.',
    'Sezgilerin şu sıralar özellikle hassas, içindeki sessiz işaretlere güven.',
    'Son haftalarda başlattığın şeyler yavaş yavaş meyvesini vermeye başlıyor.',
    'Yeni fikirlerin yer bulup oturabilmesi için kendine bilinçli molalar ver.',
    'Bazen güç, bir kararın bir gün daha olgunlaşmasına izin vermekte yatar.',
    'Diğer insanlarla karşılaşmaların sana şu anda neyin gerçekten önemli olduğunu yansıtıyor.',
    'Beklediğinden farklı gelse bile ortaya çıkan şeye karşı meraklı kal.',
    'Akşam, bugün neye minnettar olduğunu yaz ve bu duyguyu ertesi güne taşı.',
    'Kendine karşı sabırlı olman şu anda sessiz ama değerli bir armağan.',
  ],
}

const QUESTIONS = {
  de: ['Was möchtest du heute bewusst loslassen?', 'Wo wünschst du dir mehr Klarheit?', 'Welcher kleine Schritt fühlt sich jetzt stimmig an?', 'Wem möchtest du heute zuhören?'],
  en: ['What would you like to let go of today?', 'Where do you long for more clarity?', 'Which small step feels right to you now?', 'Who would you like to really listen to today?'],
  es: ['¿Qué te gustaría soltar hoy?', '¿Dónde deseas más claridad?', '¿Qué pequeño paso te parece adecuado ahora?', '¿A quién te gustaría escuchar de verdad hoy?'],
  fr: ["Qu'aimerais-tu laisser partir aujourd'hui ?", 'Où souhaites-tu plus de clarté ?', 'Quel petit pas te semble juste maintenant ?', "Qui aimerais-tu vraiment écouter aujourd'hui ?"],
  it: ['Che cosa vorresti lasciare andare oggi?', 'Dove desideri più chiarezza?', 'Quale piccolo passo ti sembra giusto adesso?', 'Chi vorresti ascoltare davvero oggi?'],
  tr: ['Bugün neyi bırakmak istersin?', 'Nerede daha fazla netlik istiyorsun?', 'Şu anda hangi küçük adım sana doğru geliyor?', 'Bugün kimi gerçekten dinlemek istersin?'],
}

const WORDS = {
  de: { focus: 'Klarheit', affirmation: 'Ich vertraue meinem Weg und gehe ihn in meinem Tempo.', days: ['Dienstag', 'Donnerstag'], areas: ['Beziehungen', 'Kreativität'], strengths: ['Mut', 'Herzlichkeit', 'Ausdauer', 'Intuition', 'Humor'], weaknesses: ['Ungeduld', 'Perfektionismus', 'Zweifel'] },
  en: { focus: 'Clarity', affirmation: 'I trust my path and walk it at my own pace.', days: ['Tuesday', 'Thursday'], areas: ['Relationships', 'Creativity'], strengths: ['Courage', 'Warmth', 'Perseverance', 'Intuition', 'Humour'], weaknesses: ['Impatience', 'Perfectionism', 'Self-doubt'] },
  es: { focus: 'Claridad', affirmation: 'Confío en mi camino y lo recorro a mi propio ritmo.', days: ['Martes', 'Jueves'], areas: ['Relaciones', 'Creatividad'], strengths: ['Valentía', 'Calidez', 'Constancia', 'Intuición', 'Humor'], weaknesses: ['Impaciencia', 'Perfeccionismo', 'Dudas'] },
  fr: { focus: 'Clarté', affirmation: 'Je fais confiance à mon chemin et je le parcours à mon rythme.', days: ['Mardi', 'Jeudi'], areas: ['Relations', 'Créativité'], strengths: ['Courage', 'Chaleur', 'Persévérance', 'Intuition', 'Humour'], weaknesses: ['Impatience', 'Perfectionnisme', 'Doute'] },
  it: { focus: 'Chiarezza', affirmation: 'Mi fido del mio cammino e lo percorro con il mio ritmo.', days: ['Martedì', 'Giovedì'], areas: ['Relazioni', 'Creatività'], strengths: ['Coraggio', 'Calore', 'Costanza', 'Intuizione', 'Umorismo'], weaknesses: ['Impazienza', 'Perfezionismo', 'Dubbio'] },
  tr: { focus: 'Netlik', affirmation: 'Yoluma güveniyorum ve onu kendi temposumda yürüyorum.', days: ['Salı', 'Perşembe'], areas: ['İlişkiler', 'Yaratıcılık'], strengths: ['Cesaret', 'Sıcaklık', 'Kararlılık', 'Sezgi', 'Mizah'], weaknesses: ['Sabırsızlık', 'Mükemmeliyetçilik', 'Kuşku'] },
}

const DAY_ABBR = {
  de: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  es: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
  fr: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
  it: ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'],
  tr: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'],
}
const DAY_MOODS = {
  de: ['Ruhig', 'Aktiv', 'Kreativ', 'Kraftvoll', 'Gesellig', 'Entspannt', 'Nachdenklich'],
  en: ['Calm', 'Active', 'Creative', 'Powerful', 'Social', 'Relaxed', 'Reflective'],
  es: ['Tranquilo', 'Activo', 'Creativo', 'Intenso', 'Social', 'Relajado', 'Reflexivo'],
  fr: ['Calme', 'Actif', 'Créatif', 'Intense', 'Social', 'Détendu', 'Réflexif'],
  it: ['Calmo', 'Attivo', 'Creativo', 'Intenso', 'Sociale', 'Rilassato', 'Riflessivo'],
  tr: ['Sakin', 'Aktif', 'Yaratıcı', 'Güçlü', 'Sosyal', 'Rahat', 'Düşünceli'],
}

const WEEKLY_LABELS = {
  de: ['THEMA', 'HERAUSFORDERUNGEN', 'CHANCEN', 'RATSCHLAG', 'GÜNSTIGE_TAGE', 'FOKUS'],
  en: ['THEME', 'CHALLENGES', 'OPPORTUNITIES', 'ADVICE', 'LUCKY_DAYS', 'FOCUS'],
  es: ['TEMA', 'DESAFIOS', 'OPORTUNIDADES', 'CONSEJO', 'DIAS_FAVORABLES', 'ENFOQUE'],
  fr: ['THEME', 'DEFIS', 'OPPORTUNITES', 'CONSEIL', 'JOURS_FAVORABLES', 'FOCUS'],
  it: ['TEMA', 'SFIDE', 'OPPORTUNITA', 'CONSIGLIO', 'GIORNI_FAVOREVOLI', 'FOCUS'],
  tr: ['TEMA', 'ZORLUKLAR', 'FIRSATLAR', 'TAVSIYE', 'SANSLI_GUNLER', 'ODAK'],
}

const ANNUAL_LABELS = {
  de: ['JANUAR_IMPULS', 'FEBRUAR_IMPULS', 'MAERZ_IMPULS', 'APRIL_IMPULS', 'MAI_IMPULS', 'JUNI_IMPULS', 'JULI_IMPULS', 'AUGUST_IMPULS', 'SEPTEMBER_IMPULS', 'OKTOBER_IMPULS', 'NOVEMBER_IMPULS', 'DEZEMBER_IMPULS', 'JAHRESTHEMA', 'JAHRESRAT'],
  en: ['JANUARY_IMPULSE', 'FEBRUARY_IMPULSE', 'MARCH_IMPULSE', 'APRIL_IMPULSE', 'MAY_IMPULSE', 'JUNE_IMPULSE', 'JULY_IMPULSE', 'AUGUST_IMPULSE', 'SEPTEMBER_IMPULSE', 'OCTOBER_IMPULSE', 'NOVEMBER_IMPULSE', 'DECEMBER_IMPULSE', 'YEAR_THEME', 'YEAR_ADVICE'],
  es: ['ENERO_IMPULSO', 'FEBRERO_IMPULSO', 'MARZO_IMPULSO', 'ABRIL_IMPULSO', 'MAYO_IMPULSO', 'JUNIO_IMPULSO', 'JULIO_IMPULSO', 'AGOSTO_IMPULSO', 'SEPTIEMBRE_IMPULSO', 'OCTUBRE_IMPULSO', 'NOVIEMBRE_IMPULSO', 'DICIEMBRE_IMPULSO', 'TEMA_ANUAL', 'CONSEJO_ANUAL'],
  fr: ['JANVIER_IMPULSION', 'FEVRIER_IMPULSION', 'MARS_IMPULSION', 'AVRIL_IMPULSION', 'MAI_IMPULSION', 'JUIN_IMPULSION', 'JUILLET_IMPULSION', 'AOUT_IMPULSION', 'SEPTEMBRE_IMPULSION', 'OCTOBRE_IMPULSION', 'NOVEMBRE_IMPULSION', 'DECEMBRE_IMPULSION', 'THEME_ANNUEL', 'CONSEIL_ANNUEL'],
  it: ['GENNAIO_IMPULSO', 'FEBBRAIO_IMPULSO', 'MARZO_IMPULSO', 'APRILE_IMPULSO', 'MAGGIO_IMPULSO', 'GIUGNO_IMPULSO', 'LUGLIO_IMPULSO', 'AGOSTO_IMPULSO', 'SETTEMBRE_IMPULSO', 'OTTOBRE_IMPULSO', 'NOVEMBRE_IMPULSO', 'DICEMBRE_IMPULSO', 'TEMA_ANNUALE', 'CONSIGLIO_ANNUALE'],
  tr: ['OCAK_ITKI', 'SUBAT_ITKI', 'MART_ITKI', 'NISAN_ITKI', 'MAYIS_ITKI', 'HAZIRAN_ITKI', 'TEMMUZ_ITKI', 'AGUSTOS_ITKI', 'EYLUL_ITKI', 'EKIM_ITKI', 'KASIM_ITKI', 'ARALIK_ITKI', 'YIL_TEMASI', 'YIL_TAVSIYESI'],
}

/** `count` sentences of the language, starting at `from` (wraps around). */
function say(lang, from, count) {
  const bank = S[lang] ?? S.de
  return Array.from({ length: count }, (_, i) => bank[(from + i) % bank.length]).join(' ')
}
const ask = (lang, i) => (QUESTIONS[lang] ?? QUESTIONS.de)[i % 4]
const words = (lang) => WORDS[lang] ?? WORDS.de

// ---- generators --------------------------------------------------------------------------
function readingInterpretation(user, lang) {
  // The reading data sits between <reading> … </reading> as JSON (with < and > escaped).
  const m = /<reading>\s*([\s\S]*?)\s*<\/reading>/.exec(user)
  let data = { cards: [] }
  try {
    data = JSON.parse(m ? m[1] : '{}')
  } catch {
    /* keep empty */
  }
  const cards = (data.cards ?? []).map((c, i) => ({
    position: c.position,
    // Two to four sentences: some positions get a longer text, as a real model would write.
    interpretation: `${c.card ? `${c.card}${c.positionLabel ? ` (${c.positionLabel})` : ''}: ` : ''}${say(lang, i * 2, 2 + (i % 3))}`,
    reflection: ask(lang, i),
  }))
  return JSON.stringify({
    safety: 'none',
    cards,
    synthesis: `${say(lang, 3, 3)}\n\n${say(lang, 7, 2)}`,
    closingReflection: ask(lang, cards.length + 1),
  })
}

function astroChart(lang) {
  const w = words(lang)
  const paragraphs = [0, 3, 6, 9, 1].map((from) => say(lang, from, 5))
  return JSON.stringify({
    personalityAnalysis: paragraphs.join('\n\n'),
    strengths: w.strengths.map((title, i) => ({ title, description: say(lang, i + 2, 2) })),
    weaknesses: w.weaknesses.map((title, i) => ({ title, description: say(lang, i + 4, 1), growth: say(lang, i + 7, 1) })),
    careerGuidance: `${say(lang, 1, 3)}\n\n${say(lang, 5, 2)}`,
    relationshipInsights: `${say(lang, 3, 3)}\n\n${say(lang, 8, 2)}`,
  })
}

function personalSummary(lang) {
  return JSON.stringify({
    narrative: [say(lang, 0, 3), say(lang, 4, 3), say(lang, 8, 2)].join('\n\n'),
    focusPoints: [say(lang, 1, 1), say(lang, 6, 1), say(lang, 9, 1)],
    reflectionQuestion: ask(lang, 2),
  })
}

function weeklyEnergy(lang) {
  const abbr = DAY_ABBR[lang] ?? DAY_ABBR.de
  const moods = DAY_MOODS[lang] ?? DAY_MOODS.de
  const scores = [62, 78, 70, 86, 74, 58, 52]
  return [
    `ÜBERBLICK: ${say(lang, 0, 3)}`,
    `AKTIONSTAGE:\n- ${abbr[1]}: ${say(lang, 3, 1)}\n- ${abbr[3]}: ${say(lang, 5, 1)}`,
    `RUHETAGE:\n- ${abbr[6]}: ${say(lang, 6, 1)}`,
    `FOKUSBEREICH: ${words(lang).areas[0]}. ${say(lang, 8, 1)}`,
    `TAGESWERTE: ${abbr.map((d, i) => `${d}:${scores[i]}:${moods[i]}`).join('|')}`,
    `TAROTKARTE: ${say(lang, 10, 2)}`,
  ].join('\n')
}

const GERMAN_MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']

function monthlyOutlook(lang, prompt) {
  // The prompt names the month in German ("5. Dezember: …"); the stand-in answers in kind.
  const month = GERMAN_MONTHS.find((m) => new RegExp(`\\d\\. ${m}\\b`).test(prompt)) ?? GERMAN_MONTHS.find((m) => prompt.includes(m)) ?? 'Januar'
  return [
    `ÜBERBLICK: ${say(lang, 0, 3)}`,
    `SCHLÜSSELDATEN:\n- 5. ${month}: ${say(lang, 3, 1)}\n- 13. ${month}: ${say(lang, 5, 1)}\n- 21. ${month}: ${say(lang, 8, 1)}`,
    `HERAUSFORDERUNGEN: ${say(lang, 2, 2)}`,
    `CHANCEN: ${say(lang, 5, 2)}`,
    `RATSCHLAG: ${say(lang, 9, 2)}`,
  ].join('\n')
}

function annualReading(lang) {
  const labels = ANNUAL_LABELS[lang] ?? ANNUAL_LABELS.de
  return labels
    .map((label, i) => `${label}: ${i < 12 ? say(lang, i, 2 + (i % 2)) : i === 12 ? say(lang, 5, 2) : say(lang, 9, 3)}`)
    .join('\n')
}

function weeklyHoroscope(lang) {
  const [theme, challenges, opportunities, advice, lucky, focus] = WEEKLY_LABELS[lang] ?? WEEKLY_LABELS.de
  const w = words(lang)
  return [
    `${theme}: ${say(lang, 0, 2)}`,
    `${challenges}: ${say(lang, 2, 3)}`,
    `${opportunities}: ${say(lang, 5, 3)}`,
    `${advice}: ${say(lang, 9, 2)}`,
    `${lucky}: ${w.days.join(', ')}`,
    `${focus}: ${w.areas.join(', ')}`,
  ].join('\n')
}

/** The answer for one chat request (system + user message), as the model would send it. */
export function answerFor(system, user) {
  const prompt = `${system}\n${user}`
  const lang = detectLang(prompt)
  const w = words(lang)
  if (prompt.includes('closingReflection')) return readingInterpretation(user, lang)
  if (prompt.includes('"focusPoints"')) return personalSummary(lang)
  if (prompt.includes('"personalityAnalysis"')) return astroChart(lang)
  if (prompt.includes('fusion_narrative')) {
    return JSON.stringify({ fusion_narrative: [say(lang, 0, 4), say(lang, 5, 3)].join('\n\n'), advice: say(lang, 9, 2) })
  }
  if (prompt.includes('current_energy')) {
    return JSON.stringify({ theme: say(lang, 0, 1), current_energy: say(lang, 2, 3), opportunities: say(lang, 5, 2), challenges: say(lang, 3, 2), advice: say(lang, 9, 2) })
  }
  if (prompt.includes('FOKUSWORT:')) return `BOTSCHAFT: ${say(lang, 0, 3)}\nFOKUSWORT: ${w.focus}\nAFFIRMATION: ${w.affirmation}`
  if (prompt.includes('HERAUSFORDERUNGS_IMPULS:')) {
    return `BOTSCHAFT: ${say(lang, 1, 3)}\n\n${say(lang, 6, 2)}\nFOKUS_IMPULS: ${say(lang, 4, 2)}\nHERAUSFORDERUNGS_IMPULS: ${say(lang, 7, 2)}`
  }
  if (prompt.includes('(BOTSCHAFT:, IMPULS:)') || prompt.includes('weekly impulse')) return `BOTSCHAFT: ${say(lang, 2, 3)}\nIMPULS: ${say(lang, 10, 1)}`
  if (prompt.includes('SCHLÜSSELDATEN:')) return monthlyOutlook(lang, prompt)
  if (prompt.includes('TAGESWERTE:')) return weeklyEnergy(lang)
  if (Object.values(ANNUAL_LABELS).some((l) => prompt.includes(`${l[12]}:`))) return annualReading(lang)
  if (prompt.includes('personalized weekly horoscope')) return weeklyHoroscope(lang)
  if (prompt.includes('personal daily horoscope')) {
    return `THEMA: ${say(lang, 0, 1)}\nHERAUSFORDERUNGEN: ${say(lang, 2, 2)}\nCHANCEN: ${say(lang, 5, 2)}\nRATSCHLAG: ${say(lang, 9, 2)}`
  }
  if (prompt.includes('Reply with the single word: OK')) return 'OK'
  // Anything else (admin generators, fresh horoscopes): a neutral JSON object; their own
  // validators decide (see scripts/e2e/README.md).
  return JSON.stringify({ mock: true, text: say(lang, 0, 2) })
}

/** First sentence of the stand-in's texts in a language (end-to-end checks compare against it). */
export const firstSentence = (lang) => (S[lang] ?? S.de)[0]

export { LANGS }
