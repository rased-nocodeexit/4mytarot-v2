import { ArticleNotFound } from '@/features/tarot-content/ArticleNotFound.client'
import { getTranslator } from '@/i18n/server'
import { LOCALES } from '@/routes/locales'
import { href } from '@/routes/registry'

/**
 * A card article slug that does not exist (status 404, noindex added by Next.js). v1 showed
 * "The requested article could not be found." with a link back to the guide.
 */
export default async function CardArticleNotFound() {
  const texts = Object.fromEntries(
    await Promise.all(
      LOCALES.map(async (locale) => {
        const { t } = await getTranslator(locale)
        return [
          locale,
          { title: t('nav.guide'), text: t('cardArticle.notFound'), back: t('guide.backToGuide'), href: href(locale, { key: 'guide' }) },
        ] as const
      }),
    ),
  )
  return <ArticleNotFound texts={texts} fallback="de" />
}
