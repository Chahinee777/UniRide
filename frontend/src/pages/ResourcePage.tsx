import { useMemo, useState } from 'react'
import { Pencil, Plus, RefreshCw, Search, Trash2 } from 'lucide-react'
import { GlassButton, GlassTabs } from '@/components/liquid-glass'
import { GlassInput } from '@/components/liquid-glass/glass-input'
import { toast } from '@/components/liquid-glass/glass-toast'
import { ConfirmDelete } from '@/components/app/ConfirmDelete'
import { RESOURCE_LOOK } from '@/components/app/icons'
import { RecordDialog } from '@/components/app/RecordDialog'
import { EmptyState, ErrorBanner, Glass, IconChip, PageHeader, ReadOnlyNote, Spinner, Stars, StatusPill } from '@/components/app/ui'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { formatDateTime, formatMoney, humanize } from '@/lib/format'
import { useList } from '@/lib/hooks'
import { RESOURCES, recordLabel, type Field, type RefLists } from '@/lib/resources'
import { useRefs } from '@/lib/useRefs'
import type { EntityMap, ResourceKey } from '@/lib/types'

type Row = Record<string, unknown> & { id?: number }

const PILL_FIELDS = new Set(['status', 'role', 'type', 'method'])

function renderCell(f: Field, row: Row, refs: RefLists) {
  const v = row[f.name]
  if (v === null || v === undefined || v === '') return <span className="text-ink/30">—</span>
  switch (f.kind) {
    case 'select':
      return f.name === 'rating' ? <Stars value={Number(v)} /> : PILL_FIELDS.has(f.name) ? <StatusPill value={String(v)} /> : humanize(String(v))
    case 'datetime':
      return formatDateTime(String(v))
    case 'decimal':
      return <span className="font-semibold text-ink">{formatMoney(v as number)}</span>
    case 'boolean':
      return v ? <span className="text-emerald-600 dark:text-emerald-300">Yes</span> : <span className="text-ink/50">No</span>
    case 'ref': {
      const list = (refs[f.ref!] ?? []) as EntityMap[ResourceKey][]
      const hit = list.find((r) => r.id === v)
      return hit ? (
        <span className="text-ink">
          {recordLabel(f.ref!, hit as never, refs)} <span className="text-ink/40">#{String(v)}</span>
        </span>
      ) : (
        <span className="text-ink/70">#{String(v)}</span>
      )
    }
    case 'textarea':
      return <span className="line-clamp-2 block max-w-72 min-w-48 whitespace-normal text-ink/75">{String(v)}</span>
    case 'email':
      return <span className="text-sky-700 dark:text-sky-200">{String(v)}</span>
    default:
      return <span className="text-ink">{String(v)}</span>
  }
}

export function ResourcePage({ resource }: { resource: ResourceKey }) {
  const def = RESOURCES[resource]
  const look = RESOURCE_LOOK[resource]
  const { isAdmin } = useAuth()
  const { data, loading, error, reload } = useList(resource)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<Row | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  // The booking form also needs the bookings themselves, to show the seats left on each ride.
  const refs = useRefs(def, resource === 'bookings' ? ['bookings'] : [], formOpen)
  const [deleting, setDeleting] = useState<Row | null>(null)

  // The first enum among status/role/type becomes a filter bar with counts.
  const facet = def.fields.find((f) => f.kind === 'select' && PILL_FIELDS.has(f.name) && f.name !== 'method')
  const [facetValue, setFacetValue] = useState('ALL')

  const columns = def.fields.filter((f) => f.column)
  const all = data as unknown as Row[]
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return [...all]
      .sort((a, b) => (b.id ?? 0) - (a.id ?? 0))
      .filter((r) => !facet || facetValue === 'ALL' || r[facet.name] === facetValue)
      .filter((r) => !q || JSON.stringify(r).toLowerCase().includes(q))
  }, [all, query, facet, facetValue])

  const hasCreated = all.some((r) => 'createdAt' in r)

  return (
    <>
      <PageHeader
        icon={
          <IconChip color={look.color} size="lg">
            {look.icon}
          </IconChip>
        }
        title={def.title}
        subtitle={
          <>
            {def.description} <span className="text-ink/40">· {def.service}</span>
          </>
        }
        actions={
          isAdmin && (
            <GlassButton
              size="lg"
              material="tinted"
              className="bg-sky-500 text-white"
              icon={<Plus className="size-5" />}
              iconPosition="start"
              onClick={() => {
                setEditing(null)
                setFormOpen(true)
              }}
            >
              New {def.singular}
            </GlassButton>
          )
        }
      />
      {!isAdmin && <ReadOnlyNote />}
      {error && !error.includes('Gateway') && <ErrorBanner message={error} onRetry={() => void reload()} />}

      <div className="mb-5 flex flex-wrap items-center gap-3">
        {facet && (
          <GlassTabs
            aria-label={`Filter by ${facet.label.toLowerCase()}`}
            value={facetValue}
            onValueChange={setFacetValue}
            highlightClassName="bg-white dark:bg-white/20"
            options={[
              { value: 'ALL', label: `All ${all.length}` },
              ...(facet.options ?? []).map((o) => ({ value: o, label: `${humanize(o)} ${all.filter((r) => r[facet.name] === o).length}` })),
            ]}
          />
        )}
        <div className="ml-auto flex items-center gap-2">
          <GlassInput type="search" placeholder={`Search ${def.title.toLowerCase()}`} value={query} onValueChange={(v) => setQuery(v)} className="w-64" start={<Search />} aria-label="Search" />
          <GlassButton aria-label="Refresh" icon={<RefreshCw className="size-4" />} onClick={() => void reload()} />
        </div>
      </div>

      <Glass strong className="overflow-hidden rounded-[28px] p-0!">
        {loading && !data.length ? (
          <Spinner label={`Loading ${def.title.toLowerCase()}…`} />
        ) : rows.length === 0 ? (
          <EmptyState icon={look.icon} title={query || facetValue !== 'ALL' ? 'Nothing matches' : `No ${def.title.toLowerCase()} yet`}>
            {error ? `${def.service} did not answer.` : query || facetValue !== 'ALL' ? 'Try another search or filter.' : isAdmin ? `Create the first ${def.singular} with the button above.` : undefined}
          </EmptyState>
        ) : (
          <div className="overflow-x-auto overflow-y-hidden">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-[11px] uppercase tracking-wider text-ink/45">
                  <th className="px-6 pt-5 pb-3 font-semibold">ID</th>
                  {columns.map((c) => (
                    <th key={c.name} className="px-4 pt-5 pb-3 font-semibold whitespace-nowrap">
                      {c.label}
                    </th>
                  ))}
                  {hasCreated && <th className="px-4 pt-5 pb-3 font-semibold">Created</th>}
                  {isAdmin && <th className="px-6 pt-5 pb-3" />}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="group border-t border-ink/8 transition-colors hover:bg-ink/6">
                    <td className="px-6 py-3.5">
                      <span className="rounded-lg bg-ink/10 px-2 py-1 font-mono text-xs text-ink/70">#{row.id}</span>
                    </td>
                    {columns.map((c) => (
                      <td key={c.name} className="px-4 py-3.5 whitespace-nowrap text-ink/85">
                        {renderCell(c, row, refs)}
                      </td>
                    ))}
                    {hasCreated && <td className="px-4 py-3.5 whitespace-nowrap text-ink/50">{formatDateTime(row.createdAt as string)}</td>}
                    {isAdmin && (
                      <td className="px-6 py-3.5">
                        <div className="flex justify-end gap-2 opacity-70 transition-opacity group-hover:opacity-100">
                          <GlassButton
                            size="sm"
                            aria-label={`Edit ${def.singular} ${row.id}`}
                            icon={<Pencil className="size-3.5" />}
                            onClick={() => {
                              setEditing(row)
                              setFormOpen(true)
                            }}
                          />
                          <GlassButton size="sm" aria-label={`Delete ${def.singular} ${row.id}`} className="text-rose-600 dark:text-rose-300" icon={<Trash2 className="size-3.5" />} onClick={() => setDeleting(row)} />
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Glass>

      <RecordDialog def={def} open={formOpen} onOpenChange={setFormOpen} record={editing} refs={refs} onSaved={() => void reload()} />
      <ConfirmDelete
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete ${def.singular} #${deleting?.id ?? ''}?`}
        description={`DELETE /api/${def.key}/${deleting?.id ?? ''}. This cannot be undone.`}
        onConfirm={async () => {
          try {
            await api[resource].remove(deleting!.id!)
            toast.success(`${humanize(def.singular)} #${deleting!.id} deleted`)
            void reload()
          } catch (e) {
            toast.error(e instanceof Error ? e.message : String(e))
          }
        }}
      />
    </>
  )
}
