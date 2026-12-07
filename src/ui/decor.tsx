/**
 * Marks of the Atelier design system (docs/DESIGN.md). Inline SVG, aria-hidden, currentColor.
 * Server-safe.
 */

/** The four-point star: the one ornament of the site (card backs, small marks). */
export function StarGlyph({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 32 32" className={className}>
      <path d="M16 3c.8 6.6 3.4 9.2 10 10-6.6.8-9.2 3.4-10 10-.8-6.6-3.4-9.2-10-10 6.6-.8 9.2-3.4 10-10Z" fill="currentColor" />
    </svg>
  )
}

/**
 * The previous look drew orbit rings behind headers and panels. Atelier has no background
 * decoration, so this renders nothing; the component stays so older call sites keep compiling.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function OrbitArt(_props: { className?: string; rings?: number; bare?: boolean }) {
  return null
}
