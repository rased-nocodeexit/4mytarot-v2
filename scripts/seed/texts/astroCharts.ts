/**
 * Astro chart analyses in the v1 shape (generate-astro-chart JSON): a long personality
 * text, 5 strengths {title, description}, 3 shadow sides {title, description, growth},
 * career guidance and relationship insights. Keyed by "sun:moon:rising:lang".
 */
import type { AstroChart } from '../../../src/db/schemas/readings'

type ChartText = Pick<AstroChart, 'personalityAnalysis' | 'relationshipInsights' | 'careerGuidance' | 'strengths' | 'weaknesses'>

export const ASTRO_CHARTS: Record<string, ChartText> = {
  'aries:pisces:libra:de': {
    personalityAnalysis: [
      'Deine Sonne im Widder, dein Mond in den Fischen und dein Aszendent in der Waage ergeben eine Konstellation, die auf den ersten Blick widersprüchlich wirkt – und genau darin liegt ihre Stärke. Der Widder steht für Aufbruch, Mut und den Impuls, Dinge sofort anzupacken. Er ist das erste Zeichen des Tierkreises, und so trägst du in deinem Kern eine Pionierin in dir: Du willst etwas bewegen, du willst nicht ewig warten, bis die Umstände perfekt sind. Wenn dich ein Ziel begeistert, entwickelst du eine Energie, die andere mitreißt.',
      'Dein Fische-Mond zeigt dagegen eine ganz andere Seite: Emotional bist du ausgesprochen feinfühlig, beinahe durchlässig für die Stimmungen der Menschen um dich herum. Du spürst, was in einem Raum unausgesprochen bleibt, und du reagierst innerlich oft stärker, als du nach außen zeigst. Diese Mischung – feuriger Wille und wässrige Empfindsamkeit – kann sich wie zwei Stimmen anfühlen. Die eine sagt „Los jetzt!“, die andere fragt leise „Fühlt sich das wirklich richtig an?“. Wenn beide zusammenarbeiten, triffst du Entscheidungen, die mutig und zugleich zutiefst stimmig sind.',
      'Der Waage-Aszendent ist die Brücke zwischen diesen Welten. Andere erleben dich zunächst als freundlich, diplomatisch und ausgleichend. Du hast ein Gespür für Ästhetik, für Atmosphäre und für faire Lösungen, und viele unterschätzen deshalb, wie viel Durchsetzungskraft hinter deiner charmanten Art steckt. Wer dich näher kennt, merkt: Die harmonische Oberfläche ist kein Zeichen von Schwäche, sondern eine bewusste Entscheidung, Konflikte mit Stil zu lösen.',
      'Eine innere Spannung entsteht vor allem dann, wenn du deinen Widder-Impuls zugunsten des Friedens zurückhältst. Dann staut sich Energie, die sich später als Ungeduld oder Rückzug zeigt. Deine Wachstumsaufgabe besteht darin, Wünsche früh und klar auszusprechen – freundlich im Ton, aber eindeutig in der Sache. Gelingt dir das, wirst du zu einem Menschen, der anderen Orientierung gibt, ohne sie zu überfahren.',
      'Spirituell und kreativ liegt in dir ein großes Potenzial. Der Fische-Mond schenkt dir Zugang zu Intuition, Träumen und Bildern; der Widder sorgt dafür, dass aus Inspiration Handlung wird. Rituale, Tagebuchschreiben oder eine tägliche Tarotkarte helfen dir, die leisen Botschaften deines Inneren in konkrete Schritte zu übersetzen. Du bist keine Träumerin, die wartet, und keine Kämpferin ohne Gefühl – du bist beides, und das macht dich einzigartig.',
    ].join('\n\n'),
    strengths: [
      { title: 'Mutige Initiative', description: 'Wenn dich etwas berührt, handelst du. Du meldest dich als Erste für ein neues Projekt, sprichst ein schwieriges Thema an oder buchst spontan die Reise, über die andere nur reden.' },
      { title: 'Tiefe Empathie', description: 'Dein Fische-Mond lässt dich spüren, wie es anderen wirklich geht. Freundinnen rufen dich an, wenn sie jemanden brauchen, der zuhört, ohne sofort zu bewerten.' },
      { title: 'Diplomatisches Geschick', description: 'Mit deinem Waage-Aszendenten findest du Worte, die Brücken bauen. In Teams vermittelst du zwischen Positionen, ohne dass sich jemand übergangen fühlt.' },
      { title: 'Kreative Intuition', description: 'Du hast ein Gespür für Stimmungen, Farben und Bilder. Ob beim Einrichten deiner Wohnung oder bei einer Präsentation – du triffst intuitiv den richtigen Ton.' },
      { title: 'Neuanfänge gestalten', description: 'Veränderungen machen dir weniger Angst als vielen anderen. Du siehst in einem Ende schnell die Chance auf etwas Neues und gibst anderen damit Zuversicht.' },
    ],
    weaknesses: [
      { title: 'Ungeduld mit dir selbst', description: 'Wenn etwas nicht sofort gelingt, wirst du hart zu dir und verlierst die Freude an einer Sache, die eigentlich nur mehr Zeit braucht.', growth: 'Plane bewusst Zwischenschritte und feiere kleine Fortschritte. Frage dich bei Frust: Würde ich so auch mit einer Freundin sprechen?' },
      { title: 'Konflikte schlucken', description: 'Um die Harmonie zu wahren, sagst du lieber nichts – bis es irgendwann aus dir herausbricht oder du dich still zurückziehst.', growth: 'Sprich Unstimmigkeiten innerhalb von 24 Stunden an, in Ich-Botschaften. Kleine, ehrliche Gespräche verhindern große Explosionen.' },
      { title: 'Grenzenlose Hilfsbereitschaft', description: 'Du übernimmst die Gefühle anderer, als wären es deine eigenen, und merkst oft erst spät, wie erschöpft du bist.', growth: 'Gönn dir feste Rückzugszeiten ohne Erreichbarkeit. Ein kurzes Abendritual – Tee, Kerze, drei Atemzüge – hilft dir, Fremdes loszulassen.' },
    ],
    careerGuidance:
      'Beruflich blühst du auf, wo du Eigeninitiative zeigen darfst und zugleich mit Menschen arbeitest. Rollen in der Projektleitung, im Coaching, in der Beratung, im Design oder in sozialen und kreativen Berufen passen gut zu dir. Du brauchst Abwechslung und das Gefühl, dass deine Arbeit einen Sinn hat – reine Routine ohne Gestaltungsspielraum macht dich unruhig.\n\nIdeal ist ein Umfeld mit flachen Hierarchien, einem wertschätzenden Ton und klaren Zielen, an denen du deinen Ehrgeiz messen kannst. Achte darauf, dass dein Wunsch nach Harmonie dich nicht davon abhält, für dein Gehalt und deine Ideen einzustehen. Langfristig motiviert dich, wenn du sehen kannst, dass du etwas angestoßen hast, das ohne dich nicht entstanden wäre – vielleicht sogar ein eigenes Projekt oder eine Selbstständigkeit mit kreativem Schwerpunkt.',
    relationshipInsights:
      'In der Liebe bist du leidenschaftlich und romantisch zugleich. Du verliebst dich schnell und intensiv, wünschst dir aber eine Verbindung, die auch seelisch trägt. Partner mit Feuer- oder Luftbetonung (Löwe, Schütze, Zwillinge, Wassermann) bringen Bewegung und Leichtigkeit in dein Leben; Wasserzeichen wie Krebs oder Skorpion verstehen deine Gefühlstiefe ohne viele Worte.\n\nDu brauchst einen Menschen, der deine Unabhängigkeit respektiert und gleichzeitig emotional präsent ist. Herausfordernd wird es, wenn du aus Rücksicht eigene Bedürfnisse zurückstellst und erwartest, dass dein Gegenüber sie errät. Je klarer du formulierst, was du brauchst, desto mehr kann sich eure Beziehung entfalten. Gemeinsame Rituale – ein wöchentlicher Abend nur für euch, ehrliche Gespräche über Wünsche – sind für dich kein Kitsch, sondern ein Fundament.',
  },
  'leo:capricorn::en': {
    personalityAnalysis: [
      'With your Sun in Leo and your Moon in Capricorn, you combine warmth and ambition in a way that people notice immediately. Leo gives you a natural presence: you like to create, to lead and to be seen for what you contribute. You are generous with praise and encouragement, and when you walk into a room, the atmosphere often lifts a little.',
      'Your Capricorn Moon, however, keeps that fire grounded. Emotionally you are more reserved than your confident exterior suggests. You feel safest when life is structured, when you know what is expected of you and when you can rely on your own competence. You rarely show vulnerability in public; instead, you process feelings privately and then return with a plan. Many people admire your composure without realising how much responsibility you quietly carry.',
      'The tension between these two placements is productive. Leo wants recognition now; Capricorn is willing to work for years to earn lasting respect. When they cooperate, you become someone who can turn a bold vision into a solid result. When they clash, you may feel torn between enjoying life and proving yourself – working late to deserve the applause you are not allowing yourself to enjoy.',
      'Without a known rising sign, this reading focuses on your inner architecture. Your growth lies in letting your heart lead as often as your sense of duty. Rest, play and creativity are not rewards you have to earn; they are the fuel your Leo Sun needs to keep shining. Allow trusted people to see the softer side of you, and you will find that your strength becomes even more convincing.',
    ].join('\n\n'),
    strengths: [
      { title: 'Natural leadership', description: 'You take the lead when a group is stuck – organising the trip, chairing the meeting or giving the speech nobody else wanted to give.' },
      { title: 'Reliability', description: 'If you promise something, it gets done. Colleagues and friends know they can build on your word.' },
      { title: 'Generous heart', description: 'You celebrate other people’s wins as if they were your own and remember the small details that make someone feel valued.' },
      { title: 'Strategic patience', description: 'Your Capricorn Moon lets you play the long game. You save, plan and prepare while others chase quick results.' },
      { title: 'Creative confidence', description: 'You are not afraid to put your ideas – or yourself – on stage, whether in a pitch, a performance or a creative hobby.' },
    ],
    weaknesses: [
      { title: 'Pride that hides worry', description: 'You may keep problems to yourself because asking for help feels like losing face.', growth: 'Choose one trusted person and share a current worry before you have solved it. Strength includes letting others support you.' },
      { title: 'All work, little play', description: 'Your sense of duty can crowd out joy, leaving your Leo Sun undernourished and irritable.', growth: 'Put creative or playful time in your calendar with the same priority as a work meeting – and keep the appointment.' },
      { title: 'Need for control', description: 'When things feel uncertain, you tighten your grip and may come across as rigid or demanding.', growth: 'Ask yourself which part of a situation is truly yours to manage, and consciously delegate the rest.' },
    ],
    careerGuidance:
      'You thrive in roles that combine visibility with responsibility: management, entrepreneurship, event or brand leadership, teaching, law, finance with a public-facing component, or creative direction. You need goals that matter, a clear path to advancement and recognition that is earned rather than given.\n\nA well-run organisation with high standards suits you better than a chaotic start-up – unless it is your own start-up, in which case your mix of vision and discipline can be a real asset. Long-term, you are motivated by building something that lasts and by being respected as the person who made it happen.',
    relationshipInsights:
      'In relationships you are loyal, protective and quietly romantic. You show love through action – planning, providing, remembering – and you want a partner who appreciates that effort. Earth signs such as Taurus and Virgo share your love of stability, while Aries and Sagittarius match your Leo fire and remind you to have fun.\n\nYou need admiration, but also a partner who feels safe enough to challenge you. The main challenge is emotional openness: you may wait for the “right moment” to talk about feelings and let it pass. Small, regular check-ins work better for you than big conversations, and a partner who notices your hard work and invites you to rest will win your heart.',
  },
}
