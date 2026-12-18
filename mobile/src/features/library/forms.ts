/**
 * Form rules of the contact form and the daily-horoscope sign-up (the website's validation:
 * src/app/api/contact, src/features/newsletter/subscribeHandler.ts). Pure; tested.
 */
export interface ContactInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export type ContactField = keyof ContactInput;

export const CONTACT_LIMITS = { name: 100, subject: 200, messageMin: 10, messageMax: 5000 } as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const isEmail = (value: string) => value.trim().length <= 254 && EMAIL.test(value.trim());

/** Fields that would be refused, in form order (empty when the form can be sent). */
export function contactErrors(input: ContactInput): ContactField[] {
  const errors: ContactField[] = [];
  const name = input.name.trim();
  if (!name || name.length > CONTACT_LIMITS.name) errors.push('name');
  if (!isEmail(input.email)) errors.push('email');
  const subject = input.subject.trim();
  if (!subject || subject.length > CONTACT_LIMITS.subject) errors.push('subject');
  const message = input.message.trim();
  if (message.length < CONTACT_LIMITS.messageMin || message.length > CONTACT_LIMITS.messageMax) errors.push('message');
  return errors;
}

/** The request body (trimmed, honeypot empty). */
export const contactBody = (input: ContactInput, language: string) => ({
  name: input.name.trim(),
  email: input.email.trim(),
  subject: input.subject.trim(),
  message: input.message.trim(),
  language,
  website: '' as const,
});

/** Daily horoscope sign-up: e-mail, a sign and explicit consent. */
export function newsletterErrors(input: { email: string; sign: string | null; consent: boolean }): ('email' | 'sign' | 'consent')[] {
  const errors: ('email' | 'sign' | 'consent')[] = [];
  if (!isEmail(input.email)) errors.push('email');
  if (!input.sign) errors.push('sign');
  if (!input.consent) errors.push('consent');
  return errors;
}
