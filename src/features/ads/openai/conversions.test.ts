import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

import { adsMetadata } from '@/features/billing/checkout'
import { conversionsFromEnv, subscriptionCreatedEvent, type ConversionEvent } from './conversions'
import { OPENAI_PIXEL_ID } from './shared'

const event = (): ConversionEvent =>
  subscriptionCreatedEvent({
    sessionId: 'cs_test_1',
    planType: 'trial',
    amountCents: 199,
    currency: 'eur',
    metadata: { oai_consent: '1', oai_oppref: 'opp' },
    sourceUrl: 'https://4mytarot.com/de/checkout/erfolg/',
    now: new Date('2026-12-11T10:00:00Z'),
  })!

function fakeFetch(statuses: number[]) {
  const calls: { url: string; init: RequestInit }[] = []
  const impl = (async (url: string, init: RequestInit) => {
    calls.push({ url, init })
    const status = statuses.shift() ?? 200
    return new Response(status === 200 ? '{}' : 'error', { status })
  }) as unknown as typeof fetch
  return { calls, impl }
}

describe('OpenAI Conversions API sender', () => {
  it('is off without OPENAI_ADS_CAPI_KEY', () => {
    expect(conversionsFromEnv({} as NodeJS.ProcessEnv)).toBeNull()
  })

  it('posts to bzr.openai.com with the bearer key and the documented body', async () => {
    const { calls, impl } = fakeFetch([200])
    await conversionsFromEnv({ OPENAI_ADS_CAPI_KEY: 'k_test' } as unknown as NodeJS.ProcessEnv, impl)!.send([event()])
    expect(calls).toHaveLength(1)
    expect(calls[0].url).toBe(`https://bzr.openai.com/v1/events?pid=${OPENAI_PIXEL_ID}`)
    expect(calls[0].init.headers).toMatchObject({ Authorization: 'Bearer k_test', 'Content-Type': 'application/json' })
    const body = JSON.parse(String(calls[0].init.body))
    expect(body).toEqual({
      integration_source: '4mytarot',
      events: [
        {
          id: 'cs_test_1',
          type: 'subscription_created',
          timestamp_ms: Date.parse('2026-12-11T10:00:00Z'),
          action_source: 'web',
          source_url: 'https://4mytarot.com/de/checkout/erfolg/',
          oppref: 'opp',
          data: { type: 'plan_enrollment', plan_id: 'trial', amount: 199, currency: 'EUR' },
        },
      ],
    })
  })

  it('adds validate_only in verification mode', async () => {
    const { calls, impl } = fakeFetch([200])
    await conversionsFromEnv({ OPENAI_ADS_CAPI_KEY: 'k', OPENAI_ADS_VALIDATE_ONLY: '1' } as unknown as NodeJS.ProcessEnv, impl)!.send([event()])
    expect(JSON.parse(String(calls[0].init.body)).validate_only).toBe(true)
  })

  it('retries once on 5xx with the same body, never on 4xx, and never throws', async () => {
    const retry = fakeFetch([503, 200])
    await conversionsFromEnv({ OPENAI_ADS_CAPI_KEY: 'k' } as unknown as NodeJS.ProcessEnv, retry.impl)!.send([event()])
    expect(retry.calls).toHaveLength(2)
    expect(retry.calls[1].init.body).toBe(retry.calls[0].init.body)

    const bad = fakeFetch([400])
    await conversionsFromEnv({ OPENAI_ADS_CAPI_KEY: 'k' } as unknown as NodeJS.ProcessEnv, bad.impl)!.send([event()])
    expect(bad.calls).toHaveLength(1)

    const down = (async () => {
      throw new Error('network down')
    }) as unknown as typeof fetch
    await expect(conversionsFromEnv({ OPENAI_ADS_CAPI_KEY: 'k' } as unknown as NodeJS.ProcessEnv, down)!.send([event()])).resolves.toBeUndefined()
  })
})

describe('checkout metadata for ads attribution', () => {
  it('carries consent, click id and browser id only with marketing consent', () => {
    expect(adsMetadata(null)).toEqual({})
    expect(adsMetadata({ consent: false, oppref: 'x', obref: 'y' })).toEqual({})
    expect(adsMetadata({ consent: true, oppref: ' opp ', obref: 'ob' })).toEqual({ oai_consent: '1', oai_oppref: 'opp', oai_obref: 'ob' })
    expect(adsMetadata({ consent: true, oppref: 'x'.repeat(501) })).toEqual({ oai_consent: '1' })
  })
})

describe('admin settings document', () => {
  it('keeps, replaces or clears the encrypted key and validates the pixel id', async () => {
    const { adsInputSchema, buildAdsDoc } = await import('./settings')
    const enc = (p: string) => `enc(${p})`
    const now = new Date('2026-12-11T00:00:00Z')
    const base = { enabled: true, pixelId: 'DVy7e8TwRxS3XLZcmg7j4P', apiKey: '', clearApiKey: false, testMode: true, trackRenewals: true }
    const first = buildAdsDoc(null, { ...base, apiKey: 'sk_ads_1' }, enc, now)
    expect(first).toMatchObject({ keyChanged: true, doc: { apiKeyEncrypted: 'enc(sk_ads_1)', testMode: true } })
    const kept = buildAdsDoc(first.doc, base, enc, now)
    expect(kept).toMatchObject({ keyChanged: false, doc: { apiKeyEncrypted: 'enc(sk_ads_1)' } })
    expect(buildAdsDoc(first.doc, { ...base, clearApiKey: true }, enc, now).doc.apiKeyEncrypted).toBe('')
    expect(adsInputSchema.safeParse(base).success).toBe(true)
    expect(adsInputSchema.safeParse({ ...base, pixelId: 'bad id!' }).success).toBe(false)
    expect(adsInputSchema.safeParse({ ...base, apiKey: 'has space' }).success).toBe(false)
  })
})
