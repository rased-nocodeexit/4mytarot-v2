import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { loadDump, v1Database } from './v1-dump.mjs'

/**
 * A dump as the real pg_dump (v17+) writes it on the v1 server: psql meta-commands, COPY blocks
 * with column lists, GoTrue columns the schema snapshot does not have, tables the migration does
 * not read, and sequence values.
 */
const DUMP = String.raw`--
-- PostgreSQL database dump
--
\restrict AbCdEf123

SET statement_timeout = 0;
SELECT pg_catalog.set_config('search_path', '', false);
SET session_replication_role = replica;

COPY auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, phone, is_sso_user, created_at, updated_at, deleted_at) FROM stdin;
00000000-0000-0000-0000-000000000000	11111111-1111-4111-8111-111111111111	authenticated	authenticated	Ana@Example.org	$2a$10$abcdefghijklmnopqrstuuJ0s4Zl1n8kq2XWb1d3Lw8K7m6P5Yx2a	2026-01-02 10:00:00+00	\N	f	2026-01-01 09:00:00.123456+00	2026-01-02 10:00:00+00	\N
\.

COPY auth.sessions (id, user_id) FROM stdin;
22222222-2222-4222-8222-222222222222	11111111-1111-4111-8111-111111111111
\.

COPY public.profiles (id, email, display_name, preferred_language, age_verified, created_at, updated_at, birth_date, birth_place, newsletter_beta) FROM stdin;
11111111-1111-4111-8111-111111111111	Ana@Example.org	Ana	de	t	2026-01-01 09:00:00+00	2026-01-02 10:00:00+00	1990-04-12	Zürich	t
\.

COPY public.user_roles (id, user_id, role, created_at) FROM stdin;
33333333-3333-4333-8333-333333333333	11111111-1111-4111-8111-111111111111	admin	2026-01-01 09:00:00+00
\.

COPY public.saved_readings (id, user_id, question, topic, subtopic, zodiac_sign, cards, created_at, moon_sign) FROM stdin;
44444444-4444-4444-8444-444444444444	11111111-1111-4111-8111-111111111111	Was nun?\tZeile 2	love	\N	aries	[{"cardId": 3, "position": "present", "isReversed": false}]	2026-02-01 08:00:00+00	\N
\.

SELECT pg_catalog.setval('public.commission_credit_note_seq', 41, true);
SELECT pg_catalog.setval('auth.refresh_tokens_id_seq', 999, true);

\unrestrict AbCdEf123
`

const dir = mkdtempSync(join(tmpdir(), '4m-dump-test-'))
afterAll(() => rmSync(dir, { recursive: true, force: true }))

describe('loadDump (pg_dump file of the v1 database)', () => {
  it('loads COPY blocks, skips foreign tables, keeps extra columns and sequence values', async () => {
    const file = join(dir, 'v1.sql')
    writeFileSync(file, DUMP)
    const db = await v1Database()
    const report = await loadDump(db, file)

    expect(report.tables).toMatchObject({ 'auth.users': 1, 'public.profiles': 1, 'public.user_roles': 1, 'public.saved_readings': 1 })
    expect(report.skipped).toContain('auth.sessions')
    expect(report.addedColumns).toEqual(expect.arrayContaining(['auth.users.phone', 'auth.users.is_sso_user', 'public.profiles.newsletter_beta']))
    expect(report.warnings.some((w) => w.includes('refresh_tokens_id_seq'))).toBe(true)

    const user = (await db.query<{ email: string; encrypted_password: string }>(`select email, encrypted_password from auth.users`)).rows[0]
    expect(user.email).toBe('Ana@Example.org')
    expect(user.encrypted_password.startsWith('$2a$10$')).toBe(true)
    // The new-user trigger did not fire (triggers are off while loading): exactly the dumped profile.
    expect((await db.query<{ n: number }>(`select count(*)::int n from public.profiles`)).rows[0].n).toBe(1)
    expect((await db.query<{ n: number }>(`select count(*)::int n from public.user_roles`)).rows[0].n).toBe(1)
    // COPY escapes decoded (\t inside a value), jsonb parsed, the sequence carried over.
    const reading = (await db.query<{ question: string; cards: { cardId: number }[] }>(`select question, cards from public.saved_readings`)).rows[0]
    expect(reading.question).toBe('Was nun?\tZeile 2')
    expect(reading.cards[0].cardId).toBe(3)
    expect(Number((await db.query<{ last_value: string }>(`select last_value from public.commission_credit_note_seq`)).rows[0].last_value)).toBe(41)
    // Triggers are back on afterwards.
    expect((await db.query<{ v: string }>(`select current_setting('session_replication_role') as v`)).rows[0].v).toBe('origin')
    await db.close()
  }, 60_000)
})
