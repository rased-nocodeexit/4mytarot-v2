import type { BirthCardCopy } from '../birthCardContent'

export const es: BirthCardCopy = {
  title: 'Arcano de nacimiento: calcula tu carta del tarot gratis',
  description:
    'Calcula gratis tu arcano de nacimiento con tu fecha: carta de personalidad y carta del alma, con el cálculo paso a paso y los 22 arcanos.',
  h1: 'Calcula tu arcano de nacimiento en el tarot',
  lead:
    'Tu arcano de nacimiento, o carta de nacimiento del tarot, sale de tu fecha de nacimiento, y en realidad son dos cartas de los Arcanos Mayores: la carta de personalidad y la carta del alma. No se sacan del mazo, se calculan, y en el resultado ves la cuenta completa para poder comprobarla.',
  linkLabel: 'Calcular la carta de nacimiento del tarot',
  form: { day: 'Día', month: 'Mes', year: 'Año de nacimiento', submit: 'Calcular mi carta' },
  result: {
    overline: 'Tus cartas de nacimiento',
    personality: 'Carta de personalidad',
    soul: 'Carta del alma',
    both: 'Carta de personalidad y del alma',
    middle: 'Carta de enlace',
    calc: 'La cuenta',
    again: 'Calcular otra fecha',
    lexicon: '{card} en el léxico del tarot',
    yearCard: 'Calcular la carta del año',
    reading: 'Empezar una lectura',
  },
  howTitle: 'Cómo se calcula la carta de nacimiento',
  how: [
    'Suma el día, el mes y el año de tu nacimiento como números enteros. El 6 de mayo de 1969 da 6 + 5 + 1969 = 1980.',
    'Suma las cifras de ese número. Si el resultado es mayor que 22, vuelve a sumar sus cifras. El número que queda es el de tu carta de personalidad entre los Arcanos Mayores del tarot Rider-Waite-Smith. El 22 corresponde a la carta {c0}, que en el mazo lleva el número 0.',
    'Para la carta del alma, suma las cifras del número de la carta de personalidad hasta que quede una sola cifra. Si el primer resultado ya tiene una sola cifra, la carta de personalidad y la del alma son la misma.',
    'Hay un caso especial: el 19 se convierte primero en 10 y luego en 1. Quien tiene el 19 tiene por eso tres cartas: {c19}, {c10} y {c1}.',
    'Este método lo difundieron en los años ochenta las autoras estadounidenses Angeles Arrien y Mary K. Greer. A las cartas de nacimiento también se las llama cartas de vida.',
  ],
  example:
    'Ejemplo: 6 de mayo de 1969 → 6 + 5 + 1969 = 1980 → 1 + 9 + 8 + 0 = 18 → {c18} (carta de personalidad) → 1 + 8 = 9 → {c9} (carta del alma).',
  termsTitle: 'Carta de nacimiento, de personalidad y del alma: qué es cada una',
  terms: [
    {
      term: 'Carta de nacimiento o carta de vida',
      text: 'Dos nombres para lo mismo: las cartas que salen de la fecha de nacimiento y no cambian en toda la vida. Hay quien llama así solo a la carta de personalidad y quien se refiere a la pareja de cartas.',
    },
    {
      term: 'Carta de personalidad',
      text: 'La carta del primer número que resulta, de 22 o menos. Describe cómo sales al mundo: las cualidades que los demás ven, tu manera de actuar y los temas con los que tropiezas en el día a día.',
    },
    {
      term: 'Carta del alma',
      text: 'La carta del número de una sola cifra, siempre una de las nueve cartas del 1 al 9. Describe lo que te mueve por dentro: aquello que te importa aunque nadie lo vea.',
    },
    {
      term: 'Carta del año',
      text: 'Se calcula igual, pero con el año que te interesa en lugar del año de nacimiento. Por eso cambia cada año, mientras que las cartas de nacimiento se mantienen.',
    },
  ],
  tableTitle: 'Todas las cartas de nacimiento: número, personalidad y alma',
  tableIntro: 'La tabla muestra qué cartas corresponden a cada número, para que puedas comprobar tu resultado a mano.',
  tableHead: { number: 'Número', personality: 'Carta de personalidad', soul: 'Carta del alma' },
  tableNote:
    'El 1 no aparece en la tabla porque nunca sale como primer número. Para fechas de nacimiento entre 1900 y 2100, la suma de día, mes y año está entre 1902 y 2143, y las cifras de ninguno de esos números suman 1. Por eso la carta {c1} solo aparece como carta del alma del 10 y del 19.',
  listTitle: 'Los 22 Arcanos Mayores como carta de nacimiento',
  listIntro:
    'Cada carta describe una disposición y algo por aprender, no un destino fijado. Lee el texto de tu carta de personalidad y el de tu carta del alma: la imagen solo se forma al juntarlas.',
  cards: [
    'Como carta de nacimiento sale del 22, el único resultado de dos cifras que no tiene número propio en el mazo. Describe a personas que prefieren ponerse en marcha antes que planear mucho, y a las que un final abierto asusta menos que uno ya decidido. Tu punto fuerte es la mirada sin prejuicios: preguntas lo que otros dan por resuelto. Lo que toca aprender es seguir adelante cuando se pasa el encanto del comienzo. La acompaña como carta del alma {c4}, que recuerda que la libertad necesita un suelo donde aterrizar.',
    'Con las fechas de nacimiento actuales esta carta nunca es la de personalidad: es la carta del alma que acompaña a {c10} y a {c19}. Representa la capacidad de hacer algo con lo que hay: sobre la mesa están la vara, la copa, la espada y la moneda, y no falta nada. Como carta del alma pregunta menos por el talento que por el rumbo: ¿a qué le das tu atención? Quienes la tienen suelen aprender que las cosas surten efecto cuando la palabra y el acto coinciden. Su sombra es el deslumbramiento: lucirse sin querer decir nada.',
    'Es la carta de quienes primero escuchan y después hablan. Como carta de nacimiento describe una percepción fina de los ambientes y de lo que se calla. Necesitas retirarte para saber qué piensas, y las decisiones con prisa te sientan peor que las que han podido madurar. Lo que toca aprender es fiarte de lo que sabes y decirlo, en vez de guardártelo. Como carta del alma acompaña a {c11} y a {c20}, y a las dos les deja la misma pregunta: ¿qué dice la voz interior antes de juzgar?',
    'Esta carta habla del crecimiento al que se le da tiempo. Como carta de nacimiento describe a personas que saben hacer prosperar las cosas: un proyecto, un jardín, una casa, otras personas. Percibes el mundo sobre todo por los sentidos y estás a gusto donde hay abundancia y belleza. Lo que toca aprender es la medida del cuidado: dar sin olvidarte de ti y soltar lo que ya ha crecido. Como carta del alma acompaña a {c12} y a {c21} y a las dos les aporta paciencia. Hay cosas que no se pueden acelerar, solo alimentar.',
    'Es la carta del orden que sostiene. Como carta de nacimiento describe a personas que asumen responsabilidades, crean estructuras y cumplen su palabra. Piensas en términos de quién se ocupa de qué y dónde están los límites, y con eso das seguridad a los demás, a veces más de la que piden. Lo que toca aprender es distinguir entre dirigir y controlar: la norma está para las personas y no al revés. Como carta del alma acompaña a {c13} y a {c0}. A una le da fuerza para reconstruir después de un final; a la otra, un punto firme desde el que partir.',
    'Esta carta representa el saber que se transmite. Como carta de nacimiento describe a personas para quienes los valores, los rituales y la pertenencia son importantes, y a las que les gusta enseñar, acompañar o mediar. Preguntas para qué sirve una norma y te sientes en casa donde un grupo sostiene algo en común. Lo que toca aprender es examinar lo heredado en vez de aceptarlo o rechazarlo sin más, y dar con la convicción que queda cuando nadie mira. Como carta del alma acompaña a {c14} y le da una vara interior para medir la mezcla justa.',
    'Esta carta trata menos del romance que de la elección. Como carta de nacimiento describe a personas que se entienden a sí mismas a través del vínculo: en la conversación, frente al otro, al sopesar dos posibilidades. Notas enseguida si algo va contigo y lo pasas mal cuando tienes que actuar contra tus valores. Lo que toca aprender es la decisión entera: decir sí y dejar ir de verdad lo que ese sí descarta. Como carta del alma acompaña a {c15}, y ahí muestra que detrás de todo lazo que se ha vuelto una atadura hubo una elección libre.',
    'Es la carta de la dirección. Como carta de nacimiento describe a personas de voluntad fuerte que necesitan una meta y se inquietan cuando nada avanza. Las dos esfinges que tiran del carro miran hacia lados distintos, y tu arte consiste en mantener juntos impulsos contrarios sin acallar ninguno. Lo que toca aprender es que la velocidad no es lo mismo que el avance y que no toda resistencia es un adversario. Como carta del alma acompaña a {c16} y le da la capacidad de retomar el rumbo después de una ruptura.',
    'La carta muestra a una mujer que cierra con calma las fauces de un león, sin arma alguna. Como carta de nacimiento describe a personas cuya fuerza es silenciosa: paciencia, calidez, aguante. Sabes tratar con emociones intensas, las tuyas y las ajenas, sin aplastarlas. Lo que toca aprender es no domar la rabia y el deseo hasta que no quede nada, sino usarlos como impulso. Como carta del alma acompaña a {c17}, porque la esperanza necesita constancia para ser algo más que un pensamiento agradable.',
    'La figura de esta carta lleva su propio farol. Como carta de nacimiento describe a personas que van al fondo de las cosas y necesitan distancia para hacerlo. Aprendes mejor a solas y a tu ritmo, y las respuestas superficiales rara vez te bastan. Muchas personas con esta carta acaban siendo consejeras muy buscadas precisamente porque no se imponen. Lo que toca aprender es usar el retiro como fuente y no como escondite, y compartir lo encontrado. Como carta del alma acompaña a {c18} y le presta una luz para los tramos confusos.',
    'Como carta de personalidad describe a personas que notan pronto los cambios y saben adaptarse a una situación nueva. Piensas en ciclos: lo que está arriba no se queda arriba y lo que está abajo no se queda abajo, y eso te mantiene más tranquilo que a otros cuando algo gira. Lo que toca aprender es distinguir lo que puedes influir de aquello con lo que solo cabe acompasarse. Tu carta del alma es entonces {c1}: donde la rueda trae el cambio, ella pregunta qué haces con él. En el trío del 19, esta carta queda además entre {c19} y {c1}.',
    'La figura sostiene una balanza y una espada: sopesar y decidir. Como carta de personalidad describe a personas con un sentido muy marcado de lo justo, que relacionan causa y consecuencia y responden de sus decisiones. Llevas mal lo que no cuadra y quieres saber cómo fue algo en realidad. Lo que toca aprender es ser justo sin volverte duro, también contigo. La carta del alma que la acompaña es {c2}. Añade al juicio claro lo que no se puede demostrar y recuerda que lo no dicho también forma parte de la verdad.',
    'La figura cuelga por voluntad propia: tiene el rostro sereno y un halo alrededor de la cabeza. Como carta de personalidad describe a personas que ven las cosas de un modo distinto al de la mayoría y saben esperar a que una respuesta madure. A menudo encuentras la solución justo cuando dejas de forzarla. Lo que toca aprender es distinguir la entrega del estancamiento y no sacrificarte por los demás cuando hace falta un no claro. La carta del alma que la acompaña es {c3}, que convierte la pausa en un tiempo en el que algo crece.',
    'En el tarot esta carta representa el final de una etapa, no la muerte física, y lo mismo vale para la carta de nacimiento. Como carta de personalidad describe a personas que conocen bien las transiciones: notas pronto cuándo algo se ha acabado y sabes soltar donde otros aún se aferran. Con frecuencia acompañas a otros en sus cambios. Lo que toca aprender es no cerrar antes de tiempo y despedir como es debido lo que termina. La carta del alma que la acompaña es {c4}: una vez despejado el terreno, vuelve a construir y da al cambio una forma firme.',
    'La carta muestra a un ángel que trasvasa agua entre dos copas. Como carta de personalidad describe a personas que unen contrarios: haces de puente, mezclas y das con la dosis adecuada. Los extremos no van contigo, y alcanzas tus metas más por constancia que por golpes de fuerza. Lo que toca aprender es no confundir el equilibrio con el miedo al conflicto, porque a veces una mezcla necesita un ingrediente bien definido. La carta del alma que la acompaña es {c5}. Le da a tu sentido de la medida una convicción por la que guiarte.',
    'Esta carta pone nombre a aquello a lo que nos apegamos. Como carta de personalidad describe a personas con mucho apetito de vida, humor y una mirada precisa para el poder, el deseo y la dependencia, en sí mismas y en los demás. Los tabúes te impresionan poco y dices lo que suele callarse. Las cadenas de la imagen cuelgan flojas del cuello. Lo que toca aprender es reconocer qué te ata y decidir si lo quieres. La carta del alma que la acompaña es {c6}, que recuerda que todo lazo sigue siendo una elección que se puede renovar o deshacer.',
    'La carta muestra el momento en que se derrumba algo insostenible. Como carta de personalidad describe a personas que soportan mal las falsas seguridades: dices la verdad incómoda y pones en movimiento situaciones atascadas, no siempre para alegría de todos. Las crisis te asustan menos que a otros porque sabes que después llega la claridad. Lo que toca aprender es no derribar lo que solo necesitaba un arreglo. La carta del alma que la acompaña es {c7}, que da a esa energía liberadora una dirección para que tras la sacudida empiece un camino.',
    'En el mazo esta carta viene después de la torre que cae: luego se vuelve a ver el cielo. Como carta de personalidad describe a personas que dan confianza a los demás sin maquillar nada. Tienes olfato para lo que sería posible y sigues fiel a tus ideales incluso en épocas grises. La mujer de la imagen vierte agua en la tierra y en el estanque, porque dar y reponer van juntos. Lo que toca aprender es convertir la visión en un primer paso. Ahí ayuda la carta del alma {c8}, con paciencia y aguante.',
    'La luz de esta carta alumbra solo a medias: se ven los contornos, no los detalles. Como carta de personalidad describe a personas con mucha imaginación, sueños vívidos y una gran sensibilidad para los ambientes. Percibes lo que hay bajo la superficie y a menudo tienes talento creativo o don de gentes. Lo que toca aprender es separar la intuición del temor, porque no todo sentimiento es un hecho. En eso ayuda la carta del alma {c9}. Representa una luz propia con la que compruebas paso a paso qué hay de verdad.',
    'Es la única carta de personalidad con dos acompañantes: el 19 se vuelve 10 y el 10 se vuelve 1. Describe a personas que irradian calidez, a las que les gusta dejarse ver y que contagian su alegría de vivir. Sales al mundo con franqueza y muestras lo que sabes hacer. Lo que toca aprender es aceptar también los días en que no brillas y dejar que otros brillen a tu lado. La carta {c10} aporta la certeza de que todo va por fases. La carta del alma {c1} pregunta hacia dónde quieres dirigir tu energía.',
    'En la imagen, unas personas se levantan porque las llaman. Como carta de personalidad describe a quienes revisan su vida una y otra vez y son capaces de un nuevo comienzo que es más que un cambio de lugar. Sabes hacer balance, perdonar y cerrar a conciencia una etapa antigua. A menudo sientes con claridad a qué te sientes llamado. Lo que toca aprender es juzgarte a ti y a los demás con suavidad y no esperar la gran llamada. La carta del alma {c2} te ayuda a oír esa llamada en voz baja y desde dentro.',
    'Con esta carta terminan los Arcanos Mayores: se cierra un círculo. Como carta de personalidad describe a personas que tienen presente el conjunto, llevan las cosas hasta el final y se mueven con soltura en muchos ambientes. Unes lo que va junto y quedas en paz cuando algo sale redondo. Lo que toca aprender viene después del cierre: no quedarte en lo acabado, sino empezar el círculo siguiente y tolerar lo que está a medias. La carta del alma {c3} se encarga de que el gusto por crecer pese más que el resultado terminado.',
  ],
  useTitle: 'Qué puedes hacer con tus cartas de nacimiento',
  use: [
    'Lee las dos cartas como pareja: la de personalidad muestra cómo actúas; la del alma, por qué.',
    'Mira las imágenes con calma. ¿Qué detalle ves primero y cuál te incomoda? Eso suele decir más que cualquier interpretación.',
    'Fíjate cuando una de tus cartas de nacimiento aparece en una tirada: toca un tema que te acompaña de fondo.',
    'Compáralas con tu carta del año: las de nacimiento se quedan, la del año señala dónde está el peso de los próximos doce meses.',
    'Toma la descripción como una propuesta. Deja lo que no encaje: una cuenta no te conoce mejor que tú.',
  ],
  faq: [
    {
      q: '¿Qué diferencia hay entre la carta de personalidad y la carta del alma?',
      a: 'La carta de personalidad corresponde al primer número hasta 22 y describe cómo te muestras y actúas. La carta del alma corresponde a la cifra única que sale de ese número y describe lo que te mueve al hacerlo. Juntas se llaman cartas de nacimiento o cartas de vida.',
    },
    {
      q: '¿Por qué solo tengo una carta de nacimiento?',
      a: 'Cuando la primera suma de cifras ya tiene una sola cifra, por ejemplo 2002 → 4, no queda nada que reducir. Tu carta de personalidad y tu carta del alma son entonces la misma, y su tema se nota en ti con especial claridad.',
    },
    {
      q: '¿Por qué tengo tres cartas?',
      a: 'Solo pasa con el 19. Sus cifras suman 10 y las del 10 suman 1. Por eso a la carta de personalidad {c19} se añaden {c10} como carta de enlace y {c1} como carta del alma.',
    },
    {
      q: '¿Hay otras formas de calcular la carta de nacimiento del tarot?',
      a: 'Sí. Hay quien suma una a una todas las cifras de la fecha en vez de sumar primero día, mes y año. La carta del alma es la misma con los dos métodos; la de personalidad puede variar. También influye la numeración: en el tarot Rider-Waite-Smith {c8} es el 8 y {c11} el 11, y en el Tarot de Marsella es al revés. Esta página sigue a Arrien y Greer con la numeración Rider-Waite-Smith.',
    },
    {
      q: '¿Mi carta de nacimiento dice algo sobre mi futuro?',
      a: 'No. La carta de nacimiento es una imagen para pensar sobre ti, no una predicción ni un test de personalidad. No sustituye el consejo psicológico, médico o legal.',
    },
    {
      q: '¿En qué se diferencia de la carta del año?',
      a: 'La carta de nacimiento se calcula con el año en que naciste y no cambia nunca. La carta del año se calcula con el año del que se trate y por eso cambia cada año. Mucha gente lee su carta del año con sus cartas de nacimiento como fondo.',
    },
  ],
}
