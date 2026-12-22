import { describe, expect, it } from 'vitest'
import { emptyRecord, recordLabel, RESOURCES } from './resources'

describe('resources', () => {
  it('only references resources that exist', () => {
    for (const def of Object.values(RESOURCES)) {
      for (const field of def.fields.filter((f) => f.kind === 'ref')) {
        expect(RESOURCES, `${def.key}.${field.name}`).toHaveProperty(field.ref!)
      }
    }
  })

  it('only uses defaults that the select offers', () => {
    for (const def of Object.values(RESOURCES)) {
      for (const field of def.fields.filter((f) => f.kind === 'select')) {
        expect(field.options, `${def.key}.${field.name}`).toContain(String(field.default))
      }
    }
  })

  it('starts a new record with the defaults', () => {
    expect(emptyRecord(RESOURCES.rides)).toMatchObject({ departure: '', availableSeats: 3, status: 'OPEN' })
    expect(emptyRecord(RESOURCES.notifications)).toMatchObject({ seen: false, type: 'INFO' })
  })

  it('labels records for people', () => {
    expect(recordLabel('users', { firstName: 'Amine', lastName: 'Ben Ali', email: 'a@esprit.tn', role: 'DRIVER' })).toBe('Amine Ben Ali')
    expect(recordLabel('bookings', { id: 4, rideId: 2, passengerId: 1, seats: 1, status: 'PENDING' })).toBe('Booking #4 · ride #2')
  })
})
