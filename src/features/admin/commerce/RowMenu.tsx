'use client'

import * as DM from '@radix-ui/react-dropdown-menu'
import { MoreHorizontal } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/ui/cn'
import { adminButtonClass } from '../ui/server'
import { TONE_TEXT } from '../ui/tones'

export type RowMenuItem =
  | { type?: 'item'; label: string; icon?: ReactNode; onSelect: () => void; destructive?: boolean; disabled?: boolean }
  | { type: 'separator' }

/** Row action menu ("…" button) on Radix DropdownMenu: arrow keys, Esc, focus return. */
export function RowMenu({ label, items }: { label: string; items: (RowMenuItem | null | false)[] }) {
  const visible = (items.filter(Boolean) as RowMenuItem[]).filter(
    // No leading, trailing or doubled separators after conditional items drop out.
    (item, i, all) =>
      item.type !== 'separator' || (i > 0 && i < all.length - 1 && all[i - 1].type !== 'separator'),
  )
  return (
    <DM.Root>
      <DM.Trigger
        className={adminButtonClass('ghost', 'icon', 'text-ink-muted data-[state=open]:bg-accent-soft data-[state=open]:text-accent')}
        aria-label={label}
      >
        <MoreHorizontal aria-hidden />
      </DM.Trigger>
      <DM.Portal>
        <DM.Content
          align="end"
          sideOffset={6}
          collisionPadding={12}
          className="z-50 max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-56 overflow-y-auto rounded-2xl bg-surface-raised p-1.5 text-[0.8125rem] text-ink shadow-[var(--shadow-float)] ring-1 ring-line"
        >
          {visible.map((item, i) =>
            item.type === 'separator' ? (
              <DM.Separator key={`sep-${i}`} className="mx-1.5 my-1 h-px bg-line" />
            ) : (
              <DM.Item
                key={item.label}
                disabled={item.disabled}
                onSelect={item.onSelect}
                className={cn(
                  'flex min-h-10 cursor-pointer items-center gap-2.5 rounded-xl px-3 font-medium outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-45 [&_svg]:size-4 [&_svg]:shrink-0',
                  item.destructive
                    ? cn(
                        TONE_TEXT.danger,
                        'data-[highlighted]:bg-[hsl(4_90%_95%)] dark:data-[highlighted]:bg-[hsl(4_90%_60%/0.14)]',
                      )
                    : 'data-[highlighted]:bg-accent-soft data-[highlighted]:text-accent [&_svg]:text-ink-muted data-[highlighted]:[&_svg]:text-accent',
                )}
              >
                {item.icon}
                {item.label}
              </DM.Item>
            ),
          )}
        </DM.Content>
      </DM.Portal>
    </DM.Root>
  )
}
