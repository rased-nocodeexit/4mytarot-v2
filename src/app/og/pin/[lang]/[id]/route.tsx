import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { reversedKeywords } from '@core/data/reversedKeywords'
import { cardFileKey } from '@core/data/tarotCardKeys'
import { getCardTranslation, loadTarotTranslations } from '@core/data/tarotTranslations'
import { PIN_COPY } from '@/features/feeds/pins'
import { isLocale } from '@/routes/locales'

/**
 * 1000×1500 (2:3) card image for Pinterest, linked from /feeds/pinterest-<lang>.xml: card art,
 * name, upright and reversed keywords in the dark gold look of the site. Colours are literal:
 * ImageResponse cannot read CSS tokens. Noto Sans covers the Turkish and French letters.
 */
const GOLD = '#f2cf73'

export async function GET(_request: Request, { params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params
  const cardId = Number(id)
  if (!isLocale(lang) || !/^\d{1,2}$/.test(id) || cardId > 77) return new Response('Not found', { status: 404 })

  await loadTarotTranslations(lang)
  const card = getCardTranslation(cardId, lang)
  const copy = PIN_COPY[lang]
  const file = (...path: string[]) => readFile(join(process.cwd(), 'public', ...path))
  const [art, regular, bold] = await Promise.all([
    file('cards', `${cardFileKey(cardId)}.jpg`),
    file('fonts', 'NotoSans-Regular.ttf'),
    file('fonts', 'NotoSans-Bold.ttf'),
  ])
  const rows = [
    { label: copy.upright, text: card.keywords.slice(0, 3).join(' · ') },
    { label: copy.reversed, text: reversedKeywords(lang, cardId).slice(0, 3).join(' · ') },
  ]

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '56px 60px 48px',
          background: 'linear-gradient(170deg, #2a1f0a 0%, #0f0c08 45%, #0a0908 100%)',
          color: '#f7f1e3',
          fontFamily: 'Noto Sans',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ fontSize: 30, letterSpacing: 5, color: GOLD }}>{copy.kicker}</div>
          <div style={{ display: 'flex', textAlign: 'center', fontSize: card.name.length > 22 ? 62 : 78, fontWeight: 700, lineHeight: 1.1, marginTop: 10 }}>{card.name}</div>
        </div>
        <div style={{ display: 'flex', padding: 12, borderRadius: 34, border: `3px solid ${GOLD}`, background: '#17120a' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`data:image/jpeg;base64,${art.toString('base64')}`} width={520} height={780} alt="" style={{ borderRadius: 22 }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', width: '100%', gap: 16 }}>
          {rows.map((row) => (
            <div key={row.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ fontSize: 26, color: GOLD }}>{row.label}</div>
              <div style={{ display: 'flex', textAlign: 'center', fontSize: 34, lineHeight: 1.25 }}>{row.text}</div>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 30, color: GOLD }}>4mytarot.com</div>
      </div>
    ),
    {
      width: 1000,
      height: 1500,
      fonts: [
        { name: 'Noto Sans', data: regular, weight: 400 },
        { name: 'Noto Sans', data: bold, weight: 700 },
      ],
      headers: { 'Cache-Control': 'public, max-age=2592000' },
    },
  )
}
