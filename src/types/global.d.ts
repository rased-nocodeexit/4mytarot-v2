export {}

declare global {
  interface Window {
    /** Google Tag Manager data layer (created after cookie consent). */
    dataLayer: unknown[]
  }
}
