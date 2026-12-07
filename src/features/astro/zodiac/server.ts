import 'server-only'
import { getAllChineseCompatibilities, getChineseDynamicsKey } from '@core/data/chineseZodiacCompatibility'
import { getChineseZodiacSign } from '@core/data/chineseZodiacSigns'
import { getAllCompatibilities, getDynamicsKey } from '@core/data/zodiacCompatibility'
import { getZodiacSign } from '@core/data/zodiacSigns'
import type { Translator } from '@/i18n/server'
import type { ChineseSign, WesternSign } from '@/routes/astro'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import type { CompatibilityEntry, CompatibilityLabels } from './CompatibilityAnalysis.client'
import { CHINESE_TINTS, WESTERN_TINTS } from './tints'

/** Ranked partner list of a western sign, with every label resolved (v1 PremiumCompatibilityAnalysis). */
export function westernCompatibility(locale: Locale, sign: WesternSign, { t, has }: Translator): { entries: CompatibilityEntry[]; labels: CompatibilityLabels } {
  const entries = getAllCompatibilities(sign).flatMap(({ partnerKey, detail }) => {
    const partner = getZodiacSign(partnerKey)
    if (!partner) return []
    const tipKey = `zodiac.compatibility.tips.${[sign, partnerKey].sort().join('_')}`
    return [
      {
        key: partnerKey,
        name: t(`zodiac.${partnerKey}`),
        symbol: partner.symbol,
        href: href(locale, { key: 'westernSign', sign: partnerKey as WesternSign }),
        dynamics: t(getDynamicsKey(detail.dynamics)),
        overall: detail.scores.overall,
        tint: WESTERN_TINTS[partner.element],
        scores: [
          { icon: 'love', label: t('zodiac.compatibility.score.love'), score: detail.scores.love },
          { icon: 'communication', label: t('zodiac.compatibility.score.communication'), score: detail.scores.communication },
          { icon: 'trust', label: t('zodiac.compatibility.score.trust'), score: detail.scores.trust },
          { icon: 'values', label: t('zodiac.compatibility.score.values'), score: detail.scores.values },
        ],
        tip: has(tipKey) ? t(tipKey) : undefined,
      } satisfies CompatibilityEntry,
    ]
  })
  return {
    entries,
    labels: {
      title: t('zodiac.compatibility.premium.title'),
      description: t('zodiac.compatibility.premium.description'),
      showLess: t('common.showLess'),
      showAll: t('common.showAll'),
      unlock: t('zodiac.compatibility.premium.unlock'),
      features: [1, 2, 3].map((i) => t(`zodiac.compatibility.premium.feature${i}`)),
      unlockCta: t('common.unlockPremium'),
      premiumHref: href(locale, { key: 'premium' }),
      relationshipTip: t('zodiac.compatibility.relationshipTip'),
    },
  }
}

/** Ranked partner list of a Chinese animal (v1 ChinesePremiumCompatibility). */
export function chineseCompatibility(locale: Locale, animal: ChineseSign, { t }: Translator): { entries: CompatibilityEntry[]; labels: CompatibilityLabels } {
  const entries = getAllChineseCompatibilities(animal).flatMap(({ partnerKey, detail }) => {
    const partner = getChineseZodiacSign(partnerKey)
    if (!partner) return []
    return [
      {
        key: partnerKey,
        name: t(`chineseZodiac.${partnerKey}`),
        symbol: partner.emoji,
        href: href(locale, { key: 'chineseSign', sign: partnerKey as ChineseSign }),
        dynamics: t(getChineseDynamicsKey(detail.dynamics)),
        trine: detail.trineGroup,
        overall: detail.scores.overall,
        tint: CHINESE_TINTS[partner.element],
        emoji: true,
        scores: [
          { icon: 'love', label: t('chineseZodiac.compatibility.score.love'), score: detail.scores.love },
          { icon: 'friendship', label: t('chineseZodiac.compatibility.score.friendship'), score: detail.scores.friendship },
          { icon: 'business', label: t('chineseZodiac.compatibility.score.business'), score: detail.scores.business },
          { icon: 'communication', label: t('chineseZodiac.compatibility.score.communication'), score: detail.scores.communication },
        ],
      } satisfies CompatibilityEntry,
    ]
  })
  return {
    entries,
    labels: {
      title: t('chineseZodiac.compatibility.premium.title'),
      description: t('chineseZodiac.compatibility.premium.description'),
      showLess: t('common.showLess'),
      showAll: t('common.showAll'),
      unlock: t('chineseZodiac.compatibility.premium.unlock'),
      features: [1, 2, 3].map((i) => t(`chineseZodiac.compatibility.premium.feature${i}`)),
      unlockCta: t('common.unlockPremium'),
      premiumHref: href(locale, { key: 'premium' }),
      relationshipTip: t('zodiac.compatibility.relationshipTip'),
      trineBonus: t('chineseZodiac.compatibility.trineBonus'),
    },
  }
}
