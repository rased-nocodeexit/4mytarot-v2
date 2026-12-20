'use client'

/**
 * A drawn card, tapped: the card large and lit in the site's dialog surface (title = card
 * name, a short caption such as its position or suit). The trigger wraps the small card.
 */
import { Maximize2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { TarotCardImage } from '@/ui/TarotCardImage'
import { DialogShell, dialogButton, DialogClose } from './DialogShell.client'

export function CardZoomButton({
  cardId,
  name,
  reversed = false,
  caption,
  children,
  className,
}: {
  cardId: number
  name: string
  reversed?: boolean
  caption?: ReactNode
  children: ReactNode
  className?: string
}) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={t('dialog.card.enlarge', { name })}
        className={cn('group/zoom relative block w-full cursor-zoom-in rounded-xl text-left transition hover:-translate-y-0.5', className)}
      >
        {children}
        <span
          aria-hidden
          className="absolute bottom-2 left-2 grid size-8 place-items-center rounded-full bg-ink-950/70 text-white opacity-0 ring-1 ring-white/20 backdrop-blur transition group-hover/zoom:opacity-100 group-focus-visible/zoom:opacity-100"
        >
          <Maximize2 className="size-3.5" />
        </span>
      </button>
      <DialogShell
        open={open}
        onOpenChange={setOpen}
        title={name}
        description={caption}
        closeLabel={t('common.close')}
        actions={<DialogClose className={dialogButton.secondary}>{t('common.close')}</DialogClose>}
      >
        <div className="relative mx-auto w-[min(16rem,62vw)]">
          <div aria-hidden className="absolute -inset-10 -z-10 rounded-full bg-[radial-gradient(closest-side,hsl(42_85%_60%/0.35),transparent)] blur-2xl" />
          <TarotCardImage cardId={cardId} alt={name} reversed={reversed} sizes="256px" />
        </div>
      </DialogShell>
    </>
  )
}
