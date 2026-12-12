/**
 * The parts of the privacy policy added in December 2026 (client decision: publish the complete
 * legal documents in all six languages, covering the OpenAI pixel and Conversions API), one file
 * per language next to this one. The older sections stay in the translation tables
 * (legal.privacy.*); the page (app/[lang]/(site)/privacy-policy) puts both together.
 *
 * Keep every statement true to the code: when a provider, a cookie or a retention period
 * changes, change the text in all six files.
 */
export interface PrivacyProvider {
  /** Purpose and company, e.g. "Payments – Stripe Payments Europe Ltd. (Ireland)". */
  name: string
  text: string
}

export interface PrivacyExtra {
  /** Postal address lines of the controller (section 1). */
  address: readonly string[]
  /** Added to "2.2 Data you enter": account and newsletter. */
  enteredItems: readonly string[]
  legalBases: { title: string; intro: string; items: readonly string[]; swiss: string }
  /** Rendered under the existing "4.1 Service providers" heading and intro. */
  providers: readonly PrivacyProvider[]
  cookies: {
    categoriesTitle: string
    categories: readonly PrivacyProvider[]
    consentText: string
  }
  transfers: { title: string; text: string }
  retention: { title: string; items: readonly string[] }
  /** Added to the list of rights. */
  complaintRight: string
}
