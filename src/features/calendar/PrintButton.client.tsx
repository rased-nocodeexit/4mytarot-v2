'use client'

import { Printer } from 'lucide-react'
import { Button } from '@/ui/primitives'

/** Opens the browser's print dialog; the page's own print styles (PrintStyles) do the layout. */
export function PrintButton({ label }: { label: string }) {
  return (
    <Button variant="secondary" onClick={() => window.print()} data-print-hide>
      <Printer className="size-4" aria-hidden />
      {label}
    </Button>
  )
}
