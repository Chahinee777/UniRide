import { getToken } from '@/lib/auth'
import type { EntityMap, ResourceKey } from './types'

// Every call goes through the API Gateway (/api/** is proxied to http://localhost:8080 by Vite).
// Set VITE_API_URL to call the gateway directly (it then needs CORS for this origin).
const API_URL = import.meta.env.VITE_API_URL ?? ''

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

function explain(status: number, body: string): string {
  if (status === 401) return 'Not authenticated (401): your session expired, sign in again.'
  try {
    const json = JSON.parse(body)
    // Problem Details: "detail" is the reason given by the service, e.g. "Not enough seats: 1 left on ride 3"
    if (json.detail) return `${json.detail} (${status})`
    if (status === 404) return 'Not found (404).'
    if (status === 503 || status === 502) return `Service unavailable (${status}): is the microservice registered in Eureka?`
    if (json.error) return `${json.error} (${status})`
  } catch {
    /* not JSON */
  }
  if (status === 403) return 'Forbidden (403): this action needs the admin role.'
  if (status === 404) return 'Not found (404).'
  if (status === 503 || status === 502) return `Service unavailable (${status}): is the microservice registered in Eureka?`
  return body ? `${body.slice(0, 200)} (${status})` : `Request failed (${status})`
}

// Whether the gateway itself answers. A dead gateway behind the Vite proxy shows up as a 5xx with
// an empty body (Spring always sends a JSON body), or as a network error when calling it directly.
let gatewayDown = false
const listeners = new Set<(down: boolean) => void>()
function setGatewayDown(down: boolean) {
  if (down === gatewayDown) return
  gatewayDown = down
  listeners.forEach((l) => l(down))
}
export const gatewayStatus = {
  get: () => gatewayDown,
  subscribe: (l: (down: boolean) => void) => {
    listeners.add(l)
    return () => void listeners.delete(l)
  },
}

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getToken()
  let res: Response
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        Accept: 'application/json',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init.headers,
      },
    })
  } catch {
    setGatewayDown(true)
    throw new ApiError(0, 'Cannot reach the API Gateway (http://localhost:8080). Is it running?')
  }
  if (!res.ok) {
    const body = await res.text()
    if (res.status >= 500 && res.status !== 503 && !body.trim()) {
      setGatewayDown(true)
      throw new ApiError(0, 'The API Gateway (localhost:8080) is not answering.')
    }
    setGatewayDown(false)
    throw new ApiError(res.status, explain(res.status, body))
  }
  setGatewayDown(false)
  if (res.status === 204) return undefined as T
  const text = await res.text()
  return (text ? JSON.parse(text) : undefined) as T
}

/** The same five CRUD endpoints exist on every service: GET list, GET one, POST, PUT, DELETE. */
export function resource<K extends ResourceKey>(key: K) {
  type T = EntityMap[K]
  const base = `/api/${key}`
  return {
    list: () => request<T[]>(base),
    get: (id: number) => request<T>(`${base}/${id}`),
    create: (body: T) => request<T>(base, { method: 'POST', body: JSON.stringify(body) }),
    update: (id: number, body: T) => request<T>(`${base}/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    remove: (id: number) => request<void>(`${base}/${id}`, { method: 'DELETE' }),
  }
}

export const api = {
  users: resource('users'),
  rides: resource('rides'),
  bookings: resource('bookings'),
  payments: resource('payments'),
  notifications: resource('notifications'),
  reviews: resource('reviews'),
  complaints: resource('complaints'),
}

/** MS8 chatbot-service, POST /api/chat: the question plus the last messages of the conversation. */
export interface ChatTurn {
  role: 'user' | 'assistant'
  content: string
}
export const askChatbot = (message: string, history: ChatTurn[]) =>
  request<{ answer: string }>('/api/chat', { method: 'POST', body: JSON.stringify({ message, history }) })
