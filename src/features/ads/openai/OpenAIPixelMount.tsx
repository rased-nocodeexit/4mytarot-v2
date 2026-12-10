import { publicPixelConfig } from './config.server'
import { OpenAIPixel } from './OpenAIPixel.client'

/** Server part of the pixel: renders it only when switched on in Admin → ChatGPT Ads. */
export async function OpenAIPixelMount() {
  const { enabled, pixelId } = await publicPixelConfig()
  if (!enabled || !pixelId) return null
  return <OpenAIPixel pixelId={pixelId} />
}
