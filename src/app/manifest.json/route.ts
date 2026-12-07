/** v1 served the web app manifest here; Next serves it at /manifest.webmanifest (app/manifest.ts). */
export function GET() {
  return new Response(null, { status: 308, headers: { Location: '/manifest.webmanifest' } })
}
