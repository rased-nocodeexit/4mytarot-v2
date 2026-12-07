import { describe, expect, it } from 'vitest'
import { contactEmail, contactRequestSchema, escapeHtml } from './contact'

const valid = { name: 'Anna', email: 'anna@example.ch', subject: 'Frage', message: 'Hallo, ich habe eine Frage.', language: 'de' }

describe('contact request', () => {
  it('accepts a valid form and defaults the honeypot to empty', () => {
    const r = contactRequestSchema.parse(valid)
    expect(r.website).toBe('')
    expect(r.language).toBe('de')
  })

  it('rejects the v1 constraints', () => {
    for (const bad of [
      { ...valid, name: '' },
      { ...valid, name: 'x'.repeat(101) },
      { ...valid, email: 'nope' },
      { ...valid, subject: 'x'.repeat(201) },
      { ...valid, message: 'too short' },
      { ...valid, message: 'x'.repeat(5001) },
    ]) {
      expect(contactRequestSchema.safeParse(bad).success).toBe(false)
    }
  })

  it('falls back to German for an unknown language', () => {
    expect(contactRequestSchema.parse({ ...valid, language: 'xx' }).language).toBe('de')
  })
})

describe('contact mail', () => {
  it('escapes user input and keeps the subject on one line', () => {
    const mail = contactEmail(contactRequestSchema.parse({ ...valid, name: '<b>Eve</b>', subject: 'Hi\r\nBcc: x@y' }))
    expect(mail.html).toContain('&lt;b&gt;Eve&lt;/b&gt;')
    expect(mail.html).not.toContain('<b>Eve</b>')
    expect(mail.subject).toBe('[Kontakt] Hi Bcc: x@y')
    expect(mail.replyTo).toBe('anna@example.ch')
    expect(mail.text).toContain('Nachricht:\nHallo, ich habe eine Frage.')
  })
})

describe('escapeHtml', () => {
  it('escapes all HTML special characters', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;')
    expect(escapeHtml(null)).toBe('')
  })
})
