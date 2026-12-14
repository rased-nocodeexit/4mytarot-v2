/**
 * Yearly horoscope 2027, English (US market, addressing the reader as "you"). Written natively for
 * US readers from the same computed sky, the same dates and the same per-sign reading as the
 * German edition (de-2027.ts), not translated line by line. Every dated statement below follows
 * from the computed sky of 2027 (src/features/astro/yearly/transits.ts, Zurich time) and is
 * checked in src/features/astro/yearly/content.test.ts:
 *   Jupiter in Leo until July 26, then in Virgo; retrograde until April 13
 *   Saturn in Aries all year; retrograde August 9 – December 24
 *   Mercury retrograde February 9 – March 3 (Pisces → Aquarius), June 10 – July 4
 *     (Cancer → Gemini), October 7 – 28 (Scorpio → Libra); Venus never retrograde in 2027
 *   Mars retrograde January 10 – April 1 (Virgo → Leo); in Leo February 21 – May 14
 *   Eclipses: February 6 annular (Aquarius), February 21 penumbral (Virgo),
 *     July 18 penumbral (Capricorn), August 2 total (Leo), August 17 penumbral (Aquarius)
 * Houses are whole-sign "solar houses" counted from the sun sign (the sign itself is the 1st
 * house), worded as in the monthly English issues ("your 5th house of romance, play and joy").
 *
 * Editorial line: astrology as a mirror for reflection. No predictions of events, no health,
 * money or legal advice; "can", "may", "invites", never "will happen".
 */
import type { YearlyTexts } from '../yearlyHoroscopeContent'

export const EN_2027: YearlyTexts = {
  year: 2027,
  published: new Date('2026-12-14T00:00:00Z'),
  modified: new Date('2026-12-14T00:00:00Z'),
  hubIntro:
    'How might 2027 feel for your zodiac sign? Here you’ll find a yearly outlook for all 12 signs, covering love, career and money, the first and second halves of the year, and the stretches worth circling on your calendar. The dates are calculated astronomically; the readings are an invitation to reflect, not a forecast.',
  hubOverview: [
    'Three big threads run through the 2027 sky. Jupiter, the planet of growth, stays in Leo until July 26 and then moves into Virgo: the first half of the year invites you to step forward and be seen, the second to finish what you’ve started and build it properly. Saturn spends the whole year in Aries, asking every sign, in its own way, what it’s ready to take responsibility for.',
    'The 2027 eclipses fall mainly on the Leo–Aquarius axis, with the annular solar eclipse on February 6 and the total solar eclipse on August 2 as the high points. For Leo and Aquarius, that makes this a year of taking stock; for Taurus and Scorpio, it touches both career and home.',
    'Mercury turns retrograde three times, and Mars is retrograde from the start of the year until April 1. Venus, on the other hand, stays direct all year, so love and relationships get none of the familiar “reverse gears” in 2027. Which of these threads matter most for you depends on where they fall in your chart, and each sign’s page spells that out.',
  ],
  signs: {
    aries: {
      description:
        'Aries horoscope 2027: Saturn in your sign all year. Love, career and money, both halves of the year and the key dates, all calculated for you.',
      summary: [
        'In 2027 Saturn spends the entire year in your sign, which makes this a year for laying your own foundation, one solid layer at a time.',
        'Until late July, Jupiter in Leo brings a light, playful touch to love, fun and creative projects.',
        'After that, the mood gets more practical: from July 26 the spotlight moves to your daily work and the habits that keep you going.',
      ],
      love: [
        'In love, the first half of the year is the easier one. Until July 26, Jupiter moves through your 5th house of romance, play and joy, and once it turns direct again on April 13, showing affection openly often comes more naturally. The sweetest stretch runs between April 20 and May 14, while Venus travels through your own sign: a lovely window to show up as you really are, not as you think you’re supposed to be.',
        'With Saturn in your sign, you may take relationships more seriously than usual. Maybe half-measures just don’t cut it anymore and you want to know where you stand. That can deepen a partnership, as long as the two of you talk honestly about what each of you is able to carry. From October 7 to 28, Mercury backs up into your 7th house of partnership, and mixed signals are more likely than usual. Ask one more question before you let yourself get irritated.',
      ],
      career: [
        'Professionally, 2027 is no year for shortcuts. Saturn rewards whatever you build step by step, and it’s quick to show you where you’ve taken on too much. Right at the start of the year Mars, your ruling planet, is retrograde from January 10 to April 1. Projects stall more easily, and impatience burns through more energy than usual. Use these weeks to finish what’s been sitting on your desk rather than launching something new.',
        'From July 26, Jupiter sits in your 6th house of work and daily routines. That points toward smoother workflows, fresh responsibilities or a setting where you can bring more of yourself to the table. The penumbral lunar eclipse on July 18 falls in your 10th house of career and reputation: a moment to take an honest inventory of where you actually want to go. When it comes to money, Saturn favors clarity over risk, and a clear budget may give you more freedom this year than any quick win.',
      ],
      firstHalf: [
        'The year starts with the brakes on. Mars is retrograde, and from February 9 to March 3 Mercury backs through your 12th house of rest and retreat, so give yourself more downtime than you’re used to. Then, in April, the knot loosens: Mars turns direct on April 1, Jupiter on April 13, and from April 20 Venus is in your sign. Spring is your strongest season of the year.',
        'From June 10 to July 4, a retrograde Mercury turns your attention to family and home. Old conversations with relatives may resurface. That’s a chance to clear the air, as long as you listen before you answer.',
      ],
      secondHalf: [
        'When Jupiter moves into Virgo on July 26, your focus shifts from pleasure to work. Saturn then stations retrograde in your sign on August 9 and stays that way until December 24. Over these months you get to check whether the commitments you made in spring still fit the person you’re becoming.',
        'In October, Mercury retrograde puts relationships and agreements under the microscope. By the end of the year, once Saturn turns direct again, you may have a much clearer sense of what you want to stand for in 2028.',
      ],
    },
    taurus: {
      description:
        'Taurus horoscope 2027: eclipses stir up career and home, and Venus enters your sign in May. Love, career, money and the key dates of the year.',
      summary: [
        'In 2027 the eclipses activate the axis between home and career for you: where do you want to put down roots, and what do you want to be recognized for?',
        'Until late July, Jupiter draws your attention to family, your living space and a deeper sense of security.',
        'From July 26 the year turns lighter and more playful, as Jupiter moves into your house of love and pleasure.',
      ],
      love: [
        'Your love life has two faces this year. In the first half it’s less about romance than about feeling safe and at home: Jupiter is in your 4th house, and many Taurus people pour their energy into a shared home or into family now. From May 14 to June 8, Venus, your ruler, is in your sign. These are the weeks when you give off the most warmth and find it easiest to reach out to others.',
        'From July 26, Jupiter moves into your 5th house of romance and fun. That invites more play, more flirting and more shared joy, whether you’re single or in a couple. Between October 7 and 28, Mercury begins its retrograde in your 7th house of partnership. If old sore spots come back up, treat it as a chance to talk them through more calmly than you did the first time.',
      ],
      career: [
        'At work, two eclipses set the tone: the annular solar eclipse on February 6 and the penumbral lunar eclipse on August 17, both in your 10th house of career and public standing. Moments like these are ideal for asking whether your path still feels like your own. From February 9 to March 3, Mercury’s retrograde backs into this very house, so plans you hatch in February benefit from a second look in March.',
        'Money-wise, Uranus remains in your 2nd house and keeps your income in motion. Mercury retrogrades back into this area from June 10 to July 4; in those weeks, take a closer look at contracts, subscriptions and expenses before you sign anything. Saturn sits in your 12th house, so much of what you accomplish in 2027 happens behind the scenes. That doesn’t make it wasted effort.',
      ],
      firstHalf: [
        'The first months revolve around home and where you come from. Mars is retrograde from January 10 to April 1 and, from February 21, it moves through your 4th house. Family tensions or plans around where you live may drag on longer than you’d like. Here, patience pays off far more than pushing.',
        'The eclipse on February 6 brings your career into the picture as well. From mid-May, when Venus enters your sign, you start to feel more like yourself again.',
      ],
      secondHalf: [
        'The total solar eclipse on August 2 lands in your house of home and family, just a week after Jupiter moves into Virgo. It can be a moment to deliberately mark a fresh start in your private life. Two weeks later, on August 17, the lunar eclipse shows how that fresh start lines up with your professional goals.',
        'Saturn is retrograde from August 9 to December 24 in your house of retreat, so build in real breaks on purpose. Fall is a good season to close old chapters before Saturn reaches your own sign in the years ahead.',
      ],
    },
    gemini: {
      description:
        'Gemini horoscope 2027: Uranus in your sign, Jupiter first in communication, then in home and family. Love, career, money and key dates.',
      summary: [
        'In 2027 Uranus stays in your sign, keeping your hunger for freedom and change wide awake.',
        'Until July 26, Jupiter backs everything that has to do with learning, writing and swapping ideas.',
        'In the second half of the year your home takes center stage, and questions about family and roots start to matter more.',
      ],
      love: [
        'Venus visits your sign from June 8 to July 3, and those weeks overlap with the retrograde of Mercury, your ruler, which turns direct in Gemini on July 4. That favors reconnecting with people you already know over quick, flashy flirtations. A conversation that has been missing for a long time can finally find its moment.',
        'In 2027 Saturn sits in your 11th house of friendship. A friendship may slowly grow into something more, and existing relationships gain a lot when you share a circle of friends or a common goal. Uranus in your sign makes you more independent, so say openly how much space you need instead of quietly drifting away. From October 7 to 28, Mercury retrogrades back into your 5th house of love: good for reconciling, less so for snap decisions.',
      ],
      career: [
        'Until July 26, Jupiter moves through your 3rd house of communication. Classes, writing, presentations and networking carry especially well now. Saturn in your house of networks shows you which contacts you can count on in the long run. From February 9 to March 3, Mercury is retrograde through your houses of career and higher learning, so give exams, applications and contracts extra time and read the fine print twice.',
        'On the money front, the retrograde that starts on June 10 begins in your 2nd house. Purchases you make on impulse in June may look different by July. From July 26, Jupiter becomes active in your house of home. For some Geminis, that means discovering new opportunities while working from home or through a family project.',
      ],
      firstHalf: [
        'Mars is retrograde from January 10 to April 1 and stays in your house of home until February 21, so things may get bumpy on the home front early in the year. The penumbral lunar eclipse in the early hours of February 21 falls in that same house and highlights what in your private life needs some tending.',
        'After that, spring opens up for conversation, short trips and learning. In June, Venus and a retrograde Mercury meet in your sign, which makes it a good time to sort yourself out and reset.',
      ],
      secondHalf: [
        'From July 26, Jupiter is in Virgo, square your sign. Home, family or a move may take up more room than you planned, and it can be worth giving them that room.',
        'In October Mercury turns retrograde again, this time between your houses of work and love. Meanwhile Saturn reverses through your house of friendship from August 9 to December 24. By the end of the year you can see more clearly which connections are here to stay.',
      ],
    },
    cancer: {
      description:
        'Cancer horoscope 2027: Saturn tests you at work while Jupiter boosts your finances until July. Love, career, both halves and the key dates.',
      summary: [
        'In 2027 Saturn challenges you professionally, standing square to your sign all year in your 10th house of goals and responsibility.',
        'Until July 26, Jupiter strengthens your finances and your sense of your own worth.',
        'July becomes a personal turning point, with Venus in your sign and a lunar eclipse in your house of partnership.',
      ],
      love: [
        'The most important month for your relationships is July. From July 3 to 27, Venus is in your sign, and on July 18 a penumbral lunar eclipse falls in Capricorn, your opposite sign. How much closeness do you want, and how much do you give? That question may come into sharp focus then. Couples can clarify who does what; singles can notice what kind of partner is truly good for them.',
        'Before that, Mercury is retrograde from June 10 to July 4, starting in your sign. Around your birthday, misunderstandings and delayed messages are more likely, so try not to take them personally. Saturn leaves you little free time in 2027, and love needs actual dates on the calendar or it gets squeezed out. From October 7 to 28, Mercury brings old feelings or a past love back into the conversation.',
      ],
      career: [
        'All year long, Saturn sits in your 10th house of career and responsibility. More responsibility is possible, but it usually arrives with more work and clearer expectations. This is less about a fast climb than about building a reputation that lasts. On August 9, Saturn turns retrograde, and until December 24 you can review which role you really want to take on.',
        'Financially, you have a tailwind in the first half of the year: Jupiter stays in your 2nd house until July 26. Mars is there too from February 21 to May 14, retrograde until April 1, so go easy on impulse buys and frustration spending. The total solar eclipse on August 2 also hits your money house, a good moment to look at what truly gives you security and what only looks like it does.',
      ],
      firstHalf: [
        'The first months revolve around income, possessions and self-worth. Jupiter is retrograde until April 13, and what you prepare now tends to gain momentum from mid-April. From February 9 to March 3, Mercury is retrograde through your houses of higher learning and shared finances, a good time to settle open questions about money you share with others.',
        'In June, Mercury begins its retrograde in your sign. Make a point of carving out time for yourself during these weeks.',
      ],
      secondHalf: [
        'July packs in a lot: Venus in your sign, the lunar eclipse on July 18 and Jupiter’s move into Virgo on July 26. After that, Jupiter sits in your 3rd house and supports learning, writing and conversations with siblings or neighbors.',
        'In the fall, Saturn retrogrades through your career house, and in October Mercury is retrograde between your houses of love and home. As the year winds down, a calm look back is worth your while: what did you build for yourself professionally in 2027?',
      ],
    },
    leo: {
      description:
        'Leo horoscope 2027: Jupiter in your sign until July and a total solar eclipse in Leo on August 2. Love, career, money and the key dates.',
      summary: [
        '2027 is an especially eventful year for you: Jupiter stays in your sign until July 26, and on August 2 a total solar eclipse falls in Leo.',
        'It’s about who you want to be and who walks this road with you, because the eclipses also touch your house of partnership.',
        'From late July, money moves to the front of the line as Jupiter shifts into your 2nd house.',
      ],
      love: [
        'In 2027 the eclipses shine a bright light on your relationships. The annular solar eclipse on February 6 and the penumbral lunar eclipse on August 17 fall in Aquarius, your opposite sign. Whether you’re starting fresh, committing or reshaping a relationship, this year you may feel more clearly than usual what you need from a partner. From February 9 to March 3, Mercury retrogrades back into your 7th house, and a clarifying talk in February can echo there for a long time.',
        'From July 27 to August 20, Venus is in your sign, right in the thick of the total solar eclipse. You come across as magnetic and open. What matters is letting people see what makes you vulnerable too, not just what makes you look strong.',
      ],
      career: [
        'Jupiter in your sign until July 26 gives you a tailwind for anything that puts you in the spotlight: a new role, a project of your own, a stage or a pitch. Until April 13 it’s still retrograde, so what you prepare in the first quarter can grow from spring onward. Mars is also in Leo from February 21 to May 14, retrograde until April 1. That can feel like hitting the gas with the parking brake on. Better to refine your plan than to force it.',
        'On July 26, Jupiter moves into your 2nd house. Income, possessions and your sense of your own worth then come to the fore, which makes it a good time to talk about your rates or your salary. Saturn spends the whole year in your 9th house, trine your sign. It supports continuing education, degrees and international contacts, as long as you stick with it.',
      ],
      firstHalf: [
        'The first half of the year belongs to you: Jupiter is in your sign, and from February 21 Mars joins it. The eclipse on February 6 turns your gaze toward your relationships. Until April 1, Mars is still holding you back; from April, more starts to move.',
        'From June 10 to July 4, Mercury is retrograde through your houses of retreat and friendship. Plan a real break for yourself before summer kicks in.',
      ],
      secondHalf: [
        'In late July Jupiter leaves your sign, Venus arrives on July 27, and on August 2 the total solar eclipse falls in Leo. Moments like these lend themselves to consciously marking a new beginning. The lunar eclipse on August 17 then asks how that new beginning fits with your relationships.',
        'Fall turns quieter. In October, Mercury is retrograde in your houses of home and communication, and Saturn is in reverse from August 9 to December 24. Both invite you to digest the year before you plan the next one.',
      ],
    },
    virgo: {
      description:
        'Virgo horoscope 2027: Jupiter enters your sign on July 26 and a new cycle begins. Love, career, money, both halves of the year and key dates.',
      summary: [
        '2027 splits into two halves for you: until late July, Jupiter in Leo quietly prepares something behind the scenes, and from July 26 it sits in your sign.',
        'That kicks off a new twelve-year cycle of growth that can make you more visible and more confident.',
        'At the start of the year, though, Mars and a lunar eclipse in your sign ask for patience with yourself.',
      ],
      love: [
        'Mercury, your ruler, is retrograde from February 9 to March 3, starting in Pisces, your house of partnership. The penumbral lunar eclipse on February 21 falls in your sign. February may reveal where you give too much in a relationship or say too little. That’s uncomfortable, but it clears the air.',
        'The best time for love is late summer. From July 26 Jupiter is in your sign, and from August 20 to September 14 Venus joins it. You’re allowed to take up more space then and show yourself exactly as you are. In 2027 Saturn sits in your 8th house of intimacy, where trust and closeness have to be earned. Once they’re there, they carry all the more weight.',
      ],
      career: [
        'Mars starts the year in your sign and is retrograde from January 10 to April 1. Projects take longer, and being hard on yourself drains energy, so use the time to revise. From May 14 to July 15, Mars is back in Virgo, this time moving direct, and you can put into action what ripened over the spring. From June 10 to July 4, Mercury retrogrades back into your 10th house of career. Double-check agreements before you commit.',
        'From July 26, Jupiter in your sign opens new doors: more visibility, more self-trust, perhaps a new role. On the money side, Saturn sits in your house of shared finances, loans and taxes, and getting organized there pays off. In October, Mercury’s retrograde ends in your 2nd house of money, so check bills and contracts carefully during that time.',
      ],
      firstHalf: [
        'The first months may feel more inward-looking. Jupiter stays in your 12th house of retreat until July 26, and Mars is retrograde. The lunar eclipse on February 21 in your sign can be a moment to let go of something that has been wearing you out for a while.',
        'From mid-May, your energy comes back with Mars in your sign. Getting out and moving, a clear daily structure and honest breaks help you put it to good use.',
      ],
      secondHalf: [
        'From July 26, Jupiter is in Virgo, and that sets the tone for the second half of the year: fresh starts, new ventures, more self-confidence. Venus follows from August 20 to September 14.',
        'In October, Mercury is retrograde between your houses of communication and money. Saturn, for its part, runs backward from August 9 to December 24. Toward year’s end, it’s worth calmly sorting out shared finances and obligations.',
      ],
    },
    libra: {
      description:
        'Libra horoscope 2027: Saturn spends the whole year in your house of partnership. Love, career, money, both halves of the year and key dates.',
      summary: [
        'In 2027 Saturn stays all year in Aries, your opposite sign, making relationships the central theme of your year.',
        'Until late July, Jupiter opens doors for you through friendships, teams and networks.',
        'In the fall you step into the spotlight yourself, with Mars and Venus in your sign and Mercury turning direct on October 28.',
      ],
      love: [
        'Saturn in your 7th house asks: what can you rely on in your relationships, and what can others rely on in you? For couples, 2027 can be a year of commitment; for singles, a year in which it becomes clearer what they’re really looking for. Saturn goes retrograde on August 9 and stays that way until December 24, so what was agreed in spring may come back to the table in the fall.',
        'From July 15 to September 2, Mars is in your sign and makes you more upfront about what you want. Venus, your ruler, follows from September 14 to October 8, and these weeks are especially good for closeness and making up. From October 7 to 28, Mercury is retrograde and turns direct again in Libra. Address misunderstandings openly during this time instead of smoothing them over.',
      ],
      career: [
        'Until July 26, Jupiter is in your 11th house, sextile your sign. Colleagues, friends and networks can take you further now than going it alone. From June 10 to July 4, Mercury is retrograde through your career house, and plans and applications may need a second round. With Saturn in your house of partnership, the same goes for contracts and collaborations: negotiate carefully and put roles in writing.',
        'From July 26, Jupiter moves into your 12th house. A lot of your work then happens behind the scenes, which can make it a good time for concepts, training or a project that isn’t public yet. With money, Mercury’s retrograde begins on October 7 in your 2nd house. In October, go over expenses and statements with extra care.',
      ],
      firstHalf: [
        'The first half of the year is a sociable one. Jupiter strengthens friendships and shared plans, and from April 13 it’s moving direct again. From February 9 to March 3, Mercury is retrograde through your houses of work and love, so it’s smart to put job agreements in writing during this time.',
        'Saturn in Aries makes itself felt the whole time. Relationships demand clarity, and in the long run that does them good.',
      ],
      secondHalf: [
        'From mid-July, things get personal: Mars enters your sign on July 15, and the lunar eclipse on July 18 falls in your house of home and family. After that, Jupiter withdraws into your house of retreat. Allow yourself rest whenever you need it.',
        'September and October belong to Venus and Mercury in your sign. When Saturn turns direct on December 24, you’ll usually know more precisely which relationships you want to bring with you into the new year.',
      ],
    },
    scorpio: {
      description:
        'Scorpio horoscope 2027: Jupiter lifts your career until July while the eclipses stir career and home. Love, money and the key dates.',
      summary: [
        'In 2027 Jupiter puts your career goals in the spotlight until late July, and the eclipses keep the tension between career and home alive.',
        'All year, Saturn asks for discipline in your day-to-day life: work, routines and how you manage your energy.',
        'Fall becomes your personal high point, with Mars and Venus in your sign.',
      ],
      love: [
        'Venus is in your sign at the very start of the year until January 7, and again from October 8 to November 1. Mars follows from September 2 to October 16. That makes fall the season when you feel and radiate the most attraction. Between October 7 and 28, Mercury begins its retrograde in Scorpio, and old themes or a former love may resurface. During this time, try not to decide on gut feeling alone.',
        'Earlier in the year, Mercury is retrograde from February 9 to March 3 between your houses of love and family. Conversations about how you want to live together call for patience then. The eclipses on February 6 and August 17 fall in your house of home, which can bring questions about living arrangements and family into your relationships.',
      ],
      career: [
        'Until July 26, Jupiter sits in your 10th house, square your sign. It brings chances for visibility and growth, but also the temptation to want too much at once. The total solar eclipse on August 2 also lands in your career house and lends itself to consciously choosing a direction. From July 26, Jupiter moves on to your 11th house, where networks and groups have your back.',
        'Saturn spends the whole year in your 6th house. It asks whether your workday is sustainable in the long run: breaks, routines, the sheer amount you take on. On the money side, Mercury retrogrades back into your house of shared finances from June 10 to July 4. Contracts, loans or shared costs then deserve a second review.',
      ],
      firstHalf: [
        'Your first half of the year is shaped by work. While Jupiter is retrograde, which lasts until April 13, a lot ripens quietly; by spring it can take shape. The annular solar eclipse on February 6 falls in your house of home. How well does your retreat actually serve you when work demands so much?',
        'Mars is retrograde from January 10 to April 1, moving through your houses of networks and career. Teamwork can feel like wading through mud. From April, things get easier.',
      ],
      secondHalf: [
        'With the total solar eclipse on August 2 and the lunar eclipse on August 17, August brings back the question of how career and private life fit together. After that, things get more personal: Mars enters your sign on September 2, Venus on October 8.',
        'Mercury is retrograde from October 7 to 28. It starts in your sign and ends in your house of retreat. Saturn moves retrograde through your house of work between August 9 and December 24. Think of late fall more as a time for clearing up than for taking off.',
      ],
    },
    sagittarius: {
      description:
        'Sagittarius horoscope 2027: Jupiter, your ruler, opens new horizons until July, then career takes over. Love, money, both halves and dates.',
      summary: [
        'In 2027 Jupiter, your ruler, stays trine your sign until July 26 and opens up horizons: travel, learning, new ways of seeing.',
        'From late July, career moves to the foreground, because Jupiter then sits in your house of goals and responsibility.',
        'All year, Saturn strengthens what’s close to your heart, provided you’re willing to commit.',
      ],
      love: [
        'Venus visits your sign twice in 2027: from January 7 to February 3 and from November 1 to 25. These are the weeks when you find it easier to approach others. Saturn spends the whole year in your 5th house of love and creativity. That doesn’t make love heavier, but it does make it more serious. What you nurture grows; what you let run on the side loses its spark.',
        'Uranus remains in Gemini, your house of partnership. Your partner needs room to breathe, and perhaps you do too. From June 10 to July 4, Mercury retrogrades into this house, and conversations about closeness and distance tend to go better if you both take your time.',
      ],
      career: [
        'Until July 26, Jupiter is in your 9th house. Continuing education, study, international projects or your own writing are all well favored. The penumbral lunar eclipse on February 21 falls in your career house and shows what is ready to be completed there. Mars is retrograde from January 10 to April 1, starting out in your career house, so a project may stall before it picks up speed again.',
        'From July 26, Jupiter is in Virgo, in your 10th house. That can bring responsibility, visibility or a next professional step, often paired with more work. On the money side, Mercury begins its retrograde on June 10 in your house of shared finances. Review contracts and shared expenses before you commit to anything.',
      ],
      firstHalf: [
        'The year opens with Venus in your sign and Jupiter giving you an appetite for something new. From February 9 to March 3, Mercury is retrograde in your houses of home and communication, and family plans may need a second round of coordination.',
        'From April, Jupiter is moving direct again, and a trip or course you’ve had in mind for a long time can now take shape.',
      ],
      secondHalf: [
        'In late July, Jupiter moves into your career house, and the second half of the year becomes more goal-oriented. From August 9 to December 24, Saturn is retrograde through your house of love and creativity. Take stock of what you truly want to put your heart into.',
        'Fall gives you plenty of energy: Mars is in your sign from October 16 to November 25, Venus from November 1 to 25. Between October 7 and 28, Mercury is retrograde in your house of retreat. Give yourself some rest before you take off in November.',
      ],
    },
    capricorn: {
      description:
        'Capricorn horoscope 2027: Saturn, your ruler, tests you around home and family. Love, career and money, both halves and the key dates.',
      summary: [
        'In 2027 Saturn, your ruler, spends the whole year in Aries and puts home, family and your inner foundation at the center.',
        'Until late July, Jupiter in Leo brings trust, intimacy and shared money into focus.',
        'From July 26, Jupiter in Virgo widens your view, opening it to travel, learning and new perspectives.',
      ],
      love: [
        'Venus is in your sign twice in 2027: from February 3 to March 1 and from November 25 to December 19. In these weeks, showing your feelings comes more easily. Until July 26, Jupiter moves through your 8th house, and intimacy can deepen if you dare to talk about what really matters to you.',
        'On July 18 a penumbral lunar eclipse falls in your sign while the Sun is in Cancer, your house of partnership. Around this day it may become clear where the give-and-take in a relationship has slipped out of balance. From June 10 to July 4, Mercury is retrograde in exactly this house. In these weeks, listening matters more than being right.',
      ],
      career: [
        'Saturn is in your 4th house, square your sign. Work and private life compete for your time, and the question of where you truly feel at home becomes more important than the next promotion. In October, Mercury’s retrograde ends on October 28 in your career house, and plans you rework in the fall stand on firmer ground afterward.',
        'For money, 2027 is a year of reorganizing. Jupiter stays until July 26 in your house of shared finances, loans and inheritances, and the eclipses on February 6 and August 17 fall in Aquarius, your money house, where Pluto also sits. Look at what you’ve made yourself dependent on, and build some breathing room. From February 9 to March 3, Mercury retrogrades back into this house, so big money decisions deserve a second look.',
      ],
      firstHalf: [
        'The first months are colored by money: the eclipse on February 6, Mercury retrograde, Venus in your sign until March 1. Mars is retrograde from January 10 to April 1, moving through your houses of higher learning and shared finances, so planned investments may need more time.',
        'In June and July, relationships take center stage, with a retrograde Mercury in your house of partnership.',
      ],
      secondHalf: [
        'After the lunar eclipse in your sign on July 18, Jupiter moves into Virgo on July 26, trine your sign. That opens the second half of the year to travel, learning and optimism. Saturn backs through your house of home from August 9 to December 24, a good time to sort out family matters patiently.',
        'Toward year’s end, things start moving in your own sign: Venus arrives on November 25, and Mars enters the same day. You head into 2028 with real momentum.',
      ],
    },
    aquarius: {
      description:
        'Aquarius horoscope 2027: two eclipses in your sign, Jupiter in your house of partnership until July. Love, career, money and the key dates.',
      summary: [
        '2027 is a year of taking stock for you: the annular solar eclipse on February 6 and the lunar eclipse on August 17 both fall in your sign.',
        'Until July 26, Jupiter sits in your opposite sign, making relationships and collaborations your most promising area this year.',
        'The second half of the year turns inward, toward trust, intimacy and how you handle shared resources.',
      ],
      love: [
        'Until July 26, Jupiter is in Leo, your 7th house. Other people can give you a lot during this time, and a partnership can grow if you’re open to it. At the same time, Mars is retrograde from January 10 to April 1 and sits in Leo from February 21. In spring, conflicts that have been smoldering for ages may flare up in relationships.',
        'The total solar eclipse on August 2 falls in your house of partnership, the lunar eclipse on August 17 in your sign. How much “me” does your “we” need, and how much “we” does your “me” need? From March 1 to 26 Venus is in your sign, and again from December 19. Both are good times to let yourself be seen.',
      ],
      career: [
        'Saturn spends the whole year in your 3rd house, sextile your sign. It supports anything that takes mental stamina: courses, writing, contracts. From October 7 to 28, Mercury is retrograde between your houses of career and higher learning. Review professional plans during this time before you put them into action.',
        'On the money side, Mercury begins its first retrograde on February 9 in your 2nd house and turns direct in your sign on March 3. Income and spending deserve a close look in February. From July 26, Jupiter is in your 8th house: shared finances, a partner’s money, investments. Something can open up there, as long as you know the terms inside and out.',
      ],
      firstHalf: [
        'The annular solar eclipse on February 6 in your sign can feel like a starting gun. What do you want to realign in yourself? Venus follows in your sign in March. Until April 1, a retrograde Mars slows things down; from April on, it gets easier.',
        'From June 10 to July 4, Mercury is retrograde between your houses of work and love. Build a little buffer into your daily routine during this time.',
      ],
      secondHalf: [
        'August is the most intense month of your year: a total solar eclipse on August 2 in your house of partnership, a lunar eclipse on August 17 in your sign. After that, Jupiter is in Virgo, in your house of intimacy and transformation. The second half of the year goes deep.',
        'From August 9 to December 24, Saturn is retrograde through your house of communication, so settle any outstanding agreements. From December 19, Venus is back in your sign and walks you warmly into the new year.',
      ],
    },
    pisces: {
      description:
        'Pisces horoscope 2027: Saturn organizes your finances, and from July Jupiter is in your house of partnership. Love, career, money and dates.',
      summary: [
        'In 2027 Saturn stays all year in Aries, your house of money and self-worth, inviting you to build your security step by step.',
        'Until July 26, Jupiter supports your daily work and your routines.',
        'From then on it sits in Virgo, your opposite sign, and relationships move to the heart of your year.',
      ],
      love: [
        'The second half of the year is your time for relationships: from July 26, Jupiter is in your 7th house. Encounters, commitments and collaborations gain more weight, and often more warmth too. The penumbral lunar eclipse on February 21 in Virgo already sets the stage, and February may make clear what you need in a partnership.',
        'Mars is in Virgo, your opposite sign, until February 21 and again from May 14 to July 15. These stretches can bring friction, but also plenty of attraction. From March 26 to April 20, Venus is in your sign: the loveliest stretch of the first half of the year to let yourself be pampered, and to pamper others in return.',
      ],
      career: [
        'Until July 26, Jupiter is in your 6th house of work and daily life. New tasks, smoother processes or a friendlier team are possible if you actively look for them. Mars is retrograde from January 10 to April 1 and ends up in exactly this house. In the first quarter, revising is wiser than powering through.',
        'With money, Saturn in Aries shows how much structure does you good: a budget, a savings plan, clear prices for your work. It stays there all year, retrograde from August 9, and until December 24 there’s time to revisit financial decisions made in spring. From October 7 to 28, Mercury is retrograde between your houses of higher learning and shared finances. Read contracts carefully during this time.',
      ],
      firstHalf: [
        'The year begins on a thoughtful note. Mercury turns retrograde in your sign on February 9 and backs into your house of retreat until March 3. Around your birthday, it pays to review plans calmly rather than acting on them right away. The lunar eclipse on February 21 turns your attention to your relationships.',
        'In spring, Venus enters your sign, and with Jupiter’s tailwind in your daily life, a lot comes more easily. From June 10 to July 4, Mercury is retrograde in your houses of love and family, and old feelings may resurface.',
      ],
      secondHalf: [
        'From July 26, Jupiter is in Virgo, and the second half of the year belongs to your relationships: partnership, friendships between equals, collaboration. Saturn reverses through your money house from August 9 to December 24. Review spending and commitments calmly.',
        'October brings Mercury’s third retrograde of the year. By the end of the year, once Saturn turns direct again, you often have a clearer feeling for what really gives you security.',
      ],
    },
  },
}
