import { useMemo } from 'react'
import { useAuth } from '@/lib/auth'
import type { User } from './types'

/**
 * The user-service record of the signed-in Keycloak account. The backend has no link between the
 * two, so they are matched by email (chahine@uniride.tn in Keycloak <-> email in user-service).
 */
export function useMe(users: User[] | undefined): User | undefined {
  const { email } = useAuth()
  return useMemo(() => (email ? users?.find((u) => u.email.toLowerCase() === email.toLowerCase()) : undefined), [users, email])
}
