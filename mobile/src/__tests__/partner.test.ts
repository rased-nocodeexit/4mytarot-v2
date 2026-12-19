import type { PartnerCommission } from '@/api/partnerTypes';
import { STRINGS } from '@/i18n/strings';
import { lookup } from '@/i18n/translate';
import {
  chartHeights,
  COMMISSION_STATUSES,
  COMMISSION_TYPES,
  commissionStatusKey,
  commissionTotal,
  commissionTypeKey,
  EMPTY_PARTNER_FORM,
  filterCommissions,
  formatEur,
  formatMonth,
  invalidFields,
  isPartnerUser,
  mixShares,
  partnerFormProblem,
  partnerRegisterBody,
  PROMOTE_TARGET_KEYS,
  registerErrorKeys,
  statementFileName,
  statementSum,
  type PartnerForm,
} from '@/lib/partner';

const FILLED: PartnerForm = {
  ...EMPTY_PARTNER_FORM,
  firstName: ' Lena ',
  lastName: 'Stern',
  address: 'Hauptstrasse 1',
  country: 'CH',
  email: ' Lena@Example.com ',
  iban: 'CH93 0076 2011 6238 5295 7',
  termsAccepted: true,
  taxConfirmed: true,
};

const commission = (over: Partial<PartnerCommission>): PartnerCommission => ({
  id: 'k',
  type: 'monthly',
  status: 'released',
  customer: 'ma•••@example.com',
  gross: 999,
  commission: 470,
  paymentDate: '2026-11-04T10:00:00.000Z',
  releaseDate: '2026-11-18T10:00:00.000Z',
  statementId: null,
  ...over,
});

describe('partner application (the website rules)', () => {
  it('checks in the website order: required → payout → confirmations → e-mail format', () => {
    expect(partnerFormProblem(EMPTY_PARTNER_FORM)).toBe('required');
    expect(partnerFormProblem({ ...FILLED, iban: ' ', paypalEmail: '' })).toBe('payoutRequired');
    expect(partnerFormProblem({ ...FILLED, taxConfirmed: false })).toBe('confirmRequired');
    expect(partnerFormProblem({ ...FILLED, email: 'nope' })).toBe('invalidEmail');
    expect(partnerFormProblem({ ...FILLED, iban: '', paypalEmail: 'pay@' })).toBe('invalidEmail');
    expect(partnerFormProblem({ ...FILLED, iban: '', paypalEmail: 'pay@example.com' })).toBeNull();
    expect(partnerFormProblem(FILLED)).toBeNull();
  });

  it('marks the fields to fix', () => {
    expect(invalidFields(EMPTY_PARTNER_FORM)).toEqual(['firstName', 'lastName', 'address', 'country', 'email']);
    expect(invalidFields({ ...FILLED, email: 'x@y', paypalEmail: 'bad' })).toEqual(['email', 'paypalEmail']);
  });

  it('sends the body the website schema produces', () => {
    expect(partnerRegisterBody({ ...FILLED, company: '  ', socialMediaLink: ' https://instagram.com/lena ' }, 'it')).toEqual({
      firstName: 'Lena',
      lastName: 'Stern',
      company: null,
      address: 'Hauptstrasse 1',
      country: 'CH',
      email: 'lena@example.com',
      iban: 'CH9300762011623852957',
      paypalEmail: null,
      socialMediaLink: 'https://instagram.com/lena',
      termsAccepted: true,
      taxConfirmed: true,
      locale: 'it',
    });
  });

  it('maps the server answers to the website messages', () => {
    expect(registerErrorKeys('already_registered', 'user_exists')).toEqual({ title: 'partner.signup.alreadyTitle', body: 'partner.signup.alreadyBody' });
    expect(registerErrorKeys('email_exists', 'user_exists')).toEqual({ title: 'partner.signup.emailExistsTitle', body: 'partner.signup.emailExistsBody' });
    expect(registerErrorKeys('rate_limited', 'rate_limited').title).toBe('partner.app.rateLimited');
    expect(registerErrorKeys(null, 'offline').title).toBe('errors.offline');
    expect(registerErrorKeys('registration_failed', 'server_error').title).toBe('partner.signup.genericError');
  });
});

describe('partner area', () => {
  it('recognises partners by their website role', () => {
    expect(isPartnerUser({ roles: ['partner'] })).toBe(true);
    expect(isPartnerUser({ roles: ['admin'] })).toBe(false);
    expect(isPartnerUser({})).toBe(false);
    expect(isPartnerUser(null)).toBe(false);
  });

  it('filters commissions and totals them without reversed ones (website)', () => {
    const rows = [commission({ id: 'a' }), commission({ id: 'b', status: 'reversed', commission: 300 }), commission({ id: 'c', type: 'trial', status: 'pending', commission: 150 })];
    expect(filterCommissions(rows, 'all', 'all')).toHaveLength(3);
    expect(filterCommissions(rows, 'trial', 'all').map((c) => c.id)).toEqual(['c']);
    expect(filterCommissions(rows, 'all', 'reversed').map((c) => c.id)).toEqual(['b']);
    expect(commissionTotal(rows)).toBe(620);
    expect(statementSum([{ status: 'paid', total: 940 }, { status: 'open', total: 470 }, { status: 'paid', total: 60 }], 'paid')).toBe(1000);
  });

  it('formats money, months and file names like the website portal', () => {
    expect(formatEur(470, 'de')).toMatch(/^4,70\s€$/);
    expect(formatEur(123456, 'en')).toBe('€1,234.56');
    expect(formatMonth('2026-10', 'en', true)).toBe('October 2026');
    expect(formatMonth('2026-10', 'de')).toMatch(/^Okt/);
    expect(statementFileName({ creditNoteNumber: 'GS/2026 01', id: 'x' })).toBe('GS_2026_01.pdf');
  });

  it('draws the monthly chart and the mix from the numbers', () => {
    expect(chartHeights([0, 0])).toEqual([0, 0]);
    expect(chartHeights([0, 1, 100])).toEqual([0, 0.03, 1]);
    expect(mixShares({ trials: 1, monthly: 3, annual: 0 }).map((m) => m.share)).toEqual([0.25, 0.75, 0]);
  });

  it('has a text for every commission type and status, promote target and gate in every language', () => {
    const keys = [
      ...COMMISSION_TYPES.map((v) => commissionTypeKey(v)!),
      ...COMMISSION_STATUSES.map((v) => commissionStatusKey(v)!),
      ...Object.values(PROMOTE_TARGET_KEYS),
      ...['pending', 'rejected', 'noCode'].flatMap((g) => [`partner.gate.${g}Title`, `partner.gate.${g}Body`]),
    ];
    for (const lang of Object.keys(STRINGS) as (keyof typeof STRINGS)[]) for (const key of keys) expect({ lang, key, ok: !!lookup(STRINGS[lang], key) }).toEqual({ lang, key, ok: true });
  });

  it('never offers a purchase page in the app strings of the link builder', () => {
    for (const lang of Object.keys(STRINGS) as (keyof typeof STRINGS)[]) {
      const promote = (STRINGS[lang] as unknown as { partner: { promote: Record<string, string> } }).partner.promote;
      expect(Object.keys(promote).filter((k) => /targetPrices|targetPremium/.test(k))).toEqual([]);
    }
  });
});
