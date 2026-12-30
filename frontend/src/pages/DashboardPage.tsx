import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowRight, Bell, Car, Clock, CreditCard, MapPin, MessageSquareWarning, Search, Star, Ticket, Users } from 'lucide-react'
import { GlassButton } from '@/components/liquid-glass'
import { GlassInput } from '@/components/liquid-glass/glass-input'
import { EmptyState, Glass, IconChip, SectionTitle, StatusPill, type Hue } from '@/components/app/ui'
import { useAuth } from '@/lib/auth'
import { formatDateTime, formatMoney } from '@/lib/format'
import { useList, type ListState } from '@/lib/hooks'
import { useMe } from '@/lib/useMe'

function Stat({ label, to, state, hint, icon, color }: { label: string; to: string; state: ListState<unknown>; hint?: string; icon: ReactNode; color: Hue }) {
  return (
    <Link to={to} className="group block">
      <Glass className="flex h-full flex-col gap-4 rounded-[26px] p-4 transition-transform duration-300 group-hover:-translate-y-0.5">
        <div className="flex items-center justify-between">
          <IconChip color={color}>{icon}</IconChip>
          <ArrowRight className="size-4 text-ink/30 transition group-hover:translate-x-0.5 group-hover:text-ink/80" />
        </div>
        <div>
          <p className="text-3xl font-bold tracking-tight text-ink">{state.loading ? <span className="text-ink/40">…</span> : state.error ? <span className="text-ink/30">—</span> : state.data.length}</p>
          <p className="mt-0.5 text-sm font-medium text-ink/80">{label}</p>
          <p className="mt-1 truncate text-xs text-ink/50">{state.error ? 'Unavailable' : hint}</p>
        </div>
      </Glass>
    </Link>
  )
}

export function DashboardPage() {
  const { fullName, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [where, setWhere] = useState('')
  const users = useList('users')
  const rides = useList('rides')
  const bookings = useList('bookings')
  const payments = useList('payments')
  const notifications = useList('notifications')
  const reviews = useList('reviews')
  const complaints = useList('complaints')
  const me = useMe(users.data)

  const [now] = useState(() => new Date().toISOString().slice(0, 19))
  const upcoming = rides.data
    .filter((r) => r.status === 'OPEN' && r.departureTime >= now)
    .sort((a, b) => a.departureTime.localeCompare(b.departureTime))
    .slice(0, 5)
  const myNotifications = notifications.data.filter((n) => !me || n.userId === me.id).sort((a, b) => (b.id ?? 0) - (a.id ?? 0)).slice(0, 4)
  const unseen = myNotifications.filter((n) => !n.seen).length
  const revenue = payments.data.filter((p) => p.status === 'PAID').reduce((s, p) => s + Number(p.amount), 0)
  const openComplaints = complaints.data.filter((c) => c.status === 'OPEN' || c.status === 'IN_PROGRESS').length
  const avg = reviews.data.length ? reviews.data.reduce((s, r) => s + r.rating, 0) / reviews.data.length : 0
  const driver = (id: number) => users.data.find((u) => u.id === id)
  const first = fullName.split(' ')[0]

  return (
    <>
      {/* Hero */}
      <Glass className="relative mb-6 overflow-hidden rounded-[34px] p-7 md:p-9" optics={{ dark: { tintColor: '#0e1640' } }}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-sky-700 dark:text-sky-200/90">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-ink md:text-5xl">
              Hello{first ? `, ${first}` : ''}
              <span className="bg-gradient-to-r from-sky-600 via-fuchsia-600 to-amber-500 dark:from-sky-300 dark:via-fuchsia-300 dark:to-amber-200 bg-clip-text text-transparent">.</span>
            </h1>
            <p className="mt-3 text-base text-ink/70">
              {me ? `${me.university ?? 'UniRide'} · user #${me.id}. ` : ''}Where are you heading today?
            </p>
          </div>
          <form
            className="flex w-full max-w-md items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              navigate(`/rides${where ? `?q=${encodeURIComponent(where)}` : ''}`)
            }}
          >
            <GlassInput size="lg" className="flex-1" placeholder="Campus, city, neighbourhood…" value={where} onValueChange={(v) => setWhere(v)} start={<MapPin />} aria-label="Destination" />
            <GlassButton type="submit" size="lg" material="tinted" className="bg-sky-500 text-white" icon={<Search className="size-5" />} aria-label="Search rides" />
          </form>
        </div>
      </Glass>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-7">
        <Stat label="Rides" to="/rides" state={rides} icon={<Car />} color="sky" hint={`${rides.data.filter((r) => r.status === 'OPEN').length} open now`} />
        <Stat label="Bookings" to="/bookings" state={bookings} icon={<Ticket />} color="violet" hint={`${bookings.data.filter((b) => b.status === 'PENDING').length} pending`} />
        <Stat label="Payments" to="/payments" state={payments} icon={<CreditCard />} color="emerald" hint={`${formatMoney(revenue)} paid`} />
        <Stat label="Users" to="/users" state={users} icon={<Users />} color="indigo" hint={`${users.data.filter((u) => u.role === 'DRIVER').length} drivers`} />
        <Stat label="Reviews" to="/reviews" state={reviews} icon={<Star />} color="amber" hint={reviews.data.length ? `${avg.toFixed(1)} ★ average` : 'No rating yet'} />
        <Stat label="Complaints" to="/complaints" state={complaints} icon={<MessageSquareWarning />} color="rose" hint={`${openComplaints} to handle`} />
        <Stat label="Notifications" to="/notifications" state={notifications} icon={<Bell />} color="fuchsia" hint={`${notifications.data.filter((n) => !n.seen).length} unseen`} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-5">
        <Glass strong className="rounded-[30px] p-6 xl:col-span-3">
          <SectionTitle
            action={
              <Link to="/rides" className="text-sm font-medium text-sky-600 dark:text-sky-300 hover:text-sky-500 dark:hover:text-sky-200">
                See all
              </Link>
            }
          >
            Next departures
          </SectionTitle>
          {upcoming.length === 0 ? (
            <EmptyState icon={<Car />} title="No upcoming ride">
              {rides.error ? 'Ride service is unavailable.' : isAdmin ? 'Offer the first one from the Rides page.' : 'Check back later.'}
            </EmptyState>
          ) : (
            <ul className="flex flex-col gap-2">
              {upcoming.map((r) => {
                const d = driver(r.driverId)
                return (
                  <li key={r.id}>
                    <Link to={`/rides/${r.id}`} className="flex items-center gap-4 rounded-2xl px-3 py-3 transition hover:bg-ink/8">
                      <div className="flex flex-col items-center gap-1 self-stretch py-1">
                        <span className="size-2.5 rounded-full bg-sky-300 ring-4 ring-sky-300/20" />
                        <span className="w-px flex-1 bg-gradient-to-b from-sky-300/60 to-fuchsia-300/60" />
                        <span className="size-2.5 rounded-full bg-fuchsia-300 ring-4 ring-fuchsia-300/20" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-ink">{r.departure}</p>
                        <p className="truncate font-semibold text-ink">{r.destination}</p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-ink/55">
                          <Clock className="size-3.5" /> {formatDateTime(r.departureTime)}
                          {d && <> · {d.firstName}</>} · {r.availableSeats} seat{r.availableSeats === 1 ? '' : 's'}
                        </p>
                      </div>
                      <span className="rounded-full bg-ink/10 px-3 py-1.5 text-sm font-bold text-ink ring-1 ring-ink/15">{formatMoney(r.pricePerSeat)}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </Glass>

        <Glass strong className="relative rounded-[30px] p-6 xl:col-span-2">
          
          <SectionTitle
            action={
              <Link to="/notifications" className="text-sm font-medium text-sky-600 dark:text-sky-300 hover:text-sky-500 dark:hover:text-sky-200">
                All
              </Link>
            }
          >
            {me ? 'My notifications' : 'Latest notifications'}
            {unseen > 0 && <span className="ml-2 rounded-full bg-rose-500 px-2 py-0.5 text-xs font-bold text-white">{unseen} new</span>}
          </SectionTitle>
          {myNotifications.length === 0 ? (
            <EmptyState icon={<Bell />} title="You're all caught up">
              {notifications.error ? 'Notification service is unavailable.' : 'New rides and bookings will show up here.'}
            </EmptyState>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {myNotifications.map((n) => (
                <li key={n.id} className="flex gap-3 rounded-2xl bg-ink/6 p-3.5 ring-1 ring-inset ring-ink/10">
                  <IconChip size="sm" color={n.type === 'RIDE' ? 'sky' : n.type === 'BOOKING' ? 'violet' : n.type === 'PAYMENT' ? 'emerald' : n.type === 'SYSTEM' ? 'rose' : 'indigo'}>
                    {n.type === 'RIDE' ? <Car /> : n.type === 'BOOKING' ? <Ticket /> : n.type === 'PAYMENT' ? <CreditCard /> : <Bell />}
                  </IconChip>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`truncate text-sm font-semibold ${n.seen ? 'text-ink/60' : 'text-ink'}`}>{n.title}</span>
                      {!n.seen && <span className="size-2 shrink-0 rounded-full bg-sky-300" />}
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-sm text-ink/60">{n.message}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Glass>
      </div>

      {!isAdmin && (
        <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-ink/50">
          <StatusPill value="USER" /> You can book a seat from the Rides page. Creating payments or complaints needs the admin role.
        </p>
      )}
    </>
  )
}
