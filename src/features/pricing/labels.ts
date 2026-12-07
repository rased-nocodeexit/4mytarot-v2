import 'server-only'
import type { Translator } from '@/i18n/server'
import type { Locale } from '@/routes/locales'
import type { CheckoutLabels } from './Checkout.client'

/** Accessible name of the coupon chip's remove button (v1 had an unlabelled icon button). */
const REMOVE_CODE: Record<Locale, string> = {
  de: 'Rabattcode entfernen',
  en: 'Remove discount code',
  es: 'Quitar código de descuento',
  it: 'Rimuovi codice sconto',
  fr: 'Retirer le code de réduction',
  tr: 'İndirim kodunu kaldır',
}

/** Exactly the strings the checkout island needs (v1 toast texts, coupon and fallback dialog). */
export function checkoutLabels({ t, locale }: Translator): CheckoutLabels {
  return {
    loginRequired: t('pricesPage.loginRequired'),
    trialUsed: t('pricing.trialUsed'),
    couponUsed: t('pricing.couponUsed'),
    alreadySubscribed: t('pricesPage.alreadySubscribed'),
    processing: t('pricesPage.processing'),
    subscribe: t('pricesPage.subscribe'),
    buyNow: t('pricesPage.buyNow'),
    manageSubscription: t('pricesPage.manageSubscription'),
    currentPlan: t('pricesPage.currentPlan'),
    popular: t('pricesPage.popular'),
    error: t('common.error'),
    checkoutErrorDescription: t('checkout.errorDescription'),
    couponTitle: t('coupon.title'),
    couponPlaceholder: t('coupon.placeholder'),
    couponApply: t('coupon.apply'),
    couponInvalid: t('coupon.invalid'),
    couponConnectionFailed: t('coupon.connectionFailed'),
    couponNoResponse: t('coupon.noResponse'),
    couponConnectionError: t('coupon.connectionError'),
    couponRemove: REMOVE_CODE[locale],
    fallback: {
      linkCopied: t('checkout.linkCopied'),
      linkCopiedDescription: t('checkout.linkCopiedDescription'),
      blockerDetected: t('checkout.blockerDetected'),
      blockerDescription: t('checkout.blockerDescription'),
      troubleshootingTitle: t('checkout.troubleshootingTitle'),
      troubleshootingTip1: t('checkout.troubleshootingTip1'),
      troubleshootingTip2: t('checkout.troubleshootingTip2'),
      troubleshootingTip3: t('checkout.troubleshootingTip3'),
      openManually: t('checkout.openManually'),
      copyLink: t('checkout.copyLink'),
      retry: t('checkout.retry'),
      preRedirectTitle: t('checkout.preRedirectTitle'),
      preRedirectDescription: t('checkout.preRedirectDescription'),
      continueToPayment: t('checkout.continueToPayment'),
      close: t('common.close'),
    },
  }
}
