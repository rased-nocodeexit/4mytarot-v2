import { describe, expect, it } from 'vitest'
import { isCreditExhausted, isFatalAiError } from './sharedA'
import { AiError } from './types'

describe('isCreditExhausted', () => {
  it('reads a used-up credit or spending limit from the provider text', () => {
    // The answer the site got from 21 Dec 2026, 20:02 UTC.
    expect(isCreditExhausted({ status: 403, detail: 'Your team 0000 has either used all available credits or reached its monthly spending limit. To continue making API requests, please purchase more credits or raise your spending limit.' })).toBe(true)
    expect(isCreditExhausted({ status: 429, detail: 'You exceeded your current quota, please check your plan and billing details.' })).toBe(true)
  })

  it('leaves other refusals alone', () => {
    expect(isCreditExhausted({ status: 403, detail: 'The caller does not have permission' })).toBe(false)
    expect(isCreditExhausted({ status: 429, detail: 'Too many requests' })).toBe(false)
    expect(isCreditExhausted({ status: 500, detail: 'credit service unavailable' })).toBe(false)
    expect(isCreditExhausted({ status: 403, detail: null })).toBe(false)
  })

  it('maps to a fatal error code', () => {
    expect(isFatalAiError(new AiError('AI_PAYMENT_REQUIRED', 'quota'))).toBe(true)
    expect(isFatalAiError(new AiError('AI_ERROR', 'down'))).toBe(false)
  })
})
