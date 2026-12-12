/**
 * Horóscopo mensual, febrero 2027, Spanish. Written natively for Spanish-speaking readers (Spain
 * and Latin America, neutral tú) from the same computed sky and the same key days as the German
 * issue (de-2027-02.ts), not translated word for word. Every dated statement follows from the
 * computed sky of February 2027 (src/features/astro/monthly/sky.ts, Central European Time = Spanish
 * peninsular time) and is checked in src/features/astro/monthly/content.test.ts:
 *   1 de febrero   Mercury moves from Aquarius into Pisces (02:26)
 *   3 de febrero   Venus moves from Sagittarius into Capricorn (15:30)
 *   6 de febrero   New Moon in Aquarius (16:56), an annular solar eclipse (17° Aquarius)
 *   8 de febrero   Uranus stations direct at 1° Gemini (13:23)
 *   9 de febrero   Mercury stations retrograde at 5° Pisces (18:35), until early March
 *   14 de febrero  First Quarter Moon in Taurus (Valentine's Day)
 *   18 de febrero  Mercury slips back into Aquarius, retrograde (13:17); Sun enters Pisces (22:33)
 *   21 de febrero  Full Moon in Virgo (00:24) with a penumbral lunar eclipse (2° Virgo);
 *                  retrograde Mars moves from Virgo back into Leo (15:15)
 *   28 de febrero  Last Quarter Moon in Sagittarius
 *   all month: Mars retrograde (since January 10, until April 1), Jupiter retrograde in Leo
 *   (until April 13), Saturn and Neptune in Aries, Pluto in Aquarius.
 *   Eclipses: src/features/astro/yearly/transits.ts (eclipsesOfYear).
 *   Moon in the signs: Sagittarius 1–2, Capricorn 2–5, Aquarius 5–7, Pisces 7–10, Aries 10–12,
 *   Taurus 12–14, Gemini 14–16, Cancer 16–18, Leo 18–20, Virgo 20–22, Libra 22–25,
 *   Scorpio 25–27, Sagittarius 27–28.
 * "Casas" / "sectores" are whole-sign solar houses counted from the sun sign, as in German.
 *
 * Editorial line: astrology as a mirror for reflection. No predictions of events, no health,
 * money or legal advice; "puede", "te invita a", never "pasará". Informal "tú".
 */
import type { MonthlyIssue } from './index'

export const ES_2027_02: MonthlyIssue = {
  key: '2027-02',
  year: 2027,
  month: 2,
  published: new Date('2026-12-12T00:00:00Z'),
  modified: new Date('2026-12-12T00:00:00Z'),
  hubIntro:
    '¿Qué trae febrero de 2027 a tu signo? En este horóscopo mensual encontrarás, para cada uno de los 12 signos, cómo puede sentirse el mes en el amor, el trabajo y el dinero y el bienestar, y qué días destacan. Las fechas están calculadas con precisión astronómica; la lectura es un espejo para tus propias reflexiones, no un pronóstico.',
  hubOverview: [
    'Febrero empieza con dos cambios de signo: el 1 de febrero Mercurio entra en Piscis y el 3 de febrero Venus pasa a Capricornio. El 6 de febrero a las 16:56 llega la luna nueva en Acuario, que además es un eclipse anular de Sol. En astrología, un eclipse funciona como una luna nueva amplificada: la comunidad, la independencia y los planes de futuro pesan más que en un comienzo cualquiera.',
    'El 8 de febrero Urano retoma su marcha directa a 1° de Géminis, tras cinco meses retrógrado. Justo al día siguiente, el 9 de febrero, Mercurio se detiene a 5° de Piscis y empieza a retroceder hasta principios de marzo. El 18 de febrero vuelve a Acuario, y esa misma noche el Sol entra en Piscis. La segunda quincena se presta más a corregir, preguntar y retomar asuntos que a firmar deprisa.',
    'El día de San Valentín, el 14 de febrero, el cuarto creciente cae en Tauro, el signo del placer y la constancia. En la madrugada del 21 de febrero llega la luna llena en Virgo, acompañada de un eclipse penumbral de Luna. Ese mismo día, Marte retrógrado regresa a Leo, donde Júpiter también avanza hacia atrás. El coraje y la expresión personal piden paciencia estas semanas. El cuarto menguante en Sagitario, el 28 de febrero, cierra el mes con la mirada puesta en lo que viene.',
  ],
  signs: {
    aries: {
      description:
        'Horóscopo de Aries febrero 2027: Marte vuelve a Leo el 21, eclipse en tu sector de amistades y Venus en tu carrera. Amor, trabajo y los días clave del mes.',
      teaser: 'Marte, tu regente, regresa el 21 de febrero a tu casa del amor, y el eclipse del 6 de febrero reordena tu círculo de amistades.',
      overview: [
        'Febrero te trae un cambio que notarás más por dentro que por fuera. El 6 de febrero, la luna nueva en Acuario, que es también un eclipse anular de Sol, cae en tu casa 11: amistades, grupos y proyectos de futuro. Puede que sientas que un círculo en el que estabas a gusto ya no encaja del todo contigo, o que te atrae una comunidad nueva.',
        'Marte, tu regente, sigue retrógrado, pero el 21 de febrero deja Virgo y vuelve a Leo. Tu atención pasa así de las obligaciones y la organización a la alegría, el amor y la creatividad. Lo que empezaste allí el otoño pasado puede volver a ponerse sobre la mesa. Saturno y Neptuno siguen todo el mes en tu signo y te recuerdan que la constancia y una imagen clara de ti mismo van de la mano.',
      ],
      love: [
        'En el amor, febrero es un mes de reencuentros. Desde el 21 de febrero Marte recorre hacia atrás tu casa 5, donde Júpiter ya lleva tiempo retrógrado. Puede reaparecer un antiguo amor, un sueño de tiempo compartido o una afición que un día tuvisteis en común. Comprueba con calma si ese sentimiento es de hoy o solo un bonito recuerdo.',
        'En San Valentín, el 14 de febrero, el cuarto creciente está en Tauro, tu sector de los valores y el disfrute. Un detalle pequeño y bien pensado dice más que un gran gesto. Si estás sin pareja, pregúntate primero qué buscas de verdad antes de aceptar una cita.',
      ],
      career: [
        'Venus entra el 3 de febrero en Capricornio, tu casa de la carrera, y se queda allí el resto del mes. La amabilidad y la fiabilidad te abren puertas, sobre todo con quienes dirigen tu trabajo o con clientes importantes. Una conversación sobre tu papel puede ir mejor de lo que temes.',
        'Mercurio se vuelve retrógrado el 9 de febrero en Piscis, tu casa 12. Lo que quedó pendiente entre bastidores vuelve a asomar. A partir del 18 de febrero recorre Acuario y toca tus contactos: alguien de otra época puede volver a resultarte útil. La luna llena en Virgo del 21 de febrero ilumina tu rutina laboral. Con el dinero, el cuarto creciente en Tauro invita a hacer un inventario sereno.',
      ],
      wellbeing: [
        'Desde el 18 de febrero el Sol está en Piscis, tu sector del retiro. Para un signo de fuego eso puede sentirse como ir en punto muerto. Sin embargo, justo ahora reúnes fuerzas para el mes de tu cumpleaños. Reserva noches sin planes, duerme más cuando puedas y no dejes que la impaciencia de Marte retrógrado marque tu ritmo.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venus entra en Capricornio', text: 'Encanto en lo profesional: buen día para acercarte a alguien cuyo apoyo te gustaría tener.' },
        { date: '2027-02-06', title: 'Luna nueva en Acuario', text: 'El eclipse de Sol cae en tu sector de amistades. ¿Qué personas quieres a tu lado este año?' },
        { date: '2027-02-11', title: 'La Luna en tu signo', text: 'Sientes tu voluntad con nitidez. Ponla al servicio de algo que te importe de verdad.' },
        { date: '2027-02-21', title: 'Marte entra en Leo', text: 'Tu regente vuelve a tu casa del amor. Los sentimientos antiguos merecen una mirada honesta.' },
      ],
    },
    taurus: {
      description:
        'Horóscopo de Tauro febrero 2027: eclipse de Sol en tu casa 10, cuarto creciente en tu signo en San Valentín y Urano directo. Amor, dinero y días clave.',
      teaser: 'El eclipse del 6 de febrero pone tu rumbo profesional en el centro, y en San Valentín el cuarto creciente brilla en tu propio signo.',
      overview: [
        'Para ti, febrero es un mes de decisiones en el terreno profesional. La luna nueva del 6 de febrero, un eclipse anular de Sol, cae en tu casa 10, la de la trayectoria, la reputación y el rumbo. Una decisión que llevas tiempo madurando puede verse más clara ahora. No tiene que ser un gran salto: a veces basta con reconocer adónde quieres llegar.',
        'El 8 de febrero Urano retoma su marcha directa en Géminis, tu casa de los ingresos y las posesiones. Los cambios en torno al dinero que llevaban meses atascados vuelven a moverse. Venus, tu regente, entra el 3 de febrero en Capricornio, un signo de tierra como el tuyo, y despierta las ganas de ampliar horizontes, de aprender y quizá de un viaje que planeas con calma.',
      ],
      love: [
        'Hasta el 3 de febrero Venus está en Sagitario, tu casa 8: los primeros días son de intimidad y confianza. Después el amor se vuelve más amplio y curioso. Con Venus en tu casa 9 pueden atraerte personas que piensan distinto o vienen de lejos. Si tienes pareja, os sentará bien un proyecto común que vaya más allá de la rutina.',
        'El 14 de febrero el cuarto creciente está en tu signo: un San Valentín en el que notas muy bien lo que te gusta. Marte recorre hacia atrás tu sector del coqueteo y el romance hasta el 21 de febrero, así que si acabas de enamorarte, mejor date tiempo. La luna llena en Virgo del 21 de febrero cae en esa misma casa y te invita a celebrar la alegría sin segundas intenciones.',
      ],
      career: [
        'El eclipse en tu casa de la carrera pregunta: ¿tu trabajo sigue encajando con lo que sabes hacer y con lo que quieres? Desde el 9 de febrero Mercurio retrocede por Piscis, tu sector de los equipos y las redes. Los acuerdos de grupo merecen una segunda lectura. A partir del 18 de febrero vuelve a estar en Acuario, en tu casa 10, y una propuesta anterior o una charla con quien lidera tu área puede revivir.',
        'En el dinero, Urano trae impulsos nuevos. Estudia a fondo cualquier idea para ganar un ingreso extra en lugar de lanzarte por instinto. Saturno y Neptuno están en Aries, tu casa 12: no todas las preocupaciones que aparecen de noche resisten la luz del día.',
      ],
      wellbeing: [
        'Desde el 18 de febrero el Sol está en Piscis, tu casa de las amistades. Una tarde con gente de confianza puede recargarte más que cualquier descanso a solas. El 21 de febrero Marte entra en Leo, tu sector del hogar, y allí el ambiente puede animarse. Aun así, protege tu casa como lugar de descanso y deja las reformas grandes para cuando Marte vuelva a avanzar.',
      ],
      keyDays: [
        { date: '2027-02-06', title: 'Luna nueva en Acuario', text: 'Eclipse de Sol en tu casa de la carrera: apunta hacia dónde quieres crecer.' },
        { date: '2027-02-08', title: 'Urano retoma su marcha directa', text: 'Movimiento en tus ingresos. Las ideas para ganar dinero pueden crecer, con un plan.' },
        { date: '2027-02-14', title: 'Cuarto creciente en Tauro', text: 'La Luna en tu signo en San Valentín: regálate algo bonito a ti y a los tuyos, a tu ritmo.' },
        { date: '2027-02-21', title: 'Luna llena en Virgo', text: 'La alegría y la creatividad, bajo los focos. ¿Qué te divierte sin necesidad de ser útil?' },
      ],
    },
    gemini: {
      description:
        'Horóscopo de Géminis febrero 2027: Urano directo en tu signo, Mercurio retrógrado en tu casa 10 y eclipse en los viajes. Amor, trabajo y días clave.',
      teaser: 'Urano retoma su marcha directa en tu signo el 8 de febrero, un día antes de que Mercurio, tu regente, frene en tu sector profesional.',
      overview: [
        'El 8 de febrero Urano retoma su marcha directa a 1° de Géminis. Desde finales del verano ha ido hacia atrás en tu signo, y mucho de lo que querías cambiar en ti ha madurado más de lo que se ha puesto en práctica. Ahora puede salir a la luz. Quizá te atrevas con un estilo nuevo, una actitud distinta o, simplemente, con esa frase que llevas tiempo guardándote.',
        'La luna nueva del 6 de febrero, un eclipse anular de Sol en Acuario, cae en tu casa 9, la de los estudios, los viajes y la visión del mundo. Es un impulso fuerte para pensar más allá de tu horizonte habitual. Una carrera, un curso de idiomas o un lugar que te llama pueden concretarse en estas semanas.',
      ],
      love: [
        'Venus sigue en Sagitario, tu signo opuesto, hasta el 3 de febrero y regala a tus relaciones un comienzo de mes cálido. Después entra en Capricornio, tu casa 8. El amor se vuelve más serio y más profundo: se trata de confianza, de lo que compartís y de hasta dónde dejas que alguien se acerque de verdad.',
        'El 28 de febrero el cuarto menguante cae en Sagitario, tu sector de pareja. Buen momento para hacer limpieza juntos: ¿qué ha funcionado y qué os pesa? Si no tienes pareja, quizá notes que ahora te fijas en cualidades distintas a las de antes.',
      ],
      career: [
        'Mercurio, tu regente, entra el 1 de febrero en Piscis, tu casa 10, y allí se vuelve retrógrado el 9 de febrero. Presentaciones, solicitudes y acuerdos con tus superiores requieren ahora el doble de cuidado. Mejor envía los mensajes importantes con un poco menos de prisa. Desde el 18 de febrero Mercurio regresa a Acuario, y a partir de entonces es buen momento para refrescar conocimientos o planear una formación.',
        'Ese mismo 18 de febrero el Sol entra en Piscis y dirige la mirada hacia tu trayectoria. Lo que muestres ahora se notará. Saturno en Aries, tu sector de los contactos, premia las relaciones que cuidas con sinceridad. En el dinero, conviene revisar contratos antes de que Mercurio vuelva a avanzar a principios de marzo.',
      ],
      wellbeing: [
        'Marte retrocede hasta el 21 de febrero por tu sector del hogar, y la luna llena en Virgo ilumina justo esa casa. Las tensiones familiares o el desorden en casa pueden quitarte más energía de lo normal. Una habitación ordenada, una llamada tranquila con alguien de la familia o un domingo libre en casa pueden sentarte bien. Después Marte pasa a tu casa de la comunicación y tu mente vuelve a animarse.',
      ],
      keyDays: [
        { date: '2027-02-08', title: 'Urano retoma su marcha directa', text: 'Urano en tu signo vuelve a acelerar. ¿Qué cambio en ti quieres mostrar ahora?' },
        { date: '2027-02-09', title: 'Mercurio inicia su retrogradación', text: 'Tu regente en tu casa profesional: lee correos y documentos dos veces antes de aceptar.' },
        { date: '2027-02-15', title: 'La Luna en tu signo', text: 'Un día lleno de ideas. Anótalas y elige una para seguir adelante con ella.' },
        { date: '2027-02-21', title: 'Luna llena en Virgo', text: 'Hogar y familia, bajo la luz: ¿qué necesita tu refugio para volver a sostenerte?' },
        { date: '2027-02-28', title: 'Cuarto menguante en Sagitario', text: 'Las relaciones, a examen. Una conversación sincera deja respirar a los dos.' },
      ],
    },
    cancer: {
      description:
        'Horóscopo de Cáncer febrero 2027: Venus en tu sector de pareja desde el 3, eclipse en tu casa 8 y Marte en tu casa del dinero. Amor, trabajo y días clave.',
      teaser: 'Venus entra el 3 de febrero en tu signo opuesto y suaviza el mes para las relaciones, mientras Marte pone el dinero sobre la mesa desde el 21.',
      overview: [
        'Febrero te lleva hacia lo profundo. La luna nueva del 6 de febrero, que también es un eclipse anular de Sol, cae en tu casa 8, la de los vínculos, la confianza y los recursos compartidos. Puedes preguntarte en qué te apoyas y qué estás sujetando desde hace demasiado tiempo. Como signo de agua, a menudo sientes estos procesos antes de poder ponerles nombre.',
        'El 21 de febrero Marte retrógrado entra en Leo, tu casa del dinero y la autoestima, donde Júpiter también va hacia atrás. Los gastos, los precios y la pregunta de cuánto vale tu trabajo pasan a primer plano. Desde el 18 de febrero el Sol está en Piscis, un signo de agua como el tuyo, en tu sector de la visión amplia, y el ánimo mejora claramente hacia final de mes.',
      ],
      love: [
        'El 3 de febrero Venus entra en Capricornio, tu signo opuesto, y se queda allí hasta final de mes. Para las relaciones es una de las etapas más bonitas del invierno. El cariño se demuestra con fiabilidad: alguien que está cuando dijo que estaría. Si tienes pareja, podéis hablar de planes comunes que vayan más allá del mes que viene.',
        'Si estás sin pareja, quizá conozcas a alguien más sereno y maduro que tus flechazos habituales. Dale una oportunidad aunque no salten chispas enseguida. En San Valentín, el cuarto creciente en Tauro cae en tu casa de las amistades: una velada con buenos amigos puede darte tanto calor como una cita romántica.',
      ],
      career: [
        'Marte retrocede hasta el 21 de febrero por Virgo, tu sector de la comunicación y los desplazamientos cortos, y la luna llena del 21 de febrero también cae allí. Negociaciones, llamadas y acuerdos con vecinos o hermanos pueden alargarse. Mantente amable pero firme. Saturno y Neptuno en Aries, tu casa 10, piden metas claras en lugar de esperanzas difusas.',
        'En el dinero, la mitad del mes es clave. Mercurio se vuelve retrógrado el 9 de febrero y desde el 18 de febrero retrocede por tu casa 8. Créditos, cuentas compartidas o seguros merecen una lectura minuciosa. A partir del 21 de febrero Marte está en tu casa del dinero: las compras por frustración rara vez compensan.',
      ],
      wellbeing: [
        'El cuarto menguante en Sagitario del 28 de febrero cae en tu sector de la rutina y los hábitos, y te invita a soltar una costumbre que ya no te aporta nada. Urano retoma su marcha directa el 8 de febrero en tu casa 12: una inquietud que no sabías explicar puede empezar a disolverse. El calor, una comida que te reconforta y acostarte temprano no son debilidad este mes, sino cuidado.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venus entra en Capricornio', text: 'Venus en tu sector de pareja: durante unas semanas, las relaciones se vuelven más tranquilas y comprometidas.' },
        { date: '2027-02-06', title: 'Luna nueva en Acuario', text: 'Eclipse en tu casa de la confianza: ¿qué quieres soltar para respirar con más libertad?' },
        { date: '2027-02-17', title: 'La Luna en tu signo', text: 'Tus emociones son claras e intensas. Buen día para hacer algo bueno por ti.' },
        { date: '2027-02-21', title: 'Marte entra en Leo', text: 'El dinero y la autoestima pasan al frente. Piénsalo dos veces antes de gastar.' },
      ],
    },
    leo: {
      description:
        'Horóscopo de Leo febrero 2027: Marte vuelve a tu signo el 21 de febrero, eclipse de Sol en tu sector de pareja y Júpiter retrógrado. Amor y trabajo.',
      teaser: 'El eclipse del 6 de febrero pone tus relaciones bajo los focos, y el 21 de febrero Marte regresa a tu signo.',
      overview: [
        'El 6 de febrero la luna nueva está en Acuario, tu signo opuesto, y es un eclipse anular de Sol. Para ti es el eclipse de las relaciones: pareja, amistades cercanas y alianzas profesionales. Puede que sientas con más nitidez de lo habitual qué necesitas de la otra persona y qué quieres aportar tú.',
        'El 21 de febrero Marte retrógrado entra en tu signo, donde Júpiter también avanza hacia atrás desde diciembre. Dos planetas frenando en tu propio signo pueden dar la sensación de conducir con el freno de mano echado. Aprovecha para pulir tu forma de presentarte en lugar de forzarla. Lo que prepares ahora llegará más lejos en primavera.',
      ],
      love: [
        'Con el eclipse en tu sector de pareja, febrero no es mes para medias tintas. En una relación puede salir un tema que llevabais tiempo aplazando. Desde el 18 de febrero Mercurio retrocede de nuevo por Acuario: una conversación que ya salió mal tiene una segunda oportunidad. Escucha con atención antes de responder.',
        'Hasta el 3 de febrero Venus está en Sagitario, tu casa del coqueteo y el juego, y los primeros días son ligeros y divertidos. Luego pasa a Capricornio, tu sector del trabajo diario: el cariño se nota ahora más en la ayuda práctica que en los grandes gestos. El 28 de febrero el cuarto menguante en Sagitario te recuerda que también la diversión necesita cuidados.',
      ],
      career: [
        'Venus en Capricornio hace más agradable tu día a día laboral desde el 3 de febrero. Colaborar con tus compañeros resulta más fácil y las pequeñas mejoras en tu forma de trabajar dan fruto. En San Valentín el cuarto creciente en Tauro cae en tu casa 10: buen día para hacer avanzar un proyecto un paso más.',
        'Con el dinero conviene ir con cuidado. Marte retrocede hasta el 21 de febrero por Virgo, tu casa 2, y la luna llena de la madrugada del 21 de febrero la ilumina. Un balance de ingresos y gastos te muestra dónde eres más generoso de lo que te conviene. Saturno en Aries, tu sector de los estudios, aconseja aprender a fondo en lugar de buscar atajos.',
      ],
      wellbeing: [
        'Marte y Júpiter retrógrados en tu signo pueden volverte impaciente. Quizá quieras más de lo que ahora es posible. Un ejercicio que disfrutes te ayuda a soltar la energía sobrante sin que se vuelva contra ti o contra los demás. Desde el 18 de febrero el Sol, tu regente, está en Piscis, tu casa 8. Las horas tranquilas para pensar forman parte de tu mes tanto como tu brillo.',
      ],
      keyDays: [
        { date: '2027-02-06', title: 'Luna nueva en Acuario', text: 'El eclipse en tu signo opuesto: ¿qué deseas de las personas que tienes al lado?' },
        { date: '2027-02-14', title: 'Cuarto creciente en Tauro', text: 'Viento a favor en lo profesional. Enseña en qué estás trabajando.' },
        { date: '2027-02-19', title: 'La Luna en tu signo', text: 'Transmites calidez y presencia. Una tarde con gente que te quiere te hace bien.' },
        { date: '2027-02-21', title: 'Marte entra en Leo', text: 'Marte vuelve a tu signo. Haz un plan antes de lanzarte.' },
      ],
    },
    virgo: {
      description:
        'Horóscopo de Virgo febrero 2027: luna llena y eclipse lunar en tu signo el 21 de febrero, Mercurio retrógrado en tu sector de pareja. Amor y trabajo.',
      teaser: 'La luna llena del 21 de febrero cae en tu signo, con un eclipse de Luna, y ese mismo día Marte retrógrado deja Virgo.',
      overview: [
        'En la madrugada del 21 de febrero la luna llena está en tu signo, acompañada de un eclipse penumbral de Luna. Para ti es el punto culminante del mes. Una luna llena en tu propio signo muestra lo que has logrado en los últimos meses y dónde te exiges demasiado. El eclipse refuerza la pregunta: ¿qué quieres hacer de otro modo para no perderte a ti?',
        'Ese mismo día Marte retrógrado deja tu signo y vuelve a Leo, tu casa 12. La presión que llevabas encima desde finales de otoño afloja. En mayo Marte regresará a Virgo una vez más; hasta entonces tienes tiempo para ordenar con calma en qué quieres invertir de verdad tu energía.',
      ],
      love: [
        'Mercurio, tu regente, entra el 1 de febrero en Piscis, tu signo opuesto, y allí se vuelve retrógrado el 9 de febrero. En la pareja pueden surgir malentendidos o volver un tema viejo. Habla despacio, pregunta y no supongas lo peor a la primera. Desde el 18 de febrero también el Sol está en Piscis y durante cuatro semanas pone a la otra persona en el centro.',
        'Venus entra el 3 de febrero en Capricornio, tu casa del amor y la alegría, un signo de tierra como el tuyo: el romance se siente ahora sencillo y auténtico. Una invitación a una buena cena sin complicaciones puede lograr más que un San Valentín planificado al minuto.',
      ],
      career: [
        'La luna nueva del 6 de febrero, un eclipse anular de Sol, cae en tu sector del trabajo diario y la organización. Una forma de trabajar que te agota desde hace tiempo pide ser sustituida. Quizá aparezca una tarea nueva, o descubras que necesitas una herramienta que te ahorre tiempo. Aquí los pequeños ajustes funcionan mejor que una revolución.',
        'El 8 de febrero Urano retoma su marcha directa en Géminis, tu casa 10. Los planes de cambio o de un puesto nuevo que se habían quedado atascados vuelven a rodar. Con Mercurio retrógrado, de todos modos, revisa contratos y compromisos antes de precipitarte. En el dinero, Saturno en Aries, tu casa 8, pide orden en las obligaciones compartidas.',
      ],
      wellbeing: [
        'Una luna llena en tu signo puede volverte más sensible de lo habitual. Alrededor del 21 de febrero ayuda no llenar demasiado la agenda. Date tiempo para lo que te calma: un paseo largo, una estantería ordenada, un libro. A partir del 21 de febrero, con Marte en tu casa 12, necesitas más sueño y más silencio. No es un paso atrás, sino preparación.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venus entra en Capricornio', text: 'Venus en tu casa del amor: la alegría y el romance pueden ser sencillos y verdaderos.' },
        { date: '2027-02-08', title: 'Urano retoma su marcha directa', text: 'Los cambios profesionales vuelven a ponerse en marcha. Escribe tus ideas.' },
        { date: '2027-02-09', title: 'Mercurio inicia su retrogradación', text: 'Tu regente en tu signo opuesto: aclara una vez más qué querías decir.' },
        { date: '2027-02-21', title: 'Luna llena en Virgo', text: 'Luna llena y eclipse lunar en tu signo. Reconoce lo que has conseguido y suelta lo que te agota.' },
      ],
    },
    libra: {
      description:
        'Horóscopo de Libra febrero 2027: eclipse de Sol en tu casa del amor, Venus en el hogar desde el 3 y Mercurio retrógrado en tu rutina. Amor y trabajo.',
      teaser: 'El eclipse del 6 de febrero cae en tu casa del amor y la creatividad, mientras Venus, tu regente, embellece tu hogar desde el 3 de febrero.',
      overview: [
        'La luna nueva del 6 de febrero es para ti un nuevo comienzo del corazón. Como eclipse anular de Sol en Acuario, un signo de aire como el tuyo, cae en tu casa 5: amor, juego, creatividad y todo lo que te hace sentir vivo. Quizá redescubras una pasión, o sientas que quieres permitirte más alegría de la que te has dado últimamente.',
        'Venus, tu regente, entra el 3 de febrero en Capricornio, tu sector del hogar y la familia. Durante el resto del mes tu casa se convierte en el lugar donde recargas fuerzas. Desde el 18 de febrero el Sol está en Piscis, tu casa del trabajo diario, y la rutina vuelve a reclamar más atención.',
      ],
      love: [
        'Con el eclipse en tu casa del amor, un coqueteo, un enamoramiento o un encuentro creativo pueden marcar el mes. Si no tienes pareja, puedes abrirte sin comprometerte. Si la tienes, merece la pena probar juntos algo nuevo que os haga reír a los dos.',
        'Saturno y Neptuno siguen todo el mes en Aries, tu signo opuesto. Las relaciones piden honestidad: ¿dónde idealizas a la otra persona y dónde cedes demasiado? Venus en Capricornio aporta un marco cálido. Una noche acogedora en casa puede ser el mejor momento de San Valentín.',
      ],
      career: [
        'Desde el 9 de febrero Mercurio retrocede por Piscis, tu sector del trabajo diario, y desde el 18 de febrero vuelve a Acuario. En el trabajo pueden moverse fechas, fallar programas o regresar tareas que dabas por cerradas. Deja márgenes en la agenda y anota lo que se ha acordado.',
        'El 21 de febrero Marte retrógrado entra en Leo, tu casa de los contactos, donde Júpiter también está retrógrado. Los proyectos en equipo piden paciencia, y un contacto de antes puede dar señales de vida. En el dinero, el cuarto creciente en Tauro del 14 de febrero te invita a hablar de los gastos compartidos.',
      ],
      wellbeing: [
        'Marte retrocede hasta el 21 de febrero por tu casa 12, y la luna llena en Virgo cae allí ese mismo día. En la primera mitad del mes quizá te sientas más cansado de lo que sabrías explicar. Las tardes tranquilas, la música y el tiempo sin obligaciones te ayudan a recuperar el equilibrio interior. Pasada la luna llena, todo se vuelve bastante más ligero.',
        'El cuarto menguante en Sagitario del 28 de febrero cae en tu casa de la comunicación. Buen día para contestar mensajes que llevas tiempo aplazando.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venus entra en Capricornio', text: 'Tu regente se instala en tu casa del hogar. Ponte cómodo tú antes de invitar a nadie.' },
        { date: '2027-02-06', title: 'Luna nueva en Acuario', text: 'Eclipse de Sol en tu casa del amor: ¿qué quieres volver a hacer con alegría?' },
        { date: '2027-02-18', title: 'El Sol entra en Piscis', text: 'La rutina pasa al frente. Organiza tu semana antes de que ella te organice a ti.' },
        { date: '2027-02-24', title: 'La Luna en tu signo', text: 'Un día para el equilibrio y la belleza. Toma esa decisión que llevas tiempo posponiendo.' },
      ],
    },
    scorpio: {
      description:
        'Horóscopo de Escorpio febrero 2027: eclipse de Sol en tu hogar, cuarto creciente en tu sector de pareja en San Valentín y Marte en tu carrera. Amor y trabajo.',
      teaser: 'El eclipse del 6 de febrero toca tu hogar, y desde el 21 de febrero Marte, tu regente, se instala en tu casa de la carrera.',
      overview: [
        'La luna nueva del 6 de febrero, un eclipse anular de Sol en Acuario, cae en tu casa 4: hogar, familia, raíces y esa sensación de haber llegado a algún sitio. Plutón, tu regente moderno, también está allí. Por eso el comienzo del mes invita a pensar en tus orígenes o en cómo quieres vivir y habitar a partir de ahora.',
        'Marte, tu regente clásico, cruza retrógrado a Leo el 21 de febrero y aterriza en tu casa de la carrera, junto a un Júpiter que tampoco avanza. Los planes profesionales pueden alargarse y las decisiones de arriba hacerse esperar. Es una oportunidad para afianzar tu posición en lugar de pelear hacia fuera.',
      ],
      love: [
        'En San Valentín el cuarto creciente está en Tauro, tu signo opuesto y tu sector de pareja. El día te invita a regalar a alguien querido algo que perdure: tiempo, atención, una palabra sincera. Si estás sin pareja, quizá descubras que ahora anhelas más estabilidad que aventura.',
        'Piscis, tu casa del romance, recibe a Mercurio con el comienzo del mes, y el mensajero frena allí mismo el día 9 para echar marcha atrás. Quizá te vengan a la cabeza aquellas cartas de amor nunca enviadas o una ilusión de otra época. Cuando el Sol se suma a ese signo, en la recta final del mes, crece el deseo de cercanía y de juego.',
      ],
      career: [
        'Con Venus en Capricornio, tu sector de la comunicación, a partir del día 3, negociar, conversar o pedir algo por escrito te sale con una mezcla convincente de amabilidad y claridad. Aprovecha la primera quincena, antes de que Mercurio se vuelva retrógrado, para todo lo que necesite una firma.',
        'Desde el 21 de febrero Marte está en tu casa 10. Si algo se atasca en el trabajo, pregúntate si estás luchando contra algo que de todos modos no puedes cambiar. La luna llena en Virgo del 21 de febrero cae en tu casa de los contactos: alguien puede ofrecerte otra perspectiva sobre tu trabajo. En el dinero, el cuarto menguante en Sagitario del 28 de febrero es buena ocasión para hacer balance del mes.',
      ],
      wellbeing: [
        'Con Saturno y Neptuno instalados en Aries, tu sector de los hábitos, unos horarios fijos para dormir, comer y moverte te sostienen más de lo que imaginas. El eclipse en tu casa del hogar sugiere que tu refugio merece más atención. Despeja un rincón que sea solo tuyo.',
        'Urano retoma su marcha directa el 8 de febrero en Géminis, tu casa 8. Las cuestiones de control y confianza pueden sentirse entonces más ligeras.',
      ],
      keyDays: [
        { date: '2027-02-06', title: 'Luna nueva en Acuario', text: 'Eclipse en tu casa del hogar: ¿dónde te sientes de verdad en casa?' },
        { date: '2027-02-14', title: 'Cuarto creciente en Tauro', text: 'San Valentín en tu signo opuesto: demuestra tu cariño con constancia.' },
        { date: '2027-02-21', title: 'Marte entra en Leo', text: 'Tu regente en tu casa de la carrera: mejor reunir fuerzas que lanzarte al ataque.' },
        { date: '2027-02-26', title: 'La Luna en tu signo', text: 'Tu intuición está afilada. Confía en ella ante una cuestión personal.' },
      ],
    },
    sagittarius: {
      description:
        'Horóscopo de Sagitario febrero 2027: Venus deja tu signo el 3 de febrero, luna llena en tu carrera y cuarto menguante en tu signo el 28. Amor y dinero.',
      teaser: 'Venus pasa el 3 de febrero a tu casa del dinero, y la luna llena del 21 de febrero ilumina tu rumbo profesional.',
      overview: [
        'Los primeros días de febrero todavía llevan la huella de Venus en tu signo. El 3 de febrero se marcha a Capricornio, tu casa del dinero, las posesiones y la autoestima. La mirada pasa así de tu magnetismo a la pregunta de qué te sostiene de verdad. Es menos glamuroso, pero quizá más importante para tu año.',
        'La luna nueva del 6 de febrero, un eclipse anular de Sol, cae en tu casa 3, la de la comunicación, el aprendizaje y el entorno cercano. Ideas nuevas, un curso o un proyecto en el que escribas o hables pueden empezar aquí. Júpiter, tu regente, sigue retrógrado todo el mes en Leo, y desde el 21 de febrero Marte se le une. Los planes de viaje y de estudio maduran antes de despegar.',
      ],
      love: [
        'El 8 de febrero Urano retoma su marcha directa en Géminis, tu sector de pareja. Una relación que ha cambiado mucho en los últimos meses recupera impulso. Si no tienes pareja, quizá conozcas a alguien que te sorprenda. Deja espacio a lo inesperado sin perderte en ello.',
        'Mercurio, y desde el 18 de febrero también el Sol, están en Piscis, tu casa del hogar. Las conversaciones sobre la convivencia, la familia o un lugar común ganan peso. Con Mercurio retrógrado desde el 9 de febrero, lo mejor es aclarar lo que sigue abierto entre vosotros en lugar de prometer cosas nuevas.',
      ],
      career: [
        'La luna llena de la madrugada del 21 de febrero cae en tu casa 10, acompañada de un eclipse penumbral de Luna. Marte llevaba allí desde finales de noviembre, retrógrado desde enero, y se marcha ese mismo día. Lo que se atascaba en el trabajo se hace visible: un proyecto puede llegar a su cierre, o puedes darte cuenta de que una dirección ya no encaja.',
        'En el dinero, Venus en Capricornio aporta calma y sensatez desde el 3 de febrero y te ayuda a armar un presupuesto o a renegociar precios. Saturno en Aries, tu casa de la creatividad, premia el trabajo que pide paciencia, no las prisas.',
      ],
      wellbeing: [
        'El 28 de febrero el cuarto menguante está en tu signo. Un cierre tranquilo para un mes movido: suelta lo que te ha cansado y haz sitio a la primavera. Con Júpiter y Marte retrógrados en Leo, las ganas de viajar pueden apretar. Una escapada cerca de casa, un libro nuevo o una cena de cocina extranjera pueden calmar ya tu sed de horizontes.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venus entra en Capricornio', text: 'Venus deja tu signo. Ahora importa lo que te da seguridad.' },
        { date: '2027-02-06', title: 'Luna nueva en Acuario', text: 'Eclipse en tu casa de la comunicación: ¿qué idea quieres llevar al mundo?' },
        { date: '2027-02-08', title: 'Urano retoma su marcha directa', text: 'Tus relaciones vuelven a moverse. Mantén la curiosidad.' },
        { date: '2027-02-21', title: 'Luna llena en Virgo', text: 'Tu carrera bajo la luz. Nombra lo que ha salido bien y lo que debe cambiar.' },
        { date: '2027-02-28', title: 'Cuarto menguante en Sagitario', text: 'La Luna en tu signo: haz balance y reúne fuerzas para el mes que empieza.' },
      ],
    },
    capricorn: {
      description:
        'Horóscopo de Capricornio febrero 2027: Venus en tu signo desde el 3, eclipse de Sol en tu casa del dinero y Mercurio retrógrado. Amor, trabajo y días clave.',
      teaser: 'Venus entra en tu signo el 3 de febrero y te vuelve especialmente atractivo durante el resto del mes.',
      overview: [
        'El 3 de febrero Venus entra en tu signo. Hasta final de mes te muestras más abierto, más cálido y más accesible de lo habitual, y los demás lo notan. Un Capricornio rara vez enseña sus sentimientos a lo grande; ahora te resulta más fácil no solo dar cariño y reconocimiento, sino también recibirlos.',
        'Tres días después, el 6 de febrero, la luna nueva en Acuario cae en tu casa del dinero y la autoestima. Es un eclipse anular de Sol y, por tanto, un impulso potente para reordenar tus finanzas. Quizá descubras que vendes tu trabajo por debajo de su valor, o que un gasto ya no encaja con tus prioridades.',
      ],
      love: [
        'Con Venus en tu signo, febrero es tu mes para el amor. No necesitas fingir para gustar. Si tienes pareja, puedes mostrar cuánto significa para ti. Si estás sin pareja, acepta invitaciones aunque al principio te resulten poco habituales.',
        'El 14 de febrero el cuarto creciente está en Tauro, tu casa del romance y la alegría. Para un signo de tierra como el tuyo es un San Valentín de sentimiento y disfrute: una buena comida, un paseo, un cumplido sincero. Hasta el 3 de febrero Venus sigue en Sagitario, tu casa 12, y los primeros días son más silenciosos e introspectivos.',
      ],
      career: [
        'Mercurio entra el 1 de febrero en Piscis, tu sector de la comunicación, y allí se vuelve retrógrado el 9 de febrero. Correos, llamadas, contratos: todo lo que tenga que ver con palabras merece ahora el doble de atención. Muchos malentendidos se resuelven con una pregunta breve. Desde el 18 de febrero Mercurio retrocede hasta tu casa del dinero, y pueden reaparecer facturas pendientes u ofertas antiguas.',
        'La luna llena en Virgo del 21 de febrero cae en tu casa de los estudios y los viajes lejanos. Los planes de una formación o de un viaje pueden tomar entonces una forma clara. Urano retoma su marcha directa el 8 de febrero en tu sector del trabajo diario: los métodos nuevos en tu rutina vuelven a coger ritmo.',
      ],
      wellbeing: [
        'Saturno, tu regente, sigue todo el mes en Aries, tu casa del hogar. La responsabilidad allí sigue siendo grande, pero con Venus en tu signo tienes más ligereza a tu alcance. Permítete cosas que simplemente te gusten: una prenda nueva, flores en la mesa, una tarde en la que no tengas que rendir.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venus entra en Capricornio', text: 'Venus en tu signo: tu magnetismo tiene viento a favor durante el resto del mes.' },
        { date: '2027-02-06', title: 'Luna nueva en Acuario', text: 'Eclipse de Sol en tu casa del dinero: ¿cuánto vale tu tiempo?' },
        { date: '2027-02-09', title: 'Mercurio inicia su retrogradación', text: 'Elige bien las palabras: relee los mensajes importantes antes de enviarlos.' },
        { date: '2027-02-14', title: 'Cuarto creciente en Tauro', text: 'San Valentín en tu casa del romance: deja sitio al placer y a la ternura.' },
        { date: '2027-02-21', title: 'Luna llena en Virgo', text: 'Ganas de viajar y de aprender: ¿qué meta quieres abordar de verdad este año?' },
      ],
    },
    aquarius: {
      description:
        'Horóscopo de Acuario febrero 2027: luna nueva y eclipse de Sol en tu signo el 6 de febrero, Urano directo y Marte en tu sector de pareja. Amor y trabajo.',
      teaser: 'El 6 de febrero la luna nueva cae en tu signo como eclipse anular de Sol: tu propio comienzo de año.',
      overview: [
        'Febrero empieza para ti con un golpe de efecto. El 6 de febrero la luna nueva está en tu propio signo y es un eclipse anular de Sol. En astrología es uno de los momentos más fuertes para un nuevo comienzo personal. ¿Qué versión de ti quieres vivir en los próximos meses? No hace falta que tengas la respuesta ya, pero merece la pena tomarse la pregunta en serio.',
        'Dos días después Urano, tu regente moderno, retoma su marcha directa en Géminis, tu casa de la alegría y la creatividad. Vuelven las ganas de proyectos propios. El 18 de febrero Mercurio retrocede de nuevo hasta tu signo, y ese mismo día el Sol deja Acuario. La segunda quincena sirve para revisar las ideas que formulaste a principios de mes.',
      ],
      love: [
        'El 21 de febrero Marte retrógrado entra en Leo, tu signo opuesto, donde Júpiter también va hacia atrás. En las relaciones esto puede traer roces. Pueden reaparecer conflictos antiguos, o puedes notar que queréis avanzar a velocidades distintas. En lugar de esquivarlo, di con franqueza lo que necesitas y escucha lo que necesita la otra persona.',
        'Desde el 3 de febrero Venus está en Capricornio, tu casa 12. Los sentimientos crecen ahora en lo escondido. Un enamoramiento silencioso o un cariño que todavía no quieres mostrar puede tomarse su tiempo.',
      ],
      career: [
        'Mercurio entra el 1 de febrero en Piscis, tu casa del dinero, y allí se vuelve retrógrado el 9 de febrero. Revisa dos veces facturas, cuestiones de sueldo y precios. Desde el 18 de febrero también el Sol está en esa casa, y la pregunta de cuánto vale tu trabajo gana peso. Prepara a fondo las conversaciones sobre dinero en lugar de negociar sobre la marcha.',
        'La luna llena del 21 de febrero cae en tu casa 8, la del dinero compartido y los compromisos. Buen momento para ordenar gastos comunes o contratos pendientes. Saturno en Aries, tu sector de la comunicación, pide palabras claras en lugar de insinuaciones vagas.',
      ],
      wellbeing: [
        'Un eclipse en tu propio signo puede removerte. Quizá alrededor del 6 de febrero te sientas más inquieto o con más energía de lo normal. Date espacio: un paseo a solas, una noche de sueño largo, una lista de lo que quieres cambiar. Plutón en tu signo hace más hondo este proceso. Cambiar lleva su tiempo, y tienes derecho a tomártelo.',
        'En San Valentín, el cuarto creciente en Tauro cae en tu casa del hogar. Una velada tranquila entre tus cuatro paredes puede ser justo lo que necesitas.',
      ],
      keyDays: [
        { date: '2027-02-06', title: 'Luna nueva en Acuario', text: 'Eclipse de Sol en tu signo: escribe qué quieres cambiar de ti este año.' },
        { date: '2027-02-08', title: 'Urano retoma su marcha directa', text: 'Tu regente moderno se pone en marcha. Los proyectos creativos cogen impulso.' },
        { date: '2027-02-09', title: 'Mercurio inicia su retrogradación', text: 'Las cuestiones de dinero piden paciencia. Comprueba las cifras antes de decir que sí.' },
        { date: '2027-02-18', title: 'Mercurio entra en Acuario', text: 'Mercurio vuelve a tu signo. Revisa los planes de principios de mes.' },
        { date: '2027-02-21', title: 'Marte entra en Leo', text: 'Marte en tu signo opuesto: las relaciones piden sinceridad y paciencia.' },
      ],
    },
    pisces: {
      description:
        'Horóscopo de Piscis febrero 2027: Mercurio retrógrado en tu signo, el Sol contigo desde el 18 y luna llena en tu sector de pareja. Amor y trabajo.',
      teaser: 'Mercurio se vuelve retrógrado en tu signo el 9 de febrero, y el 18 de febrero empieza tu temporada con la llegada del Sol.',
      overview: [
        'El 1 de febrero Mercurio entra en tu signo, y el 9 de febrero se detiene allí a 5° de Piscis para empezar a retroceder. Tus pensamientos giran a menudo en torno a ti estas semanas: ¿en quién te has convertido y qué quieres hacer distinto? No es darle vueltas a todo, sino hacer un inventario honesto. Anota lo que se te ocurra.',
        'El 18 de febrero el Sol entra en tu signo y empieza tu temporada. Antes, el 6 de febrero, la luna nueva en Acuario, un eclipse anular de Sol, cae en tu casa 12. La primera mitad del mes es así un tiempo para cerrar etapas y despedirte. Lo que sueltes ahora a conciencia deja sitio a lo que quiera llegar con el mes de tu cumpleaños.',
      ],
      love: [
        'La luna llena de la madrugada del 21 de febrero está en Virgo, tu signo opuesto, y la acompaña un eclipse penumbral de Luna. Las relaciones quedan a la vista: ¿qué das, qué recibes y sigue habiendo equilibrio? Marte, que estaba en esa casa desde finales de noviembre y retrógrado desde enero, la deja ese mismo día. El roce de las últimas semanas puede calmarse después.',
        'Con Mercurio retrógrado en tu signo puede ocurrir que digas algo de forma distinta a como lo sientes. Mejor pregunta cómo ha llegado. Venus en Capricornio desde el 3 de febrero, en tu casa de las amistades, hace especialmente valiosa la compañía de la gente que quieres.',
      ],
      career: [
        'Desde el 3 de febrero Venus aporta calidez a tus redes. Los contactos de grupos, asociaciones o del círculo de amigos pueden ayudarte en lo profesional. El 21 de febrero Marte retrógrado entra en Leo, tu sector del trabajo diario, donde Júpiter también retrocede. Las tareas pueden ralentizarse; termina lo pendiente antes de cargarte con algo nuevo.',
        'En el dinero, Saturno y Neptuno están en Aries, tu casa 2. El orden y una mirada clara a tus cifras te ayudan más que la esperanza. El cuarto menguante en Sagitario del 28 de febrero cae en tu casa de la carrera y es buen momento para hacer balance de tus metas.',
      ],
      wellbeing: [
        'A partir del 18 de febrero, con el Sol en tu signo, tu energía vuelve poco a poco. Hasta entonces puedes tomártelo con calma. La música, el agua, pintar o simplemente unas horas sin plan te ayudan a recargar las pilas. Urano retoma su marcha directa el 8 de febrero en tu casa del hogar: los cambios en casa o en la familia que estaban detenidos vuelven a fluir.',
      ],
      keyDays: [
        { date: '2027-02-01', title: 'Mercurio entra en Piscis', text: 'Mercurio en tu signo: tus pensamientos se vuelven más visuales y tus palabras, más personales.' },
        { date: '2027-02-08', title: 'La Luna en tu signo', text: 'Un día para fiarte de tu olfato. Reserva tiempo para ti.' },
        { date: '2027-02-09', title: 'Mercurio inicia su retrogradación', text: 'Mercurio retrocede en tu signo. Comprueba si de verdad dijiste lo que querías decir.' },
        { date: '2027-02-18', title: 'El Sol entra en Piscis', text: 'Empieza tu temporada. Déjate ver, aunque todavía te parezca que hablas bajito.' },
        { date: '2027-02-21', title: 'Luna llena en Virgo', text: 'Eclipse de Luna en tu signo opuesto: las relaciones necesitan un equilibrio sincero.' },
      ],
    },
  },
}
