import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { getCardImage } from '@core/data/tarotCardImages'
import { getCardTranslation, loadTarotTranslations } from '@core/data/tarotTranslations'

/**
 * 1200×630 Open Graph image for a card page, in the Lumen look: porcelain paper with a soft
 * ultraviolet / ember / sun aurora, the original 4mytarot logo, the German card name in ink
 * and the card face (tarotCardImages.ts) in a white frame over an ultraviolet card back. Cached
 * for a year: pages link it as ogCardImage(id), whose version query changes with the deck.
 * Colours are literal here: ImageResponse cannot read CSS tokens.
 */
const PAPER = '#f8f6f2'
const INK = '#16121f'
const MUTED = '#55516a'
const UV = '#5229e0'
const UV_SOFT = '#efeaff'
const EMBER = '#f0643c'

/** The Lumen four-point star. */
function Star({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <path d="M16 3c.9 7.6 3.7 10.6 11.3 11.5-7.6.9-10.4 3.9-11.3 11.5-.9-7.6-3.7-10.6-11.3-11.5C12.3 13.6 15.1 10.6 16 3Z" fill={color} />
    </svg>
  )
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const cardId = Number(id)
  if (!Number.isInteger(cardId) || cardId < 0 || cardId > 77) return new Response('Not found', { status: 404 })

  await loadTarotTranslations('de')
  const name = getCardTranslation(cardId, 'de').name
  const [art, logo] = await Promise.all([
    readFile(join(process.cwd(), 'public', getCardImage(cardId)!)),
    readFile(join(process.cwd(), 'public', 'img', 'logo.png')).catch(() => null),
  ])
  const src = `data:image/jpeg;base64,${art.toString('base64')}`
  const logoSrc = logo ? `data:image/png;base64,${logo.toString('base64')}` : null

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          // Aurora as one diagonal wash (ultraviolet → paper → ember → sun). Radial gradients with
          // fading stops render with dark fringes in ImageResponse, so a linear wash is used.
          background: `linear-gradient(125deg, #ddd3fe 0%, ${PAPER} 42%, ${PAPER} 58%, #ffe1d3 82%, #ffecc4 100%)`,
          color: INK,
          fontFamily: 'sans-serif',
        }}
      >
        {/* Text column */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '72px 0 72px 88px', width: 700 }}>
          {logoSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoSrc} width={222} height={54} alt="" />
          ) : (
            <div style={{ fontSize: 34, color: INK }}>4mytarot.com</div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                alignSelf: 'flex-start',
                gap: 14,
                padding: '10px 22px',
                borderRadius: 999,
                background: UV_SOFT,
                color: UV,
                fontSize: 24,
                letterSpacing: 4,
                textTransform: 'uppercase',
              }}
            >
              <div style={{ width: 10, height: 10, borderRadius: 999, background: EMBER }} />
              Tarot Bedeutung
            </div>
            <div style={{ fontSize: name.length > 18 ? 74 : 92, marginTop: 28, lineHeight: 1.02, letterSpacing: '-0.02em', color: INK }}>{name}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 28, color: MUTED }}>
            <Star size={26} color={UV} />
            4mytarot.com
          </div>
        </div>

        {/* Card stack */}
        <div style={{ display: 'flex', position: 'relative', flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <div
            style={{
              position: 'absolute',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 300,
              height: 470,
              borderRadius: 30,
              transform: 'translate(28px, 8px) rotate(8deg)',
              background: 'linear-gradient(150deg, #8d74f7 0%, #5229e0 60%, #2c1960 100%)',
              boxShadow: '0 30px 60px rgba(40,20,110,0.35)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 272,
                height: 442,
                borderRadius: 22,
                border: '2px solid rgba(255,255,255,0.35)',
              }}
            >
              <Star size={84} color="#ffffff" />
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              padding: 12,
              borderRadius: 30,
              background: '#ffffff',
              transform: 'translate(-28px, 0) rotate(-4deg)',
              boxShadow: '0 40px 80px rgba(30,20,80,0.32)',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} width={300} height={450} alt="" style={{ borderRadius: 20 }} />
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { 'Cache-Control': 'public, max-age=31536000, immutable' },
    },
  )
}
