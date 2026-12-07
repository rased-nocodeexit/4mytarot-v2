/**
 * Pre-i18n URLs (before the /<lang>/ prefix existed). Google and other sites still
 * have them, so each 301s to its German page. Ported from the v1 nginx config
 * (deploy/coolify-nginx.conf) and the App.tsx <Navigate> routes; keys have no
 * trailing slash because they are matched after normalisation.
 */
export const PRE_I18N_REDIRECTS: Record<string, string> = {
  '/legung': '/de/legung/',
  '/galerie': '/de/galerie/',
  '/preise': '/de/preise/',
  '/ueber-uns': '/de/ueber-uns/',
  '/ratgeber': '/de/ratgeber/',
  '/kontakt': '/de/kontakt/',
  '/impressum': '/de/impressum/',
  '/datenschutz': '/de/datenschutz/',
  '/agb': '/de/agb/',
  '/haftungsausschluss': '/de/haftungsausschluss/',
  '/partner': '/de/partner/',
  '/profile': '/de/profil/',
  // v1 localised the admin under every language; v2 has a single /admin/.
  '/admin': '/admin/',
  '/admin/login': '/admin/login/',
}
