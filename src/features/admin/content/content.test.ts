import { describe, expect, it } from 'vitest'
import { sanitizeCmsHtml } from '@/features/legal/sanitize'
import { EMPTY_TRANSLATION, mergeTranslations, normalizeSlug, pickTranslation, slugWhileTyping, translationForms, type BlogTranslation } from './blogLogic'
import {
  cleanFileName,
  formatFileSize,
  isSafeSvg,
  matchesMediaSearch,
  precheckUpload,
  safeFolder,
  sniffImageType,
  storageKeyFor,
  validateUpload,
} from './mediaLogic'
import { changedEntries, isAllowedImageUrl, organizeContents, sectionsFor, type PageContentRow } from './pageConfig'

const row = (over: Partial<PageContentRow>): PageContentRow => ({
  id: 'a'.repeat(24),
  pageKey: 'home',
  sectionKey: 'hero_title',
  lang: 'de',
  contentType: 'text',
  content: 'Titel',
  imageUrl: null,
  updatedAt: null,
  ...over,
})

describe('pages', () => {
  it('organizes rows like v1 (image sections show the URL)', () => {
    const data = organizeContents([
      row({}),
      row({ sectionKey: 'hero_image', contentType: 'image', content: null, imageUrl: '/api/files/media/x.png' }),
      row({ lang: 'en', content: null }),
    ])
    expect(data.home.hero_title).toEqual({ de: 'Titel', en: '' })
    expect(data.home.hero_image.de).toBe('/api/files/media/x.png')
  })

  it('lists the v1 sections first, then data-only sections', () => {
    const sections = sectionsFor('home', [row({ sectionKey: 'hero_highlight' }), row({ sectionKey: 'hero_cta' }), row({ pageKey: 'about', sectionKey: 'zzz' })])
    expect(sections.map((s) => s.key)).toEqual(['hero_title', 'hero_subtitle', 'hero_image', 'cta_title', 'cta_subtitle', 'hero_cta', 'hero_highlight'])
    expect(sections.at(-1)?.labelKey).toBeNull()
  })

  it('sends only non-empty changed values', () => {
    const sections = sectionsFor('home', [])
    const initial = { home: { hero_title: { de: 'Alt', en: 'Old' } } }
    const current = { home: { hero_title: { de: 'Neu', en: 'Old', fr: '' }, cta_title: { it: 'Ciao' } } }
    expect(changedEntries('home', sections, current, initial)).toEqual([
      { sectionKey: 'hero_title', lang: 'de', value: 'Neu' },
      { sectionKey: 'cta_title', lang: 'it', value: 'Ciao' },
    ])
  })

  it('accepts only http(s) or site-relative image URLs', () => {
    expect(isAllowedImageUrl('/api/files/media/a.png')).toBe(true)
    expect(isAllowedImageUrl('https://cdn.example.com/a.png')).toBe(true)
    expect(isAllowedImageUrl('javascript:alert(1)')).toBe(false)
    expect(isAllowedImageUrl('//evil.com/a.png')).toBe(false)
    expect(isAllowedImageUrl('/a.png" onerror="x')).toBe(false)
  })
})

describe('blog', () => {
  it('normalizes slugs like v1 and always matches the slug pattern', () => {
    expect(normalizeSlug('Mein neuer Artikel')).toBe('mein-neuer-artikel')
    expect(normalizeSlug('  Größe & Glück!! ')).toBe('groesse-glueck')
    expect(normalizeSlug('--a--b--')).toBe('a-b')
    expect(normalizeSlug('Élan Café')).toBe('elan-cafe')
    expect(slugWhileTyping('Hello World')).toBe('hello-world')
  })

  it('merges translations: only languages with a title are written, others kept', () => {
    const stored: BlogTranslation[] = [
      { lang: 'en', title: 'Old', excerpt: 'x', content: '<p>x</p>', metaTitle: null, metaDescription: null },
      { lang: 'fr', title: 'Vieux', excerpt: null, content: null, metaTitle: null, metaDescription: null },
    ]
    const forms = translationForms(stored)
    forms.de = { ...EMPTY_TRANSLATION, title: ' Neu ', content: '<p onclick="x()">Hi</p><script>alert(1)</script>', metaTitle: '  ' }
    forms.fr = { ...EMPTY_TRANSLATION }
    const out = mergeTranslations(stored, forms, sanitizeCmsHtml)
    expect(out.map((t) => t.lang)).toEqual(['de', 'en', 'fr'])
    expect(out[0]).toEqual({ lang: 'de', title: 'Neu', excerpt: null, content: '<p>Hi</p>', metaTitle: null, metaDescription: null })
    expect(out[2].title).toBe('Vieux')
  })

  it('picks the admin language, then German, then the first translation', () => {
    const list = [{ lang: 'fr' as const }, { lang: 'de' as const }]
    expect(pickTranslation(list, 'fr')?.lang).toBe('fr')
    expect(pickTranslation(list, 'en')?.lang).toBe('de')
    expect(pickTranslation([{ lang: 'it' as const }], 'en')?.lang).toBe('it')
  })
})

const bytes = (...parts: (number[] | string)[]) =>
  new Uint8Array(parts.flatMap((p) => (typeof p === 'string' ? [...p].map((c) => c.charCodeAt(0)) : p)))

describe('media uploads', () => {
  it('sniffs the allowed image types from magic bytes', () => {
    expect(sniffImageType(bytes([0xff, 0xd8, 0xff, 0xe0]))).toBe('image/jpeg')
    expect(sniffImageType(bytes([0x89], 'PNG\r\n\x1a\n'))).toBe('image/png')
    expect(sniffImageType(bytes('GIF89a'))).toBe('image/gif')
    expect(sniffImageType(bytes('RIFF', [0, 0, 0, 0], 'WEBPVP8 '))).toBe('image/webp')
    expect(sniffImageType(bytes([0, 0, 0, 0x20], 'ftypavif'))).toBe('image/avif')
    expect(sniffImageType(bytes('<?xml version="1.0"?>\n<svg xmlns="http://www.w3.org/2000/svg"></svg>'))).toBe('image/svg+xml')
    expect(sniffImageType(bytes('<html><script>'))).toBeNull()
    expect(sniffImageType(bytes('%PDF-1.7'))).toBeNull()
  })

  it('rejects SVGs that can run code or load external resources', () => {
    expect(isSafeSvg('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><use href="#a"/><path fill="url(#g)"/></svg>')).toBe(true)
    expect(isSafeSvg('<svg><script>alert(1)</script></svg>')).toBe(false)
    expect(isSafeSvg('<svg onload="alert(1)"></svg>')).toBe(false)
    expect(isSafeSvg('<svg><a href="java\nscript:alert(1)">x</a></svg>')).toBe(false)
    // Character references the browser decodes before following the link.
    expect(isSafeSvg('<svg><a xlink:href="&#106;avascript:alert(1)">x</a></svg>')).toBe(false)
    expect(isSafeSvg('<svg><a href="&#x6A;avascript&colon;alert(1)">x</a></svg>')).toBe(false)
    expect(isSafeSvg('<svg><image href="https://evil.com/x.png"/></svg>')).toBe(false)
    expect(isSafeSvg('<svg><foreignObject></foreignObject></svg>')).toBe(false)
  })

  it('validates size, type and SVG safety on the server', () => {
    expect(validateUpload(new Uint8Array())).toEqual({ ok: false, error: 'no_file' })
    expect(validateUpload(new Uint8Array(5 * 1024 * 1024 + 1))).toEqual({ ok: false, error: 'too_large' })
    expect(validateUpload(bytes('hello'))).toEqual({ ok: false, error: 'invalid_type' })
    expect(validateUpload(bytes('<svg onload=alert(1)>'))).toEqual({ ok: false, error: 'unsafe_svg' })
    expect(validateUpload(bytes('GIF87a'))).toEqual({ ok: true, type: 'image/gif' })
    expect(precheckUpload({ type: 'image/avif', size: 10 })).toBeNull()
    expect(precheckUpload({ type: 'application/pdf', size: 10 })).toBe('invalid_type')
    expect(precheckUpload({ type: 'image/png', size: 6 * 1024 * 1024 })).toBe('too_large')
  })

  it('builds safe storage keys and file names', () => {
    expect(safeFolder('pages/home')).toBe('pages/home')
    expect(safeFolder('../etc')).toBe('uploads')
    expect(safeFolder(null)).toBe('uploads')
    expect(storageKeyFor('blog', 'image/webp', 1700000000000, 'ab/c..d')).toBe('blog/1700000000000-abcd.webp')
    expect(cleanFileName('C:\\fakepath\\bild "1".png')).toBe('bild 1.png')
    expect(cleanFileName('')).toBe('upload')
  })

  it('formats sizes and searches like v1', () => {
    expect(formatFileSize(null, '?')).toBe('?')
    expect(formatFileSize(512, '?')).toBe('512 B')
    expect(formatFileSize(2048, '?')).toBe('2.0 KB')
    expect(formatFileSize(3 * 1024 * 1024, '?')).toBe('3.0 MB')
    expect(matchesMediaSearch({ fileName: 'Hero.png', altText: null }, 'hero')).toBe(true)
    expect(matchesMediaSearch({ fileName: 'a.png', altText: 'Mond' }, 'mon')).toBe(true)
    expect(matchesMediaSearch({ fileName: 'a.png', altText: null }, 'x')).toBe(false)
  })
})
