import { useEffect, useState } from 'react'
import { api } from './api'
import type { RefLists, ResourceDef } from './resources'
import type { ResourceKey } from './types'

/**
 * Loads the lists that a resource's id fields point to (users, rides, bookings), to show names instead of ids.
 * Pass the form's open state as `formOpen` to load them again each time it opens or closes.
 */
export function useRefs(def: ResourceDef, extra: ResourceKey[] = [], formOpen = false): RefLists {
  const [refs, setRefs] = useState<RefLists>({})
  const needed = new Set<ResourceKey>([...def.fields.filter((f) => f.ref).map((f) => f.ref!), ...extra])
  if (needed.has('bookings')) needed.add('rides').add('users') // a booking is shown as "passenger · ride"
  const keys = [...needed].sort().join(',')

  useEffect(() => {
    let alive = true
    const wanted = keys ? (keys.split(',') as ResourceKey[]) : []
    Promise.all(wanted.map((k) => api[k].list().then((list) => [k, list] as const).catch(() => [k, null] as const))).then((pairs) => {
      // a list that fails to reload keeps its previous content
      if (alive) setRefs((old) => Object.fromEntries(pairs.map(([k, list]) => [k, list ?? old[k] ?? null])) as RefLists)
    })
    return () => {
      alive = false
    }
  }, [keys, formOpen])

  return refs
}
