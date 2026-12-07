'use client'

/**
 * Feature-showcase buttons (v1 FeatureShowcase): "try the demo" for signed-out visitors,
 * and the main CTA, which goes to the prices for a signed-in user and to login otherwise.
 * The demo dialog is loaded on first use only.
 */
import Link from 'next/link'
import { lazy, Suspense, useState } from 'react'
import { ArrowRight, Play } from 'lucide-react'
import { useAccount } from '@/features/session/client'
import { useI18n } from '@/i18n/client'
import { buttonClass } from '@/ui/primitives'

const loadModal = () => import('./DemoReadingModal.client')
const DemoReadingModal = lazy(() => loadModal().then((m) => ({ default: m.DemoReadingModal })))

export function ShowcaseActions({ pricesHref, loginHref }: { pricesHref: string; loginHref: string }) {
  const { t } = useI18n()
  const { status } = useAccount()
  const [open, setOpen] = useState(false)
  const [requested, setRequested] = useState(false)
  const signedIn = status === 'authenticated'

  return (
    <>
      {signedIn ? null : (
        <button
          type="button"
          className={buttonClass('secondary', 'lg', 'group')}
          onPointerEnter={() => void loadModal()}
          onFocus={() => void loadModal()}
          onClick={() => {
            setRequested(true)
            setOpen(true)
          }}
        >
          <Play className="size-4 group-hover:motion-safe:animate-pulse" aria-hidden />
          {t('featureShowcase.tryDemo')}
        </button>
      )}
      <Link href={signedIn ? pricesHref : loginHref} className={buttonClass('primary', 'lg')}>
        {t('featureShowcase.cta')}
        <ArrowRight className="size-4" aria-hidden />
      </Link>
      {requested ? (
        <Suspense fallback={null}>
          <DemoReadingModal open={open} onOpenChange={setOpen} loginHref={loginHref} />
        </Suspense>
      ) : null}
    </>
  )
}
