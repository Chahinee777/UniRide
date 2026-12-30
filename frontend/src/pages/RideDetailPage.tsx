import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowLeft, Car, MessageSquarePlus, Pencil, Star, Ticket, Trash2 } from 'lucide-react'
import { GlassButton } from '@/components/liquid-glass'
import { toast } from '@/components/liquid-glass/glass-toast'
import { ConfirmDelete } from '@/components/app/ConfirmDelete'
import { RecordDialog } from '@/components/app/RecordDialog'
import { EmptyState, ErrorBanner, Glass, IconChip, SectionTitle, Spinner, Stars, StatusPill } from '@/components/app/ui'
import { RouteLine } from './RidesPage'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { formatDateTime, formatMoney } from '@/lib/format'
import { useList } from '@/lib/hooks'
import { MY_BOOKING, RESOURCES, type RefLists } from '@/lib/resources'
import { useMe } from '@/lib/useMe'
import type { Ride } from '@/lib/types'

export function RideDetailPage() {
  const { id } = useParams()
  const rideId = Number(id)
  const navigate = useNavigate()
  const { isAdmin } = useAuth()
  const [ride, setRide] = useState<Ride | null>(null)
  const [error, setError] = useState<string | null>(null)
  const users = useList('users')
  const bookings = useList('bookings')
  const reviews = useList('reviews')
  const me = useMe(users.data)
  const [dialog, setDialog] = useState<'edit' | 'book' | 'review' | 'delete' | null>(null)

  const load = useCallback(async () => {
    try {
      setRide(await api.rides.get(rideId))
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }, [rideId])
  useEffect(() => {
    void load()
  }, [load])

  const name = useCallback((uid?: number) => {
    const u = users.data.find((x) => x.id === uid)
    return u ? `${u.firstName} ${u.lastName}` : `#${uid}`
  }, [users.data])

  const rideBookings = useMemo(() => bookings.data.filter((b) => b.rideId === rideId), [bookings.data, rideId])
  const seatsBooked = rideBookings.filter((b) => b.status !== 'CANCELLED').reduce((s, b) => s + b.seats, 0)
  const seatsLeft = Math.max((ride?.availableSeats ?? 0) - seatsBooked, 0)
  const rideReviews = useMemo(() => reviews.data.filter((r) => r.rideId === rideId), [reviews.data, rideId])
  const avg = rideReviews.length ? rideReviews.reduce((s, r) => s + r.rating, 0) / rideReviews.length : 0
  const refs: RefLists = {
    users: users.data.length ? users.data : users.loading ? undefined : users.error ? null : [],
    rides: ride ? [ride] : [],
    bookings: bookings.data,
  }

  if (error) return <ErrorBanner message={error} onRetry={() => void load()} />
  if (!ride) return <Spinner />

  return (
    <>
      <Link to="/rides" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-sky-600 dark:text-sky-300 hover:text-sky-500 dark:hover:text-sky-200">
        <ArrowLeft className="size-4" /> All rides
      </Link>
      <Glass className="mb-6 rounded-[34px] p-7 md:p-8" optics={{ dark: { tintColor: '#0e1640' } }}>
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-5">
            <IconChip color="sky" size="lg">
              <Car />
            </IconChip>
            <div>
              <p className="mb-3 text-sm text-ink/60">
                Ride #{ride.id} · {formatDateTime(ride.departureTime)}
              </p>
              <RouteLine from={ride.departure} to={ride.destination} size="lg" />
            </div>
          </div>
          <div className="flex flex-col items-start gap-4 md:items-end">
            <div className="flex items-center gap-3">
              <StatusPill value={ride.status} />
              <span className="text-3xl font-bold text-ink">{formatMoney(ride.pricePerSeat)}</span>
            </div>
            {(isAdmin || (me && me.id !== ride.driverId)) && (
              <div className="flex flex-wrap gap-2">
                {isAdmin && <GlassButton aria-label="Edit ride" icon={<Pencil className="size-4" />} onClick={() => setDialog('edit')} />}
                {isAdmin && <GlassButton aria-label="Delete ride" className="text-rose-600 dark:text-rose-300" icon={<Trash2 className="size-4" />} onClick={() => setDialog('delete')} />}
                {ride.status === 'OPEN' && seatsLeft > 0 && (
                  <GlassButton material="tinted" className="bg-sky-500 text-white" icon={<Ticket className="size-4" />} iconPosition="start" onClick={() => setDialog('book')}>
                    Book a seat
                  </GlassButton>
                )}
              </div>
            )}
          </div>
        </div>
      </Glass>

      <div className="grid gap-6 lg:grid-cols-3">
        <Glass strong className="rounded-[28px] p-6 lg:col-span-1">
          <SectionTitle>Trip details</SectionTitle>
          <dl className="grid grid-cols-2 gap-y-3 text-sm">
            <dt className="text-ink/55">Status</dt>
            <dd className="text-right">
              <StatusPill value={ride.status} />
            </dd>
            <dt className="text-ink/55">Driver</dt>
            <dd className="text-right text-ink">{name(ride.driverId)}</dd>
            <dt className="text-ink/55">Price per seat</dt>
            <dd className="text-right text-ink">{formatMoney(ride.pricePerSeat)}</dd>
            <dt className="text-ink/55">Seats left</dt>
            <dd className="text-right text-ink">{seatsLeft} / {ride.availableSeats}</dd>
            <dt className="text-ink/55">Vehicle</dt>
            <dd className="text-right text-ink">{ride.vehicleModel || '—'}</dd>
            <dt className="text-ink/55">Plate</dt>
            <dd className="text-right text-ink">{ride.vehiclePlate || '—'}</dd>
            <dt className="text-ink/55">Rating</dt>
            <dd className="text-right text-ink">{rideReviews.length ? `${avg.toFixed(1)} / 5 (${rideReviews.length})` : '—'}</dd>
          </dl>
        </Glass>

        <Glass strong className="rounded-[28px] p-6 lg:col-span-2">
          <SectionTitle>Bookings · {rideBookings.length}</SectionTitle>
          {rideBookings.length === 0 ? (
            <EmptyState icon={<Ticket />} title="No booking yet">Seats booked on this ride will be listed here.</EmptyState>
          ) : (
            <ul className="flex flex-col gap-2">
              {rideBookings.map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-3 rounded-2xl bg-ink/6 px-4 py-3 text-sm ring-1 ring-inset ring-ink/10">
                  <span className="text-ink">
                    <b>{name(b.passengerId)}</b> <span className="text-ink/55">· {b.seats} seat{b.seats === 1 ? '' : 's'} · {formatDateTime(b.createdAt)}</span>
                  </span>
                  <StatusPill value={b.status} />
                </li>
              ))}
            </ul>
          )}
        </Glass>

        <Glass strong className="rounded-[28px] p-6 lg:col-span-3">
          <SectionTitle
            action={
              isAdmin && (
                <GlassButton size="sm" icon={<MessageSquarePlus className="size-4" />} iconPosition="start" onClick={() => setDialog('review')}>
                  Add review
                </GlassButton>
              )
            }
          >
            Reviews · {rideReviews.length}
          </SectionTitle>
          {rideReviews.length === 0 ? (
            <EmptyState icon={<Star />} title="No review yet">Passengers rate the driver after the trip.</EmptyState>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {rideReviews.map((r) => (
                <li key={r.id} className="rounded-2xl bg-ink/6 p-4 text-sm ring-1 ring-inset ring-ink/10">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-ink">{name(r.reviewerId)}</span>
                    <Stars value={r.rating} />
                  </div>
                  {r.comment && <p className="mt-2 text-ink/70">“{r.comment}”</p>}
                </li>
              ))}
            </ul>
          )}
        </Glass>
      </div>

      <RecordDialog def={RESOURCES.rides} open={dialog === 'edit'} onOpenChange={(o) => !o && setDialog(null)} record={ride as unknown as Record<string, unknown>} refs={refs} onSaved={() => void load()} />
      <RecordDialog
        def={isAdmin ? RESOURCES.bookings : MY_BOOKING}
        open={dialog === 'book'}
        onOpenChange={(o) => !o && setDialog(null)}
        record={null}
        preset={{ rideId: ride.id, passengerId: me?.id ?? '', seats: 1 }}
        refs={refs}
        onSaved={() => void bookings.reload()}
      />
      <RecordDialog
        def={RESOURCES.reviews}
        open={dialog === 'review'}
        onOpenChange={(o) => !o && setDialog(null)}
        record={null}
        preset={{ rideId: ride.id, driverId: ride.driverId, reviewerId: me?.id ?? '' }}
        refs={refs}
        onSaved={() => void reviews.reload()}
      />
      <ConfirmDelete
        open={dialog === 'delete'}
        onOpenChange={(o) => !o && setDialog(null)}
        title={`Delete ride #${ride.id}?`}
        description={`DELETE /api/rides/${ride.id}. Its bookings and reviews stay in their own services.`}
        onConfirm={async () => {
          try {
            await api.rides.remove(ride.id!)
            toast.success(`Ride #${ride.id} deleted`)
            navigate('/rides')
          } catch (e) {
            toast.error(e instanceof Error ? e.message : String(e))
          }
        }}
      />
    </>
  )
}
