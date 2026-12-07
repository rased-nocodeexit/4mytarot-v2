/**
 * Which request header says who the client is (rate limits, visitor statistics).
 *
 * The app runs behind one reverse proxy (Coolify's Traefik or Caddy, nginx …) and is not
 * reachable directly. The proxy writes the address it saw into X-Forwarded-For: either as
 * the only entry (Traefik and Caddy drop what an untrusted client sent) or appended as the
 * last one (nginx `$proxy_add_x_forwarded_for`). So the LAST entry is the one the proxy
 * vouches for; earlier entries may be invented by the client and are never used.
 *
 * TRUSTED_IP_HEADER pins another header for other setups (e.g. `cf-connecting-ip` behind
 * Cloudflare, or `x-real-ip`). Headers a client could have sent itself are not read unless
 * pinned: without Cloudflare in front, `cf-connecting-ip` is just client input.
 */
const lastEntry = (value: string | null | undefined) => {
  if (!value) return null
  const parts = value.split(',')
  return parts[parts.length - 1].trim() || null
}

export function pickClientIp(get: (name: string) => string | null | undefined, pinnedHeader = process.env.TRUSTED_IP_HEADER): string | null {
  const pinned = pinnedHeader?.trim().toLowerCase()
  if (pinned) return lastEntry(get(pinned))
  return lastEntry(get('x-forwarded-for')) ?? lastEntry(get('x-real-ip'))
}
