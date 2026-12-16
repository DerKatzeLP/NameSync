import { describe, expect, it } from 'vitest'
import { arenaVotes, drawRound, duelVotes } from '@/round'
import type { NameEntry } from '@/selection'

const entries = (count: number): NameEntry[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `${i}`,
    name: `${i}`,
    gender: 'male',
    catalogs: ['common', 'all'],
  }))

it.each([
  [0, undefined, 0],
  [1, 'swipe', 1],
  [2, 'duel', 2],
  [5, 'duel', 2],
  [6, 'arena', 6],
  [10, 'arena', 10],
  [13, 'arena', 10],
])('berücksichtigt die Mindest- und Maximalgröße für %i offene Namen', (count, mode, size) => {
  const result = drawRound(entries(count), () => 0)
  expect(result?.mode).toBe(mode)
  expect(result?.entries ?? []).toEqual(entries(size))
})

it.each([
  [10, 0.449, 'arena'],
  [10, 0.45, 'duel'],
  [10, 0.799, 'duel'],
  [10, 0.8, 'swipe'],
  [5, 0.63, 'duel'],
  [5, 0.64, 'swipe'],
  [1, 0.99, 'swipe'],
])('zieht bei %i offenen Namen und Zufallswert %f den gewichteten Modus', (count, ticket, mode) => {
  const weights = { arena: 45, duel: 35, swipe: 20 }
  expect(drawRound(entries(count), () => ticket, weights)?.mode).toBe(mode)
})

describe('Wertungen pro Durchgang', () => {
  it('benutzt eigene Gewichte und fällt auf Swipe zurück, wenn nur ein nicht verfügbarer Modus Gewicht hat', () => {
    expect(drawRound(entries(10), () => 0, { arena: 0, duel: 100, swipe: 0 })?.mode).toBe('duel')
    expect(drawRound(entries(5), () => 0, { arena: 100, duel: 0, swipe: 0 })?.mode).toBe('swipe')
  })
  it('liefert Arena-Wertungen erst für eine vollständig bewertete Auswahl', () => {
    const active = entries(6)
    expect(arenaVotes(active, { '0': 'yes' })).toBeNull()
    expect(
      arenaVotes(active, { '0': 'yes', '1': 'no', '2': 'no', '3': 'no', '4': 'no', '5': 'yes' }),
    ).toEqual(active.map(({ id }) => ({ id, value: id === '0' || id === '5' ? 'yes' : 'no' })))
  })

  it('wertet eine Einzelwahl als Ja/Nein und unterstützt gleiche Bewertungen', () => {
    expect(duelVotes(entries(2), { winner: '1' })).toEqual([
      { id: '0', value: 'no' },
      { id: '1', value: 'yes' },
    ])
    expect(duelVotes(entries(2), { both: 'yes' }).map(({ value }) => value)).toEqual(['yes', 'yes'])
    expect(duelVotes(entries(2), { both: 'no' }).map(({ value }) => value)).toEqual(['no', 'no'])
  })
})
