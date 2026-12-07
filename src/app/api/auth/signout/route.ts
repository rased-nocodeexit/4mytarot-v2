import { destroySession } from '@/server/auth/session'
import { seeOther } from '@/server/http'

/** Form POST from the account menu; SameSite=Lax cookies are not sent cross-site, so no CSRF. */
export async function POST(request: Request) {
  await destroySession()
  let target = '/de/'
  const referer = request.headers.get('referer')
  if (referer) {
    try {
      const lang = new URL(referer).pathname.split('/')[1]
      if (/^(de|en|es|it|fr|tr)$/.test(lang)) target = `/${lang}/`
    } catch {
      // keep the default
    }
  }
  return seeOther(target)
}
