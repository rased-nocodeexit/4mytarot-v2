/**
 * Horóscopo 2027, Spanish. Written natively for Spanish-speaking readers (Spain and Latin
 * America, neutral international Spanish, informal "tú", no "vosotros", never "usted") from the
 * same computed sky, the same dates and the same per-sign reading as the German edition
 * (de-2027.ts), not translated word for word. Every dated statement below follows from the
 * computed sky of 2027 (src/features/astro/yearly/transits.ts, Zurich time) and is checked in
 * src/features/astro/yearly/content.test.ts:
 *   Jupiter in Leo until 26 July, then in Virgo; retrograde until 13 April
 *   Saturn in Aries all year; retrograde 9 August – 24 December
 *   Mercury retrograde 9 February – 3 March (Pisces → Aquarius), 10 June – 4 July
 *     (Cancer → Gemini), 7 – 28 October (Scorpio → Libra); Venus never retrograde in 2027
 *   Mars retrograde 10 January – 1 April (Virgo → Leo); in Leo 21 February – 14 May
 *   Eclipses: 6 February annular (Aquarius), 21 February penumbral (Virgo),
 *     18 July penumbral (Capricorn), 2 August total (Leo), 17 August penumbral (Aquarius)
 * Houses ("casa 5, la del amor y el juego") are whole-sign "solar houses" counted from the sun
 * sign, as in German and in the Spanish monthly horoscope.
 *
 * Editorial line: astrology as a mirror for reflection. No predictions of events, no health,
 * money or legal advice; "puede", "te invita a", never "pasará".
 */
import type { YearlyTexts } from '../yearlyHoroscopeContent'

export const ES_2027: YearlyTexts = {
  year: 2027,
  published: new Date('2026-12-14T00:00:00Z'),
  modified: new Date('2026-12-14T00:00:00Z'),
  hubIntro:
    '¿Cómo se presenta 2027 para tu signo? Aquí encontrarás, para los 12 signos del zodiaco, una mirada al amor, al trabajo y al dinero, a la primera y a la segunda mitad del año y a los periodos que más cuentan. Las fechas están calculadas astronómicamente; la interpretación es una invitación a reflexionar, no una predicción.',
  hubOverview: [
    'Tres grandes líneas dibujan el cielo de 2027. Júpiter, el planeta de la expansión, recorre Leo hasta el 26 de julio y después entra en Virgo: la primera mitad del año invita a mostrarse; la segunda, a terminar con esmero lo que se ha empezado. Saturno permanece todo el año en Aries y le pregunta a cada signo, a su manera, de qué quiere hacerse responsable.',
    'Los eclipses de 2027 caen sobre todo en el eje Leo–Acuario, con el eclipse anular de Sol del 6 de febrero y el eclipse total de Sol del 2 de agosto como momentos culminantes. Para Leo y Acuario es un año para hacer balance de dónde están; para Tauro y Escorpio, los eclipses tocan la carrera y el hogar.',
    'Mercurio se vuelve retrógrado tres veces, y Marte lo está al comienzo del año, hasta el 1 de abril. Venus, en cambio, avanza en directo los doce meses: los sentimientos y las relaciones se libran de las conocidas «marchas atrás». Que estas líneas te toquen más o menos depende de la casa de tu horóscopo en la que caen, y eso lo explica cada página de signo por separado.',
  ],
  signs: {
    aries: {
      description:
        'Horóscopo Aries 2027: Saturno en tu signo todo el año. Amor, trabajo y dinero, las dos mitades del año y las fechas clave, calculadas.',
      summary: [
        'En 2027 Saturno pasa el año entero en tu signo, y eso lo convierte en un año para construir sobre tus propios cimientos.',
        'Hasta finales de julio, Júpiter en Leo pone ligereza en el amor, el juego y los proyectos creativos.',
        'Después el tono se vuelve más práctico: desde el 26 de julio el foco está en tu día a día laboral y en los hábitos que te sostienen.',
      ],
      love: [
        'En el amor, la primera mitad del año es la más amable. Júpiter recorre hasta el 26 de julio tu casa 5, la del enamoramiento, el coqueteo y la alegría, y desde el 13 de abril, cuando retoma la marcha directa, suele resultarte más fácil mostrar tu cariño abiertamente. El tramo más bonito llega entre el 20 de abril y el 14 de mayo, mientras Venus cruza tu propio signo: buen momento para dejarte ver tal como eres, y no como crees que deberías ser.',
        'Saturno en tu signo da a tus relaciones un tono más serio. Quizá notes que las medias tintas ya no te bastan y que quieres saber a qué atenerte. Eso puede dar hondura a una pareja si te sientas con la otra persona a hablar de lo que cada uno puede sostener. En otoño, del 7 al 28 de octubre, Mercurio retrógrado entra en tu casa 7, la de la pareja, y los malentendidos se vuelven más probables de lo habitual. Antes de enfadarte, pregunta una vez más.',
      ],
      career: [
        'En lo profesional, 2027 no es año de atajos. Saturno premia lo que construyes paso a paso y te enseña dónde has abarcado más de la cuenta. Al principio del año Marte, tu regente, está retrógrado del 10 de enero al 1 de abril: los proyectos se atascan con más facilidad y la impaciencia te cuesta más energía de lo normal. Aprovecha esas semanas para cerrar lo que quedó a medias, en lugar de poner en marcha cosas nuevas.',
        'Desde el 26 de julio Júpiter ocupa tu casa 6, la del trabajo y la rutina diaria. Eso favorece una mejor organización, tareas nuevas o un entorno en el que puedas aportar más. El eclipse penumbral de Luna del 18 de julio cae en tu casa 10, la de la carrera y la reputación: un momento para hacer balance con honestidad sobre hacia dónde quieres ir. Con el dinero, Saturno pide visión de conjunto antes que riesgo; este año, un presupuesto claro puede darte más libertad que una ganancia rápida.',
      ],
      firstHalf: [
        'El año arranca con el freno echado. Marte está retrógrado y Mercurio retrocede del 9 de febrero al 3 de marzo por tu casa 12, la del retiro. Concédete en esas semanas más descanso del que acostumbras. Desde abril el nudo se afloja: Marte retoma la marcha directa el 1 de abril, Júpiter el 13 de abril, y a partir del 20 de abril Venus entra en tu signo. La primavera es tu tramo más fuerte.',
        'Del 10 de junio al 4 de julio Mercurio retrógrado se vuelve hacia la familia y el hogar. Pueden resurgir viejas conversaciones con los tuyos, y son una oportunidad para aclarar las cosas si escuchas antes de responder.',
      ],
      secondHalf: [
        'Con el paso de Júpiter a Virgo el 26 de julio, tu atención se desplaza del placer al trabajo. Desde el 9 de agosto y hasta el 24 de diciembre, Saturno retrocede en tu signo. Es tiempo de comprobar si los compromisos que asumiste en primavera todavía encajan contigo.',
        'Octubre, con Mercurio retrógrado, pone a prueba relaciones y acuerdos. Al cerrar el año, cuando Saturno vuelve a avanzar, sueles ver con más claridad por qué quieres apostar en 2028.',
      ],
    },
    taurus: {
      description:
        'Horóscopo Tauro 2027: los eclipses mueven carrera y hogar, y Venus llega a tu signo en mayo. Amor, trabajo, dinero y las fechas clave del año.',
      summary: [
        'En 2027 los eclipses activan en tu carta el eje entre el hogar y la carrera: ¿dónde quieres echar raíces y por qué quieres que te reconozcan?',
        'Hasta finales de julio, Júpiter dirige tu atención hacia la familia, la vivienda y tu seguridad interior.',
        'A partir del 26 de julio el año se vuelve más ligero y juguetón, porque Júpiter pasa a tu casa del amor y la alegría.',
      ],
      love: [
        'Tu año sentimental tiene dos caras. En la primera mitad importa menos el romance que sentirte a salvo: Júpiter ocupa tu casa 4, y muchos Tauro invierten ahora su energía en un hogar compartido o en la familia. Del 14 de mayo al 8 de junio Venus, tu regente, recorre tu signo. Son las semanas en que más calidez transmites y en que te resulta más fácil acercarte a los demás.',
        'Desde el 26 de julio Júpiter pasa a tu casa 5. Eso invita a más juego, más coqueteo y más alegría compartida, tengas pareja o no. Más adelante, del 7 al 28 de octubre, Mercurio retrógrado arranca en tu casa de la pareja. Si vuelven antiguos puntos de fricción, tómalo como la ocasión de hablarlos con más calma que la primera vez.',
      ],
      career: [
        'En lo profesional, dos eclipses marcan el ritmo: el eclipse anular de Sol del 6 de febrero y el eclipse penumbral de Luna del 17 de agosto, ambos en tu casa 10, la de la carrera y la reputación. Son momentos propicios para preguntarte si tu camino sigue siendo el tuyo. Del 9 de febrero al 3 de marzo Mercurio retrocede precisamente hacia esa casa, así que los planes que nazcan en febrero ganan con una segunda lectura en marzo.',
        'En el dinero, Urano sigue en tu casa 2 y mantiene tus ingresos en movimiento. Del 10 de junio al 4 de julio Mercurio retrógrado vuelve a ese terreno: revisa con más atención contratos, suscripciones y gastos antes de firmar nada. Saturno está en tu casa 12, de modo que buena parte de lo que haces en 2027 ocurre entre bastidores. No por eso es en vano.',
      ],
      firstHalf: [
        'Los primeros meses giran en torno al hogar y a tus orígenes. Marte está retrógrado del 10 de enero al 1 de abril y, desde el 21 de febrero, ocupa tu casa 4. Las tensiones familiares o los planes de vivienda pueden alargarse; aquí la paciencia rinde más que la presión.',
        'El eclipse del 6 de febrero pone la carrera sobre la mesa. Desde mediados de mayo, con Venus en tu signo, vuelves a sentirte más tú.',
      ],
      secondHalf: [
        'El eclipse total de Sol del 2 de agosto cae en tu casa del hogar y la familia, apenas una semana después de que Júpiter entre en Virgo. Puede ser un momento para marcar a conciencia un nuevo comienzo en lo privado. Dos semanas más tarde, el 17 de agosto, el eclipse de Luna muestra cómo encaja eso con tus metas profesionales.',
        'Saturno retrocede del 9 de agosto al 24 de diciembre por tu casa del retiro. Reserva pausas en tu agenda a propósito. El otoño se presta a cerrar capítulos antes de que Saturno, en los próximos años, llegue a tu propio signo.',
      ],
    },
    gemini: {
      description:
        'Horóscopo Géminis 2027: Urano en tu signo; Júpiter, primero en la comunicación y luego en el hogar. Amor, trabajo, dinero y las fechas clave.',
      summary: [
        'En 2027 Urano sigue en tu signo y mantiene despierta tu necesidad de libertad y de cambio.',
        'Hasta el 26 de julio Júpiter te respalda en todo lo que tiene que ver con aprender, escribir e intercambiar ideas.',
        'En la segunda mitad del año tu hogar pasa al centro, y las preguntas sobre la familia y las raíces cobran peso.',
      ],
      love: [
        'Venus visita tu signo del 8 de junio al 3 de julio, y en esas mismas semanas cae la retrogradación de Mercurio, tu regente, que el 4 de julio retoma la marcha directa en Géminis. Más que el flirteo rápido, el momento favorece los reencuentros con personas que ya conoces. Una conversación que llevaba tiempo pendiente puede salir bien ahora.',
        'Saturno ocupa en 2027 tu casa de las amistades. Una amistad puede convertirse poco a poco en algo más, y las relaciones estables ganan cuando cultivan un círculo de amigos o un objetivo en común. Urano en tu signo te hace más independiente: di con franqueza cuánto espacio necesitas, en lugar de simplemente tomar distancia. Mientras Mercurio retrocede hacia tu casa 5, la del amor, del 7 al 28 de octubre, es buen momento para reconciliarse y no tanto para decisiones precipitadas.',
      ],
      career: [
        'Júpiter recorre hasta el 26 de julio tu casa 3, la de la comunicación. Cursos, textos, presentaciones y contactos rinden ahora especialmente bien. Saturno, en tu casa de las redes, te muestra en qué contactos puedes confiar a largo plazo. Del 9 de febrero al 3 de marzo Mercurio retrocede por tus casas de la carrera y de los estudios: date tiempo para exámenes, candidaturas y contratos, y lee la letra pequeña dos veces.',
        'En lo económico, la retrogradación que arranca el 10 de junio comienza en tu casa 2. Un gasto decidido sobre la marcha en junio quizá se vea distinto en julio. Desde el 26 de julio Júpiter se activa en tu casa del hogar, y para algunos Géminis eso significa descubrir nuevas posibilidades en el teletrabajo o en un proyecto familiar.',
      ],
      firstHalf: [
        'Marte está retrógrado del 10 de enero al 1 de abril y, hasta el 21 de febrero, permanece en tu casa del hogar. Al comienzo del año puede haber algún que otro roce en casa. El eclipse penumbral de Luna de la madrugada del 21 de febrero cae en ese mismo sector y señala qué parte de tu vida privada necesita cuidados.',
        'Después, la primavera se abre al intercambio, a los viajes cortos y al aprendizaje. En junio Venus y Mercurio retrógrado coinciden en tu signo: un buen momento para reordenarte por dentro.',
      ],
      secondHalf: [
        'Desde el 26 de julio Júpiter está en Virgo, en cuadratura con tu signo. El hogar, la familia o una mudanza pueden ocupar más espacio del que habías previsto, y quizá merezca la pena dárselo.',
        'En octubre Mercurio vuelve a retroceder, esta vez entre tus casas del trabajo y del amor. Saturno está retrógrado del 9 de agosto al 24 de diciembre en tu sector de las amistades. Al cerrar el año distingues mejor qué vínculos se quedan contigo.',
      ],
    },
    cancer: {
      description:
        'Horóscopo Cáncer 2027: Saturno te exige en el trabajo y Júpiter refuerza tu dinero hasta julio. Amor, carrera, los dos semestres y fechas clave.',
      summary: [
        'En 2027 Saturno te pone a prueba en lo profesional: todo el año forma una cuadratura con tu signo desde tu casa de las metas y la responsabilidad.',
        'Hasta el 26 de julio Júpiter fortalece tus finanzas y la conciencia de tu propio valor.',
        'Julio se convierte en tu punto de inflexión personal, con Venus en tu signo y un eclipse de Luna en tu casa de la pareja.',
      ],
      love: [
        'El mes clave para tus relaciones es julio. Venus está en tu signo del 3 al 27 de julio, y el 18 de julio un eclipse penumbral de Luna cae en Capricornio, tu signo opuesto. ¿Cuánta cercanía quieres y cuánta das? Esa pregunta puede volverse muy nítida. En pareja es un buen momento para aclarar papeles; sin pareja, para notar qué tipo de persona te hace bien de verdad.',
        'Antes, del 10 de junio al 4 de julio, Mercurio está retrógrado, y empieza en tu propio signo. Alrededor de tu cumpleaños son más probables los malentendidos y los mensajes que llegan tarde: no te los tomes como algo personal. Saturno te deja poco tiempo libre en 2027, así que el amor necesita citas fijas en la agenda para no quedarse al margen. Más tarde, del 7 al 28 de octubre, Mercurio puede devolver a la conversación viejos sentimientos o un amor del pasado.',
      ],
      career: [
        'Saturno ocupa todo el año tu casa 10, la de la carrera y la responsabilidad. Es posible asumir más responsabilidad, pero suele llegar con más trabajo y expectativas más claras. No se trata tanto de ascender deprisa como de construirte una reputación que aguante. Desde el 9 de agosto Saturno retrocede, y hasta el 24 de diciembre revisas qué papel quieres asumir de verdad.',
        'Con el dinero tienes viento a favor en la primera mitad del año: Júpiter está en tu casa 2 hasta el 26 de julio. Marte también pasa por ahí del 21 de febrero al 14 de mayo, retrógrado hasta el 1 de abril, así que conviene vigilar las compras impulsivas y los gastos por frustración. El eclipse total de Sol del 2 de agosto cae igualmente en tu casa del dinero: buen momento para distinguir lo que te da seguridad de lo que solo lo parece.',
      ],
      firstHalf: [
        'Los primeros meses giran en torno a los ingresos, las posesiones y la autoestima. Júpiter está retrógrado hasta el 13 de abril, de modo que lo que preparas suele arrancar con más facilidad a partir de mediados de abril. Del 9 de febrero al 3 de marzo Mercurio retrocede por tus casas de los estudios y del dinero compartido: aprovecha para aclarar las cuentas pendientes que tengas con otras personas.',
        'En junio Mercurio inicia su retrogradación en tu signo. Resérvate en esas semanas, a conciencia, tiempo solo para ti.',
      ],
      secondHalf: [
        'Julio concentra mucho: Venus en tu signo, el eclipse de Luna del 18 de julio y la entrada de Júpiter en Virgo el 26 de julio. A partir de ahí Júpiter ocupa tu casa 3 y apoya el aprendizaje, la escritura y las conversaciones con hermanos o vecinos.',
        'En otoño Saturno retrocede por tu casa de la carrera, y en octubre Mercurio está retrógrado entre tus sectores del amor y del hogar. Al terminar el año vale la pena mirar atrás con calma: ¿qué has construido profesionalmente en 2027?',
      ],
    },
    leo: {
      description:
        'Horóscopo Leo 2027: Júpiter en tu signo hasta julio y eclipse total de Sol en Leo el 2 de agosto. Amor, trabajo, dinero y las fechas clave.',
      summary: [
        'Para ti 2027 es un año especialmente intenso: Júpiter está en tu signo hasta el 26 de julio, y el 2 de agosto se produce un eclipse total de Sol en Leo.',
        'La pregunta es quién quieres ser y con quién quieres recorrer ese camino, porque los eclipses también tocan tu casa de la pareja.',
        'Desde finales de julio el dinero pasa a primer plano, cuando Júpiter entra en tu casa 2.',
      ],
      love: [
        'Tus relaciones viven 2027 a la luz de los eclipses. El eclipse anular de Sol del 6 de febrero y el eclipse penumbral de Luna del 17 de agosto caen en Acuario, tu signo opuesto. Tanto si empiezas algo nuevo como si te comprometes o reordenas una relación, este año notas con más claridad de lo habitual qué necesitas de una pareja. Del 9 de febrero al 3 de marzo Mercurio retrocede hacia tu casa 7, y una conversación sincera en febrero deja allí una huella duradera.',
        'Del 27 de julio al 20 de agosto Venus recorre tu signo, justo en plena temporada del eclipse total. Transmites entonces atractivo y apertura. Lo importante es que enseñes también lo que te hace vulnerable, y no solo lo que te hace parecer fuerte.',
      ],
      career: [
        'Júpiter en tu signo hasta el 26 de julio impulsa todo aquello que te hace visible: un nuevo cargo, un proyecto propio, una aparición en público. Hasta el 13 de abril sigue retrógrado, así que lo que prepares en el primer trimestre puede crecer a partir de la primavera. Marte también está en Leo del 21 de febrero al 14 de mayo, retrógrado hasta el 1 de abril. Puede sentirse como acelerar con el freno de mano puesto: mejor pulir tu plan que forzarlo.',
        'Desde el 26 de julio Júpiter pasa a tu casa 2. Los ingresos, lo que posees y la conciencia de tu propia valía ocupan entonces el primer plano; es un buen momento para hablar de honorarios o de sueldo. Saturno permanece todo el año en tu casa 9, en trígono con tu signo, y apoya la formación, los títulos y los contactos con el extranjero, siempre que seas constante.',
      ],
      firstHalf: [
        'La primera mitad del año es tuya: Júpiter está en tu signo y, desde el 21 de febrero, también Marte. El eclipse del 6 de febrero dirige la mirada hacia tus relaciones. Hasta el 1 de abril Marte todavía te frena; a partir de abril las cosas se ponen en movimiento.',
        'Del 10 de junio al 4 de julio Mercurio retrocede por tus casas del retiro y de las amistades. Antes del verano, regálate una pausa a propósito.',
      ],
      secondHalf: [
        'A finales de julio Júpiter deja tu signo, Venus llega el 27 de julio y el 2 de agosto el eclipse total de Sol cae en Leo. Son momentos propicios para dar conscientemente un nuevo comienzo. El eclipse de Luna del 17 de agosto pregunta cómo encaja ese comienzo con tus relaciones.',
        'El otoño se vuelve más tranquilo. En octubre Mercurio está retrógrado en tus casas del hogar y de la comunicación, y Saturno retrocede del 9 de agosto al 24 de diciembre. Las dos cosas invitan a digerir el año antes de planear el siguiente.',
      ],
    },
    virgo: {
      description:
        'Horóscopo Virgo 2027: Júpiter entra en tu signo el 26 de julio y abre un nuevo ciclo. Amor, trabajo, dinero, las dos mitades del año y fechas.',
      summary: [
        'Para ti 2027 se divide en dos mitades: hasta finales de julio Júpiter prepara algo en silencio desde Leo, y a partir del 26 de julio está en tu signo.',
        'Con ello empieza un nuevo ciclo de crecimiento de doce años, que puede darte más visibilidad y más confianza en ti.',
        'Al principio del año, eso sí, Marte y un eclipse de Luna en tu signo te piden paciencia contigo.',
      ],
      love: [
        'Mercurio, tu regente, está retrógrado del 9 de febrero al 3 de marzo, y empieza en Piscis, tu casa de la pareja. El eclipse penumbral de Luna de la madrugada del 21 de febrero cae en tu signo. En febrero puede salir a la luz dónde das demasiado en una relación o dónde callas más de la cuenta. Resulta incómodo, pero aclara mucho.',
        'La mejor época para el amor es el final del verano. Desde el 26 de julio Júpiter está en tu signo, y del 20 de agosto al 14 de septiembre se le une Venus. Puedes permitirte ocupar más espacio y mostrarte tal como eres. Saturno está en 2027 en tu casa 8: la confianza y la intimidad hay que trabajarlas, pero cuando están, sostienen todavía más.',
      ],
      career: [
        'Al comienzo del año Marte está en tu signo y retrógrado del 10 de enero al 1 de abril. Los proyectos tardan más y enfadarte contigo te resta fuerzas, así que aprovecha ese tiempo para revisar y pulir. Del 14 de mayo al 15 de julio Marte vuelve a Virgo, esta vez en directo: ahora puedes llevar a la práctica lo que maduró en primavera. Del 10 de junio al 4 de julio Mercurio retrocede hacia tu casa 10; repasa los acuerdos antes de comprometerte.',
        'A partir del 26 de julio Júpiter en tu signo abre puertas nuevas: más visibilidad, más confianza, quizá un papel distinto. En el dinero, Saturno ocupa tu casa de las finanzas compartidas, los créditos y los impuestos, y poner orden ahí compensa. En octubre la retrogradación de Mercurio termina en tu casa del dinero: revisa en esas semanas facturas y contratos.',
      ],
      firstHalf: [
        'Los primeros meses tienen un aire más introspectivo. Hasta el 26 de julio Júpiter está en tu casa 12, la del retiro, y Marte va hacia atrás. El eclipse de Luna del 21 de febrero en tu signo puede ser el momento de soltar algo que te viene cansando desde hace tiempo.',
        'Desde mediados de mayo, con Marte en tu signo, vuelve la energía. Un ritmo diario claro, más movimiento y pausas honestas te ayudan a aprovecharla bien.',
      ],
      secondHalf: [
        'Desde el 26 de julio Júpiter está en Virgo, y eso marca el tono de la segunda mitad del año: arranque, proyectos nuevos, más confianza en ti. Venus te acompaña del 20 de agosto al 14 de septiembre.',
        'En octubre Mercurio retrocede entre tus casas de la comunicación y del dinero. Saturno está retrógrado del 9 de agosto al 24 de diciembre. Al final del año merece la pena ordenar con calma el dinero en común y los compromisos.',
      ],
    },
    libra: {
      description:
        'Horóscopo Libra 2027: Saturno ocupa todo el año tu casa de la pareja. Amor, trabajo, dinero, las dos mitades del año y las fechas clave.',
      summary: [
        'En 2027 Saturno se instala los doce meses en Aries, tu signo opuesto, y hace de las relaciones el gran tema de tu año.',
        'Hasta finales de julio Júpiter te abre puertas a través de amistades, equipos y redes.',
        'En otoño eres tú quien pasa al primer plano, con Marte y Venus en tu signo y el giro de Mercurio el 28 de octubre.',
      ],
      love: [
        'Saturno en tu casa 7 pregunta: ¿en qué puedes apoyarte en tus relaciones, y en qué pueden apoyarse los demás en ti? En pareja, 2027 puede ser un año de compromiso; sin pareja, uno en el que se aclara lo que de verdad buscas. Desde el 9 de agosto y hasta el 24 de diciembre Saturno retrocede, y lo que se acordó en primavera vuelve a ponerse sobre la mesa en otoño.',
        'Del 15 de julio al 2 de septiembre Marte está en tu signo y hace que expreses tus deseos sin rodeos. Del 14 de septiembre al 8 de octubre le sigue Venus, tu regente; son semanas especialmente propicias para la cercanía y la reconciliación. Mercurio está retrógrado del 7 al 28 de octubre y retoma la marcha directa en Libra. Habla abiertamente de los malentendidos en ese tiempo, en lugar de limarlos sin más.',
      ],
      career: [
        'Júpiter recorre hasta el 26 de julio tu casa 11, en sextil con tu signo. Colegas, amigos y redes te llevan ahora más lejos que la lucha en solitario. Del 10 de junio al 4 de julio Mercurio retrocede por tu casa de la carrera, y los planes y las candidaturas piden una segunda vuelta. Con Saturno en tu casa de la pareja, lo mismo vale para contratos y colaboraciones: negocia con detalle y deja por escrito el papel de cada uno.',
        'Desde el 26 de julio Júpiter se traslada a tu casa 12, y buena parte del trabajo se hace lejos de los focos. Puede ser un buen tiempo para madurar ideas, formarte o preparar un proyecto que todavía no es público. En el dinero, la retrogradación de Mercurio empieza el 7 de octubre en tu casa 2: en octubre, revisa con especial cuidado gastos y liquidaciones.',
      ],
      firstHalf: [
        'La primera mitad del año es sociable. Júpiter refuerza amistades y planes compartidos, y desde el 13 de abril vuelve a avanzar en directo. Del 9 de febrero al 3 de marzo Mercurio retrocede por tus casas del trabajo y del amor; mejor deja por escrito lo que acuerdes en el empleo durante esas semanas.',
        'Saturno en Aries se deja sentir todo el tiempo. Las relaciones piden claridad, y a la larga eso les sienta bien.',
      ],
      secondHalf: [
        'Desde mediados de julio todo se vuelve más personal: Marte entra en tu signo el 15 de julio y el eclipse de Luna del 18 de julio cae en tu casa del hogar y la familia. Después Júpiter se repliega en tu casa 12. Concédete calma cuando la necesites.',
        'Septiembre y octubre pertenecen a Venus y a Mercurio en tu signo. Cuando Saturno retome la marcha directa el 24 de diciembre, es probable que sepas con más precisión qué relaciones quieres llevarte al año nuevo.',
      ],
    },
    scorpio: {
      description:
        'Horóscopo Escorpio 2027: Júpiter impulsa tu carrera hasta julio y los eclipses mueven trabajo y hogar. Amor, dinero y las fechas clave del año.',
      summary: [
        'En 2027 Júpiter ilumina tus metas profesionales hasta finales de julio, y los eclipses mantienen viva la tensión entre la carrera y el hogar.',
        'Saturno te pide disciplina en el día a día durante todo el año: en el trabajo, en las rutinas y en la forma de administrar tu energía.',
        'El otoño se perfila como tu momento álgido personal, con Marte y Venus en tu signo.',
      ],
      love: [
        'Venus está en tu signo al comienzo del año, hasta el 7 de enero, y de nuevo del 8 de octubre al 1 de noviembre. Marte se suma del 2 de septiembre al 16 de octubre. El otoño es, por tanto, la época en que más atracción sientes y despiertas. Mercurio, por su parte, inicia en Escorpio su retrogradación del 7 al 28 de octubre: pueden reaparecer temas antiguos o un amor del pasado. En esas semanas no decidas solo por impulso.',
        'Del 9 de febrero al 3 de marzo Mercurio retrocede entre tus casas del amor y de la familia, y las conversaciones sobre la manera de convivir en pareja piden paciencia. Los eclipses del 6 de febrero y del 17 de agosto caen en tu casa del hogar, y pueden traer a la relación preguntas sobre la vivienda y la familia.',
      ],
      career: [
        'Júpiter ocupa hasta el 26 de julio tu casa 10, en cuadratura con tu signo. Trae oportunidades de visibilidad y desarrollo, pero también la tentación de querer demasiado a la vez. También el eclipse total de Sol del 2 de agosto cae en tu casa de la carrera, y se presta a elegir un rumbo de forma consciente. Desde el 26 de julio Júpiter pasa a tu casa 11, donde las redes y los grupos te sostienen.',
        'Saturno está todo el año en tu casa 6 y pregunta si tu día a día laboral es sostenible a largo plazo: las pausas, los procesos, la cantidad de tareas que cargas. En el dinero, Mercurio retrocede del 10 de junio al 4 de julio hacia tu casa de las finanzas compartidas. Contratos, créditos o gastos a medias merecen entonces una segunda revisión.',
      ],
      firstHalf: [
        'La primera mitad del año lleva el sello de la profesión. Mientras Júpiter esté retrógrado, es decir, hasta el 13 de abril, mucho madura en silencio; en primavera puede tomar forma. El eclipse anular de Sol del 6 de febrero cae en tu casa del hogar. ¿Hasta qué punto es un buen refugio cuando el trabajo te exige tanto?',
        'Marte está retrógrado del 10 de enero al 1 de abril, entre tus casas de las redes y de la carrera. El trabajo en equipo puede resultar espeso; a partir de abril todo fluye mejor.',
      ],
      secondHalf: [
        'Agosto, con el eclipse total de Sol del 2 de agosto y el de Luna del 17 de agosto, vuelve a plantear cómo encajan la carrera y la vida privada. Luego el foco se vuelve más personal: Marte entra en tu signo el 2 de septiembre y Venus el 8 de octubre.',
        'Mercurio está retrógrado del 7 al 28 de octubre: empieza en tu signo y termina en tu casa 12, la del retiro. Saturno retrocede del 9 de agosto al 24 de diciembre por tu casa del trabajo. Plantea el final del otoño más como un tiempo para ordenar que para despegar.',
      ],
    },
    sagittarius: {
      description:
        'Horóscopo Sagitario 2027: Júpiter, tu regente, abre horizontes hasta julio y después mira a tu carrera. Amor, dinero, semestres y fechas clave.',
      summary: [
        'En 2027 Júpiter, tu regente, forma hasta el 26 de julio un trígono con tu signo y te abre horizontes: viajes, estudios, nuevas maneras de mirar.',
        'Desde finales de julio la carrera pasa al primer plano, porque Júpiter se sitúa en tu casa de las metas y la responsabilidad.',
        'Saturno refuerza todo el año lo que te importa de corazón, siempre que te atrevas a comprometerte.',
      ],
      love: [
        'Venus visita tu signo dos veces en 2027: del 7 de enero al 3 de febrero y del 1 al 25 de noviembre. Son las semanas en que te acercas a los demás con más soltura. Saturno ocupa todo el año tu casa 5, la del amor y la creatividad. El amor no se vuelve más difícil, pero sí más serio: lo que cuidas crece, y lo que dejas correr de pasada pierde encanto.',
        'Urano sigue en Géminis, tu casa de la pareja. La otra persona necesita libertad, y quizá tú también. Del 10 de junio al 4 de julio Mercurio retrocede hacia esa casa; las conversaciones sobre cercanía y distancia salen mejor si nadie tiene prisa por cerrarlas.',
      ],
      career: [
        'Hasta el 26 de julio Júpiter está en tu casa 9. Formación, estudios, proyectos con el extranjero o textos propios cuentan con buena estrella. El eclipse penumbral de Luna de la madrugada del 21 de febrero cae en tu casa de la carrera y muestra qué pide cerrarse ahí. Marte está retrógrado del 10 de enero al 1 de abril, primero en tu sector profesional, y algún proyecto puede atascarse antes de seguir adelante.',
        'Desde el 26 de julio Júpiter está en Virgo, en tu casa 10. Eso puede traer responsabilidad, visibilidad o el siguiente paso en tu profesión, a menudo con más trabajo. En el dinero, Mercurio inicia su retrogradación el 10 de junio en tu casa de los recursos compartidos: revisa contratos y gastos comunes antes de comprometerte.',
      ],
      firstHalf: [
        'El año empieza con Venus en tu signo y con un Júpiter que te despierta las ganas de novedad. Del 9 de febrero al 3 de marzo Mercurio está retrógrado en tus casas del hogar y de la comunicación, y los planes familiares necesitan un segundo acuerdo.',
        'Desde abril Júpiter vuelve a avanzar en directo, y un viaje o una formación que llevas tiempo posponiendo puede tomar forma por fin.',
      ],
      secondHalf: [
        'A finales de julio Júpiter cambia a tu casa de la carrera, y la segunda mitad del año gana dirección. Saturno retrocede del 9 de agosto al 24 de diciembre por tu casa del amor y la creatividad: comprueba a qué quieres dedicar de verdad tu corazón.',
        'El otoño te da mucha energía: Marte está en tu signo del 16 de octubre al 25 de noviembre, y Venus del 1 al 25 de noviembre. Antes, del 7 al 28 de octubre, Mercurio está retrógrado en tu casa del retiro. Concédete calma antes de lanzarte en noviembre.',
      ],
    },
    capricorn: {
      description:
        'Horóscopo Capricornio 2027: Saturno, tu regente, te pone a prueba en el hogar y la familia. Amor, trabajo, dinero y las fechas clave del año.',
      summary: [
        'En 2027 Saturno, tu regente, se queda todo el año en Aries y pone en el centro el hogar, la familia y tus cimientos interiores.',
        'Hasta finales de julio, con Júpiter en Leo, los temas son la confianza, la intimidad y el dinero compartido.',
        'Desde el 26 de julio Júpiter en Virgo amplía tu mirada hacia los viajes, el aprendizaje y las perspectivas nuevas.',
      ],
      love: [
        'Venus pasa dos veces por tu signo en 2027: del 3 de febrero al 1 de marzo y del 25 de noviembre al 19 de diciembre. En esas semanas te resulta más fácil mostrar lo que sientes. Júpiter recorre hasta el 26 de julio tu casa 8, y la intimidad puede hacerse más honda si te animas a hablar de lo que de verdad te importa.',
        'El 18 de julio un eclipse penumbral de Luna cae en tu signo, con el Sol en Cáncer, tu casa de la pareja. En torno a ese día puede verse dónde el dar y el recibir han perdido el equilibrio en una relación. Del 10 de junio al 4 de julio Mercurio retrocede justamente por esa casa: en esas semanas escuchar importa más que tener razón.',
      ],
      career: [
        'Saturno ocupa tu casa 4, en cuadratura con tu signo. Trabajo y vida privada se disputan tu tiempo, y la pregunta de dónde está tu hogar pesa más que el próximo ascenso. En octubre la retrogradación de Mercurio termina el 28 de octubre en tu casa de la carrera; los planes que revises en otoño quedan después más firmes.',
        'En el dinero, 2027 es un año de reordenación. Júpiter está hasta el 26 de julio en tu casa de las finanzas compartidas, los créditos y las herencias, y los eclipses del 6 de febrero y del 17 de agosto caen en Acuario, tu casa del dinero, donde también se encuentra Plutón. Revisa de qué te has vuelto dependiente y crea margen para ti. Del 9 de febrero al 3 de marzo Mercurio retrocede hacia esa casa: conviene mirar dos veces cualquier decisión económica importante.',
      ],
      firstHalf: [
        'Los primeros meses giran alrededor del dinero: el eclipse del 6 de febrero, Mercurio retrógrado y Venus en tu signo hasta el 1 de marzo. Marte está retrógrado del 10 de enero al 1 de abril, entre tus casas de los estudios y de las finanzas compartidas, así que las inversiones previstas pueden necesitar más tiempo.',
        'En junio y julio las relaciones ocupan el centro, con Mercurio retrógrado en tu casa 7.',
      ],
      secondHalf: [
        'Tras el eclipse de Luna en tu signo del 18 de julio, Júpiter entra en Virgo el 26 de julio, en trígono con tu signo. Eso abre la segunda mitad del año a los viajes, al aprendizaje y a la confianza. Saturno retrocede del 9 de agosto al 24 de diciembre por tu casa del hogar: buen momento para ordenar con paciencia los asuntos familiares.',
        'Al final del año tu propio signo se pone en movimiento: Venus y Marte entran en él el 25 de noviembre. Llegas a 2028 con impulso.',
      ],
    },
    aquarius: {
      description:
        'Horóscopo Acuario 2027: dos eclipses en tu signo y Júpiter en tu casa de la pareja hasta julio. Amor, trabajo, dinero y las fechas clave.',
      summary: [
        'Para ti 2027 es un año para saber dónde estás: el eclipse anular de Sol del 6 de febrero y el eclipse de Luna del 17 de agosto caen en tu signo.',
        'Hasta el 26 de julio Júpiter está en tu signo opuesto y convierte las relaciones y las colaboraciones en el terreno más afortunado del año.',
        'La segunda mitad del año te lleva hacia dentro: a la confianza, la intimidad y la manera de gestionar los recursos compartidos.',
      ],
      love: [
        'Júpiter recorre Leo, tu casa 7, hasta el 26 de julio. En este tiempo otras personas pueden aportarte mucho, y una relación puede crecer si te abres a ella. Al mismo tiempo, Marte está retrógrado del 10 de enero al 1 de abril y entra en Leo el 21 de febrero. En primavera pueden aflorar conflictos de pareja que llevaban tiempo latentes.',
        'El eclipse total de Sol del 2 de agosto cae en tu casa de la pareja, y el eclipse de Luna del 17 de agosto en tu signo. ¿Cuánto «yo» necesita tu «nosotros», y cuánto «nosotros» tu «yo»? Venus está en tu signo del 1 al 26 de marzo y vuelve a él a partir del 19 de diciembre: dos buenos momentos para dejarte ver.',
      ],
      career: [
        'Saturno ocupa todo el año tu casa 3, en sextil con tu signo, y apoya todo lo que exige constancia mental: formaciones, textos, contratos. Mercurio retrocede del 7 al 28 de octubre entre tus casas de la carrera y de los estudios. Revisa tus planes profesionales en esas semanas antes de ponerlos en marcha.',
        'En el dinero, Mercurio inicia su primera retrogradación el 9 de febrero en tu casa 2 y retoma la marcha directa en tu signo el 3 de marzo, así que ingresos y gastos merecen una mirada atenta en febrero. Desde el 26 de julio Júpiter está en tu casa 8: finanzas compartidas, dinero de la pareja, inversiones. Ahí puede abrirse algo si conoces bien las condiciones.',
      ],
      firstHalf: [
        'El eclipse anular de Sol del 6 de febrero en tu signo puede sentirse como un pistoletazo de salida. ¿Qué quieres reorientar en ti? En marzo llega Venus a tu signo. Hasta el 1 de abril el Marte retrógrado frena el ritmo; a partir de abril todo cuesta menos.',
        'Del 10 de junio al 4 de julio Mercurio está retrógrado entre tus casas del trabajo y del amor. Deja algo de margen en tu rutina diaria durante esas semanas.',
      ],
      secondHalf: [
        'Agosto es el mes más intenso de tu año: eclipse total de Sol el 2 de agosto en tu casa de la pareja, eclipse de Luna el 17 de agosto en tu signo. Después Júpiter está en Virgo, en tu casa de la intimidad y la transformación. La segunda mitad del año va a lo hondo.',
        'Saturno retrocede del 9 de agosto al 24 de diciembre por tu casa de la comunicación: aclara los acuerdos pendientes. Desde el 19 de diciembre Venus vuelve a tu signo y te acompaña con amabilidad hacia el año nuevo.',
      ],
    },
    pisces: {
      description:
        'Horóscopo Piscis 2027: Saturno ordena tus finanzas y desde julio Júpiter está en tu casa de la pareja. Amor, trabajo, dinero y fechas clave.',
      summary: [
        'En 2027 Saturno permanece todo el año en Aries, en tu casa del dinero y la autoestima, y te invita a construir tu seguridad paso a paso.',
        'Hasta el 26 de julio Júpiter apoya tu día a día laboral y tus rutinas.',
        'Desde entonces está en Virgo, tu signo opuesto, y las relaciones se convierten en el terreno más importante de tu año.',
      ],
      love: [
        'La segunda mitad del año es tu época de relaciones: desde el 26 de julio Júpiter ocupa tu casa 7. Los encuentros, los vínculos y las colaboraciones ganan peso, y a menudo también calidez. El preludio llega ya con el eclipse penumbral de Luna de la madrugada del 21 de febrero en Virgo: en febrero puede aclararse qué necesitas en una pareja.',
        'Marte está en Virgo, tu signo opuesto, hasta el 21 de febrero y de nuevo del 14 de mayo al 15 de julio. En esos periodos puede haber roces, pero también mucha atracción. Del 26 de marzo al 20 de abril Venus está en tu signo: el tramo más bonito de la primera mitad del año para dejarte mimar y para mimar tú.',
      ],
      career: [
        'Hasta el 26 de julio Júpiter está en tu casa 6, la del trabajo y el día a día. Tareas nuevas, mejores procesos o un equipo más amable son posibles si los buscas activamente. Marte está retrógrado del 10 de enero al 1 de abril y termina justo en esa casa. En el primer trimestre es más sensato pulir que forzar la máquina.',
        'En el dinero, Saturno en Aries te muestra cuánta estructura te sienta bien: un presupuesto, un plan de ahorro, precios claros por tu trabajo. Se queda ahí todo el año, retrógrado desde el 9 de agosto; hasta el 24 de diciembre hay tiempo para revisar las decisiones económicas de la primavera. Cuando Mercurio retrocede del 7 al 28 de octubre entre tus casas de los estudios y de las finanzas compartidas, conviene leer los contratos con atención.',
      ],
      firstHalf: [
        'El año empieza en un tono reflexivo. El 9 de febrero Mercurio se vuelve retrógrado en tu signo y, hasta el 3 de marzo, retrocede hacia tu casa del retiro. Alrededor de tu cumpleaños conviene revisar los planes con calma en lugar de ejecutarlos de inmediato. El eclipse de Luna del 21 de febrero dirige la mirada hacia tus relaciones.',
        'En primavera Venus llega a tu signo, y con el viento a favor de Júpiter en lo cotidiano muchas cosas te salen con más facilidad. Del 10 de junio al 4 de julio Mercurio está retrógrado en tus casas del amor y de la familia, y pueden asomar sentimientos antiguos.',
      ],
      secondHalf: [
        'Desde el 26 de julio Júpiter está en Virgo, y la segunda mitad del año pertenece a tus relaciones: la pareja, las amistades de igual a igual, la colaboración. Saturno retrocede del 9 de agosto al 24 de diciembre por tu casa del dinero; revisa con calma gastos y obligaciones.',
        'Octubre trae la tercera retrogradación de Mercurio. Cuando Saturno se pone de nuevo en marcha hacia delante, a finales de diciembre, sueles tener una idea más clara de lo que te da seguridad de verdad.',
      ],
    },
  },
}
