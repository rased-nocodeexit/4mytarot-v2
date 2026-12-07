import { describe, expect, it } from 'vitest'
import { AI_PROVIDERS, aiInputSchema, buildAiDoc, normaliseAiEndpoint, toPublicAi, type AiSettings } from './settings'

const now = new Date('2026-12-07T12:00:00Z')
const encrypt = (plain: string) => `enc(${plain})`
const input = (over: Record<string, unknown> = {}) =>
  aiInputSchema.parse({ provider: 'openai', baseUrl: AI_PROVIDERS.openai.baseUrl, model: 'gpt-4o-mini', qualityModel: 'gpt-4o', apiKey: '', ...over })

describe('normaliseAiEndpoint', () => {
  it('keeps a full chat-completions URL and completes an API root', () => {
    expect(normaliseAiEndpoint('https://api.openai.com/v1/chat/completions')).toBe('https://api.openai.com/v1/chat/completions')
    expect(normaliseAiEndpoint(' https://api.example.com/v1/ ')).toBe('https://api.example.com/v1/chat/completions')
  })
  it('allows plain http only for a gateway on this machine', () => {
    expect(normaliseAiEndpoint('http://localhost:4000/v1')).toBe('http://localhost:4000/v1/chat/completions')
    expect(normaliseAiEndpoint('http://api.example.com/v1')).toBeNull()
  })
  it('rejects other schemes, credentials in the URL and nonsense', () => {
    expect(normaliseAiEndpoint('ftp://example.com')).toBeNull()
    expect(normaliseAiEndpoint('https://user:pass@example.com/v1')).toBeNull()
    expect(normaliseAiEndpoint('not a url')).toBeNull()
    expect(normaliseAiEndpoint('')).toBeNull()
  })
})

describe('aiInputSchema', () => {
  it('needs a model and a usable address', () => {
    expect(aiInputSchema.safeParse({ provider: 'custom', baseUrl: '', model: 'x', qualityModel: '', apiKey: '' }).success).toBe(false)
    expect(aiInputSchema.safeParse({ provider: 'gemini', baseUrl: '', model: 'gemini-2.5-flash', qualityModel: '', apiKey: '' }).success).toBe(true)
    expect(aiInputSchema.safeParse({ provider: 'gemini', baseUrl: '', model: '', qualityModel: '', apiKey: '' }).success).toBe(false)
  })
})

describe('buildAiDoc', () => {
  const existing: AiSettings = { _id: 'ai', provider: 'gemini', baseUrl: AI_PROVIDERS.gemini.baseUrl, model: 'a', qualityModel: 'b', apiKeyEncrypted: 'enc(old)', updatedAt: now }

  it('encrypts a new key', () => {
    const { doc, keyChanged } = buildAiDoc(null, input({ apiKey: 'sk-new' }), encrypt, now)
    expect(doc.apiKeyEncrypted).toBe('enc(sk-new)')
    expect(keyChanged).toBe(true)
    expect(doc).toMatchObject({ _id: 'ai', provider: 'openai', model: 'gpt-4o-mini', qualityModel: 'gpt-4o', updatedAt: now })
  })
  it('keeps the stored key when the field is empty', () => {
    const { doc, keyChanged } = buildAiDoc(existing, input(), encrypt, now)
    expect(doc.apiKeyEncrypted).toBe('enc(old)')
    expect(keyChanged).toBe(false)
  })
  it('removes the key on request, even when a new one was typed', () => {
    const { doc, keyChanged } = buildAiDoc(existing, input({ clearApiKey: true, apiKey: 'sk-ignored' }), encrypt, now)
    expect(doc.apiKeyEncrypted).toBe('')
    expect(keyChanged).toBe(true)
  })
  it("falls back to the provider's address and stores it normalised", () => {
    expect(buildAiDoc(null, input({ baseUrl: '' }), encrypt, now).doc.baseUrl).toBe(AI_PROVIDERS.openai.baseUrl)
    expect(buildAiDoc(null, input({ provider: 'custom', baseUrl: 'https://llm.example.com/v1' }), encrypt, now).doc.baseUrl).toBe('https://llm.example.com/v1/chat/completions')
  })
})

describe('toPublicAi', () => {
  it('never exposes the key', () => {
    const doc: AiSettings = { _id: 'ai', provider: 'openai', baseUrl: 'https://api.openai.com/v1/chat/completions', model: 'm', qualityModel: '', apiKeyEncrypted: 'enc(secret)', updatedAt: now }
    const pub = toPublicAi(doc, true)
    expect(JSON.stringify(pub)).not.toContain('secret')
    expect(pub.apiKeySet).toBe(true)
  })
  it('gives the Gemini defaults without a stored document', () => {
    expect(toPublicAi(null, false)).toMatchObject({ provider: 'gemini', model: AI_PROVIDERS.gemini.model, apiKeySet: false })
  })
})
