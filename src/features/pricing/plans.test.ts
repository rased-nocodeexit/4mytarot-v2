import { describe, expect, it } from 'vitest'
import { PLANS, discountLabel, isCurrentPlan, normaliseCode, planAction } from './plans'

const plan = (id: string) => PLANS.find((p) => p.id === id)!
const anonymous = { signedIn: false, subscription: false }
const member = { signedIn: true, subscription: false }
const subscriber = { signedIn: true, subscription: true }

describe('pricing plans', () => {
  it('keeps the v1 prices and order', () => {
    expect(PLANS.map((p) => [p.id, p.product, p.price])).toEqual([
      ['free', null, 0],
      ['trial', 'trial', 1.99],
      ['premium', 'single', 3.99],
      ['monthly', 'monthly', 9.9],
      ['yearly', 'yearly', 74.9],
    ])
  })

  it('routes clicks like v1 handlePlanClick', () => {
    expect(planAction(plan('free'), anonymous)).toBe('reading')
    expect(planAction(plan('trial'), anonymous)).toBe('login')
    expect(planAction(plan('premium'), member)).toBe('checkout')
    expect(planAction(plan('yearly'), member)).toBe('checkout')
    expect(planAction(plan('premium'), subscriber)).toBe('alreadySubscribed')
    expect(planAction(plan('trial'), subscriber)).toBe('portal')
    expect(planAction(plan('monthly'), subscriber)).toBe('portal')
  })

  it('marks only the active monthly or yearly plan as current', () => {
    expect(isCurrentPlan(plan('monthly'), 'monthly', true)).toBe(true)
    expect(isCurrentPlan(plan('yearly'), 'monthly', true)).toBe(false)
    expect(isCurrentPlan(plan('trial'), 'trial', true)).toBe(false)
    expect(isCurrentPlan(plan('monthly'), 'monthly', false)).toBe(false)
  })

  it('normalises codes and formats discounts', () => {
    expect(normaliseCode('  luna20 ')).toBe('LUNA20')
    expect(normaliseCode(null)).toBe('')
    expect(discountLabel({ discountType: 'percent', discountValue: 20 })).toBe('(-20%)')
    expect(discountLabel({ discountType: 'amount', discountValue: 5 })).toBe('(-5.00€)')
  })
})
