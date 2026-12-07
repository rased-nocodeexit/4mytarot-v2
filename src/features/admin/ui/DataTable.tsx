'use client'

/**
 * Client-side table with search, column sort and pagination (admin data sets are a few
 * thousand rows at most). Sort headers are buttons with aria-sort; the pager announces
 * the visible range.
 *
 *   <DataTable rows={rows} rowKey={(r) => r.id} search={(r) => `${r.email} ${r.name}`}
 *     columns={[{ id: 'email', header: 'E-Mail', cell: (r) => r.email, sort: (r) => r.email }]} />
 */
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { Button, SearchInput, Select } from './controls'
import { TABLE } from './recipes'

export interface Column<T> {
  id: string
  header: ReactNode
  /** Plain-text header for the sort button label (defaults to header when it is a string). */
  headerLabel?: string
  cell: (row: T) => ReactNode
  sort?: (row: T) => string | number | Date | boolean | null | undefined
  className?: string
  headerClassName?: string
  align?: 'left' | 'right' | 'center'
}

type SortState = { id: string; dir: 'asc' | 'desc' } | null

function compare(a: unknown, b: unknown): number {
  if (a === b) return 0
  if (a === null || a === undefined || a === '') return 1
  if (b === null || b === undefined || b === '') return -1
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime()
  if (typeof a === 'number' && typeof b === 'number') return a - b
  if (typeof a === 'boolean' && typeof b === 'boolean') return a === b ? 0 : a ? -1 : 1
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' })
}

export function DataTable<T>({
  rows,
  columns,
  rowKey,
  search,
  searchPlaceholder,
  initialSort = null,
  pageSize: initialPageSize = 25,
  toolbar,
  empty,
  caption,
  rowClassName,
  dense,
}: {
  rows: T[]
  columns: Column<T>[]
  rowKey: (row: T) => string
  /** Text a row is searched by; omit to hide the search box. */
  search?: (row: T) => string
  searchPlaceholder?: string
  initialSort?: SortState
  pageSize?: number
  /** Filters / buttons shown next to the search box. */
  toolbar?: ReactNode
  empty?: ReactNode
  /** Accessible table name (visually hidden). */
  caption: string
  rowClassName?: (row: T) => string | undefined
  dense?: boolean
}) {
  const { t } = useI18n()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortState>(initialSort)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(initialPageSize)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    let out = q && search ? rows.filter((r) => search(r).toLowerCase().includes(q)) : rows
    if (sort) {
      const col = columns.find((c) => c.id === sort.id)
      if (col?.sort) {
        const get = col.sort
        out = [...out].sort((a, b) => (sort.dir === 'asc' ? 1 : -1) * compare(get(a), get(b)))
      }
    }
    return out
  }, [rows, query, search, sort, columns])

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, pages - 1)
  const visible = filtered.slice(current * pageSize, current * pageSize + pageSize)
  const from = filtered.length === 0 ? 0 : current * pageSize + 1
  const to = Math.min(filtered.length, (current + 1) * pageSize)

  const toggleSort = (id: string) => {
    setPage(0)
    setSort((s) => (!s || s.id !== id ? { id, dir: 'asc' } : s.dir === 'asc' ? { id, dir: 'desc' } : null))
  }

  return (
    <div className="flex flex-col">
      {search || toolbar ? (
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3 sm:px-5">
          {search ? (
            <SearchInput
              className="w-full sm:w-72"
              value={query}
              onChange={(v) => {
                setQuery(v)
                setPage(0)
              }}
              placeholder={searchPlaceholder ?? t('adminv2.table.search')}
              label={searchPlaceholder ?? t('adminv2.table.search')}
            />
          ) : null}
          {toolbar ? <div className="flex flex-1 flex-wrap items-center gap-2 sm:justify-end">{toolbar}</div> : null}
        </div>
      ) : null}
      {/* `relative`: absolutely positioned bits in cells (sr-only labels, menus) are clipped by
          this scroller instead of widening the whole page. */}
      <div className={TABLE.wrap}>
        <table className={TABLE.table}>
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className={TABLE.headRow}>
              {columns.map((col) => {
                const active = sort?.id === col.id
                const label = col.headerLabel ?? (typeof col.header === 'string' ? col.header : col.id)
                return (
                  <th
                    key={col.id}
                    scope="col"
                    aria-sort={active ? (sort!.dir === 'asc' ? 'ascending' : 'descending') : undefined}
                    className={cn(
                      TABLE.th,
                      col.align === 'right' && 'text-right',
                      col.align === 'center' && 'text-center',
                      col.headerClassName,
                    )}
                  >
                    {col.sort ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col.id)}
                        className={cn(
                          '-mx-1.5 inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-1 tracking-[inherit] uppercase transition-colors hover:bg-ink/[0.06] hover:text-ink focus-visible:outline-2',
                          active && 'text-ink',
                        )}
                        aria-label={t('adminv2.table.sortBy', { column: label })}
                      >
                        {col.header}
                        {active ? (
                          sort!.dir === 'asc' ? (
                            <ArrowUp className="size-3 text-accent" aria-hidden />
                          ) : (
                            <ArrowDown className="size-3 text-accent" aria-hidden />
                          )
                        ) : (
                          <ArrowUpDown className="size-3 opacity-35" aria-hidden />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="relative isolate overflow-hidden px-4 py-14 text-center text-ink-muted">
                  <span
                    aria-hidden
                    className="admin-grid pointer-events-none absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(ellipse_50%_80%_at_50%_50%,#000_10%,transparent_75%)]"
                  />
                  <span className="mx-auto block max-w-sm text-[0.8125rem] leading-5">{empty ?? t('adminv2.table.empty')}</span>
                </td>
              </tr>
            ) : (
              visible.map((row) => (
                <tr key={rowKey(row)} className={cn(TABLE.row, rowClassName?.(row))}>
                  {columns.map((col) => (
                    <td
                      key={col.id}
                      className={cn(
                        'px-4 align-middle text-ink first:pl-4 sm:first:pl-5 sm:last:pr-5',
                        dense ? 'py-1.5' : 'py-2.5',
                        col.align === 'right' && 'text-right',
                        col.align === 'center' && 'text-center',
                        col.className,
                      )}
                    >
                      {col.cell(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {filtered.length > 10 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-2 text-[0.8125rem] text-ink-muted sm:px-5">
          <p aria-live="polite" className="tabular-nums">{t('adminv2.table.rows', { from, to, total: filtered.length })}</p>
          <div className="flex w-full min-w-0 items-center justify-between gap-1 sm:w-auto sm:justify-end sm:gap-2">
            <label className="flex items-center gap-2 whitespace-nowrap">
              <span className="sr-only sm:not-sr-only">{t('adminv2.table.perPage')}</span>
              <Select
                className="w-20 sm:h-8"
                value={String(pageSize)}
                onChange={(e) => {
                  setPageSize(Number(e.target.value))
                  setPage(0)
                }}
                options={[10, 25, 50, 100].map((n) => ({ value: String(n), label: String(n) }))}
              />
            </label>
            <Button size="icon" variant="ghost" onClick={() => setPage(current - 1)} disabled={current === 0} aria-label={t('adminv2.table.prev')}>
              <ChevronLeft aria-hidden />
            </Button>
            <span className="px-1 font-medium whitespace-nowrap text-ink tabular-nums">{t('adminv2.table.page', { page: current + 1, pages })}</span>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setPage(current + 1)}
              disabled={current >= pages - 1}
              aria-label={t('adminv2.table.next')}
            >
              <ChevronRight aria-hidden />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
