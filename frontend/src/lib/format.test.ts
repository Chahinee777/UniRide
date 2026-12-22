import { describe, expect, it } from 'vitest'
import { formatDateTime, formatMoney, humanize, statusTone, toInputDateTime } from './format'

describe('format', () => {
  it('shows amounts in TND with two decimals', () => {
    expect(formatMoney(5)).toBe('5.00 TND')
    expect(formatMoney('12.5')).toBe('12.50 TND')
    expect(formatMoney(0)).toBe('0.00 TND')
  })

  it('shows a dash for missing values', () => {
    expect(formatMoney(null)).toBe('—')
    expect(formatMoney('')).toBe('—')
    expect(formatDateTime(undefined)).toBe('—')
  })

  it('keeps values it cannot read', () => {
    expect(formatMoney('free')).toBe('free')
    expect(formatDateTime('soon')).toBe('soon')
  })

  it('cuts the seconds for datetime inputs', () => {
    expect(toInputDateTime('2026-12-20T08:00:00')).toBe('2026-12-20T08:00')
    expect(toInputDateTime(null)).toBe('')
  })

  it('makes enum values readable', () => {
    expect(humanize('IN_PROGRESS')).toBe('In progress')
  })

  it('gives every status a colour, known or not', () => {
    expect(statusTone('CANCELLED')).toContain('rose')
    expect(statusTone('SOMETHING_NEW')).toContain('indigo')
  })
})
