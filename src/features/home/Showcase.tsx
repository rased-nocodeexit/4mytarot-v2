/**
 * The home premium showcase (Noir & Or): a real 3D stage. Every premium feature is one Major
 * Arcana card; the nine cards (v1's six feature tiles plus three newer ones) stand in a ring around a glowing sphere inside a large dark
 * vitrine (./ShowcaseStage.client, three.js). This server part gathers the existing strings,
 * so every title and every description is in the HTML.
 */
import type { ReactNode } from 'react'
import { Brain, Calendar, Crown, Layers, MessageCircle, Scale, Sparkles, Sun, Target, type LucideIcon } from 'lucide-react'
import type { Translator } from '@/i18n/server'
import { cn } from '@/ui/cn'
import { overlinePillClass } from '@/ui/page'
import { ShowcaseStage, type StageItem } from './ShowcaseStage.client'
import { h2Class } from './ui'

type T = Translator['t']

export function FeatureShowcase({ t, actions }: { t: T; actions: ReactNode }) {
  const exclusive = (
    <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-sans text-[0.7rem] font-medium tracking-wide text-highlight ring-1 ring-highlight/50">
      <Crown className="size-3" aria-hidden />
      {t('featureShowcase.exclusive')}
    </span>
  )
  /** Feature → Major Arcana card that fits it, icon and the existing title/description. */
  const features: { key: string; cardId: number; icon: LucideIcon; title: string; description: string; exclusive?: boolean }[] = [
    { key: 'result', cardId: 0, icon: Layers, title: t('featureShowcase.personalized.title'), description: t('featureShowcase.personalized.description') },
    { key: 'astro', cardId: 19, icon: Sun, title: t('featureShowcase.astroProfile.title'), description: t('featureShowcase.astroProfile.description') },
    { key: 'weekly', cardId: 10, icon: Calendar, title: t('featureShowcase.weeklyImpulse.title'), description: t('featureShowcase.weeklyImpulse.description') },
    { key: 'monthly', cardId: 18, icon: MessageCircle, title: t('featureShowcase.monthlyMessage.title'), description: t('featureShowcase.monthlyMessage.description') },
    {
      key: 'annual',
      cardId: 21,
      icon: Crown,
      title: t('featureShowcase.annualReading.title'),
      description: t('featureShowcase.annualReading.description'),
      exclusive: true,
    },
    { key: 'tips', cardId: 7, icon: Target, title: t('featureShowcase.recommendations.title'), description: t('featureShowcase.recommendations.description') },
    { key: 'summary', cardId: 2, icon: Brain, title: t('personalSummaryTeaser.title'), description: t('personalSummaryTeaser.description') },
    { key: 'digital', cardId: 1, icon: Sparkles, title: t('digitalAnalysis.title'), description: t('digitalAnalysis.leadText') },
    {
      key: 'mirror',
      cardId: 11,
      icon: Scale,
      title: t('dashboard.decisionMirror.title'),
      description: t('dashboard.decisionMirror.description'),
      exclusive: true,
    },
  ]
  const items: StageItem[] = features.map((f) => ({
    key: f.key,
    cardId: f.cardId,
    title: f.title,
    description: f.description,
    icon: <f.icon className="size-[1.05rem]" strokeWidth={1.8} aria-hidden />,
    badge: f.exclusive ? exclusive : undefined,
  }))

  return (
    <div>
      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <p className={overlinePillClass}>{t('featureShowcase.badge')}</p>
        <h2 id="showcase-heading" className={cn(h2Class, 'mt-6')}>
          {t('featureShowcase.title')}
        </h2>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-muted sm:text-[1.2rem]">{t('featureShowcase.subtitle')}</p>
      </div>
      <div className="mt-10 sm:mt-14">
        <ShowcaseStage items={items} actions={actions} />
      </div>
      {/* v1's closing line under the feature grid. */}
      <p className="mx-auto mt-8 max-w-xl text-center text-sm leading-relaxed text-ink-muted">{t('featureShowcase.comparison')}</p>
    </div>
  )
}
