/**
 * THE one place that maps cards to image files. The faces are the 1909 Rider-Waite-Smith deck
 * by Pamela Colman Smith (public domain), copied from the website's public/cards/rws by
 * scripts/copy-card-images.mjs (same names, 512×768, 2:3); the back is the site's back.jpg.
 * To switch the deck, replace the files in assets/cards or point the requires below at the new
 * set. Metro needs static require() calls, so the list is spelled out.
 * Generated from the content snapshot (card id → key); ids 0–77, see src/content/types.ts.
 */
export const CARD_BACK: number = require('@/assets/cards/back.jpg');

const FACES: Record<string, number> = {
  'major-00-fool': require('@/assets/cards/major-00-fool.jpg'),
  'major-01-magician': require('@/assets/cards/major-01-magician.jpg'),
  'major-02-priestess': require('@/assets/cards/major-02-priestess.jpg'),
  'major-03-empress': require('@/assets/cards/major-03-empress.jpg'),
  'major-04-emperor': require('@/assets/cards/major-04-emperor.jpg'),
  'major-05-hierophant': require('@/assets/cards/major-05-hierophant.jpg'),
  'major-06-lovers': require('@/assets/cards/major-06-lovers.jpg'),
  'major-07-chariot': require('@/assets/cards/major-07-chariot.jpg'),
  'major-08-strength': require('@/assets/cards/major-08-strength.jpg'),
  'major-09-hermit': require('@/assets/cards/major-09-hermit.jpg'),
  'major-10-wheel': require('@/assets/cards/major-10-wheel.jpg'),
  'major-11-justice': require('@/assets/cards/major-11-justice.jpg'),
  'major-12-hangedman': require('@/assets/cards/major-12-hangedman.jpg'),
  'major-13-death': require('@/assets/cards/major-13-death.jpg'),
  'major-14-temperance': require('@/assets/cards/major-14-temperance.jpg'),
  'major-15-devil': require('@/assets/cards/major-15-devil.jpg'),
  'major-16-tower': require('@/assets/cards/major-16-tower.jpg'),
  'major-17-star': require('@/assets/cards/major-17-star.jpg'),
  'major-18-moon': require('@/assets/cards/major-18-moon.jpg'),
  'major-19-sun': require('@/assets/cards/major-19-sun.jpg'),
  'major-20-judgement': require('@/assets/cards/major-20-judgement.jpg'),
  'major-21-world': require('@/assets/cards/major-21-world.jpg'),
  'minor-wands-01-ace': require('@/assets/cards/minor-wands-01-ace.jpg'),
  'minor-wands-02': require('@/assets/cards/minor-wands-02.jpg'),
  'minor-wands-03': require('@/assets/cards/minor-wands-03.jpg'),
  'minor-wands-04': require('@/assets/cards/minor-wands-04.jpg'),
  'minor-wands-05': require('@/assets/cards/minor-wands-05.jpg'),
  'minor-wands-06': require('@/assets/cards/minor-wands-06.jpg'),
  'minor-wands-07': require('@/assets/cards/minor-wands-07.jpg'),
  'minor-wands-08': require('@/assets/cards/minor-wands-08.jpg'),
  'minor-wands-09': require('@/assets/cards/minor-wands-09.jpg'),
  'minor-wands-10': require('@/assets/cards/minor-wands-10.jpg'),
  'minor-wands-11-page': require('@/assets/cards/minor-wands-11-page.jpg'),
  'minor-wands-12-knight': require('@/assets/cards/minor-wands-12-knight.jpg'),
  'minor-wands-13-queen': require('@/assets/cards/minor-wands-13-queen.jpg'),
  'minor-wands-14-king': require('@/assets/cards/minor-wands-14-king.jpg'),
  'minor-cups-01-ace': require('@/assets/cards/minor-cups-01-ace.jpg'),
  'minor-cups-02': require('@/assets/cards/minor-cups-02.jpg'),
  'minor-cups-03': require('@/assets/cards/minor-cups-03.jpg'),
  'minor-cups-04': require('@/assets/cards/minor-cups-04.jpg'),
  'minor-cups-05': require('@/assets/cards/minor-cups-05.jpg'),
  'minor-cups-06': require('@/assets/cards/minor-cups-06.jpg'),
  'minor-cups-07': require('@/assets/cards/minor-cups-07.jpg'),
  'minor-cups-08': require('@/assets/cards/minor-cups-08.jpg'),
  'minor-cups-09': require('@/assets/cards/minor-cups-09.jpg'),
  'minor-cups-10': require('@/assets/cards/minor-cups-10.jpg'),
  'minor-cups-11-page': require('@/assets/cards/minor-cups-11-page.jpg'),
  'minor-cups-12-knight': require('@/assets/cards/minor-cups-12-knight.jpg'),
  'minor-cups-13-queen': require('@/assets/cards/minor-cups-13-queen.jpg'),
  'minor-cups-14-king': require('@/assets/cards/minor-cups-14-king.jpg'),
  'minor-swords-01-ace': require('@/assets/cards/minor-swords-01-ace.jpg'),
  'minor-swords-02': require('@/assets/cards/minor-swords-02.jpg'),
  'minor-swords-03': require('@/assets/cards/minor-swords-03.jpg'),
  'minor-swords-04': require('@/assets/cards/minor-swords-04.jpg'),
  'minor-swords-05': require('@/assets/cards/minor-swords-05.jpg'),
  'minor-swords-06': require('@/assets/cards/minor-swords-06.jpg'),
  'minor-swords-07': require('@/assets/cards/minor-swords-07.jpg'),
  'minor-swords-08': require('@/assets/cards/minor-swords-08.jpg'),
  'minor-swords-09': require('@/assets/cards/minor-swords-09.jpg'),
  'minor-swords-10': require('@/assets/cards/minor-swords-10.jpg'),
  'minor-swords-11-page': require('@/assets/cards/minor-swords-11-page.jpg'),
  'minor-swords-12-knight': require('@/assets/cards/minor-swords-12-knight.jpg'),
  'minor-swords-13-queen': require('@/assets/cards/minor-swords-13-queen.jpg'),
  'minor-swords-14-king': require('@/assets/cards/minor-swords-14-king.jpg'),
  'minor-pentacles-01-ace': require('@/assets/cards/minor-pentacles-01-ace.jpg'),
  'minor-pentacles-02': require('@/assets/cards/minor-pentacles-02.jpg'),
  'minor-pentacles-03': require('@/assets/cards/minor-pentacles-03.jpg'),
  'minor-pentacles-04': require('@/assets/cards/minor-pentacles-04.jpg'),
  'minor-pentacles-05': require('@/assets/cards/minor-pentacles-05.jpg'),
  'minor-pentacles-06': require('@/assets/cards/minor-pentacles-06.jpg'),
  'minor-pentacles-07': require('@/assets/cards/minor-pentacles-07.jpg'),
  'minor-pentacles-08': require('@/assets/cards/minor-pentacles-08.jpg'),
  'minor-pentacles-09': require('@/assets/cards/minor-pentacles-09.jpg'),
  'minor-pentacles-10': require('@/assets/cards/minor-pentacles-10.jpg'),
  'minor-pentacles-11-page': require('@/assets/cards/minor-pentacles-11-page.jpg'),
  'minor-pentacles-12-knight': require('@/assets/cards/minor-pentacles-12-knight.jpg'),
  'minor-pentacles-13-queen': require('@/assets/cards/minor-pentacles-13-queen.jpg'),
  'minor-pentacles-14-king': require('@/assets/cards/minor-pentacles-14-king.jpg'),
};

/** Face image of a card by its key ("major-16-tower"); the back for an unknown key. */
export function cardImage(key: string): number {
  return FACES[key] ?? CARD_BACK;
}

export const CARD_IMAGE_KEYS = Object.keys(FACES);
