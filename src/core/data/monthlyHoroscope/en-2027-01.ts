/**
 * Monthly horoscope January 2027, English (US market). Written natively for US readers from the
 * same computed sky and the same key days as the German issue (de-2027-01.ts), not translated
 * line by line. Every dated statement follows from the computed sky of January 2027
 * (src/features/astro/monthly/sky.ts, Zurich time, CET) and is checked in
 * src/features/astro/monthly/content.test.ts:
 *   January 7   Venus moves from Scorpio into Sagittarius (09:53); New Moon in Capricorn (9:25 p.m.)
 *   January 10  Mars stations retrograde at 10° Virgo (14:01), retrograde until spring
 *   January 13  Mercury moves from Capricorn into Aquarius (07:06)
 *   January 15  First Quarter Moon in Aries
 *   January 20  Sun enters Aquarius (08:29)
 *   January 22  Full Moon in Leo (1:17 p.m.)
 *   January 29  Last Quarter Moon in Scorpio
 *   All month: Jupiter retrograde in Leo (since mid-December), Uranus retrograde in Gemini,
 *   Saturn and Neptune in Aries, Pluto in Aquarius.
 *   Moon in the signs: Scorpio 1–3, Sagittarius 3–6, Capricorn 6–8, Aquarius 8–11, Pisces 11–13,
 *   Aries 13–16, Taurus 16–18, Gemini 18–20, Cancer 20–22, Leo 22–24, Virgo 24–26,
 *   Libra 26–28, Scorpio 28–31, Sagittarius from 31.
 * "Areas" (houses, sectors) are whole-sign solar houses counted from the sun sign, as on the
 * yearly pages.
 *
 * Editorial line: astrology as a mirror for reflection. No predictions of events, no health,
 * money or legal advice; "can", "may", "invites", never "will happen".
 */
import type { MonthlyIssue } from './index'

export const EN_2027_01: MonthlyIssue = {
  key: '2027-01',
  year: 2027,
  month: 1,
  published: new Date('2026-12-12T00:00:00Z'),
  modified: new Date('2026-12-12T00:00:00Z'),
  hubIntro:
    'How might January 2027 feel for your zodiac sign? Here you’ll find a monthly outlook for all 12 signs, covering love, career and money, your wellbeing and the dates worth circling. The dates are calculated astronomically; the readings are an invitation to reflect, not a forecast.',
  hubOverview: [
    'January opens with the Sun in Capricorn, and on January 7 at 9:25 p.m. CET the New Moon arrives in the same sign. That suits the start of a year: Capricorn stands for structure, commitment and staying power. The same day, Venus leaves Scorpio for Sagittarius, and the mood in love and friendship turns more open, more curious and a good deal less heavy.',
    'The month’s sharpest turn comes on January 10, when Mars stations at 10° Virgo and goes retrograde until spring. While Mars backs up, plans often move more slowly than you’d like, which makes this a better time to review what you’ve already started than to keep launching new things. Jupiter has been retrograde in Leo since mid-December, and Uranus is retrograde in Gemini too. Overall, January leans more toward looking back than leaping ahead.',
    'In the second half of the month the sky tilts toward Aquarius: Mercury moves there on January 13 and the Sun follows on January 20, pulling conversations, ideas and community into the foreground. The Full Moon in Leo on January 22 at 1:17 p.m. CET is the counterweight, asking how much room you make for yourself and your heart. With the Last Quarter Moon in Scorpio on January 29, the month winds down on a quieter note.',
  ],
  signs: {
    aries: {
      description:
        'Aries monthly horoscope for January 2027: Saturn in your sign, a New Moon for your career, Mars retrograde. Love, work, wellbeing and key dates.',
      teaser: 'The New Moon in Capricorn lights up your career sector just as your ruler Mars shifts into reverse on January 10.',
      overview: [
        'Your January carries a striking double signature. The New Moon on January 7 lands in your 10th house of career, ambition and reputation, while Saturn spends the entire month in your own sign. Both are about responsibility. The point isn’t to win something quickly; it’s to decide, honestly, what you’re willing to put your name on this year.',
        'Of all the planets to slow down, it’s your ruler Mars that turns retrograde in Virgo on January 10, backing through your 6th house of daily work and routines. For a sign that loves to hit the ground running, that’s a genuine patience test. You may feel the engine sputter whenever you try to do everything at once. The invitation: tune up your systems first, then step on the gas.',
      ],
      love: [
        'Until January 7, Venus is in Scorpio, your 8th house of intimacy and deep bonds, so the first days of the year can run hot, with conversations that go further than usual. Then Venus crosses into Sagittarius, a fire sign like you: love gets lighter and more adventurous, hungry for shared plans, road trips or new ideas. If you’re single, you may notice a pull toward people who bring a different horizon with them.',
        'The Full Moon in Leo on January 22 shines into your 5th house of flirting, play and pure enjoyment. With Jupiter retrograde there, an old crush or a passion you set aside may come back around. Look at how much of it still feels alive today.',
      ],
      career: [
        'At work, the New Moon on January 7 is your starting line. Name a goal that still holds up once the first rush of enthusiasm fades. Saturn in your sign rewards consistency, not the big splashy move. And with Mars retrograde in your workday sector, it pays to clear the backlog before you say yes to anything new.',
        'From January 13, Mercury travels through Aquarius, your 11th house of networks and friends. A chat with your team or someone from a group you belong to can spark an idea. On the money side, this month favors keeping the big picture in view over impulse buys.',
      ],
      wellbeing: [
        'Mars is your inner engine, and when it runs backward your energy can feel like it has the parking brake on. Rather than fighting that, you can experiment with the daily rhythm that actually fits you. This month, small steady habits give you more footing than all-out pushes.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'New Moon in Capricorn', text: 'A New Moon at the top of your chart: a good evening to boil your goal for the year down to one sentence.' },
        { date: '2027-01-10', title: 'Mars turns retrograde', text: 'Your ruling planet turns inward. Check which everyday tasks want to be finished first.' },
        { date: '2027-01-15', title: 'First Quarter Moon in Aries', text: 'The Moon is in your sign: you can feel more clearly what you want and take a first step toward it.' },
        { date: '2027-01-22', title: 'Full Moon in Leo', text: 'Joy, flirting and creativity step into the light. Make time for something that’s simply fun.' },
      ],
    },
    taurus: {
      description:
        'Taurus monthly horoscope for January 2027: Venus in your partnership sector, Mercury and the Sun at the top of your chart, a Full Moon at home.',
      teaser: 'January carries you from the long view of the Capricorn New Moon to more visibility at work once Mercury and the Sun move into Aquarius.',
      overview: [
        'The Capricorn New Moon on January 7 falls in your 9th house of learning, travel and the beliefs you live by. As a fellow earth sign, you’re at home with this energy: it favors plans with real substance. Maybe this is the year you study something that widens your outlook, or finally book a trip to the place that has been calling your name for ages.',
        'In the second half of the month, the emphasis shifts. Mercury moves into your career sector on January 13, and the Sun follows on January 20. All of a sudden you’re more visible, and people want to know what you’re planning. At the same time, the Full Moon in Leo on January 22 reminds you that home deserves some of your attention, too.',
      ],
      love: [
        'Venus, your ruling planet, starts the month in Scorpio, your opposite sign and 7th house of partnership. The first days of January can make relationships feel intense, and an honest talk about needs and expectations can bring you closer. On January 7, Venus moves on into Sagittarius and your 8th house: intimacy, trust and what the two of you share become the heart of the matter.',
        'From January 10, Mars backs through your 5th house of romance and pleasure. If you’ve just fallen for someone, you may need a bit of patience. If you’re single, someone from your past could reappear. You don’t have to decide on the spot whether it turns into anything more.',
      ],
      career: [
        'From January 13, Mercury sits at the top of your chart in Aquarius, your 10th house. It’s a good window to pitch ideas or talk with your manager about where you’re headed. Once the Sun joins on January 20, your professional profile gains weight. Show what you’re working on instead of quietly hoping someone will notice.',
        'Where money is concerned, shared expenses deserve a look: Venus in Sagittarius touches your sector of joint resources. Clearing up open questions early also takes pressure off the relationship.',
      ],
      wellbeing: [
        'The Full Moon in Leo falls in your 4th house of home and family, where Jupiter is retrograde. You may crave a retreat where no one needs anything from you. Cozy nights in, a freshly decluttered room or a long, slow dinner with people you trust can restore you more than you’d expect this month.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Venus enters Sagittarius', text: 'Your ruler leaves your opposite sign. In relationships, trust now counts for more than keeping score.' },
        { date: '2027-01-13', title: 'Mercury enters Aquarius', text: 'Talking about your career plans gets easier. Know what you want to say before you say it.' },
        { date: '2027-01-17', title: 'The Moon in your sign', text: 'A day when you can sense exactly what does you good. Set aside a few hours just for you.' },
        { date: '2027-01-20', title: 'Sun enters Aquarius', text: 'For four weeks your career sector is in the spotlight. What would you like to be known for?' },
        { date: '2027-01-22', title: 'Full Moon in Leo', text: 'Home and family ask for attention. A night in can accomplish more than another meeting.' },
      ],
    },
    gemini: {
      description:
        'Gemini monthly horoscope for January 2027: Venus in your partnership sector, Mercury in Aquarius from January 13, Mars retrograde at home.',
      teaser: 'Venus moves into your opposite sign and warms up January for relationships, while Mars stalls a few projects at home.',
      overview: [
        'Your year opens with a New Moon in your 8th house, the territory of trust, commitment and shared resources. January 7 invites you to notice where you lean on other people and where they lean on you. This is about real depth rather than small talk, which can be a fascinating stretch for an air sign who usually keeps things moving.',
        'Your ruler Mercury enters Aquarius on January 13, a fellow air sign, and moves into your 9th house of learning, travel and the bigger picture. After that, your thinking flows more freely. Uranus stays retrograde in your own sign all month: a change that has been with you for a while is now being absorbed rather than pushed forward.',
      ],
      love: [
        'The sweetest moment of the month for love comes on January 7, when Venus moves into Sagittarius, your partnership sector. She stays there into early February and makes connecting with people easier. In a relationship, new warmth can grow, especially if you try something new together. If you’re single, you may find yourself reaching out more openly than usual.',
        'The Full Moon in Leo on January 22 falls in your 3rd house of communication. A conversation that has been hanging in the air is ready to happen. Say what you mean, then ask what the other person actually heard.',
      ],
      career: [
        'With Mercury in Aquarius from January 13, your appetite for fresh input grows: a class, a certificate program or a project with an international angle. The Sun joins this sector on January 20. Just be selective about which plans you truly want to follow through on, since you tend to have more ideas than hours.',
        'Financially, the Capricorn New Moon draws your eye to what you share with others: contracts, split costs or arrangements with partners. A sober overview at the start of the year can save you a lot of low-grade worry.',
        'Saturn stays in Aries all month, in your 11th house of friends and networks. A handful of dependable contacts is worth more right now than a long list of loose ones. Consider which groups you genuinely want to invest in and where you keep showing up out of habit.',
      ],
      wellbeing: [
        'Mars turns retrograde in Virgo on January 10, in your 4th house of home and family. Plans for your living space may stall, and old family tensions can flare up briefly. A quiet corner of your own helps you sort your thoughts. Notice when your mind gets too crowded, and give yourself some deliberate silence when it does.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Venus enters Sagittarius', text: 'Venus arrives in your opposite sign, and relationships get a tailwind for several weeks.' },
        { date: '2027-01-10', title: 'Mars turns retrograde', text: 'Not everything at home goes according to plan. Postponing a renovation beats rushing it.' },
        { date: '2027-01-13', title: 'Mercury enters Aquarius', text: 'Your ruler in a fellow air sign: reading, learning and trading ideas come especially easily.' },
        { date: '2027-01-19', title: 'The Moon in your sign', text: 'You’re curious and chatty. Spend the day with people who inspire you.' },
        { date: '2027-01-22', title: 'Full Moon in Leo', text: 'One candid word can clear up something that has gone unsaid for too long.' },
      ],
    },
    cancer: {
      description:
        'Cancer monthly horoscope for January 2027: New Moon in your partnership sector, Full Moon and Jupiter in your money sector, Mars retrograde.',
      teaser: 'The New Moon in Capricorn, your opposite sign, puts relationships front and center, while the Full Moon in Leo turns to your finances.',
      overview: [
        'The New Moon on January 7 is in Capricorn, your opposite sign. For you, it’s the New Moon of relationships: partnership, close friendships and professional alliances. You may ask yourself which connections truly hold you and where you give more than comes back. That’s no reason for drastic decisions, but it is a good moment for clarity.',
        'Two weeks later, on January 22, the Full Moon rises in Leo, your 2nd house of money and self-worth. Jupiter has been retrograde there since mid-December. Together they invite you to measure your value not only in dollars, but also by what you give to others and what you allow yourself.',
      ],
      love: [
        'With the New Moon in your partnership sector and Mercury there until January 13, one-on-one conversations carry extra weight. Say what you hope for in the new year, even if the words don’t come easily. Until January 7, Venus is in Scorpio, your 5th house of romance, which gives the first days of the year a tender, dreamy tone.',
        'Then Venus moves into Sagittarius and your 6th house of daily life. Love turns more everyday but no less precious: small gestures, shared routines and showing up for each other matter more now than grand declarations.',
        'In the background, Uranus is moving backward through Gemini, your 12th house. Feelings may surface that you can’t name right away. Give them time before you try to explain them to your partner. Often it’s only in hindsight that their message becomes clear.',
      ],
      career: [
        'Saturn spends the whole month in Aries, your 10th house of career and public standing. It asks which responsibilities you truly want to carry. When Mars turns retrograde in your communication sector on January 10, emails, agreements and negotiations can drag. Read contracts twice, and build some slack into your calendar.',
        'Money-wise, the Full Moon on January 22 is a moment to take stock. What have you earned over the past months, and where did it go? A clear-eyed look helps more than worrying does.',
      ],
      wellbeing: [
        'Mercury enters your 8th house of transformation and deep feeling on January 13, and the Sun follows on January 20. In the second half of the month you may want more time alone to process what’s stirring inside. A journal, a walk by the water or a heart-to-heart with someone you trust can help bring you back to yourself.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'New Moon in Capricorn', text: 'The New Moon in your partnership sector: what do you want from the people by your side?' },
        { date: '2027-01-10', title: 'Mars turns retrograde', text: 'Agreements and errands can drag on. A little patience spares you a lot of frustration.' },
        { date: '2027-01-21', title: 'The Moon in your sign', text: 'A day when your feelings are reliable guides. Trust your gut.' },
        { date: '2027-01-22', title: 'Full Moon in Leo', text: 'Taking stock in your money sector: what is genuinely worth it to you?' },
      ],
    },
    leo: {
      description:
        'Leo monthly horoscope for January 2027: Full Moon in your sign on January 22, Jupiter retrograde, Venus in your romance sector. Love, work, key dates.',
      teaser: 'The Full Moon on January 22 rises in your own sign, and Venus brightens the whole month for love.',
      overview: [
        'This January belongs to you in a special way: on January 22, the Full Moon is in your own sign. Jupiter, the planet of growth, is in Leo as well and has been retrograde since mid-December. That turns the month into a time of looking back at yourself. How did you show up over the past year, and how do you want to be seen from here on?',
        'From January 20, the Sun moves through Aquarius, your opposite sign. The focus shifts to the people across the table from you: partners, sweethearts, business relationships. The Full Moon links both ends of that axis and asks how much space you claim for yourself and how much you leave for others.',
      ],
      love: [
        'On January 7, Venus moves into Sagittarius, your 5th house of flirting, play and heartfelt fun. For a fire sign like you, it’s one of the loveliest setups of the winter. Romance, laughing together and spur-of-the-moment plans get room to breathe. If you’re single, feel free to put yourself out there without locking anything in.',
        'From January 13, Mercury travels through your partnership sector. Talking about your future together, or about habits that drive you both a little crazy, gets easier now. Just listen as generously as you speak.',
      ],
      career: [
        'The New Moon on January 7 falls in your 6th house of daily work and routines. It’s not a glamorous kickoff, but it’s a useful one: which habits help you, and which hold you back? Small improvements now can carry you through the whole year.',
        'Mars turns retrograde in your money sector on January 10. Bigger purchases or salary talks call for more preparation than usual. Look at your spending with a cool head, and don’t let impatience set the pace.',
        'From January 20, with the Sun in your partnership sector, professional collaborations benefit from your openness. A conversation on equal footing with a business partner or a client can move more than a solo push. Saturn in Aries, your 9th house of higher learning, favors building knowledge thoroughly rather than fast.',
      ],
      wellbeing: [
        'A Full Moon in your own sign can stir things up. Around January 22 you may feel unusually sensitive or unusually wired. Give yourself moments in those days when you don’t have to shine. Even the most radiant Leo needs downtime to keep that warmth going.',
        'Until January 7, Venus is in Scorpio, your 4th house of home. The first days of the year are perfect for making your place feel good and recharging before the month picks up speed.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Venus enters Sagittarius', text: 'Venus in a fellow fire sign: flirting, play and romance get a fresh spark.' },
        { date: '2027-01-10', title: 'Mars turns retrograde', text: 'Money questions call for patience. Hold off on big purchases if you’re unsure.' },
        { date: '2027-01-20', title: 'Sun enters Aquarius', text: 'Your opposite sign lights up. For four weeks, relationships take center stage.' },
        { date: '2027-01-22', title: 'Full Moon in Leo', text: 'The Full Moon in your sign: a moment to celebrate what you’ve accomplished and to release whatever makes you play small.' },
      ],
    },
    virgo: {
      description:
        'Virgo monthly horoscope for January 2027: Mars turns retrograde in your sign on January 10, New Moon in your romance sector. Love, work, key dates.',
      teaser: 'Mars turns retrograde in your sign on January 10 and invites you to find a pace that truly fits you.',
      overview: [
        'Mars has been in your sign since late November, and on January 10 it stands still at 10° Virgo before turning retrograde. For you, this is the defining shift of the month. Energy that has been flowing outward now turns inward. You may notice that plans you launched with plenty of drive are asking for a second draft.',
        'At the same time, the New Moon in Capricorn on January 7, a fellow earth sign, gives you a warm fresh start in your 5th house of joy, creativity and love. It’s a lovely contrast: while Mars is tapping the brakes, the New Moon nudges you to enjoy something purely because it makes you happy.',
      ],
      love: [
        'With the New Moon in your romance sector, January may turn out more romantic than you’d guess. Mercury, your ruler, is there too until January 13: affectionate words, a handwritten note or a sincere compliment can go a long way. From January 7, Venus is in Sagittarius, your 4th house of home, and evenings together on the couch take on new meaning.',
        'Mars retrograde in your sign can make you shorter on patience, even with the people you love. If you catch yourself snapping, ask whether the irritation is really about them.',
      ],
      career: [
        'Mercury moves into your 6th house of work on January 13, and the Sun follows on January 20. You can streamline workflows, tidy up lists and simplify processes, which is exactly where you excel. Just watch that you don’t get lost in the fine print while Mars is slowing you down anyway.',
        'Uranus is retrograde in Gemini all month, in your 10th house of career. Career changes you’ve sensed coming need a little more time to take shape. With money, the month rewards care over experiments.',
        'Saturn stays in Aries throughout January, in your 8th house of shared finances and obligations. If you want to sort out contracts, insurance or split costs, start with a calm overview. With clear numbers in front of you, the decisions come more easily later.',
      ],
      wellbeing: [
        'The Full Moon on January 22 falls in your 12th house of retreat and reflection. Together with Mars retrograde in your sign, there’s a strong case for scheduling real breaks this month. Allow yourself quiet stretches with no screen and no to-do list. Rest isn’t a luxury; it’s part of the plan.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'New Moon in Capricorn', text: 'A fresh start for joy and creativity. What would you love to do again just for the fun of it?' },
        { date: '2027-01-10', title: 'Mars turns retrograde in your sign', text: 'Your tempo is changing. See which projects need revision rather than speed.' },
        { date: '2027-01-13', title: 'Mercury enters Aquarius', text: 'Your ruler moves into your work sector: getting organized comes naturally now.' },
        { date: '2027-01-22', title: 'Full Moon in Leo', text: 'A day for stillness and looking inward. Whatever you let go of makes room.' },
        { date: '2027-01-25', title: 'The Moon in your sign', text: 'You see more clearly what matters to you. A good day for a personal check-in.' },
      ],
    },
    libra: {
      description:
        'Libra monthly horoscope for January 2027: New Moon at home, Saturn in your partnership sector, the Sun in your romance sector from January 20.',
      teaser: 'January starts at home for you and ends on a lighter note once the Sun enters your romance sector on January 20.',
      overview: [
        'The Capricorn New Moon on January 7 falls in your 4th house of home, family and roots. You’re looking for solid ground under the new year. Maybe you want to rearrange your space, settle an old family matter or simply spend more time in the place where you feel safest.',
        'From mid-month, things lighten up. Mercury moves into Aquarius on January 13 and the Sun follows on January 20, bringing a fellow air sign’s lightness to your 5th house of joy, love and creativity. The second half of the month brings more appetite for play, for meeting people and for anything that makes your heart feel lighter.',
      ],
      love: [
        'Saturn spends the whole month in Aries, your opposite sign. In relationships, the theme is commitment: what are you both willing to carry together? That may sound serious, but it builds trust. From January 20, the Sun in your romance sector brings warmth and spontaneity back into the picture.',
        'Venus, your ruler, moves into Sagittarius on January 7, into your 3rd house of communication. Flirty texts, long talks and little day trips can bring you closer than usual right now.',
      ],
      career: [
        'Until January 7, Venus is in Scorpio, your 2nd house of money and self-worth. It’s a good moment to look at where your money goes and whether that lines up with your values. After that, conversation takes the lead: with Venus in Sagittarius, negotiating in a friendly, persuasive way comes easily to you.',
        'The Full Moon in Leo on January 22 illuminates your 11th house of networks and friendships, where Jupiter is retrograde. A contact from the past may matter again. Nurture those ties without expecting anything back right away.',
        'Uranus is retrograde in Gemini, your 9th house of learning and worldview. A plan that has been on your mind for a while still needs time to ripen.',
      ],
      wellbeing: [
        'From January 10, Mars is retrograde in your 12th house of retreat and the unseen. You may feel a restlessness that has no obvious source. Getting outside and moving, a quiet evening or a talk with someone close can help loosen it. You don’t always have to keep everything in balance.',
        'With the Sun in Aquarius from January 20, your appetite for culture, music and beautiful things returns. A concert, an afternoon at a museum or a creative project can give you exactly the lightness you may have missed in the first half of the month.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'New Moon in Capricorn', text: 'The New Moon in your home sector. What do you need to feel sheltered this year?' },
        { date: '2027-01-13', title: 'Mercury enters Aquarius', text: 'Creative ideas and playful banter get a boost.' },
        { date: '2027-01-20', title: 'Sun enters Aquarius', text: 'Four weeks with more ease in love and leisure begin.' },
        { date: '2027-01-22', title: 'Full Moon in Leo', text: 'Friendships are in the spotlight. Who shows up for you, and who do you show up for?' },
        { date: '2027-01-27', title: 'The Moon in your sign', text: 'A day for beauty and harmony. Treat yourself to something that restores your equilibrium.' },
      ],
    },
    scorpio: {
      description:
        'Scorpio monthly horoscope for January 2027: Venus leaves your sign, Full Moon and Jupiter in your career sector, Last Quarter Moon on January 29.',
      teaser: 'Venus says goodbye to your sign on January 7, and the Full Moon in Leo puts your career in the spotlight.',
      overview: [
        'You start the year with Venus in your sign. Until January 7 she works like a warm glow around you: you’re magnetic, and people seek you out. Then she moves into Sagittarius, your 2nd house of money and self-worth. The question shifts from how you come across to what you’re worth and what’s worth something to you.',
        'On January 22, the Full Moon is in Leo, your 10th house of career, where Jupiter has been retrograde since mid-December. A project or role may reach a high point or call for an honest evaluation. On January 29, the Last Quarter Moon falls in your sign and invites you to take stock.',
      ],
      love: [
        'The first days of January are especially tender for you. Venus in your sign amplifies your depth and your capacity for closeness. If there’s something important you want to say, the days before January 7 are ideal. After that, love gets more hands-on: with Venus in your money sector, affection often shows up as actions, sharing and taking care of each other.',
        'Mercury moves into your 4th house of home and family on January 13, and the Sun follows on January 20. Conversations about living together, about where you come from or about plans for your home gain weight.',
      ],
      career: [
        'The Full Moon on January 22 is your career moment of the month. What you’ve built over the past six months becomes visible, both what’s working and what’s still murky. Because Jupiter is retrograde, looking back pays off: which goals still fit who you are now? Saturn in Aries asks for more structure in your day-to-day work.',
        'Mars, one of your two rulers, turns retrograde on January 10 in your 11th house of networks and teams. Group projects can stall. Clarify who’s responsible for what before misunderstandings dig in. With money, Venus in Sagittarius favors decisions that are generous but well thought through.',
      ],
      wellbeing: [
        'The New Moon on January 7 falls in your 3rd house of communication and everyday comings and goings. Small changes to your routine, a new walking route or a book that challenges you can give you fresh energy. If feelings intensify toward the end of the month, take time to sort through them instead of pushing them down.',
        'Uranus is moving backward through Gemini, your 8th house. Old questions about trust and control may quietly resurface. You don’t have to solve them right away. Acknowledging them honestly is enough.',
      ],
      keyDays: [
        { date: '2027-01-02', title: 'The Moon in your sign', text: 'The Moon and Venus are both with you. A beautiful day for closeness and deep conversation.' },
        { date: '2027-01-07', title: 'Venus enters Sagittarius', text: 'Venus leaves your sign. Now the focus turns to self-worth and what truly matters to you.' },
        { date: '2027-01-22', title: 'Full Moon in Leo', text: 'Your career sector in the spotlight: celebrate what worked, and name what needs to change.' },
        { date: '2027-01-29', title: 'Last Quarter Moon in Scorpio', text: 'The Moon in your sign: release whatever you don’t want to carry further into the new year.' },
      ],
    },
    sagittarius: {
      description:
        'Sagittarius monthly horoscope for January 2027: Venus in your sign from January 7, New Moon in your money sector, Mars retrograde at work.',
      teaser: 'Venus enters your sign on January 7 and makes you especially magnetic for several weeks.',
      overview: [
        'On January 7, Venus moves into your sign and stays until early February. That’s a gift for the start of the year: you come across as warm, open and full of life, and people pick up on it. The same evening, the New Moon in Capricorn falls in your 2nd house of money, possessions and self-worth. So January pairs your natural glow with the question of what truly keeps you grounded.',
        'Your ruler Jupiter spends the whole month retrograde in Leo, your 9th house of travel, learning and worldview. The Full Moon on January 22 lands there, too. You may be mulling over a trip you’ve been planning forever, or a belief that has quietly shifted.',
      ],
      love: [
        'With Venus in your sign, January is your month for love. You can show what you feel without putting on an act. In a relationship, you bring fresh air and humor. If you’re single, stay curious and say yes to invitations, even the unexpected ones. The days before January 7, while Venus is still in Scorpio and your 12th house, are quieter and more private, maybe with a feeling you’re keeping to yourself for now.',
        'Uranus is retrograde all month in Gemini, your opposite sign. Relationships that have changed a lot lately need time to settle into their new shape. Leave room for what’s still unfolding.',
      ],
      career: [
        'Mars turns retrograde in your 10th house of career on January 10. Projects may be delayed, and decisions from higher up may keep you waiting. That can be frustrating, especially when you’re itching to move. Use the time to tie up loose ends cleanly and strengthen your position.',
        'The Capricorn New Moon invites you to get your finances in order for the year. From January 13, Mercury is in your communication sector, and negotiations or inquiries go more smoothly. Even so, check the numbers carefully before you commit.',
        'From January 20, the Sun joins Mercury in Aquarius, your 3rd house of everyday contact. Quick exchanges, phone calls and impromptu meetups accomplish more now than long sessions around a table. Jot your ideas down before they disappear into the daily shuffle.',
      ],
      wellbeing: [
        'Saturn is in Aries all month, in your 5th house of joy and creativity. Fun may feel a bit like homework right now. Let yourself enjoy hobbies without any pressure to perform. Movement you love and time outdoors help keep your inner fire lit. On January 31 the Moon returns to your sign, a lovely way to close out the month.',
      ],
      keyDays: [
        { date: '2027-01-04', title: 'The Moon in your sign', text: 'A good day to dream up plans and get excited about the year ahead.' },
        { date: '2027-01-07', title: 'Venus enters Sagittarius', text: 'Venus in your sign: your charisma gets a tailwind for several weeks.' },
        { date: '2027-01-10', title: 'Mars turns retrograde', text: 'At work, revising beats charging ahead for now.' },
        { date: '2027-01-22', title: 'Full Moon in Leo', text: 'Wanderlust and new ideas: what do you want to learn or explore this year?' },
      ],
    },
    capricorn: {
      description:
        'Capricorn monthly horoscope for January 2027: New Moon in your sign on January 7, Mercury and the Sun in your money sector. Love, work, key dates.',
      teaser: 'The New Moon on January 7 is in your own sign: your personal New Year’s moment.',
      overview: [
        'For you, the year begins twice: once with the calendar and again with the New Moon on January 7 in your own sign. The Sun stays with you until January 20, Mercury until January 13. This is your personal New Year’s moment. What intention do you want to carry into this year, and how will you know you’re staying true to it?',
        'After that, the emphasis moves into your 2nd house of money and self-worth. Mercury enters Aquarius on January 13 and the Sun on January 20. The second half of the month is a good time to organize your finances, rethink your rates or get clear on what your work is really worth.',
      ],
      love: [
        'Until January 7, Venus is in Scorpio, your 11th house of friendships. A friendship may grow closer, or you may realize how much your circle means to you. Then Venus moves into Sagittarius, your 12th house: love turns quieter, more intimate, perhaps a little mysterious. Not everything has to go public right away.',
        'The Full Moon on January 22 falls in your 8th house of trust and emotional intimacy. Opening up about feelings you usually keep on a tight leash can be a relief.',
      ],
      career: [
        'With the New Moon in your sign, you’re in a strong position to set the agenda for your year. Set goals that fit you, not other people’s expectations. Mars turns retrograde on January 10 in your 9th house of higher learning and travel. Courses, study plans or business trips may get pushed back. Ask whether they really serve you before you invest time and money.',
        'Financially, the second half of the month is strong. With Mercury in Aquarius from January 13, you can hold productive conversations about fees or salary, provided you know your numbers cold. And the Full Moon on January 22 shows where shared money needs clear agreements.',
      ],
      wellbeing: [
        'Your ruler Saturn spends the whole month in Aries, your 4th house of home and family. You may be shouldering a lot of responsibility there right now. Make sure your refuge actually stays a refuge. A firm end to the workday and time with no obligations help you pace your energy.',
        'Uranus, retrograde in Gemini, touches your 6th house of daily work and routines. You can now calmly review the habits you changed last year: what has proven itself, and what was only a trial run?',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'New Moon in Capricorn', text: 'The New Moon in your sign: write down your intention for the year, in your own words.' },
        { date: '2027-01-10', title: 'Mars turns retrograde', text: 'Study and travel plans need another look. Better to double-check than to book.' },
        { date: '2027-01-13', title: 'Mercury enters Aquarius', text: 'Money matters come into focus. A good time for a clarifying talk about the numbers.' },
        { date: '2027-01-20', title: 'Sun enters Aquarius', text: 'The Sun leaves your sign. Now it’s about what you want to build for yourself.' },
        { date: '2027-01-22', title: 'Full Moon in Leo', text: 'Deep feelings and trust are in the spotlight. Let in what you usually keep locked away.' },
      ],
    },
    aquarius: {
      description:
        'Aquarius monthly horoscope for January 2027: Mercury enters your sign January 13, the Sun January 20, Full Moon in your partnership sector.',
      teaser: 'Mercury arrives in your sign on January 13 and the Sun on January 20: your season begins.',
      overview: [
        'January comes in two halves for you. Until mid-month, the Sun and Mercury are in Capricorn, your 12th house of retreat and reflection, and the New Moon on January 7 falls there as well. It’s a quiet stretch for gathering strength, saying goodbye to what’s done and tuning yourself inwardly to the new year.',
        'Then the mood flips. Mercury enters your sign on January 13, and the Sun follows on January 20. Your ideas get louder, the way you present yourself sharper. Pluto is already in your sign and deepens the process: this is not only about showing up but about letting yourself be changed.',
      ],
      love: [
        'Venus moves into Sagittarius on January 7, your 11th house of friendships and networks. New connections form easily, and something personal can grow out of a group setting. The Full Moon on January 22 is in Leo, your opposite sign, where Jupiter is retrograde. Relationships are under the lights: what do you give, what do you receive, and does the balance feel right to both of you?',
        'If you’re in a partnership, you may sense an old issue resurfacing. That’s a chance to work it out differently this time.',
      ],
      career: [
        'Until January 7, Venus is in Scorpio, your 10th house of career. Charm and diplomacy work in your favor in the first days of the year. From January 13, Mercury is in your sign: you can present ideas, propose projects and advocate for what matters to you.',
        'Mars turns retrograde on January 10 in your 8th house of shared money and obligations. Contracts, loans or split costs deserve extra attention. Review the details calmly rather than signing under time pressure.',
        'Saturn spends the whole month in Aries, your 3rd house of communication and learning. Your words carry weight. Choose them with care, especially in emails and messages, and make time for a skill you’ve long wanted to deepen.',
      ],
      wellbeing: [
        'The New Moon in your 12th house invites you to ease into the year slowly. Sleep, silence and time to yourself aren’t weakness in the first half of the month; they’re preparation. From January 20, your energy comes back. Spend it on something that genuinely lights you up.',
        'Uranus, your modern ruler, is moving backward in Gemini, through your 5th house of joy and creativity. Projects that got shelved can feel inviting again if you pick them up without pressure.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'New Moon in Capricorn', text: 'A quiet new beginning: what would you like to leave behind before your season begins?' },
        { date: '2027-01-09', title: 'The Moon in your sign', text: 'A day for your own ideas. Write down whatever comes to mind.' },
        { date: '2027-01-13', title: 'Mercury enters Aquarius', text: 'Mercury in your sign: thoughts get clear, words land.' },
        { date: '2027-01-20', title: 'Sun enters Aquarius', text: 'Your season begins. Time to show yourself exactly as you are.' },
        { date: '2027-01-22', title: 'Full Moon in Leo', text: 'Your opposite sign is lit up. Relationships ask for honest answers.' },
      ],
    },
    pisces: {
      description:
        'Pisces monthly horoscope for January 2027: Venus in your career sector from January 7, Mars retrograde in your opposite sign. Love, work, key dates.',
      teaser: 'From January 7, Venus brings charm to your career, while Mars in your opposite sign puts relationships to the test.',
      overview: [
        'The New Moon on January 7 falls in your 11th house of friendships, community and hopes for the future. Which people do you want around you this year? Which group feels like yours? The Capricorn New Moon lends a sober but friendly perspective to those questions.',
        'The same day, Venus moves into Sagittarius, your 10th house of career, and stays there into early February. From January 20, the Sun is in Aquarius, your 12th house: just before your own season begins, the month turns quieter and more reflective.',
      ],
      love: [
        'Mars turns retrograde on January 10 in Virgo, your opposite sign. That can bring friction into relationships, and old conflicts may resurface. Instead of withdrawing, you can calmly say what you need. Mars retrograde is a chance to spot patterns, not a verdict on the relationship.',
        'Until January 7, Venus is in Scorpio, a fellow water sign, in your 9th house of worldview and faraway places. The first days of the year can be romantic and soulful, perhaps with someone who shows you a new way of seeing things.',
        'From January 13, Mercury is in your 12th house. Some feelings are easier to write than to say right now. A letter or a long message can show what’s close to your heart.',
      ],
      career: [
        'With Venus in your career sector from January 7, you come across as likable and convincing at work. It’s a good month to invest in relationships with colleagues, clients or the people you report to. The Full Moon on January 22 falls in your 6th house of daily work, where Jupiter is retrograde. You may notice that some routines drain more energy than they should.',
        'On the money side, Saturn and Neptune spend the whole month in Aries, your 2nd house of possessions and income. That calls for clarity and order. Wishful thinking helps less than an honest look at the books.',
      ],
      wellbeing: [
        'Mercury moves into your 12th house on January 13, the Sun on January 20. You need more rest than usual now, and that’s okay. Music, water, creative hours or simply unscheduled time help you get ready for your season. As a water sign, you often absorb other people’s moods. This month, try not to feel responsible for everything happening around you.',
        'Uranus is retrograde in Gemini, your 4th house of home and family. If changes at home are on your mind, let decisions ripen before you tie them to other plans.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Venus enters Sagittarius', text: 'Venus in your career sector: kindness opens doors.' },
        { date: '2027-01-10', title: 'Mars turns retrograde', text: 'Mars in your opposite sign: old relationship patterns want to be seen.' },
        { date: '2027-01-12', title: 'The Moon in your sign', text: 'A day when you can rely on your intuition.' },
        { date: '2027-01-20', title: 'Sun enters Aquarius', text: 'Four weeks of retreat begin. Give yourself stillness before your season arrives.' },
        { date: '2027-01-22', title: 'Full Moon in Leo', text: 'Your daily work is in the spotlight. What could you simplify?' },
      ],
    },
  },
}
