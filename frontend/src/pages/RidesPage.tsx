import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ArrowRight, Car, Clock, Plus, Search, Users } from 'lucide-react'
import { GlassButton, GlassTabs } from '@/components/liquid-glass'
import { GlassInput } from '@/components/liquid-glass/glass-input'
import { RecordDialog } from '@/components/app/RecordDialog'
import { EmptyState, ErrorBanner, Glass, IconChip, PageHeader, ReadOnlyNote, Spinner, StatusPill } from '@/components/app/ui'
import { useAuth } from '@/lib/auth'
import { formatDateTime, formatMoney } from '@/lib/format'
import { useList } from '@/lib/hooks'
import { MY_BOOKING, RESOURCES } from '@/lib/resources'
import { useMe } from '@/lib/useMe'
import { useRefs } from '@/lib/useRefs'
import type { Ride, RideStatus } from '@/lib/types'

type Filter = 'ALL' | RideStatus

export function RouteLine({ from, to, size = 'md' }: { from: string; to: string; size?: 'md' | 'lg' }) {
  const text = size === 'lg' ? 'text-2xl md:text-3xl font-bold' : 'text-lg font-semibold'
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center gap-1 py-2">
        <span className="size-2.5 rounded-full bg-sky-300 ring-4 ring-sky-300/20" />
        <span className="w-px flex-1 bg-gradient-to-b from-sky-300/70 to-fuchsia-300/70" />
        <span className="size-2.5 rounded-full bg-fuchsia-300 ring-4 ring-fuchsia-300/20" />
      </div>
      <div className={`min-w-0 leading-tight text-ink ${text}`}>
        <p className="truncate">{from}</p>
        <p className="mt-2 truncate">{to}</p>
      </div>
    </div>
  )
}

export function RidesPage() {
  const { isAdmin } = useAuth()
  const [params] = useSearchParams()
  const { data: rides, loading, error, reload } = useList('rides')
  const [query, setQuery] = useState(params.get('q') ?? '')
  const [filter, setFilter] = useState<Filter>('OPEN')
  const [rideForm, setRideForm] = useState<{ open: boolean; ride: Ride | null }>({ open: false, ride: null })
  const [booking, setBooking] = useState<{ open: boolean; preset?: Record<string, unknown> }>({ open: false })
  const refs = useRefs(RESOURCES.bookings, ['bookings'], rideForm.open || booking.open)
  const me = useMe(refs.users ?? undefined)

  const drivers = useMemo(() => new Map((refs.users ?? []).map((u) => [u.id, u])), [refs.users])

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return rides
      .filter((r) => filter === 'ALL' || r.status === filter)
      .filter((r) => !q || `${r.departure} ${r.destination} ${r.vehicleModel ?? ''}`.toLowerCase().includes(q))
      .sort((a, b) => a.departureTime.localeCompare(b.departureTime))
  }, [rides, query, filter])

  const count = (s: Filter) => (s === 'ALL' ? rides.length : rides.filter((r) => r.status === s).length)

  return (
    <>
      <PageHeader
        icon={
          <IconChip color="sky" size="lg">
            <Car />
          </IconChip>
        }
        title="Find a ride"
        subtitle="Every trip published on ride-service."
        actions={
          isAdmin && (
            <GlassButton size="lg" material="tinted" className="bg-sky-500 text-white" icon={<Plus className="size-5" />} iconPosition="start" onClick={() => setRideForm({ open: true, ride: null })}>
              Offer a ride
            </GlassButton>
          )
        }
      />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <GlassTabs<Filter>
          aria-label="Ride status"
          value={filter}
          onValueChange={setFilter}
          highlightClassName="bg-white dark:bg-white/20"
          options={(['OPEN', 'FULL', 'COMPLETED', 'CANCELLED', 'ALL'] as Filter[]).map((s) => ({ value: s, label: `${s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()} ${count(s)}` }))}
        />
        <GlassInput type="search" placeholder="From or to…" value={query} onValueChange={(v) => setQuery(v)} className="ml-auto w-72" start={<Search />} aria-label="Search rides" />
      </div>
      {!isAdmin && <ReadOnlyNote />}
      {error && !error.includes('Gateway') && <ErrorBanner message={error} onRetry={() => void reload()} />}
      {loading && !rides.length ? (
        <Spinner label="Loading rides…" />
      ) : list.length === 0 ? (
        <Glass strong className="rounded-[28px]">
          <EmptyState icon={<Car />} title={query ? `No ride matches “${query}”` : 'No ride here'}>
            {error ? 'ride-service did not answer.' : 'Try another filter or search.'}
          </EmptyState>
        </Glass>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {list.map((r) => {
            const d = drivers.get(r.driverId)
            const canBook = (isAdmin || (me && me.id !== r.driverId)) && r.status === 'OPEN' && r.availableSeats > 0
            return (
              <Glass key={r.id} className="flex flex-col gap-5 rounded-[30px] p-6">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-1.5 rounded-full bg-ink/10 px-3 py-1 text-xs font-medium text-ink/80 ring-1 ring-ink/10">
                    <Clock className="size-3.5" /> {formatDateTime(r.departureTime)}
                  </span>
                  <StatusPill value={r.status} />
                </div>
                <RouteLine from={r.departure} to={r.destination} />
                <div className="flex items-center gap-3 rounded-2xl bg-ink/6 p-3 ring-1 ring-inset ring-ink/10">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 text-xs font-bold text-white">
                    {d ? `${d.firstName[0]}${d.lastName[0]}` : '?'}
                  </span>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="truncate font-semibold text-ink">{d ? `${d.firstName} ${d.lastName}` : `Driver #${r.driverId}`}</p>
                    <p className="truncate text-xs text-ink/55">{[r.vehicleModel, r.vehiclePlate].filter(Boolean).join(' · ') || 'Vehicle not given'}</p>
                  </div>
                  <span className="flex items-center gap-1 text-sm text-ink/80">
                    <Users className="size-4" /> {r.availableSeats}
                  </span>
                </div>
                <div className="mt-auto flex items-center justify-between gap-2">
                  <div>
                    <p className="text-2xl font-bold tracking-tight text-ink">{formatMoney(r.pricePerSeat)}</p>
                    <p className="text-xs text-ink/50">per seat</p>
                  </div>
                  <div className="flex gap-2">
                    <GlassButton asChild icon={<ArrowRight className="size-4" />}>
                      <Link to={`/rides/${r.id}`}>Details</Link>
                    </GlassButton>
                    {canBook && (
                      <GlassButton material="tinted" className="bg-sky-500 text-white" onClick={() => setBooking({ open: true, preset: { rideId: r.id, passengerId: me?.id ?? '', seats: 1, status: 'PENDING' } })}>
                        Book
                      </GlassButton>
                    )}
                  </div>
                </div>
              </Glass>
            )
          })}
        </div>
      )}

      <RecordDialog
        def={RESOURCES.rides}
        open={rideForm.open}
        onOpenChange={(open) => setRideForm((s) => ({ ...s, open }))}
        record={rideForm.ride as unknown as Record<string, unknown> | null}
        preset={rideForm.ride ? undefined : { driverId: me?.role === 'DRIVER' ? me.id : '' }}
        refs={refs}
        onSaved={() => void reload()}
      />
      <RecordDialog
        def={isAdmin ? RESOURCES.bookings : MY_BOOKING}
        open={booking.open}
        onOpenChange={(open) => setBooking((s) => ({ ...s, open }))}
        record={null}
        preset={booking.preset}
        refs={{ ...refs, rides }}
        onSaved={() => void reload()}
      />
    </>
  )
}
