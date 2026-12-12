/**
 * Monthly horoscope February 2027, English (US market). Written natively for US readers from the
 * same computed sky and the same key days as the German issue (de-2027-02.ts), not translated
 * line by line. Every dated statement follows from the computed sky of February 2027
 * (src/features/astro/monthly/sky.ts, Zurich time, CET) and is checked in
 * src/features/astro/monthly/content.test.ts:
 *   February 1   Mercury moves from Aquarius into Pisces (02:26)
 *   February 3   Venus moves from Sagittarius into Capricorn (15:30)
 *   February 6   New Moon in Aquarius (4:56 p.m.), also an annular solar eclipse (17° Aquarius)
 *   February 8   Uranus stations direct at 1° Gemini (13:23)
 *   February 9   Mercury stations retrograde at 5° Pisces (18:35), retrograde until early March
 *   February 14  First Quarter Moon in Taurus (Valentine's Day)
 *   February 18  Mercury slips back into Aquarius, retrograde (13:17); Sun enters Pisces (22:33)
 *   February 21  Full Moon in Virgo (00:24), with a penumbral lunar eclipse (2° Virgo);
 *                Mars moves back from Virgo into Leo, retrograde (15:15)
 *   February 28  Last Quarter Moon in Sagittarius
 *   All month: Mars retrograde (since January 10, until April 1), Jupiter retrograde in Leo
 *   (until April 13), Saturn and Neptune in Aries, Pluto in Aquarius.
 *   Eclipses: src/features/astro/yearly/transits.ts (eclipsesOfYear).
 *   Moon in the signs: Sagittarius 1–2, Capricorn 2–5, Aquarius 5–7, Pisces 7–10, Aries 10–12,
 *   Taurus 12–14, Gemini 14–16, Cancer 16–18, Leo 18–20, Virgo 20–22, Libra 22–25,
 *   Scorpio 25–27, Sagittarius 27–28.
 * "Areas" (houses, sectors) are whole-sign solar houses counted from the sun sign, as on the
 * yearly pages.
 *
 * Editorial line: astrology as a mirror for reflection. No predictions of events, no health,
 * money or legal advice; "can", "may", "invites", never "will happen".
 */
import type { MonthlyIssue } from './index'

export const EN_2027_02: MonthlyIssue = {
  key: '2027-02',
  year: 2027,
  month: 2,
  published: new Date('2026-12-12T00:00:00Z'),
  modified: new Date('2026-12-12T00:00:00Z'),
  hubIntro:
    'What does February 2027 have in store for your zodiac sign? For each of the 12 signs, you’ll find how the month may feel in love, career and money and in your wellbeing, plus the days that stand out. The dates are calculated astronomically. The readings are meant as a mirror for your own thinking, not as a prediction.',
  hubOverview: [
    'February gets moving right away: Mercury slips into Pisces on February 1, and Venus settles into Capricorn on February 3. Then, on February 6 at 4:56 p.m. CET, the New Moon in Aquarius arrives as an annular solar eclipse. Astrologers tend to read an eclipse as a New Moon with the volume turned up, so themes like community, independence and plans for the future carry more weight than they would at an ordinary fresh start.',
    'On February 8, Uranus stations direct at 1° Gemini after five months of moving backward. Just one day later, on February 9, Mercury stalls at 5° Pisces and turns retrograde until early March. It drifts back into Aquarius on February 18, and that same evening the Sun moves into Pisces. That makes the second half of the month better suited to revising, double-checking and picking up loose threads than to signing anything in a rush.',
    'On Valentine’s Day, February 14, the First Quarter Moon falls in Taurus, the sign of pleasure and staying power. Overnight into February 21, the Full Moon rises in Virgo, accompanied by a penumbral lunar eclipse. The same day, retrograde Mars backs into Leo, where Jupiter is also retrograde, so courage and self-expression need patience for a while. The Last Quarter Moon in Sagittarius on February 28 closes the month with an eye on what comes next.',
  ],
  signs: {
    aries: {
      description:
        'Aries monthly horoscope for February 2027: Mars backs into Leo on February 21, an eclipse among friends, Venus at work. Love, career and key dates.',
      teaser: 'Your ruler Mars backs into your romance sector on February 21, and the eclipse on February 6 reshuffles your circle of friends.',
      overview: [
        'February brings a shift you’re more likely to notice on the inside than on the outside. On February 6, the New Moon in Aquarius, which is also an annular solar eclipse, lands in your 11th house of friends, groups and hopes for the future. You might sense that a crowd you’ve felt at home in for years no longer quite fits, or find yourself drawn toward a brand-new community.',
        'Your ruler Mars stays retrograde, but on February 21 it slips from Virgo back into Leo. That moves your focus from chores and systems to joy, love and creative play. Something you started there last fall could land back on your desk. Saturn and Neptune spend the whole month in your sign, a reminder that stamina and a clear picture of who you are belong together.',
      ],
      love: [
        'In love, February is a month of reunions. From February 21, Mars moves backward through your 5th house, where Jupiter has been retrograde for a while. A former flame, an old dream of time together or a hobby you two once shared may resurface. Take your time figuring out whether the feeling belongs to today or is simply a lovely memory.',
        'On Valentine’s Day, February 14, the First Quarter Moon sits in Taurus, your sector of values and simple pleasures. A small, thoughtful gift says more than a grand gesture. If you’re single, ask yourself what you’re really looking for before you say yes to a date.',
      ],
      career: [
        'Venus enters Capricorn on February 3, your career sector, and stays there for the rest of the month. Warmth and reliability open doors for you now, especially with bosses or key clients. A conversation about your role could go more smoothly than you fear.',
        'Mercury turns retrograde in Pisces on February 9, in your 12th house. Unfinished business sitting behind the scenes comes knocking again. From February 18 it backs through Aquarius and touches your network: an old contact could prove useful once more. The Full Moon in Virgo on February 21 shines on your daily workload. As for money, the First Quarter Moon in Taurus favors a sober look at the numbers.',
      ],
      wellbeing: [
        'From February 18, the Sun moves through Pisces, your house of rest and retreat. For a fire sign, that can feel like idling in neutral. Yet this is exactly when you’re storing up energy for your birthday season. Block out evenings with nothing planned, sleep in when you can, and don’t let retrograde Mars push you into impatience.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venus enters Capricorn', text: 'Charm at work: a good day to reach out to someone whose support you’d love to have.' },
        { date: '2027-02-06', title: 'New Moon in Aquarius', text: 'The solar eclipse lands among your friends. Who do you want walking beside you this year?' },
        { date: '2027-02-11', title: 'The Moon in your sign', text: 'Your willpower feels sharp and clear. Put it behind something that truly matters to you.' },
        { date: '2027-02-21', title: 'Mars enters Leo', text: 'Your ruler returns to your romance sector. Old feelings deserve an honest look.' },
      ],
    },
    taurus: {
      description:
        'Taurus monthly horoscope for February 2027: a solar eclipse in your career sector, the Moon in your sign on Valentine’s Day, Uranus direct. Key dates.',
      teaser: 'The eclipse on February 6 puts your career path center stage, and on Valentine’s Day the First Quarter Moon shines in your own sign.',
      overview: [
        'For you, February is a month for setting the course at work. The New Moon on February 6, an annular solar eclipse, falls in your 10th house of career, reputation and direction. A decision that has been ripening for a while may come into focus. It doesn’t have to be a giant leap; sometimes it’s enough to admit to yourself where you actually want to go.',
        'On February 8, Uranus stations direct in Gemini, your house of income and possessions. Money matters that have been stuck for months start moving again. Your ruler Venus enters Capricorn on February 3, a fellow earth sign, and stirs up an appetite for wider horizons, for learning and maybe for a trip you plan with care.',
      ],
      love: [
        'Until February 3, Venus is in Sagittarius, your 8th house, so the first days belong to closeness and trust. After that, love grows broader and more curious. With Venus in your 9th house, you may be drawn to people who think differently or come from somewhere else. If you’re partnered, a shared project that reaches beyond the everyday does you both good.',
        'On February 14, the First Quarter Moon is in your sign, making for a Valentine’s Day when you know exactly what you enjoy. Mars stays retrograde in your 5th house of flirting and romance until February 21, so if you’ve just fallen for someone, there’s no need to rush. The Full Moon in Virgo on February 21 lights up the same sector and invites you to celebrate joy for its own sake.',
      ],
      career: [
        'The eclipse in your career sector asks a simple question: does your work still match what you can do and what you want? From February 9, Mercury moves backward through Pisces, your house of teams and networks, so group agreements deserve a second read. From February 18 it’s back in Aquarius, at the top of your chart, and an earlier proposal or a talk with someone in charge could come back to life.',
        'With money, Uranus brings fresh impulses. Vet any idea for extra income thoroughly instead of grabbing it on gut feeling. Saturn and Neptune sit in Aries, your 12th house: not every worry that shows up in the middle of the night survives the light of day.',
      ],
      wellbeing: [
        'From February 18, the Sun moves through Pisces, your house of friendship. An evening with people you trust can refresh you more than any amount of time alone. On February 21, Mars backs into Leo, your house of home, and things there may get livelier. Even so, keep your place a space for recharging, and put off bigger remodeling plans until Mars moves forward again.',
      ],
      keyDays: [
        { date: '2027-02-06', title: 'New Moon in Aquarius', text: 'A solar eclipse in your career sector: write down the direction you want to grow in.' },
        { date: '2027-02-08', title: 'Uranus turns direct', text: 'Movement on the income front. Ideas for earning can grow again, as long as there’s a plan.' },
        { date: '2027-02-14', title: 'First Quarter Moon in Taurus', text: 'The Moon in your sign on Valentine’s Day: treat yourself and others to something lovely, at your own pace.' },
        { date: '2027-02-21', title: 'Full Moon in Virgo', text: 'Joy and creativity in the spotlight. What do you love doing even when it serves no purpose?' },
      ],
    },
    gemini: {
      description:
        'Gemini monthly horoscope for February 2027: Uranus turns direct in your sign, Mercury retrograde in your career sector. Love, work and the key dates.',
      teaser: 'Uranus turns direct in your sign on February 8, one day before your ruler Mercury throws your career sector into reverse.',
      overview: [
        'On February 8, Uranus stations direct at 1° Gemini. Since late summer it has been moving backward through your sign, and much of what you wanted to change about yourself has been maturing quietly rather than playing out in public. Now it can come to the surface. Maybe you try a new style, a new stance, or simply say the sentence you’ve been holding back for months.',
        'The New Moon on February 6, an annular solar eclipse in Aquarius, falls in your 9th house of learning, travel and big-picture beliefs. It’s a strong nudge to think beyond your usual horizon. A degree, a language class or a place that keeps calling you could start to feel concrete over the coming weeks.',
      ],
      love: [
        'Venus stays in Sagittarius, your opposite sign, until February 3, giving relationships a warm start to the month. Then she moves into Capricorn, your 8th house, and love turns more serious and deeper: it’s about trust, about what you share, and about how close you’re truly willing to let someone come.',
        'On February 28, the Last Quarter Moon falls in Sagittarius, your partnership sector. It’s a good moment to clear the air together: what has worked, and what is weighing on you both? If you’re single, you may notice you now look for different qualities than you used to.',
      ],
      career: [
        'Your ruler Mercury moves into Pisces on February 1, your career sector, and turns retrograde there on February 9. Presentations, applications and agreements with your boss need twice the care now. Hold important messages a beat longer before you hit send. From February 18, Mercury backs into Aquarius, and from then on the time is right to brush up on skills or map out further training.',
        'That same February 18, the Sun enters Pisces and turns the spotlight on your career path. Whatever you make visible now gets noticed. Saturn in Aries, your house of networks, rewards the connections you tend honestly. On the money side, it pays to review contracts before Mercury moves forward again in early March.',
      ],
      wellbeing: [
        'Mars stays retrograde in your house of home until February 21, and the Full Moon in Virgo lights up exactly that sector. Family friction or clutter at home may drain you more than usual. A tidy room, a calm phone call with a relative or a free Sunday at home can do you good. After that, Mars moves into your communication sector, and your mind livens up again.',
      ],
      keyDays: [
        { date: '2027-02-08', title: 'Uranus turns direct', text: 'Uranus in your sign picks up speed again. Which change in yourself are you ready to show?' },
        { date: '2027-02-09', title: 'Mercury turns retrograde', text: 'Your ruler in your career sector: read emails and documents twice before you commit.' },
        { date: '2027-02-15', title: 'The Moon in your sign', text: 'A day full of ideas. Jot them down and pick one to follow through on.' },
        { date: '2027-02-21', title: 'Full Moon in Virgo', text: 'Home and family in the spotlight: what does your retreat need to hold you up again?' },
        { date: '2027-02-28', title: 'Last Quarter Moon in Sagittarius', text: 'Partnerships under review. An open conversation clears the air.' },
      ],
    },
    cancer: {
      description:
        'Cancer monthly horoscope for February 2027: Venus in your partnership sector from February 3, an eclipse of trust, Mars in your money house. Key dates.',
      teaser: 'Venus moves into your opposite sign on February 3 and softens the month for relationships, while Mars brings money into the conversation from February 21.',
      overview: [
        'February takes you into deeper water. The New Moon on February 6, also an annular solar eclipse, falls in your 8th house of commitment, trust and shared resources. You’re free to ask what you rely on and what you may have been clinging to for too long. As a water sign, you often feel these shifts long before you can name them.',
        'On February 21, retrograde Mars backs into Leo, your house of money and self-worth, where Jupiter is retrograde too. Spending, pricing and the question of what your work is worth move to the front. From February 18, the Sun travels through Pisces, a fellow water sign, in your house of the bigger picture, which noticeably lifts your mood as the month winds down.',
      ],
      love: [
        'On February 3, Venus moves into Capricorn, your opposite sign, and stays there through the end of the month. For relationships, this is one of the sweetest stretches of winter. Affection shows up as reliability: someone who is there when they said they would be. If you’re partnered, you can talk about plans that reach well beyond next month.',
        'If you’re single, you may meet someone who seems calmer and more grounded than your usual type. Give that connection a chance, even if sparks don’t fly right away. On Valentine’s Day, the First Quarter Moon in Taurus falls in your house of friends, and a night out with your favorite people can feel just as warm as a date.',
      ],
      career: [
        'Mars stays retrograde in Virgo, your house of communication and short trips, until February 21, and the Full Moon on February 21 lands there too. Negotiations, phone calls and arrangements with neighbors or siblings may drag. Stay friendly but firm. Saturn and Neptune in Aries, at the top of your chart, call for clear goals rather than vague hopes.',
        'Money-wise, mid-month matters. Mercury turns retrograde on February 9, and from February 18 it backs through your 8th house. Read loans, joint accounts and insurance questions carefully. From February 21, Mars sits in your money house, and impulse buys made out of frustration rarely pay off.',
      ],
      wellbeing: [
        'The Last Quarter Moon in Sagittarius on February 28 falls in your house of daily routines and habits, inviting you to let go of a routine that no longer gives you anything. Uranus turns direct in your 12th house on February 8, so restlessness you can’t quite explain is free to ease. Warmth, a familiar meal and an early night aren’t weakness this month; they’re how you take care of yourself.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venus enters Capricorn', text: 'Venus in your partnership sector: for a few weeks, relationships grow calmer and more committed.' },
        { date: '2027-02-06', title: 'New Moon in Aquarius', text: 'An eclipse in your house of trust: what would you like to release so you can breathe more freely?' },
        { date: '2027-02-17', title: 'The Moon in your sign', text: 'Your feelings run clear and strong. A good day to do something kind for yourself.' },
        { date: '2027-02-21', title: 'Mars enters Leo', text: 'Money and self-worth come forward. Think it over before you spend.' },
      ],
    },
    leo: {
      description:
        'Leo monthly horoscope for February 2027: Mars returns to your sign on February 21, a solar eclipse in your partnership sector, Jupiter retrograde.',
      teaser: 'The solar eclipse on February 6 puts your relationships in the spotlight, and on February 21 Mars returns to your sign.',
      overview: [
        'On February 6, the New Moon falls in Aquarius, your opposite sign, and it’s an annular solar eclipse. For you, this is the eclipse of relationships: partnership, close friendships and business alliances. You may feel more clearly than usual what you need from the person across from you, and what you want to bring to the table yourself.',
        'On February 21, Mars backs into your sign, where Jupiter has also been retrograde since December. With two planets slowing down in your own sign, it can feel like driving with the parking brake on. Use the time to polish your presence instead of forcing it. Whatever you prepare now can carry all the further once spring arrives.',
      ],
      love: [
        'With the eclipse in your partnership sector, February is no month for half measures. In a relationship, a topic you’ve been putting off for ages may finally come up. From February 18, Mercury backs into Aquarius, so a conversation that went sideways once gets a second chance. Listen closely before you answer.',
        'Until February 3, Venus is in Sagittarius, your house of flirting and play, so the first days feel light and fun. Then she moves into Capricorn, your house of daily work, and affection shows up more as helpfulness than as grand gestures. On February 28, the Last Quarter Moon in Sagittarius reminds you that fun needs looking after, too.',
      ],
      career: [
        'Venus in Capricorn makes your workday more pleasant from February 3. Teamwork with colleagues flows more easily, and small improvements to your routines pay off. On Valentine’s Day, the First Quarter Moon in Taurus lands at the top of your chart: a good day to move a project one step forward.',
        'With money, caution is wise. Mars stays retrograde in Virgo, your 2nd house, until February 21, and the Full Moon overnight into February 21 lights it up. A tally of what comes in and what goes out shows where you’re more generous than is good for you. Saturn in Aries, your house of higher learning, favors thorough study over shortcuts.',
      ],
      wellbeing: [
        'Mars and Jupiter both retrograde in your sign can make you restless. You may want more than is possible right now. Movement you actually enjoy helps you burn off excess energy before it turns against you or anyone else. From February 18, the Sun, your ruler, moves through Pisces, your 8th house, so quiet hours for reflection belong to your month just as much as your shine does.',
      ],
      keyDays: [
        { date: '2027-02-06', title: 'New Moon in Aquarius', text: 'The eclipse in your opposite sign: what do you wish for from the people at your side?' },
        { date: '2027-02-14', title: 'First Quarter Moon in Taurus', text: 'A tailwind at work. Show what you’re working on.' },
        { date: '2027-02-19', title: 'The Moon in your sign', text: 'You come across warm and present. An evening among people who like you does you good.' },
        { date: '2027-02-21', title: 'Mars enters Leo', text: 'Mars comes back to your sign. Make a plan before you charge ahead.' },
      ],
    },
    virgo: {
      description:
        'Virgo monthly horoscope for February 2027: a Full Moon and lunar eclipse in your sign on February 21, Mercury retrograde in your partnership sector.',
      teaser: 'The Full Moon on February 21 rises in your sign with a lunar eclipse, and the same day retrograde Mars finally leaves Virgo.',
      overview: [
        'Overnight into February 21, the Full Moon rises in your sign, accompanied by a penumbral lunar eclipse. For you, that’s the high point of the month. A Full Moon in your own sign shows what you’ve accomplished in recent months and where you’re asking too much of yourself. The eclipse sharpens the question: what do you want to do differently so you can stay true to yourself?',
        'The same day, retrograde Mars leaves your sign and backs into Leo, your 12th house. The pressure that has been on you since late fall starts to ease. Mars passes through your sign once more in May. Until then, you have time to sort out, calmly, where you really want to spend your energy.',
      ],
      love: [
        'Your ruler Mercury moves into Pisces, your opposite sign, on February 1 and turns retrograde there on February 9. Relationships may run into misunderstandings, or an old topic may come back around. Speak slowly, ask questions and don’t assume the worst right away. From February 18, the Sun joins Pisces too, and puts the person across from you at the center for four weeks.',
        'Venus moves into Capricorn on February 3, your house of romance and joy. In a fellow earth sign, she makes romance feel grounded and real. An invitation to a simple, good evening can mean more than a meticulously planned Valentine’s Day.',
      ],
      career: [
        'The New Moon on February 6, an annular solar eclipse, falls in your house of daily work and routines. A way of working that has worn you out for a long time wants replacing. Maybe a new task opens up, or you realize you need a tool that saves you time. Small changes go further here than a total overhaul.',
        'On February 8, Uranus turns direct in Gemini, at the top of your chart. Plans for a job change or a new role that had stalled start rolling again. With Mercury retrograde, though, contracts and commitments are better reviewed than rushed. On the money side, Saturn in Aries, your 8th house, favors order in shared obligations.',
      ],
      wellbeing: [
        'A Full Moon in your own sign can leave you more sensitive than usual. Around February 21, it helps not to overload your calendar. Make time for things that settle you: a long walk, a neatly organized shelf, a good book. From February 21, with Mars in your 12th house, you may need more sleep and quiet. That isn’t a step backward; it’s preparation.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venus enters Capricorn', text: 'Venus in your romance sector: joy and love can be simple and genuine.' },
        { date: '2027-02-08', title: 'Uranus turns direct', text: 'Career changes get moving again. Put your ideas in writing.' },
        { date: '2027-02-09', title: 'Mercury turns retrograde', text: 'Your ruler in your opposite sign: it’s worth explaining one more time how you meant something.' },
        { date: '2027-02-21', title: 'Full Moon in Virgo', text: 'A Full Moon and lunar eclipse in your sign. Honor what you’ve achieved and release what drains you.' },
      ],
    },
    libra: {
      description:
        'Libra monthly horoscope for February 2027: a solar eclipse in your romance sector, Venus at home from February 3, Mercury retrograde at work.',
      teaser: 'The eclipse on February 6 lands in your house of love and creativity, while your ruler Venus makes your home lovelier from February 3.',
      overview: [
        'For you, the New Moon on February 6 is a fresh start for the heart. As an annular solar eclipse in Aquarius, a fellow air sign, it falls in your 5th house: love, play, creativity and everything that makes you feel alive. You might rediscover a passion, or realize you want to allow yourself more joy than you have lately.',
        'Your ruler Venus moves into Capricorn on February 3, your house of home and family. For the rest of the month, your home becomes the place where you recharge. From February 18, the Sun travels through Pisces, your house of daily work, and your routines ask for more attention again.',
      ],
      love: [
        'With the eclipse in your romance sector, a flirtation, a crush or a creative encounter may set the tone for the month. If you’re single, you can stay open without committing to anything. If you’re partnered, it’s worth trying something new together that makes you both laugh.',
        'Saturn and Neptune spend the entire month in Aries, your opposite sign. Relationships call for honesty: where are you idealizing your partner, and where are you being too accommodating? Venus in Capricorn wraps all of this in warmth. A cozy night at home may turn out to be the best moment of Valentine’s Day.',
      ],
      career: [
        'From February 9, Mercury moves backward through Pisces, your sector of daily work, and from February 18 back into Aquarius. At work, deadlines may shift, software may act up, or tasks you thought were done may come back. Build in buffer time and keep a record of what was agreed.',
        'On February 21, retrograde Mars backs into Leo, your house of networks, where Jupiter is also retrograde. Team projects need patience, and someone from your past professional life could get back in touch. On the money front, the First Quarter Moon in Taurus on February 14 invites you to talk through shared expenses.',
      ],
      wellbeing: [
        'Mars stays retrograde in your 12th house until February 21, and the Full Moon in Virgo lands there the same day. In the first half of the month, you may feel more tired than you can explain. Quiet evenings, music and time without obligations help you find your inner balance. After the Full Moon, things get noticeably lighter.',
        'The Last Quarter Moon in Sagittarius on February 28 falls in your house of communication. It’s a good day to answer the messages you’ve been putting off.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venus enters Capricorn', text: 'Your ruler moves into your house of home. Make it beautiful for yourself before you invite anyone over.' },
        { date: '2027-02-06', title: 'New Moon in Aquarius', text: 'A solar eclipse in your romance sector: what would you love to do again purely for the joy of it?' },
        { date: '2027-02-18', title: 'Sun enters Pisces', text: 'Your daily routine moves to the front. Organize your week before it organizes you.' },
        { date: '2027-02-24', title: 'The Moon in your sign', text: 'A day for balance and beauty. Make a decision you’ve been putting off for a long time.' },
      ],
    },
    scorpio: {
      description:
        'Scorpio monthly horoscope for February 2027: a solar eclipse at home, the Moon in your partner sector on Valentine’s Day, Mars moves into your career.',
      teaser: 'The eclipse on February 6 touches your home life, and from February 21 your ruler Mars sits at the top of your chart.',
      overview: [
        'The New Moon on February 6, an annular solar eclipse in Aquarius, falls in your 4th house: home, family, roots and the feeling of having arrived somewhere. Pluto, your modern ruler, is there as well. That makes early February a time to reflect on where you come from, or on how you want to live from here on.',
        'Your traditional ruler Mars backs into Leo on February 21, at the top of your chart, where Jupiter is retrograde too. Career plans may drag, and decisions from above may keep you waiting. It’s a chance to secure your position rather than fighting battles out in the open.',
      ],
      love: [
        'On Valentine’s Day, the First Quarter Moon sits in Taurus, your opposite sign and partnership sector. The day invites you to give someone you love something that lasts: time, attention, an honest word. If you’re single, you may find you long for steadiness more than for adventure.',
        'Mercury moves into Pisces on February 1, your house of romance, and turns retrograde there on February 9. Love letters you never sent, or an old crush, may come back to mind. From February 18, the Sun moves through the same sector, and your appetite for closeness and play grows as the month ends.',
      ],
      career: [
        'Venus enters Capricorn on February 3, your house of communication. Negotiations, conversations and written requests go well now, thanks to a persuasive mix of friendliness and clarity. Use the first part of the month, before Mercury turns retrograde, for anything that needs a signature.',
        'From February 21, Mars sits in your 10th house. If things snag at work, ask yourself whether you’re fighting something you can’t change anyway. The Full Moon in Virgo on February 21 falls in your house of networks, and a contact could give you a fresh perspective on your work. Money-wise, the Last Quarter Moon in Sagittarius on February 28 makes a good occasion to review your month.',
      ],
      wellbeing: [
        'Saturn and Neptune spend the entire month in Aries, your house of routines and habits. Set times for sleep, meals and movement give you more stability than you might think. The eclipse in your house of home suggests your retreat deserves more care. Clear out a corner that belongs to you alone.',
        'Uranus turns direct in Gemini on February 8, in your 8th house, and questions of control and trust may start to feel lighter.',
      ],
      keyDays: [
        { date: '2027-02-06', title: 'New Moon in Aquarius', text: 'An eclipse in your house of home: where do you feel truly safe?' },
        { date: '2027-02-14', title: 'First Quarter Moon in Taurus', text: 'Valentine’s Day in your opposite sign: show your affection through steadiness.' },
        { date: '2027-02-21', title: 'Mars enters Leo', text: 'Your ruler at the top of your chart: better to gather strength than to charge ahead.' },
        { date: '2027-02-26', title: 'The Moon in your sign', text: 'Your intuition is razor-sharp. Trust it with a personal question.' },
      ],
    },
    sagittarius: {
      description:
        'Sagittarius monthly horoscope for February 2027: Venus leaves your sign on February 3, a Full Moon at work, the Moon with you on February 28.',
      teaser: 'Venus moves into your money house on February 3, and the Full Moon on February 21 shines on your career direction.',
      overview: [
        'The first days of February still carry the glow of Venus in your sign. On February 3 she moves into Capricorn, your house of money, possessions and self-worth. Your focus shifts from how you come across to what truly supports you. It’s less glamorous, but it may matter more for your year.',
        'The New Moon on February 6, an annular solar eclipse, falls in your 3rd house of communication, learning and your neighborhood. New ideas, a class or a project where you write or speak could get their start here. Your ruler Jupiter stays retrograde in Leo all month, and Mars joins it there from February 21. Plans for travel and study ripen before they launch.',
      ],
      love: [
        'On February 8, Uranus turns direct in Gemini, your partnership sector. A relationship that has changed over the past few months gains momentum again. If you’re single, you may meet someone who surprises you. Make room for the unexpected without losing yourself in it.',
        'Mercury, and from February 18 the Sun, move through Pisces, your house of home. Conversations about living together, about family or about a place to share carry more weight. With Mercury retrograde from February 9, it’s best to settle what’s still open between you rather than making new promises.',
      ],
      career: [
        'The Full Moon overnight into February 21 falls at the top of your chart, accompanied by a penumbral lunar eclipse. Mars has been in this sector since late November, retrograde since January, and leaves it the same day. Whatever was stuck at work becomes visible: a project may reach its end, or you may recognize that a direction no longer fits.',
        'With money, Venus in Capricorn brings calm and good sense from February 3, helping you draw up a budget or renegotiate your rates. Saturn in Aries, your house of creativity, rewards work that takes patience, not quick shots.',
      ],
      wellbeing: [
        'On February 28, the Last Quarter Moon falls in your sign, a quiet ending to an eventful month. Let go of what has worn you out and make room for spring. With Jupiter and Mars retrograde in Leo, wanderlust may nag at you. A small getaway close to home, a new book or an evening with an unfamiliar cuisine can already satisfy your hunger for wide-open spaces.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venus enters Capricorn', text: 'Venus leaves your sign. Now the question is what makes you feel secure.' },
        { date: '2027-02-06', title: 'New Moon in Aquarius', text: 'An eclipse in your communication sector: which idea do you want to share with the world?' },
        { date: '2027-02-08', title: 'Uranus turns direct', text: 'Your relationships pick up speed again. Stay curious.' },
        { date: '2027-02-21', title: 'Full Moon in Virgo', text: 'Your career in the spotlight. Name what went well and what needs to change.' },
        { date: '2027-02-28', title: 'Last Quarter Moon in Sagittarius', text: 'The Moon in your sign: take stock and gather your strength for the month ahead.' },
      ],
    },
    capricorn: {
      description:
        'Capricorn monthly horoscope for February 2027: Venus in your sign from February 3, a solar eclipse in your money house, Mercury retrograde. Key dates.',
      teaser: 'Venus enters your sign on February 3 and makes you especially magnetic for the rest of the month.',
      overview: [
        'On February 3, Venus moves into your sign. Through the end of the month, you come across as more open, warmer and easier to approach than usual, and people pick up on it. Capricorns rarely show their feelings loudly. Now it’s easier for you not only to give affection and recognition, but to receive them too.',
        'Three days later, on February 6, the New Moon in Aquarius lands in your house of money and self-worth. It’s an annular solar eclipse, a strong push to reorganize your finances. You might realize you’ve been underselling your work, or that an expense no longer matches your priorities.',
      ],
      love: [
        'With Venus in your sign, February is your month for love. You don’t have to pretend in order to be liked. In a relationship, you can show how much your partner means to you. If you’re single, accept invitations even if they feel unfamiliar at first.',
        'On February 14, the First Quarter Moon sits in Taurus, your house of romance and pleasure. For an earth sign like you, that’s a Valentine’s Day with feeling and indulgence: a good meal, a walk, an honest compliment. Until February 3, Venus is still in Sagittarius, your 12th house, so the first days of the month are quieter and more inward.',
      ],
      career: [
        'Mercury moves into Pisces on February 1, your house of communication, and turns retrograde there on February 9. Emails, calls, contracts: anything involving words deserves double attention now. A quick follow-up question often clears up a misunderstanding fast. From February 18, Mercury backs into your money house, and open invoices and old offers may resurface.',
        'The Full Moon in Virgo on February 21 falls in your house of higher learning and far-off places. Plans for a training course or a trip can take clear shape around then. Uranus turns direct in your house of daily work on February 8, and new methods in your routine gain traction again.',
      ],
      wellbeing: [
        'Your ruler Saturn spends the entire month in Aries, your house of home, where responsibilities remain heavy. With Venus in your sign, though, you have more lightness to draw on. Allow yourself things you simply like: a new piece of clothing, flowers on the table, an evening when you don’t have to achieve anything.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venus enters Capricorn', text: 'Venus in your sign: your charm gets a boost for the rest of the month.' },
        { date: '2027-02-06', title: 'New Moon in Aquarius', text: 'A solar eclipse in your money house: what is your time worth to you?' },
        { date: '2027-02-09', title: 'Mercury turns retrograde', text: 'Choose your words carefully: reread important messages before you send them.' },
        { date: '2027-02-14', title: 'First Quarter Moon in Taurus', text: 'Valentine’s Day in your romance sector: let pleasure and romance take up some space.' },
        { date: '2027-02-21', title: 'Full Moon in Virgo', text: 'Wanderlust and a thirst for learning: which goal do you really want to tackle this year?' },
      ],
    },
    aquarius: {
      description:
        'Aquarius monthly horoscope for February 2027: a New Moon and solar eclipse in your sign on February 6, Uranus direct, Mars in your partner sector.',
      teaser: 'On February 6, the New Moon in your sign arrives as an annular solar eclipse: your personal fresh start for the year.',
      overview: [
        'February opens with a bang for you. On February 6, the New Moon falls in your own sign, and it’s an annular solar eclipse. In astrology, that’s one of the strongest moments for a personal reset. Which version of yourself do you want to live out over the coming months? You don’t need the answer right away, but the question deserves to be taken seriously.',
        'Two days later, Uranus, your modern ruler, turns direct in Gemini, your house of joy and creativity, and your appetite for personal projects comes back. On February 18, Mercury backs into your sign while the Sun leaves Aquarius that same day. The second half of the month is good for revising thoughts you had at the start of it.',
      ],
      love: [
        'On February 21, retrograde Mars backs into Leo, your opposite sign, where Jupiter is also retrograde. In relationships, this can create friction. Old conflicts may flare up, or you notice the two of you want to move forward at different speeds. Instead of dodging it, say openly what you need, and listen to what your partner needs.',
        'From February 3, Venus moves through Capricorn, your 12th house. Feelings tend to grow out of sight now. A quiet crush or an affection you’re not ready to show yet can take all the time it needs.',
      ],
      career: [
        'Mercury moves into Pisces on February 1, your money house, and turns retrograde there on February 9. Double-check bills, salary questions and prices now. From February 18 the Sun moves through the same sector, and the question of what your work is worth gains weight. Prepare money conversations thoroughly instead of negotiating on the fly.',
        'The Full Moon on February 21 falls in your 8th house of shared money and obligations, a good moment to sort out joint costs or open contracts. Saturn in Aries, your house of communication, asks for clear words rather than vague hints.',
      ],
      wellbeing: [
        'An eclipse in your own sign can stir things up. Around February 6, you may feel more restless or more charged than usual. Give yourself room: a solo walk, a night with plenty of sleep, a list of things you want to change. Pluto in your sign deepens this process. Change takes time, and you’re allowed to take it.',
        'On Valentine’s Day, the First Quarter Moon in Taurus falls in your house of home. A quiet evening within your own four walls may be exactly what you need.',
      ],
      keyDays: [
        { date: '2027-02-06', title: 'New Moon in Aquarius', text: 'A solar eclipse in your sign: write down what you want to change about yourself this year.' },
        { date: '2027-02-08', title: 'Uranus turns direct', text: 'Your modern ruler gets going again. Creative projects gain fresh momentum.' },
        { date: '2027-02-09', title: 'Mercury turns retrograde', text: 'Money questions need patience. Check the numbers before you agree.' },
        { date: '2027-02-18', title: 'Mercury enters Aquarius', text: 'Mercury returns to your sign. Revise the plans you made at the start of the month.' },
        { date: '2027-02-21', title: 'Mars enters Leo', text: 'Mars in your opposite sign: relationships call for honesty and patience.' },
      ],
    },
    pisces: {
      description:
        'Pisces monthly horoscope for February 2027: Mercury retrograde in your sign, the Sun with you from February 18, a Full Moon in your partner sector.',
      teaser: 'Mercury turns retrograde in your sign on February 9, and on February 18 the Sun kicks off your own season.',
      overview: [
        'On February 1, Mercury moves into your sign, and on February 9 it stalls there at 5° Pisces before moving backward. In the weeks that follow, your thoughts often circle back to yourself: who have you become, and what do you want to do differently? That’s not brooding; it’s an honest inventory. Write down whatever comes up.',
        'On February 18, the Sun enters your sign and your season begins. Before that, on February 6, the New Moon in Aquarius, an annular solar eclipse, falls in your 12th house. The first half of the month is therefore a time for wrapping up and saying goodbye. What you consciously release now clears space for whatever wants to arrive with your birthday month.',
      ],
      love: [
        'The Full Moon overnight into February 21 rises in Virgo, your opposite sign, accompanied by a penumbral lunar eclipse. Relationships step into the light: what do you give, what do you receive, and is the balance still right? Mars has been in this sector since late November, retrograde since January, and leaves it the same day, so the friction of recent weeks can start to settle afterward.',
        'With Mercury retrograde in your sign, you may say something differently than you mean it. Better to ask how it came across. Venus in Capricorn from February 3, in your house of friendship, makes the company of people you love especially precious.',
      ],
      career: [
        'From February 3, Venus brings warmth to your network. Contacts from groups, clubs or your circle of friends can turn out to be helpful at work. On February 21, retrograde Mars backs into Leo, your house of daily work, where Jupiter is also retrograde. Routines on the job may slow down, so finish what’s been piling up before you take on anything new.',
        'With money, Saturn and Neptune sit in Aries, your 2nd house. Order and a clear look at your numbers help you more than hope does. The Last Quarter Moon in Sagittarius on February 28 falls at the top of your chart and is a good moment to take stock of your goals.',
      ],
      wellbeing: [
        'From February 18, with the Sun in your sign, your energy slowly returns. Until then, you’re allowed to take it easy. Music, water, painting or simply hours without a plan help you recharge your batteries. Uranus turns direct in your house of home on February 8, and changes around where you live or your family that had stalled can start flowing again.',
      ],
      keyDays: [
        { date: '2027-02-01', title: 'Mercury enters Pisces', text: 'Mercury in your sign: your thoughts turn more vivid, your words more personal.' },
        { date: '2027-02-08', title: 'The Moon in your sign', text: 'A day when you can trust your instincts. Take some time for yourself.' },
        { date: '2027-02-09', title: 'Mercury turns retrograde', text: 'Mercury moves backward in your sign. Check whether you really said what you meant.' },
        { date: '2027-02-18', title: 'Sun enters Pisces', text: 'Your season begins. Let yourself be seen, even if it still feels quiet.' },
        { date: '2027-02-21', title: 'Full Moon in Virgo', text: 'A lunar eclipse in your opposite sign: relationships need an honest balance.' },
      ],
    },
  },
}
