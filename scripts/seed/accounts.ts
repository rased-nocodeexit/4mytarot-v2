/**
 * The demo accounts: 8 role accounts, 8 customers referred by the demo partner and 25
 * ordinary users spread over the last six months. Every e-mail is on the reserved
 * 4mytarot.test domain and every account shares DEMO_PASSWORD.
 */
import { userSchema, type User } from '../../src/db/schemas/users'
import { userSigns } from '../../src/features/personal/signs'
import type { WesternSign } from '../../src/routes/astro'
import type { Locale } from '../../src/routes/locales'
import { hashPassword } from '../../src/server/auth/password'
import type { SeedContext } from './context'
import { DEMO_DOMAIN, DEMO_PASSWORD, ago, demoId, insertValidated } from './lib'

export interface AccountSpec {
  key: string
  email: string
  displayName: string | null
  lang: Locale
  roles: User['roles']
  /** Days before the run the account was created. */
  createdDaysAgo: number
  verified?: boolean
  blocked?: boolean
  ageVerified?: boolean
  birth?: { date: string; time: string | null; place: string | null }
  /** Store the calculated sun/moon (+ this rising sign) as the profile's signs, as v1 did. */
  rising?: WesternSign | null
  optIns?: Partial<User['emailOptIns']>
  weeklyImpulseTheme?: string | null
  stripeCustomer?: boolean
  /** Short role label for the account table. */
  role?: string
}

const email = (local: string) => `${local}@${DEMO_DOMAIN}`

export const MAIN_ACCOUNTS: AccountSpec[] = [
  {
    key: 'admin',
    email: email('admin'),
    displayName: 'Sofia Brandt',
    lang: 'de',
    roles: ['user', 'admin'],
    createdDaysAgo: 182,
    birth: { date: '1986-09-03', time: '08:15', place: 'Zürich, Schweiz' },
    rising: 'scorpio',
    optIns: { weeklyImpulse: true, monthlyMessage: true },
    role: 'admin',
  },
  {
    key: 'premium',
    email: email('premium'),
    displayName: 'Lena Hoffmann',
    lang: 'de',
    roles: ['user'],
    createdDaysAgo: 160,
    birth: { date: '1991-04-12', time: '14:35', place: 'Hamburg, Deutschland' },
    rising: 'libra',
    optIns: { weeklyImpulse: true, monthlyMessage: true, lunarEvents: true, annualReading: true },
    weeklyImpulseTheme: 'love',
    stripeCustomer: true,
    role: 'user (yearly subscriber)',
  },
  {
    key: 'credits',
    email: email('credits'),
    displayName: 'James Whitfield',
    lang: 'en',
    roles: ['user'],
    createdDaysAgo: 96,
    birth: { date: '1988-07-28', time: '06:50', place: 'Manchester, United Kingdom' },
    rising: null,
    optIns: { lunarEvents: true },
    stripeCustomer: true,
    role: 'user (reading credits)',
  },
  {
    key: 'trial',
    email: email('trial'),
    displayName: 'Olivia Bennett',
    lang: 'en',
    roles: ['user'],
    createdDaysAgo: 3,
    birth: { date: '1995-12-02', time: null, place: 'Bristol, United Kingdom' },
    rising: null,
    optIns: { weeklyImpulse: true },
    stripeCustomer: true,
    role: 'user (trialing)',
  },
  {
    key: 'free',
    email: email('free'),
    displayName: 'Max Becker',
    lang: 'de',
    roles: ['user'],
    createdDaysAgo: 41,
    birth: { date: '1999-02-19', time: null, place: null },
    rising: null,
    role: 'user (free)',
  },
  {
    key: 'unverified',
    email: email('unverified'),
    displayName: null,
    lang: 'es',
    roles: ['user'],
    createdDaysAgo: 1,
    verified: false,
    ageVerified: false,
    role: 'user (e-mail not verified)',
  },
  {
    key: 'blocked',
    email: email('blocked'),
    displayName: 'Kevin Rauch',
    lang: 'de',
    roles: ['user'],
    createdDaysAgo: 72,
    blocked: true,
    birth: { date: '1993-10-30', time: null, place: null },
    stripeCustomer: true,
    role: 'user (blocked)',
  },
  {
    key: 'partner',
    email: email('partner'),
    displayName: 'Luna Fischer',
    lang: 'de',
    roles: ['user', 'partner'],
    createdDaysAgo: 121,
    birth: { date: '1990-06-21', time: '22:10', place: 'Köln, Deutschland' },
    rising: 'pisces',
    role: 'partner (approved)',
  },
]

/** The partner's referred customers (see partners.ts for their payment timeline). */
export const REFERRED_ACCOUNTS: AccountSpec[] = [
  { key: 'ref1', email: email('anna.meier'), displayName: 'Anna Meier', lang: 'de', roles: ['user'], createdDaysAgo: 0, birth: { date: '1994-03-08', time: null, place: 'Berlin' }, stripeCustomer: true },
  { key: 'ref2', email: email('thomas.klein'), displayName: 'Thomas Klein', lang: 'de', roles: ['user'], createdDaysAgo: 0, birth: { date: '1983-11-17', time: null, place: null }, stripeCustomer: true },
  { key: 'ref3', email: email('julia.schneider'), displayName: 'Julia Schneider', lang: 'de', roles: ['user'], createdDaysAgo: 0, birth: { date: '1997-08-02', time: '19:40', place: 'Leipzig' }, stripeCustomer: true },
  { key: 'ref4', email: email('markus.wagner'), displayName: 'Markus Wagner', lang: 'de', roles: ['user'], createdDaysAgo: 0, stripeCustomer: true },
  { key: 'ref5', email: email('sophie.laurent'), displayName: 'Sophie Laurent', lang: 'fr', roles: ['user'], createdDaysAgo: 0, birth: { date: '1992-05-25', time: null, place: 'Lyon' }, stripeCustomer: true },
  { key: 'ref6', email: email('david.weiss'), displayName: 'David Weiss', lang: 'de', roles: ['user'], createdDaysAgo: 0, stripeCustomer: true },
  { key: 'ref7', email: email('elena.rossi'), displayName: 'Elena Rossi', lang: 'it', roles: ['user'], createdDaysAgo: 0, birth: { date: '1989-01-14', time: null, place: 'Milano' }, stripeCustomer: true },
  { key: 'ref8', email: email('felix.braun'), displayName: 'Felix Braun', lang: 'de', roles: ['user'], createdDaysAgo: 0, stripeCustomer: true },
]

const EXTRA_PEOPLE: [string, string, Locale][] = [
  ['Clara', 'Neumann', 'de'],
  ['Paul', 'Zimmermann', 'de'],
  ['Mia', 'Krüger', 'de'],
  ['Leon', 'Hartmann', 'de'],
  ['Hannah', 'Lange', 'de'],
  ['Noah', 'Schmitt', 'de'],
  ['Emilia', 'Werner', 'de'],
  ['Lukas', 'Peters', 'de'],
  ['Marie', 'Kaiser', 'de'],
  ['Jonas', 'Vogel', 'de'],
  ['Emily', 'Clarke', 'en'],
  ['Oliver', 'Hughes', 'en'],
  ['Grace', 'Turner', 'en'],
  ['Henry', 'Walsh', 'en'],
  ['Chloe', 'Morgan', 'en'],
  ['Samuel', 'Price', 'en'],
  ['Lucía', 'García', 'es'],
  ['Mateo', 'Fernández', 'es'],
  ['Valeria', 'López', 'es'],
  ['Giulia', 'Bianchi', 'it'],
  ['Lorenzo', 'Ricci', 'it'],
  ['Camille', 'Dubois', 'fr'],
  ['Hugo', 'Moreau', 'fr'],
  ['Elif', 'Yılmaz', 'tr'],
  ['Emre', 'Demir', 'tr'],
]

/** 25 ordinary users, created between 2 and 178 days ago. */
export function extraAccounts(): AccountSpec[] {
  return EXTRA_PEOPLE.map(([first, last, lang], i) => {
    const local = `${first}.${last}`
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/ı/g, 'i')
      .toLowerCase()
    // Roughly even over six months, newest last (index 24 ≈ 2 days ago).
    const days = Math.round(178 - (i * 176) / (EXTRA_PEOPLE.length - 1))
    const year = 1970 + ((i * 7) % 35)
    const month = String(((i * 5) % 12) + 1).padStart(2, '0')
    const day = String(((i * 11) % 27) + 1).padStart(2, '0')
    return {
      key: `extra${String(i + 1).padStart(2, '0')}`,
      email: email(local),
      displayName: i % 6 === 5 ? null : `${first} ${last}`,
      lang,
      roles: ['user'],
      createdDaysAgo: days,
      // Two of them never finished the sign-up mail.
      verified: !(i === 7 || i === 19),
      ageVerified: i % 4 !== 3,
      birth: i % 3 === 2 ? undefined : { date: `${year}-${month}-${day}`, time: i % 2 ? null : '12:00', place: null },
      optIns: i % 5 === 0 ? { weeklyImpulse: true, lunarEvents: i % 2 === 0 } : undefined,
      stripeCustomer: i % 3 === 0,
    } satisfies AccountSpec
  })
}

export function allAccountSpecs(): AccountSpec[] {
  return [...MAIN_ACCOUNTS, ...REFERRED_ACCOUNTS, ...extraAccounts()]
}

/** Referred customers are created shortly before their first checkout (partners.ts). */
export function buildUser(spec: AccountSpec, createdAt: Date, passwordHash: string, rngHex: (n: number) => string): User {
  const birth = spec.birth ?? { date: null, time: null, place: null }
  const calc = userSigns({ birth, signOverrides: { sun: null, moon: null, rising: null } })
  const hasProfileSigns = spec.rising !== undefined && Boolean(birth.date)
  const verifiedAt = spec.verified === false ? null : new Date(createdAt.getTime() + 4 * 60_000)
  return {
    _id: demoId(`user:${spec.key}`, createdAt),
    email: spec.email,
    emailVerified: verifiedAt,
    passwordHash,
    passwordAlgo: 'scrypt',
    roles: spec.roles,
    isBlocked: Boolean(spec.blocked),
    displayName: spec.displayName,
    preferredLanguage: spec.lang,
    ageVerified: spec.ageVerified ?? true,
    birth,
    // v1 stored the signs on the profile (sun_sign_manual …); the dashboard reads these.
    signOverrides: hasProfileSigns ? { sun: calc.sun, moon: calc.moon, rising: spec.rising ?? null } : { sun: null, moon: null, rising: null },
    emailOptIns: { weeklyImpulse: false, monthlyMessage: false, lunarEvents: false, annualReading: false, ...spec.optIns },
    weeklyImpulseTheme: spec.weeklyImpulseTheme ?? null,
    stripeCustomerId: spec.stripeCustomer ? `cus_${rngHex(14)}` : null,
    createdAt,
    updatedAt: verifiedAt ?? createdAt,
  }
}

/**
 * Creates every account. `createdAtFor` lets partners.ts place the referred customers
 * right before their first payment.
 */
export async function seedUsers(ctx: SeedContext, createdAtFor: (spec: AccountSpec) => Date | null): Promise<void> {
  const specs = allAccountSpecs()
  // One scrypt hash per account (own salt each), computed in parallel.
  const hashes = await Promise.all(specs.map(() => hashPassword(DEMO_PASSWORD)))
  const docs = specs.map((spec, i) => {
    const createdAt = createdAtFor(spec) ?? ago(ctx.now, spec.createdDaysAgo, ctx.rng.int(0, 10), ctx.rng.int(0, 59))
    return buildUser(spec, createdAt, hashes[i], (n) => ctx.rng.alnum(n))
  })
  const inserted = (await insertValidated(ctx.db, 'users', userSchema, docs)) as User[]
  specs.forEach((spec, i) => ctx.users.set(spec.key, inserted[i]))
}
