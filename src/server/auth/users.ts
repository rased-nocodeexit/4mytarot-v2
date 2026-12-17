import 'server-only'
import { ObjectId } from 'mongodb'
import { getDb } from '@/db/client'
import { DEFAULT_EMAIL_OPT_INS, type User } from '@/db/schemas/users'
import type { Locale } from '@/routes/locales'
import { hashPassword } from './password'

export async function usersCol() {
  return (await getDb()).collection<User>('users')
}

export async function findUserByEmail(email: string): Promise<User | null> {
  return (await usersCol()).findOne({ email: email.trim().toLowerCase() })
}

export async function createUser(
  email: string,
  password: string,
  locale: Locale,
  opts: { ageVerified?: boolean; displayName?: string | null } = {},
): Promise<User> {
  const now = new Date()
  const user: User = {
    _id: new ObjectId(),
    email: email.trim().toLowerCase(),
    emailVerified: null,
    passwordHash: await hashPassword(password),
    passwordAlgo: 'scrypt',
    roles: ['user'],
    isBlocked: false,
    displayName: opts.displayName?.trim().slice(0, 80) || null,
    preferredLanguage: locale,
    ageVerified: opts.ageVerified ?? false,
    birth: { date: null, time: null, place: null },
    signOverrides: { sun: null, moon: null, rising: null },
    emailOptIns: { ...DEFAULT_EMAIL_OPT_INS },
    weeklyImpulseTheme: null,
    stripeCustomerId: null,
    createdAt: now,
    updatedAt: now,
  }
  await (await usersCol()).insertOne(user)
  return user
}

/** The account shape the browser sees (no hashes, no Stripe ids). */
export function publicUser(user: User) {
  return {
    id: user._id.toHexString(),
    email: user.email,
    displayName: user.displayName,
    roles: user.roles,
    preferredLanguage: user.preferredLanguage,
    ageVerified: user.ageVerified,
    emailVerified: Boolean(user.emailVerified),
    /** False for Google/Apple-only and passwordless v1 accounts (no password to confirm with). */
    hasPassword: Boolean(user.passwordHash),
    birth: user.birth,
    signs: { sun: user.signOverrides.sun, moon: user.signOverrides.moon, rising: user.signOverrides.rising },
  }
}
