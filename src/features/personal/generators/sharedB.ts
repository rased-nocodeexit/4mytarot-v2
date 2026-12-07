/** Helpers shared by the batch-B generators (weekly impulse, monthly message/outlook, annual reading, personal summary). Pure module. */

/**
 * Major Arcana names per language (v1 generate-annual-reading MAJOR_ARCANA_I18N). The
 * weekly-impulse and monthly-message functions had only de/en tables and fell back to the
 * German names for es/fr/it/tr; they use this complete table instead.
 */
export const MAJOR_ARCANA_I18N: Record<string, string[]> = {
  de: [
    'Der Narr', 'Der Magier', 'Die Hohepriesterin', 'Die Kaiserin', 'Der Kaiser',
    'Der Hierophant', 'Die Liebenden', 'Der Wagen', 'Die Stärke', 'Der Eremit',
    'Das Rad des Schicksals', 'Die Gerechtigkeit', 'Der Gehängte', 'Der Tod',
    'Die Mäßigung', 'Der Teufel', 'Der Turm', 'Der Stern', 'Der Mond',
    'Die Sonne', 'Das Gericht', 'Die Welt',
  ],
  en: [
    'The Fool', 'The Magician', 'The High Priestess', 'The Empress', 'The Emperor',
    'The Hierophant', 'The Lovers', 'The Chariot', 'Strength', 'The Hermit',
    'Wheel of Fortune', 'Justice', 'The Hanged Man', 'Death',
    'Temperance', 'The Devil', 'The Tower', 'The Star', 'The Moon',
    'The Sun', 'Judgement', 'The World',
  ],
  es: [
    'El Loco', 'El Mago', 'La Sacerdotisa', 'La Emperatriz', 'El Emperador',
    'El Hierofante', 'Los Enamorados', 'El Carro', 'La Fuerza', 'El Ermitaño',
    'La Rueda de la Fortuna', 'La Justicia', 'El Colgado', 'La Muerte',
    'La Templanza', 'El Diablo', 'La Torre', 'La Estrella', 'La Luna',
    'El Sol', 'El Juicio', 'El Mundo',
  ],
  fr: [
    'Le Mat', 'Le Magicien', 'La Papesse', "L'Impératrice", "L'Empereur",
    'Le Pape', 'Les Amoureux', 'Le Chariot', 'La Force', "L'Hermite",
    'La Roue de Fortune', 'La Justice', 'Le Pendu', 'La Mort',
    'La Tempérance', 'Le Diable', 'La Tour', "L'Étoile", 'La Lune',
    'Le Soleil', 'Le Jugement', 'Le Monde',
  ],
  it: [
    'Il Matto', 'Il Mago', 'La Papessa', "L'Imperatrice", "L'Imperatore",
    'Il Papa', 'Gli Amanti', 'Il Carro', 'La Forza', "L'Eremita",
    'La Ruota della Fortuna', 'La Giustizia', "L'Appeso", 'La Morte',
    'La Temperanza', 'Il Diavolo', 'La Torre', 'La Stella', 'La Luna',
    'Il Sole', 'Il Giudizio', 'Il Mondo',
  ],
  tr: [
    'Deli', 'Büyücü', 'Baş Rahibe', 'İmparatoriçe', 'İmparator',
    'Başrahip', 'Aşıklar', 'Savaş Arabası', 'Güç', 'Ermiş',
    'Kader Çarkı', 'Adalet', 'Asılan Adam', 'Ölüm',
    'Denge', 'Şeytan', 'Kule', 'Yıldız', 'Ay',
    'Güneş', 'Mahkeme', 'Dünya',
  ],
}

export const majorName = (cardId: number, language: string) =>
  (MAJOR_ARCANA_I18N[language] ?? MAJOR_ARCANA_I18N.de)[cardId] ?? MAJOR_ARCANA_I18N.de[cardId]

/** v1 `{key}` substitution (generate-annual-reading fillTemplate). */
export function fillTemplate(template: string, values: Record<string, string>): string {
  return Object.entries(values).reduce((text, [key, value]) => text.split(`{${key}}`).join(value), template)
}

/** v1 personalization sentence of the weekly impulse / monthly message prompts. */
export function personPersonalization(sunName: string | null, moonName: string | null): string {
  if (sunName && moonName) return `The person has Sun in ${sunName} and Moon in ${moonName}.`
  if (sunName) return `The person has Sun in ${sunName}.`
  if (moonName) return `The person has Moon in ${moonName}.`
  return ''
}

export type Rand = () => number
