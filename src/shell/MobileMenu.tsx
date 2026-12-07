'use client'

import * as Dialog from '@radix-ui/react-dialog'
import { Menu, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Logo } from '@/ui/Logo'
import { buttonClass } from '@/ui/primitives'
import type { NavModel } from './navigation'

/** Full-screen menu for small screens (Atelier): serif accordions, plain link lists; closes on navigation. */
export function MobileMenu({ nav }: { nav: NavModel }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  // Close on navigation: adjust state while rendering instead of in an effect.
  const [shownFor, setShownFor] = useState(pathname)
  if (shownFor !== pathname) {
    setShownFor(pathname)
    setOpen(false)
  }
  const prices = nav.menus[2].groups[0].links[0]

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="ml-1 grid size-10 place-items-center rounded-full text-ink transition-colors hover:bg-ink/[0.06] lg:hidden" aria-label={nav.labels.menu}>
        <Menu className="size-5" strokeWidth={1.5} aria-hidden />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-full flex-col overflow-hidden bg-surface sm:w-[26rem] sm:border-l sm:border-line">
          <div aria-hidden className="aurora pointer-events-none absolute inset-x-0 -top-20 h-72 opacity-70 blur-3xl" />
          <div className="relative flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
            <Dialog.Title className="sr-only">4mytarot</Dialog.Title>
            <Logo className="h-8" />
            <Dialog.Close className="grid size-10 place-items-center rounded-full text-ink transition-colors hover:bg-ink/[0.06]" aria-label={nav.labels.close}>
              <X className="size-5" strokeWidth={1.5} aria-hidden />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">{nav.labels.menu}</Dialog.Description>

          <nav aria-label="Mobile" className="relative flex-1 overflow-y-auto px-5">
            {nav.menus.map((menu) => (
              <details key={menu.id} className="group/menu border-b border-line" open={menu.id === 'tarot'}>
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between font-serif text-[1.75rem] text-ink [&::-webkit-details-marker]:hidden">
                  {menu.label}
                  <span aria-hidden className="relative grid size-8 place-items-center transition duration-300 group-open/menu:rotate-45">
                    <span className="absolute h-px w-4 bg-current" />
                    <span className="absolute h-4 w-px bg-current" />
                  </span>
                </summary>
                <div className="space-y-6 pb-6">
                  {menu.groups.map((group) => {
                    const rows = group.links.filter((l) => l.icon)
                    const signs = group.links.filter((l) => !l.icon)
                    return (
                      <div key={group.title}>
                        {menu.groups.length > 1 ? (
                          <p className="mb-1 text-[0.7rem] font-medium uppercase tracking-[0.18em] text-ink-muted">{group.title}</p>
                        ) : null}
                        <ul>
                          {rows.map((item) => (
                            <li key={item.href}>
                              <Link href={item.href} className="flex min-h-11 items-center text-[1rem] text-ink no-underline">
                                {item.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                        {signs.length ? (
                          <ul className="mt-1 grid grid-cols-2 gap-x-4">
                            {signs.map((item) => (
                              <li key={item.href}>
                                <Link href={item.href} className="flex min-h-10 items-center gap-2 text-[0.9rem] text-ink-muted no-underline">
                                  {item.glyph ? (
                                    <span aria-hidden className="w-4 text-highlight">
                                      {item.glyph}
                                    </span>
                                  ) : null}
                                  <span className="truncate">{item.label}</span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    )
                  })}
                </div>
              </details>
            ))}
            <Link href={prices.href} className="flex min-h-16 items-center border-b border-line font-serif text-[1.75rem] text-ink no-underline">
              {prices.label}
            </Link>
          </nav>

          <div className="relative grid shrink-0 grid-cols-2 gap-2 border-t border-line p-5">
            <Link href={nav.account.login} className={buttonClass('secondary', 'lg', 'w-full')}>
              {nav.labels.login}
            </Link>
            <Link href={nav.readingCta.href} className={buttonClass('primary', 'lg', 'w-full')}>
              {nav.readingCta.label}
            </Link>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
