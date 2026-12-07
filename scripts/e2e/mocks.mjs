/**
 * Local stand-ins for the external services, for end-to-end runs without real keys:
 *   - SMTP capture on 127.0.0.1:2525 (plain SMTP, no auth): every mail the app sends lands here.
 *   - Gemini mock on http://127.0.0.1:4899/v1/chat/completions (OpenAI-compatible, like Gemini's
 *     endpoint): answers in the format each prompt asks for.
 *   - Inbox API: GET http://127.0.0.1:4899/__mails → captured mails; DELETE clears them;
 *     GET /__ai → the AI requests received.
 *
 *   node scripts/e2e/mocks.mjs
 * Then start the app with SMTP_HOST=127.0.0.1 SMTP_PORT=2525 GEMINI_API_KEY=test
 * GEMINI_BASE_URL=http://127.0.0.1:4899/v1/chat/completions (scripts/e2e/README.md).
 */
import { createServer as createHttpServer } from 'node:http'
import { createServer as createTcpServer } from 'node:net'

const mails = []
const aiRequests = []

// ---- SMTP capture -------------------------------------------------------------------
function decodeQuotedPrintable(text) {
  return text.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
}

function parseMail(raw, envelope) {
  const [head, ...rest] = raw.split(/\r?\n\r?\n/)
  const headers = {}
  for (const line of head.replace(/\r?\n[ \t]+/g, ' ').split(/\r?\n/)) {
    const i = line.indexOf(':')
    if (i > 0) headers[line.slice(0, i).toLowerCase()] = line.slice(i + 1).trim()
  }
  let body = rest.join('\n\n')
  // Multipart: decode each part's quoted-printable / base64 body so tests can search the text.
  body = body.replace(/Content-Transfer-Encoding: base64\r?\n(?:[^\r\n]+\r?\n)*\r?\n([A-Za-z0-9+/=\r\n]+)/g, (_, b64) =>
    Buffer.from(b64.replace(/\s+/g, ''), 'base64').toString('utf8'),
  )
  body = decodeQuotedPrintable(body)
  const subject = (headers.subject ?? '').replace(/=\?utf-8\?([bq])\?([^?]*)\?=/gi, (_, enc, text) =>
    enc.toLowerCase() === 'b' ? Buffer.from(text, 'base64').toString('utf8') : decodeQuotedPrintable(text.replace(/_/g, ' ')),
  )
  return { from: envelope.from, to: envelope.to, subject, headers, body, at: new Date().toISOString() }
}

createTcpServer((socket) => {
  let buffer = ''
  let inData = false
  let envelope = { from: '', to: [] }
  const reply = (line) => socket.write(`${line}\r\n`)
  reply('220 mock-smtp ready')
  socket.on('data', (chunk) => {
    buffer += chunk.toString('utf8')
    while (true) {
      if (inData) {
        const end = buffer.indexOf('\r\n.\r\n')
        if (end === -1) return
        const raw = buffer.slice(0, end).replace(/\r\n\.\./g, '\r\n.')
        buffer = buffer.slice(end + 5)
        inData = false
        mails.push(parseMail(raw, envelope))
        envelope = { from: '', to: [] }
        reply('250 OK queued')
        continue
      }
      const nl = buffer.indexOf('\r\n')
      if (nl === -1) return
      const line = buffer.slice(0, nl)
      buffer = buffer.slice(nl + 2)
      const cmd = line.slice(0, 4).toUpperCase()
      if (cmd === 'EHLO' || cmd === 'HELO') reply('250 mock-smtp')
      else if (cmd === 'MAIL') {
        envelope.from = line.replace(/^MAIL FROM:\s*/i, '').replace(/[<>]/g, '').split(' ')[0]
        reply('250 OK')
      } else if (cmd === 'RCPT') {
        envelope.to.push(line.replace(/^RCPT TO:\s*/i, '').replace(/[<>]/g, ''))
        reply('250 OK')
      } else if (cmd === 'DATA') {
        inData = true
        reply('354 End data with <CR><LF>.<CR><LF>')
      } else if (cmd === 'QUIT') {
        reply('221 Bye')
        socket.end()
      } else if (cmd === 'RSET' || cmd === 'NOOP') reply('250 OK')
      else reply('250 OK')
    }
  })
  socket.on('error', () => {})
}).listen(2525, '127.0.0.1', () => console.log('mock SMTP on 127.0.0.1:2525'))

// ---- Gemini mock (OpenAI-compatible) ---------------------------------------------------
function answerFor(prompt, wantsJson) {
  if (prompt.includes('BOTSCHAFT:')) return 'BOTSCHAFT: Mock-Botschaft für heute. FOKUSWORT: Klarheit AFFIRMATION: Ich vertraue meinem Weg.'
  if (prompt.includes('"personalityAnalysis"')) {
    return JSON.stringify({
      personalityAnalysis: 'Mock-Persönlichkeitsanalyse.',
      strengths: [{ title: 'Mut', description: 'Mock-Stärke.' }],
      weaknesses: [{ title: 'Ungeduld', description: 'Mock-Schwäche.', growth: 'Mock-Wachstum.' }],
      careerGuidance: 'Mock-Berufsweg.',
      relationshipInsights: 'Mock-Beziehungen.',
    })
  }
  if (wantsJson) return JSON.stringify({ mock: true, theme: 'Mock-Thema', message: 'Mock-Text', advice: 'Mock-Rat' })
  return 'Mock-Antwort.'
}

createHttpServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://127.0.0.1')
  const json = (status, body) => {
    res.writeHead(status, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify(body))
  }
  if (url.pathname === '/__mails') {
    if (req.method === 'DELETE') mails.length = 0
    return json(200, mails)
  }
  if (url.pathname === '/__ai') return json(200, aiRequests)
  if (url.pathname.endsWith('/chat/completions') && req.method === 'POST') {
    let raw = ''
    for await (const chunk of req) raw += chunk
    const body = JSON.parse(raw || '{}')
    const prompt = (body.messages ?? []).map((m) => m.content).join('\n')
    aiRequests.push({ model: body.model, auth: req.headers.authorization, promptStart: prompt.slice(0, 120), at: new Date().toISOString() })
    return json(200, {
      id: 'mock',
      object: 'chat.completion',
      model: body.model ?? 'mock-model',
      choices: [{ index: 0, message: { role: 'assistant', content: answerFor(prompt, body.response_format?.type === 'json_object') }, finish_reason: 'stop' }],
      usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 },
    })
  }
  json(404, { error: 'not found' })
}).listen(4899, '127.0.0.1', () => console.log('mock Gemini + inbox on http://127.0.0.1:4899'))
