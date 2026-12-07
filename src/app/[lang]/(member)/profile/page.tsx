/**
 * Profile (v1 Profile.tsx + the account parts of the dashboard settings): account info
 * and e-mail verification, display name, preferred language (switches the UI), manual
 * sun / moon / rising signs and birth data, e-mail opt-ins + weekly impulse theme,
 * password change, sign-out and account deletion. Private, noindex.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { UserRound } from 'lucide-react'
import { AccountSettings, AstroSettings, DangerZone, EmailPreferences, PasswordChange, SettingsNav } from '@/features/member/settings/Settings.client'
import { AppPageHeader, Avatar, SkeletonBlock } from '@/features/member/ui'
import { SETTINGS_MESSAGE_PREFIXES } from '@/features/member/settings/messages'
import { I18nProvider } from '@/i18n/client'
import { getTranslator, pickMessages } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { requireUserPage } from '@/server/auth/guards'
import { connection } from 'next/server'
import { privateMetadata } from '@/seo/metadata'

type Props = PageProps<'/[lang]/profile'>

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params
  if (!isLocale(lang)) return {}
  const { t } = await getTranslator(lang)
  return privateMetadata(t('profile.title'))
}

export default function ProfilePage(props: Props) {
  return (
    <Suspense
      fallback={
        <div aria-hidden className="space-y-6">
          <SkeletonBlock className="h-44 rounded-3xl" />
          <SkeletonBlock className="h-96 rounded-3xl" />
        </div>
      }
    >
      <Profile {...props} />
    </Suspense>
  )
}

async function Profile(props: Props) {
  // Request-time only (session + DB reads); also keeps the driver's clock reads out of prerendering.
  await connection()
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  const locale = lang
  const user = await requireUserPage(locale, href(locale, { key: 'profile' }))
  const [{ t }, messages] = await Promise.all([getTranslator(locale), pickMessages(locale, SETTINGS_MESSAGE_PREFIXES)])

  return (
    <I18nProvider locale={locale} messages={messages}>
      <div className="space-y-6">
        <AppPageHeader
          icon={UserRound}
          title={t('profile.title')}
          subtitle={t('profile.subtitle')}
          meta={
            <p className="flex min-w-0 items-center gap-2.5 text-sm">
              <Avatar name={user.displayName} email={user.email} className="size-8 text-xs shadow-none" />
              <span className="min-w-0 truncate">
                {user.displayName ? (
                  <span className="font-serif text-base text-ink">
                    {user.displayName}
                    <span className="mx-2 text-ink-muted/50">·</span>
                  </span>
                ) : null}
                <span className="text-ink-muted">{user.email}</span>
              </span>
            </p>
          }
        />

        <div className="max-w-4xl">
          <SettingsNav locale={locale} />
          <div className="mt-4 space-y-6">
            <AccountSettings
              locale={locale}
              variant="profile"
              route={{ key: 'profile' }}
              account={{
                email: user.email,
                emailVerified: Boolean(user.emailVerified),
                displayName: user.displayName,
                preferredLanguage: user.preferredLanguage,
              }}
            />
            <AstroSettings locale={locale} astro={{ signs: user.signOverrides, birth: user.birth }} />
            <EmailPreferences
              prefs={{
                optIns: user.emailOptIns,
                theme: (user.weeklyImpulseTheme as 'general' | 'love' | 'career' | 'spirituality' | null) ?? 'general',
              }}
            />
            <PasswordChange locale={locale} />
            <DangerZone locale={locale} />
          </div>
        </div>
      </div>
    </I18nProvider>
  )
}
