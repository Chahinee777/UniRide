import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { GlassButton } from '@/components/liquid-glass'
import { GlassDialog, GlassDialogContent, GlassDialogDescription, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog'
import { GlassInput } from '@/components/liquid-glass/glass-input'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { toast } from '@/components/liquid-glass/glass-toast'
import { api } from '@/lib/api'
import { humanize, toInputDateTime } from '@/lib/format'
import { NUMERIC_SELECTS, emptyRecord, recordLabel, type Field, type ResourceDef } from '@/lib/resources'
import type { EntityMap, ResourceKey } from '@/lib/types'

export type RefLists = Partial<{ [K in ResourceKey]: EntityMap[K][] }>

interface Props {
  def: ResourceDef
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The record to edit; null to create. */
  record: Record<string, unknown> | null
  /** Initial values for a new record (e.g. a booking prefilled with the ride). */
  preset?: Record<string, unknown>
  refs: RefLists
  onSaved: () => void
}

function toForm(def: ResourceDef, record: Record<string, unknown> | null, preset?: Record<string, unknown>) {
  const base = { ...emptyRecord(def), ...(record ?? {}), ...(preset ?? {}) }
  for (const f of def.fields) {
    const v = base[f.name]
    if (f.kind === 'datetime') base[f.name] = toInputDateTime(v as string)
    else if (f.kind === 'boolean') base[f.name] = Boolean(v)
    else base[f.name] = v === null || v === undefined ? '' : String(v)
  }
  return base
}

function toBody(def: ResourceDef, form: Record<string, unknown>) {
  const body: Record<string, unknown> = {}
  for (const f of def.fields) {
    const v = form[f.name]
    if (f.kind === 'boolean') body[f.name] = Boolean(v)
    else if (v === '' || v === undefined) body[f.name] = null
    else if (f.kind === 'number' || f.kind === 'decimal' || f.kind === 'ref' || NUMERIC_SELECTS.has(f.name)) body[f.name] = Number(v)
    else body[f.name] = v
  }
  return body
}

export function RecordDialog({ def, open, onOpenChange, record, preset, refs, onSaved }: Props) {
  const [form, setForm] = useState<Record<string, unknown>>(() => toForm(def, record, preset))
  const [saving, setSaving] = useState(false)
  const [missing, setMissing] = useState<string | null>(null)
  const editing = record?.id !== undefined && record?.id !== null

  // Reset the form each time the dialog opens (only then: the parent may pass a new `preset` object on every render).
  useEffect(() => {
    if (open) {
      setForm(toForm(def, record, preset))
      setMissing(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, record])

  const set = (name: string, value: unknown) => setForm((f) => ({ ...f, [name]: value }))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    // GlassSelect has no native `required`: check required selects here.
    const empty = def.fields.find((f) => f.required && (f.kind === 'select' || f.kind === 'ref') && (form[f.name] === '' || form[f.name] == null))
    if (empty) {
      setMissing(`${empty.label} is required.`)
      return
    }
    setSaving(true)
    try {
      // the preset also holds values that the form does not show, e.g. the passenger of MY_BOOKING
      const body = { ...(editing ? {} : preset), ...toBody(def, form) } as never
      const client = api[def.key]
      if (editing) await client.update(record!.id as number, body)
      else await client.create(body)
      toast.success(editing ? `${humanize(def.singular)} #${record!.id} updated` : `${humanize(def.singular)} created`)
      onOpenChange(false)
      onSaved()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : String(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <GlassDialog open={open} onOpenChange={(next) => onOpenChange(next)}>
      <GlassDialogContent className="w-[min(32rem,calc(100vw-2rem))]! max-w-none!">
        <GlassDialogTitle>{editing ? `Edit ${def.singular} #${record!.id}` : `New ${def.singular}`}</GlassDialogTitle>
        <GlassDialogDescription>
          {editing ? 'PUT' : 'POST'} /api/{def.key}
          {editing ? `/${record!.id}` : ''} · {def.service}
        </GlassDialogDescription>
        <form onSubmit={submit} className="mt-2 flex min-h-0 flex-col gap-4">
          <div className="-mx-3 flex max-h-[60dvh] flex-col gap-4 overflow-x-hidden overflow-y-auto px-3 py-2 [scrollbar-width:none]">
            {def.fields.map((f) => (
              <FieldInput key={f.name} field={f} value={form[f.name]} onChange={(v) => set(f.name, v)} refs={refs} />
            ))}
          </div>
          {missing && <p className="text-sm text-rose-600 dark:text-rose-300">{missing}</p>}
          <div className="flex justify-end gap-2">
            <GlassButton type="button" onClick={() => onOpenChange(false)}>
              Cancel
            </GlassButton>
            <GlassButton type="submit" material="tinted" className="bg-sky-500 text-white" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Create'}
            </GlassButton>
          </div>
        </form>
      </GlassDialogContent>
    </GlassDialog>
  )
}

function FieldInput({ field: f, value, onChange, refs }: { field: Field; value: unknown; onChange: (v: unknown) => void; refs: RefLists }) {
  const label = (
    <span className="text-sm font-medium text-neutral-900 dark:text-white">
      {f.label}
      {f.required && <span className="text-rose-500"> *</span>}
    </span>
  )

  const refOptions = useMemo(() => {
    if (f.kind !== 'ref' || !f.ref) return null
    const list = (refs[f.ref] ?? []) as EntityMap[ResourceKey][]
    if (!list.length) return null
    const opts = list.map((r) => ({ value: String(r.id), label: `#${r.id} · ${recordLabel(f.ref!, r as never)}` }))
    if (!f.required) opts.unshift({ value: '', label: 'None' })
    return opts
  }, [f, refs])

  if (f.kind === 'select' || (f.kind === 'ref' && refOptions)) {
    const options = refOptions ?? (f.options ?? []).map((o) => ({ value: o, label: f.name === 'rating' ? `${'★'.repeat(Number(o))} (${o})` : humanize(o) }))
    return (
      <GlassSelect
        label={label}
        options={options}
        value={String(value ?? '') || null}
        placeholder={`Choose ${f.label.toLowerCase()}`}
        onValueChange={(v) => onChange(v ?? '')}
        className="w-full!"
      />
    )
  }

  if (f.kind === 'boolean') {
    return (
      <label className="flex items-center justify-between gap-3">
        {label}
        <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="size-5 accent-sky-500" />
      </label>
    )
  }

  if (f.kind === 'textarea') {
    return (
      <label className="flex flex-col gap-2">
        {label}
        <textarea
          value={String(value ?? '')}
          required={f.required}
          rows={3}
          onChange={(e) => onChange(e.target.value)}
          className="rounded-2xl border border-black/10 bg-white/60 px-4 py-3 text-[15px] text-neutral-900 outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] dark:border-ink/15 dark:bg-ink/10 dark:text-white"
        />
      </label>
    )
  }

  const type = f.kind === 'email' ? 'email' : f.kind === 'datetime' ? 'datetime-local' : f.kind === 'number' || f.kind === 'decimal' || f.kind === 'ref' ? 'number' : 'text'
  return (
    <label className="flex flex-col gap-2">
      {label}
      <GlassInput
        className="w-full"
        type={type}
        value={String(value ?? '')}
        onValueChange={(v) => onChange(v)}
        required={f.required}
        min={f.min}
        max={f.max}
        step={f.kind === 'decimal' ? '0.01' : f.kind === 'number' || f.kind === 'ref' ? '1' : undefined}
        placeholder={f.kind === 'ref' ? `${f.ref} id` : undefined}
        clearable={f.kind !== 'datetime'}
      />
    </label>
  )
}
