import { connection } from 'next/server'
import { appleAppSiteAssociation, associationResponse } from '@/features/app/universalLinks'

/**
 * GET /.well-known/apple-app-site-association: the website pages that open in the iOS app
 * (universal links) and its shared web credentials. 404 until APPLE_TEAM_ID and
 * APPLE_BUNDLE_ID are set (src/features/app/universalLinks.ts). Served as JSON without a
 * redirect: the proxy does not touch /.well-known/ (src/proxy.ts matcher).
 */
export async function GET() {
  // Read the variables at request time, not at build time.
  await connection()
  return associationResponse(appleAppSiteAssociation())
}
