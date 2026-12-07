'use client'

import { Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { Button } from '@/ui/primitives'
import { Notice, inputClass as input, labelClass } from '@/features/member/ui'

export interface SetPasswordStrings {
  password: string
  confirm: string
  submit: string
  mismatch: string
  tooShort: string
  invalidLink: string
  saved: string
  error: string
}

/** v1 PartnerSetPassword form: min. 8 characters, confirmation, then on to the dashboard. */
export function SetPasswordForm({ token, strings: L, dashboardHref }: { token: string; strings: SetPasswordStrings; dashboardHref: string }) {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (password.length < 8) return setMessage({ ok: false, text: L.tooShort })
    if (password !== confirm) return setMessage({ ok: false, text: L.mismatch })
    setBusy(true)
    setMessage(null)
    try {
      const res = await fetch('/api/partners/set-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ token, password }),
      })
      const data = (await res.json().catch(() => ({}))) as { error?: string }
      if (!res.ok) {
        setMessage({ ok: false, text: data.error === 'invalid_token' ? L.invalidLink : L.error })
        return
      }
      setMessage({ ok: true, text: L.saved })
      router.replace(dashboardHref)
      router.refresh()
    } catch {
      setMessage({ ok: false, text: L.error })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div aria-live="polite">
        {message ? (
          <Notice status={message.ok ? 'success' : 'danger'} role={message.ok ? 'status' : 'alert'}>
            {message.text}
          </Notice>
        ) : null}
      </div>
      <div className="space-y-2">
        <label htmlFor="sp-password" className={labelClass}>
          {L.password}
        </label>
        <input
          id="sp-password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={input}
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="sp-confirm" className={labelClass}>
          {L.confirm}
        </label>
        <input
          id="sp-confirm"
          type="password"
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className={input}
        />
      </div>
      <Button type="submit" size="lg" className="w-full" disabled={busy}>
        {busy ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : null}
        {L.submit}
      </Button>
    </form>
  )
}
