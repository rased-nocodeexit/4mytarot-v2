import type { PrivacyExtra } from './types'

export const en: PrivacyExtra = {
  address: ['Sägeweg 9', '2545 Selzach', 'Switzerland'],
  enteredItems: [
    'Account data when you register: email address, display name and your password (stored only as a secure hash, never in plain text)',
    'Your email address for the newsletter or the daily horoscope, if you subscribe',
  ],
  legalBases: {
    title: 'Legal bases',
    intro: 'We process your data on the following legal bases (Art. 6(1) GDPR):',
    items: [
      'Consent (point a): analytics and marketing cookies, the newsletter and the daily horoscope email. You can withdraw it at any time with effect for the future.',
      'Contract (point b): your account, subscriptions, purchases and creating your readings.',
      'Legal obligation (point c): keeping accounting and payment records.',
      'Legitimate interest (point f): secure and stable operation of the website, protection against abuse, and server logs.',
    ],
    swiss: 'For people in Switzerland, the Swiss Federal Act on Data Protection (FADP) also applies.',
  },
  providers: [
    {
      name: 'Hosting – Hostinger International Ltd. (Cyprus)',
      text: 'The website and database run on a rented server in a data center in the EU. We send emails from this server ourselves, without an external email service.',
    },
    {
      name: 'Payments – Stripe Payments Europe Ltd. (Ireland)',
      text: 'Stripe processes subscriptions and purchases. You enter your payment details (e.g. card number, Google Pay or Apple Pay) directly with Stripe; we only receive the payment status, amount, currency and a customer ID.',
    },
    {
      name: 'AI-generated texts – Google (Gemini API), Google Ireland Ltd. / Google LLC',
      text: 'For personal readings and horoscopes, we send the information needed – your question, the cards drawn and, if you provided them, your birth details – to the AI service that writes the text. Your name and email address are not sent.',
    },
    {
      name: 'Web analytics – Google Tag Manager and Google Analytics 4, Google Ireland Ltd.',
      text: 'Only with your consent to analytics cookies. Google Analytics 4 runs exclusively through Google Tag Manager. Without consent, Google Consent Mode is active: no analytics cookies are set and Google only receives cookieless, aggregated signals without an identifier.',
    },
    {
      name: 'Measuring ads in ChatGPT – OpenAI Measurement Pixel and Conversions API, OpenAI OpCo, LLC (USA)',
      text: 'Only with your consent to marketing cookies. The pixel stores a random browser ID (cookie __obref) and, if you come to us through an ad in ChatGPT, its click ID (__oppref). When you start a subscription, your browser and our server report the same event to OpenAI with the same event ID (plan type, amount, currency, page URL and the two IDs), so it is counted only once. We never send your name, your email address or the content of your tarot readings. Without consent, the pixel is not loaded and no server event is sent.',
    },
    {
      name: 'Place search – Nominatim, OpenStreetMap Foundation (United Kingdom)',
      text: 'If you enter a place of birth for the ascendant or your astro profile, your browser sends the place name to Nominatim to look up its coordinates. The service sees your IP address in the process.',
    },
    {
      name: 'Password check – Pwned Passwords (Have I Been Pwned)',
      text: 'When you set a password, we check whether it appears in known data breaches. Only the first five characters of a hash are sent, never the password itself.',
    },
  ],
  cookies: {
    categoriesTitle: 'Cookie categories',
    categories: [
      {
        name: 'Essential',
        text: 'Sign-in and session, storing your cookie choice (4mytarot_cookie_consent, 12 months) and payment processing. These cookies are always active.',
      },
      {
        name: 'Analytics',
        text: 'Google Analytics 4 through Google Tag Manager (cookies _ga and _ga_*, up to 2 years). Only with your consent.',
      },
      {
        name: 'Marketing',
        text: 'OpenAI Measurement Pixel for ads in ChatGPT (cookies __oppref and __obref) and the related Conversions API. Only with your consent.',
      },
    ],
    consentText:
      'We ask for your consent on your first visit. You can change or withdraw your choice at any time using the “Cookie settings” link in the footer; withdrawal applies to the future.',
  },
  transfers: {
    title: 'Transfers outside the EU and Switzerland',
    text: 'Some providers (Google, Stripe, OpenAI) may also transfer data to the USA. Such transfers are based on the EU-US Data Privacy Framework or the Swiss-US Data Privacy Framework, where the provider is certified, and on the European Commission’s Standard Contractual Clauses.',
  },
  retention: {
    title: 'How long we keep data',
    items: [
      'Account data: until you delete your account.',
      'Payment and accounting records: 10 years (statutory retention period).',
      'Server logs: 14 days.',
      'Your cookie choice: 12 months.',
      'Newsletter and daily horoscope: until you unsubscribe.',
      'Contact requests: as long as needed to handle them.',
    ],
  },
  complaintRight:
    'Right to lodge a complaint: you can complain to a data protection authority – in Switzerland the Federal Data Protection and Information Commissioner (FDPIC), in the EU the authority of your country of residence.',
}
