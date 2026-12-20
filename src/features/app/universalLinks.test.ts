import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { resolvePath } from '@/routes/registry'
import { appLinkPaths, appleAppSiteAssociation, assetLinks, claimedPatterns, fingerprints, webRoutesJson } from './universalLinks'

const CERT = '14:6D:E9:83:C5:73:06:50:D8:EE:B9:95:2F:34:FC:64:16:A0:83:42:E6:1D:BE:A8:8A:04:96:B2:3F:CF:44:E5'

describe('association files', () => {
  it('are off until their variables are set', () => {
    expect(appleAppSiteAssociation({})).toBeNull()
    expect(appleAppSiteAssociation({ APPLE_TEAM_ID: 'ABCDE12345' })).toBeNull()
    expect(assetLinks({ ANDROID_PACKAGE: 'com.fourmytarot.app' })).toBeNull()
    expect(assetLinks({ ANDROID_PACKAGE: 'com.fourmytarot.app', ANDROID_CERT_SHA256: 'not-a-fingerprint' })).toBeNull()
  })

  it('names the iOS app and the claimed paths', () => {
    const aasa = appleAppSiteAssociation({ APPLE_TEAM_ID: 'ABCDE12345', APPLE_BUNDLE_ID: 'com.fourmytarot.app' })!
    const details = aasa.applinks.details[0]
    expect(details.appIDs).toEqual(['ABCDE12345.com.fourmytarot.app'])
    expect(aasa.webcredentials.apps).toEqual(['ABCDE12345.com.fourmytarot.app'])
    const paths = details.components.map((c) => c['/'])
    for (const p of ['/de/lexikon/*', '/fr/lexique/*', '/tr/sozluk/*', '/en/delete-account/', '/de/konto-loeschen/', '/es/horoscopos/*', '/it/lettura/', '/de/rauhnaechte/']) {
      expect(paths).toContain(p)
    }
    // Shared analyses sit below claimed folders; the reset page (link of the reset mail) in every language.
    for (const p of ['/de/astro-profil/*', '/fr/analyse-compatibilite/*', '/de/passwort-zuruecksetzen/', '/en/reset-password/', '/es/restablecer-contrasena/', '/fr/reinitialiser-mot-de-passe/', '/it/reimposta-password/', '/tr/sifre-sifirla/']) {
      expect(paths).toContain(p)
    }
    // Pages the app has no screen for stay in the browser, and so does the home page (visits from search keep counting on the website).
    for (const p of ['/de/', '/en/', '/de/partner/', '/de/preise/', '/en/login/', '/en/reset-password/*', '/de/partner/*', '/de/partner/set-password/', '/en/checkout/success/', '/admin/*', '/en/rauhnaechte/']) {
      expect(paths).not.toContain(p)
    }
  })

  it('accepts the fingerprints in either spelling, several at once', () => {
    const plain = CERT.replace(/:/g, '').toLowerCase()
    expect(fingerprints(`${plain}, ${CERT}`)).toEqual([CERT, CERT])
    const links = assetLinks({ ANDROID_PACKAGE: 'com.fourmytarot.app', ANDROID_CERT_SHA256: plain })!
    expect(links[0].target).toEqual({ namespace: 'android_app', package_name: 'com.fourmytarot.app', sha256_cert_fingerprints: [CERT] })
    expect(links[0].relation).toContain('delegate_permission/common.handle_all_urls')
  })
})

describe('claimed pages', () => {
  it('are real pages of the site in every language', () => {
    for (const [locale, paths] of Object.entries(appLinkPaths())) {
      for (const path of Object.values(paths)) {
        const r = resolvePath(path ? `/${locale}/${path}/` : `/${locale}/`)
        // The blog index exists only with posts; everything else must be a page.
        if (path === 'blog') continue
        expect(r.kind, `/${locale}/${path}/`).toBe('route')
      }
    }
  })

  it('never claims the admin, the API or the association files themselves', () => {
    for (const p of claimedPatterns()) expect(p).toMatch(/^\/(de|en|es|fr|it|tr)(\/|$)/)
  })

  it('match the app copy (run npm run app:web-routes after a change)', () => {
    const app = readFileSync(resolve(__dirname, '../../../mobile/src/lib/webRoutes.json'), 'utf8')
    expect(app).toBe(webRoutesJson())
  })
})
