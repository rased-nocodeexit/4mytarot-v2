/**
 * Lumen editor layout shared by the lexicon and card-article editors: a scrolling main
 * canvas of grouped field cards beside a sticky settings rail (policy, AI, details).
 */
export const EDITOR = {
  layout: 'grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_19rem]',
  canvas: 'flex min-w-0 flex-col gap-4',
  section: 'flex flex-col gap-4 rounded-2xl bg-surface-sunken/40 p-4 ring-1 ring-line sm:p-5',
  sectionGrid: 'grid gap-4 rounded-2xl bg-surface-sunken/40 p-4 ring-1 ring-line sm:p-5 md:grid-cols-2',
  sidebar: 'flex flex-col gap-3 lg:sticky lg:top-0',
  card: 'flex flex-col gap-3 rounded-2xl bg-surface-raised p-4 shadow-[var(--shadow-card)] ring-1 ring-line',
  cardTitle: 'flex items-center gap-1.5 font-sans text-[0.68rem] font-bold tracking-[0.14em] text-ink-muted uppercase',
  fieldset: 'flex flex-col gap-3 rounded-2xl bg-surface-sunken/40 p-4 ring-1 ring-line sm:p-5',
  legend: 'float-left mb-1 w-full text-[0.8125rem] font-semibold text-ink',
  publicUrl: 'inline-flex items-center gap-1 text-[0.8125rem] text-ink-muted',
  unsaved: 'mr-auto inline-flex items-center gap-2 self-center text-xs font-semibold text-ink-muted',
}
