import { describe, expect, it } from 'vitest'
import { legacyId } from './common'

describe('legacyId', () => {
  it('accepts the v1 keys the account migration writes', () => {
    expect(legacyId.safeParse('7cbc5ccf-17a8-4fc7-bb84-d2897f473c3f').success).toBe(true)
    expect(legacyId.safeParse('weekly_impulses:7cbc5ccf-17a8-4fc7-bb84-d2897f473c3f').success).toBe(true)
    expect(legacyId.safeParse('7cbc5ccf-17a8-4fc7-bb84-d2897f473c3f:cs_test_a1B2c3').success).toBe(true)
    expect(legacyId.safeParse(undefined).success).toBe(true)
  })

  it('rejects anything else', () => {
    expect(legacyId.safeParse('').success).toBe(false)
    expect(legacyId.safeParse('not a key').success).toBe(false)
    expect(legacyId.safeParse('Weekly:7cbc5ccf-17a8-4fc7-bb84-d2897f473c3f').success).toBe(false)
  })
})
