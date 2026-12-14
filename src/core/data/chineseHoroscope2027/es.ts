/**
 * Horóscopo chino 2027 (año de la Cabra de Fuego) en español neutro, para España y América
 * Latina: tuteo, sin vosotros ni voseo. Escrito para este mercado, no traducido del alemán.
 * Tradición y reflexión, nunca predicciones; sin consejos de salud ni de dinero.
 */
import type { Chinese2027Texts } from '../chineseHoroscope2027'
import { chineseDateFormatter } from '../chineseNewYear'
import { capitalize, signWithArticle } from '../chineseSignGrammar'

export const ES: Chinese2027Texts = {
  year: 2027,
  modified: new Date('2026-12-14T00:00:00Z'),
  hubMeta: {
    title: 'Horóscopo chino 2027: año de la Cabra de Fuego y tu animal',
    description:
      'Horóscopo chino 2027: el 6 de febrero empieza el año de la Cabra de Fuego. Calcula qué animal eres por tu año de nacimiento y lee los 12 signos.',
  },
  hubH1: 'Horóscopo chino 2027: el año de la Cabra de Fuego',
  hubIntro:
    'Calcula tu animal por año de nacimiento, con la fecha exacta de cada Año Nuevo chino desde 1930, y descubre cómo lee la tradición el año de la Cabra de Fuego para cada uno de los doce signos.',
  animalH1: (_sign, name) => `${name}: horóscopo chino 2027 y personalidad`,
  animalMeta: {
    title: (_sign, name) => `Horóscopo chino 2027 ${name}: amor, trabajo y años`,
    description: (sign, name, years) =>
      sign === 'goat'
        ? `Horóscopo chino 2027 para la ${name}: amor, trabajo y tradición en su propio año de Fuego. Años: ${years}.`
        : `Horóscopo chino 2027 para ${signWithArticle('es', sign, name)}: amor, trabajo y tradición en el año de la Cabra de Fuego. Años: ${years}.`,
  },
  bannerTitle: '2027: año de la Cabra de Fuego (desde el 6 de febrero)',
  bannerText:
    'El año de la Cabra de Fuego (Dīng Wèi, 丁未) va del 6 de febrero de 2027 al 25 de enero de 2028. Hasta el 5 de febrero sigue vigente el año del Caballo de Fuego, que empezó el 17 de febrero de 2026.',
  newYearTitle: 'Año Nuevo chino 2027: fecha, hora y animal',
  newYear: [
    'En 2027, el Año Nuevo chino cae el sábado 6 de febrero. La fecha cambia cada año porque el calendario chino es lunisolar: el año arranca con la luna nueva, normalmente la segunda después del solsticio de invierno, calculada con la hora de Pekín. Ese día se despide el Caballo de Fuego y llega la Cabra, a la que algunas traducciones llaman Oveja o Carnero. Su tronco celeste es Dīng, el fuego yin, y su rama terrestre es Wèi, la Cabra: juntos forman Dīng Wèi (丁未), el año 44 del ciclo de sesenta. La anterior Cabra de Fuego empezó el 9 de febrero de 1967 y la próxima volverá en 2087. Este año lunar dura 354 días, hasta el 25 de enero de 2028.',
    'La fecha es el 6 de febrero en todas partes, porque el Año Nuevo se fija con la hora de Pekín (UTC+8), donde la luna nueva llega a las 23:56. En el resto del mundo sucede antes, pero el mismo día: a las 16:56 en Madrid y en toda la España peninsular (15:56 en Canarias), a las 9:56 en la Ciudad de México, a las 10:56 en Bogotá y Lima, a las 11:56 en Caracas y a las 12:56 en Buenos Aires y Santiago de Chile. La cena de reunión familiar, el momento central de las fiestas, se celebra la víspera, el viernes 5 de febrero por la noche. Esa misma luna nueva trae un eclipse anular de Sol visible desde zonas de Chile, Argentina y Uruguay; si lo observas, nunca mires al Sol sin gafas o lentes certificados para eclipses. Las celebraciones se prolongan quince días, hasta el Festival de los Faroles (o de las Linternas) del 20 de febrero de 2027, y en muchas ciudades los barrios chinos organizan desfiles el fin de semana más cercano.',
    'La tradición pinta a la Cabra como un animal sereno, sensible y artístico, amigo de lo bello y del cuidado mutuo. El fuego yin del año se compara con la llama de una vela: alumbra y calienta sin arrasar. Por eso un año de la Cabra de Fuego se asocia más con la vida en común, el arte, la casa y la paciencia que con las conquistas rápidas, sobre todo después del galope impetuoso del Caballo.',
    'No todos los sistemas cambian de animal el día de Año Nuevo. En la astrología de los Cuatro Pilares (BaZi), el año empieza con Lìchūn, el inicio de la primavera, que en 2027 cae el 4 de febrero por la mañana en Pekín, cuando en América todavía es la noche del 3. Esta página sigue el calendario lunar, es decir, la fecha del Año Nuevo. Si naciste en enero o a principios de febrero, tu animal puede ser el del año anterior: búscalo en la tabla de años más abajo.',
  ],
  tableTitle: '¿Qué animal soy? Signo chino por año de nacimiento, 1930–2031',
  tableIntro:
    'Como el año chino arranca entre el 21 de enero y el 20 de febrero, quienes nacieron en enero o a comienzos de febrero suelen llevar el animal del año anterior. Un ejemplo: en 1985 el Año Nuevo chino cayó el 20 de febrero, así que alguien nacido el 10 de febrero de 1985 sigue siendo Rata de Madera, como indica la fila de 1984. Para cada año, la tabla muestra el animal, el elemento y su primer y último día.',
  calculatorNote: '¿Naciste en enero o a principios de febrero? Comprueba en la tabla de años si tu cumpleaños ya caía en el nuevo año chino.',
  newYearFacts: [
    { label: 'Fecha', value: 'Sábado, 6 de febrero de 2027' },
    { label: 'Animal', value: 'Cabra (yin)' },
    { label: 'Elemento', value: 'Fuego (tronco celeste Dīng)' },
    { label: 'Duración', value: '6 de febrero de 2027 – 25 de enero de 2028 (354 días)' },
    { label: 'Luna nueva', value: '16:56 en la España peninsular · 9:56 en Ciudad de México' },
    { label: 'Festival de los Faroles', value: '20 de febrero de 2027' },
  ],
  relationsTitle: 'Los doce animales frente a la Cabra de Fuego',
  animalTitle: (sign, name) =>
    sign === 'goat' ? `La ${name} en 2027, su propio año: la Cabra de Fuego` : `${capitalize(signWithArticle('es', sign, name))} en 2027, año de la Cabra de Fuego`,
  formatDate: chineseDateFormatter('es-ES'),
  anchors: { year: (y) => `ano-${y}`, animal: 'horoscopo-2027', newYear: 'ano-nuevo-chino-2027', table: 'anos' },
  labels: {
    newYearOn: 'Año Nuevo',
    tableLink: 'Ver la tabla de años',
    yearHeader: 'Año',
    animalHeader: 'Animal',
    elementHeader: 'Elemento',
    startHeader: 'Primer día',
    endHeader: 'Último día',
    goatYears: 'Años de la Cabra',
    love: 'Amor',
    career: 'Trabajo y carrera',
    family: 'Familia y amistades',
    wellbeing: 'Bienestar',
    tradition: 'Tradición y signos de suerte',
    mantra: 'Mantra',
    question: 'Una pregunta para ti',
    hubLink: 'Año Nuevo chino 2027 y todos los años desde 1930',
  },
  animals: {
    rat: {
      relation: 'Daño (Liù Hài) · el agua frente al fuego',
      intro:
        'Entre la Rata y la Cabra, la doctrina clásica de las ramas terrestres señala una relación de daño (Liù Hài, 子未害). No se trata de un choque frontal, sino de algo más discreto: una piedra pequeña en el zapato que molesta sin hacer ruido. A eso se suma el contraste de elementos. Tu signo pertenece al agua, y 2027 lleva el fuego yin, la llama de una vela. El agua puede apagar esa llama o evaporarse junto a ella. Este año te invita menos a las jugadas rápidas y más a observar dónde se te escapa la energía sin que nadie lo note.',
      love:
        'En pareja, tu rapidez mental suele resolver las tensiones con una frase ingeniosa o una solución práctica. El clima de la Cabra pide otra cosa: escuchar hasta el final antes de responder. Los pequeños desaires que se quedan sin hablar son justo el terreno de esta relación de daño, así que conviene nombrarlos mientras todavía son pequeños. Una tarde sin agenda puede unir más que un fin de semana perfectamente organizado. Si estás sin pareja, quizá descubras que pones a prueba a la gente antes de dejarla entrar.',
      career:
        'En el trabajo ves las oportunidades antes que nadie, y esa sigue siendo tu ventaja. Un año de Cabra, sin embargo, se asocia en la tradición con la colaboración, el oficio paciente y los proyectos creativos más que con el golpe de efecto. Tal vez 2027 sea buen momento para cultivar tus contactos en lugar de usarlos. Y si un equipo te parece lento, pregúntate qué detecta esa lentitud que tu prisa pasa por alto.',
      family:
        'Entre familiares y amigos sueles ser quien organiza, recuerda las fechas y encuentra la salida. Este año puedes aflojar un poco ese papel. La relación de daño se nota a menudo en malentendidos con gente cercana: un comentario que llega con un tono que no querías darle. Antes de sacar conclusiones por tu cuenta, pregunta qué quiso decir la otra persona. Una comida tranquila, sin nadie al mando, a veces aclara más que una conversación larga.',
      wellbeing:
        'El agua que pasa demasiado tiempo junto al fuego se evapora. Como imagen, sirve para notar cuándo tu cabeza sigue dando vueltas aunque el día ya terminó. Un paseo junto a un río, una libreta donde vaciar pendientes o una hora fija sin pantallas pueden ayudarte a volver a ti.',
      tradition:
        'Por la relación de daño, la Rata figura en 2027 entre los signos que, según la costumbre, están en relación de daño con Tai Sui (害太岁), el regente simbólico del año. Hay quien visita un templo en las primeras semanas o lleva encima un pequeño objeto rojo como gesto de respeto; es una costumbre, no un escudo. Tus números de la suerte son, tradicionalmente, el 2 y el 3, y tus colores, el azul, el dorado y el verde.',
      mantra: '«Puedo ser suave sin perder mi agudeza»',
      question: '¿Quién a tu alrededor no espera una solución, sino simplemente que estés ahí?',
    },
    ox: {
      relation: 'Choque (Chōng) · signo opuesto a la Cabra',
      intro:
        'En la rueda de los doce animales, el Buey ocupa justo el lugar opuesto a la Cabra. La tradición llama a esa posición choque (Chōng, 丑未冲) y dice que en 2027 tu signo «choca con Tai Sui», la figura que preside el año. Suena más dramático de lo que es: un opuesto funciona como espejo y te enseña lo que normalmente no ves. La Cabra se guía por el ánimo, la belleza y la sensibilidad; tú, por el plan y la palabra dada. Ambos signos son tierra, y el fuego del año alimenta la tierra, de modo que el roce también puede dar calor.',
      love:
        'Quieres con hechos: arreglas, sostienes, estás. En un año de Cabra, la ternura también pide palabras, y decir en voz alta lo que valoras de alguien puede pesar tanto como resolverle un problema. Si tu pareja parece más cambiante o sensible que de costumbre, no hace falta tratarlo como una avería. A veces basta con acompañar su ánimo sin corregirlo. Si estás sin pareja, mira si descartas demasiado pronto a quien vive a otro ritmo, porque justo esos contrastes tienen algo que contarte.',
      career:
        'Tu fuerza profesional es la constancia, esa capacidad de seguir cuando otros ya abandonaron. Si en 2027 cambian los procesos, se reparten de nuevo las responsabilidades o un proyecto exige un giro creativo, tu paciencia puede ponerse a prueba. El choque con la Cabra recuerda que firmeza y flexibilidad no son enemigas. No necesitas decidirlo todo de golpe. Y cuando sientas que te imponen un ritmo ajeno, pregúntate si defiendes la calidad o solo la costumbre.',
      family:
        'En casa sueles ser el punto fijo al que todos vuelven. Buey, Cabra y Perro forman además el grupo clásico de castigo (Xíng, 丑未戌), que la tradición llama «castigo del poder». Leído con calma, habla de obligaciones heredadas y de quién decide qué. ¿Qué tareas familiares asumes por costumbre y cuáles por convicción? Las amistades con personas que viven de forma muy distinta a la tuya pueden enriquecerte precisamente porque te mueven el punto de vista.',
      wellbeing:
        'La tierra que recibe mucho fuego se calienta, pero también se reseca. Busca en 2027 ratos en los que no tengas que cargar con nada: tiempo al aire libre, música, una labor manual hecha solo por gusto. Para ti, cuidarte quizá signifique dejar el peso en el suelo antes de que alguien te lo pida.',
      tradition:
        'Como signo en choque con Tai Sui, y además dentro del grupo de castigo, el Buey es uno de los animales a los que la costumbre aconseja «presentar respeto a Tai Sui» en 2027. Algunas familias lo hacen visitando un templo al comienzo del año; otras regalan una pulsera o un cordón rojo. Son gestos simbólicos, no protecciones. La astrología china da al Buey los números 1 y 4, y el blanco, el amarillo y el verde como colores propicios.',
      mantra: '«Mi firmeza también sabe ceder»',
      question: '¿Qué costumbre tuya defiendes por miedo al cambio y no porque todavía te sirva?',
    },
    tiger: {
      relation: 'Sin relación de ramas · la madera alimenta el fuego',
      intro:
        'La doctrina de las ramas terrestres no une al Tigre y a la Cabra ni con armonía ni con choque. Lo interesante está en los elementos: el Tigre es madera, y la madera alimenta el fuego. En el año de la Cabra de Fuego eres, por así decirlo, combustible. Tu energía, tu valentía y tus ideas pueden dar calor a quienes te rodean. Es una imagen bonita con una cara menos amable, porque quien entrega sin parar acaba consumiéndose. En 2027 puedes elegir con intención a qué dedicas tu fuego.',
      love:
        'Amas de frente y con pasión, sin rodeos. La Cabra trae al año un tono más tierno y juguetón que puede suavizar tu ímpetu, y quizá descubras que la delicadeza no le resta nada a tu fuerza. En pareja vale la pena mirar quién sostiene a quién últimamente: si siempre eres tú quien ofrece, también puedes aprender a recibir. Si conoces a alguien nuevo, no hace falta decidirlo todo el primer mes. A la Cabra le gustan los acercamientos lentos.',
      career:
        'En lo profesional, este año puede ofrecerte escenarios donde contagiar entusiasmo: equipos, iniciativas, proyectos que necesitan a alguien que tire hacia delante. Procura que tu esfuerzo se vea y que el reconocimiento vuelva hacia ti. El entusiasmo no sustituye a los acuerdos claros. La imagen de la madera que alimenta la llama sugiere otra pregunta: ¿cuántas tareas aceptas porque te encienden un momento y cuántas porque de verdad quieres terminarlas?',
      family:
        'Con tus amistades la vida suele ser aventura: planes compartidos, viajes, noches largas. En el año de la Cabra pueden ganar peso las formas más calladas de cercanía, como una llamada sin motivo o una visita cuando a alguien le va mal. En la familia, tu franqueza refresca, aunque a veces hiere sin que lo notes. Pregunta de vez en cuando cómo llegaron tus palabras. Así, quienes te quieren te ven fuerte y, además, presente.',
      wellbeing:
        'Parar te cuesta. En un año de fuego puede ayudarte planificar el descanso como si fuera un proyecto más: horas en las que nadie puede localizarte, movimiento que te divierta en lugar de batir marcas y noches en las que no tengas que motivar a nadie.',
      tradition:
        'Tu signo no está entre los que la costumbre invita a «respetar a Tai Sui» este año, así que la tradición no te reserva ningún ritual especial. Como aliados de la Cabra, el Conejo, el Cerdo y el Caballo se consideran signos favorecidos en 2027, y su compañía suele leerse como buena señal. Al Tigre se le atribuyen los números 1, 3 y 4, y el azul, el gris y el naranja como colores de la suerte.',
      mantra: '«Elijo a qué le entrego mi fuego»',
      question: '¿A quién o a qué le dedicas energía ahora mismo sin recibir nada a cambio?',
    },
    rabbit: {
      relation: 'Triple armonía (Sān Hé) con la Cabra y el Cerdo',
      intro:
        'Conejo, Cabra y Cerdo forman en la tradición china un triángulo de armonía (Sān Hé, 亥卯未), el trígono de la madera, y tú ocupas su centro. En el año de la Cabra te mueves, por tanto, en terreno conocido: la amabilidad, el gusto por lo bello y la atención a los demás que celebra 2027 también son tuyos. Al mismo tiempo, tu madera alimenta el fuego del año. Eso puede significar que se busquen precisamente tus dones más suaves: mediar, crear ambientes agradables, dar forma a las cosas.',
      love:
        'Para el amor, la tradición considera el año de la Cabra un tiempo amable con tu signo. Más que darlo por hecho, úsalo como permiso para pedir lo que quieres con claridad. Al Conejo le cuesta el conflicto, y a veces lo propio se queda sin decir para no romper el ambiente. En 2027 puedes probar una armonía que incluya tu propia voz, con franqueza y con calidez. Si estás sin pareja, los encuentros quizá aparezcan en lugares bonitos: un taller, un jardín, una cena en casa de amigos.',
      career:
        'En el trabajo, el ambiente del año acompaña las tareas creativas, la asesoría y el trato con personas, como clima y no como promesa. Si llevas tiempo dándole vueltas a una idea ligada a la estética, la escritura o el acompañamiento de otras personas, merece que la tomes en serio. Hay otra pregunta útil para tu signo: ¿defiendes tu propio trabajo con la misma soltura con la que defiendes el de tus compañeros? El reconocimiento también se pide.',
      family:
        'Entre amigos sueles ser la voz que calma, la que suaviza discusiones y sienta a todos a la misma mesa. Este año ese papel puede resultarte bonito y agotador a la vez. La triple armonía con la Cabra y el Cerdo se lee también como imagen de tus vínculos: te hace bien la gente que siente parecido. Quizá sea un buen año para reavivar una amistad antigua o recuperar un ritual familiar, como una comida de domingo, una noche de juegos o una excursión de las de antes.',
      wellbeing:
        'Como la madera alimenta el fuego, incluso un año armonioso puede cansarte si te pasas los días cuidando el ambiente de todos. Los refugios no son un lujo para ti: una habitación tranquila, plantas, una mañana sin citas. Y si algo te molesta, también en un año amable puedes decirlo.',
      tradition:
        'En 2027 el Conejo cuenta, según la tradición, con dos aliados naturales: la Cabra, que da nombre al año, y el Cerdo, tercer vértice del trígono. No te toca ningún gesto especial hacia Tai Sui. Los números que se asocian con tu signo son el 3, el 4 y el 6; entre sus colores propicios figuran el rojo, que además tiñe las fiestas de Año Nuevo, el rosa, el morado y el azul.',
      mantra: '«Mi calma también tiene algo que decir»',
      question: '¿Qué deseo te guardaste la última vez para no alterar la paz?',
    },
    dragon: {
      relation: 'Sin relación de ramas · el fuego alimenta la tierra',
      intro:
        'Para el Dragón y la Cabra, la teoría clásica de las ramas terrestres no fija ningún lazo, ni de armonía ni de choque. En algunas listas populares de compatibilidad aparecen como pareja desigual, pero para leer el año resulta más útil el elemento: el Dragón es tierra, y el fuego alimenta la tierra. La Cabra de Fuego puede darte calor y respaldo, aunque de una manera callada que no encaja con tu gusto por las grandes entradas en escena. Quizá esa sea la enseñanza de 2027: no toda fuerza necesita mostrarse para actuar.',
      love:
        'Quieres a lo grande, con brillo y convicción. La Cabra, en cambio, se fija en lo pequeño: el café llevado a la cama, la pregunta a tiempo, el detalle que alguien recuerda. Tu relación puede ganar mucho si traduces tu atención a gestos concretos. Si a veces sientes que tu pareja no te entiende, pregúntate si tu intensidad puede intimidar sin que lo busques. Si estás sin pareja, deja que te sorprenda alguien que no deslumbra al principio, pero se queda.',
      career:
        'Tu ambición y tu carisma abren puertas en el trabajo. Este año, sin embargo, el mérito parece repartirse: en la lectura tradicional, la Cabra premia a los equipos más que a las estrellas. Puedes probar a ceder el micrófono, a acompañar el crecimiento de alguien con menos experiencia o a sostener con tu energía un proyecto ajeno. Y si un plan promete resultados espectaculares en poco tiempo, concédete una semana más antes de decir que sí.',
      family:
        'En la familia y entre amigos sueles ser el centro alrededor del cual gira todo. El año de la Cabra puede dirigir tu mirada hacia quienes están en los márgenes: el hermano callado, la amiga que casi nunca escribe, el primo que jamás lleva la contraria. Si les haces sitio, tu círculo puede volverse más hondo en vez de solo más grande. También vale preguntarse quién te sostiene a ti cuando flaqueas.',
      wellbeing:
        'El Dragón carga con demasiado porque puede. En 2027, el bienestar quizá pase por ajustar tu ritmo a la vida cotidiana y no al revés. Un domingo hecho a tu medida, una afición sin público o, simplemente, dormir sin despertador son para ti pequeñas rebeliones.',
      tradition:
        'Ningún choque ni castigo une al Dragón con el año, de modo que la costumbre no te pide ofrendas a Tai Sui. Si buscas compañía propicia según la tradición, los aliados de la Cabra en 2027 son el Conejo, el Cerdo y el Caballo, y la Serpiente comparte con ella el grupo del fuego. En la astrología china se te asignan tradicionalmente los números 1, 6 y 7, y como colores el dorado, la plata y el gris.',
      mantra: '«Mi fuerza también puede hablar bajito»',
      question: '¿Qué hiciste por última vez solo porque te hacía bien, sin que nadie lo viera?',
    },
    snake: {
      relation: 'Grupo del fuego del verano (巳午未) · fuego con fuego',
      intro:
        'En el calendario chino, Serpiente, Caballo y Cabra pertenecen al verano y al sur, y juntos forman la combinación direccional del fuego (巳午未). Tu signo ya es fuego por naturaleza, y en 2027 el fuego aparece además en el tronco celeste del año. Es mucho calor reunido. Este año puede resultarte familiar, como volver a un clima conocido, y justo por eso conviene vigilar el momento en que la intensidad se convierte en exceso. No toda brasa necesita avivarse.',
      love:
        'Tu atractivo es silencioso, pero intenso. En un año con tanto fuego, las emociones pueden subir a la superficie más rápido de lo que acostumbras. Sueles observar mucho antes de abrirte; 2027 te invita a regalar confianza además de comprobarla. Los celos o el repliegue suelen señalar una necesidad que nadie ha dicho en voz alta. En una relación estable, un proyecto común donde la belleza tenga protagonismo, desde arreglar la casa hasta planear un viaje, puede crear intimidad.',
      career:
        'En el trabajo destacas por la estrategia y la profundidad. Cuando a tu alrededor crece el entusiasmo, a menudo eres tú quien pregunta si el plan se sostiene. Ese papel vale mucho en 2027, siempre que no se convierta en desconfianza permanente. Puedes compartir tus dudas como preguntas abiertas, no como veredictos. También te conviene distinguir lo que de verdad te interesa de lo que solo brilla un momento: una pausa antes de comprometerte encaja con tu carácter.',
      family:
        'Tus amistades son pocas, pero hondas. En el año del grupo del fuego, la tradición considera especialmente afines a las personas de Caballo y Cabra. Tómalo como una pista, no como una norma: fíjate en quién te hace reír y te saca de tu reserva. Quizá 2027 sea buen momento para compartir con tu familia algo que llevas mucho tiempo guardando, o para dejar ir por fin un viejo rencor.',
      wellbeing:
        'Donde hay mucho fuego hace falta frescor: agua, sombra, silencio. Como imagen para el año, puede significar buscar contrapesos tranquilos, como nadar, pasear al atardecer o conversar sin objetivo. Retirarte un rato no es retroceder; es tu forma de recargar fuerzas.',
      tradition:
        'La Serpiente no está entre los signos que la costumbre manda «respetar a Tai Sui» en 2027. Al contrario, la tradición la cuenta, con el Caballo, entre las compañeras de la Cabra en el grupo del fuego, y suele leer el año como cercano a tu naturaleza. Según el zodiaco chino, tus números de la suerte son el 2, el 8 y el 9. Tus colores, el negro, el rojo y el amarillo, se reparten entre el frescor y la llama.',
      mantra: '«Brillo sin necesidad de arder»',
      question: '¿Qué pasión tuya necesita menos leña este año para que respire otra?',
    },
    horse: {
      relation: 'Seis armonías (Liù Hé) · el «amigo secreto» de la Cabra',
      intro:
        'Caballo y Cabra forman en la tradición china una pareja: una de las seis armonías (Liù Hé, 午未合), el vínculo más estrecho entre dos animales, conocido también como «amigo secreto». Además, 2026 fue tu propio año, el del Caballo de Fuego, y el 6 de febrero de 2027 cedes el turno a tu compañera del zodiaco. Después de doce meses con tu signo en primer plano, el año de la Cabra puede sentirse como una exhalación larga: menos galope y más paso tranquilo.',
      love:
        'En el amor, la armonía entre Caballo y Cabra se considera tradicionalmente muy favorable. Tómalo como invitación, no como promesa. Necesitas libertad, y la Cabra representa el refugio; 2027 puede mostrarte que ambas cosas caben juntas. Tal vez empiecen a importarte más un hogar, una rutina compartida o una palabra cumplida. Si estás sin pareja, presta atención a los encuentros que se sienten tranquilos y naturales, sin fuegos artificiales. No todo fuego necesita llamas altas para calentar.',
      career:
        'En el trabajo, el año puede señalarte aliados: personas con las que colaborar resulta fácil. Aprovéchalo para dar una forma estable a lo que arrancaste en el año del Caballo; lo que nació en 2026 ahora puede echar raíces. Después de un periodo tan movido, también sirve hacer balance: ¿dónde valió la pena correr y dónde te costó más de lo que te aportó? Un ritmo más sereno no equivale a detenerse.',
      family:
        'Puede que en 2026 recibieras, o necesitaras, mucha atención de tu gente. En el año de la Cabra la mirada puede girar: ¿quién te acompañó durante tu propio año y a quién te gustaría devolverle algo? Un gracias, una excursión juntos o simplemente tiempo pueden significar mucho. Como el Caballo tiende a seguir galopando, vale la pena cuidar los contactos que se quedaron atrás en el ajetreo. Una costumbre compartida, como una cena semanal, da firmeza a la amistad.',
      wellbeing:
        'Tras el año propio, que la creencia popular suele ver como inquieto, el descanso puede pasar al primer lugar. El gusto de la Cabra por la belleza y la comodidad encaja con sobremesas largas, caminatas sin destino y tiempo con animales o música. Un lugar en la naturaleza al que vuelvas con regularidad puede servirte de ancla.',
      tradition:
        'Tu propio año, el de Tai Sui para el Caballo, se cierra el 5 de febrero, y en 2027 la costumbre no te pide ningún gesto especial. La tradición te sitúa entre los aliados más cercanos de la Cabra, junto al Conejo, el Cerdo y la Serpiente. La astrología china te atribuye los números 2, 3 y 7, y dos colores de la suerte, el amarillo y el verde, que combinan bien con un año de tierra templada por el fuego.',
      mantra: '«Mi libertad también sabe quedarse»',
      question: '¿Qué semilla de tu año del Caballo quieres regar en 2027 antes de salir corriendo hacia lo siguiente?',
    },
    goat: {
      relation: 'Año propio (Běnmìngnián) · encuentro con Tai Sui',
      intro:
        '2027 es tu año: en chino, tu Běnmìngnián (本命年), el año del propio signo. Contra lo que podría parecer, la tradición no lo ve como un año de suerte, sino como el momento en que te encuentras con Tai Sui, la deidad que rige el año. Se entiende como un tiempo de atención especial, en el que lo que solía quedarse en segundo plano pasa al frente. Si eres Cabra de Fuego de 1967, además, tu combinación de animal y elemento vuelve exactamente sesenta años después: un ciclo completo que se cierra.',
      love:
        'En el amor, tu propio año puede dirigir la mirada hacia dentro. Percibes los estados de ánimo de los demás al instante; 2027 te propone tratar tus propias necesidades con esa misma delicadeza. ¿Qué te hace sentir a salvo, y lo pides en voz alta? En pareja, una conversación honesta sobre expectativas puede quitar presión. Si estás sin pareja, date tiempo: este año invita más a conocerte que a lucirte.',
      career:
        'En el trabajo pueden hacerse visibles asuntos que llevaban tiempo ahí: tareas que se te quedan pequeñas, demasiada carga o las ganas de un oficio más creativo. En lugar de cambiarlo todo a la vez, puede ayudarte elegir un solo frente y atenderlo con cuidado. El fuego del año alimenta tu tierra y puede darte valor para defender ideas propias. La generosidad es uno de tus rasgos, sobre todo con los demás; en tu año propio vale preguntarte si también te incluye a ti.',
      family:
        'Durante el año propio, la familia puede volverse importante como sostén o como espejo de viejos patrones. Quizá vuelvan recuerdos de anteriores años de la Cabra, como 1979, 1991, 2003 o 2015. ¿Qué ha cambiado desde entonces? Las amistades en las que no siempre eres tú quien ofrece merecen tu atención en 2027. Y si alguien que te quiere te regala algo rojo, como manda la costumbre, déjate querer sin devolver el favor enseguida.',
      wellbeing:
        'En el Běnmìngnián la tradición habla de tratarte con suavidad. En la práctica puede traducirse en menos compromisos, más descanso y lugares donde te sientas a gusto. Tu sensibilidad es un don; solo necesita también un sitio donde descansar.',
      tradition:
        'La costumbre más conocida del año propio es llevar algo rojo: ropa interior, un cordón o un colgante, a menudo regalo de la familia. Hay quien visita un templo para presentar sus respetos a Tai Sui. Es tradición y símbolo, no un blindaje. Tus aliados este año son el Conejo y el Cerdo, del mismo trígono, y el Caballo, tu amigo secreto. Tus números de la suerte se dan como el 2 y el 7; tus colores, el marrón, el rojo y el morado.',
      mantra: '«Cuidarme también es avanzar»',
      question: '¿Qué parte de ti, guardada desde hace años, merece salir a la luz en tu propio año?',
    },
    monkey: {
      relation: 'Vecino en el zodiaco · el fuego forja el metal',
      intro:
        'En la rueda zodiacal, el Mono viene justo después de la Cabra, aunque entre ambos no existe ninguna armonía ni choque clásicos. La tensión está en el elemento: el Mono es metal, y el fuego funde y moldea el metal. En el año de la Cabra de Fuego puedes notar más presión de lo habitual. Pero el fuego también es lo que, en la fragua, convierte un metal en bruto en una herramienta. 2027 puede ser el año en que tus talentos encuentren una forma más definida.',
      love:
        'En el amor aportas ingenio, curiosidad y variedad. La Cabra, en cambio, busca constancia y profundidad emocional. Tal vez notes en 2027 con más claridad cuándo usas el humor para esquivar la cercanía. Una conversación en la que no tengas que ser brillante puede transformar una relación más que cualquier sorpresa. Si estás sin pareja, puede ser revelador conocer a alguien que te aprecie no por tu chispa, sino por tu lado vulnerable.',
      career:
        'En el trabajo eres rapidez, inventiva y versatilidad. La presión externa, ya sean nuevas exigencias, estructuras más estrictas o críticas, puede sentirse este año como calor de horno. En vez de pelear contra ella, pregúntate qué habilidad se está afilando en el proceso. Tu cabeza disfruta de las soluciones ingeniosas; un año de Cabra recuerda que la fiabilidad a veces llega más lejos que la astucia, y que una respuesta sencilla y honesta no delata falta de imaginación.',
      family:
        'Te gusta moverte con tus amigos, y tu círculo suele ser amplio y variado. En el año de la Cabra puede valer más profundizar en unos cuantos vínculos que coleccionar otros nuevos. En la familia quizá seas quien desarma la tensión con un chiste. Observa si alguna broma está ocupando el lugar de una conversación seria que hace falta. Una palabra sincera en el momento justo acerca más que el mejor remate.',
      wellbeing:
        'El metal que pasa demasiado tiempo en el fuego pierde su temple. Regálate en 2027 ratos en los que no tengas que reaccionar: horas sin teléfono, juegos sin ganadores, movimiento al aire libre. Tu mente descansa cuando no necesita ser la más lista de la sala. El aburrimiento también está permitido, porque de las horas vacías suelen salir tus mejores ideas.',
      tradition:
        'Al Mono no le toca este año ningún gesto ante Tai Sui, porque su rama no está en choque ni en castigo con la de la Cabra. La tradición señala como aliados del año al Conejo, al Cerdo y al Caballo; rodearte de gente de esos signos se interpreta como buena compañía, sin más. Tus números, según la tradición china, son el 4 y el 9, y tus colores propicios, el blanco, el azul y el dorado, tonos de metal y de cielo.',
      mantra: '«El calor me templa, no me rompe»',
      question: '¿Qué ocurrencia tuya podrías cambiar este año por una conversación sin trucos?',
    },
    rooster: {
      relation: 'Sin relación de ramas · fuego yin sobre metal yin',
      intro:
        'La teoría de las ramas terrestres no establece un vínculo directo entre el Gallo y la Cabra. En los elementos, en cambio, 2027 coloca fuego yin sobre tu metal yin: un calor fino y constante que no estalla, pero tampoco se apaga. Imagina una vela que entibia poco a poco una pieza de plata. Para alguien que, como tú, prefiere tenerlo todo bajo control, el año puede convertirse en un ejercicio de serenidad. No hace falta pulir cada imperfección para que algo brille.',
      love:
        'Muestras cariño mejorando cosas: un consejo, un orden, una mirada crítica bien intencionada. En el año de la Cabra puede valer la pena entender el amor más como aceptación. ¿Qué te enamora de tu pareja justo en aquello que no es perfecto? Un elogio que no termine en matiz puede hacer más que diez sugerencias útiles. Si estás sin pareja, tal vez tu lista de requisitos sea tan exigente que nadie de carne y hueso cabe en ella.',
      career:
        'En el trabajo eres minuciosidad, precisión y fiabilidad. Si 2027 pide más flexibilidad, más improvisación o más atención al ánimo de los demás, puede costarte. A la vez, en un año tan suave tu exactitud vale todavía más, siempre que la ofrezcas con amabilidad. Una corrección dicha con calidez se escucha; la misma corrección hecha en público, a menudo no. Quizá tu mejor aportación este año sea enseñar tu método en lugar de cargar con todo el control de calidad.',
      family:
        'En casa sueles encargarte de horarios, citas y orden, algo valioso que a veces hace que los demás se sientan vigilados. El año de la Cabra te invita a soltar las riendas de vez en cuando y observar qué pasa si algo se hace de otra manera. Las amistades con personas creativas y poco convencionales pueden relajarte en 2027 y, de paso, despertar un lado juguetón que en el día a día tiene poco espacio.',
      wellbeing:
        'La presión lenta suele notarse tarde. Presta atención en 2027 a las señales discretas de tensión, como cuando las pequeñeces te irritan más de lo normal. Un ritual matutino que sea solo tuyo puede evitar que empieces el día en modo batalla. La belleza también equilibra: flores sin motivo, un concierto, una mesa que no sea de trabajo.',
      tradition:
        'El Gallo no figura entre los signos que la costumbre invita a «honrar a Tai Sui» en 2027, así que este año no hay ritual pendiente para ti. Como compañía favorable, la tradición nombra a los aliados de la Cabra: Conejo, Cerdo, Caballo y, por el grupo del fuego, Serpiente. A tu signo le corresponden tradicionalmente el 5, el 7 y el 8 como números de la suerte, junto al dorado, el marrón y el amarillo.',
      mantra: '«Lo imperfecto también brilla»',
      question: '¿Qué podrías dar por terminado este año aunque no quede perfecto?',
    },
    dog: {
      relation: 'Castigo (Xíng) y ruptura (Pò) · tierra que el fuego alimenta',
      intro:
        'Al Perro y a la Cabra los une, en la doctrina clásica, una doble tensión. Forman parte del castigo entre Buey, Cabra y Perro (丑未戌), que la tradición llama «castigo del poder», y además están en relación de ruptura (Pò, 戌未破). Detrás de esos nombres tan severos hay un tema sencillo: el deber, la lealtad y el reconocimiento que no llega. 2027 puede invitarte a mirar dónde entregas mucho y recibes poco, y si de verdad lo quieres así. Tu signo es tierra, y el fuego del año la alimenta.',
      love:
        'La fidelidad y el instinto de proteger te definen. Justo por eso, en un año de Cabra puede doler que el cariño no vuelva con la misma forma con que lo ofreces. En lugar de llevar la cuenta en silencio, ayuda una palabra clara: ¿qué te gustaría, concretamente? Quizá descubras que la otra persona simplemente expresa el amor de otra manera. Si estás sin pareja, pregúntate si atraes a quien necesita tus cuidados en lugar de a quien sabe devolverlos.',
      career:
        'En el trabajo eres quien defiende lo justo y lo bien hecho, a veces sin que nadie te lo pida. Si en 2027 hay decisiones que te parecen arbitrarias, tu sentido de la justicia puede encenderse. No todas las causas necesitan tu armadura completa; escoger dónde plantarte también es una forma de lealtad contigo. El tema del reconocimiento, tan propio de este año para tu signo, sugiere algo más: cuando tu esfuerzo pase desapercibido, puedes nombrarlo en voz alta sin sentir que presumes.',
      family:
        'Por tu gente eres capaz de todo, y eso es hermoso hasta que se convierte en costumbre de los demás. En 2027 quizá te descubras en un papel que no escogiste: el de quien media en todas las discusiones o acude a cada urgencia. La ruptura entre tu signo y la Cabra se puede leer como una grieta útil, porque deja ver qué reglas familiares ya no te quedan bien. Un no dicho con cariño también es un acto de lealtad.',
      wellbeing:
        'Quien siempre vigila descansa con dificultad. Permítete en 2027 tiempos en los que no estés a cargo de nadie: caminatas largas, una tarde con viejas amistades ante las que no tienes que demostrar nada, un día sin noticias. La justicia que aplicas a los demás también te corresponde, con la misma paciencia y la misma indulgencia.',
      tradition:
        'Con castigo y ruptura a la vez, el Perro está entre los animales a los que la costumbre recomienda «presentar respeto a Tai Sui» en 2027. Hay quien lo hace con una visita al templo al empezar el año, y hay quien prefiere llevar un objeto rojo como recordatorio; ambas cosas son gestos de tradición, no fórmulas mágicas. En el zodiaco chino, tus números de la suerte son el 3, el 4 y el 9; tus colores, el rojo, el verde y el morado.',
      mantra: '«Mi lealtad empieza por mí»',
      question: '¿A quién le has dicho que sí este año cuando por dentro ya sabías que era un no?',
    },
    pig: {
      relation: 'Triple armonía (Sān Hé) · el agua frente al fuego',
      intro:
        'Cerdo, Conejo y Cabra forman en la tradición china el triángulo de la madera (Sān Hé, 亥卯未). El Cerdo lo abre y la Cabra lo cierra, así que en 2027 tienes con el año un parentesco de familia. En los elementos, sin embargo, hay un roce interesante: tu signo es agua y el año es fuego. Armonía y tensión al mismo tiempo pueden hacer de 2027 un año para reajustar la cercanía y los límites, como quien regula la temperatura de una casa llena de invitados.',
      love:
        'Tu calidez y tu generosidad se notan, y disfrutas la vida en pareja. El año de la Cabra comparte tu gusto por el placer y lo acogedor, así que el amor en 2027 puede volverse sensual y tierno. Al mismo tiempo, la imagen del agua y el fuego recuerda que dos personas pueden tener temperaturas distintas. Si te adaptas siempre para conservar la armonía, comprueba si tu propio ritmo todavía tiene sitio. Si estás sin pareja, las conexiones quizá surjan donde se come, se ríe o se celebra.',
      career:
        'En lo profesional, el año puede crear buen clima para el trabajo en equipo, la hospitalidad, el cuidado de otros o los proyectos creativos. Tu buena disposición es una ventaja, aunque puede llevarte a asumir más de lo acordado. Un límite sencillo, como decidir de antemano cuántos favores caben en tu semana, puede dejarte disfrutar sin perder claridad. Las grandes promesas ajenas merecen que las examines con calma antes de sumarte.',
      family:
        'La hospitalidad es una de tus mejores caras. En 2027 tu casa puede convertirse en punto de encuentro para familia y amigos, y eso encaja con el ánimo sociable del año de la Cabra. Solo cuida que dar y recibir sigan en equilibrio. La armonía con el Conejo y la Cabra puede notarse también en que las personas de esos signos te resulten cercanas. Tómalo como una idea amable, no como regla: lo que cuenta es quién te hace bien.',
      wellbeing:
        'El agua puede apagar el fuego o dejarse templar por él. Para tu bienestar en 2027, la imagen sugiere elegir con intención qué te calienta y qué te agota. El disfrute es para ti una fuente de energía; el contrapeso quizá esté en moverte cerca del agua o en horas tranquilas que nadie planifica. Una noche a solas con un buen libro también puede llenarte tanto como una casa llena.',
      tradition:
        'La tradición te cuenta entre los aliados del año: con el Conejo y la Cabra formas el trígono de la madera, y por eso 2027 suele leerse como un año de buena compañía para el Cerdo. No hay ninguna costumbre de Tai Sui que te afecte. Según la astrología china, tus números de la suerte son el 2, el 5 y el 8, y tus colores, el amarillo, el gris y el marrón: tonos de tierra que hacen de puente entre tu agua y el fuego del año.',
      mantra: '«Mi puerta abierta también tiene marco»',
      question: '¿A qué mesa te sientas por gusto y a cuál solo por no decepcionar?',
    },
  },
}
