/**
 * Answers for the app's versioned, cacheable bundles (signs, tools, lexicon): public caching,
 * ETag = the bundle's version, 304 when the app already has it (If-None-Match).
 */
export function versionedJson(request: Request, body: { version: string }, maxAge = 3600): Response {
  const headers = { 'Cache-Control': `public, max-age=${maxAge}, s-maxage=86400`, ETag: `"${body.version}"`, 'X-Robots-Tag': 'noindex' }
  if (request.headers.get('if-none-match') === headers.ETag) return new Response(null, { status: 304, headers })
  return Response.json(body, { headers })
}

export const unknownLanguage = () => Response.json({ error: 'unknown_language' }, { status: 404 })
