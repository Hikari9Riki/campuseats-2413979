import { describe, expect, it } from 'vitest'
import { updateRecentItems } from '../features.js'

describe('updateRecentItems', () => {
  it('moves an existing item to the front with its latest details and no duplicate', () => {
    const latest = { id: 'rice', name: 'Nasi Lemak' }
    const noodle = { id: 'noodle' }
    const previous = [noodle, { id: 'rice', name: 'Rice' }]

    expect(updateRecentItems(previous, latest)).toEqual([latest, noodle])
    expect(previous).toEqual([noodle, { id: 'rice', name: 'Rice' }])
  })

  it('keeps only the five newest items when adding to a full list', () => {
    const previous = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id }))
    const latest = { id: 'f' }

    expect(updateRecentItems(previous, latest)).toEqual([latest, ...previous.slice(0, 4)])
  })

  it('starts a recent list on the first view', () => {
    const first = { id: 'rice' }
    expect(updateRecentItems([], first)).toEqual([first])
  })
})
