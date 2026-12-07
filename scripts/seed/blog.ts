/**
 * Four demo blog posts (three published, one draft) with complete German and English
 * translations, some in more languages. HTML bodies as the admin's rich-text editor
 * stores them; internal links come from the route registry.
 */
import { blogPostSchema, type BlogPost } from '../../src/db/schemas/content'
import type { Locale } from '../../src/routes/locales'
import { href } from '../../src/routes/registry'
import { user, type SeedContext } from './context'
import { ago, demoId, insertValidated } from './lib'

type Translation = BlogPost['translations'][number]

const link = (locale: Locale, key: 'reading' | 'dailyCard' | 'lexicon' | 'horoscopesOverview' | 'moonSigns' | 'prices', text: string) => `<a href="${href(locale, { key })}">${text}</a>`

function dailyCardPost(): Translation[] {
  return [
    {
      lang: 'de',
      title: 'Die Tageskarte als Morgenritual: In fünf Minuten zu mehr Klarheit',
      excerpt: 'Eine einzige Karte am Morgen kann deinen Tag spürbar verändern. So baust du dir ein Ritual, das wirklich in deinen Alltag passt.',
      metaTitle: 'Tageskarte als Morgenritual – Anleitung in 5 Schritten | 4mytarot',
      metaDescription: 'Mit einer Tarot-Tageskarte bewusst in den Tag starten: Fünf einfache Schritte, Beispielfragen und Tipps, wie du deine Karte am Abend reflektierst.',
      content: `<p>Viele Menschen greifen morgens zuerst zum Handy. Nachrichten, Mails und Termine stürmen auf uns ein, bevor wir überhaupt wissen, wie es uns geht. Eine Tageskarte setzt einen bewussten Gegenpol: Sie schenkt dir einen Moment, in dem du dich fragst, womit du heute in Berührung kommen möchtest.</p>
<h2>Warum gerade eine Karte?</h2>
<p>Eine einzelne Karte ist überschaubar. Du musst keine komplexe Legung deuten, sondern lässt ein Bild auf dich wirken. Das macht das Ritual alltagstauglich – auch an Tagen, an denen wenig Zeit bleibt. Die Karte ist dabei keine Vorhersage, sondern ein Spiegel: Sie lenkt deine Aufmerksamkeit auf ein Thema, das ohnehin in dir arbeitet.</p>
<h2>Dein Ritual in fünf Schritten</h2>
<ol>
<li><strong>Ankommen:</strong> Setz dich an einen ruhigen Ort und atme dreimal tief ein und aus.</li>
<li><strong>Frage formulieren:</strong> Zum Beispiel „Was darf ich heute beachten?“ oder „Welche Energie unterstützt mich heute?“.</li>
<li><strong>Karte ziehen:</strong> Mit deinem eigenen Deck oder über die ${link('de', 'dailyCard', 'Tageskarte auf 4mytarot')}.</li>
<li><strong>Erster Eindruck:</strong> Notiere spontan drei Wörter, die dir beim Betrachten einfallen – noch bevor du die Bedeutung nachliest.</li>
<li><strong>Bedeutung vertiefen:</strong> Lies die Deutung im ${link('de', 'lexicon', 'Tarot-Lexikon')} und verbinde sie mit deinen Notizen.</li>
</ol>
<h2>Der Abend gehört der Reflexion</h2>
<p>Den größten Wert entfaltet die Tageskarte, wenn du am Abend noch einmal zu ihr zurückkehrst. Wo hat sich ihr Thema gezeigt? Gab es eine Begegnung, ein Gefühl oder eine Entscheidung, die dazu passte? Mit der Zeit erkennst du Muster – etwa, dass bestimmte Karten in stressigen Phasen häufiger auftauchen.</p>
<blockquote><p>Die Karte sagt dir nicht, was passieren wird. Sie hilft dir zu bemerken, was bereits geschieht.</p></blockquote>
<h2>Drei Tipps für Durchhaltevermögen</h2>
<ul>
<li>Verknüpfe das Ritual mit einer bestehenden Gewohnheit, etwa dem ersten Kaffee.</li>
<li>Halte deine Notizen kurz – ein Satz pro Tag genügt.</li>
<li>Sei nachsichtig: Ein ausgelassener Tag ist kein Grund aufzuhören.</li>
</ul>
<p>Probier es eine Woche lang aus und beobachte, wie sich dein Blick auf den Tag verändert. Wenn du tiefer einsteigen möchtest, ist eine ${link('de', 'reading', 'Legung mit drei Karten')} der natürliche nächste Schritt.</p>`,
    },
    {
      lang: 'en',
      title: 'The daily card as a morning ritual: more clarity in five minutes',
      excerpt: 'A single card in the morning can noticeably change your day. Here is how to build a ritual that genuinely fits your everyday life.',
      metaTitle: 'Daily tarot card as a morning ritual – a 5-step guide | 4mytarot',
      metaDescription: 'Start your day mindfully with a daily tarot card: five simple steps, example questions and tips for reflecting on your card in the evening.',
      content: `<p>Many of us reach for our phones the moment we wake up. News, emails and appointments rush in before we even know how we feel. A daily card offers a conscious counterweight: a short moment in which you ask yourself what you would like to connect with today.</p>
<h2>Why just one card?</h2>
<p>A single card is easy to work with. You do not have to interpret a complex spread – you simply let one image speak to you. That keeps the ritual realistic, even on busy days. The card is not a prediction but a mirror: it draws your attention to a theme that is already at work within you.</p>
<h2>Your ritual in five steps</h2>
<ol>
<li><strong>Arrive:</strong> Sit somewhere quiet and take three deep breaths.</li>
<li><strong>Ask a question:</strong> For example, “What should I pay attention to today?”</li>
<li><strong>Draw a card:</strong> From your own deck or with the ${link('en', 'dailyCard', 'daily card on 4mytarot')}.</li>
<li><strong>First impression:</strong> Write down three words that come to mind before you look up the meaning.</li>
<li><strong>Go deeper:</strong> Read the meaning in the ${link('en', 'lexicon', 'tarot lexicon')} and connect it with your notes.</li>
</ol>
<h2>Evenings are for reflection</h2>
<p>The daily card is most valuable when you return to it in the evening. Where did its theme show up? Was there an encounter, a feeling or a decision that matched it? Over time you will notice patterns – for example, that certain cards appear more often during stressful weeks.</p>
<blockquote><p>The card does not tell you what will happen. It helps you notice what is already happening.</p></blockquote>
<h2>Three tips to keep going</h2>
<ul>
<li>Link the ritual to an existing habit, such as your first coffee.</li>
<li>Keep your notes short – one sentence a day is enough.</li>
<li>Be kind to yourself: a skipped day is no reason to stop.</li>
</ul>
<p>Try it for a week and notice how your view of the day changes. When you want to go deeper, a ${link('en', 'reading', 'three-card reading')} is the natural next step.</p>`,
    },
    {
      lang: 'es',
      title: 'La carta del día como ritual matutino: más claridad en cinco minutos',
      excerpt: 'Una sola carta por la mañana puede cambiar tu día. Así creas un ritual que encaja de verdad en tu rutina.',
      metaTitle: 'La carta del día como ritual matutino | 4mytarot',
      metaDescription: 'Empieza el día con una carta de tarot: cinco pasos sencillos, preguntas de ejemplo y consejos para reflexionar sobre tu carta por la noche.',
      content: `<p>Muchas personas miran el móvil nada más despertarse. Una carta del día ofrece un contrapunto consciente: un breve momento para preguntarte qué quieres tener presente hoy.</p>
<h2>Tu ritual en cinco pasos</h2>
<ol>
<li><strong>Llegar:</strong> siéntate en un lugar tranquilo y respira hondo tres veces.</li>
<li><strong>Formular una pregunta:</strong> por ejemplo, «¿Qué debo tener en cuenta hoy?».</li>
<li><strong>Sacar una carta:</strong> con tu propio mazo o con la ${link('es', 'dailyCard', 'carta del día de 4mytarot')}.</li>
<li><strong>Primera impresión:</strong> anota tres palabras antes de leer el significado.</li>
<li><strong>Profundizar:</strong> consulta el ${link('es', 'lexicon', 'léxico del tarot')} y relaciónalo con tus notas.</li>
</ol>
<h2>La noche es para reflexionar</h2>
<p>Vuelve a tu carta por la noche: ¿dónde apareció su tema? Con el tiempo descubrirás patrones que te ayudarán a conocerte mejor.</p>`,
    },
  ]
}

function moonPost(): Translation[] {
  return [
    {
      lang: 'de',
      title: 'Mondphasen und Tarot: Welche Legung passt zu welchem Mond?',
      excerpt: 'Neumond, zunehmender Mond, Vollmond und abnehmender Mond haben ihre eigene Qualität. So stimmst du deine Tarot-Legungen auf den Mondzyklus ab.',
      metaTitle: 'Mondphasen und Tarot – passende Legungen für jeden Mond | 4mytarot',
      metaDescription: 'Welche Tarot-Legung passt zu Neumond, Vollmond und den Phasen dazwischen? Fragen, Rituale und Beispiele für deine eigene Praxis im Mondzyklus.',
      content: `<p>Der Mond begleitet uns in einem Rhythmus von rund 29,5 Tagen. Viele Menschen nutzen diesen Zyklus, um Vorhaben zu planen, loszulassen oder innezuhalten. Tarot fügt sich wunderbar in diesen Rhythmus ein, denn jede Mondphase stellt eine andere Art von Frage in den Mittelpunkt.</p>
<h2>Neumond: Samen säen</h2>
<p>Der Neumond ist die dunkelste Phase und zugleich ein Anfang. Jetzt geht es um Absichten: Was möchtest du im kommenden Zyklus wachsen lassen? Eine einfache Legung mit drei Karten – <em>Wunsch, erster Schritt, Unterstützung</em> – hilft dir, deine Intention zu klären.</p>
<h2>Zunehmender Mond: Kraft aufbauen</h2>
<p>Mit dem wachsenden Licht wächst die Energie. Frage die Karten, welche Ressourcen du aktivieren kannst und wo du mutiger sein darfst. Ideal ist eine ${link('de', 'reading', 'Legung zu Beruf oder persönlicher Entwicklung')}.</p>
<h2>Vollmond: Ernten und erkennen</h2>
<p>Der Vollmond bringt Dinge ans Licht. Gefühle sind intensiver, Zusammenhänge werden sichtbar. Nutze diese Phase für Beziehungsfragen und für eine ehrliche Bestandsaufnahme: Was hat sich seit dem Neumond entwickelt? Was überrascht dich?</p>
<h2>Abnehmender Mond: Loslassen</h2>
<p>Wenn das Licht wieder schwindet, ist die Zeit gekommen, Ballast abzuwerfen. Eine Karte zur Frage „Was darf ich loslassen?“ kann erstaunlich klar antworten. Kombiniere sie mit einem kleinen Ritual – etwa einem Zettel, den du verbrennst oder zerreißt.</p>
<h2>Dein Mondzeichen als Schlüssel</h2>
<p>Besonders persönlich wird die Arbeit mit dem Mond, wenn du dein eigenes ${link('de', 'moonSigns', 'Mondzeichen')} kennst. Es zeigt, wie du emotional reagierst und was du brauchst, um dich geborgen zu fühlen – eine wertvolle Ergänzung zu jeder Legung.</p>
<ul>
<li>Notiere zu jedem Neumond eine Absicht und ziehe eine Karte dazu.</li>
<li>Vergleiche beim folgenden Vollmond, wie sich das Thema entwickelt hat.</li>
<li>Schließe den Zyklus beim abnehmenden Mond mit einer Dankbarkeitskarte ab.</li>
</ul>`,
    },
    {
      lang: 'en',
      title: 'Moon phases and tarot: which spread suits which moon?',
      excerpt: 'New moon, waxing moon, full moon and waning moon each have their own quality. Here is how to align your tarot practice with the lunar cycle.',
      metaTitle: 'Moon phases and tarot – the right spread for every moon | 4mytarot',
      metaDescription: 'Which tarot spread fits the new moon, the full moon and the phases in between? Questions, rituals and examples for your own lunar practice.',
      content: `<p>The moon moves through a cycle of roughly 29.5 days. Many people use this rhythm to plan, to let go or to pause. Tarot fits beautifully into it, because each phase puts a different kind of question at the centre.</p>
<h2>New moon: planting seeds</h2>
<p>The new moon is the darkest phase and also a beginning. It is about intentions: what would you like to grow during the coming cycle? A simple three-card spread – <em>wish, first step, support</em> – helps you clarify your intention.</p>
<h2>Waxing moon: building strength</h2>
<p>As the light grows, so does your energy. Ask the cards which resources you can activate and where you could be braver. A ${link('en', 'reading', 'career or personal-growth reading')} works well now.</p>
<h2>Full moon: harvest and insight</h2>
<p>The full moon brings things to light. Feelings run deeper and connections become visible. Use this phase for relationship questions and an honest review: what has developed since the new moon?</p>
<h2>Waning moon: letting go</h2>
<p>As the light fades, it is time to release what weighs you down. A single card for “What may I let go of?” can answer with surprising clarity.</p>
<h2>Your moon sign as a key</h2>
<p>Working with the moon becomes truly personal when you know your own ${link('en', 'moonSigns', 'moon sign')}. It shows how you react emotionally and what you need to feel safe.</p>`,
    },
    {
      lang: 'fr',
      title: 'Phases de la lune et tarot : quel tirage pour quelle lune ?',
      excerpt: 'Nouvelle lune, lune croissante, pleine lune et lune décroissante : accordez vos tirages au cycle lunaire.',
      metaTitle: 'Phases de la lune et tarot | 4mytarot',
      metaDescription: 'Quel tirage de tarot choisir à la nouvelle lune, à la pleine lune et entre les deux ? Questions et rituels pour votre pratique.',
      content: `<p>La lune accomplit son cycle en 29,5 jours environ. Chaque phase met une autre question au centre de votre pratique du tarot.</p>
<h2>Nouvelle lune : semer</h2>
<p>C’est le moment des intentions. Un tirage en trois cartes – <em>souhait, premier pas, soutien</em> – vous aide à les clarifier.</p>
<h2>Pleine lune : récolter</h2>
<p>La pleine lune met en lumière ce qui s’est développé. Idéal pour les questions de relation et un ${link('fr', 'reading', 'tirage en ligne')}.</p>
<h2>Lune décroissante : lâcher prise</h2>
<p>Tirez une carte pour la question « Que puis-je laisser partir ? » et accompagnez-la d’un petit rituel.</p>`,
    },
    {
      lang: 'it',
      title: 'Fasi lunari e tarocchi: quale stesa per quale luna?',
      excerpt: 'Luna nuova, crescente, piena e calante: come accordare le tue stese al ciclo lunare.',
      metaTitle: 'Fasi lunari e tarocchi | 4mytarot',
      metaDescription: 'Quale stesa dei tarocchi scegliere con la luna nuova, la luna piena e le fasi intermedie? Domande e rituali per la tua pratica.',
      content: `<p>La luna compie il suo ciclo in circa 29,5 giorni e ogni fase porta una domanda diversa nella tua pratica dei tarocchi.</p>
<h2>Luna nuova: seminare</h2>
<p>È il momento delle intenzioni. Una stesa di tre carte – <em>desiderio, primo passo, sostegno</em> – ti aiuta a chiarirle.</p>
<h2>Luna piena: raccogliere</h2>
<p>La luna piena porta alla luce ciò che è cresciuto. Perfetta per le domande d’amore e per una ${link('it', 'reading', 'lettura online')}.</p>
<h2>Luna calante: lasciare andare</h2>
<p>Pesca una carta per la domanda «Che cosa posso lasciare andare?» e accompagnala con un piccolo rituale.</p>`,
    },
  ]
}

function loveCrossPost(): Translation[] {
  return [
    {
      lang: 'de',
      title: 'Das Liebeskreuz: So deutest du die fünf Positionen',
      excerpt: 'Du, dein Gegenüber, die Verbindung, die Herausforderung und die Tendenz: Das Liebeskreuz zeigt eine Beziehung aus fünf Blickwinkeln.',
      metaTitle: 'Liebeskreuz Tarot – die fünf Positionen erklärt | 4mytarot',
      metaDescription: 'Das Liebeskreuz verständlich erklärt: Bedeutung der fünf Positionen, gute Fragen für die Legung und ein Beispiel, wie du die Karten zusammen deutest.',
      content: `<p>Wenn Fragen rund um eine Beziehung auftauchen, reicht eine einzelne Karte oft nicht aus. Das Liebeskreuz betrachtet eine Partnerschaft – oder eine beginnende Verbindung – aus fünf Perspektiven und hilft dir, die Dynamik zwischen zwei Menschen besser zu verstehen.</p>
<h2>Die fünf Positionen</h2>
<ol>
<li><strong>Du:</strong> deine Haltung, deine Gefühle und das, was du in die Beziehung einbringst.</li>
<li><strong>Dein Gegenüber:</strong> wie der andere Mensch die Verbindung gerade erlebt – soweit die Karten es spiegeln können.</li>
<li><strong>Die Verbindung:</strong> das, was euch verbindet, die gemeinsame Energie.</li>
<li><strong>Die Herausforderung:</strong> ein Thema, das Aufmerksamkeit braucht, damit die Beziehung wachsen kann.</li>
<li><strong>Die Tendenz:</strong> wohin sich die Dinge entwickeln, wenn ihr so weitermacht wie bisher.</li>
</ol>
<h2>Gute Fragen für das Liebeskreuz</h2>
<p>Offene Fragen funktionieren besser als Ja-Nein-Fragen. Statt „Liebt er mich?“ frag lieber „Was braucht unsere Beziehung gerade?“ oder „Wie kann ich mich in dieser Verbindung ehrlicher zeigen?“. So bleibt die Verantwortung bei dir, und die Karten werden zu einem Gesprächspartner.</p>
<h2>Ein Beispiel</h2>
<p>Angenommen, an Position eins liegt die Königin der Kelche, an Position zwei der Ritter der Stäbe und als Herausforderung die Zwei der Schwerter. Das Bild: Du gehst sehr einfühlsam in die Beziehung, dein Gegenüber eher stürmisch und tatkräftig. Die Herausforderung liegt in einer Entscheidung, die beide vor sich herschieben. Die Karten laden euch ein, das Thema offen anzusprechen – mit deiner Empathie und seinem Mut.</p>
<h2>Wichtig zu wissen</h2>
<p>Das Liebeskreuz ersetzt kein Gespräch mit deinem Partner oder deiner Partnerin. Es kann dir aber helfen, deine eigenen Gefühle zu sortieren und mit mehr Klarheit in ein solches Gespräch zu gehen. Du findest das Liebeskreuz als ${link('de', 'reading', 'Premium-Legung')} auf 4mytarot – mit ausführlicher Deutung jeder Position.</p>`,
    },
    {
      lang: 'en',
      title: 'The love cross: how to read the five positions',
      excerpt: 'You, the other person, the connection, the challenge and the outlook: the love cross shows a relationship from five angles.',
      metaTitle: 'Love cross tarot spread – the five positions explained | 4mytarot',
      metaDescription: 'The love cross spread explained: the meaning of all five positions, good questions to ask and an example of reading the cards together.',
      content: `<p>When questions about a relationship come up, a single card is often not enough. The love cross looks at a partnership – or a budding connection – from five perspectives and helps you understand the dynamic between two people.</p>
<h2>The five positions</h2>
<ol>
<li><strong>You:</strong> your attitude, your feelings and what you bring into the relationship.</li>
<li><strong>The other person:</strong> how they currently experience the connection, as far as the cards can mirror it.</li>
<li><strong>The connection:</strong> what binds you, your shared energy.</li>
<li><strong>The challenge:</strong> a theme that needs attention so the relationship can grow.</li>
<li><strong>The outlook:</strong> where things are heading if you continue as you are.</li>
</ol>
<h2>Good questions for the love cross</h2>
<p>Open questions work better than yes-or-no questions. Instead of “Does he love me?”, ask “What does our relationship need right now?”. That keeps the responsibility with you and turns the cards into a conversation partner.</p>
<h2>An example</h2>
<p>Imagine the Queen of Cups in position one, the Knight of Wands in position two and the Two of Swords as the challenge. You approach the relationship with deep empathy, your partner with energy and impulse, and the challenge is a decision you are both postponing. The cards invite you to talk about it openly.</p>
<p>The love cross does not replace a real conversation, but it can help you sort your feelings first. You will find it as a ${link('en', 'reading', 'premium spread')} on 4mytarot.</p>`,
    },
    {
      lang: 'tr',
      title: 'Aşk Haçı: Beş pozisyon nasıl yorumlanır?',
      excerpt: 'Sen, karşındaki kişi, bağınız, zorluk ve eğilim: Aşk Haçı bir ilişkiyi beş farklı açıdan gösterir.',
      metaTitle: 'Aşk Haçı tarot açılımı | 4mytarot',
      metaDescription: 'Aşk Haçı açılımının beş pozisyonu, sorulabilecek iyi sorular ve kartları birlikte yorumlamak için bir örnek.',
      content: `<p>Bir ilişkiyle ilgili sorular ortaya çıktığında tek bir kart çoğu zaman yetmez. Aşk Haçı, bir bağı beş farklı bakış açısından ele alır.</p>
<h2>Beş pozisyon</h2>
<ol>
<li><strong>Sen:</strong> duyguların ve ilişkiye kattıkların.</li>
<li><strong>Karşındaki kişi:</strong> onun bu bağı şu an nasıl deneyimlediği.</li>
<li><strong>Bağ:</strong> sizi birbirinize bağlayan ortak enerji.</li>
<li><strong>Zorluk:</strong> ilişkinin büyümesi için ilgi bekleyen konu.</li>
<li><strong>Eğilim:</strong> böyle devam ederseniz işlerin gideceği yön.</li>
</ol>
<p>Evet-hayır soruları yerine açık sorular sor: “İlişkimizin şu an neye ihtiyacı var?” Aşk Haçı’nı 4mytarot’ta ${link('tr', 'reading', 'premium açılım')} olarak bulabilirsin.</p>`,
    },
  ]
}

function rauhnaechteDraft(): Translation[] {
  return [
    {
      lang: 'de',
      title: 'Die Rauhnächte: Zwölf Nächte, zwölf Karten für dein neues Jahr',
      excerpt: 'Zwischen dem 25. Dezember und dem 6. Januar liegen die Rauhnächte – eine stille Zeit, um Bilanz zu ziehen und Wünsche zu säen.',
      metaTitle: 'Rauhnächte mit Tarot – zwölf Karten für das neue Jahr | 4mytarot',
      metaDescription: 'So begleitest du die zwölf Rauhnächte mit Tarot: eine Karte pro Nacht, eine für jeden Monat des neuen Jahres. Mit Fragen und Ritual-Ideen.',
      content: `<p>Die Rauhnächte gelten seit Jahrhunderten als Zeit „zwischen den Jahren“. Jede der zwölf Nächte steht traditionell für einen Monat des kommenden Jahres.</p>
<h2>Eine Karte pro Nacht</h2>
<p>Ziehe in jeder Rauhnacht eine Karte und notiere, was sie dir für den entsprechenden Monat sagen möchte. [Entwurf: Abschnitt zu den 13 Wünschen und Beispiel-Tagebuchseite ergänzen, Bild aussuchen.]</p>`,
    },
    {
      lang: 'en',
      title: 'The twelve nights of Christmas: one tarot card for each month',
      excerpt: 'Between 25 December and 6 January lie the “Rauhnächte” – a quiet time for reflection and new intentions.',
      metaTitle: null,
      metaDescription: null,
      content: `<p>In German-speaking folklore, the Rauhnächte are the nights “between the years”. Each of the twelve nights stands for one month of the coming year. [Draft: translation in progress.]</p>`,
    },
  ]
}

export async function seedBlog(ctx: SeedContext): Promise<void> {
  const admin = user(ctx, 'admin')
  const { now } = ctx
  const post = (key: string, slug: string, category: string, image: string | null, minutes: number, publishedDaysAgo: number | null, createdDaysAgo: number, translations: Translation[]): BlogPost => {
    const createdAt = ago(now, createdDaysAgo, 3)
    const publishedAt = publishedDaysAgo === null ? null : ago(now, publishedDaysAgo, 1)
    const published = publishedAt !== null
    return {
      _id: demoId(`blog:${key}`, createdAt),
      slug,
      category,
      featuredImageUrl: image,
      readTimeMinutes: minutes,
      publishedAt,
      translations,
      createdBy: admin._id,
      updatedBy: admin._id,
      isPublished: published,
      indexable: published,
      reviewedAt: published ? publishedAt : null,
      reviewedBy: published ? admin._id : null,
      createdAt,
      updatedAt: publishedAt ?? ago(now, 1, 2),
    }
  }
  await insertValidated(ctx.db, 'blogPosts', blogPostSchema, [
    post('daily-card', 'tageskarte-morgenritual', 'Tarot', '/og/tageskarte.jpg', 5, 41, 44, dailyCardPost()),
    post('moon', 'mondphasen-und-tarot', 'Mond & Rituale', '/og/horoskop.jpg', 6, 19, 21, moonPost()),
    post('love-cross', 'liebeskreuz-legung-deuten', 'Legungen', '/og/legung.jpg', 7, 6, 8, loveCrossPost()),
    post('rauhnaechte', 'rauhnaechte-tarot', 'Mond & Rituale', null, 4, null, 2, rauhnaechteDraft()),
  ])
}
