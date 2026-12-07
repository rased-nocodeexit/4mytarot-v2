import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { AuthForm } from '@/features/auth/AuthForm'
import { AuthShell } from '@/features/auth/AuthShell'
import { I18nProvider } from '@/i18n/client'
import { getTranslator, pickMessages } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { enabledProviders } from '@/server/auth/oauth'
import { privateMetadata } from '@/seo/metadata'

type Props = PageProps<'/[lang]/login'>

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params
  if (!isLocale(lang)) return {}
  const { t } = await getTranslator(lang)
  return privateMetadata(t('auth.login'))
}

/** Sign in, sign up, forgot password and e-mail verification (v1 Auth.tsx). */
export default async function LoginPage(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  const [{ t }, messages] = await Promise.all([getTranslator(lang), pickMessages(lang, ['auth.', 'ageGate.'])])
  return (
    <AuthShell title={t('auth.welcomeNew')}>
      <h1 className="sr-only">{t('auth.login')}</h1>
      <I18nProvider locale={lang} messages={messages}>
        <Suspense>
          <AuthForm locale={lang} homeHref={href(lang, { key: 'home' })} providers={enabledProviders()} />
        </Suspense>
      </I18nProvider>
    </AuthShell>
  )
}
