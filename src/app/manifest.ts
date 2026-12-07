import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: '4mytarot.com - Tarot & Astrologie',
    short_name: '4mytarot',
    description:
      'Tarot-Legungen und astrologische Orientierung: persönliche Reflexion für Liebe, Beruf und Entscheidungen.',
    id: '/de/',
    start_url: '/de/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#f8f6f2',
    theme_color: '#5b3df5',
    lang: 'de-CH',
    categories: ['lifestyle', 'entertainment'],
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/favicon.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
  }
}
