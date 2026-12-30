export function formatDateTime(value?: string | null): string {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

/** Without the year, for the lines of a list: "Jan 4, 6:45 AM". */
export function formatShortDateTime(value: string): string {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
}

export function formatMoney(value?: number | string | null): string {
  if (value === null || value === undefined || value === '') return '—'
  const n = Number(value)
  return Number.isNaN(n) ? String(value) : `${n.toFixed(2)} TND`
}

/** "2026-12-20T08:00:00" -> "2026-12-20T08:00" for <input type="datetime-local">. */
export function toInputDateTime(value?: string | null): string {
  return value ? value.slice(0, 16) : ''
}

export function humanize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase().replace(/_/g, ' ')
}

const TONES: Record<string, string> = {
  OPEN: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  CONFIRMED: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  PAID: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  RESOLVED: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  PENDING: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  IN_PROGRESS: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  FULL: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  COMPLETED: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  REFUNDED: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  CANCELLED: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
  FAILED: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
  CLOSED: 'bg-neutral-500/15 text-neutral-700 dark:text-neutral-300',
}

export function statusTone(value: string): string {
  return TONES[value] ?? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
}
