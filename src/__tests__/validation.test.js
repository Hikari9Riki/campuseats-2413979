import { describe, expect, it } from 'vitest'
import { validateCheckout } from '../validation.js'

const validOrder = { name: 'Aisyah', mahallah: 'Aminah', pickupTime: '12:30' }

describe('validateCheckout', () => {
  it('accepts a complete order', () => {
    expect(validateCheckout(validOrder)).toEqual({})
  })

  it('reports all missing fields at once', () => {
    const errors = validateCheckout({ name: '', mahallah: '', pickupTime: '' })
    expect(Object.keys(errors)).toEqual(['name', 'mahallah', 'pickupTime'])
  })

  it.each(['06:59', '23:15'])('rejects pickup at %s', (pickupTime) => {
    expect(validateCheckout({ ...validOrder, pickupTime }).pickupTime).toMatch(/between/)
  })

  it.each(['07:00', '22:00'])('accepts pickup at %s', (pickupTime) => {
    expect(validateCheckout({ ...validOrder, pickupTime })).toEqual({})
  })
})
