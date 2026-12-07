import type { BirthCardCopy } from '../birthCardContent'

export const en: BirthCardCopy = {
  title: 'Tarot Birth Card Calculator: Personality & Soul Card',
  description:
    'Free tarot birth card calculator: enter your date of birth for your personality card and soul card, with the sum shown step by step and all 22 cards.',
  h1: 'Tarot Birth Card Calculator',
  lead:
    'Your date of birth points to two cards of the Major Arcana: a personality card and a soul card. They are not drawn, they are worked out, and the result shows every step of the sum so you can check it.',
  linkLabel: 'Tarot birth card calculator',
  form: { day: 'Day', month: 'Month', year: 'Year of birth', submit: 'Calculate birth card' },
  result: {
    overline: 'Your birth cards',
    personality: 'Personality card',
    soul: 'Soul card',
    both: 'Personality and soul card',
    middle: 'Linking card',
    calc: 'The sum',
    again: 'Try another date',
    lexicon: '{card} in the tarot lexicon',
    yearCard: 'Calculate your year card',
    reading: 'Start a reading',
  },
  howTitle: 'How tarot birth cards are calculated',
  how: [
    'Add the day, the month and the year of your birth as whole numbers. 6 May 1969 becomes 6 + 5 + 1969 = 1980.',
    'Add up the digits of that number. If the result is higher than 22, add its digits once more. The number you now have is the number of your personality card in the Major Arcana of the Rider-Waite-Smith deck. 22 stands for {c0}, which carries the number 0 in the deck.',
    'For the soul card, add the digits of the personality number until a single digit is left. If the first result is already a single digit, your personality card and soul card are the same card.',
    'One number is special. 19 becomes 10 and then 1, so anyone with 19 has three cards: {c19}, {c10} and {c1}.',
    'The method was made popular in the 1980s by the American tarot authors Angeles Arrien and Mary K. Greer. You will also see birth cards called life cards or lifetime cards.',
  ],
  example:
    'Example: 6 May 1969 → 6 + 5 + 1969 = 1980 → 1 + 9 + 8 + 0 = 18 → {c18} (personality card) → 1 + 8 = 9 → {c9} (soul card).',
  termsTitle: 'Birth card, personality card, soul card: which is which?',
  terms: [
    {
      term: 'Birth card or life card',
      text: 'Two names for the same thing: the cards that follow from your date of birth and stay the same for life. Some people use the name for the personality card only, others for the pair.',
    },
    {
      term: 'Personality card',
      text: 'The card for the first number up to 22. It describes how you meet the world: the strengths other people see, the way you act and the themes you keep running into in daily life.',
    },
    {
      term: 'Soul card',
      text: 'The card for the single digit, always one of the nine cards from 1 to 9. It describes what drives you underneath: what matters to you even when nobody is watching.',
    },
    {
      term: 'Year card',
      text: 'Worked out the same way, but with the year you are asking about instead of your year of birth. That is why it changes every year while your birth cards stay.',
    },
  ],
  tableTitle: 'All birth cards: number, personality card, soul card',
  tableIntro: 'The table shows which cards belong to which number, so you can check your result by hand.',
  tableHead: { number: 'Number', personality: 'Personality card', soul: 'Soul card' },
  tableNote:
    'There is no row for 1 because it never comes up as the first number. For dates of birth from 1900 to 2100, day plus month plus year lies between 1902 and 2143, and none of those numbers has digits that add up to 1. {c1} therefore only appears as the soul card for 10 and 19.',
  listTitle: 'The 22 Major Arcana as birth cards',
  listIntro:
    'Each card describes a disposition and something to learn, not a fixed fate. Read the text for your personality card and the one for your soul card; the picture only forms when you put them together.',
  cards: [
    'As a birth card this one comes from 22, the only two-digit result that has no number of its own in the deck. It describes people who would rather set off than plan for long, and who find an open outcome less frightening than a settled one. Your strength is an unguarded eye: you ask the question others assume has been answered. The thing to learn is staying with something once the charm of beginning has worn off. The soul card that goes with it is {c4}, a reminder that freedom needs ground to land on.',
    'With present-day dates of birth this card is never the personality card. It is the soul card behind {c10} and {c19}. It stands for the ability to make something of what is at hand: wand, cup, sword and coin lie on the table, and nothing is missing. As a soul card it asks less about talent than about aim: what do you give your attention to? People with this card often learn that things take effect where word and action match. Its shadow is dazzle, the polished performance with nothing meant by it.',
    'This is the card of people who listen first and speak afterwards. As a birth card it describes a fine sense for moods and for what is left unsaid. You need time alone to know what you think, and decisions made against the clock suit you less than ones that were allowed to ripen. The thing to learn is to trust what you know and to say it instead of keeping it to yourself. As a soul card it stands behind {c11} and {c20}, and gives both of them the same question: what does the quiet voice say before a verdict is reached?',
    'This card is about growth that is given time. As a birth card it describes people who can make things thrive: a project, a garden, a home, other people. You take in the world through the senses and feel at ease where there is plenty and beauty. The thing to learn is the measure of care, giving without passing yourself over and letting go of what has grown up. As a soul card it belongs to {c12} and {c21} and brings patience to both. Some things cannot be hurried, only fed.',
    'This is the card of order that holds weight. As a birth card it describes people who take responsibility, build structures and keep their word. You think in terms of who is in charge of what and where the limits are, and that steadies other people, sometimes more than they asked for. The thing to learn is the difference between leading and controlling: a rule is there for the people, not the other way round. As a soul card it stands behind {c13} and {c0}. It gives one the strength to rebuild after an ending and the other a fixed point to set out from.',
    'This card stands for knowledge that is handed on. As a birth card it describes people for whom values, ritual and belonging matter, and who like to teach, to accompany or to mediate. You ask what a rule is for, and you feel at home where a group carries something together. The thing to learn is to test what has been handed down instead of simply accepting or simply rejecting it, and to find the conviction that remains when nobody is looking. As a soul card it belongs to {c14} and gives that card an inner yardstick for the right mixture.',
    'This card has less to do with romance than with choosing. As a birth card it describes people who understand themselves through relationship: in conversation, face to face, in weighing two possibilities. You sense quickly whether something fits you, and you suffer when asked to act against your values. The thing to learn is the whole decision, saying yes and truly letting go of what that yes rules out. As a soul card it belongs to {c15}, where it shows that behind every bond that has grown tight there was once a free choice.',
    'This is the card of direction. As a birth card it describes strong-willed people who need a goal and grow restless when nothing moves. The two sphinxes in front of the chariot face different ways, and your skill lies in holding contradictory drives together without silencing either. The thing to learn is that speed is not the same as progress and that not every resistance is an opponent. As a soul card it belongs to {c16} and gives that card the ability to find a course again after a break.',
    'The card shows a woman calmly closing a lion’s jaws with no weapon at all. As a birth card it describes people whose strength is quiet: patience, warmth, staying power. You can deal with fierce feelings, your own and other people’s, without beating them down. The thing to learn is not to tame anger and desire until nothing is left of them, but to use them as fuel. As a soul card it belongs to {c17}, because hope needs endurance if it is to be more than a pleasant thought.',
    'The figure on this card carries its own lantern. As a birth card it describes people who get to the bottom of things and need distance to do it. You learn best alone and at your own pace, and surface answers rarely satisfy you. Many people with this card become trusted advisers precisely because they do not push themselves forward. The thing to learn is to use solitude as a source and not as a hiding place, and to share what you find. As a soul card it belongs to {c18} and gives that card a light for the unclear stretches.',
    'As a personality card this one describes people who notice change early and can adjust to a new situation. You think in cycles: what is up does not stay up, what is down does not stay down, and that keeps you calmer than most when things turn. The thing to learn is to tell apart what you can influence and what you can only move with. Your soul card is then {c1}: where the wheel brings change, it asks what you make of it. In the three-card pattern for 19, this card also sits between {c19} and {c1}.',
    'The figure holds scales and a sword: weighing and deciding. As a personality card it describes people with a marked sense of fairness, who think cause and effect together and answer for their decisions. You find loose ends hard to bear and want to know how something really was. The thing to learn is to be just without becoming hard, towards yourself as well. The soul card that goes with it is {c2}. It adds to the clear verdict what cannot be proved, and recalls that the unspoken is part of the truth too.',
    'The figure hangs there by choice: the face is calm and there is a halo round the head. As a personality card it describes people who see things differently from the majority and can wait until an answer is ripe. You often find a solution at the very moment you stop forcing it. The thing to learn is to tell surrender from standstill, and not to sacrifice yourself for others where a plain no is needed. The soul card that goes with it is {c3}, which turns the pause into a time when something grows.',
    'In tarot this card stands for the end of a chapter, not for physical death, and that holds for the birth card too. As a personality card it describes people who know transitions well: you notice early when something is over and can let go where others still hold on. Often you see other people through their changes. The thing to learn is not to close things too quickly, and to give what is ending a proper farewell. The soul card that goes with it is {c4}: once the ground is cleared it builds again and gives change a form that holds.',
    'The card shows an angel pouring water back and forth between two cups. As a personality card it describes people who join opposites: you mediate, you blend, you find the dose that fits. Extremes do not suit you, and you reach goals by steadiness more than by feats of strength. The thing to learn is not to mistake balance for avoiding conflict, since a mixture sometimes needs one distinct ingredient. The soul card that goes with it is {c5}. It gives your feel for the right measure a conviction to steer by.',
    'This card names what we are attached to. As a personality card it describes people with a large appetite for life, humour, and a sharp eye for power, desire and dependence, in themselves and in others. Taboos do not impress you much and you say what is usually kept quiet. The chains in the picture hang loosely round the neck. The thing to learn is to see what binds you and to decide whether you want it. The soul card that goes with it is {c6}, a reminder that every bond remains a choice that can be renewed or undone.',
    'The card shows the moment when something untenable collapses. As a personality card it describes people who cannot stand false security: you say the uncomfortable truth and get stuck situations moving, not always to everyone’s delight. Crises frighten you less than they frighten others, because you know that clarity comes afterwards. The thing to learn is not to pull down what only needed repair. The soul card that goes with it is {c7}, which gives that freeing energy a direction, so that a road begins after the upheaval.',
    'In the deck this card follows the falling tower: afterwards the sky can be seen again. As a personality card it describes people who give others confidence without glossing anything over. You have a feel for what could be possible, and you stay true to your ideals in sober times too. The woman in the picture pours water on the land and into the pool, because giving and refilling belong together. The thing to learn is to turn the vision into a first step. The soul card {c8} helps there, with patience and staying power.',
    'The light on this card shows only half: outlines are visible, details are not. As a personality card it describes people with strong imagination, vivid dreams and a fine sense for atmosphere. You notice what lies under the surface, and you are often creative or gifted with people. The thing to learn is to keep a hunch and a fear apart, since not every feeling is a fact. The soul card {c9} helps with that. It stands for a light of your own, with which you check step by step what is actually there.',
    'This is the only personality card with two companions: 19 becomes 10, and 10 becomes 1. It describes people who give off warmth, like to be seen and pass their enjoyment of life on to others. You meet the world openly and show what you can do. The thing to learn is to accept the days when you do not shine, and to let others shine beside you. {c10} brings the knowledge that everything runs in phases. The soul card {c1} asks what you want to direct your energy towards.',
    'In the picture people rise because they are called. As a personality card it describes people who review their lives again and again and are capable of a new start that is more than a change of address. You can take stock, forgive and close an old chapter deliberately. Often you feel clearly what you are called to do. The thing to learn is to keep your verdict on yourself and others mild, and not to wait for the great wake-up call. The soul card {c2} helps you hear the call quietly and from within.',
    'The Major Arcana end with this card: a circle closes. As a personality card it describes people who keep the whole in view, bring things to a finish and find their way in many places. You join what belongs together and are content when something comes out round. The thing to learn comes after the finish: not to stand still in completion but to begin the next circle, and to put up with the unfinished. The soul card {c3} makes sure the pleasure of growing stays more important than the finished result.',
  ],
  useTitle: 'What to do with your birth cards',
  use: [
    'Read the two cards as a pair: the personality card shows how you act, the soul card shows why.',
    'Look closely at the pictures. Which detail do you notice first, and which one bothers you? That often tells you more than any interpretation.',
    'Take note when one of your birth cards turns up in a reading. It is touching a theme that stays with you in general.',
    'Compare them with your year card: the birth cards stay, the year card shows where the weight of the next twelve months lies.',
    'Treat the description as an offer. Leave what does not fit; a sum does not know you better than you know yourself.',
  ],
  faq: [
    {
      q: 'What is the difference between the personality card and the soul card?',
      a: 'The personality card belongs to the first number up to 22 and describes how you come across and act. The soul card belongs to the single digit you get from that number and describes what drives you while you do it. Together they are called birth cards or life cards.',
    },
    {
      q: 'Why do I have only one birth card?',
      a: 'When the first digit sum is already a single digit, for example 2002 → 4, there is nothing left to reduce. Your personality card and soul card are then the same card, and its theme shows in you especially clearly.',
    },
    {
      q: 'Why do I have three cards?',
      a: 'That only happens with 19. Its digits add up to 10, and the digits of 10 add up to 1. So the personality card {c19} comes with {c10} as a linking card and {c1} as the soul card.',
    },
    {
      q: 'Are there other ways to calculate a tarot birth card?',
      a: 'Yes. Some people add every digit of the date separately instead of adding day, month and year first. The soul card is the same either way; the personality card can differ. Numbering matters too: in the Rider-Waite-Smith deck {c8} is 8 and {c11} is 11, in the Tarot de Marseille it is the other way round. This page follows Arrien and Greer and uses the Rider-Waite-Smith numbering.',
    },
    {
      q: 'Does my birth card say anything about my future?',
      a: 'No. A birth card is an image to think about yourself with, not a prediction and not a personality test. It is no substitute for psychological, medical or legal advice.',
    },
    {
      q: 'How is it different from the tarot year card?',
      a: 'The birth card is worked out with your year of birth and never changes. The year card is worked out with the year in question, so it changes every year. Many people read their year card against the background of their birth cards.',
    },
  ],
}
