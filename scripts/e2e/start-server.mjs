/**
 * Starts the production build (`next start`) wired to the local mocks of scripts/e2e/mocks.mjs:
 * SMTP capture, Gemini mock, a test Stripe webhook secret, a cron secret and a throwaway
 * encryption key. No real key or external service is used.
 *
 *   npx next build && node scripts/e2e/mocks.mjs & node scripts/e2e/start-server.mjs [port]
 */
import { spawn } from 'node:child_process'

const port = process.argv[2] ?? '4811'
const env = {
  ...process.env,
  SITE_URL: `http://localhost:${port}`,
  SMTP_HOST: '127.0.0.1',
  SMTP_PORT: '2525',
  SMTP_FROM: '4mytarot <noreply@4mytarot.com>',
  GEMINI_API_KEY: 'e2e-test-key',
  GEMINI_BASE_URL: 'http://127.0.0.1:4899/v1/chat/completions',
  STRIPE_WEBHOOK_SECRET: 'whsec_e2e_local',
  CRON_SECRET: 'e2e-cron-secret',
  SETTINGS_ENCRYPTION_KEY: Buffer.alloc(32, 7).toString('base64'),
  RATE_LIMIT_SALT: 'e2e',
  // The browser check signs in as a throwaway admin without two-factor enrolment.
  ADMIN_MFA_OPTIONAL: process.env.ADMIN_MFA_OPTIONAL ?? '1',
}
const child = spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['next', 'start', '-p', port], { env, stdio: 'inherit', shell: process.platform === 'win32' })
child.on('exit', (code) => process.exit(code ?? 0))
