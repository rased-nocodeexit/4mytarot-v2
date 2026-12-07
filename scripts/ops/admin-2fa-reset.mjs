/**
 * Way back in for an admin who lost the authenticator app AND the recovery codes.
 * Two-factor sign-in is mandatory for admins in production, so without this the account
 * would stay locked. It needs a shell on the server and the database credentials, which is
 * the point: nobody can do this through the website.
 *
 * Plain JavaScript on purpose: the production image has no TypeScript tooling. The file is
 * copied into the image (Dockerfile → /app/ops/) and uses the mongodb driver that is there.
 *
 *   In the app container (Coolify → application → Terminal):
 *     node ops/admin-2fa-reset.mjs --email=you@example.com          shows the state
 *     node ops/admin-2fa-reset.mjs --email=you@example.com --yes    removes the 2FA setup
 *   From a checkout (reads .env.local / .env):
 *     npm run admin:2fa-reset -- --email=you@example.com [--yes]
 *
 * Removes the account's 2FA key and recovery codes and signs it out everywhere. At the next
 * sign-in the admin lands on /admin/security/ and sets 2FA up again (the rest of the admin
 * stays closed until then). The password is not touched. Written to the admin audit log.
 */
import { MongoClient } from 'mongodb'

for (const file of ['.env.local', '.env']) {
  try {
    process.loadEnvFile(file) // keeps variables that are already set (the container's own)
  } catch {
    // no such file: fine
  }
}

const argv = process.argv.slice(2)
const email = argv.find((a) => a.startsWith('--email='))?.slice('--email='.length).trim().toLowerCase()
const apply = argv.includes('--yes')

async function main() {
  if (!email) {
    console.error('Usage: node ops/admin-2fa-reset.mjs --email=<admin e-mail> [--yes]')
    return 2
  }
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is not set.')
    return 2
  }
  const client = await new MongoClient(process.env.MONGODB_URI).connect()
  try {
    const db = client.db(process.env.MONGODB_DB ?? '4mytarot')
    const user = await db.collection('users').findOne({ email }, { projection: { _id: 1, roles: 1 } })
    if (!user) {
      console.error(`No account with the address ${email}.`)
      return 1
    }
    if (!Array.isArray(user.roles) || !user.roles.includes('admin')) {
      console.error(`${email} is not an admin; only admins have 2FA.`)
      return 1
    }
    const mfa = await db.collection('adminMfa').findOne({ _id: user._id }, { projection: { enabledAt: 1 } })
    const sessions = await db.collection('sessions').countDocuments({ userId: user._id })
    const state = mfa?.enabledAt ? `active since ${new Date(mfa.enabledAt).toISOString().slice(0, 10)}` : mfa ? 'started, not confirmed' : 'not set up'
    console.log(`${email}: 2FA ${state}, ${sessions} open session(s).`)
    if (!apply) {
      console.log('Nothing changed. Add --yes to remove the 2FA setup and sign the account out everywhere.')
      return 0
    }
    const removed = await db.collection('adminMfa').deleteOne({ _id: user._id })
    const signedOut = await db.collection('sessions').deleteMany({ userId: user._id })
    // Same shape as the admin's own audit rows (src/features/admin/types.ts AdminAuditDoc).
    await db.collection('adminAudit').insertOne({
      at: new Date(),
      actorId: user._id,
      actorEmail: `${email} (server shell)`,
      action: 'mfa.resetByOperator',
      target: `user:${user._id.toHexString()}`,
      ok: true,
      error: null,
      details: { via: 'ops/admin-2fa-reset.mjs', sessionsEnded: signedOut.deletedCount },
      ipHash: null,
    })
    console.log(`Done: 2FA setup ${removed.deletedCount ? 'removed' : 'was not present'}, ${signedOut.deletedCount} session(s) ended.`)
    console.log('Next: sign in at /admin/login/ and set up 2FA again at /admin/security/.')
    return 0
  } finally {
    await client.close()
  }
}

main().then(
  (code) => process.exit(code),
  (error) => {
    console.error(error)
    process.exit(1)
  },
)
