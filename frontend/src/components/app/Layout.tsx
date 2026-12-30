import { Bell, Car, CreditCard, LayoutDashboard, LogOut, MessageSquareWarning, Star, Ticket, UserRound, Users } from 'lucide-react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { GlassButton, GlassTabs } from '@/components/liquid-glass'
import { useAuth } from '@/lib/auth'
import { useGatewayDown } from '@/lib/hooks'
import { ThemeToggle } from '@/lib/theme'
import { ChatWidget } from './ChatWidget'
import { GatewayDown, Glass } from './ui'

const NAV = [
  { value: '/', label: 'Dashboard', icon: <LayoutDashboard className="size-[18px]" /> },
  { value: '/rides', label: 'Rides', icon: <Car className="size-[18px]" /> },
  { value: '/bookings', label: 'Bookings', icon: <Ticket className="size-[18px]" /> },
  { value: '/payments', label: 'Payments', icon: <CreditCard className="size-[18px]" /> },
  { value: '/reviews', label: 'Reviews', icon: <Star className="size-[18px]" /> },
  { value: '/complaints', label: 'Complaints', icon: <MessageSquareWarning className="size-[18px]" /> },
  { value: '/notifications', label: 'Notifications', icon: <Bell className="size-[18px]" /> },
  { value: '/users', label: 'Users', icon: <Users className="size-[18px]" /> },
  { value: '/profile', label: 'Profile', icon: <UserRound className="size-[18px]" /> },
]

export function Logo() {
  return (
    <div className="relative flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-indigo-500 to-fuchsia-500 shadow-lg shadow-indigo-500/40">
      <Car className="size-6 text-white" strokeWidth={2.2} />
    </div>
  )
}

export function Layout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { fullName, username, isAdmin, logout } = useAuth()
  const gatewayDown = useGatewayDown()
  const current = NAV.filter((n) => n.value !== '/').find((n) => pathname.startsWith(n.value))?.value ?? '/'
  const initials = (fullName || username).split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="flex min-h-dvh w-full flex-col gap-6 p-4 lg:flex-row lg:p-6">
      <aside className="lg:sticky lg:top-6 lg:h-[calc(100dvh-3rem)] lg:w-64 lg:shrink-0">
        <Glass className="flex h-full flex-col gap-6 rounded-[32px] p-4">
          <div className="flex items-center gap-3 px-1 pt-1">
            <Logo />
            <div>
              <p className="text-lg font-bold leading-tight tracking-tight text-ink">UniRide</p>
              <p className="text-xs text-ink/55">Campus carpooling</p>
            </div>
          </div>
          <nav className="-mx-1 overflow-x-auto px-1 lg:overflow-visible">
            <GlassTabs
              aria-label="Navigation"
              orientation="vertical"
              size="lg"
              value={current}
              onValueChange={(v) => navigate(v)}
              options={NAV}
              highlightClassName="bg-white dark:bg-white/20"
              className="hidden w-full bg-ink/5! lg:flex [&_button]:justify-start [&_button]:gap-3 [&_button]:px-4"
            />
            <ThemeToggle className="mb-3 lg:hidden" />
            <GlassTabs aria-label="Navigation" value={current} onValueChange={(v) => navigate(v)} options={NAV} highlightClassName="bg-white dark:bg-white/20" className="lg:hidden" size="sm" />
          </nav>
          <div className="mt-auto hidden flex-col gap-3 lg:flex">
            <ThemeToggle className="w-full justify-between" />
            <div className="flex items-center gap-3 rounded-2xl bg-ink/5 p-3 ring-1 ring-ink/10">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-400 to-indigo-500 text-sm font-bold text-white">{initials}</span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{fullName || username}</p>
                <p className="text-xs text-ink/55">{isAdmin ? 'Admin · full access' : 'User · read only'}</p>
              </div>
            </div>
            <GlassButton size="md" onClick={logout} className="w-full" icon={<LogOut className="size-4" />}>
              Sign out
            </GlassButton>
          </div>
        </Glass>
      </aside>
      <main className="min-w-0 flex-1 pb-10 lg:pt-2">
        {gatewayDown && <GatewayDown onRetry={() => window.location.reload()} />}
        <Outlet />
      </main>
      <ChatWidget />
    </div>
  )
}
