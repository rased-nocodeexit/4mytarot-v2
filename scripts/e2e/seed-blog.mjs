/**
 * Two throwaway blog posts for `browser.ts --blog` (the blog pages exist only with posts).
 * The first has a German + English translation, a French draft (must stay hidden), an <h1>
 * (must become <h2>) and a <script> (must be stripped). LOCAL DATABASE ONLY.
 *
 *   node --env-file=.env.local scripts/e2e/seed-blog.mjs           # insert, then rebuild
 *   node --env-file=.env.local scripts/e2e/seed-blog.mjs --remove  # clean up, then rebuild
 */
import { MongoClient, ObjectId } from 'mongodb'

const uri = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017'
if (!/127\.0\.0\.1|localhost/.test(uri)) throw new Error('seed-blog only runs against a local MongoDB')
const SLUGS = ['e2e-tarot-im-alltag', 'e2e-mondphasen']

const client = new MongoClient(uri)
await client.connect()
const posts = client.db(process.env.MONGODB_DB ?? '4mytarot').collection('blogPosts')
await posts.deleteMany({ slug: { $in: SLUGS } })

if (!process.argv.includes('--remove')) {
  const text = (lang) =>
    Array.from({ length: 6 }, (_, i) => `<p>${lang} ${i + 1}: Tarot lädt dazu ein, innezuhalten und die eigene Situation aus einem neuen Blickwinkel zu betrachten. <a href="/de/legung/">Legung</a></p>`).join('') +
    '<script>alert(1)</script>'
  const base = { legacyId: null, createdBy: null, updatedBy: null, isPublished: true, indexable: true, reviewedAt: null, reviewedBy: null }
  await posts.insertMany([
    {
      ...base,
      _id: new ObjectId(),
      slug: SLUGS[0],
      category: 'Tarot',
      featuredImageUrl: '/img/hero-bg-1920.webp',
      readTimeMinutes: null,
      publishedAt: new Date('2026-11-20T09:00:00Z'),
      translations: [
        { lang: 'de', title: 'Tarot im Alltag: fünf kleine Rituale', excerpt: 'Wie du mit einer Karte am Morgen Klarheit für den Tag gewinnst.', content: `<h1>Tarot im Alltag</h1>${text('DE')}`, metaTitle: null, metaDescription: null },
        { lang: 'en', title: 'Tarot in everyday life: five small rituals', excerpt: 'How one card in the morning brings clarity to your day.', content: `<h1>Tarot in everyday life</h1>${text('EN')}`, metaTitle: null, metaDescription: null },
        { lang: 'fr', title: 'Brouillon', excerpt: null, content: '', metaTitle: null, metaDescription: null },
      ],
      createdAt: new Date('2026-11-20T09:00:00Z'),
      updatedAt: new Date(),
    },
    {
      ...base,
      _id: new ObjectId(),
      slug: SLUGS[1],
      category: 'Astrologie',
      featuredImageUrl: null,
      readTimeMinutes: 4,
      publishedAt: new Date('2026-11-25T09:00:00Z'),
      translations: [
        {
          lang: 'de',
          title: 'Mondphasen und Tarot',
          excerpt: 'Neumond, Vollmond und die passenden Legungen.',
          content: `<h2>Mondphasen</h2>${text('DE')}`,
          metaTitle: 'Mondphasen und Tarot – passende Legungen | 4mytarot.com',
          metaDescription: 'Welche Tarot-Legung passt zu Neumond, zunehmendem Mond und Vollmond? Ein Überblick mit Beispielen für deine eigene Praxis.',
        },
      ],
      createdAt: new Date('2026-11-25T09:00:00Z'),
      updatedAt: new Date('2026-11-25T09:00:00Z'),
    },
  ])
}
console.log(process.argv.includes('--remove') ? 'test posts removed' : 'test posts inserted', '- rebuild before testing')
await client.close()
