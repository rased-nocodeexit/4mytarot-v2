/**
 * All visible text of the standalone ascendant calculator ("Aszendent berechnen"), per
 * language. Positioning: astrology as a mirror for self-reflection, never a prediction
 * and never health or financial advice.
 */
import type { Locale } from '@/routes/locales'
import type { AscendantSign } from './logic'

export interface AscendantCopy {
  /** Short menu label. */
  navAscendant: string
  meta: { title: string; description: string }
  /** The one h1. */
  title: string
  intro: string
  /** Small trust line under the intro (free, no sign-up …). */
  facts: [string, string, string]
  form: {
    title: string
    date: string
    time: string
    timeHint: string
    place: string
    placeHint: string
    placePlaceholder: string
    timeZone: string
    timeZoneHint: string
    submit: string
    calculating: string
    privacy: string
    errors: { date: string; time: string; place: string; timeZone: string; geocoding: string; failed: string }
  }
  result: {
    title: string
    ascendant: string
    sun: string
    moon: string
    /** "{degree}° {sign}" — the degree inside the sign. */
    degree: string
    moonBoundary: string
    placeFound: string
    placeApprox: string
    /** "{offset}" is replaced with e.g. UTC+01:00. */
    timeZoneUsed: string
    zoneMismatch: string
    signProfile: string
    interpretationTitle: string
    ctaTitle: string
    ctaText: string
    ctaAstro: string
    ctaReading: string
  }
  what: { title: string; paragraphs: string[] }
  birthTime: { title: string; paragraphs: string[]; tips: string[] }
  trio: { title: string; items: { label: string; text: string }[] }
  /** heading: "{sign} rising" per sign. */
  signs: { title: string; intro: string; more: string; heading: string; items: Record<AscendantSign, string> }
  faq: { title: string; items: { question: string; answer: string }[] }
  cta: { title: string; text: string; astro: string; reading: string }
}

const de: AscendantCopy = {
  navAscendant: 'Aszendent berechnen',
  meta: {
    title: 'Aszendent berechnen: kostenlos, genau, mit Mondzeichen',
    description:
      'Aszendent berechnen mit Geburtsdatum, Geburtszeit und Geburtsort: kostenlos, ohne Anmeldung, mit Sonnen- und Mondzeichen und Deutung aller 12 Aszendenten.',
  },
  title: 'Aszendent berechnen',
  intro:
    'Gib Geburtsdatum, Geburtszeit und Geburtsort ein und erfahre, welches Sternzeichen bei deiner Geburt am östlichen Horizont aufstieg – dazu dein Sonnen- und Mondzeichen und eine kurze Deutung.',
  facts: ['Kostenlos, ohne Anmeldung', 'Mit Zeitzone und Sommerzeit', 'Sonne, Mond und Aszendent'],
  form: {
    title: 'Deine Geburtsdaten',
    date: 'Geburtsdatum',
    time: 'Geburtszeit',
    timeHint: 'So genau wie möglich – am besten aus der Geburtsurkunde.',
    place: 'Geburtsort',
    placeHint: 'Stadt und Land, z. B. „Graz, Österreich“.',
    placePlaceholder: 'z. B. Hamburg, Deutschland',
    timeZone: 'Zeitzone des Geburtsorts',
    timeZoneHint: 'Vorausgewählt ist die Zeitzone deines Geräts. Sommerzeit wird automatisch berücksichtigt.',
    submit: 'Aszendent berechnen',
    calculating: 'Wird berechnet …',
    privacy: 'Deine Angaben werden nicht gespeichert. Nur der Ortsname wird zur Koordinatensuche an OpenStreetMap gesendet.',
    errors: {
      date: 'Bitte gib ein gültiges Geburtsdatum ein.',
      time: 'Bitte gib deine Geburtszeit ein (Stunde und Minute).',
      place: 'Bitte gib deinen Geburtsort ein (mindestens zwei Zeichen).',
      timeZone: 'Bitte wähle eine gültige Zeitzone.',
      geocoding: 'Diesen Ort konnten wir nicht finden. Versuche es mit Stadt und Land, z. B. „Linz, Österreich“.',
      failed: 'Die Berechnung hat nicht geklappt. Bitte prüfe deine Angaben und versuche es erneut.',
    },
  },
  result: {
    title: 'Dein Ergebnis',
    ascendant: 'Aszendent',
    sun: 'Sonnenzeichen',
    moon: 'Mondzeichen',
    degree: '{degree}° im Zeichen',
    moonBoundary: 'Der Mond stand nahe einer Zeichengrenze – das Nachbarzeichen kann ebenfalls mitschwingen.',
    placeFound: 'Gefundener Ort',
    placeApprox: 'Ort ungefähr erkannt – bitte prüfen',
    timeZoneUsed: 'Berechnet mit {offset}',
    zoneMismatch: 'Die gewählte Zeitzone passt kaum zur Lage des Ortes. Bitte prüfe, ob du die Zeitzone des Geburtsorts gewählt hast.',
    signProfile: 'Zum Sternzeichen-Profil',
    interpretationTitle: 'Was dein Aszendent über dich erzählt',
    ctaTitle: 'Tiefer einsteigen',
    ctaText: 'Die Premium-Astroanalyse verbindet Sonne, Mond und Aszendent zu einem ausführlichen Persönlichkeitsbild. Oder stell deine Frage an die Karten.',
    ctaAstro: 'Zur Astro-Analyse',
    ctaReading: 'Tarot-Legung starten',
  },
  what: {
    title: 'Was ist der Aszendent?',
    paragraphs: [
      'Der Aszendent ist das Tierkreiszeichen, das im Moment deiner Geburt am östlichen Horizont aufging. Während dein Sonnenzeichen vom Geburtstag abhängt, bestimmen ihn Uhrzeit und Ort – deshalb haben zwei Menschen mit demselben Geburtstag oft ganz verschiedene Aszendenten.',
      'In der Astrologie steht der Aszendent für die Art, wie du auf die Welt zugehst: deinen ersten Eindruck, deinen spontanen Stil und die Haltung, mit der du Neues beginnst. Er ist der Startpunkt des Horoskops und bildet die Spitze des ersten Hauses.',
      'Verstehe ihn als Spiegel, nicht als Schicksal. Die Beschreibungen laden dich ein, dich selbst zu beobachten – welche Seiten erkennst du wieder, welche eher nicht?',
    ],
  },
  birthTime: {
    title: 'Warum die Geburtszeit so wichtig ist',
    paragraphs: [
      'Durch die Erddrehung zieht in etwa 24 Stunden der ganze Tierkreis über den Horizont. Im Schnitt wechselt der Aszendent deshalb ungefähr alle zwei Stunden das Zeichen – in mittleren Breiten manchmal schon nach weniger als einer Stunde, manchmal erst nach über drei.',
      'Liegt deine Geburt nahe einem Zeichenwechsel, können schon wenige Minuten den Unterschied machen. Der Rechner zeigt dir deshalb auch den Grad im Zeichen: Werte nahe 0° oder 29° bedeuten, dass das Nachbarzeichen in Frage kommt.',
    ],
    tips: [
      'Die genaueste Quelle ist die Geburtsurkunde oder das Familienstammbuch.',
      'Gib die Uhrzeit so ein, wie sie damals vor Ort galt – die Sommerzeit rechnen wir selbst heraus.',
      'Kennst du nur eine ungefähre Zeit, rechne mit der frühesten und spätesten Möglichkeit und vergleiche.',
    ],
  },
  trio: {
    title: 'Sonne, Mond und Aszendent',
    items: [
      { label: 'Sonne', text: 'Dein Wesenskern: was dich antreibt und wohin du dich entwickeln möchtest.' },
      { label: 'Mond', text: 'Deine Gefühlswelt: was du brauchst, um dich sicher und geborgen zu fühlen.' },
      { label: 'Aszendent', text: 'Deine Ausstrahlung: wie du auftrittst, Neues beginnst und auf andere wirkst.' },
    ],
  },
  signs: {
    title: 'Die 12 Aszendenten im Überblick',
    intro: 'Kurz beschrieben: wie jeder Aszendent die Art prägen kann, auf die du auf andere wirkst und Neues angehst.',
    more: 'Profil ansehen',
    heading: 'Aszendent {sign}',
    items: {
      aries:
        'Mit Aszendent Widder trittst du direkt und lebhaft auf. Du ergreifst gern die Initiative, sagst, was du denkst, und brauchst Bewegung. Andere erleben dich als mutig und ehrlich – manchmal auch als ungeduldig. Deine Aufgabe ist es, deine Energie bewusst zu lenken, statt einfach loszustürmen.',
      taurus:
        'Aszendent Stier wirkt ruhig, geerdet und verlässlich. Du nimmst dir Zeit, bevor du dich festlegst, und schätzt Schönheit, Genuss und Beständigkeit. Andere fühlen sich in deiner Nähe sicher. Herausfordernd kann es sein, Veränderungen zuzulassen, wenn das Vertraute sich gut anfühlt.',
      gemini:
        'Mit Aszendent Zwillinge begegnest du der Welt neugierig und kommunikativ. Du knüpfst schnell Kontakte, stellst Fragen und hast meist eine schlagfertige Antwort parat. Andere erleben dich als wach und vielseitig. Hilfreich ist es, bei einem Thema zu bleiben, wenn es wirklich zählt.',
      cancer:
        'Aszendent Krebs gibt dir eine sanfte, aufmerksame Ausstrahlung. Du spürst Stimmungen sofort und gehst eher vorsichtig auf Neues zu. Wer dich kennt, schätzt deine Fürsorge und dein Gedächtnis für Details. Wichtig ist, dich nicht nur um andere, sondern auch um dich selbst zu kümmern.',
      leo: 'Mit Aszendent Löwe hast du eine warme, präsente Ausstrahlung. Du trittst gern selbstbewusst auf, begeisterst andere und zeigst, was dir am Herzen liegt. Großzügigkeit und Stolz gehören zu dir. Eine schöne Lernaufgabe: Anerkennung auch dann zu spüren, wenn kein Publikum da ist.',
      virgo:
        'Aszendent Jungfrau wirkt aufmerksam, klar und hilfsbereit. Du beobachtest genau, bevor du handelst, und siehst schnell, was sich verbessern lässt. Andere vertrauen deiner Sorgfalt. Achte darauf, dir selbst gegenüber genauso freundlich zu sein wie zu den Menschen, denen du hilfst.',
      libra:
        'Mit Aszendent Waage begegnest du anderen charmant, diplomatisch und offen. Du hast ein Gespür für Harmonie, Stil und faire Lösungen und bringst Menschen zusammen. Schwer fällt manchmal, dich festzulegen oder Nein zu sagen – deine eigenen Wünsche dürfen genauso zählen.',
      scorpio:
        'Aszendent Skorpion verleiht dir eine intensive, etwas geheimnisvolle Ausstrahlung. Du zeigst nicht sofort alles von dir, nimmst aber sehr viel wahr. Andere spüren deine Tiefe und Entschlossenheit. Vertrauen wächst bei dir langsam – und ist dann umso beständiger.',
      sagittarius:
        'Mit Aszendent Schütze wirkst du offen, optimistisch und abenteuerlustig. Du suchst Weite – auf Reisen, in Ideen oder im Gespräch – und steckst andere mit deiner Zuversicht an. Deine Ehrlichkeit ist erfrischend; manchmal hilft ein Moment des Innehaltens, bevor du sie aussprichst.',
      capricorn:
        'Aszendent Steinbock gibt dir eine ernsthafte, gesammelte Ausstrahlung. Du gehst Dinge strukturiert an, übernimmst Verantwortung und wirkst oft reifer als dein Alter. Mit der Zeit zeigt sich dein trockener Humor. Erlaube dir, Erfolge zu genießen, bevor du dir das nächste Ziel setzt.',
      aquarius:
        'Mit Aszendent Wassermann trittst du unabhängig, freundlich und ein wenig unkonventionell auf. Du denkst gern quer, interessierst dich für Neues und begegnest Menschen auf Augenhöhe. Deine Freiheit ist dir wichtig – Nähe darf trotzdem Platz haben, auch wenn sie dich manchmal überrascht.',
      pisces:
        'Aszendent Fische verleiht dir eine weiche, einfühlsame und fantasievolle Ausstrahlung. Du nimmst feine Stimmungen wahr und gehst intuitiv auf Menschen zu. Andere erleben dich als verständnisvoll und kreativ. Klare Grenzen helfen dir, bei dir zu bleiben, statt dich in fremden Gefühlen zu verlieren.',
    },
  },
  faq: {
    title: 'Häufige Fragen zum Aszendenten',
    items: [
      {
        question: 'Kann ich meinen Aszendenten ohne Geburtszeit berechnen?',
        answer:
          'Nicht zuverlässig. Weil der Aszendent etwa alle zwei Stunden wechselt, braucht die Berechnung die Uhrzeit. Ohne sie kannst du nur Möglichkeiten eingrenzen, indem du frühe und späte Zeiten vergleichst. Sonnenzeichen und meist auch das Mondzeichen lassen sich dagegen schon aus dem Datum bestimmen.',
      },
      {
        question: 'Wie genau ist der Aszendentenrechner?',
        answer:
          'Er berechnet den Aszendenten astronomisch aus Sternzeit, Breitengrad und Neigung der Erdachse. Die Genauigkeit hängt vor allem von deinen Angaben ab: Eine um 15 Minuten abweichende Geburtszeit kann den Grad um mehrere Grad verschieben. Liegt das Ergebnis nahe 0° oder 29°, lohnt ein Blick auf das Nachbarzeichen.',
      },
      {
        question: 'Muss ich die Sommerzeit selbst abziehen?',
        answer:
          'Nein. Gib die Uhrzeit ein, wie sie damals am Geburtsort galt, und wähle die passende Zeitzone. Der Rechner berücksichtigt Sommerzeit und historische Zeitregeln dieser Zeitzone automatisch.',
      },
      {
        question: 'Was ist der Unterschied zwischen Sternzeichen und Aszendent?',
        answer:
          'Dein Sternzeichen (Sonnenzeichen) zeigt, wo die Sonne an deinem Geburtstag stand, und beschreibt deinen Wesenskern. Der Aszendent ergibt sich aus Uhrzeit und Ort und beschreibt eher, wie du nach außen wirkst und Neues beginnst. Zusammen mit dem Mondzeichen ergeben sie die drei wichtigsten Punkte eines Horoskops.',
      },
      {
        question: 'Werden meine Geburtsdaten gespeichert?',
        answer:
          'Nein. Die Berechnung läuft in deinem Browser. Nur der eingegebene Ortsname wird an den Kartendienst OpenStreetMap geschickt, um die Koordinaten zu finden.',
      },
      {
        question: 'Bestimmt der Aszendent meine Zukunft?',
        answer:
          'Nein. Wir verstehen Astrologie als Werkzeug zur Selbstreflexion. Die Deutungen können dir Denkanstöße geben, ersetzen aber keine eigenen Entscheidungen und keine fachliche Beratung.',
      },
    ],
  },
  cta: {
    title: 'Dein ganzes Astro-Profil',
    text: 'In der Astro-Analyse verbinden wir Sonne, Mond und Aszendent zu einem ausführlichen Bild deiner Stärken, Bedürfnisse und Wachstumsfelder.',
    astro: 'Astro-Analyse öffnen',
    reading: 'Karten befragen',
  },
}

const en: AscendantCopy = {
  navAscendant: 'Rising sign calculator',
  meta: {
    title: 'Rising Sign Calculator – Free Ascendant | 4mytarot',
    description:
      'Calculate your rising sign from birth date, time and place: free, no sign-up, with your sun and moon sign and a reading of all 12 ascendants.',
  },
  title: 'Rising sign calculator',
  intro:
    'Enter your birth date, time and place to find out which zodiac sign was rising on the eastern horizon when you were born – plus your sun and moon sign and a short interpretation.',
  facts: ['Free, no sign-up', 'Time zone and DST included', 'Sun, moon and rising sign'],
  form: {
    title: 'Your birth details',
    date: 'Date of birth',
    time: 'Time of birth',
    timeHint: 'As exact as possible – ideally from your birth certificate.',
    place: 'Place of birth',
    placeHint: 'City and country, e.g. “Leeds, United Kingdom”.',
    placePlaceholder: 'e.g. Boston, USA',
    timeZone: 'Time zone of the birthplace',
    timeZoneHint: 'Your device’s time zone is preselected. Daylight saving time is applied automatically.',
    submit: 'Calculate rising sign',
    calculating: 'Calculating …',
    privacy: 'Your details are not stored. Only the place name is sent to OpenStreetMap to look up its coordinates.',
    errors: {
      date: 'Please enter a valid date of birth.',
      time: 'Please enter your time of birth (hour and minute).',
      place: 'Please enter your place of birth (at least two characters).',
      timeZone: 'Please choose a valid time zone.',
      geocoding: 'We couldn’t find this place. Try city and country, e.g. “Austin, USA”.',
      failed: 'The calculation didn’t work. Please check your details and try again.',
    },
  },
  result: {
    title: 'Your result',
    ascendant: 'Rising sign',
    sun: 'Sun sign',
    moon: 'Moon sign',
    degree: '{degree}° into the sign',
    moonBoundary: 'The moon was close to a sign boundary – the neighbouring sign may resonate too.',
    placeFound: 'Place found',
    placeApprox: 'Approximate match – please check',
    timeZoneUsed: 'Calculated with {offset}',
    zoneMismatch: 'The selected time zone hardly matches the location of this place. Please check that you chose the birthplace’s time zone.',
    signProfile: 'View sign profile',
    interpretationTitle: 'What your rising sign says about you',
    ctaTitle: 'Go deeper',
    ctaText: 'The premium astro analysis combines sun, moon and rising sign into a detailed personality portrait. Or ask the cards your question.',
    ctaAstro: 'Open the astro analysis',
    ctaReading: 'Start a tarot reading',
  },
  what: {
    title: 'What is the rising sign?',
    paragraphs: [
      'Your rising sign, or ascendant, is the zodiac sign that was rising on the eastern horizon at the moment you were born. Your sun sign depends on your birthday; the ascendant depends on the time and place – which is why two people born on the same day often have very different rising signs.',
      'In astrology the ascendant describes how you approach the world: your first impression, your spontaneous style and the attitude with which you begin new things. It is the starting point of the birth chart and marks the cusp of the first house.',
      'See it as a mirror, not as fate. The descriptions invite you to observe yourself – which sides do you recognise, and which not so much?',
    ],
  },
  birthTime: {
    title: 'Why your birth time matters',
    paragraphs: [
      'As the Earth turns, the whole zodiac passes over the horizon in about 24 hours. On average the ascendant changes sign roughly every two hours – at mid latitudes sometimes in under an hour, sometimes only after more than three.',
      'If you were born close to a change of sign, a few minutes can make the difference. That is why the calculator also shows the degree within the sign: values near 0° or 29° mean the neighbouring sign is possible too.',
    ],
    tips: [
      'The most reliable source is your birth certificate.',
      'Enter the clock time that applied locally back then – we take care of daylight saving time.',
      'If you only know an approximate time, calculate the earliest and latest possibility and compare.',
    ],
  },
  trio: {
    title: 'Sun, moon and rising sign',
    items: [
      { label: 'Sun', text: 'Your core self: what drives you and who you want to grow into.' },
      { label: 'Moon', text: 'Your emotional world: what you need to feel safe and at home.' },
      { label: 'Rising', text: 'Your presence: how you come across, start new things and affect others.' },
    ],
  },
  signs: {
    title: 'The 12 rising signs at a glance',
    intro: 'In short: how each rising sign can shape the way you come across and approach new things.',
    more: 'View profile',
    heading: '{sign} rising',
    items: {
      aries:
        'With Aries rising you come across as direct and lively. You like to take the initiative, say what you think and need movement. Others see you as brave and honest – sometimes as impatient. Your task is to channel your energy consciously instead of simply charging ahead.',
      taurus:
        'Taurus rising appears calm, grounded and dependable. You take your time before committing and value beauty, pleasure and stability. People feel safe around you. The challenge can be to allow change when the familiar feels good.',
      gemini:
        'With Gemini rising you meet the world with curiosity and ease. You make contacts quickly, ask questions and usually have a quick reply ready. Others experience you as alert and versatile. It helps to stay with one topic when it really matters.',
      cancer:
        'Cancer rising gives you a gentle, attentive presence. You sense moods instantly and approach new things with some caution. Those who know you value your care and your memory for detail. It matters to look after yourself, not only after others.',
      leo: 'With Leo rising you have a warm, radiant presence. You like to appear confident, inspire others and show what you care about. Generosity and pride are part of you. A lovely lesson: feeling appreciated even when there is no audience.',
      virgo:
        'Virgo rising comes across as attentive, clear and helpful. You observe closely before you act and quickly see what can be improved. Others trust your care. Remember to be as kind to yourself as you are to the people you help.',
      libra:
        'With Libra rising you meet others with charm, tact and openness. You have a feel for harmony, style and fair solutions and bring people together. Committing or saying no can be hard – your own wishes deserve to count just as much.',
      scorpio:
        'Scorpio rising gives you an intense, slightly mysterious presence. You don’t reveal everything at once, but you notice a great deal. Others sense your depth and determination. Trust grows slowly with you – and is all the more lasting for it.',
      sagittarius:
        'With Sagittarius rising you come across as open, optimistic and adventurous. You look for wide horizons – in travel, ideas or conversation – and lift others with your confidence. Your honesty is refreshing; a moment’s pause before you voice it can help.',
      capricorn:
        'Capricorn rising gives you a serious, composed presence. You approach things with structure, take on responsibility and often seem older than your years. Your dry humour shows over time. Allow yourself to enjoy a success before setting the next goal.',
      aquarius:
        'With Aquarius rising you appear independent, friendly and a little unconventional. You like to think outside the box, are drawn to new ideas and meet people as equals. Freedom matters to you – closeness can still have its place, even when it surprises you.',
      pisces:
        'Pisces rising gives you a soft, empathetic and imaginative presence. You pick up subtle moods and approach people intuitively. Others experience you as understanding and creative. Clear boundaries help you stay with yourself instead of getting lost in other people’s feelings.',
    },
  },
  faq: {
    title: 'Rising sign FAQ',
    items: [
      {
        question: 'Can I calculate my rising sign without a birth time?',
        answer:
          'Not reliably. Because the ascendant changes about every two hours, the calculation needs the time. Without it you can only narrow down the options by comparing early and late times. Your sun sign, and usually your moon sign, can be found from the date alone.',
      },
      {
        question: 'How accurate is the rising sign calculator?',
        answer:
          'It calculates the ascendant astronomically from sidereal time, latitude and the tilt of the Earth’s axis. Accuracy depends mostly on your input: a birth time that is 15 minutes off can shift the result by several degrees. If the result is near 0° or 29°, it is worth looking at the neighbouring sign.',
      },
      {
        question: 'Do I need to adjust for daylight saving time myself?',
        answer:
          'No. Enter the clock time that applied at the birthplace and choose the matching time zone. The calculator applies daylight saving time and historical rules of that time zone automatically.',
      },
      {
        question: 'What is the difference between my star sign and my rising sign?',
        answer:
          'Your star sign (sun sign) shows where the sun was on your birthday and describes your core self. The ascendant comes from the time and place and describes how you come across and begin new things. Together with the moon sign they are the three key points of a birth chart.',
      },
      {
        question: 'Are my birth details stored?',
        answer: 'No. The calculation runs in your browser. Only the place name you enter is sent to the OpenStreetMap map service to find its coordinates.',
      },
      {
        question: 'Does my rising sign determine my future?',
        answer:
          'No. We see astrology as a tool for self-reflection. The interpretations can offer food for thought, but they do not replace your own decisions or professional advice.',
      },
    ],
  },
  cta: {
    title: 'Your complete astro profile',
    text: 'In the astro analysis we combine sun, moon and rising sign into a detailed picture of your strengths, needs and areas of growth.',
    astro: 'Open the astro analysis',
    reading: 'Ask the cards',
  },
}

const es: AscendantCopy = {
  navAscendant: 'Calcular ascendente',
  meta: {
    title: 'Calcular ascendente gratis y con precisión | 4mytarot',
    description:
      'Calcula tu ascendente con fecha, hora y lugar de nacimiento: gratis, sin registro, con tu signo solar y lunar y la lectura de los 12 ascendentes.',
  },
  title: 'Calcular ascendente',
  intro:
    'Introduce tu fecha, hora y lugar de nacimiento y descubre qué signo del zodiaco ascendía por el horizonte este cuando naciste, además de tu signo solar y lunar y una breve interpretación.',
  facts: ['Gratis y sin registro', 'Con zona horaria y horario de verano', 'Sol, Luna y ascendente'],
  form: {
    title: 'Tus datos de nacimiento',
    date: 'Fecha de nacimiento',
    time: 'Hora de nacimiento',
    timeHint: 'Lo más exacta posible; lo ideal es tomarla de tu partida de nacimiento.',
    place: 'Lugar de nacimiento',
    placeHint: 'Ciudad y país, p. ej. «Sevilla, España» o «Bogotá, Colombia».',
    placePlaceholder: 'p. ej. Valencia, España',
    timeZone: 'Zona horaria del lugar de nacimiento',
    timeZoneHint: 'Está preseleccionada la zona horaria de tu dispositivo. El horario de verano se tiene en cuenta automáticamente.',
    submit: 'Calcular ascendente',
    calculating: 'Calculando…',
    privacy: 'No guardamos tus datos. Solo el nombre del lugar se envía a OpenStreetMap para buscar sus coordenadas.',
    errors: {
      date: 'Introduce una fecha de nacimiento válida.',
      time: 'Introduce tu hora de nacimiento (hora y minutos).',
      place: 'Introduce tu lugar de nacimiento (al menos dos caracteres).',
      timeZone: 'Elige una zona horaria válida.',
      geocoding: 'No hemos encontrado este lugar. Prueba con ciudad y país, p. ej. «Málaga, España».',
      failed: 'No se ha podido hacer el cálculo. Revisa tus datos e inténtalo de nuevo.',
    },
  },
  result: {
    title: 'Tu resultado',
    ascendant: 'Ascendente',
    sun: 'Signo solar',
    moon: 'Signo lunar',
    degree: '{degree}° dentro del signo',
    moonBoundary: 'La Luna estaba cerca del límite entre dos signos: el signo vecino también puede resonar en ti.',
    placeFound: 'Lugar encontrado',
    placeApprox: 'Coincidencia aproximada: compruébala',
    timeZoneUsed: 'Calculado con {offset}',
    zoneMismatch: 'La zona horaria elegida apenas encaja con la ubicación del lugar. Comprueba que hayas elegido la zona horaria del lugar de nacimiento.',
    signProfile: 'Ver perfil del signo',
    interpretationTitle: 'Lo que tu ascendente cuenta de ti',
    ctaTitle: 'Profundiza',
    ctaText: 'El análisis astral premium une Sol, Luna y ascendente en un retrato detallado de tu personalidad. O plantea tu pregunta a las cartas.',
    ctaAstro: 'Ir al análisis astral',
    ctaReading: 'Empezar una tirada de tarot',
  },
  what: {
    title: '¿Qué es el ascendente?',
    paragraphs: [
      'El ascendente es el signo del zodiaco que salía por el horizonte este en el momento de tu nacimiento. Tu signo solar depende del día en que naciste; el ascendente, de la hora y el lugar. Por eso dos personas nacidas el mismo día suelen tener ascendentes muy distintos.',
      'En astrología, el ascendente describe cómo te acercas al mundo: la primera impresión que causas, tu estilo espontáneo y la actitud con la que empiezas algo nuevo. Es el punto de partida de la carta natal y marca la cúspide de la primera casa.',
      'Tómalo como un espejo, no como un destino. Las descripciones te invitan a observarte: ¿qué rasgos reconoces en ti y cuáles no tanto?',
    ],
  },
  birthTime: {
    title: 'Por qué importa tanto la hora de nacimiento',
    paragraphs: [
      'Con la rotación de la Tierra, todo el zodiaco pasa por el horizonte en unas 24 horas. Por eso el ascendente cambia de signo, de media, cada dos horas aproximadamente; en latitudes medias a veces en menos de una hora y a veces solo tras más de tres.',
      'Si naciste cerca de un cambio de signo, unos pocos minutos pueden marcar la diferencia. Por eso la calculadora también muestra el grado dentro del signo: valores cercanos a 0° o 29° indican que el signo vecino también es posible.',
    ],
    tips: [
      'La fuente más fiable es tu partida de nacimiento o el libro de familia.',
      'Introduce la hora que regía entonces en el lugar; del horario de verano nos encargamos nosotros.',
      'Si solo conoces una hora aproximada, calcula la opción más temprana y la más tardía y compáralas.',
    ],
  },
  trio: {
    title: 'Sol, Luna y ascendente',
    items: [
      { label: 'Sol', text: 'Tu esencia: lo que te impulsa y hacia dónde quieres crecer.' },
      { label: 'Luna', text: 'Tu mundo emocional: lo que necesitas para sentirte a salvo y en casa.' },
      { label: 'Ascendente', text: 'Tu presencia: cómo te muestras, cómo empiezas algo nuevo y cómo te perciben los demás.' },
    ],
  },
  signs: {
    title: 'Los 12 ascendentes de un vistazo',
    intro: 'En pocas palabras: cómo cada ascendente puede influir en la forma en que te perciben y en que afrontas lo nuevo.',
    more: 'Ver perfil',
    heading: 'Ascendente {sign}',
    items: {
      aries:
        'Con ascendente Aries te muestras directo y lleno de vida. Te gusta tomar la iniciativa, dices lo que piensas y necesitas movimiento. Los demás te ven valiente y sincero, a veces también impaciente. Tu reto es dirigir tu energía de forma consciente en lugar de lanzarte sin más.',
      taurus:
        'El ascendente Tauro transmite calma, arraigo y fiabilidad. Te tomas tu tiempo antes de comprometerte y valoras la belleza, el disfrute y la estabilidad. A tu lado la gente se siente segura. Lo difícil puede ser aceptar los cambios cuando lo conocido se siente bien.',
      gemini:
        'Con ascendente Géminis recibes el mundo con curiosidad y soltura. Haces contactos con rapidez, preguntas mucho y casi siempre tienes una respuesta ingeniosa. Los demás te perciben despierto y versátil. Te ayuda quedarte con un tema cuando de verdad importa.',
      cancer:
        'El ascendente Cáncer te da una presencia suave y atenta. Captas los estados de ánimo al instante y te acercas a lo nuevo con cierta prudencia. Quien te conoce aprecia tu cuidado y tu memoria para los detalles. Es importante que te cuides también a ti, no solo a los demás.',
      leo: 'Con ascendente Leo tienes una presencia cálida y luminosa. Te gusta mostrarte seguro, entusiasmar a otros y enseñar lo que te importa. La generosidad y el orgullo forman parte de ti. Un bonito aprendizaje: sentirte valorado aunque no haya público.',
      virgo:
        'El ascendente Virgo se muestra atento, claro y servicial. Observas con detalle antes de actuar y ves enseguida qué se puede mejorar. Los demás confían en tu esmero. Recuerda ser tan amable contigo como con las personas a las que ayudas.',
      libra:
        'Con ascendente Libra te acercas a los demás con encanto, tacto y apertura. Tienes sensibilidad para la armonía, el estilo y las soluciones justas, y unes a las personas. Decidirte o decir que no puede costarte: tus propios deseos merecen contar igual.',
      scorpio:
        'El ascendente Escorpio te da una presencia intensa y algo misteriosa. No muestras todo de golpe, pero percibes muchísimo. Los demás notan tu profundidad y tu determinación. La confianza crece despacio contigo, y por eso mismo es más duradera.',
      sagittarius:
        'Con ascendente Sagitario te muestras abierto, optimista y aventurero. Buscas horizontes amplios, en viajes, ideas o conversaciones, y contagias tu confianza. Tu sinceridad resulta refrescante; a veces ayuda hacer una pausa antes de decirla.',
      capricorn:
        'El ascendente Capricornio te da una presencia seria y serena. Abordas las cosas con estructura, asumes responsabilidades y a menudo pareces mayor de lo que eres. Con el tiempo aparece tu humor seco. Permítete disfrutar de un logro antes de fijarte la siguiente meta.',
      aquarius:
        'Con ascendente Acuario te muestras independiente, cordial y algo poco convencional. Te gusta pensar de forma distinta, te atrae lo nuevo y tratas a las personas de igual a igual. La libertad es importante para ti, pero la cercanía también puede tener su sitio, aunque a veces te sorprenda.',
      pisces:
        'El ascendente Piscis te da una presencia suave, empática e imaginativa. Captas los matices de cada ambiente y te acercas a la gente de forma intuitiva. Los demás te perciben comprensivo y creativo. Unos límites claros te ayudan a seguir siendo tú en lugar de perderte en las emociones ajenas.',
    },
  },
  faq: {
    title: 'Preguntas frecuentes sobre el ascendente',
    items: [
      {
        question: '¿Puedo calcular mi ascendente sin la hora de nacimiento?',
        answer:
          'No de forma fiable. Como el ascendente cambia más o menos cada dos horas, el cálculo necesita la hora. Sin ella solo puedes acotar las opciones comparando horas tempranas y tardías. El signo solar, y casi siempre el lunar, sí se pueden saber solo con la fecha.',
      },
      {
        question: '¿Qué precisión tiene la calculadora de ascendente?',
        answer:
          'Calcula el ascendente de forma astronómica a partir del tiempo sidéreo, la latitud y la inclinación del eje terrestre. La precisión depende sobre todo de tus datos: una hora de nacimiento desviada 15 minutos puede mover el resultado varios grados. Si sale cerca de 0° o 29°, conviene mirar también el signo vecino.',
      },
      {
        question: '¿Tengo que restar yo el horario de verano?',
        answer:
          'No. Introduce la hora que regía en el lugar de nacimiento y elige la zona horaria correspondiente. La calculadora aplica automáticamente el horario de verano y las reglas históricas de esa zona.',
      },
      {
        question: '¿Qué diferencia hay entre el signo zodiacal y el ascendente?',
        answer:
          'Tu signo zodiacal (signo solar) indica dónde estaba el Sol el día de tu nacimiento y describe tu esencia. El ascendente depende de la hora y el lugar y describe más bien cómo te muestras y cómo empiezas algo nuevo. Junto con el signo lunar son los tres puntos clave de una carta natal.',
      },
      {
        question: '¿Se guardan mis datos de nacimiento?',
        answer:
          'No. El cálculo se hace en tu navegador. Solo el nombre del lugar que introduces se envía al servicio de mapas OpenStreetMap para encontrar sus coordenadas.',
      },
      {
        question: '¿El ascendente determina mi futuro?',
        answer:
          'No. Entendemos la astrología como una herramienta de autorreflexión. Las interpretaciones pueden darte ideas para pensar, pero no sustituyen tus propias decisiones ni el consejo de un profesional.',
      },
    ],
  },
  cta: {
    title: 'Tu perfil astral completo',
    text: 'En el análisis astral unimos Sol, Luna y ascendente en una imagen detallada de tus fortalezas, tus necesidades y tus áreas de crecimiento.',
    astro: 'Abrir el análisis astral',
    reading: 'Consultar las cartas',
  },
}

const it: AscendantCopy = {
  navAscendant: 'Calcolo ascendente',
  meta: {
    title: 'Calcolo ascendente gratis e preciso | 4mytarot',
    description:
      'Calcola il tuo ascendente con data, ora e luogo di nascita: gratis, senza registrazione, con segno solare e lunare e la lettura dei 12 ascendenti.',
  },
  title: 'Calcolo ascendente',
  intro:
    'Inserisci data, ora e luogo di nascita e scopri quale segno zodiacale sorgeva all’orizzonte orientale quando sei nato, insieme al tuo segno solare e lunare e a una breve interpretazione.',
  facts: ['Gratis, senza registrazione', 'Con fuso orario e ora legale', 'Sole, Luna e ascendente'],
  form: {
    title: 'I tuoi dati di nascita',
    date: 'Data di nascita',
    time: 'Ora di nascita',
    timeHint: 'Il più precisa possibile: l’ideale è prenderla dal certificato di nascita.',
    place: 'Luogo di nascita',
    placeHint: 'Città e paese, ad es. «Torino, Italia».',
    placePlaceholder: 'ad es. Bologna, Italia',
    timeZone: 'Fuso orario del luogo di nascita',
    timeZoneHint: 'È preselezionato il fuso orario del tuo dispositivo. L’ora legale viene considerata automaticamente.',
    submit: 'Calcola l’ascendente',
    calculating: 'Calcolo in corso…',
    privacy: 'I tuoi dati non vengono salvati. Solo il nome del luogo viene inviato a OpenStreetMap per trovarne le coordinate.',
    errors: {
      date: 'Inserisci una data di nascita valida.',
      time: 'Inserisci l’ora di nascita (ore e minuti).',
      place: 'Inserisci il luogo di nascita (almeno due caratteri).',
      timeZone: 'Scegli un fuso orario valido.',
      geocoding: 'Non abbiamo trovato questo luogo. Prova con città e paese, ad es. «Bari, Italia».',
      failed: 'Il calcolo non è riuscito. Controlla i dati e riprova.',
    },
  },
  result: {
    title: 'Il tuo risultato',
    ascendant: 'Ascendente',
    sun: 'Segno solare',
    moon: 'Segno lunare',
    degree: '{degree}° nel segno',
    moonBoundary: 'La Luna era vicina al confine tra due segni: anche il segno vicino può farsi sentire.',
    placeFound: 'Luogo trovato',
    placeApprox: 'Corrispondenza approssimativa: controlla',
    timeZoneUsed: 'Calcolato con {offset}',
    zoneMismatch:
      'Il fuso orario scelto non corrisponde quasi per nulla alla posizione del luogo. Controlla di aver scelto il fuso orario del luogo di nascita.',
    signProfile: 'Vai al profilo del segno',
    interpretationTitle: 'Che cosa racconta di te il tuo ascendente',
    ctaTitle: 'Approfondisci',
    ctaText:
      'L’analisi astrologica premium unisce Sole, Luna e ascendente in un ritratto dettagliato della tua personalità. Oppure poni la tua domanda alle carte.',
    ctaAstro: 'Vai all’analisi astrologica',
    ctaReading: 'Inizia una lettura dei tarocchi',
  },
  what: {
    title: 'Che cos’è l’ascendente?',
    paragraphs: [
      'L’ascendente è il segno zodiacale che sorgeva all’orizzonte orientale nel momento della tua nascita. Il segno solare dipende dal giorno in cui sei nato, l’ascendente dall’ora e dal luogo: per questo due persone nate lo stesso giorno hanno spesso ascendenti molto diversi.',
      'In astrologia l’ascendente descrive il modo in cui vai incontro al mondo: la prima impressione che dai, il tuo stile spontaneo e l’atteggiamento con cui inizi qualcosa di nuovo. È il punto di partenza del tema natale e segna la cuspide della prima casa.',
      'Consideralo uno specchio, non un destino. Le descrizioni ti invitano a osservarti: quali lati riconosci in te e quali meno?',
    ],
  },
  birthTime: {
    title: 'Perché l’ora di nascita è così importante',
    paragraphs: [
      'Con la rotazione terrestre, l’intero zodiaco passa sull’orizzonte in circa 24 ore. In media l’ascendente cambia segno all’incirca ogni due ore; alle medie latitudini a volte in meno di un’ora, altre volte solo dopo più di tre.',
      'Se sei nato vicino a un cambio di segno, pochi minuti possono fare la differenza. Per questo il calcolatore mostra anche il grado nel segno: valori vicini a 0° o 29° significano che è possibile anche il segno vicino.',
    ],
    tips: [
      'La fonte più affidabile è il certificato o l’estratto di nascita.',
      'Inserisci l’ora in vigore allora nel luogo di nascita: all’ora legale pensiamo noi.',
      'Se conosci solo un orario approssimativo, calcola la possibilità più precoce e quella più tarda e confrontale.',
    ],
  },
  trio: {
    title: 'Sole, Luna e ascendente',
    items: [
      { label: 'Sole', text: 'La tua essenza: ciò che ti spinge e la direzione in cui vuoi crescere.' },
      { label: 'Luna', text: 'Il tuo mondo emotivo: ciò di cui hai bisogno per sentirti al sicuro e a casa.' },
      { label: 'Ascendente', text: 'La tua presenza: come ti presenti, come inizi qualcosa di nuovo e come ti percepiscono gli altri.' },
    ],
  },
  signs: {
    title: 'I 12 ascendenti in sintesi',
    intro: 'In breve: come ogni ascendente può influire sul modo in cui appari agli altri e affronti le novità.',
    more: 'Vedi profilo',
    heading: 'Ascendente {sign}',
    items: {
      aries:
        'Con ascendente Ariete ti presenti diretto e vivace. Ti piace prendere l’iniziativa, dici ciò che pensi e hai bisogno di movimento. Gli altri ti vedono coraggioso e sincero, a volte anche impaziente. Il tuo compito è guidare la tua energia con consapevolezza invece di partire subito all’attacco.',
      taurus:
        'L’ascendente Toro trasmette calma, concretezza e affidabilità. Ti prendi il tuo tempo prima di impegnarti e apprezzi la bellezza, il piacere e la stabilità. Accanto a te le persone si sentono al sicuro. La sfida può essere accettare il cambiamento quando ciò che conosci ti fa stare bene.',
      gemini:
        'Con ascendente Gemelli accogli il mondo con curiosità e leggerezza. Stringi contatti in fretta, fai domande e di solito hai una risposta brillante pronta. Gli altri ti percepiscono sveglio e versatile. Ti aiuta restare su un tema quando conta davvero.',
      cancer:
        'L’ascendente Cancro ti dona una presenza dolce e attenta. Cogli gli stati d’animo all’istante e ti avvicini alle novità con una certa prudenza. Chi ti conosce apprezza la tua premura e la tua memoria per i dettagli. È importante prenderti cura anche di te, non solo degli altri.',
      leo: 'Con ascendente Leone hai una presenza calda e luminosa. Ti piace mostrarti sicuro, entusiasmare gli altri e far vedere ciò che ti sta a cuore. Generosità e orgoglio fanno parte di te. Una bella lezione: sentirti apprezzato anche quando non c’è pubblico.',
      virgo:
        'L’ascendente Vergine appare attento, chiaro e disponibile. Osservi con cura prima di agire e vedi subito che cosa si può migliorare. Gli altri si fidano della tua precisione. Ricorda di essere gentile con te stesso quanto lo sei con le persone che aiuti.',
      libra:
        'Con ascendente Bilancia vai incontro agli altri con fascino, tatto e apertura. Hai un senso spiccato per l’armonia, lo stile e le soluzioni eque, e sai unire le persone. Decidere o dire di no può costarti fatica: anche i tuoi desideri meritano di contare.',
      scorpio:
        'L’ascendente Scorpione ti dona una presenza intensa e un po’ misteriosa. Non mostri subito tutto di te, ma percepisci moltissimo. Gli altri avvertono la tua profondità e la tua determinazione. Con te la fiducia cresce lentamente, ed è proprio per questo più duratura.',
      sagittarius:
        'Con ascendente Sagittario appari aperto, ottimista e avventuroso. Cerchi orizzonti ampi, nei viaggi, nelle idee o nelle conversazioni, e contagi gli altri con la tua fiducia. La tua sincerità è rinfrescante; a volte aiuta una breve pausa prima di esprimerla.',
      capricorn:
        'L’ascendente Capricorno ti dona una presenza seria e composta. Affronti le cose con metodo, ti assumi responsabilità e spesso sembri più maturo della tua età. Col tempo emerge il tuo umorismo asciutto. Concediti di goderti un successo prima di fissare il prossimo obiettivo.',
      aquarius:
        'Con ascendente Acquario ti presenti indipendente, cordiale e un po’ anticonvenzionale. Ti piace pensare fuori dagli schemi, sei attratto dalle novità e tratti le persone alla pari. La libertà per te è importante, ma anche la vicinanza può trovare spazio, anche quando ti sorprende.',
      pisces:
        'L’ascendente Pesci ti dona una presenza morbida, empatica e piena di fantasia. Cogli le sfumature di ogni atmosfera e ti avvicini alle persone in modo intuitivo. Gli altri ti percepiscono comprensivo e creativo. Confini chiari ti aiutano a restare te stesso invece di perderti nelle emozioni altrui.',
    },
  },
  faq: {
    title: 'Domande frequenti sull’ascendente',
    items: [
      {
        question: 'Posso calcolare l’ascendente senza l’ora di nascita?',
        answer:
          'Non in modo affidabile. Poiché l’ascendente cambia circa ogni due ore, il calcolo ha bisogno dell’orario. Senza puoi solo restringere le possibilità confrontando orari presto e tardi. Il segno solare, e di solito anche quello lunare, si ricavano invece già dalla data.',
      },
      {
        question: 'Quanto è preciso il calcolo dell’ascendente?',
        answer:
          'L’ascendente viene calcolato in modo astronomico a partire dal tempo siderale, dalla latitudine e dall’inclinazione dell’asse terrestre. La precisione dipende soprattutto dai tuoi dati: un’ora di nascita sbagliata di 15 minuti può spostare il risultato di diversi gradi. Se il risultato è vicino a 0° o 29°, vale la pena guardare anche il segno vicino.',
      },
      {
        question: 'Devo togliere io l’ora legale?',
        answer:
          'No. Inserisci l’ora in vigore nel luogo di nascita e scegli il fuso orario corrispondente. Il calcolatore applica automaticamente l’ora legale e le regole storiche di quel fuso.',
      },
      {
        question: 'Che differenza c’è tra segno zodiacale e ascendente?',
        answer:
          'Il segno zodiacale (segno solare) indica dove si trovava il Sole il giorno della tua nascita e descrive la tua essenza. L’ascendente dipende da ora e luogo e descrive piuttosto come appari e come inizi qualcosa di nuovo. Insieme al segno lunare sono i tre punti chiave di un tema natale.',
      },
      {
        question: 'I miei dati di nascita vengono salvati?',
        answer:
          'No. Il calcolo avviene nel tuo browser. Solo il nome del luogo che inserisci viene inviato al servizio di mappe OpenStreetMap per trovarne le coordinate.',
      },
      {
        question: 'L’ascendente determina il mio futuro?',
        answer:
          'No. Intendiamo l’astrologia come uno strumento di riflessione su di sé. Le interpretazioni possono offrirti spunti, ma non sostituiscono le tue decisioni né il parere di un professionista.',
      },
    ],
  },
  cta: {
    title: 'Il tuo profilo astrologico completo',
    text: 'Nell’analisi astrologica uniamo Sole, Luna e ascendente in un quadro dettagliato dei tuoi punti di forza, dei tuoi bisogni e dei tuoi ambiti di crescita.',
    astro: 'Apri l’analisi astrologica',
    reading: 'Interroga le carte',
  },
}

const fr: AscendantCopy = {
  navAscendant: 'Calcul ascendant',
  meta: {
    title: 'Calcul ascendant gratuit et précis | 4mytarot',
    description:
      'Calculez votre ascendant avec date, heure et lieu de naissance : gratuit, sans inscription, avec signe solaire et lunaire et les 12 ascendants expliqués.',
  },
  title: 'Calcul de l’ascendant',
  intro:
    'Indiquez votre date, votre heure et votre lieu de naissance pour découvrir quel signe du zodiaque se levait à l’horizon est à votre naissance, ainsi que votre signe solaire, votre signe lunaire et une courte interprétation.',
  facts: ['Gratuit, sans inscription', 'Fuseau horaire et heure d’été inclus', 'Soleil, Lune et ascendant'],
  form: {
    title: 'Vos données de naissance',
    date: 'Date de naissance',
    time: 'Heure de naissance',
    timeHint: 'Aussi précise que possible, idéalement celle de votre acte de naissance.',
    place: 'Lieu de naissance',
    placeHint: 'Ville et pays, par ex. « Lyon, France ».',
    placePlaceholder: 'par ex. Nantes, France',
    timeZone: 'Fuseau horaire du lieu de naissance',
    timeZoneHint: 'Le fuseau horaire de votre appareil est présélectionné. L’heure d’été est prise en compte automatiquement.',
    submit: 'Calculer mon ascendant',
    calculating: 'Calcul en cours…',
    privacy: 'Vos données ne sont pas enregistrées. Seul le nom du lieu est envoyé à OpenStreetMap pour trouver ses coordonnées.',
    errors: {
      date: 'Veuillez saisir une date de naissance valide.',
      time: 'Veuillez saisir votre heure de naissance (heures et minutes).',
      place: 'Veuillez saisir votre lieu de naissance (au moins deux caractères).',
      timeZone: 'Veuillez choisir un fuseau horaire valide.',
      geocoding: 'Nous n’avons pas trouvé ce lieu. Essayez avec la ville et le pays, par ex. « Liège, Belgique ».',
      failed: 'Le calcul n’a pas abouti. Vérifiez vos données et réessayez.',
    },
  },
  result: {
    title: 'Votre résultat',
    ascendant: 'Ascendant',
    sun: 'Signe solaire',
    moon: 'Signe lunaire',
    degree: '{degree}° dans le signe',
    moonBoundary: 'La Lune se trouvait près de la limite entre deux signes : le signe voisin peut aussi résonner en vous.',
    placeFound: 'Lieu trouvé',
    placeApprox: 'Correspondance approximative – à vérifier',
    timeZoneUsed: 'Calculé avec {offset}',
    zoneMismatch: 'Le fuseau horaire choisi correspond mal à la position de ce lieu. Vérifiez que vous avez bien choisi le fuseau du lieu de naissance.',
    signProfile: 'Voir le profil du signe',
    interpretationTitle: 'Ce que votre ascendant dit de vous',
    ctaTitle: 'Aller plus loin',
    ctaText:
      'L’analyse astrologique premium réunit Soleil, Lune et ascendant en un portrait détaillé de votre personnalité. Ou posez votre question aux cartes.',
    ctaAstro: 'Voir l’analyse astrologique',
    ctaReading: 'Commencer un tirage de tarot',
  },
  what: {
    title: 'Qu’est-ce que l’ascendant ?',
    paragraphs: [
      'L’ascendant est le signe du zodiaque qui se levait à l’horizon est au moment de votre naissance. Votre signe solaire dépend de votre date d’anniversaire ; l’ascendant, lui, dépend de l’heure et du lieu. C’est pourquoi deux personnes nées le même jour ont souvent des ascendants très différents.',
      'En astrologie, l’ascendant décrit votre manière d’aborder le monde : la première impression que vous donnez, votre style spontané et l’attitude avec laquelle vous commencez quelque chose de nouveau. C’est le point de départ du thème astral, à la pointe de la maison I.',
      'Voyez-le comme un miroir, non comme un destin. Les descriptions vous invitent à vous observer : quels traits reconnaissez-vous, lesquels moins ?',
    ],
  },
  birthTime: {
    title: 'Pourquoi l’heure de naissance compte autant',
    paragraphs: [
      'Avec la rotation de la Terre, tout le zodiaque défile à l’horizon en environ 24 heures. En moyenne, l’ascendant change donc de signe toutes les deux heures environ – aux latitudes moyennes parfois en moins d’une heure, parfois seulement après plus de trois.',
      'Si vous êtes né près d’un changement de signe, quelques minutes peuvent faire la différence. C’est pourquoi le calcul indique aussi le degré dans le signe : une valeur proche de 0° ou de 29° signifie que le signe voisin est également possible.',
    ],
    tips: [
      'La source la plus fiable est votre acte de naissance (copie intégrale).',
      'Saisissez l’heure en vigueur à l’époque sur place : nous nous occupons de l’heure d’été.',
      'Si vous ne connaissez qu’une heure approximative, calculez l’hypothèse la plus tôt et la plus tardive, puis comparez.',
    ],
  },
  trio: {
    title: 'Soleil, Lune et ascendant',
    items: [
      { label: 'Soleil', text: 'Votre essence : ce qui vous anime et la personne que vous voulez devenir.' },
      { label: 'Lune', text: 'Votre monde émotionnel : ce dont vous avez besoin pour vous sentir en sécurité.' },
      { label: 'Ascendant', text: 'Votre présence : votre façon d’apparaître, de commencer et d’agir sur les autres.' },
    ],
  },
  signs: {
    title: 'Les 12 ascendants en un coup d’œil',
    intro: 'En bref : comment chaque ascendant peut colorer la façon dont vous apparaissez aux autres et abordez la nouveauté.',
    more: 'Voir le profil',
    heading: 'Ascendant {sign}',
    items: {
      aries:
        'Ascendant Bélier, vous apparaissez direct et plein d’élan. Vous aimez prendre l’initiative, dire ce que vous pensez, et vous avez besoin de bouger. Les autres vous trouvent courageux et franc – parfois impatient. Votre défi : orienter votre énergie consciemment plutôt que foncer tête baissée.',
      taurus:
        'L’ascendant Taureau dégage calme, ancrage et fiabilité. Vous prenez votre temps avant de vous engager et appréciez la beauté, le plaisir et la stabilité. On se sent en sécurité à vos côtés. Le défi peut être d’accepter le changement quand le connu vous convient.',
      gemini:
        'Ascendant Gémeaux, vous abordez le monde avec curiosité et aisance. Vous créez vite des liens, posez des questions et avez souvent la réplique facile. Les autres vous voient vif et polyvalent. Il vous aide de rester sur un sujet quand il compte vraiment.',
      cancer:
        'L’ascendant Cancer vous donne une présence douce et attentive. Vous captez les ambiances aussitôt et vous approchez de la nouveauté avec une certaine prudence. Vos proches apprécient votre sollicitude et votre mémoire des détails. Pensez à prendre soin de vous, pas seulement des autres.',
      leo: 'Ascendant Lion, vous avez une présence chaleureuse et rayonnante. Vous aimez vous montrer assuré, enthousiasmer les autres et montrer ce qui vous tient à cœur. Générosité et fierté font partie de vous. Une belle leçon : vous sentir reconnu même sans public.',
      virgo:
        'L’ascendant Vierge paraît attentif, clair et serviable. Vous observez avec soin avant d’agir et voyez vite ce qui peut être amélioré. Les autres se fient à votre rigueur. Soyez aussi bienveillant envers vous-même qu’envers les personnes que vous aidez.',
      libra:
        'Ascendant Balance, vous allez vers les autres avec charme, tact et ouverture. Vous avez le sens de l’harmonie, du style et des solutions équitables, et vous rapprochez les gens. Trancher ou dire non peut être difficile : vos propres envies méritent de compter tout autant.',
      scorpio:
        'L’ascendant Scorpion vous confère une présence intense, un peu mystérieuse. Vous ne vous dévoilez pas tout de suite, mais vous percevez énormément. Les autres sentent votre profondeur et votre détermination. Chez vous, la confiance se construit lentement – et n’en est que plus solide.',
      sagittarius:
        'Ascendant Sagittaire, vous paraissez ouvert, optimiste et aventureux. Vous cherchez les grands horizons – en voyage, dans les idées ou la conversation – et communiquez votre confiance. Votre franchise est rafraîchissante ; un court temps de réflexion avant de parler peut aider.',
      capricorn:
        'L’ascendant Capricorne vous donne une présence sérieuse et posée. Vous abordez les choses avec méthode, prenez vos responsabilités et semblez souvent plus mûr que votre âge. Votre humour pince-sans-rire se révèle avec le temps. Accordez-vous le temps de savourer une réussite avant le prochain objectif.',
      aquarius:
        'Ascendant Verseau, vous apparaissez indépendant, amical et un brin original. Vous aimez sortir des sentiers battus, êtes attiré par la nouveauté et traitez chacun d’égal à égal. Votre liberté vous est précieuse – la proximité peut pourtant trouver sa place, même quand elle vous surprend.',
      pisces:
        'L’ascendant Poissons vous donne une présence douce, empathique et pleine d’imagination. Vous percevez les ambiances les plus subtiles et allez vers les autres de façon intuitive. On vous trouve compréhensif et créatif. Des limites claires vous aident à rester vous-même au lieu de vous perdre dans les émotions des autres.',
    },
  },
  faq: {
    title: 'Questions fréquentes sur l’ascendant',
    items: [
      {
        question: 'Puis-je calculer mon ascendant sans heure de naissance ?',
        answer:
          'Pas de façon fiable. Comme l’ascendant change environ toutes les deux heures, le calcul a besoin de l’heure. Sans elle, vous pouvez seulement réduire les possibilités en comparant une heure matinale et une heure tardive. Le signe solaire, et le plus souvent le signe lunaire, se déduisent en revanche de la seule date.',
      },
      {
        question: 'Quelle est la précision du calcul de l’ascendant ?',
        answer:
          'L’ascendant est calculé de façon astronomique à partir du temps sidéral, de la latitude et de l’inclinaison de l’axe terrestre. La précision dépend surtout de vos données : une heure de naissance décalée de 15 minutes peut déplacer le résultat de plusieurs degrés. Si le résultat est proche de 0° ou de 29°, regardez aussi le signe voisin.',
      },
      {
        question: 'Dois-je retirer moi-même l’heure d’été ?',
        answer:
          'Non. Saisissez l’heure en vigueur sur le lieu de naissance et choisissez le fuseau horaire correspondant. Le calcul applique automatiquement l’heure d’été et les règles historiques de ce fuseau.',
      },
      {
        question: 'Quelle différence entre signe astrologique et ascendant ?',
        answer:
          'Votre signe astrologique (signe solaire) indique où se trouvait le Soleil le jour de votre naissance et décrit votre essence. L’ascendant dépend de l’heure et du lieu et décrit plutôt votre façon d’apparaître et de commencer. Avec le signe lunaire, ce sont les trois points clés d’un thème astral.',
      },
      {
        question: 'Mes données de naissance sont-elles enregistrées ?',
        answer:
          'Non. Le calcul se fait dans votre navigateur. Seul le nom du lieu saisi est envoyé au service de cartographie OpenStreetMap pour trouver ses coordonnées.',
      },
      {
        question: 'Mon ascendant détermine-t-il mon avenir ?',
        answer:
          'Non. Nous voyons l’astrologie comme un outil de réflexion sur soi. Les interprétations peuvent nourrir votre réflexion, mais elles ne remplacent ni vos propres décisions ni l’avis d’un professionnel.',
      },
    ],
  },
  cta: {
    title: 'Votre profil astrologique complet',
    text: 'Dans l’analyse astrologique, nous réunissons Soleil, Lune et ascendant en un portrait détaillé de vos forces, de vos besoins et de vos pistes d’évolution.',
    astro: 'Ouvrir l’analyse astrologique',
    reading: 'Interroger les cartes',
  },
}

const tr: AscendantCopy = {
  navAscendant: 'Yükselen burç hesaplama',
  meta: {
    title: 'Yükselen burç hesaplama – ücretsiz | 4mytarot',
    description: 'Doğum tarihi, saati ve yeriyle yükselen burcunu hesapla: ücretsiz, üyeliksiz; güneş ve ay burcun ve 12 yükselen burcun yorumuyla birlikte.',
  },
  title: 'Yükselen burç hesaplama',
  intro:
    'Doğum tarihini, saatini ve yerini gir; doğduğun anda doğu ufkunda hangi burcun yükseldiğini öğren. Güneş ve ay burcun ile kısa bir yorum da sonuçta yer alıyor.',
  facts: ['Ücretsiz, üyelik gerekmez', 'Saat dilimi ve yaz saati dahil', 'Güneş, Ay ve yükselen'],
  form: {
    title: 'Doğum bilgilerin',
    date: 'Doğum tarihi',
    time: 'Doğum saati',
    timeHint: 'Olabildiğince kesin – en iyisi nüfus kayıtlarındaki saat.',
    place: 'Doğum yeri',
    placeHint: 'Şehir ve ülke, örn. “İzmir, Türkiye”.',
    placePlaceholder: 'örn. Bursa, Türkiye',
    timeZone: 'Doğum yerinin saat dilimi',
    timeZoneHint: 'Cihazının saat dilimi önceden seçilidir. Yaz saati otomatik olarak hesaba katılır.',
    submit: 'Yükselen burcu hesapla',
    calculating: 'Hesaplanıyor…',
    privacy: 'Bilgilerin kaydedilmez. Koordinatları bulmak için yalnızca yer adı OpenStreetMap’e gönderilir.',
    errors: {
      date: 'Lütfen geçerli bir doğum tarihi gir.',
      time: 'Lütfen doğum saatini gir (saat ve dakika).',
      place: 'Lütfen doğum yerini gir (en az iki karakter).',
      timeZone: 'Lütfen geçerli bir saat dilimi seç.',
      geocoding: 'Bu yeri bulamadık. Şehir ve ülkeyle dene, örn. “Antalya, Türkiye”.',
      failed: 'Hesaplama yapılamadı. Lütfen bilgilerini kontrol edip yeniden dene.',
    },
  },
  result: {
    title: 'Sonucun',
    ascendant: 'Yükselen burç',
    sun: 'Güneş burcu',
    moon: 'Ay burcu',
    degree: 'Burcun {degree}. derecesi',
    moonBoundary: 'Ay iki burcun sınırına yakındı – komşu burç da sende yankı bulabilir.',
    placeFound: 'Bulunan yer',
    placeApprox: 'Yaklaşık eşleşme – lütfen kontrol et',
    timeZoneUsed: '{offset} ile hesaplandı',
    zoneMismatch: 'Seçilen saat dilimi bu yerin konumuyla pek uyuşmuyor. Doğum yerinin saat dilimini seçtiğinden emin ol.',
    signProfile: 'Burç profilini gör',
    interpretationTitle: 'Yükselen burcun sana dair ne anlatıyor',
    ctaTitle: 'Daha derine in',
    ctaText: 'Premium astroloji analizi Güneş, Ay ve yükselen burcu ayrıntılı bir kişilik portresinde birleştirir. Ya da sorunu kartlara sor.',
    ctaAstro: 'Astroloji analizine git',
    ctaReading: 'Tarot açılımı başlat',
  },
  what: {
    title: 'Yükselen burç nedir?',
    paragraphs: [
      'Yükselen burç (asendant), doğduğun anda doğu ufkunda yükselen zodyak burcudur. Güneş burcun doğum gününe bağlıdır; yükselen burç ise doğum saatine ve yerine. Bu yüzden aynı gün doğan iki kişinin yükselen burçları çoğu zaman birbirinden çok farklıdır.',
      'Astrolojide yükselen burç, dünyaya nasıl yaklaştığını anlatır: bıraktığın ilk izlenimi, kendiliğinden tarzını ve yeni bir şeye başlarken takındığın tavrı. Doğum haritasının başlangıç noktasıdır ve birinci evin başlangıcını belirler.',
      'Onu bir kader değil, bir ayna olarak gör. Açıklamalar seni kendini gözlemlemeye davet ediyor: hangi yönleri kendinde tanıyorsun, hangilerini daha az?',
    ],
  },
  birthTime: {
    title: 'Doğum saati neden bu kadar önemli?',
    paragraphs: [
      'Dünya döndükçe tüm zodyak yaklaşık 24 saatte ufkun üzerinden geçer. Bu yüzden yükselen burç ortalama olarak yaklaşık iki saatte bir değişir; orta enlemlerde bazen bir saatten kısa sürede, bazen ancak üç saatten sonra.',
      'Bir burç geçişine yakın doğduysan birkaç dakika bile fark yaratabilir. Hesaplayıcı bu nedenle burç içindeki dereceyi de gösterir: 0° ya da 29°’a yakın değerler komşu burcun da mümkün olduğu anlamına gelir.',
    ],
    tips: [
      'En güvenilir kaynak doğum belgesi ya da hastane kayıtlarıdır.',
      'O dönemde doğum yerinde geçerli olan saati gir – yaz saatini biz hesaba katıyoruz.',
      'Yalnızca yaklaşık bir saat biliyorsan en erken ve en geç olasılığı hesapla ve karşılaştır.',
    ],
  },
  trio: {
    title: 'Güneş, Ay ve yükselen burç',
    items: [
      { label: 'Güneş', text: 'Özün: seni harekete geçiren şey ve dönüşmek istediğin kişi.' },
      { label: 'Ay', text: 'Duygu dünyan: kendini güvende ve evinde hissetmek için neye ihtiyaç duyduğun.' },
      { label: 'Yükselen', text: 'Duruşun: nasıl göründüğün, yeni şeylere nasıl başladığın ve başkalarını nasıl etkilediğin.' },
    ],
  },
  signs: {
    title: 'Bir bakışta 12 yükselen burç',
    intro: 'Kısaca: her yükselen burç, başkalarına nasıl göründüğünü ve yeniliklere nasıl yaklaştığını nasıl şekillendirebilir.',
    more: 'Profili gör',
    heading: 'Yükselen {sign}',
    items: {
      aries:
        'Yükselen Koç ile doğrudan ve canlı bir izlenim bırakırsın. İnisiyatif almayı seversin, düşündüğünü söylersin ve harekete ihtiyaç duyarsın. Başkaları seni cesur ve dürüst bulur – bazen de sabırsız. Görevin, enerjini körü körüne atılmak yerine bilinçli biçimde yönlendirmek.',
      taurus:
        'Yükselen Boğa sakin, ayakları yere basan ve güvenilir bir hava taşır. Bir şeye bağlanmadan önce acele etmezsin; güzelliğe, keyfe ve istikrara değer verirsin. İnsanlar yanında kendini güvende hisseder. Zorluk, tanıdık olan iyi hissettirirken değişime alan açmak olabilir.',
      gemini:
        'Yükselen İkizler ile dünyayı merak ve rahatlıkla karşılarsın. Hızla bağlantı kurar, sorular sorar ve çoğu zaman hazır cevaplı olursun. Başkaları seni uyanık ve çok yönlü bulur. Gerçekten önemli olduğunda tek bir konuda kalmak sana iyi gelir.',
      cancer:
        'Yükselen Yengeç sana yumuşak ve dikkatli bir duruş verir. Ortamdaki havayı anında sezer, yeniliklere biraz temkinli yaklaşırsın. Seni tanıyanlar ilgini ve ayrıntılara dair hafızanı takdir eder. Yalnızca başkalarına değil, kendine de özen göstermen önemli.',
      leo: 'Yükselen Aslan ile sıcak ve ışıltılı bir varlığın vardır. Kendinden emin görünmeyi, başkalarını coşturmayı ve önem verdiğin şeyleri göstermeyi seversin. Cömertlik ve gurur senin bir parçan. Güzel bir ders: seyirci olmadığında da değerli hissetmek.',
      virgo:
        'Yükselen Başak dikkatli, net ve yardımsever görünür. Harekete geçmeden önce dikkatle gözlemler, neyin iyileştirilebileceğini hemen görürsün. Başkaları titizliğine güvenir. Yardım ettiğin insanlara olduğu kadar kendine de nazik olmayı unutma.',
      libra:
        'Yükselen Terazi ile başkalarına çekicilik, incelik ve açıklıkla yaklaşırsın. Uyuma, zarafete ve adil çözümlere karşı bir sezgin vardır; insanları bir araya getirirsin. Karar vermek ya da hayır demek bazen zor gelebilir – kendi isteklerin de aynı ölçüde önemli.',
      scorpio:
        'Yükselen Akrep sana yoğun ve biraz gizemli bir hava verir. Kendini hemen açmazsın ama çok şey fark edersin. Başkaları derinliğini ve kararlılığını hisseder. Sende güven yavaş büyür – ve bu yüzden daha kalıcıdır.',
      sagittarius:
        'Yükselen Yay ile açık, iyimser ve maceracı görünürsün. Geniş ufuklar ararsın – yolculukta, fikirlerde ya da sohbette – ve güveninle başkalarına ilham verirsin. Dürüstlüğün ferahlatıcıdır; söylemeden önce kısa bir duraklama bazen işe yarar.',
      capricorn:
        'Yükselen Oğlak sana ciddi ve toparlanmış bir duruş verir. İşlere düzenli yaklaşır, sorumluluk alır ve çoğu zaman yaşından olgun görünürsün. Zamanla ince mizahın ortaya çıkar. Bir sonraki hedefi koymadan önce başarının tadını çıkarmaya izin ver.',
      aquarius:
        'Yükselen Kova ile bağımsız, dostça ve biraz sıra dışı görünürsün. Farklı düşünmeyi seversin, yeniliklere ilgi duyar ve insanlara eşit düzeyde yaklaşırsın. Özgürlüğün senin için önemli – yakınlık da yer bulabilir, seni şaşırtsa bile.',
      pisces:
        'Yükselen Balık sana yumuşak, empatik ve hayal gücü zengin bir duruş verir. İnce ruh hâllerini sezer, insanlara sezgisel yaklaşırsın. Başkaları seni anlayışlı ve yaratıcı bulur. Net sınırlar, başkalarının duygularında kaybolmak yerine kendinde kalmana yardım eder.',
    },
  },
  faq: {
    title: 'Yükselen burç hakkında sık sorulan sorular',
    items: [
      {
        question: 'Doğum saati olmadan yükselen burcumu hesaplayabilir miyim?',
        answer:
          'Güvenilir biçimde hayır. Yükselen burç yaklaşık iki saatte bir değiştiği için hesaplamanın saate ihtiyacı vardır. Saat olmadan, erken ve geç saatleri karşılaştırarak yalnızca olasılıkları daraltabilirsin. Güneş burcun ve çoğu zaman ay burcun ise yalnızca tarihten bulunabilir.',
      },
      {
        question: 'Yükselen burç hesaplama ne kadar doğru?',
        answer:
          'Yükselen burç; yıldız zamanı, enlem ve Dünya ekseninin eğikliğinden astronomik olarak hesaplanır. Doğruluk büyük ölçüde girdiğin bilgilere bağlıdır: 15 dakika sapan bir doğum saati sonucu birkaç derece kaydırabilir. Sonuç 0° ya da 29°’a yakınsa komşu burca da bakmaya değer.',
      },
      {
        question: 'Yaz saatini kendim mi düşmeliyim?',
        answer:
          'Hayır. Doğum yerinde geçerli olan saati gir ve uygun saat dilimini seç. Hesaplayıcı o saat diliminin yaz saati ve tarihsel kurallarını otomatik olarak uygular.',
      },
      {
        question: 'Burç ile yükselen burç arasındaki fark nedir?',
        answer:
          'Burcun (güneş burcu), doğum gününde Güneş’in nerede olduğunu gösterir ve özünü anlatır. Yükselen burç saat ve yere göre belirlenir; daha çok nasıl göründüğünü ve yeni şeylere nasıl başladığını anlatır. Ay burcuyla birlikte doğum haritasının üç temel noktasını oluştururlar.',
      },
      {
        question: 'Doğum bilgilerim kaydediliyor mu?',
        answer: 'Hayır. Hesaplama tarayıcında yapılır. Koordinatları bulmak için yalnızca girdiğin yer adı harita servisi OpenStreetMap’e gönderilir.',
      },
      {
        question: 'Yükselen burcum geleceğimi belirler mi?',
        answer:
          'Hayır. Astrolojiyi bir öz düşünüm aracı olarak görüyoruz. Yorumlar sana düşünecek bir şeyler verebilir, ama kendi kararlarının ya da uzman bir danışmanlığın yerini tutmaz.',
      },
    ],
  },
  cta: {
    title: 'Eksiksiz astroloji profilin',
    text: 'Astroloji analizinde Güneş, Ay ve yükselen burcu güçlü yönlerin, ihtiyaçların ve gelişim alanlarına dair ayrıntılı bir tabloda birleştiriyoruz.',
    astro: 'Astroloji analizini aç',
    reading: 'Kartlara sor',
  },
}

export const ASCENDANT_COPY: Record<Locale, AscendantCopy> = { de, en, es, it, fr, tr }

/** Short menu labels for the orchestrator. */
export const navAscendant: Record<Locale, string> = Object.fromEntries(
  (Object.keys(ASCENDANT_COPY) as Locale[]).map((l) => [l, ASCENDANT_COPY[l].navAscendant]),
) as Record<Locale, string>
