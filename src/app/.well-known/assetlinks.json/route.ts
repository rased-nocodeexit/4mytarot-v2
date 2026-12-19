import { connection } from 'next/server'
import { assetLinks, associationResponse } from '@/features/app/universalLinks'

/**
 * GET /.well-known/assetlinks.json: Digital Asset Links of the Android app (verified App Links
 * and shared sign-in credentials). 404 until ANDROID_PACKAGE and ANDROID_CERT_SHA256 are set
 * (src/features/app/universalLinks.ts).
 */
export async function GET() {
  // Read the variables at request time, not at build time.
  await connection()
  return associationResponse(assetLinks())
}
