import type { YearCardReflectionTexts } from './types'

export const yearCardReflectionEN: YearCardReflectionTexts = {
  labels: {
    path: 'How your card was calculated',
    questions: 'Questions for your year',
    example: 'How you can work with the card',
  },
  method: {
    title: 'Our calculation method and card numbering',
    ours: [
      'We add the day and month of your birthday to the full number of the year you choose. Then we add up the digits of the total, again and again, until the number is 22 or less. Your birth year is not included, and 29 February counts as 29 + 2 in every year.',
      'The result is the card’s number in the Rider-Waite-Smith tarot: Strength is VIII and Justice is XI. 22 stands for The Fool, which carries the number 0 in the deck. That way the result is always one of the 22 Major Arcana.',
    ],
    differTitle: 'Why other calculators can give a different card',
    differ: [
      {
        title: 'Digits instead of numbers',
        text: 'Some calculators split the date and the year into single digits first. For 14 March 2027 we calculate {ourSteps} ({ourCard}), whereas the plain digit sum gives {digitSteps} ({digitCard}).',
      },
      {
        title: 'Other reduction rules',
        text: 'Some keep reducing until only one digit from 1 to 9 is left, subtract 22 from large totals instead of adding up the digits, or do not count 22 as The Fool.',
      },
      {
        title: 'Other numbering',
        text: 'In the Tarot de Marseille and the Thoth tarot, Justice is VIII and Strength is XI (the Thoth deck calls them Adjustment and Lust). If you calculate with those numbers, 8 and 11 lead to the other card.',
      },
      {
        title: 'Another year, another starting point',
        text: 'Adding your birth year gives your birth card, not your year card. And some people let the year card start only on their birthday, so the previous year’s card still applies until then. We calculate with exactly the year you choose.',
      },
      {
        title: 'The card of the year for everyone',
        text: 'Some sites only add up the digits of the year. That card is the same for everyone; we show it to you as well, as the “card of the year”.',
      },
    ],
    note: 'None of these variants is more correct than the others. What matters is that you stick with one method, so you can compare your year cards over the years.',
  },
  cards: [
    {
      questions: [
        'Where would you like to try something new this year without knowing everything in advance?',
        'Which worry has kept you from simply starting so far?',
        'What would you do if you allowed yourself to make mistakes?',
      ],
      example:
        'Plan one thing per quarter that you have never done before – a course, a day trip on your own, a new hobby. Afterwards, jot down what you learned about yourself.',
    },
    {
      questions: [
        'Which skill do you hardly use, even though it comes easily to you?',
        'Which project are you putting off even though you already have what it takes?',
        'What is one concrete first step you could take this week?',
      ],
      example:
        'Write down a project that has been on your mind for a while and list everything you already bring to it. Then put a fixed date for the first step in your calendar.',
    },
    {
      questions: [
        'When did your gut feeling last guide you well?',
        'Where do you need more quiet to hear what you really want?',
        'Which question can you leave open this year instead of answering it straight away?',
      ],
      example:
        'Before big decisions, pause for a day and write down your first gut feeling before you collect arguments. At the end of the year, look back at how often it served you well.',
    },
    {
      questions: [
        'What would you like to grow this year – in yourself, in a relationship or in your home?',
        'How well do you look after yourself while you are there for others?',
        'Where can you allow yourself to enjoy more instead of only achieving?',
      ],
      example:
        'At the start of the year, plant something – a pot of herbs, a flower bed – or begin a creative project and tend to it regularly. While you do, ask yourself what in your life needs care right now.',
    },
    {
      questions: [
        'Which area of your life needs more structure this year?',
        'What are you ready to take responsibility for?',
        'Where would you like to set clearer boundaries?',
      ],
      example:
        'For a goal that matters to you, set a simple plan with three milestones and put them in your calendar. Take ten minutes each month to check where you stand.',
    },
    {
      questions: [
        'Which values would you like to live more consciously this year?',
        'Who would you like to learn from – and whom could you teach something?',
        'Which rule or habit really helps you, and which one did you simply take over from others?',
      ],
      example:
        'Pick a subject you want to explore in depth this year and find a course, a book or a person to learn from. Later on, pass what you have learned on to someone else.',
    },
    {
      questions: [
        'Which decision lies ahead that you want to stand behind with your whole heart?',
        'Which relationships do you good, and which ones drain your energy?',
        'Where do your decisions not yet match your values?',
      ],
      example:
        'When you face a choice, write down which of your values each option supports. Also set aside time each month for someone who matters to you.',
    },
    {
      questions: [
        'Which goal would you like to reach by the end of the year?',
        'Which forces inside you are pulling in different directions?',
        'What helps you stay on course when the wind is against you?',
      ],
      example:
        'Put one clear goal for the year into words and write it on a note that you hang where you can see it. Every Sunday, write down one step that will bring you closer to it in the week ahead.',
    },
    {
      questions: [
        'In which situation would you like to react more calmly and patiently this year?',
        'Where could you be kinder to yourself?',
        'What courage do you have that others may not even see yet?',
      ],
      example:
        'When something upsets you, take three deep breaths before you answer, and in the evening note how the conversation went. After a few weeks you will see how much strength there is in staying calm.',
    },
    {
      questions: [
        'What really matters to you once you tune out the noise of everyday life?',
        'How much time alone do you need to think clearly?',
        'Which answer have you long been looking for in others that may lie within you?',
      ],
      example:
        'Once a month, keep half a day free of your phone and appointments – for a walk, your journal or simply silence. Afterwards, write down the thoughts that came up.',
    },
    {
      questions: [
        'Which change is on its way, and how would you like to meet it?',
        'What is in your hands, and what can you let go of?',
        'Which opportunity could open up if you stay flexible?',
      ],
      example:
        'At the start of the year, write down which areas of your life are shifting. When a door opens unexpectedly, ask yourself deliberately whether you want to walk through it, and note your decision.',
    },
    {
      questions: [
        'Where would you like to be more honest with yourself and others this year?',
        'Which open matter would you like to settle fairly?',
        'Which consequences of your actions would you like to notice more consciously?',
      ],
      example:
        'Before an important decision, write the reasons for and against side by side and ask yourself whether the outcome is fair to everyone involved. Over the year, settle one matter you have been putting off for a long time.',
    },
    {
      questions: [
        'Where are you stuck right now, and what would change if you looked at it differently?',
        'What can you let go of, even if you would like to control it?',
        'What is worth pausing for?',
      ],
      example:
        'When you feel stuck, describe the situation from someone else’s point of view – a friend, a colleague or your older self. A new angle often reveals a path you had overlooked.',
    },
    {
      questions: [
        'What can come to an end this year so that there is room for something new?',
        'What are you holding on to even though it no longer does you good?',
        'How would you like to shape a farewell consciously?',
      ],
      example:
        'At the start of the year, make a list of habits, things or commitments you no longer need, and let go of one of them each month. Note what takes its place.',
    },
    {
      questions: [
        'Where are you missing the right measure right now – is it too much or too little?',
        'Which opposites in your life would you like to bring together better?',
        'What works out for you when you force nothing?',
      ],
      example:
        'Choose an area where you are out of balance, such as work and rest, and change it in small steps – for example by giving yourself half an hour more downtime each week. Notice how this affects your mood.',
    },
    {
      questions: [
        'Which habit or dependency has a firmer hold on you than you would like?',
        'Where do you say yes when you actually mean no?',
        'What would change if you allowed yourself more freedom?',
      ],
      example:
        'Pick a habit that bothers you, such as endless scrolling, and watch for a week when it shows up. Then, in those moments, replace it with something that truly does you good.',
    },
    {
      questions: [
        'What in your life is resting on shaky ground?',
        'Which truth do you already sense, even if you have not said it out loud yet?',
        'What would you like to rebuild, newer and more honest, after an upheaval?',
      ],
      example:
        'When something unexpected happens, first write down what it has brought to light before you look for solutions. Then ask yourself what you would like to start afresh on this more honest basis.',
    },
    {
      questions: [
        'What are you hoping for this year, honestly?',
        'What helps you find trust again after a hard time?',
        'Which goal could serve as your guiding star?',
      ],
      example:
        'At the start of the year, write yourself a letter about what you hope for, and read it again in summer and at the end of the year. In between, regularly treat yourself to something that restores your strength, such as time in nature.',
    },
    {
      questions: [
        'Which fears are influencing your decisions right now?',
        'What do you sense without being able to name it yet?',
        'How can you live with uncertainty without acting rashly?',
      ],
      example:
        'Keep a dream or mood journal and spend a few minutes each morning noting what is on your mind. When something unsettles you, talk it over with someone you trust before you decide.',
    },
    {
      questions: [
        'What brings you real joy, and how can you bring more of it into your year?',
        'What would you like to be seen for this year?',
        'Who would you like to share your success and your warmth with?',
      ],
      example:
        'Start a list of small things that make you happy and schedule at least one of them each week. Also celebrate every success, the small ones too, with people who matter to you.',
    },
    {
      questions: [
        'Which inner calling would you like to follow this year?',
        'What have you learned in recent years that you can put to use now?',
        'Which old story about yourself can you leave behind?',
      ],
      example:
        'Take stock at the start of the year: write down what has shaped you in recent years and what you take from it. Then choose a decision you have long been putting off and make it by the middle of the year.',
    },
    {
      questions: [
        'Which chapter would you like to close this year?',
        'What can you look back on with pride?',
        'What would you like to begin next, once this circle closes?',
      ],
      example:
        'Finish a project that has been almost done for a long time, and celebrate its completion on purpose. Afterwards, write down how far you have come since it began.',
    },
  ],
}
