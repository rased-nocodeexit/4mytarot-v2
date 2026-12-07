/**
 * Central application configuration
 * All environment-specific values should be defined here
 */

export const APP_CONFIG = {
  /**
   * Production domain used for sharing links, SEO, and external references
   * This ensures consistent URLs regardless of the current environment (preview, staging, etc.)
   */
  PRODUCTION_DOMAIN: 'https://4mytarot.com',
  
  /**
   * App name for display purposes
   */
  APP_NAME: '4mytarot.com',
  
  /**
   * Support email
   */
  SUPPORT_EMAIL: 'kontakt@4mytarot.com',
} as const;

/**
 * Helper to build share URLs with the production domain
 */
export function buildShareUrl(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${APP_CONFIG.PRODUCTION_DOMAIN}${cleanPath}`;
}
