import type { PrivacyExtra } from './types'

export const es: PrivacyExtra = {
  address: ['Sägeweg 9', '2545 Selzach', 'Suiza'],
  enteredItems: [
    'Datos de la cuenta al registrarte: dirección de correo electrónico, nombre visible y tu contraseña (almacenada solo como hash seguro, nunca en texto plano)',
    'Dirección de correo electrónico para la newsletter o el horóscopo diario, si te suscribes',
  ],
  legalBases: {
    title: 'Bases jurídicas',
    intro: 'Tratamos tus datos sobre las siguientes bases jurídicas (art. 6.1 RGPD):',
    items: [
      'Consentimiento (letra a): cookies de análisis y de marketing, newsletter y horóscopo diario por correo electrónico. Puedes retirarlo en cualquier momento con efecto para el futuro.',
      'Contrato (letra b): cuenta de usuario, suscripciones, compras y elaboración de tus lecturas.',
      'Obligación legal (letra c): conservación de los justificantes contables y de pago.',
      'Interés legítimo (letra f): funcionamiento seguro y estable del sitio web, protección contra abusos y registros del servidor.',
    ],
    swiss: 'A las personas que se encuentran en Suiza se les aplica además la Ley Federal suiza de Protección de Datos (LPD).',
  },
  providers: [
    {
      name: 'Alojamiento – Hostinger International Ltd. (Chipre)',
      text: 'El sitio web y la base de datos funcionan en un servidor alquilado en un centro de datos situado en la UE. Enviamos los correos electrónicos nosotros mismos desde este servidor, sin ningún servicio de envío externo.',
    },
    {
      name: 'Pagos – Stripe Payments Europe Ltd. (Irlanda)',
      text: 'Stripe gestiona las suscripciones y las compras. Introduces tus datos de pago (p. ej., número de tarjeta, Google Pay o Apple Pay) directamente en Stripe; nosotros solo recibimos el estado del pago, el importe, la moneda y un ID de cliente.',
    },
    {
      name: 'Textos generados por IA – Google (Gemini API), Google Ireland Ltd. / Google LLC',
      text: 'Para las lecturas personales y los horóscopos, enviamos los datos necesarios (tu pregunta, las cartas que has sacado y, si los has indicado, tus datos de nacimiento) al servicio de IA que redacta el texto. No se transmiten ni tu nombre ni tu dirección de correo electrónico.',
    },
    {
      name: 'Analítica web – Google Tag Manager y Google Analytics 4, Google Ireland Ltd.',
      text: 'Solo con tu consentimiento a las cookies de análisis. Google Analytics 4 funciona exclusivamente a través de Google Tag Manager. Sin consentimiento, está activo el Google Consent Mode: no se instalan cookies de análisis y Google solo recibe señales agregadas, sin cookies y sin identificador.',
    },
    {
      name: 'Medición de anuncios en ChatGPT – OpenAI Measurement Pixel y Conversions API, OpenAI OpCo, LLC (EE. UU.)',
      text: 'Solo con tu consentimiento a las cookies de marketing. El píxel almacena un identificador aleatorio del navegador (cookie __obref) y, si llegas a nosotros a través de un anuncio en ChatGPT, el identificador de clic de ese anuncio (__oppref). Si contratas una suscripción, tu navegador y nuestro servidor comunican a OpenAI el mismo evento con el mismo ID de evento (tipo de suscripción, importe, moneda, URL de la página y los dos identificadores), para que se contabilice una sola vez. No transmitimos ni tu nombre, ni tu dirección de correo electrónico, ni el contenido de tus tiradas de tarot. Sin consentimiento, no se carga el píxel ni se envía ningún evento desde el servidor.',
    },
    {
      name: 'Búsqueda de lugares – Nominatim, OpenStreetMap Foundation (Reino Unido)',
      text: 'Si introduces un lugar de nacimiento para el ascendente o tu perfil astrológico, tu navegador envía el nombre del lugar a Nominatim para obtener sus coordenadas. Al hacerlo, el servicio ve tu dirección IP.',
    },
    {
      name: 'Comprobación de contraseñas – Pwned Passwords (Have I Been Pwned)',
      text: 'Cuando estableces una contraseña, comprobamos si aparece en filtraciones de datos conocidas. Solo se transmiten los cinco primeros caracteres de un valor hash, nunca la contraseña en sí.',
    },
  ],
  cookies: {
    categoriesTitle: 'Categorías de cookies',
    categories: [
      {
        name: 'Esenciales',
        text: 'Inicio de sesión y sesión, almacenamiento de tu elección de cookies (4mytarot_cookie_consent, 12 meses) y procesamiento de pagos. Estas cookies están siempre activas.',
      },
      {
        name: 'Análisis',
        text: 'Google Analytics 4 a través de Google Tag Manager (cookies _ga y _ga_*, hasta 2 años). Solo con tu consentimiento.',
      },
      {
        name: 'Marketing',
        text: 'OpenAI Measurement Pixel para anuncios en ChatGPT (cookies __oppref y __obref) y la Conversions API correspondiente. Solo con tu consentimiento.',
      },
    ],
    consentText:
      'En tu primera visita te pedimos tu consentimiento. Puedes cambiar o retirar tu elección en cualquier momento mediante el enlace «Configuración de cookies» del pie de página; la retirada surte efecto para el futuro.',
  },
  transfers: {
    title: 'Transferencias a terceros países',
    text: 'Algunos proveedores (Google, Stripe, OpenAI) también pueden transferir datos a EE. UU. Estas transferencias se basan en el Marco de Privacidad de Datos UE-EE. UU. (EU-US Data Privacy Framework) o en el Marco de Privacidad de Datos Suiza-EE. UU. (Swiss-US Data Privacy Framework), en la medida en que el proveedor esté certificado, así como en las cláusulas contractuales tipo de la Comisión Europea.',
  },
  retention: {
    title: 'Plazo de conservación',
    items: [
      'Datos de la cuenta: hasta que elimines tu cuenta.',
      'Justificantes contables y de pago: 10 años (obligación legal de conservación).',
      'Registros del servidor: 14 días.',
      'Tu elección de cookies: 12 meses.',
      'Newsletter y horóscopo diario: hasta que te des de baja.',
      'Solicitudes de contacto: durante el tiempo necesario para tramitarlas.',
    ],
  },
  complaintRight:
    'Derecho a presentar una reclamación: puedes presentar una reclamación ante una autoridad de protección de datos; en Suiza, ante el Comisionado Federal de Protección de Datos y Transparencia (FDPIC), y en la UE, ante la autoridad de tu país de residencia.',
}
