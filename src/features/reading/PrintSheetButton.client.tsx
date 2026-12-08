'use client'

/**
 * Prints one part of the page: sets a class on <html> that the page's print rules use to hide
 * everything except the sheet, opens the print dialog and removes the class afterwards. A plain
 * Ctrl+P still prints the whole page.
 */
import { Printer } from 'lucide-react'
import { buttonClass } from '@/ui/primitives'

export function PrintSheetButton({ label, printClass }: { label: string; printClass: string }) {
  const print = () => {
    const root = document.documentElement
    const done = () => {
      root.classList.remove(printClass)
      window.removeEventListener('afterprint', done)
    }
    root.classList.add(printClass)
    window.addEventListener('afterprint', done)
    window.print()
  }
  return (
    <button type="button" onClick={print} className={buttonClass('secondary', 'md')}>
      <Printer className="size-4" aria-hidden />
      {label}
    </button>
  )
}
