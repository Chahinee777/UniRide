import { formatShortDateTime } from './format'
import type { Booking, EntityMap, ResourceKey, Ride, User } from './types'

export type FieldKind = 'text' | 'email' | 'number' | 'decimal' | 'datetime' | 'select' | 'textarea' | 'boolean' | 'ref'

/** Lists loaded for the reference fields: missing = still loading, null = the service did not answer. */
export type RefLists = Partial<{ [K in ResourceKey]: EntityMap[K][] | null }>

export interface Field {
  name: string
  label: string
  kind: FieldKind
  required?: boolean
  options?: string[]
  /** For `ref`: the resource the id points to (a select filled from that service). */
  ref?: ResourceKey
  /** For a `ref` to users: only list the users who have this role. */
  refRole?: User['role']
  min?: number
  max?: number
  /** Shown as a column in the table. */
  column?: boolean
  default?: unknown
}

export interface ResourceDef {
  key: ResourceKey
  title: string
  singular: string
  service: string
  description: string
  fields: Field[]
}

// One definition per microservice, built from the entity's validation annotations
// (@NotNull/@NotBlank = required, @Min/@Max, enums).
export const RESOURCES: Record<ResourceKey, ResourceDef> = {
  users: {
    key: 'users',
    title: 'Users',
    singular: 'user',
    service: 'user-service · MS1',
    description: 'Students, drivers and admins of the platform.',
    fields: [
      { name: 'firstName', label: 'First name', kind: 'text', required: true, column: true },
      { name: 'lastName', label: 'Last name', kind: 'text', required: true, column: true },
      { name: 'email', label: 'Email', kind: 'email', required: true, column: true },
      { name: 'phone', label: 'Phone', kind: 'text' },
      { name: 'university', label: 'University', kind: 'text', column: true },
      { name: 'role', label: 'Role', kind: 'select', options: ['STUDENT', 'DRIVER', 'ADMIN'], required: true, column: true, default: 'STUDENT' },
    ],
  },
  rides: {
    key: 'rides',
    title: 'Rides',
    singular: 'ride',
    service: 'ride-service · MS2',
    description: 'Trips offered by drivers. Creating one publishes a message on rideQueue.',
    fields: [
      { name: 'driverId', label: 'Driver', kind: 'ref', ref: 'users', refRole: 'DRIVER', required: true, column: true },
      { name: 'departure', label: 'Departure', kind: 'text', required: true, column: true },
      { name: 'destination', label: 'Destination', kind: 'text', required: true, column: true },
      { name: 'departureTime', label: 'Departure time', kind: 'datetime', required: true, column: true },
      { name: 'availableSeats', label: 'Available seats', kind: 'number', required: true, min: 0, column: true, default: 3 },
      { name: 'pricePerSeat', label: 'Price per seat (TND)', kind: 'decimal', required: true, min: 0, column: true },
      { name: 'vehicleModel', label: 'Vehicle model', kind: 'text' },
      { name: 'vehiclePlate', label: 'Vehicle plate', kind: 'text' },
      { name: 'status', label: 'Status', kind: 'select', options: ['OPEN', 'FULL', 'COMPLETED', 'CANCELLED'], required: true, column: true, default: 'OPEN' },
    ],
  },
  bookings: {
    key: 'bookings',
    title: 'Bookings',
    singular: 'booking',
    service: 'booking-service · MS3',
    description: 'Seats reserved on a ride. Creating one publishes a message on bookingQueue.',
    fields: [
      { name: 'rideId', label: 'Ride', kind: 'ref', ref: 'rides', required: true, column: true },
      { name: 'passengerId', label: 'Passenger', kind: 'ref', ref: 'users', required: true, column: true },
      { name: 'seats', label: 'Seats', kind: 'number', required: true, min: 1, column: true, default: 1 },
      { name: 'status', label: 'Status', kind: 'select', options: ['PENDING', 'CONFIRMED', 'CANCELLED'], required: true, column: true, default: 'PENDING' },
    ],
  },
  payments: {
    key: 'payments',
    title: 'Payments',
    singular: 'payment',
    service: 'payment-service · MS4',
    description: 'Payments attached to a booking.',
    fields: [
      { name: 'bookingId', label: 'Booking', kind: 'ref', ref: 'bookings', required: true, column: true },
      { name: 'userId', label: 'User', kind: 'ref', ref: 'users', required: true, column: true },
      { name: 'amount', label: 'Amount (TND)', kind: 'decimal', required: true, min: 0, column: true },
      { name: 'method', label: 'Method', kind: 'select', options: ['CARD', 'CASH', 'WALLET'], required: true, column: true, default: 'CASH' },
      { name: 'status', label: 'Status', kind: 'select', options: ['PENDING', 'PAID', 'FAILED', 'REFUNDED'], required: true, column: true, default: 'PENDING' },
      { name: 'transactionRef', label: 'Transaction ref', kind: 'text' },
    ],
  },
  notifications: {
    key: 'notifications',
    title: 'Notifications',
    singular: 'notification',
    service: 'notification-service · MS5',
    description: 'Messages sent to users.',
    fields: [
      { name: 'userId', label: 'User', kind: 'ref', ref: 'users', required: true, column: true },
      { name: 'title', label: 'Title', kind: 'text', required: true, column: true },
      { name: 'message', label: 'Message', kind: 'textarea', required: true },
      { name: 'type', label: 'Type', kind: 'select', options: ['INFO', 'BOOKING', 'PAYMENT', 'RIDE', 'SYSTEM'], required: true, column: true, default: 'INFO' },
      { name: 'seen', label: 'Seen', kind: 'boolean', column: true, default: false },
    ],
  },
  reviews: {
    key: 'reviews',
    title: 'Reviews',
    singular: 'review',
    service: 'review-service · MS6',
    description: 'Ratings left by passengers for a driver after a ride.',
    fields: [
      { name: 'rideId', label: 'Ride', kind: 'ref', ref: 'rides', required: true, column: true },
      { name: 'reviewerId', label: 'Reviewer', kind: 'ref', ref: 'users', required: true, column: true },
      { name: 'driverId', label: 'Driver', kind: 'ref', ref: 'users', refRole: 'DRIVER', required: true, column: true },
      { name: 'rating', label: 'Rating', kind: 'select', options: ['1', '2', '3', '4', '5'], required: true, column: true, default: 5 },
      { name: 'comment', label: 'Comment', kind: 'textarea', column: true },
    ],
  },
  complaints: {
    key: 'complaints',
    title: 'Complaints',
    singular: 'complaint',
    service: 'complaint-service · MS7',
    description: 'Issues reported by users, answered by an admin.',
    fields: [
      { name: 'userId', label: 'User', kind: 'ref', ref: 'users', required: true, column: true },
      { name: 'rideId', label: 'Ride (optional)', kind: 'ref', ref: 'rides' },
      { name: 'subject', label: 'Subject', kind: 'text', required: true, column: true },
      { name: 'description', label: 'Description', kind: 'textarea', required: true },
      { name: 'status', label: 'Status', kind: 'select', options: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'], required: true, column: true, default: 'OPEN' },
      { name: 'response', label: 'Admin response', kind: 'textarea' },
    ],
  },
}

/** Booking form of a normal user: they book for themselves (passengerId comes from the preset) and the status is PENDING. */
export const MY_BOOKING: ResourceDef = {
  ...RESOURCES.bookings,
  fields: RESOURCES.bookings.fields.filter((f) => f.name === 'rideId' || f.name === 'seats'),
}

/** Fields whose numeric value is stored as a number in the entity (selects included). */
export const NUMERIC_SELECTS = new Set(['rating'])

export function emptyRecord(def: ResourceDef): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const f of def.fields) out[f.name] = f.default ?? (f.kind === 'boolean' ? false : '')
  return out
}

/** Short human label for a record, used in table cells. "refs" gives the names behind a booking's ids. */
export function recordLabel<K extends ResourceKey>(key: K, r: EntityMap[K], refs: RefLists = {}): string {
  switch (key) {
    case 'users': {
      const u = r as User
      return `${u.firstName} ${u.lastName}`
    }
    case 'rides': {
      const x = r as Ride
      return `${x.departure} → ${x.destination}`
    }
    case 'bookings': {
      const b = r as Booking
      const passenger = refs.users?.find((u) => u.id === b.passengerId)
      const ride = refs.rides?.find((x) => x.id === b.rideId)
      return `${passenger ? recordLabel('users', passenger) : 'Booking'} · ${ride ? recordLabel('rides', ride) : `ride #${b.rideId}`}`
    }
    default:
      return `#${(r as { id?: number }).id}`
  }
}

/** Seats still free on a ride: same rule as booking-service (cancelled bookings do not count). */
export function seatsLeft(ride: Ride, bookings: Booking[]): number {
  const booked = bookings.filter((b) => b.rideId === ride.id && b.status !== 'CANCELLED').reduce((sum, b) => sum + b.seats, 0)
  return Math.max(ride.availableSeats - booked, 0)
}

export interface RefOption {
  value: string
  label: string
  disabled?: boolean
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/**
 * Choices of a reference field, described by name instead of id. "current" is the value already
 * saved in the record: it stays in the list even when it could not be chosen for a new record.
 */
export function refOptions(def: ResourceDef, f: Field, refs: RefLists, current?: unknown): RefOption[] {
  const isCurrent = (r: { id?: number }) => current !== undefined && current !== null && r.id === Number(current)
  switch (f.ref) {
    case 'users':
      return (refs.users ?? [])
        .filter((u) => !f.refRole || u.role === f.refRole || isCurrent(u))
        .map((u) => ({ value: String(u.id), label: [recordLabel('users', u), u.university].filter(Boolean).join(' · ') }))
        .sort((a, b) => a.label.localeCompare(b.label))
    case 'rides': {
      const forBooking = def.key === 'bookings' // booking-service only accepts open rides with a free seat
      return (refs.rides ?? [])
        .filter((r) => !forBooking || r.status === 'OPEN' || isCurrent(r))
        .sort((a, b) => a.departureTime.localeCompare(b.departureTime))
        .map((r) => {
          const label = `${recordLabel('rides', r)} · ${formatShortDateTime(r.departureTime)}`
          if (!forBooking || !refs.bookings) return { value: String(r.id), label }
          const left = seatsLeft(r, refs.bookings)
          return { value: String(r.id), label: `${label} · ${left ? `${left} left` : 'full'}`, disabled: left === 0 && !isCurrent(r) }
        })
    }
    case 'bookings':
      return [...(refs.bookings ?? [])]
        .sort((a, b) => (b.id ?? 0) - (a.id ?? 0))
        .map((b) => ({ value: String(b.id), label: `${recordLabel('bookings', b, refs)} · ${plural(b.seats, 'seat')}` }))
    default:
      return []
  }
}
