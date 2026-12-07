/**
 * newsletterSubscribers: the free daily horoscope by e-mail for visitors without an account
 * (double opt-in). Signed-in members use `users.emailOptIns.dailyHoroscope` instead.
 *
 * Consent record (GDPR Art. 7(1) / Swiss nDSG): when, from which (hashed) IP and with which
 * version of the consent text the address was entered; `confirmedAt` proves the opt-in.
 * The confirmation token is stored only as a SHA-256 hash; the unsubscribe token is a random
 * secret that every daily mail carries, so it is stored as is (it can only unsubscribe).
 */
import { z } from 'zod'
import { locale, objectId, westernSign } from './common'

export const NEWSLETTER_STATUSES = ['pending', 'confirmed', 'unsubscribed'] as const

export const newsletterSubscriberSchema = z.object({
  _id: objectId,
  email: z.email().max(254).toLowerCase(),
  sign: westernSign,
  locale,
  status: z.enum(NEWSLETTER_STATUSES),
  /** SHA-256 (hex) of the token in the confirmation link; null once withdrawn. */
  confirmTokenHash: z.string().length(64).nullable(),
  confirmExpiresAt: z.date().nullable(),
  /** 32 random bytes, base64url (43 chars). */
  unsubscribeToken: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
  consent: z.object({
    at: z.date(),
    /** clientIpHash(): salted SHA-256, never the raw IP. */
    ipHash: z.string().max(64),
    /** CONSENT_VERSION of the checkbox text the person agreed to. */
    textVersion: z.string().max(40),
    /** Page the form was on. */
    source: z.enum(['daily', 'overview']),
  }),
  createdAt: z.date(),
  updatedAt: z.date(),
  confirmedAt: z.date().nullable(),
  unsubscribedAt: z.date().nullable(),
})

export type NewsletterSubscriber = z.infer<typeof newsletterSubscriberSchema>
