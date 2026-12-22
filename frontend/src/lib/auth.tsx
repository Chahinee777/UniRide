import Keycloak from 'keycloak-js'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

// Keycloak realm "UniRide" (keycloak/realm-export.json). The SPA uses the public client
// "uniride-frontend" (Authorization Code + PKCE). The services read roles from the client
// roles of "uniride-service" (resource_access.uniride-service.roles), so we read them there too.
const KEYCLOAK_URL = import.meta.env.VITE_KEYCLOAK_URL ?? 'http://localhost:8180'
const REALM = import.meta.env.VITE_KEYCLOAK_REALM ?? 'UniRide'
const CLIENT_ID = import.meta.env.VITE_KEYCLOAK_CLIENT_ID ?? 'uniride-frontend'
const ROLE_CLIENT = import.meta.env.VITE_ROLE_CLIENT_ID ?? 'uniride-service'

export const keycloak = new Keycloak({ url: KEYCLOAK_URL, realm: REALM, clientId: CLIENT_ID })

export type AppRole = 'user' | 'admin'

export interface AuthState {
  ready: boolean
  authenticated: boolean
  error: string | null
  username: string
  fullName: string
  email: string
  roles: AppRole[]
  isAdmin: boolean
  login: () => void
  logout: () => void
}

const AuthContext = createContext<AuthState | null>(null)

function readRoles(): AppRole[] {
  const access = keycloak.tokenParsed?.resource_access?.[ROLE_CLIENT]?.roles ?? []
  return access.filter((r): r is AppRole => r === 'user' || r === 'admin')
}

// keycloak-js must be initialised exactly once (StrictMode mounts effects twice in dev).
let initPromise: Promise<boolean> | null = null
function initOnce() {
  initPromise ??= keycloak.init({
    onLoad: 'check-sso',
    pkceMethod: 'S256',
    checkLoginIframe: false,
    silentCheckSsoRedirectUri: `${window.location.origin}/silent-check-sso.html`,
  })
  return initPromise
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [authenticated, setAuthenticated] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [, setTick] = useState(0)

  useEffect(() => {
    keycloak.onTokenExpired = () => {
      keycloak.updateToken(30).catch(() => keycloak.login())
    }
    keycloak.onAuthRefreshSuccess = () => setTick((t) => t + 1)
    keycloak.onAuthLogout = () => setAuthenticated(false)
    initOnce()
      .then((ok) => setAuthenticated(ok))
      .catch(() => setError(`Keycloak is unreachable at ${KEYCLOAK_URL} (realm ${REALM}).`))
      .finally(() => setReady(true))
  }, [])

  const t = keycloak.tokenParsed
  const roles = authenticated ? readRoles() : []
  const value: AuthState = {
    ready,
    authenticated,
    error,
    username: t?.preferred_username ?? '',
    fullName: [t?.given_name, t?.family_name].filter(Boolean).join(' ') || t?.preferred_username || '',
    email: t?.email ?? '',
    roles,
    isAdmin: roles.includes('admin'),
    login: () => keycloak.login(),
    logout: () => keycloak.logout({ redirectUri: window.location.origin }),
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}

/** A valid access token (refreshed when it expires in less than 30 s). */
export async function getToken(): Promise<string | undefined> {
  if (!keycloak.authenticated) return undefined
  try {
    await keycloak.updateToken(30)
  } catch {
    void keycloak.login()
  }
  return keycloak.token
}
