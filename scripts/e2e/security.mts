/**
 * Security checks of the auth flows against a running build (the e2e server and mocks):
 *   - a sign-up's password only takes effect when the same browser verifies (two people
 *     signing up with one address cannot take over each other's account)
 *   - password links never put the token into a page URL (it travels in a cookie)
 *   - failed logins lock only the address + IP pair, not the account for everyone
 *   - oversized bodies are refused; the cron route does not list its jobs
 * Creates throwaway users and removes them (and their mails' log rows) at the end.
 *
 *   npm run e2e:mocks & npm run e2e:server
 *   npx tsx scripts/e2e/security.mts --base=http://localhost:4811
 */
import { MongoClient } from 'mongodb'
import { loadEnvFiles } from '../seed/lib'

loadEnvFiles()
const arg = (name: string, fallback: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback
const BASE = arg('base', 'http://localhost:4811').replace(/\/$/, '')
const INBOX = arg('inbox', 'http://127.0.0.1:4899')
const stamp = Date.now()
const emails: string[] = []
const newEmail = (tag: string) => {
  const e = `e2e-sec-${tag}+${stamp}@example.test`
  emails.push(e)
  return e
}

/** A browser: its own cookies and client IP. */
class Jar {
  cookies = new Map<string, string>()
  constructor(readonly ip: string) {}
  async call(method: string, path: string, body?: unknown, headers: Record<string, string> = {}) {
    const h: Record<string, string> = { Origin: BASE, 'x-forwarded-for': this.ip, ...headers }
    if (body !== undefined && !h['Content-Type']) h['Content-Type'] = 'application/json'
    if (this.cookies.size) h.Cookie = [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; ')
    const res = await fetch(BASE + path, { method, headers: h, body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body), redirect: 'manual' })
    for (const c of res.headers.getSetCookie()) {
      const [pair] = c.split(';')
      const [name, ...rest] = pair.split('=')
      const value = rest.join('=')
      if (!value || /Max-Age=0|expires=Thu, 01 Jan 1970/i.test(c)) this.cookies.delete(name.trim())
      else this.cookies.set(name.trim(), value)
    }
    const text = await res.text()
    return { status: res.status, location: res.headers.get('location'), text }
  }
}

let failed = 0
function check(step: string, ok: boolean, detail?: unknown) {
  if (!ok) failed++
  console.log(`${ok ? '✓' : '✗'} ${step}${ok ? '' : `  → ${JSON.stringify(detail)?.slice(0, 300)}`}`)
}

async function lastMail(to: string, count: number) {
  for (let i = 0; i < 60; i++) {
    const all = (await (await fetch(`${INBOX}/__mails`)).json()) as { to: string[]; body: string }[]
    const list = all.filter((m) => m.to.includes(to))
    if (list.length >= count) return list[list.length - 1].body
    await new Promise((r) => setTimeout(r, 250))
  }
  return ''
}
const codeOf = (body: string) => body.match(/\b(\d{6})\b/)?.[1] ?? ''
const login = (jar: Jar, email: string, password: string) => jar.call('POST', '/api/auth/login/', { email, password })
const register = (jar: Jar, email: string, password: string) => jar.call('POST', '/api/auth/register/', { email, password, locale: 'de', ageVerified: true })

async function main() {
  const fresh = (n: number) => new Jar(`198.51.100.${n}`)

  // 1. Stranger first, owner second, owner verifies in their browser → owner's password.
  {
    const email = newEmail('a')
    const stranger = fresh(1)
    const owner = fresh(2)
    await register(stranger, email, 'Fremdes-Passwort-1a')
    await register(owner, email, 'Eigenes-Passwort-2b')
    const code = codeOf(await lastMail(email, 2))
    const v = await owner.call('POST', '/api/auth/verify-code/', { email, code })
    check('sign-up race (stranger first): owner verifies', v.status === 200, v)
    check("…the owner's password works", (await login(fresh(3), email, 'Eigenes-Passwort-2b')).status === 200)
    check("…the stranger's password does not", (await login(fresh(4), email, 'Fremdes-Passwort-1a')).status === 401)
  }

  // 2. Owner first, stranger second; the owner enters the newest code in their own browser.
  {
    const email = newEmail('b')
    const owner = fresh(5)
    const stranger = fresh(6)
    await register(owner, email, 'Eigenes-Passwort-3c')
    await register(stranger, email, 'Fremdes-Passwort-4d')
    const code = codeOf(await lastMail(email, 2))
    const v = await owner.call('POST', '/api/auth/verify-code/', { email, code })
    check('sign-up race (stranger second): owner verifies and is signed in', v.status === 200 && owner.cookies.size > 0, v)
    check("…the stranger's password does not work", (await login(fresh(7), email, 'Fremdes-Passwort-4d')).status === 401)
  }

  // 3. A single sign-up verified by link on another device keeps its password.
  {
    const email = newEmail('c')
    await register(fresh(8), email, 'Einziges-Passwort-5e')
    const link = (await lastMail(email, 1)).match(/\/api\/auth\/verify\/\?token=[^"\s<]+/)?.[0]?.replace(/&amp;/g, '&') ?? ''
    const other = fresh(9)
    const v = await other.call('GET', link)
    check('single sign-up verified on another device (link)', v.status === 303 && /verified=1/.test(v.location ?? ''), v)
    // Login CSRF: a link opened outside the registering browser verifies but signs nobody in.
    check('…which is sent to the login form, not signed in', /\/login\/\?verified=1|\/anmelden\/\?verified=1/.test(v.location ?? '') && ![...other.cookies.keys()].some((k) => /session/.test(k)), { location: v.location, cookies: [...other.cookies.keys()] })
    check('…its password works', (await login(fresh(10), email, 'Einziges-Passwort-5e')).status === 200)

    // 4. Password reset link: the token never shows in a page URL.
    const browser = fresh(11)
    await browser.call('POST', '/api/auth/forgot/', { email, locale: 'de' })
    const mail = await lastMail(email, 2)
    const resetLink = mail.match(/\/api\/auth\/link\/\?[^"\s<]+/)?.[0]?.replace(/&amp;/g, '&') ?? ''
    check('reset mail links to /api/auth/link/', resetLink.includes('to=reset') && /token=[A-Za-z0-9_-]{20,}/.test(resetLink), mail.slice(0, 200))
    const hop = await browser.call('GET', resetLink)
    check('…which redirects to the form without the token', hop.status === 303 && /\?link=1$/.test(hop.location ?? '') && !/token/.test(hop.location ?? ''), hop)
    check('…and keeps the token in an httpOnly cookie', [...browser.cookies.keys()].some((k) => /4m_link$/.test(k)))
    const page = await browser.call('GET', new URL(hop.location!, BASE).pathname + '?link=1')
    check('…the form page renders', page.status === 200, page.status)
    const reset = await browser.call('POST', '/api/auth/reset/', { password: 'Neues-Passwort-6f' })
    check('…the new password is set from the cookie token', reset.status === 200, reset)
    check('…and works', (await login(fresh(12), email, 'Neues-Passwort-6f')).status === 200)
    const reuse = await browser.call('POST', '/api/auth/reset/', { password: 'Noch-ein-Passwort-7g' })
    check('…the link cannot be used twice', reuse.status === 400, reuse)
    const oldStyle = await fresh(13).call('GET', `/de/passwort-zuruecksetzen/?token=${'x'.repeat(40)}`)
    check('an old ?token= page link is sent through /api/auth/link/ first', oldStyle.status >= 300 && oldStyle.status < 400 && /\/api\/auth\/link\//.test(oldStyle.location ?? ''), oldStyle)

    // 5. Ten wrong passwords lock this address from this IP only.
    const attacker = fresh(20)
    for (let i = 0; i < 10; i++) await login(attacker, email, `Falsch-${i}-xxxxxx`)
    const blocked = await login(attacker, email, 'Neues-Passwort-6f')
    check('10 failed logins: this IP waits, even with the right password', blocked.status === 429, blocked)
    check('…the owner on another IP still signs in', (await login(fresh(21), email, 'Neues-Passwort-6f')).status === 200)
  }

  // 6. Partner payout details: the password is required to change them, and the partner is told.
  {
    const email = newEmail('p')
    const partner = fresh(40)
    // Partner sign-up refuses addresses that already have an account (approval creates it),
    // so apply first, then stand in for the approval with an account of our own.
    const signup = await fresh(41).call('POST', '/api/partners/register/', {
      firstName: 'Luna', lastName: 'Test', company: null, address: 'Teststrasse 1, 4500 Solothurn', country: 'CH', email,
      iban: 'CH9300762011623852957', paypalEmail: null, socialMediaLink: null, termsAccepted: true, taxConfirmed: true, locale: 'de',
    })
    check('partner signup', signup.status === 200, signup)
    await lastMail(email, 1) // "application received"
    const applied = ((await (await fetch(`${INBOX}/__mails`)).json()) as { to: string[] }[]).filter((m) => m.to.includes(email)).length
    await register(partner, email, 'Partner-Passwort-8h')
    await partner.call('POST', '/api/auth/verify-code/', { email, code: codeOf(await lastMail(email, applied + 1)) })
    // Approval stand-in: link the partner to the account and give it the role.
    const client = await new MongoClient(process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017').connect()
    const db = client.db(process.env.MONGODB_DB ?? '4mytarot')
    const user = await db.collection('users').findOne({ email })
    await db.collection('partners').updateOne({ email }, { $set: { userId: user!._id, status: 'approved', discountCode: `SEC${stamp}`.slice(0, 20) } })
    await db.collection('users').updateOne({ _id: user!._id }, { $addToSet: { roles: 'partner' } })
    const mailsBefore = ((await (await fetch(`${INBOX}/__mails`)).json()) as { to: string[] }[]).filter((m) => m.to.includes(email)).length

    const base = { firstName: 'Luna', lastName: 'Test', company: '', address: 'Teststrasse 1, 4500 Solothurn', country: 'CH', socialMediaLink: '' }
    const rename = await partner.call('PATCH', '/api/partners/portal/', { ...base, firstName: 'Luna Maria', iban: 'CH9300762011623852957', paypalEmail: '' })
    check('partner: changing the name needs no password', rename.status === 200, rename)
    const noPw = await partner.call('PATCH', '/api/partners/portal/', { ...base, iban: 'DE89370400440532013000', paypalEmail: '' })
    check('partner: a new IBAN without the password is refused', noPw.status === 403 && /password_required/.test(noPw.text), noPw)
    const wrong = await partner.call('PATCH', '/api/partners/portal/', { ...base, iban: 'DE89370400440532013000', paypalEmail: '', currentPassword: 'falsch' })
    check('…with a wrong password too', wrong.status === 403 && /wrong_password/.test(wrong.text), wrong)
    const ok = await partner.call('PATCH', '/api/partners/portal/', { ...base, iban: 'DE89370400440532013000', paypalEmail: '', currentPassword: 'Partner-Passwort-8h' })
    check('…with the password it is saved', ok.status === 200 && /DE89370400440532013000/.test(ok.text), ok)
    const notice = await lastMail(email, mailsBefore + 1)
    check('…and the partner gets a notice by e-mail', /Auszahlungsdaten/.test(notice), notice.slice(0, 120))
    const stored = await db.collection('partners').findOne({ email })
    check('…stored encrypted', typeof stored?.iban === 'string' && !stored.iban.includes('DE89'), stored?.iban)
    await db.collection('partners').deleteMany({ email })
    await client.close()
  }

  // 8. Admin two-factor enrolment is enforced (needs a server started with ADMIN_MFA_OPTIONAL=0).
  const mfaBase = arg('mfa-base', '')
  if (mfaBase) {
    const email = newEmail('m')
    const admin = fresh(50)
    await register(admin, email, 'Admin-Passwort-9i')
    await admin.call('POST', '/api/auth/verify-code/', { email, code: codeOf(await lastMail(email, 1)) })
    const client = await new MongoClient(process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017').connect()
    await client.db(process.env.MONGODB_DB ?? '4mytarot').collection('users').updateOne({ email }, { $set: { roles: ['user', 'admin'] } })
    await client.close()
    const on = async (path: string) => {
      const res = await fetch(mfaBase + path, { headers: { Cookie: [...admin.cookies].map(([k, v]) => `${k}=${v}`).join('; ') }, redirect: 'manual' })
      return { status: res.status, location: res.headers.get('location'), text: await res.text() }
    }
    // A redirect thrown while the page streams (cacheComponents) arrives as 200 with Next's
    // redirect marker instead of a 307; either way no panel content may be in the answer.
    for (const path of ['/admin/', '/admin/users/', '/admin/partners/']) {
      const page = await on(path)
      const redirected =
        (page.status >= 300 && page.status < 400 && /\/admin\/security\//.test(page.location ?? '')) ||
        (page.status === 200 && /NEXT_REDIRECT[^"]*\/admin\/security\/|http-equiv="refresh"[^>]*\/admin\/security\//.test(page.text))
      const leakMatch = page.text.split(email).join('').match(/.{0,80}(e2e-sec-|@example\.test).{0,40}/)?.[0]
      const leaks = Boolean(leakMatch)
      check(`admin without 2FA: ${path} redirects to the security page`, redirected && !leaks, {
        status: page.status, location: page.location, leakMatch, marker: page.text.match(/.{0,60}admin\/security.{0,40}/)?.[0],
      })
    }
    check('…the security page opens', (await on('/admin/security/')).status === 200)
    const api = await on('/api/admin/partners/payouts-csv')
    check('…admin APIs refuse (mfa_enrollment_required)', api.status === 403 && /mfa_enrollment_required/.test(api.text), { status: api.status, text: api.text.slice(0, 80) })
  }

  // 7. Oversized bodies and the cron job list.
  {
    const big = JSON.stringify({ email: 'x@example.test', password: 'y'.repeat(300 * 1024) })
    const r = await fresh(30).call('POST', '/api/auth/login/', big)
    check('a 300 KB login body is refused (413)', r.status === 413, r.status)
    const c = await fresh(31).call('POST', '/api/contact/', JSON.stringify({ name: 'a', email: 'a@example.test', subject: 's', message: 'm'.repeat(300 * 1024), website: '' }))
    check('a 300 KB contact body is refused', c.status === 400 || c.status === 413, c.status)
    // Public forms only take posts from the site itself.
    const foreign = (path: string, body: unknown) =>
      fetch(BASE + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' }, body: JSON.stringify(body) })
    const fc = await foreign('/api/contact/', { name: 'Eve', email: 'eve@example.test', subject: 'Hallo', message: 'Eine Nachricht von einer fremden Seite.', language: 'de', website: '' })
    check('contact form posted from another site is refused', fc.status >= 400 && fc.status < 500, fc.status)
    const fv = await foreign('/api/coupons/validate/', { code: 'X' })
    check('coupon check from another site is refused (403)', fv.status === 403, fv.status)
    const cron = await fresh(32).call('POST', '/api/cron/no-such-job')
    check('unknown cron job: 404 without the job list', cron.status === 404 && !/jobs/.test(cron.text), cron)
  }
}

main()
  .catch((error) => {
    console.error(error)
    failed++
  })
  .finally(async () => {
    const client = await new MongoClient(process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017').connect()
    const db = client.db(process.env.MONGODB_DB ?? '4mytarot')
    const users = await db.collection('users').find({ email: { $in: emails } }, { projection: { _id: 1 } }).toArray()
    const ids = users.map((u) => u._id)
    for (const c of ['sessions', 'authTokens']) await db.collection(c).deleteMany({ userId: { $in: ids } })
    await db.collection('users').deleteMany({ _id: { $in: ids } })
    await db.collection('emailLogs').deleteMany({ recipient: { $in: emails } })
    await client.close()
    console.log(failed ? `\n${failed} check(s) failed` : '\nall security checks passed')
    process.exit(failed ? 1 : 0)
  })
