/**
 * Calculadora del número de vida, Spanish (/es/calcular-numero-de-vida/). Written for the
 * Spanish-speaking market from the German original: "número de vida" is the dominant search
 * term, "camino de vida" and "número del destino" appear as synonyms.
 */
import type { LifePathContent } from '../content'

export const es: LifePathContent = {
  numberName: 'Número de vida {n}',
  colon: ': ',
  heading: 'Número de vida {n}: significado',
  anchor: 'numero-de-vida',
  keywordsLabel: 'Palabras clave del número de vida {n}',
  ids: {
    how: 'como-se-calcula',
    overview: 'resumen',
    numbers: 'numeros-del-1-al-9',
    masters: 'numeros-maestros',
    difference: 'numero-de-vida-y-numero-del-destino',
    limits: 'limites',
    tarot: 'tarot-y-numeros',
  },
  texts: [
    {
      number: 1,
      name: 'Iniciativa e independencia',
      keywords: ['Valentía', 'Voluntad', 'Nuevos comienzos'],
      essence:
        'El 1 es el número del comienzo. Con el número de vida 1 buscas tu propio camino y te cuesta limitarte a seguir a los demás. Muchas personas con este número descubren pronto que quieren tomar sus propias decisiones, incluso cuando un camino ya conocido sería más cómodo. La numerología asocia el 1 con la fuerza de voluntad, el coraje y el impulso de poner algo en marcha.',
      strengths:
        'Sabes decidirte mientras otros todavía dudan. Asumes responsabilidades sin pedir permiso y das a los proyectos el primer empujón. Los tropiezos suelen servirte de estímulo para intentarlo de otra manera la próxima vez.',
      shadows:
        'La otra cara de la independencia es la impaciencia. Aceptar ayuda puede parecerte una debilidad, y quien piensa distinto se convierte enseguida en un freno. A veces, detrás de ir por libre se esconde también el miedo a depender de alguien.',
      love:
        'En pareja necesitas espacio para tus propios planes y alguien a tu lado con personalidad propia. Para ti, la cercanía nace más de los proyectos compartidos que de consultarlo todo. Tu aprendizaje: escuchar antes de creer que ya conoces la solución.',
      work:
        'Trabajar por cuenta propia, emprender, liderar o construir algo nuevo encaja con el 1. Las jerarquías rígidas, sin margen para decidir, en cambio, te van quitando la energía poco a poco.',
      question: '¿En qué estás avanzando a solas cuando un compañero de camino te vendría bien?',
    },
    {
      number: 2,
      name: 'Vínculo y sensibilidad',
      keywords: ['Empatía', 'Equilibrio', 'Cooperación'],
      essence:
        'El 2 representa la pareja, el diálogo y el equilibrio entre dos polos. Con el número de vida 2 percibes los estados de ánimo antes de que nadie los exprese y notas lo que un grupo necesita en cada momento. Sueles actuar en segundo plano, pero con una influencia sorprendente, porque la gente confía en ti y se siente escuchada a tu lado.',
      strengths:
        'Tacto, paciencia y habilidad diplomática. Sabes mediar, unir posturas opuestas y ver detalles que a otros se les escapan. Para ti, cooperar no es una obligación, sino un talento que sostiene a equipos enteros.',
      shadows:
        'Como valoras la armonía, te tragas el enfado con facilidad y dices que sí cuando quieres decir que no. Las críticas te afectan mucho, y tus propias necesidades quedan relegadas hasta que el agotamiento las trae de vuelta.',
      love:
        'La pareja es un tema central en la vida del 2. Das mucho cariño y esperas a cambio fiabilidad y ternura. Puedes crecer si dejas de ver los conflictos como una amenaza para la relación y los entiendes como parte de una intimidad verdadera.',
      work:
        'Asesoría, cuidados y acompañamiento, trabajo en equipo, asistencia, mediación o música: allí donde importa la colaboración, tu fuerza sale a la luz. Los ambientes de codazos, en cambio, te desgastan mucho, y a menudo tardas en darte cuenta de cuánto.',
      question: '¿Qué «no» estás aplazando para mantener la paz?',
    },
    {
      number: 3,
      name: 'Expresión y alegría de vivir',
      keywords: ['Creatividad', 'Palabra', 'Ligereza'],
      essence:
        'El 3 es el número de la expresión. Con el número de vida 3 quieres compartir lo que pasa dentro de ti, ya sea con palabras, imágenes, música o simplemente charlando en la mesa de la cocina. Aportas ligereza allí donde estás y sueles encontrar un ángulo con humor para lo que a otros les pesa.',
      strengths:
        'Creatividad, facilidad de palabra y capacidad de entusiasmo. Sabes ganar a la gente para una idea y hacer contactos sin dejar de ser tú. El optimismo es para ti una actitud, no una pose.',
      shadows:
        'El 3 se dispersa con facilidad: demasiadas ideas y pocos finales. Cuando las cosas se ponen serias, desvías la atención con una broma o saltas al siguiente tema. También depender del aplauso puede convertirse en una trampa.',
      love:
        'Te enamoras con gusto y muestras tu cariño abiertamente. Una relación florece para ti cuando se ríe, se conversa y se viven cosas juntos. Los retos son las etapas de rutina y el valor de hablar también de lo que te hiere, no solo de los buenos momentos.',
      work:
        'Escribir, diseñar, enseñar, el marketing, el escenario o cualquier trabajo con mucho trato con el público encaja con el 3. Te sienta bien un marco que te ayude a terminar tus ideas, como plazos de entrega fijos o alguien que te pregunte cómo va todo.',
      question: '¿Qué proyecto a medias merece que esta vez lo termines?',
    },
    {
      number: 4,
      name: 'Estructura y constancia',
      keywords: ['Fiabilidad', 'Orden', 'Perseverancia'],
      essence:
        'El 4 recuerda las cuatro esquinas de unos cimientos. Con el número de vida 4 quieres construir algo que se sostenga. Valoras los procesos claros, los compromisos que se cumplen y los resultados que se pueden tocar. Donde otros sueñan, tú preguntas por el siguiente paso concreto, y luego lo das.',
      strengths:
        'Perseverancia, orden y minuciosidad. Aguantas cuando el primer entusiasmo ya se ha evaporado y eres la persona con la que se puede contar. Lo complejo lo divides en partes manejables.',
      shadows:
        'La seguridad puede volverse rigidez. Los cambios te despiertan más resistencia que curiosidad, y la exigencia contigo mismo se convierte fácilmente en perfeccionismo. Entonces, los descansos te parecen tiempo perdido.',
      love:
        'Demuestras el amor con hechos: estar presente, resolver asuntos, crear un hogar. La fidelidad y el compromiso son importantes para ti. Tu aprendizaje es poner en palabras también los sentimientos y dejar sitio a la espontaneidad sin que todo tenga que estar planeado.',
      work:
        'Los oficios, la técnica, la administración, las finanzas, la construcción, la logística o el control de calidad corresponden al 4. Te creces donde se valora el cuidado, los resultados se ven y nadie te exige improvisar a todas horas.',
      question: '¿Qué norma que te impusiste a ti mismo ya no te sirve hoy?',
    },
    {
      number: 5,
      name: 'Libertad y cambio',
      keywords: ['Curiosidad', 'Movimiento', 'Aventura'],
      essence:
        'El 5 está en el centro de los números del 1 al 9 y se considera el número del movimiento. Con el número de vida 5 sientes curiosidad por todo lo que aún no conoces: lugares, personas, ideas. El estancamiento te inquieta; la variedad, en cambio, te hace sentir vivo. Aprendes sobre todo probando.',
      strengths:
        'Capacidad de adaptación, valor para arriesgar y una mente despierta. Te orientas rápido en situaciones nuevas, conectas con personas muy distintas y detectas las oportunidades antes que nadie.',
      shadows:
        'La libertad puede convertirse en huida: de las obligaciones, del aburrimiento, de los sentimientos incómodos. La inquietud constante y la tendencia al exceso, ya sea de fiesta, de compras o trabajando, son los tropiezos típicos del 5.',
      love:
        'Necesitas una relación que pueda respirar. Los celos y el control ahogan tu cariño; descubrir cosas juntos lo alimenta. Una tarea pendiente es vivir el compromiso no como una jaula, sino como un lugar seguro desde el que salir a explorar.',
      work:
        'Los viajes, las ventas, los medios, el periodismo, los eventos, los idiomas o el trabajo por proyectos encajan con el 5. Un empleo sin margen de maniobra se te queda pequeño enseguida. Te va bien una tarea en la que ningún día se parezca al anterior, pero que te ate a un objetivo claro.',
      question: '¿De qué estás huyendo cuando lo que anhelas es variedad?',
    },
    {
      number: 6,
      name: 'Responsabilidad y cuidado',
      keywords: ['Cuidado', 'Armonía', 'Justicia'],
      essence:
        'El 6 es el número del cuidado y de la armonía en la convivencia. Con el número de vida 6 te sientes responsable del bienestar de los demás: familia, amistades, equipo o vecindario. La belleza, la justicia y un hogar acogedor te importan más de lo que quizá admites.',
      strengths:
        'Disposición a ayudar, fiabilidad y sentido del equilibrio. La gente acude a ti con sus preocupaciones porque escuchas y ofreces soluciones. Además, tienes un olfato fino para la estética y el ambiente.',
      shadows:
        'El cuidado puede volverse invasivo: a veces crees saber mejor que los demás lo que necesitan. Los ideales elevados traen decepciones, y quien siempre da acaba sintiéndose utilizado sin llegar a decirlo.',
      love:
        'El 6 busca una pareja profunda y comprometida, e invierte mucho en la familia y en un hogar compartido. Puedes crecer si aceptas el amor sin sentir que tienes que ganártelo y si confías en que el otro cometa sus propios errores.',
      work:
        'La educación, la sanidad, el trabajo social, la hostelería, el interiorismo o la asesoría están cerca del 6. Para ti es importante que tu trabajo aporte algo tangible a las personas. Cuida de no tapar todos los huecos que otros dejan abiertos.',
      question: '¿A quién le estás quitando una carga que podría llevar por sí mismo?',
    },
    {
      number: 7,
      name: 'Conocimiento e introspección',
      keywords: ['Profundidad', 'Análisis', 'Retiro'],
      essence:
        'El 7 se considera el número de la búsqueda de lo que hay detrás de las cosas. Con el número de vida 7 rara vez te conformas con la primera respuesta. Reflexionas, observas, lees, investigas, y necesitas momentos de retiro para ordenar tus ideas. Para ti el silencio no es vacío, sino una fuente.',
      strengths:
        'Agudeza analítica, profundidad y una intuición que se apoya en el conocimiento. Reconoces patrones, haces las preguntas adecuadas y las modas te impresionan poco. Tu opinión tiene peso porque está bien pensada.',
      shadows:
        'El retiro puede convertirse en aislamiento, y el pensamiento crítico, en desconfianza. Prefieres darle vueltas a los sentimientos antes que mostrarlos, y entonces los demás te perciben distante o inaccesible.',
      love:
        'Te abres despacio y solo a quien te inspira confianza. Una relación necesita para ti buenas conversaciones y el derecho a estar a solas. Tu aprendizaje: permitir la cercanía antes de haberlo entendido todo.',
      work:
        'La investigación, la ciencia, la informática, el análisis, la psicología, la filosofía o un oficio especializado encajan con el 7. Trabajas mejor con calma, autonomía y un tema en el que puedas sumergirte a fondo.',
      question: '¿Qué pregunta te haces desde hace tiempo, y a quién podrías planteársela en voz alta?',
    },
    {
      number: 8,
      name: 'Fuerza y realización',
      keywords: ['Determinación', 'Éxito', 'Responsabilidad'],
      essence:
        'El 8 une el mundo de las ideas con el de los resultados. Con el número de vida 8 quieres lograr algo visible y duradero. El éxito, la influencia, el dinero y el reconocimiento te acompañan como temas, no necesariamente porque los persigas, sino porque aprendes a manejarlos con responsabilidad.',
      strengths:
        'Capacidad para imponerte, talento organizativo y una mirada realista sobre lo posible. Sabes reunir recursos, dirigir personas y sacar adelante proyectos en fases difíciles. La presión te aclara las ideas más de lo que te pone nervioso.',
      shadows:
        'El 8 tiende a medirse por el rendimiento y el estatus. Entonces el control pesa más que la confianza y el trabajo más que el descanso. Los reveses pueden golpear tu autoestima con más fuerza de la que dejas ver.',
      love:
        'En el amor eres leal y protector, y quieres ofrecer seguridad a tu pareja. Procura que la relación no se convierta en otro proyecto que gestionar. La intimidad crece cuando también te permites mostrar debilidad y el otro te ve, por una vez, sin armadura.',
      work:
        'El emprendimiento, la dirección, el derecho, las finanzas, el sector inmobiliario o la política corresponden al 8. Necesitas responsabilidad y capacidad de decisión, y una meta que vaya más allá del beneficio. La justicia con las personas que trabajan contigo es tu verdadera prueba.',
      question: '¿Con qué mides tu valor cuando nadie ve tus resultados?',
    },
    {
      number: 9,
      name: 'Compasión y amplitud',
      keywords: ['Generosidad', 'Idealismo', 'Soltar'],
      essence:
        'El 9 cierra el ciclo de los números de una cifra y lleva en sí algo de todos ellos. Con el número de vida 9 miras más allá de tu propio mundo: la justicia, otras culturas y el panorama completo te ocupan. Muchas personas con el 9 viven su vida como una serie de cierres de los que puede brotar algo nuevo.',
      strengths:
        'Generosidad, tolerancia y un corazón grande. Puedes inspirar a otros, seguir tus ideales y soltar donde otros se aferran. El arte y la espiritualidad suelen atraerte de forma especial.',
      shadows:
        'Lo grande puede desplazar lo cercano: te ocupas del mundo y te olvidas de ti. Los ideales frustrados te vuelven amargo, y las despedidas te cuestan más de lo que parece desde fuera.',
      love:
        'Amas con generosidad y perdonas mucho. A veces buscas en una relación una misión o quieres salvar a alguien, en lugar de encontrarte con la persona de igual a igual. La pareja se vuelve plena cuando tú también te permites recibir.',
      work:
        'El trabajo social y humanitario, el arte, la enseñanza, la medicina, las organizaciones internacionales o la sostenibilidad encajan con el 9. Para ti el sentido importa al menos tanto como el sueldo. Donde notas que tu trabajo llega más allá de ti, encuentras una constancia sorprendente.',
      question: '¿Qué puedes cerrar para que haya sitio para algo nuevo?',
    },
    {
      number: 11,
      name: 'Intuición e inspiración',
      keywords: ['Clarividencia', 'Sensibilidad', 'Visión'],
      essence:
        'El 11 es el primer número maestro. Lleva dentro el 1 doble, voluntad propia e impulso, y se reduce al 2, el número de la sensibilidad. Con el número de vida 11 percibes mucho, a menudo más de lo que quisieras. Los numerólogos describen el 11 como el número de la inspiración: a veces las ideas te llegan como de la nada, y los demás notan que tocas algo que va más allá de lo cotidiano.',
      strengths:
        'Intuición, capacidad de inspirar y empatía. Sabes animar a las personas y formular visiones que dan orientación a otros. A menudo comprendes las conexiones antes de poder explicarlas.',
      shadows:
        'Tanta sensibilidad consume energía. El nerviosismo, las dudas sobre ti mismo y la sensación de no estar nunca a la altura de tus propias exigencias son temas típicos. Muchas personas con el 11 viven durante mucho tiempo sobre todo el 2, y eso no es una carencia, sino un camino.',
      love:
        'Buscas un alma afín y un intercambio profundo. Alguien que no se ría de tu sensibilidad y te dé calma vale para ti más que cualquier emoción fuerte.',
      work:
        'La orientación, el coaching, el arte, la enseñanza, las profesiones sanitarias, el acompañamiento espiritual o todo lo que inspire a las personas corresponde al 11. Son importantes los espacios de retiro para que el exceso de estímulos no te desborde.',
      question: '¿De qué presentimiento silencioso desconfiaste la última vez, y qué pasaría si fuera cierto?',
    },
    {
      number: 22,
      name: 'Llevar las visiones al mundo',
      keywords: ['Amplitud de miras', 'Construcción', 'Impacto'],
      essence:
        'El 22 se considera el más poderoso de los tres números maestros y a menudo se le llama «el número del constructor». Une la intuición del 11 con los pies en la tierra del 4, al que se reduce. Con el número de vida 22 no solo tienes grandes ideas, sino también lo necesario para hacerlas realidad piedra a piedra. No se trata tanto de la fama personal como de algo que sirva a muchas personas.',
      strengths:
        'Amplitud de miras, habilidad para planificar y perseverancia. Sabes traducir visiones en estructuras, reunir equipos y pensar en décadas en lugar de trimestres.',
      shadows:
        'La exigencia de hacer algo grande puede paralizar. Algunas personas con el 22 se sienten desbordadas y se refugian en la seguridad del 4; otras trabajan hasta agotarse. Te cuesta delegar el control, y los errores ajenos te los tomas enseguida como algo personal.',
      love:
        'Buscas una pareja que sostenga y crezca contigo, un equipo que construya algo en común. Procura que, junto a los grandes planes, quede tiempo suficiente para la ternura, el juego y la ligereza.',
      work:
        'La arquitectura, la ingeniería, la creación de empresas, las fundaciones, la política o las organizaciones con una misión social están cerca del 22. Necesitas proyectos cuyo impacto se mida en años y personas a las que puedas confiar responsabilidades.',
      question: '¿Qué paso pequeño y concreto haría hoy un poco más real tu gran idea?',
    },
    {
      number: 33,
      name: 'Una entrega que sostiene',
      keywords: ['Entrega', 'Enseñanza', 'Atención sanadora'],
      essence:
        'El 33 es el número maestro más raro: con este método de cálculo aparece en menos del uno por ciento de las fechas de nacimiento desde 1900. Se reduce al 6, el número del cuidado, y lleva por partida doble la creatividad del 3. Los numerólogos lo llaman el número del maestro o de la entrega incondicional. Con el número de vida 33 sientes una fuerte necesidad de estar ahí para los demás y aliviar su sufrimiento, a menudo desde muy joven.',
      strengths:
        'Compasión, paciencia, creatividad y la capacidad de sostener a las personas en tiempos difíciles. Sabes transmitir conocimientos con calidez y mantener unidas a las comunidades.',
      shadows:
        'El peligro del 33 es el sacrificio de uno mismo: aplazas tus propias necesidades hasta que el cuerpo o el ánimo marcan un límite. Los ideales elevados pueden transformarse en culpa cuando no consigues ayudar a todo el mundo.',
      love:
        'Amas con entrega y con una gran comprensión. Una relación se mantiene sana cuando no se convierte en una misión de rescate y te dejas cuidar tanto como cuidas tú.',
      work:
        'La enseñanza, la pedagogía, los cuidados, la terapia, el acompañamiento espiritual, los proyectos sociales y el trabajo artístico que conmueve a la gente corresponden al 33. Unos horarios claros y tus propios rituales de descanso no son para ti un lujo, sino una condición.',
      question: '¿Quién cuida de ti cuando tú cuidas de todos los demás?',
    },
  ],
  copy: {
    title: 'Calcular número de vida: numerología y significado',
    description:
      'Calcula tu número de vida con tu fecha de nacimiento: ve cada paso del cálculo y el significado de los números 1 al 9 y de los maestros 11, 22 y 33.',
    h1: 'Calcular tu número de vida',
    linkLabel: 'Calcular número de vida',
    home: 'Inicio',
    lead: 'Tu número de vida sale de tu fecha de nacimiento. Introduce el día, el mes y el año: la calculadora te muestra cada paso de la cuenta, el resultado y su significado, para los números del 1 al 9 y los números maestros 11, 22 y 33.',
    form: { day: 'Día', month: 'Mes', year: 'Año de nacimiento', submit: 'Calcular mi número de vida' },
    result: {
      overline: 'Tu número de vida',
      calc: 'Cálculo',
      day: 'Día',
      month: 'Mes',
      year: 'Año',
      sum: 'Suma',
      masterKept: 'Número maestro, no se reduce',
      master: 'Número maestro con el número base {root}',
      readMore: 'Leer el significado del número de vida {n}',
      readRoot: 'Leer el número base {root}',
      again: 'Calcular otra fecha',
      birthCard: 'Calcular tu carta de nacimiento del tarot',
    },
    howTitle: 'Cómo se calcula el número de vida',
    how: [
      'Reduce el día de tu nacimiento a una sola cifra: suma sus dígitos hasta que quede un número de un dígito. El día 17 se convierte en 1 + 7 = 8.',
      'Haz lo mismo con el mes y el año de nacimiento. Diciembre (12) pasa a ser 1 + 2 = 3, y el año 1992 da 1 + 9 + 9 + 2 = 21 y, de ahí, 2 + 1 = 3.',
      'Suma los tres resultados y vuelve a sumar los dígitos hasta obtener una sola cifra: 8 + 3 + 3 = 14, 1 + 4 = 5. Ese es el número de vida de alguien nacido el 17 de diciembre de 1992.',
      'Si en algún paso aparece 11, 22 o 33, el número se queda así. Son los números maestros: no se reducen más, aunque también se lee su número base (11 → 2, 22 → 4, 33 → 6).',
    ],
    example:
      'Ejemplo con día bisiesto: 29 de febrero de 1996 → día 2 + 9 = 11 (número maestro, se mantiene), mes 2, año 1 + 9 + 9 + 6 = 25 → 2 + 5 = 7 → 11 + 2 + 7 = 20 → 2 + 0 = 2. Número de vida 2.',
    methodTitle: 'Por qué otras calculadoras a veces dan otro resultado',
    method:
      'Hay dos maneras habituales de hacer la cuenta. Esta calculadora reduce primero el día, el mes y el año por separado, como enseñan muchos manuales de numerología. Otras suman de una vez los ocho dígitos de la fecha. Para los números del 1 al 9 el resultado es siempre el mismo; solo con los números maestros pueden diferir. El 25 de diciembre de 1985 da, calculado por partes, 7 + 3 + 5 = 15 → 6, y sumando todos los dígitos juntos, 33. En ambos casos, el número base es el 6.',
    overviewTitle: 'Todos los números de vida de un vistazo',
    numbersTitle: 'Los números de vida del 1 al 9 y su significado',
    numbersIntro:
      'Cada número describe inclinaciones, aprendizajes y tensiones típicas, no rasgos fijos. Lee los textos como una invitación a observarte y quédate con lo que te resulte coherente.',
    mastersTitle: 'Los números maestros 11, 22 y 33',
    mastersIntro:
      'Si tu cálculo da 11, 22 o 33, los numerólogos hablan de un número maestro. Se considera una forma concentrada de su número base: más potencial, pero también más tensión. Por eso conviene leer también el texto del número base; muchas personas con un número maestro se reconocen allí al menos igual de bien.',
    labels: {
      essence: 'Esencia',
      strengths: 'Fortalezas',
      shadows: 'Sombras',
      love: 'Amor y relaciones',
      work: 'Trabajo',
      question: 'Pregunta para reflexionar',
      master: 'Número maestro · número base {root}',
      root: 'Leer el número base {root}',
    },
    difference: {
      title: 'Número de vida y número del destino: la diferencia',
      paragraphs: [
        'En español los nombres no siempre coinciden. Lo que aquí llamamos número de vida aparece también como «camino de vida», «número del camino de vida» o «sendero de vida», y algunas webs lo llaman «número del destino». Si buscas ese número y debe salir de tu fecha de nacimiento, estás en el lugar adecuado.',
        'En la numerología pitagórica, sin embargo, el número del destino o número de expresión suele ser otra cosa: un número que se obtiene de tu nombre completo de nacimiento. Cada letra recibe un valor del 1 al 9 (A, J y S valen 1; B, K y T valen 2, y así sucesivamente), y la suma se reduce igual que con la fecha.',
        'Los dos números responden a preguntas distintas: el número de vida, que sale de la fecha de nacimiento, describe en numerología el camino y las lecciones que te tocan; el número del nombre habla más bien de talentos y de tu forma de expresarte. Esta calculadora solo calcula el número de vida. Fíjate en qué número se refiere cada fuente, o acabarás comparando dos cosas diferentes.',
      ],
    },
    limits: {
      title: 'Los límites de la numerología',
      paragraphs: [
        'La numerología es un sistema simbólico, no una ciencia. Ningún estudio demuestra que la suma de las cifras de una fecha de nacimiento diga algo sobre el carácter, las relaciones o el éxito profesional. Los significados de los números se basan en la tradición y la interpretación, no en mediciones.',
        'Hasta el método de cálculo es una convención: reducir el día, el mes y el año por separado o sumar todas las cifras juntas, y aceptar o no el 33 como número maestro, cambia de una escuela a otra. Un número de vida «correcto» en sentido científico no existe.',
        'Aun así, el número de vida puede ser útil como espejo. Los textos te ofrecen palabras para pensar en ti: ¿en qué me reconozco y en qué no estoy de acuerdo? Precisamente el desacuerdo suele decir mucho. El número no anticipa tu futuro y, en las decisiones importantes, no sustituye ni tu propio criterio ni el consejo profesional sobre salud, dinero o asuntos legales.',
      ],
    },
    tarot: {
      title: 'Números en el tarot: carta de nacimiento y carta del año',
      text: 'En el tarot la fecha de nacimiento también tiene su papel. Para la carta de nacimiento del tarot se suman el día, el mes y el año, y se reducen hasta llegar a uno de los 22 Arcanos Mayores. La carta del alma, que queda al final, lleva siempre el mismo número que el número base de tu número de vida: con el número de vida 7 es «El Carro» (VII), con el 11, «La Sacerdotisa» (II). La carta del año del tarot usa el año que te interesa en lugar del año de nacimiento y muestra un tema para esos doce meses.',
      birthCard: 'Calcular la carta de nacimiento del tarot',
      yearCard: 'Calcular la carta del año',
    },
    faqTitle: 'Preguntas frecuentes sobre el número de vida',
    faq: [
      {
        question: '¿Cómo calculo mi número de vida?',
        answer:
          'Reduce el día, el mes y el año de nacimiento a la suma de sus dígitos, suma los tres resultados y vuelve a sumar los dígitos hasta que quede un número del 1 al 9. El 11, el 22 y el 33 se mantienen como números maestros. La calculadora de arriba te muestra cada paso.',
      },
      {
        question: '¿Cuál es el mejor número de vida?',
        answer:
          'Ninguno. Cada número tiene fortalezas y sombras, y los números maestros tampoco son un rango superior, sino un matiz distinto. Más útil que comparar es preguntarte qué te da que pensar el texto sobre ti.',
      },
      {
        question: '¿Qué es un número maestro?',
        answer:
          'En numerología, el 11, el 22 y el 33 no se reducen más. Se consideran una forma intensificada de sus números base 2, 4 y 6, con más potencial y también más tensión. Que aparezca o no un número maestro por el camino depende también del método de cálculo.',
      },
      {
        question: '¿Por qué otra calculadora me da un número de vida distinto?',
        answer:
          'Casi siempre porque suma todos los dígitos de la fecha a la vez, en lugar de reducir el día, el mes y el año por separado. Para los números del 1 al 9 ambos métodos coinciden siempre; solo hay diferencias con los números maestros. El número base sigue siendo el mismo.',
      },
      {
        question: '¿El número de vida cambia a lo largo de la vida?',
        answer:
          'No, depende solo de la fecha de nacimiento. Lo que cambia cada año es el número del año personal, que se calcula con el año en curso en lugar del año de nacimiento. En el tarot le corresponde la carta del año.',
      },
      {
        question: '¿El número de vida es lo mismo que el número del destino?',
        answer:
          'Depende de la fuente: algunas webs en español usan ambos nombres para el número que sale de la fecha de nacimiento. En la numerología pitagórica, en cambio, el número del destino suele ser el que se calcula con el nombre de nacimiento. Encontrarás más detalles en el apartado «Número de vida y número del destino».',
      },
      {
        question: '¿Cómo se calcula si naciste un 29 de febrero?',
        answer:
          'Con total normalidad, usando el día 29 y el mes 2. El 29 da 2 + 9 = 11, un número maestro que se mantiene en el día. Más arriba, en el apartado sobre el cálculo, tienes un ejemplo con esta fecha.',
      },
    ],
  },
}
