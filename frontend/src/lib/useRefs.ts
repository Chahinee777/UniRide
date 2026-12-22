import { useEffect, useState } from 'react'
import { api } from './api'
import type { ResourceDef } from './resources'
import type { RefLists } from '@/components/app/RecordDialog'
import type { ResourceKey } from './types'

/** Loads the lists that a resource's id fields point to (users, rides, bookings), to show names instead of ids. */
export function useRefs(def: ResourceDef, extra: ResourceKey[] = []): RefLists {
  const [refs, setRefs] = useState<RefLists>({})
  const keys = [...new Set([...def.fields.filter((f) => f.ref).map((f) => f.ref!), ...extra])].sort((a, b) => a.localeCompare(b)).join(',')

  useEffect(() => {
    let alive = true
    const wanted = keys ? (keys.split(',') as ResourceKey[]) : []
    void Promise.all(wanted.map((k) => api[k].list().then((list) => [k, list] as const).catch(() => [k, []] as const))).then((pairs) => {
      if (alive) setRefs(Object.fromEntries(pairs) as RefLists)
    })
    return () => {
      alive = false
    }
  }, [keys])

  return refs
}
