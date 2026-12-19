/**
 * The partner area (docs/app/API.md "Partner area"): GET /api/app/v1/partner (bearer),
 * the credit-note PDFs GET /api/partners/statements/{id}/pdf (bearer) and the application
 * POST /api/app/v1/partner/register. Server: src/features/app/partner.ts.
 */
import type { Lang } from '@/content/types';

export type PartnerGate = 'pending' | 'rejected' | 'noCode';
export type PromoteTarget = 'home' | 'dailyCard' | 'reading' | 'horoscopesOverview';

export interface PartnerProfile {
  status: string;
  firstName: string;
  lastName: string;
  company: string | null;
  country: string;
  email: string;
  discountCode: string | null;
  createdAt: string;
  approvedAt: string | null;
  pausedAt: string | null;
  /** Masked: "DE89 •••• 3000", "pa••@example.com". */
  payout: { iban: string | null; paypal: string | null };
}

export interface PartnerStats {
  trials: number;
  monthly: number;
  annual: number;
  upgrades: number;
  /** Cents: unsettled commissions + open credit notes. */
  pending: number;
  paidOut: number;
  lifetime: number;
  redemptions: number;
  newCustomers: number;
  /** YYYY-MM-DD (UTC). */
  nextPayout: string;
}

export interface PartnerReferral {
  id: string;
  customer: string;
  discountCode: string | null;
  createdAt: string;
  converted: boolean;
}

export interface PartnerCommission {
  id: string;
  type: string;
  status: string;
  customer: string;
  gross: number;
  commission: number;
  paymentDate: string;
  releaseDate: string;
  statementId: string | null;
}

export interface PartnerStatement {
  id: string;
  period: string;
  creditNoteNumber: string;
  conversionCount: number;
  total: number;
  status: string;
  payoutDate: string | null;
  paymentReference: string | null;
  pdfPath: string | null;
}

export interface PartnerPromote {
  discount: string;
  discountNote: string;
  posts: { short: string; long: string; bio: string };
  embeds: { textLink: string; button: string; banner: string };
  links: { target: PromoteTarget; lang: Lang; url: string }[];
}

export interface PartnerArea {
  isPartner: true;
  partner: PartnerProfile | null;
  gate: PartnerGate | null;
  paused: boolean;
  code: string | null;
  link: string | null;
  stats: PartnerStats | null;
  /** Cents per month, the last 12 months, oldest first. */
  monthly: { month: string; value: number }[];
  referrals: PartnerReferral[];
  commissions: PartnerCommission[];
  statements: PartnerStatement[];
  promote: PartnerPromote | null;
  web: { account: string; dashboard: string };
}

export type PartnerResponse = { isPartner: false } | PartnerArea;

/** POST /api/app/v1/partner/register (PartnerRegisterRequest of the website). */
export interface PartnerRegisterBody {
  firstName: string;
  lastName: string;
  company: string | null;
  address: string;
  country: string;
  email: string;
  iban: string | null;
  paypalEmail: string | null;
  socialMediaLink: string | null;
  termsAccepted: true;
  taxConfirmed: true;
  locale: Lang;
}
