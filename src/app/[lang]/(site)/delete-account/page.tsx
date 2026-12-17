/**
 * How to delete the account and its data (new in v2 with the apps): in the app, on the website,
 * by email; what is deleted, what is kept, what happens to subscriptions. Public and indexable like
 * the other legal pages: Google Play requires it to be reachable without the app. Copy and the
 * rules it must follow: src/features/legal/accountDeletion.ts.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'
import { notFound } from 'next/navigation'
import { Archive, CreditCard, Mail, Monitor, Smartphone, Trash2 } from 'lucide-react'
import { ACCOUNT_DELETION, PRIVACY_EMAIL } from '@/features/legal/accountDeletion'
import { Bullets, fallbackAsOf, LegalSection, LegalShell } from '@/features/legal/LegalShell'
import { getTranslator } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { pageMetadata } from '@/seo/metadata'

type Props = PageProps<'/[lang]/delete-account'>

async function locale(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const lang = await locale(props)
  const { meta } = ACCOUNT_DELETION[lang]
  return pageMetadata({ locale: lang, route: { key: 'accountDeletion' }, title: meta.title, description: meta.description })
}

/** "Open {profile}." → text with the token replaced by a node. */
function fill(text: string, tokens: Record<string, ReactNode>): ReactNode[] {
  return text.split(/\{(\w+)\}/).map((part, i) => (i % 2 ? <Fragment key={i}>{tokens[part] ?? `{${part}}`}</Fragment> : part))
}

function Steps({ items }: { items: ReactNode[] }) {
  return (
    <ol className="space-y-3">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3.5">
          <span
            aria-hidden
            className="mt-[0.2em] grid size-7 shrink-0 place-items-center rounded-full bg-surface-raised text-sm font-bold text-accent shadow-[var(--shadow-card)] ring-1 ring-line"
          >
            {i + 1}
          </span>
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ol>
  )
}

const SECTIONS = ['app', 'web', 'email', 'deleted', 'kept', 'subscriptions'] as const

export default async function AccountDeletionPage(props: Props) {
  const lang = await locale(props)
  const { t } = await getTranslator(lang)
  const c = ACCOUNT_DELETION[lang]
  const id = (section: (typeof SECTIONS)[number]) => `delete-${section}`
  const webTokens = {
    profile: <Link href={href(lang, { key: 'profile' })}>{c.web.profileLink}</Link>,
    dangerZone: t('dashboard.dangerZone'),
    deleteButton: t('dashboard.deleteAccount'),
    confirmButton: t('dashboard.confirmDelete'),
  }
  const mail = `mailto:${PRIVACY_EMAIL}?subject=${encodeURIComponent(c.email.subject)}`

  return (
    <LegalShell
      locale={lang}
      route={{ key: 'accountDeletion' }}
      crumb={t('footer.accountDeletion')}
      title={c.title}
      intro={c.intro}
      description={c.meta.description}
      asOf={await fallbackAsOf(lang)}
      toc={SECTIONS.map((section) => ({ id: id(section), title: c[section].title }))}
    >
      <div className="space-y-6">
        <LegalSection tone="accent" icon={<Smartphone className="size-5" />} id={id('app')} title={c.app.title}>
          <Steps items={[...c.app.steps]} />
          <p className="text-[0.95rem]">{c.app.noPassword}</p>
        </LegalSection>

        <LegalSection icon={<Monitor className="size-5" />} id={id('web')} title={c.web.title}>
          <Steps items={c.web.steps.map((step) => fill(step, webTokens))} />
        </LegalSection>

        <LegalSection icon={<Mail className="size-5" />} id={id('email')} title={c.email.title}>
          <p>{fill(c.email.text, { email: <a href={mail}>{PRIVACY_EMAIL}</a> })}</p>
        </LegalSection>

        <LegalSection icon={<Trash2 className="size-5" />} id={id('deleted')} title={c.deleted.title}>
          <p>{c.deleted.intro}</p>
          <Bullets items={[...c.deleted.items]} />
        </LegalSection>

        <LegalSection icon={<Archive className="size-5" />} id={id('kept')} title={c.kept.title}>
          <Bullets items={[...c.kept.items]} />
        </LegalSection>

        <LegalSection tone="warn" icon={<CreditCard className="size-5" />} id={id('subscriptions')} title={c.subscriptions.title}>
          <p>{c.subscriptions.web}</p>
          <p>{c.subscriptions.store}</p>
          <dl className="space-y-3">
            {[c.subscriptions.ios, c.subscriptions.android].map(({ label, path }) => (
              <div key={label}>
                <dt className="font-semibold text-ink">{label}</dt>
                <dd className="mt-0.5">{path}</dd>
              </div>
            ))}
          </dl>
        </LegalSection>

        <p className="text-[1.02rem] leading-[1.8] text-ink/80 [&_a]:font-semibold [&_a]:text-link">
          {fill(c.privacy, { privacy: <Link href={href(lang, { key: 'privacy' })}>{c.privacyLink}</Link> })}
        </p>
      </div>
    </LegalShell>
  )
}
