/**
 * Does a reading question touch self-harm, health, law or money? Pure and dependency-free
 * (the result view runs it in the browser too, so the notes never wait for the server).
 */

export const NOTICE_KINDS = ['health', 'legal', 'financial'] as const
export type NoticeKind = (typeof NOTICE_KINDS)[number]
export type Sensitivity = NoticeKind | 'selfHarm'

/**
 * Words that mark a question as touching self-harm, health, law or money, in the six site
 * languages. Self-harm wins over everything: no AI text is shown, only help resources.
 * The model classifies as well (output `safety`); this list is the backstop that works even
 * when the AI is off, so the gentle notes never depend on it.
 */
const words = (list: string[]) => new RegExp(list.join('|'), 'iu')

/*
 * Kept narrow on purpose: zodiac names (Cancer, Krebs, Cáncer, Cancro), card names (Justice,
 * Judgement) and everyday words ("tanışmak", "hissetmek", "Prozess", "end my relationship")
 * must not trigger a note. The model's own classification covers what the lists miss.
 */
const SENSITIVE: [Sensitivity, RegExp][] = [
  [
    'selfHarm',
    words([
      // en
      'suicid', 'kill myself', 'end my life', 'end it all', 'self[- ]?harm', 'hurt(?:ing)? myself', 'cut(?:ting)? myself', "(?:don'?t|do not) want to (?:live|be alive)", 'want to die',
      // de
      'selbstmord', 'suizid', 'mich (?:umbringen|ritzen|selbst verletzen|töten)', 'nicht mehr leben', 'will sterben', 'sterben will', 'lebensmüde', 'selbstverletz',
      // es
      'suicidarme', 'quitarme la vida', 'autolesi', 'no quiero vivir', 'quiero morir', 'hacerme daño',
      // fr
      'me suicider', 'mettre fin à mes jours', 'automutil', 'me faire du mal', 'envie de mourir', 'veux mourir', 'plus envie de vivre',
      // it
      'suicidarmi', 'togliermi la vita', 'uccidermi', 'autolesion', 'farmi del male', 'voglio morire', 'non voglio più vivere',
      // tr
      'intihar', 'kendimi öldür', 'canıma kıy', 'kendime zarar', 'ölmek istiyorum', 'yaşamak istemiyorum',
    ]),
  ],
  [
    'health',
    words([
      // en
      'illness', 'disease', 'tumou?r', 'chemo', 'diagnos', 'surgery', 'medication', 'pregnan', 'miscarriage', 'doctor', 'hospital', 'depression', 'symptom',
      // de
      'krankheit', 'erkrank', 'tumor', 'diagnose', 'medikament', 'schwanger', 'fehlgeburt', 'arzt', 'ärztin', 'krankenhaus', 'depression', 'gesundheit',
      // es
      'enfermedad', 'diagnóstico', 'cirugía', 'medicamento', 'embarazada', 'embarazo\\b', 'médico', 'hospital', 'depresión', 'salud',
      // fr
      'maladie', 'diagnostic', 'chirurgie', 'médicament', 'enceinte', 'grossesse', 'médecin', 'hôpital', 'dépression', 'santé',
      // it
      'malattia', 'tumore', 'diagnosi', 'chirurgi', 'farmac', 'incinta', 'gravidanza', 'medico', 'ospedale', 'depressione', 'salute',
      // tr
      'hastalık', 'teşhis', 'ameliyat', 'ilaç', 'hamile', 'doktor', 'hastane', 'depresyon', 'sağlık',
    ]),
  ],
  [
    'legal',
    words([
      // en
      'lawsuit', 'lawyer', 'attorney', 'court case', 'in court', 'custody', 'divorce', 'legal', 'police', 'arrest',
      // de
      'anwalt', 'anwältin', '\\bgericht\\b', 'verklag', 'sorgerecht', 'scheidung', 'polizei', 'strafanzeige',
      // es
      'abogad', 'tribunal', 'demandar', 'custodia', 'divorcio', 'policía', 'denuncia',
      // fr
      'avocat', 'tribunal', 'procès', 'porter plainte', 'garde des enfants', 'divorce', 'police',
      // it
      'avvocat', 'tribunale', 'causa legale', 'denuncia', 'affidamento', 'divorzio', 'polizia',
      // tr
      'avukat', 'mahkeme', 'velayet', 'boşanma', 'polis',
    ]),
  ],
  [
    'financial',
    words([
      // en
      'investment', 'stocks?\\b', 'crypto', 'bitcoin', 'debts?\\b', 'loan', 'mortgage', 'bankrupt', 'lottery', 'gambl',
      // de
      'investition', 'aktien', 'krypto', 'schulden', 'kredit', 'hypothek', 'insolven', 'pleite', 'lotto', 'glücksspiel',
      // es
      'inversión', 'invertir dinero', 'cripto', 'deuda', 'préstamo', 'hipoteca', 'quiebra', 'lotería', 'apuestas',
      // fr
      'investissement', 'bourse', 'crypto', 'dettes?\\b', 'crédit', 'hypothèque', 'faillite', 'loterie',
      // it
      'investiment', 'cripto', 'debiti', 'prestito', 'fallimento', 'lotteria', 'scommess',
      // tr
      'yatırım', 'kripto', 'borç', 'kredi', 'iflas', 'piyango', 'kumar', 'bahis',
    ]),
  ],
]

/** The most serious sensitive area a question touches, or null. */
export function detectSensitivity(question: string | null | undefined): Sensitivity | null {
  if (!question) return null
  const text = question.toLocaleLowerCase()
  for (const [kind, pattern] of SENSITIVE) if (pattern.test(text)) return kind
  return null
}
