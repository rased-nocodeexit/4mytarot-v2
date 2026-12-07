/**
 * Cache tags for site settings that have no entry in the shared TAGS map yet
 * (src/server/content.ts). Public readers must tag their 'use cache' functions with
 * these for admin edits to show at once (see the admin report).
 */
export const SITE_TAGS = {
  adTags: 'ad-tags',
  languages: 'language-settings',
}
