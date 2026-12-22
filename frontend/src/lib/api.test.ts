import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { api, gatewayStatus } from './api'

// No Keycloak in the tests: every call gets the same token.
vi.mock('@/lib/auth', () => ({ getToken: async () => 'test-token' }))

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})
afterEach(() => vi.unstubAllGlobals())

describe('api', () => {
  it('sends the token and returns the JSON', async () => {
    fetchMock.mockResolvedValue(Response.json([{ id: 1 }]))

    expect(await api.rides.list()).toEqual([{ id: 1 }])

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/rides')
    expect(init?.headers).toMatchObject({ Authorization: 'Bearer test-token' })
  })

  it('sends the record as JSON when creating', async () => {
    const review = { rideId: 1, reviewerId: 2, driverId: 3, rating: 5 }
    fetchMock.mockResolvedValue(Response.json({ id: 9, ...review }, { status: 201 }))

    expect((await api.reviews.create(review)).id).toBe(9)

    const [, init] = fetchMock.mock.calls[0]
    expect(init?.method).toBe('POST')
    expect(init?.headers).toMatchObject({ 'Content-Type': 'application/json' })
    expect(JSON.parse(String(init?.body))).toEqual(review)
  })

  it('accepts the empty answer of a delete', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }))
    expect(await api.rides.remove(1)).toBeUndefined()
  })

  it('explains a refused action', async () => {
    fetchMock.mockResolvedValue(new Response('', { status: 403 }))
    await expect(api.rides.remove(1)).rejects.toMatchObject({ status: 403, message: expect.stringContaining('admin role') })
  })

  it('shows the message sent by Spring', async () => {
    fetchMock.mockResolvedValue(Response.json({ message: 'Seats must be positive' }, { status: 400 }))
    await expect(api.bookings.list()).rejects.toThrow('Seats must be positive (400)')
  })

  it('reports when the backend does not answer, then when it is back', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('fetch failed'))
    await expect(api.users.list()).rejects.toMatchObject({ status: 0 })
    expect(gatewayStatus.get()).toBe(true)

    fetchMock.mockResolvedValueOnce(Response.json([]))
    await api.users.list()
    expect(gatewayStatus.get()).toBe(false)
  })
})
