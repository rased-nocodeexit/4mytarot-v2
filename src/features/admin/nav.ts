/**
 * Admin navigation: the v1 sidebar groups and order (AdminSidebar.tsx), plus the v2
 * pages (guides, tarot variant generator, audit log, security). Paths keep the v1 slugs
 * under the single, non-localised /admin/.
 */
export interface AdminNavItem {
  id: string
  href: string
  labelKey: string
  icon: string
}

export interface AdminNavGroup {
  id: string
  labelKey: string
  items: AdminNavItem[]
}

const item = (id: string, labelKey: string, icon: string): AdminNavItem => ({
  id,
  href: id === 'dashboard' ? '/admin/' : `/admin/${id}/`,
  labelKey,
  icon,
})

export const ADMIN_NAV: AdminNavGroup[] = [
  {
    id: 'overview',
    labelKey: 'admin.group.overview',
    items: [item('dashboard', 'admin.nav.dashboard', 'dashboard'), item('visitors', 'adminv2.nav.visitors', 'chart')],
  },
  {
    id: 'content',
    labelKey: 'admin.group.content',
    items: [
      item('pages', 'admin.nav.pages', 'file'),
      item('blog', 'admin.nav.blog', 'file'),
      item('media', 'admin.nav.media', 'image'),
      item('lexikon', 'admin.nav.lexikon', 'book'),
      item('guides', 'adminv2.nav.guides', 'bookOpen'),
    ],
  },
  {
    id: 'audience',
    labelKey: 'admin.group.audience',
    items: [
      item('users', 'admin.nav.users', 'users'),
      item('coupons', 'admin.nav.coupons', 'ticket'),
      item('partners', 'admin.nav.partners', 'handshake'),
      item('email-test', 'admin.nav.emailTest', 'mail'),
      item('email-preview', 'admin.nav.emailPreview', 'mail'),
      item('email-log', 'admin.nav.emailLog', 'inbox'),
    ],
  },
  {
    id: 'tarot',
    labelKey: 'admin.group.tarot',
    items: [
      item('tarot-matrix', 'admin.nav.tarotMatrix', 'grid'),
      item('variants', 'admin.nav.variantsOverview', 'layers'),
      item('tarot-variants', 'adminv2.nav.tarotVariants', 'sparkles'),
      item('tarot-debug', 'admin.nav.tarotDebug', 'bug'),
    ],
  },
  {
    id: 'growth',
    labelKey: 'admin.group.growth',
    items: [
      item('seo-tracking', 'adminv2.nav.seoTracking', 'trending'),
      item('seo-articles', 'admin.nav.seoArticles', 'search'),
      item('sitemap', 'admin.nav.sitemap', 'map'),
      item('social-links', 'admin.nav.socialLinks', 'share'),
      item('ad-tags', 'admin.nav.adTags', 'code'),
      item('chatgpt-ads', 'adminv2.nav.chatgptAds', 'megaphone'),
    ],
  },
  {
    id: 'system',
    labelKey: 'admin.group.system',
    items: [
      item('languages', 'admin.nav.languages', 'languages'),
      item('url-export', 'admin.nav.urlExport', 'code'),
      item('ai', 'adminv2.nav.ai', 'sparkles'),
      item('audit', 'adminv2.nav.audit', 'history'),
      item('security', 'adminv2.nav.security', 'shield'),
    ],
  },
]

/** The nav item for a pathname (longest matching prefix; "/admin/" only exactly). */
export function activeNavId(pathname: string): string {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`
  if (path === '/admin/') return 'dashboard'
  let best: AdminNavItem | null = null
  for (const group of ADMIN_NAV) {
    for (const it of group.items) {
      if (it.id !== 'dashboard' && path.startsWith(it.href) && (!best || it.href.length > best.href.length)) best = it
    }
  }
  return best?.id ?? 'dashboard'
}
