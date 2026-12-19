import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

const { appPartnerData, APP_PROMOTE_TARGETS } = await import('./partner')
const { appTranslator } = await import('./translate')
type PortalData = import('@/features/affiliate/server').PartnerPortalData

const NOW = new Date('2026-12-19T10:00:00Z')

function portal(over: Partial<NonNullable<PortalData['partner']>> = {}, rest: Partial<PortalData> = {}): PortalData {
  return {
    partner: {
      id: 'p1',
      userId: 'u1',
      status: 'approved',
      firstName: 'Lena',
      lastName: 'Stern',
      company: null,
      email: 'lena@example.com',
      address: 'Hauptstrasse 1, 8000 Zürich',
      country: 'CH',
      socialMediaLink: null,
      iban: 'CH9300762011623852957',
      paypalEmail: 'lena.pay@example.com',
      discountCode: 'LENA20',
      trackingSlug: null,
      preferredLanguage: 'de',
      adminNotes: 'internal note',
      createdAt: new Date('2026-01-02T08:00:00Z'),
      approvedAt: new Date('2026-01-05T08:00:00Z'),
      rejectedAt: null,
      pausedAt: null,
      ...over,
    },
    redemptions: 7,
    discountPercent: 20,
    discountAmount: null,
    referrals: [{ id: 'r1', customerUserId: 'c1', customer: 'ma•••@example.com', discountCode: 'LENA20', createdAt: new Date('2026-11-03T10:00:00Z'), converted: true }],
    commissions: [
      {
        id: 'k1',
        referralId: 'r1',
        customerUserId: 'c1',
        customer: 'ma•••@example.com',
        type: 'monthly',
        status: 'released',
        gross: 999,
        commission: 470,
        paymentDate: new Date('2026-11-04T10:00:00Z'),
        releaseDate: new Date('2026-11-18T10:00:00Z'),
        statementId: null,
      },
      {
        id: 'k2',
        referralId: null,
        customerUserId: 'c2',
        customer: 'jo•@example.com',
        type: 'trial',
        status: 'reversed',
        gross: 0,
        commission: 300,
        paymentDate: new Date('2026-10-04T10:00:00Z'),
        releaseDate: new Date('2026-10-18T10:00:00Z'),
        statementId: null,
      },
    ],
    statements: [
      {
        id: 's1',
        partnerId: 'p1',
        period: '2026-10',
        creditNoteNumber: 'GS-2026-0001',
        conversionCount: 2,
        total: 940,
        status: 'paid',
        hasPdf: true,
        payoutDate: new Date('2026-10-25T00:00:00Z'),
        paymentReference: 'REF-1',
        createdAt: new Date('2026-10-20T00:00:00Z'),
      },
      {
        id: 's2',
        partnerId: 'p1',
        period: '2026-11',
        creditNoteNumber: 'GS-2026-0002',
        conversionCount: 1,
        total: 470,
        status: 'open',
        hasPdf: false,
        payoutDate: null,
        paymentReference: null,
        createdAt: new Date('2026-11-20T00:00:00Z'),
      },
    ],
    ...rest,
  }
}

const ctx = async (lang: 'de' | 'en' = 'en') => ({ lang, t: await appTranslator(lang), siteUrl: 'https://4mytarot.com/', now: NOW })

describe('appPartnerData (GET /api/app/v1/partner)', () => {
  it('computes the website numbers: stats, next payout, 12 months, credit notes with a PDF path', async () => {
    const out = appPartnerData(portal(), await ctx())
    expect(out.gate).toBeNull()
    expect(out.code).toBe('LENA20')
    expect(out.link).toBe('https://4mytarot.com/?code=LENA20')
    expect(out.stats).toMatchObject({ monthly: 1, trials: 0, pending: 470 + 470, paidOut: 940, lifetime: 470, redemptions: 7, newCustomers: 1, nextPayout: '2026-12-25' })
    expect(out.monthly).toHaveLength(12)
    expect(out.monthly.at(-1)).toEqual({ month: '2026-12', value: 0 })
    expect(out.monthly.find((m) => m.month === '2026-11')?.value).toBe(470)
    expect(out.statements.map((s) => s.pdfPath)).toEqual(['/api/partners/statements/s1/pdf', null])
    expect(out.commissions[0]).toMatchObject({ id: 'k1', paymentDate: '2026-11-04T10:00:00.000Z', status: 'released' })
    expect(out.web.account).toBe('https://4mytarot.com/en/partner/dashboard/account/')
  })

  it('never sends admin notes, the address or the payout data in clear', async () => {
    const out = appPartnerData(portal(), await ctx())
    const json = JSON.stringify(out)
    expect(json).not.toContain('internal note')
    expect(json).not.toContain('Hauptstrasse')
    expect(json).not.toContain('CH9300762011623852957')
    expect(json).not.toContain('lena.pay@')
    expect(out.partner?.payout).toEqual({ iban: 'CH93 •••• 2957', paypal: 'le••••••@example.com' })
  })

  it('builds the share kit in the request language and links only to pages that sell nothing', async () => {
    const de = appPartnerData(portal(), await ctx('de'))
    const en = appPartnerData(portal(), await ctx('en'))
    expect(en.promote?.discount).toBe('20% off')
    expect(en.promote?.posts.short).toContain('LENA20')
    expect(en.promote?.posts.short).toContain('https://4mytarot.com/?code=LENA20')
    expect(en.promote?.embeds.button).toContain('rel="sponsored noopener"')
    expect(de.promote?.posts.long).not.toBe(en.promote?.posts.long)
    const links = en.promote!.links
    expect(links).toHaveLength(APP_PROMOTE_TARGETS.length * 6)
    expect(links.every((l) => l.url.endsWith('?code=LENA20'))).toBe(true)
    expect(links.some((l) => /preise|prices|premium/i.test(l.url))).toBe(false)
    expect(links.find((l) => l.target === 'dailyCard' && l.lang === 'de')?.url).toBe('https://4mytarot.com/de/tageskarte/?code=LENA20')
  })

  it('shows the website gate without numbers for pending, rejected and code-less partners', async () => {
    const c = await ctx()
    expect(appPartnerData(portal({ status: 'pending', discountCode: null }), c)).toMatchObject({ gate: 'pending', stats: null, promote: null, commissions: [] })
    expect(appPartnerData(portal({ status: 'rejected' }), c)).toMatchObject({ gate: 'rejected', promote: null, statements: [] })
    expect(appPartnerData(portal({ discountCode: null }), c)).toMatchObject({ gate: 'noCode', link: null })
    expect(appPartnerData({ ...portal(), partner: null }, c)).toMatchObject({ gate: 'pending', partner: null })
  })

  it('keeps the numbers for a paused partner and flags the pause', async () => {
    const out = appPartnerData(portal({ status: 'paused', pausedAt: new Date('2026-12-01T00:00:00Z') }), await ctx())
    expect(out.gate).toBeNull()
    expect(out.paused).toBe(true)
    expect(out.stats).not.toBeNull()
  })
})
