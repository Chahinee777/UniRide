import { Car, CreditCard, LogIn, ShieldCheck, Star } from 'lucide-react'
import { GlassButton } from '@/components/liquid-glass'
import { Logo } from '@/components/app/Layout'
import { Glass, IconChip } from '@/components/app/ui'
import { useAuth } from '@/lib/auth'
import { ThemeToggle } from '@/lib/theme'

const FEATURES = [
  { icon: <Car />, color: 'sky' as const, title: 'Find a ride', text: 'Trips to campus offered by other students.' },
  { icon: <CreditCard />, color: 'emerald' as const, title: 'Share the cost', text: 'Pay per seat, by card, cash or wallet.' },
  { icon: <Star />, color: 'amber' as const, title: 'Rate drivers', text: 'Reviews keep every ride friendly.' },
]

export function LoginPage() {
  const { login, error } = useAuth()
  return (
    <div className="relative flex min-h-dvh items-center justify-center p-6">
      <ThemeToggle className="absolute top-5 right-5" />
      <div className="grid w-full max-w-5xl items-center gap-10 lg:grid-cols-2">
        <div className="hidden lg:block">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="text-2xl font-bold tracking-tight text-ink">UniRide</span>
          </div>
          <h1 className="mt-8 text-5xl leading-[1.05] font-extrabold tracking-tight text-ink">
            Your ride to campus,{' '}
            <span className="bg-gradient-to-r from-sky-600 via-fuchsia-600 to-amber-500 dark:from-sky-300 dark:via-fuchsia-300 dark:to-amber-200 bg-clip-text text-transparent">shared.</span>
          </h1>
          <p className="mt-4 max-w-md text-lg text-ink/65">University carpooling: book a seat, split the cost, and get there together.</p>
          <ul className="mt-10 flex flex-col gap-3">
            {FEATURES.map((f) => (
              <li key={f.title}>
                <Glass className="flex items-center gap-4 rounded-3xl p-4">
                  <IconChip color={f.color}>{f.icon}</IconChip>
                  <div>
                    <p className="font-semibold text-ink">{f.title}</p>
                    <p className="text-sm text-ink/60">{f.text}</p>
                  </div>
                </Glass>
              </li>
            ))}
          </ul>
        </div>

        <Glass strong className="mx-auto w-full max-w-md rounded-[36px] p-8 md:p-10">
          <div className="flex flex-col items-center text-center">
            <div className="lg:hidden">
              <Logo />
            </div>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-ink lg:mt-0">Welcome back</h2>
            <p className="mt-2 text-ink/60">Sign in with your university account.</p>
          </div>
          {error ? (
            <p role="alert" className="mt-8 rounded-2xl bg-rose-500/15 px-4 py-3 text-sm text-rose-800 dark:text-rose-100 ring-1 ring-inset ring-rose-300/25">
              {error} Start it with <code className="rounded bg-ink/10 px-1">docker compose up -d keycloak</code>.
            </p>
          ) : (
            <GlassButton size="xl" material="tinted" className="mt-8 w-full bg-sky-500 text-white" icon={<LogIn className="size-5" />} onClick={login}>
              Sign in with Keycloak
            </GlassButton>
          )}
          <div className="mt-8 flex items-center gap-2 text-xs font-semibold tracking-wider text-ink/40 uppercase">
            <span className="h-px flex-1 bg-ink/10" /> Demo accounts <span className="h-px flex-1 bg-ink/10" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-2xl bg-ink/6 p-3 ring-1 ring-inset ring-ink/10">
              <p className="flex items-center gap-1.5 font-semibold text-ink">
                <ShieldCheck className="size-4 text-fuchsia-600 dark:text-fuchsia-300" /> Admin
              </p>
              <p className="mt-1 font-mono text-xs text-ink/60">admin / admin123</p>
            </div>
            <div className="rounded-2xl bg-ink/6 p-3 ring-1 ring-inset ring-ink/10">
              <p className="flex items-center gap-1.5 font-semibold text-ink">
                <Car className="size-4 text-sky-600 dark:text-sky-300" /> User
              </p>
              <p className="mt-1 font-mono text-xs text-ink/60">chahine / chahine123</p>
            </div>
          </div>
          <p className="mt-6 text-center text-xs text-ink/50">Version {import.meta.env.VITE_APP_VERSION ?? 'dev'}</p>
        </Glass>
      </div>
    </div>
  )
}
