// Centralized Tarot Card Images
// Images are served from public/cards/ (512×768 JPEG, 2:3); next/image resizes them per request.
export const CARD_IMAGE_SIZE = { width: 512, height: 768 } as const
// Single source of truth for all card image mappings

const cardBack = "/cards/back.jpg";

// Import all Major Arcana card images
const fool = "/cards/major-00-fool.jpg";
const magician = "/cards/major-01-magician.jpg";
const priestess = "/cards/major-02-priestess.jpg";
const empress = "/cards/major-03-empress.jpg";
const emperor = "/cards/major-04-emperor.jpg";
const hierophant = "/cards/major-05-hierophant.jpg";
const lovers = "/cards/major-06-lovers.jpg";
const chariot = "/cards/major-07-chariot.jpg";
const strength = "/cards/major-08-strength.jpg";
const hermit = "/cards/major-09-hermit.jpg";
const wheel = "/cards/major-10-wheel.jpg";
const justice = "/cards/major-11-justice.jpg";
const hangedman = "/cards/major-12-hangedman.jpg";
const death = "/cards/major-13-death.jpg";
const temperance = "/cards/major-14-temperance.jpg";
const devil = "/cards/major-15-devil.jpg";
const tower = "/cards/major-16-tower.jpg";
const star = "/cards/major-17-star.jpg";
const moon = "/cards/major-18-moon.jpg";
const sun = "/cards/major-19-sun.jpg";
const judgement = "/cards/major-20-judgement.jpg";
const world = "/cards/major-21-world.jpg";

// Import all Minor Arcana - Wands (IDs 22-35)
const wandsAce = "/cards/minor-wands-01-ace.jpg";
const wands02 = "/cards/minor-wands-02.jpg";
const wands03 = "/cards/minor-wands-03.jpg";
const wands04 = "/cards/minor-wands-04.jpg";
const wands05 = "/cards/minor-wands-05.jpg";
const wands06 = "/cards/minor-wands-06.jpg";
const wands07 = "/cards/minor-wands-07.jpg";
const wands08 = "/cards/minor-wands-08.jpg";
const wands09 = "/cards/minor-wands-09.jpg";
const wands10 = "/cards/minor-wands-10.jpg";
const wandsPage = "/cards/minor-wands-11-page.jpg";
const wandsKnight = "/cards/minor-wands-12-knight.jpg";
const wandsQueen = "/cards/minor-wands-13-queen.jpg";
const wandsKing = "/cards/minor-wands-14-king.jpg";

// Import all Minor Arcana - Cups (IDs 36-49)
const cupsAce = "/cards/minor-cups-01-ace.jpg";
const cups02 = "/cards/minor-cups-02.jpg";
const cups03 = "/cards/minor-cups-03.jpg";
const cups04 = "/cards/minor-cups-04.jpg";
const cups05 = "/cards/minor-cups-05.jpg";
const cups06 = "/cards/minor-cups-06.jpg";
const cups07 = "/cards/minor-cups-07.jpg";
const cups08 = "/cards/minor-cups-08.jpg";
const cups09 = "/cards/minor-cups-09.jpg";
const cups10 = "/cards/minor-cups-10.jpg";
const cupsPage = "/cards/minor-cups-11-page.jpg";
const cupsKnight = "/cards/minor-cups-12-knight.jpg";
const cupsQueen = "/cards/minor-cups-13-queen.jpg";
const cupsKing = "/cards/minor-cups-14-king.jpg";

// Import all Minor Arcana - Swords (IDs 50-63)
const swordsAce = "/cards/minor-swords-01-ace.jpg";
const swords02 = "/cards/minor-swords-02.jpg";
const swords03 = "/cards/minor-swords-03.jpg";
const swords04 = "/cards/minor-swords-04.jpg";
const swords05 = "/cards/minor-swords-05.jpg";
const swords06 = "/cards/minor-swords-06.jpg";
const swords07 = "/cards/minor-swords-07.jpg";
const swords08 = "/cards/minor-swords-08.jpg";
const swords09 = "/cards/minor-swords-09.jpg";
const swords10 = "/cards/minor-swords-10.jpg";
const swordsPage = "/cards/minor-swords-11-page.jpg";
const swordsKnight = "/cards/minor-swords-12-knight.jpg";
const swordsQueen = "/cards/minor-swords-13-queen.jpg";
const swordsKing = "/cards/minor-swords-14-king.jpg";

// Import all Minor Arcana - Pentacles (IDs 64-77)
const pentaclesAce = "/cards/minor-pentacles-01-ace.jpg";
const pentacles02 = "/cards/minor-pentacles-02.jpg";
const pentacles03 = "/cards/minor-pentacles-03.jpg";
const pentacles04 = "/cards/minor-pentacles-04.jpg";
const pentacles05 = "/cards/minor-pentacles-05.jpg";
const pentacles06 = "/cards/minor-pentacles-06.jpg";
const pentacles07 = "/cards/minor-pentacles-07.jpg";
const pentacles08 = "/cards/minor-pentacles-08.jpg";
const pentacles09 = "/cards/minor-pentacles-09.jpg";
const pentacles10 = "/cards/minor-pentacles-10.jpg";
const pentaclesPage = "/cards/minor-pentacles-11-page.jpg";
const pentaclesKnight = "/cards/minor-pentacles-12-knight.jpg";
const pentaclesQueen = "/cards/minor-pentacles-13-queen.jpg";
const pentaclesKing = "/cards/minor-pentacles-14-king.jpg";

// Export card back image
export { cardBack };

// Map card IDs to their images (0-21: Major Arcana, 22-77: Minor Arcana)
export const cardImages: Record<number, string> = {
  // Major Arcana (0-21)
  0: fool,
  1: magician,
  2: priestess,
  3: empress,
  4: emperor,
  5: hierophant,
  6: lovers,
  7: chariot,
  8: strength,
  9: hermit,
  10: wheel,
  11: justice,
  12: hangedman,
  13: death,
  14: temperance,
  15: devil,
  16: tower,
  17: star,
  18: moon,
  19: sun,
  20: judgement,
  21: world,
  // Wands (22-35)
  22: wandsAce,
  23: wands02,
  24: wands03,
  25: wands04,
  26: wands05,
  27: wands06,
  28: wands07,
  29: wands08,
  30: wands09,
  31: wands10,
  32: wandsPage,
  33: wandsKnight,
  34: wandsQueen,
  35: wandsKing,
  // Cups (36-49)
  36: cupsAce,
  37: cups02,
  38: cups03,
  39: cups04,
  40: cups05,
  41: cups06,
  42: cups07,
  43: cups08,
  44: cups09,
  45: cups10,
  46: cupsPage,
  47: cupsKnight,
  48: cupsQueen,
  49: cupsKing,
  // Swords (50-63)
  50: swordsAce,
  51: swords02,
  52: swords03,
  53: swords04,
  54: swords05,
  55: swords06,
  56: swords07,
  57: swords08,
  58: swords09,
  59: swords10,
  60: swordsPage,
  61: swordsKnight,
  62: swordsQueen,
  63: swordsKing,
  // Pentacles (64-77)
  64: pentaclesAce,
  65: pentacles02,
  66: pentacles03,
  67: pentacles04,
  68: pentacles05,
  69: pentacles06,
  70: pentacles07,
  71: pentacles08,
  72: pentacles09,
  73: pentacles10,
  74: pentaclesPage,
  75: pentaclesKnight,
  76: pentaclesQueen,
  77: pentaclesKing,
};

// Get card image by ID
export const getCardImage = (cardId: number): string | undefined => {
  return cardImages[cardId];
};
