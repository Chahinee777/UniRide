import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { GlassButton } from '@/components/liquid-glass'
import { GlassDialog, GlassDialogContent, GlassDialogDescription, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog'
import { GlassInput } from '@/components/liquid-glass/glass-input'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { toast } from '@/components/liquid-glass/glass-toast'
import { api } from '@/lib/api'
import { humanize, toInputDateTime } from '@/lib/format'
import { NUMERIC_SELECTS, RESOURCES, emptyRecord, refOptions, type Field, type RefLists, type ResourceDef } from '@/lib/resources'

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
            {def.fields.map((f) =>
              f.kind === 'ref' ? (
                <RefSelect key={f.name} def={def} field={f} value={form[f.name]} saved={record?.[f.name]} onChange={(v) => set(f.name, v)} refs={refs} />
              ) : (
                <FieldInput key={f.name} field={f} value={form[f.name]} onChange={(v) => set(f.name, v)} />
              ),
            )}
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

function FieldLabel({ field: f }: { field: Field }) {
  return (
    <span className="text-sm font-medium text-neutral-900 dark:text-white">
      {f.label}
      {f.required && <span className="text-rose-500"> *</span>}
    </span>
  )
}

/** A field that points to another record: always a list of real records, never an id to type. */
function RefSelect({ def, field: f, value, saved, onChange, refs }: { def: ResourceDef; field: Field; value: unknown; saved: unknown; onChange: (v: unknown) => void; refs: RefLists }) {
  const options = useMemo(() => refOptions(def, f, refs, saved), [def, f, refs, saved])
  const target = RESOURCES[f.ref!]
  const what = f.refRole ? `${f.refRole.toLowerCase()}s` : def.key === 'bookings' && f.ref === 'rides' ? 'open rides' : target.title.toLowerCase()
  const list = refs[f.ref!]
  const state = list === undefined ? 'loading' : list === null ? 'failed' : options.length === 0 ? 'empty' : 'ready'
  const placeholder = {
    loading: `Loading ${what}…`,
    failed: `Could not load the ${what}`,
    empty: `No ${what} yet`,
    ready: `Choose ${f.label.replace(' (optional)', '').toLowerCase()}`,
  }[state]

  return (
    <div className="flex flex-col gap-1.5">
      <GlassSelect
        label={<FieldLabel field={f} />}
        options={f.required ? options : [{ value: '', label: 'None' }, ...options]}
        value={state === 'ready' ? String(value ?? '') || null : null}
        placeholder={placeholder}
        disabled={state !== 'ready'}
        onValueChange={(v) => onChange(v ?? '')}
        className="w-full!"
      />
      {state === 'failed' && <p className="px-1 text-xs text-rose-600 dark:text-rose-300">{target.service} did not answer. Close this window and open it again to retry.</p>}
      {state === 'empty' && f.required && (
        <p className="px-1 text-xs text-neutral-600 dark:text-white/70">
          Create one first in{' '}
          <Link to={`/${f.ref}`} className="font-semibold text-sky-700 underline dark:text-sky-300">
            {target.title}
          </Link>
          {f.refRole && ` (a user with the role ${humanize(f.refRole)})`}.
        </p>
      )}
    </div>
  )
}

function FieldInput({ field: f, value, onChange }: { field: Field; value: unknown; onChange: (v: unknown) => void }) {
  const label = <FieldLabel field={f} />

  if (f.kind === 'select') {
    const options = (f.options ?? []).map((o) => ({ value: o, label: f.name === 'rating' ? `${'★'.repeat(Number(o))} (${o})` : humanize(o) }))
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

  const type = f.kind === 'email' ? 'email' : f.kind === 'datetime' ? 'datetime-local' : f.kind === 'number' || f.kind === 'decimal' ? 'number' : 'text'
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
        step={f.kind === 'decimal' ? '0.01' : f.kind === 'number' ? '1' : undefined}
        clearable={f.kind !== 'datetime'}
      />
    </label>
  )
}
