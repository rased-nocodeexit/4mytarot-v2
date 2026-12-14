/**
 * Runs the generate-horoscopes job from the command line against MONGODB_URI (local checks,
 * or a manual catch-up on the server). The AI comes from the environment only (GEMINI_API_KEY,
 * GEMINI_MODEL, GEMINI_BASE_URL); in the app the job also reads the admin AI settings.
 *
 *   npx tsx scripts/ops/generate-horoscopes.ts --dry-run
 *   npx tsx scripts/ops/generate-horoscopes.ts --locales=de,en --signs=aries --kinds=daily
 */
import { MongoClient } from 'mongodb'
import { generateHoroscopes } from '../../src/features/astro/fresh/job'
import { HOROSCOPE_TEXT_SETTINGS_ID, resolveSwitches, type HoroscopeTextSettingsDoc } from '../../src/features/astro/fresh/settings'
import type { HoroscopeKind } from '../../src/features/astro/fresh/sky'
import { AiError, type AiChat } from '../../src/features/personal/generators/types'
import { isLocale, type Locale } from '../../src/routes/locales'
import { WESTERN_SIGNS, type WesternSign } from '../../src/routes/astro'

const arg = (name: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1]
const list = <T extends string>(name: string, ok: (v: string) => boolean) => arg(name)?.split(',').filter(ok) as T[] | undefined

/** OpenAI-compatible chat call with the environment's key (same protocol as src/features/personal/ai.ts). */
const envChat: AiChat = async (req) => {
  const key = process.env.GEMINI_API_KEY?.trim()
  if (!key) throw new AiError('AI_UNAVAILABLE', 'GEMINI_API_KEY is not set')
  const model = process.env.GEMINI_MODEL?.trim() || req.model || 'gemini-2.5-flash'
  const res = await fetch(process.env.GEMINI_BASE_URL?.trim() || 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      messages: [...(req.system ? [{ role: 'system', content: req.system }] : []), { role: 'user', content: req.user }],
      ...(req.maxTokens ? { max_tokens: req.maxTokens } : {}),
      ...(req.temperature !== undefined ? { temperature: req.temperature } : {}),
      ...(req.json ? { response_format: { type: 'json_object' } } : {}),
    }),
    signal: AbortSignal.timeout(req.timeoutMs ?? 60_000),
  })
  if (res.status === 429) throw new AiError('AI_RATE_LIMIT', 'rate limited')
  if (res.status === 402) throw new AiError('AI_PAYMENT_REQUIRED', 'quota')
  if (!res.ok) throw new AiError('AI_ERROR', `HTTP ${res.status}`)
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] }
  return { content: data.choices?.[0]?.message?.content ?? '', model }
}

async function main() {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI is not set')
  const client = await new MongoClient(uri).connect()
  try {
    const db = client.db(process.env.MONGODB_DB ?? '4mytarot')
    const doc = await db.collection<HoroscopeTextSettingsDoc>('settings').findOne({ _id: HOROSCOPE_TEXT_SETTINGS_ID })
    const report = await generateHoroscopes(db, envChat, {
      now: arg('now') ? new Date(arg('now')!) : new Date(),
      switches: resolveSwitches(doc),
      dryRun: process.argv.includes('--dry-run'),
      locales: list<Locale>('locales', isLocale),
      signs: list<WesternSign>('signs', (s) => (WESTERN_SIGNS as readonly string[]).includes(s)),
      kinds: list<HoroscopeKind>('kinds', (k) => k === 'daily' || k === 'weekly'),
      log: (line) => console.log(line),
    })
    const { samplePrompt, ...rest } = report
    console.log(JSON.stringify(rest, null, 2))
    if (samplePrompt) console.log(`\n--- sample prompt ---\n${samplePrompt.system}\n\n${samplePrompt.user}`)
  } finally {
    await client.close()
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
