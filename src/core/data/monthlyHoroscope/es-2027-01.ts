/**
 * Horóscopo mensual, enero 2027, Spanish. Written natively for Spanish-speaking readers (Spain
 * and Latin America, neutral tú) from the same computed sky and the same key days as the German
 * issue (de-2027-01.ts), not translated word for word. Every dated statement follows from the
 * computed sky of January 2027 (src/features/astro/monthly/sky.ts, Central European Time = Spanish
 * peninsular time) and is checked in src/features/astro/monthly/content.test.ts:
 *   7 de enero   Venus moves from Scorpio into Sagittarius (09:53); New Moon in Capricorn (21:25)
 *   10 de enero  Mars stations retrograde at 10° Virgo (14:01), until spring
 *   13 de enero  Mercury moves from Capricorn into Aquarius (07:06)
 *   15 de enero  First Quarter Moon in Aries
 *   20 de enero  Sun enters Aquarius (08:29)
 *   22 de enero  Full Moon in Leo (13:17)
 *   29 de enero  Last Quarter Moon in Scorpio
 *   all month: Jupiter retrograde in Leo (since mid-December), Uranus retrograde in Gemini,
 *   Saturn and Neptune in Aries, Pluto in Aquarius.
 *   Moon in the signs: Scorpio 1–3, Sagittarius 3–6, Capricorn 6–8, Aquarius 8–11, Pisces 11–13,
 *   Aries 13–16, Taurus 16–18, Gemini 18–20, Cancer 20–22, Leo 22–24, Virgo 24–26, Libra 26–28,
 *   Scorpio 28–31, Sagittarius from 31.
 * "Casas" / "sectores" are whole-sign solar houses counted from the sun sign, as in German.
 *
 * Editorial line: astrology as a mirror for reflection. No predictions of events, no health,
 * money or legal advice; "puede", "te invita a", never "pasará". Informal "tú".
 */
import type { MonthlyIssue } from './index'

export const ES_2027_01: MonthlyIssue = {
  key: '2027-01',
  year: 2027,
  month: 1,
  published: new Date('2026-12-12T00:00:00Z'),
  modified: new Date('2026-12-12T00:00:00Z'),
  hubIntro:
    '¿Cómo se presenta enero de 2027 para tu signo? Aquí tienes el horóscopo mensual de los 12 signos del zodiaco: amor, trabajo y dinero, bienestar y los días clave. Las fechas están calculadas astronómicamente; la interpretación es una invitación a reflexionar, no una predicción.',
  hubOverview: [
    'Enero arranca con el Sol en Capricornio, y el 7 de enero a las 21:25 llega la luna nueva en ese mismo signo. Encaja con el comienzo del año: Capricornio habla de estructura, compromiso y constancia. Ese mismo día Venus deja Escorpio y entra en Sagitario. En el amor y en la amistad el ambiente se vuelve más abierto, más curioso y menos pesado.',
    'El giro más marcado llega el 10 de enero: Marte se detiene a 10° de Virgo y a partir de ahí retrocede, y seguirá retrógrado hasta la primavera. Cuando Marte va hacia atrás, los proyectos suelen avanzar más despacio de lo previsto; es momento de revisar lo que ya está en marcha en lugar de empezar algo nuevo cada semana. Júpiter lleva retrógrado en Leo desde mediados de diciembre, igual que Urano en Géminis. En conjunto, el mes pide más balance que arranques a toda velocidad.',
    'En la segunda quincena el cielo gira hacia Acuario: Mercurio entra el 13 de enero y el Sol el 20 de enero. Las conversaciones, las ideas y la vida en grupo pasan al primer plano. La luna llena del 22 de enero en Leo hace de contrapeso y plantea una pregunta sencilla: ¿cuánto espacio te das a ti y a tu corazón? Con el cuarto menguante en Escorpio, el 29 de enero, el mes se despide en un tono más tranquilo.',
  ],
  signs: {
    aries: {
      description:
        'Horóscopo de Aries enero 2027: Saturno en tu signo, luna nueva en tu casa 10 y Marte retrógrado. Amor, trabajo, bienestar y los días clave del mes.',
      teaser: 'La luna nueva en Capricornio activa tu carrera, mientras Marte, tu regente, mete la marcha atrás a partir del 10 de enero.',
      overview: [
        'Tu enero lleva una doble firma: la luna nueva del 7 de enero cae en tu casa 10, la de la carrera, las metas y la reputación, y Saturno permanece todo el mes en tu propio signo. Ambos hablan de responsabilidad. No se trata tanto de lograr algo rápido como de decidir con honestidad a qué quieres asociar tu nombre este año.',
        'Precisamente tu regente, Marte, se vuelve retrógrado el 10 de enero en Virgo, en tu sector de la rutina y el trabajo diario. Para un signo que ama arrancar sin pensarlo dos veces, es una auténtica prueba de paciencia. Quizá notas que el motor se ahoga cuando quieres hacerlo todo a la vez. La propuesta del mes: primero ordenar tu forma de organizarte y después acelerar.',
      ],
      love: [
        'Hasta el 7 de enero Venus recorre Escorpio, tu casa de la intimidad y los vínculos profundos. Los primeros días del año pueden ser intensos, con conversaciones que llegan más hondo de lo habitual. Después Venus entra en Sagitario, un signo de fuego como el tuyo: el amor se vuelve más ligero y aventurero, con ganas de planes en pareja, viajes o ideas nuevas. Si no tienes pareja, quizá te atraigan personas que vienen de otro horizonte.',
        'La luna llena del 22 de enero en Leo ilumina tu sector del coqueteo, el juego y los flechazos. Como Júpiter está retrógrado allí, puede volver un sentimiento antiguo o un entusiasmo olvidado. Fíjate en qué parte de todo eso sigue viva hoy.',
      ],
      career: [
        'En lo laboral, la luna nueva del 7 de enero es tu punto de partida. Formula para ti un objetivo que siga en pie cuando se apague la emoción del principio. Saturno en tu signo premia la constancia, no el golpe de efecto. Con Marte retrógrado en tu sector de la rutina, conviene cerrar los asuntos pendientes antes de aceptar encargos nuevos.',
        'Desde el 13 de enero Mercurio está en Acuario, en tu casa de las redes y las amistades. Una charla con el equipo o un contacto que surge en un grupo puede encender una idea. Con el dinero, el mes favorece la visión de conjunto más que las compras impulsivas.',
      ],
      wellbeing: [
        'Marte es tu motor interior, y cuando retrocede tu energía puede sentirse frenada. En lugar de pelearte con ello, prueba a descubrir qué ritmo diario te sienta de verdad. Este mes, unos pocos hábitos fijos te sostienen mejor que cualquier esfuerzo heroico.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Luna nueva en Capricornio', text: 'La luna nueva en tu sector profesional: una buena noche para resumir tu meta del año en una sola frase.' },
        { date: '2027-01-10', title: 'Marte inicia su retrogradación', text: 'Tu regente mira hacia dentro. Revisa qué tareas del día a día piden terminarse primero.' },
        { date: '2027-01-15', title: 'Cuarto creciente en Aries', text: 'La Luna está en tu signo: sientes con más claridad lo que quieres y puedes atreverte a dar un primer paso.' },
        { date: '2027-01-22', title: 'Luna llena en Leo', text: 'Alegría, seducción y creatividad bajo los focos. Regálate algo que simplemente te divierta.' },
      ],
    },
    taurus: {
      description:
        'Horóscopo de Tauro enero 2027: Venus en tu sector de pareja, Mercurio y Sol en tu casa 10, luna llena en el hogar. Amor, trabajo, dinero y días clave.',
      teaser: 'Enero te lleva del horizonte amplio de la luna nueva en Capricornio a una mayor visibilidad profesional cuando Mercurio y el Sol entran en Acuario.',
      overview: [
        'La luna nueva en Capricornio del 7 de enero cae en tu casa 9, la de los estudios, los viajes y la visión del mundo. Como signo de tierra te sientes cómodo con esta energía: se trata de planes sólidos, con los pies en el suelo. Quizá este año quieras aprender algo que amplíe tu horizonte, o viajar por fin a un lugar que te llama desde hace tiempo.',
        'En la segunda mitad del mes el centro de gravedad se desplaza. Mercurio entra el 13 de enero en tu casa de la carrera y el Sol lo sigue el 20 de enero. De pronto eres más visible, y los demás quieren saber qué estás preparando. Al mismo tiempo, la luna llena del 22 de enero en Leo te recuerda que tu hogar también necesita atención.',
      ],
      love: [
        'Venus, tu planeta regente, empieza el mes en Escorpio, tu signo opuesto y tu sector de pareja. Los primeros días de enero pueden hacer que las relaciones se vivan con intensidad; una conversación sincera sobre deseos y expectativas puede acercarte a quien quieres. A partir del 7 de enero Venus pasa a Sagitario, tu casa 8: la confianza, la intimidad y lo que compartes con el otro ocupan el centro.',
        'Marte avanza hacia atrás desde el 10 de enero por tu sector del coqueteo y los placeres del corazón. Una historia recién empezada quizá necesite algo de paciencia. Y si estás sin pareja, puede reaparecer alguien del pasado. No hace falta decidir enseguida si aquello irá a más.',
      ],
      career: [
        'Desde el 13 de enero Mercurio está en Acuario, en tu casa 10. Es buen momento para presentar ideas o hablar de tu rumbo con quien coordina tu trabajo. A partir del 20 de enero, cuando también el Sol se instala allí, tu perfil profesional gana peso. Enseña aquello en lo que trabajas en lugar de esperar en silencio a que alguien lo note.',
        'En cuanto al dinero, merece la pena mirar los gastos comunes: Venus en Sagitario activa tu sector de los recursos compartidos. Mejor aclarar pronto las cuestiones pendientes; eso también relaja la relación.',
      ],
      wellbeing: [
        'La luna llena en Leo cae en tu sector del hogar y la familia, donde Júpiter está retrógrado. Quizá anhelas un refugio en el que nadie te pida nada. Tardes tranquilas, una habitación ordenada o una larga comida con los tuyos pueden devolverte este mes una energía sorprendente.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Venus entra en Sagitario', text: 'Tu regente deja tu signo opuesto. En tus relaciones, ahora la confianza cuenta más que el equilibrio.' },
        { date: '2027-01-13', title: 'Mercurio entra en Acuario', text: 'Hablar de tus planes profesionales resulta más fácil. Prepara bien lo que quieres decir.' },
        { date: '2027-01-17', title: 'La Luna en tu signo', text: 'Un día en el que notas bien qué te hace bien. Resérvalo un poco para ti.' },
        { date: '2027-01-20', title: 'El Sol entra en Acuario', text: 'Durante cuatro semanas tu carrera está bajo los focos. ¿Por qué quieres que te reconozcan?' },
        { date: '2027-01-22', title: 'Luna llena en Leo', text: 'La casa y la familia piden atención. Una noche en casa puede valer más que cualquier cita en la agenda.' },
      ],
    },
    gemini: {
      description:
        'Horóscopo de Géminis enero 2027: Venus en tu sector de pareja, Mercurio en Acuario desde el 13, Marte retrógrado en casa. Amor, trabajo y días clave.',
      teaser: 'Venus entra en tu signo opuesto y llena de calidez tus relaciones, mientras Marte frena algunos planes en casa.',
      overview: [
        'Para ti el año empieza con una luna nueva en tu casa 8, la de la confianza, los vínculos profundos y los recursos compartidos. El 7 de enero te invita a observar en quién te apoyas y quién se apoya en ti. Se trata de conexiones de verdad, no de charla ligera, y para un signo de aire como el tuyo puede ser una experiencia apasionante.',
        'Tu regente, Mercurio, entra el 13 de enero en Acuario, otro signo de aire, en tu casa de los estudios, los viajes y las grandes ideas. A partir de ahí los pensamientos fluyen con más libertad. Urano sigue todo el mes retrógrado en tu propio signo: un cambio que te acompaña desde hace tiempo ahora se digiere más de lo que se acelera.',
      ],
      love: [
        'El mejor momento del mes para el amor: el 7 de enero Venus entra en Sagitario, en tu sector de pareja. Se queda allí hasta principios de febrero y facilita los encuentros. En una relación puede nacer una calidez nueva, sobre todo si propones a la otra persona algo totalmente nuevo para los dos. Sin pareja, quizá notas que te acercas a la gente con más naturalidad.',
        'La luna llena del 22 de enero en Leo ilumina tu casa de la comunicación. Una conversación que llevaba tiempo flotando en el aire pide tener lugar. Di lo que piensas, y pregunta qué es lo que la otra persona escucha de verdad.',
      ],
      career: [
        'Con Mercurio en Acuario desde el 13 de enero crecen tus ganas de novedad: un curso, una formación, un proyecto con alcance internacional. A partir del 20 de enero el Sol se suma a ese sector. Eso sí, comprueba qué planes quieres sacar adelante de verdad, porque a menudo tienes más ideas que tiempo.',
        'En el terreno del dinero, la luna nueva en Capricornio pone el foco en lo compartido: contratos, gastos a medias, acuerdos con socios. Hacer números con calma a principios de año puede ahorrarte muchos quebraderos de cabeza.',
        'Saturno permanece todo el mes en Aries, en tu sector de las amistades y las redes. Ahora valen más unos pocos contactos fiables que muchas relaciones superficiales. Pregúntate en qué grupos quieres implicarte de verdad y en cuáles sigues solo por costumbre.',
      ],
      wellbeing: [
        'Marte se vuelve retrógrado en Virgo el 10 de enero, en tu casa del hogar y la familia. Los planes para la vivienda pueden retrasarse y viejas tensiones familiares asomar por un momento. Un rincón tranquilo te ayuda a ordenar tus pensamientos. Detecta cuándo se te llena la cabeza y regálate entonces un silencio de verdad.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Venus entra en Sagitario', text: 'Venus llega a tu signo opuesto. Tus relaciones tienen el viento a favor durante unas semanas.' },
        { date: '2027-01-10', title: 'Marte inicia su retrogradación', text: 'En casa no todo sale según lo previsto. Mejor aplazar las obras que hacerlas con prisas.' },
        { date: '2027-01-13', title: 'Mercurio entra en Acuario', text: 'Tu regente en un signo de aire: aprender, leer e intercambiar ideas te sale con especial facilidad.' },
        { date: '2027-01-19', title: 'La Luna en tu signo', text: 'Estás curioso y con ganas de conversar. Aprovecha el día para encuentros que te inspiren.' },
        { date: '2027-01-22', title: 'Luna llena en Leo', text: 'Una palabra franca puede aclarar lo que llevaba mucho tiempo sin decirse.' },
      ],
    },
    cancer: {
      description:
        'Horóscopo de Cáncer enero 2027: luna nueva en tu sector de pareja, luna llena y Júpiter en tu casa del dinero, Marte retrógrado. Amor, trabajo y días clave.',
      teaser: 'La luna nueva en tu signo opuesto, Capricornio, pone tus relaciones en el centro; la luna llena en Leo, tus finanzas.',
      overview: [
        'La luna nueva del 7 de enero se forma en Capricornio, tu signo opuesto. Para ti es la luna nueva de las relaciones: pareja, amistades cercanas, alianzas de trabajo. Quizá te preguntas qué vínculos te sostienen y dónde das más de lo que recibes. No es motivo para decisiones drásticas, pero sí un buen momento para ver con claridad.',
        'Dos semanas después, el 22 de enero, brilla la luna llena en Leo, en tu casa del dinero y la autoestima. Júpiter está allí retrógrado desde mediados de diciembre. Ambos te invitan a no medir tu valor solo en cifras, sino también en lo que das a los demás y en lo que te permites a ti.',
      ],
      love: [
        'Con la luna nueva en tu sector de pareja y Mercurio allí hasta el 13 de enero, las conversaciones a dos cuentan de forma especial. Expresa lo que deseas para el nuevo año, aunque te cueste. Hasta el 7 de enero Venus está en Escorpio, en tu casa del romance y el disfrute: los primeros días del año tienen un tono romántico.',
        'Después Venus pasa a Sagitario, tu sector del trabajo diario. El amor se vuelve más cotidiano, pero no menos valioso: los pequeños gestos, las rutinas compartidas y el apoyo mutuo pesan ahora más que las grandes declaraciones.',
        'De fondo, Urano retrocede por Géminis, tu casa 12. A veces aparecen emociones que todavía no sabes nombrar. Dales tiempo antes de explicárselas a la otra persona; a menudo solo con perspectiva se entiende lo que querían decirte.',
      ],
      career: [
        'Saturno sigue todo el mes en Aries, en tu casa de la carrera. Te pregunta qué responsabilidad quieres asumir de verdad. Cuando Marte se vuelve retrógrado el 10 de enero en tu sector de la comunicación, correos, acuerdos y negociaciones pueden ir más lentos. Relee los contratos dos veces y deja margen en tu agenda.',
        'En lo económico, la luna llena del 22 de enero es un momento de balance. ¿Qué has ganado en los últimos meses y en qué lo has gastado? Una mirada clara te ayuda mucho más que la preocupación.',
      ],
      wellbeing: [
        'Mercurio el 13 de enero y el Sol el 20 de enero entran en tu casa 8, la de las transformaciones y las emociones profundas. En la segunda quincena quizá necesites más tiempo para ti, para digerir lo que te remueve. Un diario, un paseo junto al agua o una conversación de confianza pueden ayudarte a volver a tu centro.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Luna nueva en Capricornio', text: 'La luna nueva en tu sector de pareja: ¿qué esperas de las personas que caminan a tu lado?' },
        { date: '2027-01-10', title: 'Marte inicia su retrogradación', text: 'Los trámites y trayectos del día a día pueden alargarse. La paciencia te ahorra disgustos.' },
        { date: '2027-01-21', title: 'La Luna en tu signo', text: 'Un día en el que puedes confiar en lo que sientes. Escucha a tu intuición.' },
        { date: '2027-01-22', title: 'Luna llena en Leo', text: 'Balance en tu casa del dinero: ¿qué tiene de verdad valor para ti?' },
      ],
    },
    leo: {
      description:
        'Horóscopo de Leo enero 2027: luna llena en tu signo el 22 de enero, Júpiter retrógrado, Venus en tu sector del romance. Amor, trabajo, dinero y días clave.',
      teaser: 'La luna llena del 22 de enero se forma en tu propio signo, y Venus llena de luz tu vida amorosa.',
      overview: [
        'Este enero te pertenece de una forma especial: el 22 de enero la luna llena se forma en tu propio signo. Júpiter, el planeta de la expansión, también está en Leo y retrógrado desde mediados de diciembre. El mes se convierte así en un tiempo para mirarte a ti. ¿Cómo te has mostrado en el último año, y cómo quieres que te vean a partir de ahora?',
        'A partir del 20 de enero el Sol pasa a Acuario, tu signo opuesto. El foco se desplaza hacia los demás: pareja, socios, clientes. La luna llena une ambos polos y te pregunta cuánto espacio ocupas y cuánto dejas a quienes te rodean.',
      ],
      love: [
        'El 7 de enero Venus entra en Sagitario, en tu casa del coqueteo, el juego y los amores. Para un signo de fuego como tú es una de las configuraciones más bonitas del invierno. El romanticismo, las risas y los planes improvisados encuentran su sitio. Si no tienes pareja, puedes dejarte ver sin necesidad de definirlo todo de entrada.',
        'Desde el 13 de enero Mercurio está en tu sector de pareja. Hablar de un futuro en común, o de esas pequeñas costumbres del otro que te molestan, se vuelve más sencillo. Escucha con el mismo cuidado con el que hablas.',
      ],
      career: [
        'La luna nueva del 7 de enero cae en tu casa del trabajo diario y la organización. No es un comienzo glamuroso, pero sí útil: ¿qué rutinas te ayudan y cuáles te frenan? Pequeñas mejoras pueden sostener todo el año.',
        'Marte se vuelve retrógrado el 10 de enero en tu sector del dinero. Las compras grandes o una negociación de sueldo piden más preparación de lo normal. Revisa tus gastos con lucidez y no te dejes llevar por la impaciencia.',
        'Desde el 20 de enero, con el Sol en tu sector de las alianzas, las colaboraciones se benefician de tu apertura. Una conversación de igual a igual con una socia o un cliente puede mover más que una iniciativa en solitario. Saturno en Aries, en tu casa de los estudios, te anima a aprender a fondo en lugar de deprisa.',
      ],
      wellbeing: [
        'Una luna llena en el propio signo puede remover mucho. Alrededor del 22 de enero quizá te sientas más sensible, o al contrario, desbordante de energía. Regálate esos días momentos en los que no tengas que brillar. También Leo necesita descanso para conservar su calidez.',
        'Hasta el 7 de enero Venus está en Escorpio, en tu casa del hogar. Los primeros días del año son ideales para embellecer tu espacio y recargar fuerzas antes de que el mes se anime.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Venus entra en Sagitario', text: 'Venus en un signo de fuego: el coqueteo, el juego y el romanticismo reciben un impulso fresco.' },
        { date: '2027-01-10', title: 'Marte inicia su retrogradación', text: 'Los asuntos de dinero piden paciencia. Aplaza los gastos grandes si tienes dudas.' },
        { date: '2027-01-20', title: 'El Sol entra en Acuario', text: 'Tu signo opuesto está iluminado. Durante cuatro semanas las relaciones ocupan el centro.' },
        { date: '2027-01-22', title: 'Luna llena en Leo', text: 'La luna llena en tu signo: un momento para celebrar lo que has logrado y soltar lo que te empequeñece.' },
      ],
    },
    virgo: {
      description:
        'Horóscopo de Virgo enero 2027: Marte se vuelve retrógrado en tu signo el 10 de enero y luna nueva en tu sector del amor. Amor, trabajo y días clave.',
      teaser: 'Marte se vuelve retrógrado en tu signo el 10 de enero y te invita a encontrar tu propio ritmo.',
      overview: [
        'Marte está en tu signo desde finales de noviembre, y el 10 de enero se detiene a 10° de Virgo para retroceder después. Para ti es el gran punto de inflexión del mes. La energía que hasta ahora salía hacia fuera se vuelve hacia dentro. Quizá notas que proyectos que empezaste con mucho impulso necesitan una revisión.',
        'Al mismo tiempo, la luna nueva del 7 de enero en Capricornio, un signo de tierra como el tuyo, te regala un comienzo cálido en tu casa de la alegría, la creatividad y el amor. Un bonito contraste: mientras Marte te frena, la luna nueva te anima a permitirte algo que simplemente te haga feliz.',
      ],
      love: [
        'Con la luna nueva en tu sector del corazón, enero puede resultar más romántico de lo que imaginas. Mercurio, tu regente, también está allí hasta el 13 de enero: palabras cariñosas, una carta o un elogio sincero pueden lograr mucho. Desde el 7 de enero Venus está en Sagitario, en tu casa del hogar; las noches en casa en buena compañía ganan importancia.',
        'Marte retrógrado en tu signo puede volverte más impaciente, también con quienes quieres. Si te sorprendes respondiendo con brusquedad, pregúntate si el enfado va de verdad dirigido a la otra persona.',
      ],
      career: [
        'Mercurio entra el 13 de enero en tu sector del trabajo y el Sol lo sigue el 20 de enero. Puedes mejorar métodos, ordenar listas y simplificar procesos: es tu terreno. Solo cuida de no perderte en los detalles, ya que Marte te hace ir más despacio de por sí.',
        'Urano sigue todo el mes retrógrado en Géminis, en tu casa de la carrera. Los cambios profesionales que se venían anunciando necesitan todavía algo de tiempo. Con el dinero, el mes pide rigor, no experimentos.',
        'Saturno permanece todo enero en Aries, en tu casa 8, la del dinero compartido y los compromisos. Si quieres poner orden en contratos, seguros o gastos comunes, empieza por una visión general hecha con calma. Con cifras claras, después te resultará más fácil decidir.',
      ],
      wellbeing: [
        'La luna llena del 22 de enero cae en tu casa 12, la del retiro y la introspección. Junto con Marte retrógrado en tu signo, todo apunta a programar pausas este mes. Regálate ratos tranquilos, sin pantallas ni listas de tareas. Descansar no es un lujo, sino parte de tu plan.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Luna nueva en Capricornio', text: 'Un nuevo comienzo para la alegría y la creatividad. ¿Qué te gustaría volver a hacer solo por el gusto de hacerlo?' },
        { date: '2027-01-10', title: 'Marte se vuelve retrógrado en tu signo', text: 'Tu ritmo cambia. Detecta qué proyectos piden revisión en lugar de velocidad.' },
        { date: '2027-01-13', title: 'Mercurio entra en Acuario', text: 'Tu regente en tu sector del trabajo: poner orden te resulta fácil.' },
        { date: '2027-01-22', title: 'Luna llena en Leo', text: 'Un día para la calma y la introspección. Lo que sueltas deja espacio libre.' },
        { date: '2027-01-25', title: 'La Luna en tu signo', text: 'Ves con más claridad lo que te importa. Un buen día para hacer balance personal.' },
      ],
    },
    libra: {
      description:
        'Horóscopo de Libra enero 2027: luna nueva en el hogar, Saturno en tu sector de pareja, Sol en tu casa del amor desde el 20. Amor, trabajo y días clave.',
      teaser: 'Enero empieza en casa y termina con más ligereza, cuando el Sol entra en tu sector del corazón el 20 de enero.',
      overview: [
        'La luna nueva en Capricornio del 7 de enero cae en tu casa del hogar, la familia y las raíces. Buscas un suelo firme para el año que empieza. Quizá te apetece reorganizar tu casa, aclarar viejos asuntos familiares o simplemente pasar más tiempo en el lugar donde te sientes a salvo.',
        'A partir de mediados de mes todo se aligera. Mercurio el 13 de enero y el Sol el 20 de enero entran en Acuario, un signo de aire como el tuyo, en tu casa de la alegría, el amor y la creatividad. La segunda quincena te trae más ganas de juego, de encuentros y de todo lo que hace latir el corazón con más ligereza.',
      ],
      love: [
        'Saturno permanece todo el mes en Aries, tu signo opuesto. En la pareja la pregunta es el compromiso: ¿qué estás dispuesto a sostener junto al otro? Puede sonar serio, pero así nace la confianza. A partir del 20 de enero el Sol en tu sector del corazón devuelve calidez y espontaneidad.',
        'Venus, tu regente, entra el 7 de enero en Sagitario, en tu casa de la comunicación. Coqueteos por mensaje, conversaciones largas y pequeñas escapadas pueden crear mucha complicidad.',
      ],
      career: [
        'Hasta el 7 de enero Venus está en Escorpio, en tu sector del dinero y la autoestima. Buen momento para mirar a dónde va tu dinero y si eso encaja con tus valores. Después la conversación toma el mando: con Venus en Sagitario negociar con amabilidad y convicción te sale de forma natural.',
        'La luna llena del 22 de enero en Leo ilumina tu casa de las redes y las amistades, donde Júpiter está retrógrado. Un contacto antiguo puede volver a ser importante. Cuida tus relaciones sin esperar nada a cambio de inmediato.',
        'Urano retrógrado en Géminis recorre tu casa de los estudios y la visión del mundo. Un proyecto que te ronda desde hace tiempo necesita madurar un poco más.',
      ],
      wellbeing: [
        'Marte retrocede desde el 10 de enero por tu casa 12, la del retiro. Quizá sientas una inquietud interior sin causa clara. Moverte al aire libre, una noche tranquila o una conversación con alguien de confianza pueden aflojarla. No siempre tienes que equilibrarlo todo.',
        'Con el Sol en Acuario desde el 20 de enero vuelven las ganas de cultura, música y cosas bonitas. Un concierto, una tarde de museo o un proyecto creativo pueden darte justo la ligereza que quizá te faltó a principios de mes.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Luna nueva en Capricornio', text: 'La luna nueva en tu casa del hogar. ¿Qué necesitas para sentirte protegido este año?' },
        { date: '2027-01-13', title: 'Mercurio entra en Acuario', text: 'Las ideas creativas y las conversaciones juguetonas tienen el viento a favor.' },
        { date: '2027-01-20', title: 'El Sol entra en Acuario', text: 'Empiezan cuatro semanas de ligereza en el amor y en el tiempo libre.' },
        { date: '2027-01-22', title: 'Luna llena en Leo', text: 'Las amistades están bajo los focos. ¿Quién está ahí para ti, y para quién estás tú?' },
        { date: '2027-01-27', title: 'La Luna en tu signo', text: 'Un día para la belleza y la armonía. Concédete aquello que te devuelve el equilibrio.' },
      ],
    },
    scorpio: {
      description:
        'Horóscopo de Escorpio enero 2027: Venus deja tu signo, luna llena y Júpiter en tu casa 10, cuarto menguante el 29 de enero. Amor, trabajo y dinero.',
      teaser: 'Venus se despide de tu signo el 7 de enero, y la luna llena en Leo pone tu carrera bajo los focos.',
      overview: [
        'Empiezas el año con Venus en tu signo. Hasta el 7 de enero actúa como una luz cálida: atraes, y los demás buscan tu cercanía. Después pasa a Sagitario, a tu casa del dinero y la autoestima. La mirada se desplaza de tu magnetismo a una pregunta: cuánto vales y qué tiene valor para ti.',
        'El 22 de enero la luna llena se forma en Leo, en tu casa 10, donde Júpiter está retrógrado desde mediados de diciembre. Un proyecto o un papel puede llegar a su punto culminante, o pedir una evaluación honesta. El 29 de enero el cuarto menguante en tu signo te invita a hacer balance.',
      ],
      love: [
        'Los primeros días de enero son especialmente tiernos para ti. Venus en tu signo refuerza tu profundidad y tu capacidad de intimidad. Si quieres decir algo importante, mejor antes del 7 de enero. Después el amor se vuelve más práctico: con Venus en tu sector del dinero, el cariño se demuestra con hechos, compartiendo y cuidando el uno del otro.',
        'Mercurio desde el 13 de enero y el Sol desde el 20 de enero se instalan en tu casa del hogar y la familia. Las conversaciones sobre la convivencia, los orígenes o los planes para la casa ganan peso.',
      ],
      career: [
        'La luna llena del 22 de enero es tu gran momento profesional del mes. Lo que has construido en los últimos seis meses se hace visible, con sus logros y sus zonas grises. Con Júpiter retrógrado conviene mirar atrás: ¿qué objetivos siguen siendo tuyos? Saturno en Aries te pide más estructura en tu día a día laboral.',
        'Marte, uno de tus dos regentes, se vuelve retrógrado el 10 de enero en tu casa de las redes. Los proyectos en equipo pueden atascarse. Aclara quién hace qué antes de que los malentendidos echen raíces. Con el dinero, Venus en Sagitario favorece decisiones generosas pero meditadas.',
      ],
      wellbeing: [
        'La luna nueva del 7 de enero cae en tu casa de la comunicación y los desplazamientos cortos. Pequeños cambios en tu rutina, una ruta nueva para pasear o un libro que te desafíe pueden darte energía fresca. Si a final de mes las emociones se intensifican, tómate tiempo para ordenarlas en lugar de reprimirlas.',
        'Urano retrocede en Géminis, por tu casa 8. Viejas cuestiones de confianza y control pueden reaparecer en voz baja. No tienes que resolverlas ya; basta con reconocerlas con honestidad.',
      ],
      keyDays: [
        { date: '2027-01-02', title: 'La Luna en tu signo', text: 'La Luna y Venus están las dos contigo. Un día precioso para la ternura y las conversaciones profundas.' },
        { date: '2027-01-07', title: 'Venus entra en Sagitario', text: 'Venus deja tu signo. Ahora toca hablar de autoestima y de lo que de verdad te importa.' },
        { date: '2027-01-22', title: 'Luna llena en Leo', text: 'Tu carrera bajo los focos: celebra lo que ha salido bien y nombra lo que debe cambiar.' },
        { date: '2027-01-29', title: 'Cuarto menguante en Escorpio', text: 'La Luna en tu signo: suelta lo que no quieres llevar contigo al nuevo año.' },
      ],
    },
    sagittarius: {
      description:
        'Horóscopo de Sagitario enero 2027: Venus en tu signo desde el 7 de enero, luna nueva en tu casa del dinero, Marte retrógrado en el trabajo. Amor y días clave.',
      teaser: 'Venus entra en tu signo el 7 de enero y te vuelve especialmente magnético durante unas semanas.',
      overview: [
        'El 7 de enero Venus entra en tu signo y se queda hasta principios de febrero. Todo un regalo para empezar el año: transmites calidez, apertura y ganas de vivir, y los demás lo perciben. Esa misma noche se forma la luna nueva en Capricornio, en tu casa del dinero, los bienes y la autoestima. Enero une así tu atractivo con una pregunta: ¿qué es lo que de verdad te sostiene?',
        'Tu regente, Júpiter, sigue retrógrado todo el mes en Leo, en tu casa de los viajes, los estudios y la visión del mundo. La luna llena del 22 de enero también cae allí. Quizá vuelvas a pensar en un viaje que planeas desde hace tiempo, o en una convicción que ha cambiado.',
      ],
      love: [
        'Con Venus en tu signo, enero es tu mes para el amor. Puedes mostrar lo que sientes sin interpretar un papel. En pareja aportas aire fresco y humor. Sin pareja, deja que la curiosidad mande y acepta invitaciones, aunque sean poco habituales. Los días anteriores al 7 de enero, mientras Venus sigue en Escorpio, tu casa 12, son más bien tranquilos e íntimos, quizá con un sentimiento que todavía guardas para ti.',
        'Urano permanece todo el mes retrógrado en Géminis, tu signo opuesto. Las relaciones que han cambiado mucho últimamente necesitan tiempo para encontrar su nueva forma. Deja espacio a lo que aún se está definiendo.',
      ],
      career: [
        'Marte se vuelve retrógrado el 10 de enero en tu casa de la carrera. Los proyectos pueden retrasarse y las decisiones de arriba hacerse esperar. Es frustrante cuando quieres avanzar. Aprovecha este tiempo para cerrar bien lo que quedó a medias y reforzar tu posición.',
        'La luna nueva en Capricornio te invita a organizar tus finanzas para el año. Desde el 13 de enero Mercurio está en tu sector de la comunicación, y las negociaciones o peticiones fluyen mejor. Aun así, revisa los números antes de decir que sí.',
        'A partir del 20 de enero también el Sol está en Acuario, en tu casa de los intercambios. Los trámites cortos, las llamadas y los encuentros improvisados rinden más que las reuniones largas. Apunta tus ideas antes de que se pierdan en la rutina.',
      ],
      wellbeing: [
        'Saturno sigue todo el mes en Aries, en tu casa de la alegría y la creatividad. Puede que ahora la diversión se parezca un poco a una obligación. Permítete aficiones sin presión por rendir. Una actividad física que te guste y tiempo al aire libre te ayudan a mantener vivo tu fuego interior. El 31 de enero la Luna vuelve a tu signo: un bonito cierre para el mes.',
      ],
      keyDays: [
        { date: '2027-01-04', title: 'La Luna en tu signo', text: 'Un buen día para hacer planes e ilusionarte con el año que empieza.' },
        { date: '2027-01-07', title: 'Venus entra en Sagitario', text: 'Venus en tu signo: tu encanto tiene el viento a favor durante unas semanas.' },
        { date: '2027-01-10', title: 'Marte inicia su retrogradación', text: 'En el trabajo toca pulir más que lanzarse hacia delante.' },
        { date: '2027-01-22', title: 'Luna llena en Leo', text: 'Ganas de viajar e ideas nuevas: ¿qué te gustaría aprender o descubrir este año?' },
      ],
    },
    capricorn: {
      description:
        'Horóscopo de Capricornio enero 2027: luna nueva en tu signo el 7 de enero, Mercurio y Sol en tu casa del dinero. Amor, trabajo, dinero y días clave.',
      teaser: 'La luna nueva del 7 de enero se forma en tu propio signo: tu Año Nuevo personal.',
      overview: [
        'Para ti el año empieza dos veces: con el calendario y con la luna nueva del 7 de enero en tu propio signo. El Sol sigue contigo hasta el 20 de enero y Mercurio hasta el 13 de enero. Es tu Año Nuevo personal. ¿Qué intención quieres llevar a este año, y en qué notarás que le sigues siendo fiel?',
        'Después el centro de gravedad se desplaza a tu casa del dinero y la autoestima. Mercurio el 13 de enero y el Sol el 20 de enero entran en Acuario. La segunda mitad del mes es buena para ordenar tus finanzas, revisar tus tarifas o tomar conciencia de lo que vale tu trabajo.',
      ],
      love: [
        'Hasta el 7 de enero Venus está en Escorpio, en tu casa de las amistades. Una amistad puede volverse más cercana, o te das cuenta de lo mucho que te importa tu círculo. Después Venus pasa a Sagitario, tu casa 12: el amor se vuelve más discreto, más íntimo, quizá algo secreto. No todo tiene que hacerse público enseguida.',
        'La luna llena del 22 de enero cae en tu casa de la confianza y los vínculos profundos. Hablar de sentimientos que sueles mantener bajo control puede resultar liberador.',
      ],
      career: [
        'Con la luna nueva en tu signo tienes mucha fuerza para dar forma a tu año. Fíjate metas que se parezcan a ti, no a lo que los demás esperan. Marte se vuelve retrógrado el 10 de enero en tu casa de los estudios y los viajes. Cursos, planes de estudio o viajes de trabajo pueden aplazarse. Pregúntate si de verdad te sirven antes de invertir en ellos tiempo y dinero.',
        'En lo económico, la segunda quincena es favorable. Con Mercurio en Acuario desde el 13 de enero puedes plantear bien una conversación sobre honorarios o sueldo, siempre que conozcas tus cifras. Y la luna llena del 22 de enero muestra dónde el dinero compartido necesita acuerdos claros.',
      ],
      wellbeing: [
        'Tu regente, Saturno, sigue todo el mes en Aries, en tu casa del hogar y la familia. Quizá cargas allí con muchas responsabilidades. Procura que tu refugio siga siéndolo de verdad. Una hora fija para desconectar y tiempo sin obligaciones te ayudan a dosificar tus fuerzas.',
        'Urano, retrógrado en Géminis, toca tu casa de la rutina y los hábitos. Puedes revisar con calma las costumbres que cambiaste el año pasado: ¿qué ha funcionado y qué fue solo un intento?',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Luna nueva en Capricornio', text: 'La luna nueva en tu signo: escribe tu intención para el año con tus propias palabras.' },
        { date: '2027-01-10', title: 'Marte inicia su retrogradación', text: 'Formación y viajes piden revisión. Mejor comprobar que reservar.' },
        { date: '2027-01-13', title: 'Mercurio entra en Acuario', text: 'Los temas de dinero pasan al primer plano. Buen momento para una conversación clara sobre cifras.' },
        { date: '2027-01-20', title: 'El Sol entra en Acuario', text: 'El Sol deja tu signo. Ahora se trata de lo que quieres construir.' },
        { date: '2027-01-22', title: 'Luna llena en Leo', text: 'Emociones profundas y confianza bajo la luz. Deja salir lo que normalmente guardas bajo llave.' },
      ],
    },
    aquarius: {
      description:
        'Horóscopo de Acuario enero 2027: Mercurio desde el 13 y el Sol desde el 20 de enero en tu signo, luna llena en tu sector de pareja. Amor y días clave.',
      teaser: 'Mercurio llega a tu signo el 13 de enero y el Sol el 20 de enero: empieza tu temporada.',
      overview: [
        'Para ti enero tiene dos mitades. Hasta mediados de mes el Sol y Mercurio están en Capricornio, en tu casa del retiro y la introspección, y la luna nueva del 7 de enero también cae allí. Es un tiempo silencioso para reunir fuerzas, despedirte de lo viejo y sintonizar por dentro con el nuevo año.',
        'Luego el ambiente da la vuelta. Mercurio entra en tu signo el 13 de enero y el Sol lo sigue el 20 de enero. Tus ideas suben de volumen y tu presencia se vuelve más nítida. Plutón ya está en tu signo y hace el proceso más profundo: no se trata solo de mostrarte, sino también de transformarte.',
      ],
      love: [
        'Venus entra en Sagitario el 7 de enero, en tu casa de las amistades y las redes. Los contactos nuevos surgen con facilidad, y un encuentro en grupo puede convertirse en algo más personal. La luna llena del 22 de enero se forma en Leo, tu signo opuesto, donde Júpiter está retrógrado. Tus relaciones están bajo la luz: ¿qué das, qué recibes, y es justo para los dos?',
        'Si tienes pareja, puede volver un tema antiguo. Es la ocasión de resolverlo de otra manera esta vez.',
      ],
      career: [
        'Hasta el 7 de enero Venus está en Escorpio, en tu casa de la carrera. El encanto y la diplomacia te ayudan en los primeros días del año. Desde el 13 de enero Mercurio está en tu signo: puedes presentar ideas, proponer proyectos y defender lo que te importa.',
        'Marte se vuelve retrógrado el 10 de enero en tu casa 8, la del dinero compartido y los compromisos. Contratos, créditos o gastos a medias merecen una atención especial. Revisa los detalles con calma en lugar de firmar con prisas.',
        'Saturno permanece todo el mes en Aries, en tu casa de la comunicación y el aprendizaje. Lo que dices tiene peso. Elige bien tus palabras, sobre todo en correos y mensajes, y date tiempo para profundizar en una habilidad que llevas mucho tiempo queriendo cultivar.',
      ],
      wellbeing: [
        'La luna nueva en tu casa 12 te invita a empezar el año sin prisas. Dormir, el silencio y el tiempo para ti no son una debilidad en la primera quincena, sino una preparación. A partir del 20 de enero vuelve la energía. Úsala para algo que de verdad te entusiasme.',
        'Urano, tu regente moderno, retrocede en Géminis, por tu casa de la alegría y la creatividad. Proyectos que quedaron en un cajón pueden volver a apetecerte si los retomas sin presión.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Luna nueva en Capricornio', text: 'Un nuevo comienzo en voz baja: ¿qué quieres dejar atrás antes de que empiece tu temporada?' },
        { date: '2027-01-09', title: 'La Luna en tu signo', text: 'Un día para tus propias ideas. Anota lo que se te ocurra.' },
        { date: '2027-01-13', title: 'Mercurio entra en Acuario', text: 'Mercurio en tu signo: los pensamientos se aclaran y las palabras dan en el blanco.' },
        { date: '2027-01-20', title: 'El Sol entra en Acuario', text: 'Empieza tu temporada. Es hora de mostrarte tal como eres.' },
        { date: '2027-01-22', title: 'Luna llena en Leo', text: 'Tu signo opuesto está iluminado. Tus relaciones piden respuestas sinceras.' },
      ],
    },
    pisces: {
      description:
        'Horóscopo de Piscis enero 2027: Venus en tu casa de la carrera desde el 7 de enero, Marte retrógrado en tu signo opuesto. Amor, trabajo y días clave.',
      teaser: 'Venus aporta encanto a tu carrera desde el 7 de enero, mientras Marte en tu signo opuesto pone a prueba tus relaciones.',
      overview: [
        'La luna nueva del 7 de enero cae en tu casa de las amistades, la vida en grupo y los planes de futuro. ¿De qué personas quieres rodearte este año? ¿Qué grupo encaja contigo? La luna nueva en Capricornio te ofrece para ello una mirada sobria pero amable.',
        'Ese mismo día Venus entra en Sagitario, en tu casa de la carrera, y se queda allí hasta principios de febrero. A partir del 20 de enero el Sol pasa a Acuario, tu casa 12: justo antes de tu propia temporada, el mes se vuelve más tranquilo y reflexivo.',
      ],
      love: [
        'Marte se vuelve retrógrado el 10 de enero en Virgo, tu signo opuesto. En las relaciones puede traer roces; quizá regresen viejos conflictos. En lugar de encerrarte, puedes decir con calma lo que necesitas. Marte retrógrado es una oportunidad para reconocer patrones, no un veredicto sobre tu relación.',
        'Hasta el 7 de enero Venus está en Escorpio, un signo de agua como el tuyo, en tu casa de los grandes horizontes. Los primeros días del año pueden ser románticos y profundos, quizá junto a alguien que te regala otra forma de mirar el mundo.',
        'Desde el 13 de enero Mercurio está en tu casa 12. Algunos sentimientos se escriben con más facilidad de la que se dicen. Una carta o un mensaje largo pueden mostrar lo que llevas en el corazón.',
      ],
      career: [
        'Con Venus en tu casa de la carrera desde el 7 de enero, en el trabajo resultas simpático y convincente. Un buen mes para cuidar la relación con colegas, clientes o superiores. La luna llena del 22 de enero cae en tu sector del trabajo diario, donde Júpiter está retrógrado. Quizá notas que algunas formas de hacer las cosas te cuestan más energía de la que deberían.',
        'En cuanto al dinero, Saturno y Neptuno siguen todo el mes en Aries, en tu casa de los bienes y los ingresos. Eso pide claridad y orden. Confundir deseos con realidades te ayuda menos que repasar tus cuentas con honestidad.',
      ],
      wellbeing: [
        'Desde el 13 de enero con Mercurio y desde el 20 de enero con el Sol se activa tu casa 12. Necesitas más descanso de lo habitual, y está muy bien así. Música, agua, horas creativas o simplemente tiempo sin compromisos te ayudan a prepararte para tu temporada. Como signo de agua, a menudo captas con fuerza el ánimo de los demás; este mes procura no sentirte responsable de todo lo que ocurre a tu alrededor.',
        'Urano retrocede en Géminis, en tu casa del hogar y la familia. Si te preocupan cambios en casa, deja que las decisiones maduren antes de vincularlas a otros planes.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Venus entra en Sagitario', text: 'Venus en tu casa de la carrera: la amabilidad abre puertas.' },
        { date: '2027-01-10', title: 'Marte inicia su retrogradación', text: 'Marte en tu signo opuesto: viejos temas de pareja piden ser mirados.' },
        { date: '2027-01-12', title: 'La Luna en tu signo', text: 'Un día en el que puedes confiar en tu intuición.' },
        { date: '2027-01-20', title: 'El Sol entra en Acuario', text: 'Empiezan cuatro semanas de retiro. Regálate silencio antes de que llegue tu temporada.' },
        { date: '2027-01-22', title: 'Luna llena en Leo', text: 'Tu día a día laboral está iluminado. ¿Qué puedes simplificar?' },
      ],
    },
  },
}
