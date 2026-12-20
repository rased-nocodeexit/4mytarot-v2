import type { YearCardReflectionTexts } from './types'

export const yearCardReflectionES: YearCardReflectionTexts = {
  labels: {
    path: 'Cómo se ha calculado tu carta',
    questions: 'Preguntas para tu año',
    example: 'Cómo puedes trabajar con la carta',
  },
  method: {
    title: 'Nuestro método de cálculo y la numeración de las cartas',
    ours: [
      'Sumamos el día y el mes de tu cumpleaños al número completo del año que eliges. Después sumamos las cifras del total, una y otra vez, hasta que el número sea 22 o menor. Tu año de nacimiento no entra en el cálculo, y el 29 de febrero cuenta como 29 + 2 en cualquier año.',
      'El resultado es el número de la carta en el tarot Rider-Waite-Smith: La Fuerza es la VIII y La Justicia, la XI. El 22 corresponde a El Loco, que en la baraja lleva el número 0. Así, el resultado siempre es uno de los 22 Arcanos Mayores.',
    ],
    differTitle: 'Por qué otras calculadoras pueden dar otra carta',
    differ: [
      {
        title: 'Cifras en lugar de números',
        text: 'Algunas calculadoras descomponen primero la fecha y el año en cifras sueltas. Para el 14 de marzo de 2027 nosotros calculamos {ourSteps} ({ourCard}), mientras que la simple suma de cifras da {digitSteps} ({digitCard}).',
      },
      {
        title: 'Otras reglas de reducción',
        text: 'Algunas siguen reduciendo hasta que solo queda una cifra del 1 al 9, restan 22 a los totales grandes en lugar de sumar sus cifras o no cuentan el 22 como El Loco.',
      },
      {
        title: 'Otra numeración',
        text: 'En el Tarot de Marsella y en el tarot Thoth, La Justicia es la VIII y La Fuerza, la XI (en el Thoth se llaman Ajuste y Lujuria). Si calculas con esa numeración, el 8 y el 11 llevan a la otra carta.',
      },
      {
        title: 'Otro año, otro punto de partida',
        text: 'Si sumas tu año de nacimiento, obtienes tu carta de nacimiento, no tu carta del año. Además, hay quien hace empezar la carta del año en su cumpleaños, de modo que hasta entonces sigue valiendo la del año anterior. Nosotros calculamos con exactamente el año que eliges.',
      },
      {
        title: 'La carta del año para todos',
        text: 'Algunas páginas solo suman las cifras del año. Esa carta es la misma para todo el mundo; también te la mostramos, como «carta del año».',
      },
    ],
    note: 'Ninguna de estas variantes es más correcta que las demás. Lo importante es que te quedes con un método, para poder comparar tus cartas del año a lo largo del tiempo.',
  },
  cards: [
    {
      questions: [
        '¿En qué te gustaría probar algo nuevo este año sin saberlo todo de antemano?',
        '¿Qué preocupación te ha impedido hasta ahora empezar sin más?',
        '¿Qué harías si te permitieras equivocarte?',
      ],
      example:
        'Proponte cada trimestre algo que no hayas hecho nunca: un curso, una excursión en solitario, una afición nueva. Después, anota en pocas líneas qué has aprendido sobre ti.',
    },
    {
      questions: [
        '¿Qué habilidad apenas usas, aunque te resulte fácil?',
        '¿Qué proyecto aplazas aunque ya tengas lo necesario para empezarlo?',
        '¿Cuál sería un primer paso concreto que podrías dar esta semana?',
      ],
      example:
        'Escribe un proyecto que lleves tiempo con ganas de hacer y enumera debajo todo lo que ya aportas para lograrlo. Luego reserva en tu agenda una fecha fija para el primer paso.',
    },
    {
      questions: [
        '¿Cuándo te guio bien tu intuición por última vez?',
        '¿Dónde necesitas más silencio para oír lo que de verdad quieres?',
        '¿Qué pregunta puedes dejar abierta este año en lugar de responderla enseguida?',
      ],
      example:
        'Antes de una decisión importante, date un día y apunta tu primera intuición antes de reunir argumentos. A final de año, repasa cuántas veces te ha aconsejado bien.',
    },
    {
      questions: [
        '¿Qué te gustaría hacer crecer este año: en ti, en una relación o en tu hogar?',
        '¿Cómo te cuidas a ti mientras estás para los demás?',
        '¿Dónde puedes permitirte disfrutar más en lugar de solo rendir?',
      ],
      example:
        'A principios de año, planta algo (una maceta de hierbas aromáticas, un pequeño huerto) o empieza un proyecto creativo y dedícale atención con regularidad. Mientras lo cuidas, pregúntate qué necesita cuidado ahora en tu vida.',
    },
    {
      questions: [
        '¿Qué ámbito de tu vida necesita más estructura este año?',
        '¿De qué estás dispuesto a hacerte responsable?',
        '¿Dónde te gustaría poner límites más claros?',
      ],
      example:
        'Para una meta que te importe, traza un plan sencillo con tres etapas y apúntalas en tu calendario. Dedica diez minutos cada mes a comprobar en qué punto estás.',
    },
    {
      questions: [
        '¿Qué valores te gustaría vivir de forma más consciente este año?',
        '¿De quién te gustaría aprender y a quién podrías enseñarle algo?',
        '¿Qué norma o costumbre te ayuda de verdad y cuál has adoptado sin más?',
      ],
      example:
        'Elige un tema en el que quieras profundizar este año y busca un curso, un libro o una persona de la que aprender. Más adelante, transmite lo aprendido a otra persona.',
    },
    {
      questions: [
        '¿Qué decisión tienes por delante que quieras tomar de todo corazón?',
        '¿Qué relaciones te hacen bien y cuáles te quitan energía?',
        '¿En qué no encajan todavía tus decisiones con tus valores?',
      ],
      example:
        'Cuando tengas que elegir, escribe qué valor tuyo refuerza cada opción. Además, reserva cada mes un rato para alguien que te importe.',
    },
    {
      questions: [
        '¿Qué meta te gustaría alcanzar antes de que acabe el año?',
        '¿Qué fuerzas dentro de ti tiran en direcciones distintas?',
        '¿Qué te ayuda a mantener el rumbo cuando sopla el viento en contra?',
      ],
      example:
        'Formula una meta clara para el año y escríbela en una nota que cuelgues bien a la vista. Cada domingo, apunta un paso que te acerque a ella durante la semana siguiente.',
    },
    {
      questions: [
        '¿En qué situación te gustaría reaccionar este año con más calma y paciencia?',
        '¿Dónde podrías tratarte con más amabilidad?',
        '¿Qué valor llevas dentro que quizá los demás aún no ven?',
      ],
      example:
        'Cuando algo te altere, respira hondo tres veces antes de responder y, por la noche, anota cómo fue la conversación. Al cabo de unas semanas verás cuánta fuerza hay en la serenidad.',
    },
    {
      questions: [
        '¿Qué es lo que de verdad te importa cuando apagas el ruido del día a día?',
        '¿Cuánto tiempo a solas necesitas para pensar con claridad?',
        '¿Qué respuesta llevas tiempo buscando en los demás que quizá esté dentro de ti?',
      ],
      example:
        'Una vez al mes, reserva media mañana o media tarde sin móvil ni citas, para pasear, escribir en tu diario o simplemente estar en silencio. Después, anota los pensamientos que hayan surgido.',
    },
    {
      questions: [
        '¿Qué cambio se está anunciando y cómo te gustaría recibirlo?',
        '¿Qué está en tus manos y qué puedes soltar?',
        '¿Qué oportunidad podría abrirse si te mantienes flexible?',
      ],
      example:
        'A principios de año, escribe qué ámbitos de tu vida están cambiando. Cuando se abra una puerta inesperada, pregúntate de forma consciente si quieres cruzarla y anota tu decisión.',
    },
    {
      questions: [
        '¿Dónde te gustaría ser más sincero contigo y con los demás este año?',
        '¿Qué asunto pendiente te gustaría resolver de forma justa?',
        '¿Qué consecuencias de tus actos te gustaría tener más presentes?',
      ],
      example:
        'Antes de una decisión importante, escribe en dos columnas las razones a favor y en contra y pregúntate si el resultado es justo para todas las personas implicadas. A lo largo del año, resuelve un asunto que llevas mucho tiempo aplazando.',
    },
    {
      questions: [
        '¿Dónde estás atascado ahora mismo y qué cambiaría si lo miraras de otra manera?',
        '¿Qué puedes soltar, aunque te gustaría controlarlo?',
        '¿Por qué merece la pena hacer una pausa?',
      ],
      example:
        'Cuando te sientas atascado, describe la situación desde el punto de vista de otra persona: una amiga, un compañero de trabajo o tu yo de dentro de unos años. Un ángulo nuevo suele revelar un camino que no habías visto.',
    },
    {
      questions: [
        '¿Qué puede terminar este año para dejar espacio a algo nuevo?',
        '¿A qué te aferras aunque ya no te haga bien?',
        '¿Cómo te gustaría vivir una despedida de forma consciente?',
      ],
      example:
        'A principios de año, haz una lista de costumbres, objetos o compromisos que ya no necesitas y despídete de uno cada mes. Anota qué ocupa su lugar.',
    },
    {
      questions: [
        '¿Dónde te falta ahora la medida justa: hay demasiado o demasiado poco?',
        '¿Qué opuestos de tu vida te gustaría conciliar mejor?',
        '¿Qué te sale bien cuando no fuerzas nada?',
      ],
      example:
        'Elige un ámbito en el que estés desequilibrado, como el trabajo y el descanso, y cámbialo poco a poco, por ejemplo regalándote cada semana media hora más de pausa. Observa cómo influye en tu estado de ánimo.',
    },
    {
      questions: [
        '¿Qué costumbre o dependencia te sujeta con más fuerza de la que quisieras?',
        '¿Dónde dices que sí cuando en realidad quieres decir que no?',
        '¿Qué cambiaría si te permitieras más libertad?',
      ],
      example:
        'Elige una costumbre que te moleste, como pasar el rato deslizando el dedo por la pantalla, y observa durante una semana cuándo aparece. Después, en esos momentos, sustitúyela por algo que de verdad te siente bien.',
    },
    {
      questions: [
        '¿Qué hay en tu vida que se apoya en cimientos inestables?',
        '¿Qué verdad intuyes ya, aunque todavía no la digas en voz alta?',
        '¿Qué te gustaría reconstruir de forma nueva y más sincera tras una sacudida?',
      ],
      example:
        'Cuando ocurra algo inesperado, escribe primero lo que ha sacado a la luz antes de buscar soluciones. Luego pregúntate qué te gustaría empezar de nuevo sobre esa base más sincera.',
    },
    {
      questions: [
        '¿Qué esperas de este año, con toda sinceridad?',
        '¿Qué te ayuda a recuperar la confianza después de una época difícil?',
        '¿Qué meta podría servirte de estrella guía?',
      ],
      example:
        'A principios de año, escríbete una carta sobre lo que esperas y vuelve a leerla en verano y a final de año. Entre medias, regálate con regularidad algo que te devuelva las fuerzas, como pasar tiempo en la naturaleza.',
    },
    {
      questions: [
        '¿Qué miedos influyen ahora mismo en tus decisiones?',
        '¿Qué intuyes sin poder ponerle nombre todavía?',
        '¿Cómo puedes convivir con la incertidumbre sin actuar de forma precipitada?',
      ],
      example:
        'Lleva un diario de sueños o de estados de ánimo y dedica unos minutos cada mañana a anotar lo que te ronda la cabeza. Cuando algo te inquiete, háblalo con alguien de confianza antes de decidir.',
    },
    {
      questions: [
        '¿Qué te produce verdadera alegría y cómo puedes traer más de ello a tu año?',
        '¿Por qué te gustaría que te reconocieran este año?',
        '¿Con quién te gustaría compartir tu éxito y tu calidez?',
      ],
      example:
        'Haz una lista de pequeñas cosas que te alegran y reserva al menos una cada semana. Celebra también cada logro, incluso los pequeños, con las personas que te importan.',
    },
    {
      questions: [
        '¿Qué llamada interior te gustaría seguir este año?',
        '¿Qué has aprendido en los últimos años que ahora puedes poner en práctica?',
        '¿Qué vieja historia sobre ti puedes dejar atrás?',
      ],
      example:
        'Haz balance a principios de año: escribe qué te ha marcado en los últimos años y qué te llevas de ello. Después elige una decisión que lleves mucho tiempo aplazando y tómala antes de mitad de año.',
    },
    {
      questions: [
        '¿Qué capítulo te gustaría cerrar este año?',
        '¿De qué puedes sentirte orgulloso al mirar atrás?',
        '¿Qué te gustaría empezar después, cuando se cierre este ciclo?',
      ],
      example:
        'Termina un proyecto que lleva mucho tiempo casi acabado y celebra de forma consciente que lo has completado. Después, escribe todo el camino que has recorrido desde que lo empezaste.',
    },
  ],
}
