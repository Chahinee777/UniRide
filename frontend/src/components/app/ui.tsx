import type { ReactNode } from 'react'
import { AlertTriangle, Inbox, ServerCrash, Star } from 'lucide-react'
import { GlassCard, type GlassCardProps } from '@/components/liquid-glass'
import type { GlassOptics } from '@/components/liquid-glass'
import { humanize } from '@/lib/format'

/*
 * One glass recipe for every pane: a thin dark tint so the aurora shows through, a vivid
 * (saturated) frost, a stronger bend and colour split at the rim, and a faint white line inside
 * the rim. `strong` is for panes that hold a lot of text (tables, forms).
 */
const PANE: GlassOptics = {
  saturation: 1.8,
  refraction: 1.6,
  dispersion: 0.35,
  borderColor: '#ffffff',
  borderAlpha: 0.22,
  borderWidth: 1,
  reflection: 0.6,
  rim: 1,
  dark: { tintColor: '#0b1024', borderColor: '#ffffff', borderAlpha: 0.22 },
}

export function Glass({ strong = false, className = '', optics, ...rest }: GlassCardProps & { strong?: boolean }) {
  // Light glass needs more white to keep dark text readable; dark glass stays thin so the aurora shows.
  const dark = { ...PANE.dark, tint: strong ? 0.55 : 0.32, ...optics?.dark }
  return <GlassCard tint={strong ? 0.68 : 0.45} blur={strong ? 14 : 9} optics={{ ...PANE, ...optics, dark }} className={`text-ink ${className}`} {...rest} />
}

const TONE: Record<string, string> = {
  OPEN: 'bg-emerald-400/20 text-emerald-700 dark:text-emerald-200 ring-emerald-300/30',
  CONFIRMED: 'bg-emerald-400/20 text-emerald-700 dark:text-emerald-200 ring-emerald-300/30',
  PAID: 'bg-emerald-400/20 text-emerald-700 dark:text-emerald-200 ring-emerald-300/30',
  RESOLVED: 'bg-emerald-400/20 text-emerald-700 dark:text-emerald-200 ring-emerald-300/30',
  PENDING: 'bg-amber-400/20 text-amber-700 dark:text-amber-200 ring-amber-300/30',
  IN_PROGRESS: 'bg-amber-400/20 text-amber-700 dark:text-amber-200 ring-amber-300/30',
  FULL: 'bg-sky-400/20 text-sky-700 dark:text-sky-200 ring-sky-300/30',
  COMPLETED: 'bg-sky-400/20 text-sky-700 dark:text-sky-200 ring-sky-300/30',
  REFUNDED: 'bg-sky-400/20 text-sky-700 dark:text-sky-200 ring-sky-300/30',
  CANCELLED: 'bg-rose-400/20 text-rose-700 dark:text-rose-200 ring-rose-300/30',
  FAILED: 'bg-rose-400/20 text-rose-700 dark:text-rose-200 ring-rose-300/30',
  CLOSED: 'bg-ink/10 text-ink/70 ring-ink/20',
  ADMIN: 'bg-fuchsia-400/20 text-fuchsia-700 dark:text-fuchsia-200 ring-fuchsia-300/30',
  DRIVER: 'bg-sky-400/20 text-sky-700 dark:text-sky-200 ring-sky-300/30',
  STUDENT: 'bg-indigo-400/20 text-indigo-700 dark:text-indigo-200 ring-indigo-300/30',
}

export function StatusPill({ value }: { value?: string | null }) {
  if (!value) return <span className="text-ink/40">—</span>
  const tone = TONE[value] ?? 'bg-indigo-400/20 text-indigo-700 dark:text-indigo-200 ring-indigo-300/30'
  return (
    <span className={`inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold ring-1 ring-inset ${tone}`}>
      <span className="size-1.5 rounded-full bg-current" />
      {humanize(value)}
    </span>
  )
}

/** A rounded square holding an icon, in one of the aurora's colours. */
export function IconChip({ children, color = 'sky', size = 'md' }: { children: ReactNode; color?: Hue; size?: 'sm' | 'md' | 'lg' }) {
  const s = size === 'lg' ? 'size-12 rounded-2xl [&_svg]:size-6' : size === 'sm' ? 'size-8 rounded-xl [&_svg]:size-4' : 'size-10 rounded-xl [&_svg]:size-5'
  return <span className={`inline-flex shrink-0 items-center justify-center bg-gradient-to-br text-white shadow-lg ${HUES[color]} ${s}`}>{children}</span>
}

export type Hue = 'sky' | 'violet' | 'fuchsia' | 'emerald' | 'amber' | 'rose' | 'indigo'
export const HUES: Record<Hue, string> = {
  sky: 'from-sky-400 to-blue-600 shadow-sky-500/30',
  violet: 'from-violet-400 to-purple-600 shadow-violet-500/30',
  fuchsia: 'from-fuchsia-400 to-pink-600 shadow-fuchsia-500/30',
  emerald: 'from-emerald-400 to-teal-600 shadow-emerald-500/30',
  amber: 'from-amber-300 to-orange-500 shadow-amber-500/30',
  rose: 'from-rose-400 to-red-600 shadow-rose-500/30',
  indigo: 'from-indigo-400 to-indigo-700 shadow-indigo-500/30',
}

export function PageHeader({ title, subtitle, icon, actions }: { title: string; subtitle?: ReactNode; icon?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        {icon}
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink drop-shadow-sm md:text-4xl">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-ink/65">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-base font-semibold text-ink">{children}</h2>
      {action}
    </div>
  )
}

export function ErrorBanner({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <Glass className="mb-5 flex items-center gap-4 rounded-3xl p-4" optics={{ dark: { tintColor: '#3b0a14' } }}>
      <IconChip color="rose" size="sm">
        <AlertTriangle />
      </IconChip>
      <p className="flex-1 text-sm text-rose-800 dark:text-rose-100">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="shrink-0 rounded-full bg-ink/15 px-4 py-1.5 text-xs font-semibold text-ink ring-1 ring-ink/20 hover:bg-ink/25">
          Retry
        </button>
      )}
    </Glass>
  )
}

/** Shown when the gateway itself does not answer: the usual cause is that the stack is not started. */
export function GatewayDown({ onRetry }: { onRetry?: () => void }) {
  return (
    <Glass className="mb-6 flex flex-col gap-4 rounded-3xl p-5 md:flex-row md:items-center" optics={{ dark: { tintColor: '#2a1206' } }}>
      <IconChip color="amber" size="lg">
        <ServerCrash />
      </IconChip>
      <div className="flex-1">
        <p className="font-semibold text-ink">The API Gateway isn't answering</p>
        <p className="mt-1 text-sm text-ink/70">
          You're signed in, but nothing responds on <code className="rounded bg-ink/10 px-1.5 py-0.5">localhost:8080</code>. Start the gateway and the services:{' '}
          <code className="rounded bg-ink/10 px-1.5 py-0.5">docker compose up -d --build</code>, then wait until <code className="rounded bg-ink/10 px-1.5 py-0.5">docker compose ps</code> shows them healthy.
        </p>
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="shrink-0 rounded-full bg-ink/15 px-5 py-2 text-sm font-semibold text-ink ring-1 ring-ink/20 hover:bg-ink/25">
          Try again
        </button>
      )}
    </Glass>
  )
}

export function EmptyState({ title, children, icon }: { title?: string; children?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-ink/10 text-ink/70 ring-1 ring-ink/15 [&_svg]:size-7">{icon ?? <Inbox />}</span>
      {title && <p className="font-semibold text-ink">{title}</p>}
      {children && <p className="max-w-sm text-sm text-ink/60">{children}</p>}
    </div>
  )
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-14" aria-label={label ?? 'Loading'}>
      <span className="size-8 animate-spin rounded-full border-2 border-ink/20 border-t-sky-300" />
      {label && <p className="text-sm text-ink/60">{label}</p>}
    </div>
  )
}

export function Stars({ value }: { value: number }) {
  return (
    <span aria-label={`${value} out of 5`} className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={`size-4 ${i <= value ? 'fill-amber-300 text-amber-300' : 'text-ink/25'}`} />
      ))}
    </span>
  )
}

export function ReadOnlyNote() {
  return (
    <p className="mb-5 flex items-center gap-2 rounded-2xl bg-sky-400/10 px-4 py-2.5 text-sm text-sky-800 dark:text-sky-100 ring-1 ring-inset ring-sky-300/20">
      You have the <b>user</b> role, so you can read, and book a seat for yourself on the Rides page. Everything else needs the <b>admin</b> role.
    </p>
  )
}
