import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { api, gatewayStatus } from './api'
import type { EntityMap, ResourceKey } from './types'

export interface ListState<T> {
  data: T[]
  loading: boolean
  error: string | null
  reload: () => Promise<void>
}

/** GET /api/{key} through the gateway, with loading and error state. */
export function useList<K extends ResourceKey>(key: K, enabled = true): ListState<EntityMap[K]> {
  const [data, setData] = useState<EntityMap[K][]>([])
  const [loading, setLoading] = useState(enabled)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    setLoading(true)
    try {
      const list = (await api[key].list()) as EntityMap[K][]
      setData(list ?? [])
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setLoading(false)
    }
  }, [key])

  useEffect(() => {
    if (enabled) void reload()
  }, [enabled, reload])

  return { data, loading, error, reload }
}

/** True while the API Gateway does not answer at all (stack not started). */
export function useGatewayDown(): boolean {
  return useSyncExternalStore(gatewayStatus.subscribe, gatewayStatus.get)
}
