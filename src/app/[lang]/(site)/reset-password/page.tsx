import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { Suspense } from 'react'
import { AuthShell } from '@/features/auth/AuthShell'
import { ResetPasswordForm } from '@/features/auth/ResetPasswordForm'
import { I18nProvider } from '@/i18n/client'
import { getTranslator, pickMessages } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { privateMetadata } from '@/seo/metadata'
import { passwordLinkPath, readLinkToken } from '@/server/auth/linkToken'

type Props = PageProps<'/[lang]/reset-password'>

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params
  if (!isLocale(lang)) return {}
  const { t } = await getTranslator(lang)
  return privateMetadata(t('auth.forgotPasswordTitle'))
}

export default async function ResetPasswordPage(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  const [{ t }, messages] = await Promise.all([getTranslator(lang), pickMessages(lang, ['auth.'])])
  return (
    <AuthShell title={t('auth.forgotPasswordTitle')}>
      <h1 className="sr-only">{t('auth.forgotPasswordTitle')}</h1>
      <I18nProvider locale={lang} messages={messages}>
        <Suspense>
          <ResetForm lang={lang} searchParams={props.searchParams} />
        </Suspense>
      </I18nProvider>
    </AuthShell>
  )
}

/**
 * The reset token lives in an httpOnly cookie set by /api/auth/link/ (never in this URL,
 * which analytics and ad tags see). A link from an older mail that still carries ?token=
 * goes through that route first, before any HTML is sent.
 */
async function ResetForm({ lang, searchParams }: { lang: Locale; searchParams: Props['searchParams'] }) {
  const sp = await searchParams
  if (typeof sp.token === 'string') redirect(passwordLinkPath('reset', sp.token, lang))
  const hasToken = Boolean(await readLinkToken())
  return <ResetPasswordForm loginHref={href(lang, { key: 'login' })} homeHref={href(lang, { key: 'home' })} hasToken={hasToken} />
}
