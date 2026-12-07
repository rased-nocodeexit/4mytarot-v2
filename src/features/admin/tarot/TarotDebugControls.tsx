'use client'

import { Check, ChevronLeft, ChevronRight, Copy } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'
import { useI18n } from '@/i18n/client'
import { Button, Field, Segmented, Select } from '../ui/controls'
import { toast } from '../ui/toast'
import { LANGUAGES, LANGUAGE_FLAGS, SUITS, type CoverageLanguage, type Suit } from './coverage'
import { debugHref } from './paths'

const SUIT_KEYS: Record<Suit, string> = {
  major: 'admin.tarotDebug.suitMajor',
  wands: 'admin.tarotDebug.suitWands',
  cups: 'admin.tarotDebug.suitCups',
  swords: 'admin.tarotDebug.suitSwords',
  pentacles: 'admin.tarotDebug.suitPentacles',
}

/** Card select (grouped by suit), previous / next and the language switch of the debugger. */
export function TarotDebugControls({
  cards,
  cardId,
  lang,
}: {
  cards: { id: number; name: string; suit: Suit }[]
  cardId: number
  lang: CoverageLanguage
}) {
  const { t } = useI18n()
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const index = cards.findIndex((c) => c.id === cardId)
  const go = (id: number, l: CoverageLanguage) => startTransition(() => router.push(debugHref(id, l), { scroll: false }))

  return (
    <div className="flex flex-wrap items-end gap-3" aria-busy={pending || undefined}>
      <Field label={t('admin.tarotDebug.selectCard')} className="w-full sm:w-80">
        <Select value={cardId} onChange={(e) => go(Number(e.target.value), lang)}>
          {SUITS.map((suit) => (
            <optgroup key={suit} label={t(SUIT_KEYS[suit])}>
              {cards
                .filter((c) => c.suit === suit)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {suit === 'major' ? `${c.id}. ${c.name}` : c.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </Select>
      </Field>

      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="icon"
          aria-label={t('adminv2.tarot.debug.previousCard')}
          disabled={index <= 0}
          onClick={() => go(cards[index - 1].id, lang)}
        >
          <ChevronLeft aria-hidden />
        </Button>
        <span className="inline-flex h-9 min-w-16 items-center justify-center rounded-md bg-surface-sunken px-3 text-[0.8125rem] font-semibold text-ink tabular-nums ring-1 ring-line" aria-live="polite">
          {index + 1} / {cards.length}
        </span>
        <Button
          variant="outline"
          size="icon"
          aria-label={t('adminv2.tarot.debug.nextCard')}
          disabled={index >= cards.length - 1}
          onClick={() => go(cards[index + 1].id, lang)}
        >
          <ChevronRight aria-hidden />
        </Button>
      </div>

      <Segmented
        label={t('admin.common.language')}
        className="rounded-2xl sm:rounded-md"
        value={lang}
        onChange={(l) => go(cardId, l)}
        options={LANGUAGES.map((l) => ({
          value: l,
          label: (
            <>
              <span aria-hidden>{LANGUAGE_FLAGS[l]}</span> {l.toUpperCase()}
            </>
          ),
        }))}
      />
    </div>
  )
}

/** v1 "JSON kopieren": card id, name, language and the raw translation. */
export function CopyJsonButton({ data }: { data: unknown }) {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), [])

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(JSON.stringify(data, null, 2))
        } catch {
          toast.error(t('admin.common.error'))
          return
        }
        setCopied(true)
        toast.success(t('admin.tarotDebug.jsonCopied'))
        if (timer.current) clearTimeout(timer.current)
        timer.current = setTimeout(() => setCopied(false), 2000)
      }}
    >
      {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      {t('admin.tarotDebug.copyJson')}
    </Button>
  )
}
