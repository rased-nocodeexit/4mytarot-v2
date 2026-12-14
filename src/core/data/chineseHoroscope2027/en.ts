/**
 * Chinese horoscope 2027 (Year of the Fire Goat) in English, written for US readers first and
 * readable in the UK. Reflection and tradition, no predictions, no health or money advice.
 */
import type { Chinese2027Texts } from '../chineseHoroscope2027'
import { chineseDateFormatter } from '../chineseNewYear'

export const EN: Chinese2027Texts = {
  year: 2027,
  modified: new Date('2026-12-14T00:00:00Z'),
  hubMeta: {
    title: 'Chinese Horoscope 2027: Year of the Fire Goat & Calculator',
    description:
      'Chinese horoscope 2027: the Year of the Fire Goat begins February 6. Find your animal by birth year and see what 2027 means for all 12 signs.',
  },
  hubH1: 'Chinese Horoscope 2027: Year of the Fire Goat',
  hubIntro:
    'Find your Chinese zodiac animal by birth year, with the exact New Year date for every year since 1930, and read what the Fire Goat year means for each of the 12 animals.',
  animalH1: (_sign, name) => `${name}: Chinese Zodiac Sign & 2027 Horoscope`,
  animalMeta: {
    title: (_sign, name) => `Chinese Zodiac ${name}: 2027 Horoscope, Years & Traits`,
    description: (_sign, name, years) =>
      `Chinese zodiac ${name}: what the 2027 Fire Goat year means for love, work and family. ${name} years: ${years}.`,
  },
  bannerTitle: '2027: Year of the Fire Goat (from February 6)',
  bannerText:
    'The Year of the Fire Goat (Dīng Wèi, 丁未) runs from February 6, 2027 to January 25, 2028. It takes over from the Year of the Fire Horse, which covers February 17, 2026 to February 5, 2027.',
  newYearTitle: 'Chinese New Year 2027: Date, Time and Animal',
  newYear: [
    'Chinese New Year 2027 falls on Saturday, February 6, 2027. The date moves every year because the festival begins with a new moon, usually the second one after the winter solstice, counted in Beijing time. That new moon opens a Dīng Wèi (丁未) year: the heavenly stem Dīng is Yin Fire and the earthly branch Wèi is the Goat. Together they make the Fire Goat, year 44 of the 60-year cycle. The last Fire Goat year began on February 9, 1967, the next comes around in 2087, and this one ends on January 25, 2028.',
    'Since the New Year is set by Beijing time, the date is February 6 wherever it is celebrated, including the US and the UK. The new moon itself arrives at 11:56 p.m. in Beijing, which is 10:56 a.m. in New York (Eastern time), 9:56 a.m. in Chicago, 7:56 a.m. in Los Angeles (Pacific time) and 3:56 p.m. in London. Families gather for the reunion dinner on New Year’s Eve, the evening of Friday, February 5. Chinatowns and community groups often hold their parades on a nearby weekend, and the festive season closes with the Lantern Festival on February 20, 2027, the fifteenth day of the first month.',
    'Tradition pictures the Goat as gentle, artistic and caring, and the Yin Fire of the stem Dīng as a candle flame rather than a bonfire: warm, steady and close at hand. A Fire Goat year is therefore read as a time for community, beauty, patience and kindness more than for fast conquests. After the restless Fire Horse year, that can feel like a real change of pace.',
    'Not every system switches animals on New Year’s Day. In Four Pillars (BaZi) astrology the year turns at Lìchūn, the start of spring, which falls on February 4, 2027 in Beijing, while it is still the evening of February 3 in the Americas. The animals on this page follow the lunar New Year instead. That is why someone born in January or early February often belongs to the previous animal: check your birthday against the year table below.',
  ],
  tableTitle: 'Chinese zodiac by birth year: 1930 to 2031',
  tableIntro:
    'The Chinese year does not start on January 1 but on a date between January 21 and February 20, so a January or early February birthday can belong to the year before. Take 1990: its New Year fell on January 27, 1990, which means someone born on January 20, 1990 is still an Earth Snake from the 1989 row. The table lists every year with its animal, element, yin or yang, and the exact first and last day.',
  calculatorNote:
    'Born in January or early February? Check the year table to see whether your birthday came before or after that year’s Chinese New Year.',
  newYearFacts: [
    { label: 'Date', value: 'Saturday, February 6, 2027' },
    { label: 'Animal', value: 'Goat (Yin, earthly branch Wèi)' },
    { label: 'Element', value: 'Fire (heavenly stem Dīng, Yin)' },
    { label: 'Duration', value: 'February 6, 2027 to January 25, 2028' },
    { label: 'New moon', value: '10:56 a.m. Eastern (7:56 a.m. Pacific, 3:56 p.m. London)' },
    { label: 'Lantern Festival', value: 'Saturday, February 20, 2027' },
  ],
  relationsTitle: 'How the 12 animals relate to the Fire Goat',
  animalTitle: (sign, name) =>
    sign === 'goat' ? 'The Goat in 2027: Your Own Year of the Fire Goat' : `The ${name} in the Year of the Fire Goat 2027`,
  formatDate: chineseDateFormatter('en-US'),
  anchors: { year: (y) => `year-${y}`, animal: 'horoscope-2027', newYear: 'chinese-new-year-2027', table: 'years' },
  labels: {
    newYearOn: 'New Year',
    tableLink: 'Go to the year table',
    yearHeader: 'Year',
    animalHeader: 'Animal',
    elementHeader: 'Element',
    startHeader: 'First day',
    endHeader: 'Last day',
    goatYears: 'Goat years',
    love: 'Love',
    career: 'Work and career',
    family: 'Family and friends',
    wellbeing: 'Wellbeing',
    tradition: 'Tradition and lucky signs',
    mantra: 'Mantra',
    question: 'A question for you',
    hubLink: 'Chinese New Year 2027 and all years since 1930',
  },
  animals: {
    rat: {
      relation: 'Harm (Liù Hài) · Water meets Fire',
      intro:
        'Classical branch astrology links the Rat and the Goat through a relation called harm (Liù Hài, 子未害). The word sounds harsher than the idea. It describes friction that grows out of crossed signals rather than open arguments, the email read in the wrong tone, the plan nobody quite agreed to. The elements pull apart as well: your Rat is a Water sign, and the year’s stem is Yin Fire. Water can calm a flame, and a flame can boil water away. So the Fire Goat year asks less for clever moves from you and more for patience, softness and a look at where your energy quietly drains off.',
      love:
        'A quick mind is a gift in any relationship, yet 2027 may reward listening over solving. Rats like to settle tension with a sharp line or a practical fix, while the Goat wants to know whether the other person felt heard first. Little hurts that slide by unspoken deserve a moment now, before they turn into distance. With a partner, an unscheduled evening can say more than a perfectly organized weekend. Single? Notice whether you tend to test people before letting them close.',
      career:
        'At work you usually spot an opening before anyone else. A Goat year, as tradition reads it, favors teamwork, creative effort and steady patience over the quick win. That makes 2027 a good year to tend your network instead of working it: share credit, answer the message you have been putting off, help without keeping score. It is also worth asking where your drive comes from clarity and where it comes from restlessness. Recognition that grows slowly tends to last.',
      family:
        'With friends and relatives you are often the organizer, the one who remembers birthdays and finds a way through. This year you can hold that role more loosely. The Rat–Goat harm is traditionally tied to misunderstandings between people who are close, a remark that lands differently than you meant it. When something feels off, ask what was meant before drawing your own conclusions. A potluck where nobody is in charge can clear the air better than a long talk.',
      wellbeing:
        'Water left over heat too long simply evaporates. Take the image as a prompt: notice when your mind keeps running numbers long after the workday is done. Small rituals of switching off can bring you back, like a walk along the river, a notebook for loose thoughts or one evening hour with no screens.',
      tradition:
        'Because the Rat “harms Tai Sui” in 2027, some people born in Rat years follow the old custom of paying respect to the deity of the year with a temple visit around New Year or a small red charm carried in a pocket. It is a gesture of attention, not a shield. Your classic allies are the Dragon and the Monkey, with the Ox as your secret friend. In Chinese astrology your lucky numbers are traditionally given as 2 and 3, and your lucky colors as blue, gold and green.',
      mantra: '“I can be gentle and still sharp.”',
      question: 'Who around you needs you to listen right now, without solving anything?',
    },
    ox: {
      relation: 'Clash (Chōng) and punishment · Earth fed by Fire',
      intro:
        'Look at the zodiac wheel and you find the Ox directly across from the Goat. Tradition calls this a clash (Chōng, 丑未冲) and describes the Ox in 2027 as “clashing with Tai Sui,” the deity who presides over the year. The Ox, the Goat and the Dog also make up a punishment group (丑未戌), known as the punishment of power. Those are dramatic labels for a plain idea: an opposite shows you what you tend to overlook. The Goat goes by mood and feeling, you go by plan and duty. Both signs are Earth, though, and Fire feeds Earth, so friction can bring warmth as well.',
      love:
        'You show love through actions: fixing the leaky faucet, showing up early, hauling the heavy box upstairs. This year may ask you to put some of that care into words. If a partner seems moodier or more sensitive than usual, that is not automatically something to repair; sometimes a feeling just needs room. Single Oxen might watch whether they rule people out too fast for being different. In a clash year, opposites often have the most to teach.',
      career:
        'Stamina is your strength at work. When routines shift in 2027, roles get reshuffled or a project suddenly needs a creative detour, your patience may be tested. The clash with the Goat is a reminder that being steady and being flexible are not enemies. Big decisions rarely need forcing; good reasons are enough, and so is time. Notice, too, whether your reliability earns you recognition or just more work. Saying which tasks matter most to you is a fair request.',
      family:
        'At home you are often the calm center everybody leans on. Your opposite’s year can shake up old roles: maybe someone wishes you were a bit lighter, maybe you are the one who needs more support. Since tradition places the Ox in the punishment group with the Goat and the Dog, family obligations deserve a closer look. Which ones do you carry out of habit, and which out of conviction? Friends who live very differently from you can be surprisingly good company in 2027.',
      wellbeing:
        'Earth that gets plenty of fire turns warm, and also dry. Give yourself stretches in 2027 when nothing needs carrying: an afternoon outdoors, music turned up loud, woodworking or baking purely for fun. Wellbeing may mean setting the load down before anyone asks you to.',
      tradition:
        'Since the Ox clashes with Tai Sui this year, some families keep the custom of paying respect to the year’s deity. Some Oxen visit a temple early in the year, others wear a red bracelet or carry a small amulet; these are customs of mindfulness, not protection. By tradition your allies are the Snake and the Rooster, and the Rat is your secret friend. Your lucky numbers in Chinese astrology are traditionally 1 and 4, with white, yellow and green as your lucky colors.',
      mantra: '“I can stay steady and still make room.”',
      question: 'Which of your habits could bend a little this year without anything breaking?',
    },
    tiger: {
      relation: 'No branch relation · Wood feeds Fire',
      intro:
        'Between the Tiger and the Goat, classical branch astrology sees no special tie, neither harmony nor clash. The elements tell a livelier story. Your Tiger belongs to Wood, and Wood feeds Fire, so in a Fire Goat year you are, in a sense, the fuel. Your courage, drive and ideas can warm the people around you. It is a generous role with a catch, because whatever burns nonstop eventually burns down. 2027 is a good year to decide on purpose where your fire goes.',
      love:
        'Direct and passionate, you rarely hide what you feel. The Goat brings a softer, more playful note that can take the edge off your intensity, and you may discover that tenderness is not the opposite of strength. In a relationship, look at who is carrying whom right now; if you mostly give, receiving is a skill worth practicing too. Meeting someone new? Nothing has to be settled in the first month. A Goat year likes a slow approach.',
      career:
        'Work can hand you a stage in 2027: teams to lead, projects to launch, people to rally. Make sure your effort is visible and that what you give comes back in fair measure, as credit, trust or a bigger role. Enthusiasm is wonderful, but it does not replace clear agreements, so ask early who owns which part of a project. The year’s gentler mood also suits mentoring, where your energy helps someone else grow instead of pushing everything through yourself.',
      family:
        'For you, friendship often means adventure: shared plans, road trips, late nights. In the Goat year, quieter kinds of closeness may count for more, like a call for no reason or a visit when someone is going through a rough patch. At home your bluntness can be refreshing, and it can also sting without your noticing. Try asking more often how your words landed. The people close to you then see your care as clearly as your strength.',
      wellbeing:
        'Rest rarely comes naturally to a Tiger. In a fire year it can help to plan downtime the way you plan a project: hours when you are off the grid, movement that is fun rather than a race, evenings when you do not have to motivate anyone.',
      tradition:
        'Tai Sui makes no particular claim on the Tiger in 2027, so tradition asks no special ritual of you; a touch of red at New Year is simply part of the festival for everyone. The Horse and the Pig are counted among your natural allies, and the Horse also belongs to the Goat’s inner circle this year. Chinese astrology traditionally gives your lucky numbers as 1, 3 and 4, and your lucky colors as blue, gray and orange.',
      mantra: '“I choose what I burn for.”',
      question: 'Who or what is drawing on your energy right now without giving anything back?',
    },
    rabbit: {
      relation: 'Three Harmony (Sān Hé) · Wood feeds Fire',
      intro:
        'The Chinese zodiac has four harmony triangles, and one of them joins the Rabbit, the Goat and the Pig (Sān Hé, 亥卯未). It is the Wood trine, with the Rabbit at its center. In a Goat year you are in familiar company: the qualities the year values—kindness, an eye for beauty, consideration for others—are your own. At the same time your Wood feeds the year’s Fire, which suggests that your gentle talents are in demand: mediating, designing, making spaces where people feel at ease.',
      love:
        'Tradition counts the Goat year among the kinder ones for your love life. Rather than leaning on that, treat it as an invitation to say what you want more clearly. Rabbits sidestep conflict, and sometimes their own wishes go unspoken along the way. 2027 can show you that harmony does not have to mean silence; honesty offered warmly keeps the peace too. If you are single, look for connection where things are lovely to be around: a pottery class, a community garden, a friend’s kitchen.',
      career:
        'The mood of the year can favor creative, advisory and people-centered work, as an atmosphere rather than a promise. If you have long carried an idea involving design, language or people, this may be the moment to take it seriously. Your tact makes you a natural go-between on any team. The real question for 2027 is whether you know your own worth: do you speak up for yourself as well as you do for colleagues? Recognition follows work you are willing to put your name on.',
      family:
        'In your circle you are often the voice that smooths things over and gets everyone to the same table. That can feel lovely and tiring at once. The trine with the Goat and the Pig also works as an image for your relationships: people who feel the way you do are good for you. It could be a year to refresh old friendships or revive a family ritual, a holiday meal, a game night or a day trip like the ones you took years ago.',
      wellbeing:
        'Even a harmonious year can wear you out if you are the one guarding everyone’s mood, since Wood keeps feeding the fire. Places to retreat are not a luxury for you. A quiet room, a few houseplants, a morning with no appointments: small islands like these can carry a lot this year.',
      tradition:
        'As the heart of the Wood trine, the Rabbit is one of the Goat’s closest traditional allies, alongside the Pig, and the Dog is your secret friend. Nothing in the old rules asks you to appease Tai Sui this year, though wearing a little red around New Year is a cheerful custom for anyone. Your lucky numbers, as Chinese astrology traditionally lists them, are 3, 4 and 6; your lucky colors are red, pink, purple and blue.',
      mantra: '“Peace includes what I need, too.”',
      question: 'What wish have you kept to yourself lately just to keep the peace?',
    },
    dragon: {
      relation: 'No branch relation · Fire feeds Earth',
      intro:
        'Classical branch astrology finds no fixed bond between the Dragon and the Goat, no harmony and no clash. Popular match lists often call them an odd couple, and this site counts the Goat among your harder matches. For 2027, though, the elements say more: the Dragon belongs to Earth, and Fire feeds Earth. The Fire Goat year can lend you warmth and backing, only in a quiet way that does not match your taste for the big entrance. Maybe that is the lesson: not every power has to be seen to work.',
      love:
        'Dragons love on a grand scale, with sparkle and conviction. The Goat cares about the small stuff: coffee brought to bed, a follow-up text, remembering what was said last week. Your relationship can gain a lot in 2027 when you turn attention into details. If you sometimes feel misunderstood by a partner, ask whether your strength might also intimidate. Single Dragons can let themselves be surprised by people who do not dazzle at first but stick around.',
      career:
        'Ambition and presence carry you far at work. A Goat year, however, runs on cooperation more than solo achievement. That could mean sharing responsibility, letting someone else’s idea grow big or stepping into a mentoring role. A sober question suits the meeting of Fire and Earth: what are you building that still stands five years from now? Shiny shortcuts deserve a second look this year, and so do projects that depend on you alone.',
      family:
        'Among family and friends you are often the center everything turns around. The Goat year can shift your gaze toward the edges: the quiet sibling, the friend who rarely calls, the coworker who never pushes back. Giving them room can make your circle deeper rather than just bigger. It is also fair to ask, in 2027, who supports you when you are the one running low.',
      wellbeing:
        'Dragons take on too much simply because they can. Wellbeing this year may mean fitting your pace to your days instead of the other way around. A Sunday shaped on purpose, a hobby with no audience or sleeping in without an alarm can be small acts of rebellion for you.',
      tradition:
        'Tradition does not place the Dragon among the signs that need to make peace with Tai Sui in 2027, so no special ritual is called for. Your classic allies are the Rat and the Monkey, your partners in the Water trine, plus the Rooster as secret friend. Chinese astrology traditionally names 1, 6 and 7 as your lucky numbers. Gold, silver and gray are your lucky colors, a fitting palette for a sign that likes to shine.',
      mantra: '“My strength can be quiet.”',
      question: 'When did you last do something good that nobody needed to see?',
    },
    snake: {
      relation: 'Fire group of summer · Snake, Horse, Goat',
      intro:
        'In the Chinese calendar the Snake, the Horse and the Goat share the season of summer and the direction south. Together they form the directional combination of Fire (巳午未). It is not one of the classic pairings, more a family of the same season. Your sign is Fire by nature, and in 2027 Fire also rules the heavenly stem, so there is plenty of warmth in the air. The year may feel familiar, almost like a home game. That is exactly why it helps to notice when intensity tips into overheating.',
      love:
        'Your pull on people is quiet but strong. In a Fire Goat year, feelings may surface more directly than you are used to. Snakes watch for a long time before they open up; this year invites you not only to test trust but to offer it. Jealousy or withdrawal often point to a need you have not voiced. In a committed relationship, a shared project built around beauty, whether a home, a trip or a garden, can bring you closer.',
      career:
        'Strategy and depth are where you shine at work. When enthusiasm runs high around you, you are often the one asking whether the plan actually holds. That role is valuable in 2027, as long as it does not turn into constant doubt. Try pairing each critique with one constructive idea. Long research, careful planning and work that calls for discretion suit the year’s steady heat, and people from your seasonal group, Horses and Goats, can make good collaborators.',
      family:
        'You keep few friendships, but deep ones. Tradition sees people born under the Horse and the Goat as especially close to you in this summer year. Take that as a nudge rather than a rule: notice who makes you laugh and draws you out of your shell. 2027 could also be a good year to share something with family that you have kept to yourself, or to finally let an old grudge go.',
      wellbeing:
        'Where there is a lot of fire, cooling helps: water, shade, stillness. As an image for 2027, that might mean seeking out cool counterweights such as swimming, evening walks or conversations with no goal. Not every ember needs tending. For you, retreat is not a step back but a way of gathering strength.',
      tradition:
        'With the Snake, Horse and Goat sharing the Fire of summer, tradition sees you in good company this year, and no Tai Sui ritual is asked of you. Your classic allies remain the Ox and the Rooster, with the Monkey as secret friend. In Chinese astrology your lucky numbers are traditionally 2, 8 and 9, and your lucky colors black, red and yellow. Black, the color of Water, can be read as a cool counterweight to a very warm year.',
      mantra: '“I can let warmth in without getting burned.”',
      question: 'Which fire in your life could burn lower in 2027 so that another one has room?',
    },
    horse: {
      relation: 'Six Harmony (Liù Hé) · the Goat’s secret friend',
      intro:
        'Chinese tradition treats the Horse and the Goat as a pair. They form one of the six harmonies (Liù Hé, 午未合), the closest bond two animals can share, often described as “secret friends.” On top of that, 2026 was your own year, the Year of the Fire Horse, and on February 6, 2027 you pass the baton to your partner in the zodiac. After twelve months with your sign in the spotlight, the Goat year can feel like a long exhale: less gallop, more arriving.',
      love:
        'The harmony between Horse and Goat has long been read as especially kind to love. Take that as an invitation, not a promise. Horses need freedom, the Goat stands for shelter, and 2027 can show that the two fit together. A home, a shared routine or a promise kept may mean more to you now than it once did. If you are single, pay attention to meetings that feel calm and natural. Not every fire needs to roar to keep you warm.',
      career:
        'At work the year may point you toward allies, people with whom cooperation simply flows. Use that to give the projects you started in your Horse year a stable shape: what began in 2026 can put down roots now. After such a busy stretch, looking back is worth the time. Where did speed help, and where did it cost you energy or goodwill? A calmer rhythm is not standing still; it is how momentum turns into results that last.',
      family:
        'Maybe 2026 brought you plenty of attention, or you needed plenty. In the Goat year the view can turn around: who walked with you through your own year, and who would you like to thank? A handwritten note, a day out together or simply your time can mean a lot. Horses move on fast, so friendships that got lost in the rush deserve some care. Shared habits, like a standing Sunday dinner, give them something to hold on to.',
      wellbeing:
        'After your own year, which folk belief often calls an unsettled one, rest can come first. The Goat year’s love of comfort and beauty suits long dinners, hikes with no destination and time with animals or music. A spot in nature you return to again and again can become an anchor.',
      tradition:
        'Your own year and its Tai Sui customs now lie behind you, and tradition counts the Horse as the Goat’s closest companion. The Tiger and the Dog, your partners in the Fire trine, round out your circle of allies. Chinese astrology traditionally lists your lucky numbers as 2, 3 and 7 and your lucky colors as yellow and green. If you wore red through 2026, you can put it away with thanks; the custom belongs to your own year.',
      mantra: '“I can arrive without standing still.”',
      question: 'What from your Horse year do you want to tend in 2027 before racing on to the next thing?',
    },
    goat: {
      relation: 'Your own year (Běnmìngnián) · meeting Tai Sui',
      intro:
        '2027 is your year, in Chinese your Běnmìngnián (本命年), the year of your own animal. Many people are surprised that tradition does not count it as a lucky year. Instead, the Goat is said to be “meeting Tai Sui,” the deity of the year, and that calls for extra care and attention: what usually runs in the background moves to the front. If you were born in 1967, you also see the Fire Goat return after exactly sixty years, completing a full cycle of the Chinese calendar.',
      love:
        'Your own year can turn your attention inward. Goats are caring and pick up on moods instantly; 2027 invites you to read your own needs with the same sensitivity. What helps you feel safe, and do you say it out loud? With a partner, an honest talk about expectations can take pressure off you both. If you are on your own, there is no hurry. This year works more like a mirror than a shop window.',
      career:
        'Things that have been simmering for a while may become visible at work: feeling underused, carrying too much or wanting more creative tasks. Instead of changing everything at once, it can help to pick one area and approach it deliberately. The year’s Fire feeds your Earth and can lend you courage for ideas of your own. You are generous with credit and help, especially toward others. In your own year, ask whether that generosity includes you.',
      family:
        'Family can matter a great deal in your own year, as support or as a mirror of old patterns. Memories of earlier Goat years may come up: 2015, 2003, 1991 or 1979. What has changed since then? Friendships where you are not always the one giving deserve your attention. Relatives traditionally like to give something red in a Běnmìngnián, and even without the custom, letting the people who love you spoil you a little can feel good.',
      wellbeing:
        'Tradition frames the Běnmìngnián as a year to treat yourself gently. In practice that could mean fewer yeses, more quiet and places where you feel safe and at ease. Your fine sense for atmosphere is a gift, and it also needs somewhere to rest.',
      tradition:
        'Wearing red through your own year is the best-known custom: a red string on the wrist, red socks or a red scarf, often a gift from family. Some Goats also visit a temple to pay respect to Tai Sui. Both are traditions of attentiveness, not protection. Your allies are the Rabbit and the Pig, your trine partners, and the Horse, your secret friend. In Chinese astrology your lucky numbers are traditionally 2 and 7; brown, red and purple are your lucky colors.',
      mantra: '“I come back to myself and begin again.”',
      question: 'What do you want to carry into your next twelve-year cycle, and what can stay behind in this one?',
    },
    monkey: {
      relation: 'Zodiac neighbor · Fire forges Metal',
      intro:
        'The Monkey comes right after the Goat in the zodiac, yet the two share no classic harmony or clash. The tension sits in the elements: your Monkey belongs to Metal, and Fire melts and shapes Metal. In a Fire Goat year you may feel more challenged than usual. But fire is also what turns raw metal into a tool at the forge. 2027 can be the year your many talents take a clearer shape, just ahead of your own Earth Monkey year in 2028.',
      love:
        'You bring wit, curiosity and variety to love. The Goat, by contrast, longs for constancy and emotional depth. This year you might see more clearly where humor helps you dodge closeness. A conversation where you do not have to be clever can change a relationship more than any surprise. If you are single, it could be exciting to meet people who like you not for being entertaining but for being real.',
      career:
        'Fast, inventive and versatile, you rarely run out of ideas at work. Outside pressure, such as new requirements, tighter structures or blunt feedback, may feel like heat in a fire year. Rather than fighting it, ask which skill is being sharpened right now. Monkeys love a clever workaround; a Goat year reminds you that reliability often carries further than ingenuity. Finishing what you start can earn you more respect in 2027 than launching something dazzling.',
      family:
        'You like being out with friends, and your circle tends to be large and colorful. In the Goat year it may be worth deepening a few of those ties rather than collecting new ones. In the family you might be the one who defuses tension with a joke. Watch whether a punchline sometimes stands in for a serious talk that is overdue. An honest word at the right moment can bring more closeness than the best gag.',
      wellbeing:
        'Metal left too long in the fire loses its spring. Give yourself phases this year when you do not have to react: time without your phone, games without winners, movement in fresh air. Boredom is allowed, too. Your best ideas often show up in empty hours with no plan and no audience.',
      tradition:
        'The Monkey is not among the signs tradition sends to pay respect to Tai Sui in 2027, so nothing special is expected of you. Your classic allies are the Rat and the Dragon, who complete your Water trine, and the Snake is counted as your secret friend. Chinese astrology traditionally assigns you the lucky numbers 4 and 9 and the lucky colors white, blue and gold, shades that echo polished metal and clear water.',
      mantra: '“What challenges me gives me shape.”',
      question: 'Which of your many skills deserves real depth in 2027?',
    },
    rooster: {
      relation: 'No branch relation · Yin Fire warms Yin Metal',
      intro:
        'Branch astrology draws no direct line between the Rooster and the Goat. In terms of elements, though, 2027 brings Yin Fire to your Yin Metal: a fine, steady heat that never flares and never quite lets up. Picture a candle slowly warming a piece of silver. For someone who likes everything under control, the year can turn into an exercise in calm. Not every uneven spot needs polishing for something to shine.',
      love:
        'Roosters often show affection by improving things: advice, organization, a critical eye. In the Goat year, love may be more about acceptance. What do you like about your partner precisely because it is imperfect? A compliment with no “but” attached can do a lot in 2027. If you are single, take an honest look at your inner checklist. The right person may not be on it at all.',
      career:
        'At work you are thorough, precise and dependable. If 2027 calls for more flexibility, improvising or attention to moods, that may grate on you. At the same time, your accuracy is worth even more in a soft year when you offer it kindly. Try framing corrections as questions and see how a team responds. Make room for joy on your calendar, too: something beautiful that serves no purpose can refresh your best work.',
      family:
        'In the family you often take charge of routines, dates and order. That is valuable, yet it can leave others feeling managed. The Goat year invites you to hand over the reins now and then and watch what happens when something is done differently from your plan. Friendships with creative, unconventional people can loosen you up in 2027, and you may discover a playful side that rarely gets room in daily life.',
      wellbeing:
        'Slow pressure often shows up late. Watch for quiet signs of strain this year, such as small things irritating you more than usual. A morning ritual that belongs only to you can keep the day from starting in battle mode. Beauty helps, too: flowers for no reason, a concert, a table that is not for work.',
      tradition:
        'Tai Sui asks nothing special of the Rooster in 2027, and tradition reads the year’s slow warmth as workable for your Metal. The Ox and the Snake, your partners in the Metal trine, are counted as allies, with the Dragon as your secret friend. Your lucky numbers in Chinese astrology are traditionally 5, 7 and 8, and your lucky colors gold, brown and yellow, warm tones that suit a candlelit year.',
      mantra: '“Good enough is sometimes exactly right.”',
      question: 'What could you let go of in 2027 that is not perfect and still good?',
    },
    dog: {
      relation: 'Punishment (Xíng) and Break (Pò) · Earth fed by Fire',
      intro:
        'Classical astrology ties the Dog to the Goat through a double tension. Both belong to the punishment group of Ox, Goat and Dog (丑未戌), which tradition calls the punishment of power, and the pair also forms a break (Pò, 戌未破). Behind the stern terms sits a simple theme: duty, loyalty and recognition that does not arrive. 2027 can invite you to see where you give a lot and get little back, and whether that is truly what you want. Your Dog belongs to Earth, and the year’s Fire nourishes it.',
      love:
        'You are loyal and protective, which is exactly why it can hurt in a Goat year when affection does not come back the way you give it. Instead of keeping quiet score, try an open word: what, concretely, would you like? You may find that your partner simply expresses love in another language. If you are single, ask yourself whether you attract people who need your care rather than people who return it.',
      career:
        'You stand up for fairness and quality at work. If decisions in 2027 strike you as unfair, your sense of justice may flare. The art of the year lies in taking a stand without wearing yourself out in every conflict. Pick your battles. Putting agreements in writing can help, not out of distrust, but so that loyalty rests on clarity. Recognition you ask for plainly is still recognition, and asking is allowed.',
      family:
        'Family and friends are sacred to you. That is why it can sting to find yourself in a role you never chose: the peacemaker, the protector, the rescuer. The old teaching about the punishment between Ox, Goat and Dog can be read as a reminder not to confuse loyalty with self-sacrifice. Anyone who truly cares about you can also hear a no. It may be a good year to work out new arrangements with the people close to you.',
      wellbeing:
        'Someone who always keeps watch finds it hard to rest. Allow yourself deliberate times in 2027 when you are responsible for no one: long walks, an evening with old friends where you have nothing to prove, a day without the news. Fairness toward yourself belongs here too, the same patience you give others so easily.',
      tradition:
        'Because of the punishment and the break with the Goat, the Dog is one of the signs that traditionally pay respect to Tai Sui in 2027. That might mean a temple visit or a red cord worn on the wrist, kept as a sign of attention rather than a charm that works. Your allies, by tradition, are the Tiger and the Horse, with the Rabbit as secret friend. Chinese astrology gives your lucky numbers as 3, 4 and 9 and your lucky colors as red, green and purple.',
      mantra: '“I give out of love, not out of duty.”',
      question: 'Where are you waiting for thanks you could give yourself?',
    },
    pig: {
      relation: 'Three Harmony (Sān Hé) · Water meets Fire',
      intro:
        'The Pig, the Rabbit and the Goat form the Wood trine of Chinese tradition (Sān Hé, 亥卯未). The Pig opens the triangle and the Goat closes it, so in a Goat year you stand in a kind of family relationship to the year itself. The elements add an interesting friction: your Pig belongs to Water, while the year belongs to Fire. Harmony and tension at once can make 2027 a year for finding a new balance between closeness and boundaries.',
      love:
        'Warm, generous and fond of the good life for two, you share the Goat year’s love of comfort and pleasure, so romance in 2027 can feel sensual and cozy. At the same time, the image of water and fire is a reminder that two people may run at different temperatures. If you adjust yourself to keep the peace, check whether your own rhythm still has room. Singles may find connection wherever people eat, laugh or celebrate together.',
      career:
        'The year can create a good atmosphere for teamwork, hospitality and creative projects. Your good nature is an asset, though it may lead you to take on more than was agreed. One simple boundary, such as a clear end to the workday or naming which tasks are yours, can keep both your joy and your overview intact. Big promises from others can wait for a calm second look. Recognition comes more easily when people can see where your part ends.',
      family:
        'Hospitality is one of your loveliest sides. In 2027 your home could become a meeting place for family and friends, which fits the sociable mood of the Goat year. Just make sure giving and receiving stay in balance. The harmony with the Rabbit and the Goat may also show in people of those signs feeling especially close to you. Treat that as a friendly thought, not a rule: what matters is who does you good.',
      wellbeing:
        'Water can put out a fire or let the fire warm it. For your wellbeing this year, that image could mean choosing consciously what warms you and what drains you. Pleasure recharges you; balance might come from time near water or quiet hours nobody plans. An evening alone with a good book can feed you as much as a full house.',
      tradition:
        'As the opening of the Wood trine, the Pig is counted among the Goat’s traditional allies in 2027, together with the Rabbit, and the Tiger is your secret friend. No Tai Sui ritual is asked of you this year. Chinese astrology traditionally lists your lucky numbers as 2, 5 and 8 and your lucky colors as yellow, gray and brown, earthy shades that tradition links with steadiness.',
      mantra: '“I can enjoy life and still keep my limits.”',
      question: 'Which invitation do you want to accept in 2027, and which can you kindly decline?',
    },
  },
}
