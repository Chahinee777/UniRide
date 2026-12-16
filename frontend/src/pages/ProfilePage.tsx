import { LogOut, ShieldCheck, UserRound } from 'lucide-react'
import { GlassButton } from '@/components/liquid-glass'
import { Glass, IconChip, PageHeader, SectionTitle, StatusPill } from '@/components/app/ui'
import { keycloak, useAuth } from '@/lib/auth'
import { formatDateTime } from '@/lib/format'
import { useList } from '@/lib/hooks'
import { useMe } from '@/lib/useMe'

export function ProfilePage() {
  const { username, fullName, email, roles, logout } = useAuth()
  const users = useList('users')
  const me = useMe(users.data)
  const exp = keycloak.tokenParsed?.exp ? new Date(keycloak.tokenParsed.exp * 1000).toISOString() : undefined

  return (
    <>
      <PageHeader
        icon={
          <IconChip color="fuchsia" size="lg">
            <UserRound />
          </IconChip>
        }
        title="Profile"
        subtitle="Your Keycloak account and its UniRide user record."
        actions={
          <GlassButton icon={<LogOut className="size-4" />} onClick={logout}>
            Sign out
          </GlassButton>
        }
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Glass strong className="rounded-[28px] p-6">
          <SectionTitle action={<ShieldCheck className="size-5 text-fuchsia-600 dark:text-fuchsia-300" />}>Keycloak · realm UniRide</SectionTitle>
          <dl className="grid grid-cols-[8rem_1fr] gap-y-3 text-sm">
            <dt className="text-ink/55">Username</dt>
            <dd className="text-ink">{username}</dd>
            <dt className="text-ink/55">Name</dt>
            <dd className="text-ink">{fullName || '—'}</dd>
            <dt className="text-ink/55">Email</dt>
            <dd className="text-ink">{email || '—'}</dd>
            <dt className="text-ink/55">Roles</dt>
            <dd className="flex gap-2">{roles.length ? roles.map((r) => <StatusPill key={r} value={r.toUpperCase()} />) : <span className="text-rose-600 dark:text-rose-300">none on uniride-service</span>}</dd>
            <dt className="text-ink/55">Token expires</dt>
            <dd className="text-ink">{formatDateTime(exp)}</dd>
          </dl>
        </Glass>
        <Glass strong className="rounded-[28px] p-6">
          <SectionTitle>user-service record</SectionTitle>
          {me ? (
            <dl className="grid grid-cols-[8rem_1fr] gap-y-3 text-sm">
              <dt className="text-ink/55">ID</dt>
              <dd className="text-ink">#{me.id}</dd>
              <dt className="text-ink/55">Name</dt>
              <dd className="text-ink">
                {me.firstName} {me.lastName}
              </dd>
              <dt className="text-ink/55">University</dt>
              <dd className="text-ink">{me.university || '—'}</dd>
              <dt className="text-ink/55">Phone</dt>
              <dd className="text-ink">{me.phone || '—'}</dd>
              <dt className="text-ink/55">Role</dt>
              <dd>
                <StatusPill value={me.role} />
              </dd>
              <dt className="text-ink/55">Member since</dt>
              <dd className="text-ink">{formatDateTime(me.createdAt)}</dd>
            </dl>
          ) : (
            <p className="text-sm text-ink/70">
              No user in user-service has the email <b>{email || '(none)'}</b>. Keycloak accounts and UniRide users are linked by email: an admin can create one on the Users page so bookings and reviews get prefilled with your id.
            </p>
          )}
        </Glass>
      </div>
    </>
  )
}
