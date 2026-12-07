/**
 * Fills the rehearsal v1 database (PGlite, ./v1-schema.mts) with invented but realistic data
 * for every table scripts/migrate/accounts.ts reads: users with GoTrue-style bcrypt hashes
 * (via v1's own new-user trigger for profiles/roles), commerce, coupons, readings, the ten
 * personal AI tables, astro charts and compatibility analyses (some shared), the partner
 * programme with commissions and credit notes, e-mail logs and media. Deterministic (seeded
 * PRNG), so every rehearsal sees the same rows. No real person's data.
 */
import bcrypt from 'bcryptjs'
import type { PGlite } from '@electric-sql/pglite'

/** Every seeded user has this password (to prove a migrated hash still logs in). */
export const REHEARSAL_PASSWORD = 'Rehearsal-Passw0rd!'

const SIGNS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces']
const CHINESE = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig']
const LANGS = ['de', 'de', 'de', 'en', 'es', 'it', 'fr', 'tr']
const TOPICS = ['love', 'career', 'decisions', 'growth', 'family', 'spiritual']

function prng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface SeedCounts {
  users: number
}

export async function seedV1(db: PGlite, { users: userCount = 60 }: { users?: number } = {}) {
  const rnd = prng(20261201)
  const pick = <T,>(xs: readonly T[]) => xs[Math.floor(rnd() * xs.length)]
  const int = (min: number, max: number) => min + Math.floor(rnd() * (max - min + 1))
  const chance = (p: number) => rnd() < p
  const day = (offsetDays: number) => new Date(Date.UTC(2026, 10, 30) - offsetDays * 86400000).toISOString().slice(0, 10)
  const ts = (offsetDays: number) => new Date(Date.UTC(2026, 10, 30, 9, 30, 15, 123) - offsetDays * 86400000).toISOString()
  const monday = (offsetWeeks: number) => day(1 + offsetWeeks * 7) // 2026-11-30 is a Monday → week starts
  const hash = bcrypt.hashSync(REHEARSAL_PASSWORD, 10).replace(/^\$2b\$/, '$2a$') // GoTrue writes $2a$

  const q = (sql: string, params: unknown[] = []) => db.query(sql, params)

  // ---- Users (v1's trigger creates profile + 'user' role) ----------------------
  const users: { id: string; email: string; lang: string; sun: string }[] = []
  for (let i = 0; i < userCount; i++) {
    const lang = pick(LANGS)
    const email = `${i === 0 ? 'Admin' : 'user'}${i}@Rehearsal.example`
    const { rows } = await q(
      `insert into auth.users (email, encrypted_password, email_confirmed_at, raw_user_meta_data, created_at, updated_at, deleted_at)
       values ($1, $2, $3, $4, $5, $5, $6) returning id`,
      [
        email,
        i % 13 === 7 ? null : hash,
        chance(0.85) ? ts(int(1, 300)) : null,
        JSON.stringify({ preferred_language: lang }),
        ts(int(30, 400)),
        i === userCount - 1 ? ts(2) : null,
      ],
    )
    const id = (rows[0] as { id: string }).id
    const sun = pick(SIGNS)
    await q(
      `update public.profiles set display_name = $2, preferred_language = $3, age_verified = $4, birth_date = $5, birth_time = $6, birth_place = $7,
         sun_sign_manual = $8, moon_sign_manual = $9, rising_sign_manual = $10, email_weekly_impulse = $11, email_monthly_message = $12,
         email_lunar_events = $13, email_annual_reading = $14, weekly_impulse_theme = $15, stripe_customer_id = $16, is_blocked = $17
       where id = $1`,
      [
        id,
        chance(0.7) ? `Person ${i}` : null,
        lang,
        chance(0.9),
        chance(0.75) ? day(int(6570, 25550)) : null,
        chance(0.5) ? `${String(int(0, 23)).padStart(2, '0')}:${String(int(0, 59)).padStart(2, '0')}` : null,
        chance(0.4) ? pick(['Zürich', 'Berlin', 'Wien', 'İstanbul', 'Madrid']) : null,
        chance(0.2) ? sun : null,
        chance(0.15) ? pick(SIGNS) : null,
        chance(0.1) ? pick(SIGNS) : null,
        chance(0.6),
        chance(0.6),
        chance(0.3),
        chance(0.7),
        pick(['general', 'love', 'career', 'spirituality']),
        chance(0.4) ? `cus_reh${i}` : null,
        i === 5,
      ],
    )
    users.push({ id, email, lang, sun })
  }
  await q(`insert into public.user_roles (user_id, role) values ($1, 'admin')`, [users[0].id])

  // ---- Commerce ----------------------------------------------------------------
  for (const [i, u] of users.entries()) {
    if (i % 3 === 0) {
      await q(
        `insert into public.subscriptions (user_id, stripe_customer_id, stripe_subscription_id, stripe_product_id, stripe_price_id, status, current_period_start, current_period_end, cancel_at_period_end, subscription_type, created_at, updated_at)
         values ($1, $2, $3, 'prod_premium', $4, $5, $6, $7, $8, $9, $10, $10)`,
        [
          u.id,
          `cus_reh${i}`,
          `sub_reh${i}`,
          pick(['price_monthly', 'price_annual']),
          pick(['active', 'active', 'trialing', 'canceled', 'past_due']),
          ts(20),
          ts(-10),
          chance(0.2),
          pick(['regular', 'trial']),
          ts(int(20, 200)),
        ],
      )
    }
    for (let p = 0; p < (i % 4 === 1 ? int(1, 3) : 0); p++) {
      await q(
        `insert into public.purchases (user_id, stripe_payment_intent_id, stripe_checkout_session_id, stripe_product_id, stripe_price_id, amount, currency, status, used_at, created_at)
         values ($1, $2, $3, 'prod_reading', 'price_reading', $4, $5, $6, $7, $8)`,
        [
          u.id,
          `pi_reh${i}_${p}`,
          `cs_reh${i}_${p}`,
          pick([490, 990, 1490, 2990]),
          pick(['eur', 'chf']),
          pick(['completed', 'completed', 'pending', 'refunded']),
          chance(0.5) ? ts(int(1, 60)) : null,
          ts(int(1, 200)),
        ],
      )
    }
  }

  // ---- Partners, coupons, referrals, commissions, statements --------------------
  const partnerIds: string[] = []
  const couponIds: string[] = []
  for (let k = 0; k < 4; k++) {
    const u = users[10 + k]
    const { rows } = await q(
      `insert into public.partners (user_id, status, first_name, last_name, company, address, country, email, iban, paypal_email, social_media_link, tracking_slug, discount_code,
         tax_confirmation_at, terms_accepted_at, approved_at, rejected_at, paused_at, admin_notes, preferred_language, created_at, updated_at)
       values ($1, $2, $3, $4, $5, 'Musterstrasse 1, 8000 Zürich', 'CH', $6, $7, $8, $9, $10, $11, $12, $12, $13, $14, $15, $16, $17, $12, $12) returning id`,
      [
        k === 3 ? null : u.id,
        ['approved', 'approved', 'paused', 'pending'][k],
        `Vorname${k}`,
        `Nachname${k}`,
        k === 0 ? 'Studio Mond GmbH' : null,
        `Partner${k}@Rehearsal.example`,
        k < 2 ? `CH93 0076 2011 6238 5295 ${k}` : null,
        k === 1 ? `paypal${k}@rehearsal.example` : null,
        'https://instagram.com/example',
        k < 3 ? `partner-${k}` : null,
        k < 3 ? `MOND${k}` : null,
        ts(120 - k),
        k < 3 ? ts(110 - k) : null,
        null,
        k === 2 ? ts(30) : null,
        k === 0 ? 'Top partner' : null,
        ['de', 'en', 'fr', 'de'][k],
      ],
    )
    partnerIds.push((rows[0] as { id: string }).id)
  }
  for (let c = 0; c < 6; c++) {
    const { rows } = await q(
      `insert into public.coupons (code, discount_percent, discount_amount, valid_from, valid_until, max_uses, current_uses, is_active, created_by, partner_id, created_at)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) returning id`,
      [
        c < 3 ? `mond${c}` : `WINTER${c}`,
        c % 2 === 0 ? pick([10, 20, 50]) : null,
        c % 2 === 1 ? pick([5, 9.9, 12.5]) : null,
        ts(90),
        c === 5 ? ts(5) : ts(-60),
        c === 4 ? 100 : null,
        int(0, 40),
        c !== 5,
        users[0].id,
        c < 3 ? partnerIds[c] : null,
        ts(90 - c),
      ],
    )
    couponIds.push((rows[0] as { id: string }).id)
  }
  for (let c = 0; c < 3; c++) await q(`update public.partners set coupon_id = $2 where id = $1`, [partnerIds[c], couponIds[c]])
  for (let r = 0; r < 12; r++)
    await q(`insert into public.coupon_redemptions (coupon_id, stripe_checkout_session_id, created_at) values ($1, $2, $3)`, [
      couponIds[r % 6],
      `cs_red_${r}`,
      ts(int(1, 80)),
    ])

  const referralIds: string[] = []
  for (let r = 0; r < 10; r++) {
    const customer = users[20 + r]
    const { rows } = await q(
      `insert into public.partner_referrals (partner_id, customer_user_id, customer_email, coupon_id, discount_code, created_at) values ($1, $2, $3, $4, $5, $6) returning id`,
      [partnerIds[r % 3], customer.id, customer.email, couponIds[r % 3], `MOND${r % 3}`, ts(int(10, 100))],
    )
    referralIds.push((rows[0] as { id: string }).id)
  }
  const statementIds: string[] = []
  for (let s = 0; s < 3; s++) {
    const { rows } = await q(
      `insert into public.commission_statements (partner_id, period, credit_note_number, total_commission, conversion_count, status, payout_date, payment_reference, pdf_path, created_at, updated_at)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $10) returning id`,
      [
        partnerIds[s % 2],
        `2026-${String(8 + s).padStart(2, '0')}`,
        `KG-2026-${String(s + 1).padStart(6, '0')}`,
        [48.6, 19.9, 7.35][s],
        [5, 2, 1][s],
        s < 2 ? 'paid' : 'open',
        s < 2 ? ts(60 - s * 30) : null,
        s < 2 ? `PAY-${s}` : null,
        `statements/${s}.pdf`,
        ts(70 - s * 30),
      ],
    )
    statementIds.push((rows[0] as { id: string }).id)
  }
  await q(`select setval('public.commission_credit_note_seq', 3, true)`)
  for (let c = 0; c < 18; c++) {
    const gross = pick([4.9, 9.9, 99, 14.9])
    await q(
      `insert into public.commissions (partner_id, referral_id, customer_user_id, customer_email, type, gross_payment_amount, commission_amount, currency, payment_date, release_date, status, statement_id,
         stripe_invoice_id, stripe_payment_intent_id, stripe_charge_id, stripe_reference, created_at, updated_at)
       values ($1, $2, $3, $4, $5, $6, $7, 'EUR', $8, $9, $10, $11, $12, $13, $14, $15, $8, $8)`,
      [
        partnerIds[c % 3],
        referralIds[c % 10],
        users[20 + (c % 10)].id,
        users[20 + (c % 10)].email,
        // v1 allows one commission per customer and type (idx_commissions_customer_type_once).
        c < 10 ? 'trial' : pick(['monthly', 'annual']) === 'monthly' && c % 2 ? 'monthly' : c % 2 ? 'upgrade' : 'annual',
        gross,
        Math.round(gross * 0.3 * 100) / 100,
        ts(int(5, 120)),
        ts(int(-30, 60)),
        pick(['pending', 'released', 'settled', 'cancelled']),
        c < 8 ? statementIds[c % 3] : null,
        `in_reh${c}`,
        `pi_comm${c}`,
        c % 2 ? `ch_reh${c}` : null,
        `ref-${c}`,
      ],
    )
  }

  // ---- Readings ------------------------------------------------------------------
  for (let r = 0; r < 120; r++) {
    const u = users[r % userCount]
    const n = pick([1, 3, 3, 5])
    const cards = Array.from({ length: n }, (_, k) => ({
      cardId: int(0, 77),
      position: ['past', 'present', 'future', 'challenge', 'outcome'][k] ?? '',
      isReversed: chance(0.3),
    }))
    await q(
      `insert into public.saved_readings (user_id, question, topic, subtopic, zodiac_sign, moon_sign, cards, created_at) values ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        u.id,
        chance(0.6) ? `Frage Nummer ${r}?` : null,
        pick(TOPICS),
        chance(0.5) ? 'general' : null,
        chance(0.7) ? u.sun : null,
        chance(0.4) ? pick(SIGNS) : null,
        JSON.stringify(cards),
        ts(int(0, 300)),
      ],
    )
    await q(
      `insert into public.reading_sessions (user_id, topic, subtopic, layout_type, card_count, is_premium, created_at) values ($1, $2, $3, $4, $5, $6, $7)`,
      [chance(0.3) ? null : u.id, pick(TOPICS), null, n === 5 ? 'celticCross' : n === 1 ? 'single' : 'basic', n, n === 5, ts(int(0, 300))],
    )
  }

  // ---- Personal AI tables -----------------------------------------------------
  for (const [i, u] of users.slice(0, 30).entries()) {
    const sun = u.sun
    const lang = u.lang
    for (let d = 0; d < 3; d++) {
      await q(
        `insert into public.daily_horoscopes (user_id, date, sun_sign, moon_sign, theme, challenges, opportunities, advice, created_at, language) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [u.id, day(d), sun, pick(SIGNS), `Thema ${d}`, 'Herausforderung', 'Chance', 'Rat', ts(d), lang],
      )
      await q(
        `insert into public.morning_impulses (user_id, date, sun_sign, moon_sign, message, focus_word, affirmation, created_at, language) values ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [u.id, day(d), sun, null, 'Guten Morgen', 'Ruhe', 'Ich bin', ts(d), lang],
      )
      await q(
        `insert into public.daily_tarot_astro_fusion (user_id, date, card_id, card_reversed, sun_sign, moon_sign, fusion_narrative, element_harmony, energy_score, advice, is_new_moon, moon_phase, created_at, language)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
        [
          u.id,
          day(d),
          int(0, 77),
          chance(0.3),
          sun,
          pick(SIGNS),
          'Erzählung',
          pick(['identical', 'supportive', 'neutral', 'challenging']),
          int(1, 100),
          'Rat',
          d === 0,
          'waxing_crescent',
          ts(d),
          lang,
        ],
      )
      await q(
        `insert into public.life_area_horoscopes (user_id, date, life_area, sun_sign, moon_sign, theme, current_energy, opportunities, challenges, advice, created_at) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [u.id, day(d), pick(['love', 'career', 'finance', 'health']), sun, null, 'Thema', 'Energie', 'Chance', 'Hürde', 'Rat', ts(d)],
      )
    }
    for (let w = 0; w < 2; w++) {
      await q(
        `insert into public.weekly_horoscopes (user_id, week_start, theme, sun_sign, moon_sign, opportunities, challenges, advice, focus_areas, lucky_days, created_at, language) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
        [u.id, monday(w), 'Woche', sun, null, 'Chance', 'Hürde', 'Rat', ['Liebe', 'Beruf'], ['Montag'], ts(w * 7 + 1), lang],
      )
      await q(
        `insert into public.weekly_energy (user_id, week_start, sun_sign, moon_sign, overview, action_days, rest_days, focus_area, daily_scores, focus_card_id, focus_card_reversed, focus_card_message, created_at, language)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
        [
          u.id,
          monday(w),
          sun,
          null,
          'Überblick',
          ['Dienstag'],
          ['Sonntag'],
          'Fokus',
          JSON.stringify([{ day: 'mon', score: 70 }]),
          int(0, 77),
          false,
          'Botschaft',
          ts(w * 7 + 1),
          lang,
        ],
      )
      await q(
        `insert into public.weekly_impulses (user_id, week_start, sun_sign, moon_sign, card_id, card_reversed, message, advice, created_at, theme, language) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [u.id, monday(w), sun, null, int(0, 77), chance(0.3), 'Impuls', 'Rat', ts(w * 7 + 1), 'general', lang],
      )
    }
    await q(
      `insert into public.monthly_messages (user_id, month_start, sun_sign, moon_sign, focus_card_id, focus_card_reversed, challenge_card_id, challenge_card_reversed, message, focus_advice, challenge_advice, theme, created_at, language)
       values ($1, $2, $3, $4, $5, false, $6, true, $7, $8, $9, 'general', $10, $11)`,
      [u.id, '2026-11-01', sun, null, int(0, 77), int(0, 77), 'Monatsbotschaft', 'Fokus', 'Hürde', ts(29), lang],
    )
    await q(
      `insert into public.monthly_outlook (user_id, month_start, sun_sign, moon_sign, overview, key_dates, challenges, opportunities, advice, created_at, daily_energies, language)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
      [u.id, '2026-11-01', sun, null, 'Ausblick', JSON.stringify([{ date: '2026-11-15', label: 'Vollmond' }]), 'Hürde', 'Chance', 'Rat', ts(29), '[]', lang],
    )
    if (i % 2 === 0) {
      await q(
        `insert into public.annual_readings (user_id, year, sun_sign, moon_sign, cards, messages, overall_theme, overall_advice, created_at, language) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          u.id,
          2026,
          sun,
          null,
          JSON.stringify([{ month: 1, cardId: 3 }]),
          JSON.stringify([{ month: 1, text: 'Jan' }]),
          'Jahresthema',
          'Jahresrat',
          ts(300),
          lang,
        ],
      )
    }
  }

  // ---- Astro charts and compatibility analyses ----------------------------------
  for (let a = 0; a < 25; a++) {
    const u = users[a]
    await q(
      `insert into public.astro_chart_analyses (user_id, sun_sign, moon_sign, rising_sign, personality_analysis, strengths, weaknesses, career_guidance, relationship_insights, language, created_at, updated_at, share_id)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $11, $12)`,
      [
        u.id,
        u.sun,
        pick(SIGNS),
        chance(0.6) ? pick(SIGNS) : null,
        'Persönlichkeit',
        JSON.stringify([{ title: 'Mut', description: 'd' }]),
        JSON.stringify([{ title: 'Ungeduld', description: 'd', growth: 'g' }]),
        'Beruf',
        'Beziehung',
        u.lang,
        ts(int(1, 200)),
        a % 5 === 0 ? `aaaaaaaaaaaaaaaaaaaaaa${String(a).padStart(2, '0')}` : null,
      ],
    )
    await q(
      `insert into public.compatibility_analyses (user_id, created_at, person1_name, person1_birth_date, person1_birth_time, person1_sun_sign, person1_moon_sign, person1_chinese_sign,
         person2_name, person2_birth_date, person2_birth_time, person2_sun_sign, person2_moon_sign, person2_chinese_sign, western_score, moon_score, chinese_score, combined_score, analysis_data, share_id)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)`,
      [
        u.id,
        ts(int(1, 200)),
        'Ich',
        day(int(7000, 20000)),
        chance(0.5) ? '08:15' : null,
        u.sun,
        chance(0.5) ? pick(SIGNS) : null,
        pick(CHINESE),
        chance(0.7) ? 'Partner' : null,
        day(int(7000, 20000)),
        null,
        pick(SIGNS),
        null,
        pick(CHINESE),
        int(30, 95),
        chance(0.5) ? int(30, 95) : null,
        int(30, 95),
        int(30, 95),
        JSON.stringify({ western: 'harmonious', chinese: 'transformative' }),
        a % 4 === 0 ? `cccccccccccccccccccccc${String(a).padStart(2, '0')}` : null,
      ],
    )
  }

  // ---- Logs, settings, media --------------------------------------------------
  for (let e = 0; e < 40; e++) {
    await q(
      `insert into public.email_logs (user_id, email_type, recipient_email, status, error_message, created_at, request_ip) values ($1, $2, $3, $4, $5, $6, $7)`,
      [
        chance(0.8) ? users[e % userCount].id : null,
        e === 39 ? 'legacy_unknown_type' : pick(['weekly_impulse', 'monthly_message', 'contact_form', 'password_reset', 'partner_approval', 'payment_failed']),
        users[e % userCount].email,
        pick(['sent', 'sent', 'failed', 'skipped']),
        null,
        ts(int(0, 100)),
        '203.0.113.7',
      ],
    )
  }
  await q(`update public.language_settings set is_enabled = false where language = 'tr'`)
  for (let m = 0; m < 5; m++) {
    await q(
      `insert into public.media_library (file_name, file_path, file_type, file_size, alt_text, storage_bucket, created_at, uploaded_by) values ($1, $2, 'image/webp', $3, $4, 'media', $5, $6)`,
      [`bild-${m}.webp`, `uploads/bild-${m}.webp`, int(10000, 400000), chance(0.5) ? `Alt ${m}` : null, ts(m * 10), users[0].id],
    )
  }
  // Storage objects (the files themselves are written by the rehearsal into a fake storage folder).
  const files = [
    { bucket: 'media', name: 'uploads/bild-0.webp', mimetype: 'image/webp' },
    { bucket: 'email-assets', name: 'logo-mail.png', mimetype: 'image/png' },
    { bucket: 'commission-notes', name: 'statements/0.pdf', mimetype: 'application/pdf' },
  ]
  for (const f of files) {
    await q(`insert into storage.buckets (id, name, public) values ($1, $1, $2) on conflict (id) do nothing`, [f.bucket, f.bucket !== 'commission-notes'])
    await q(`insert into storage.objects (bucket_id, name, metadata) values ($1, $2, $3)`, [f.bucket, f.name, JSON.stringify({ mimetype: f.mimetype, size: 4 })])
  }
  console.log(`v1 seed: ${userCount} users and related rows`)
  return { users, files }
}
