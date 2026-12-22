import { afterEach, expect, it, vi } from 'vitest'
import { createPinia } from 'pinia'
import { appConfig } from '@/app.config'
import { redistributeWeights, validRoundWeights } from '@/roundWeights'
import { usePreferencesStore } from '@/stores/preferences'

afterEach(() => vi.unstubAllGlobals())

it('verteilt das Restgewicht proportional und rundet auf insgesamt 100 %', () => {
  const weights = { arena: 45, duel: 35, swipe: 20 }
  expect(redistributeWeights(weights, 'arena', 60)).toEqual({
    arena: 60,
    duel: 25,
    swipe: 15,
  })
  const onlyArena = redistributeWeights(weights, 'arena', 100)
  expect(onlyArena).toEqual({ arena: 100, duel: 0, swipe: 0 })
  expect(redistributeWeights(onlyArena, 'arena', 55)).toEqual({ arena: 55, duel: 23, swipe: 22 })
})

it('akzeptiert nur drei ganzzahlige Prozentwerte mit Summe 100', () => {
  expect(validRoundWeights(appConfig.roundWeights)).toBe(true)
  for (const bad of [
    null,
    [],
    'text',
    {},
    { arena: 60, duel: 25, swipe: '15' },
    { arena: 40.5, duel: 40, swipe: 19.5 },
    { arena: -1, duel: 81, swipe: 20 },
    { arena: 101, duel: 0, swipe: 0 },
    { arena: 80, duel: 0, swipe: 0 },
  ]) {
    expect(validRoundWeights(bad)).toBe(false)
  }
})

it('isoliert Einstellungen vom Spielstand und behält bei Speicherfehlern die aktiven Werte', () => {
  const values = new Map<string, string>([[appConfig.storageKey, 'selection']])
  const setItem = vi.fn((key: string, value: string) => values.set(key, value))
  vi.stubGlobal('localStorage', { getItem: (key: string) => values.get(key) ?? null, setItem })
  const prefs = usePreferencesStore(createPinia())
  const custom = { arena: 0, duel: 100, swipe: 0 }
  expect(prefs.saveRoundWeights({ ...custom, swipe: 1 })).toBe(false)
  expect(prefs.error).toBe('invalidWeights')
  expect(prefs.saveRoundWeights(custom)).toBe(true)
  expect(values.get(appConfig.storageKey)).toBe('selection')
  expect(usePreferencesStore(createPinia()).roundWeights).toEqual(custom)
  setItem.mockImplementationOnce(() => {
    throw new Error('Storage blocked')
  })
  expect(prefs.saveRoundWeights(appConfig.roundWeights)).toBe(false)
  expect(prefs.error).toBe('saveError')
  expect(prefs.roundWeights).toEqual(custom)

  values.set(appConfig.preferencesStorageKey, '{}')
  const invalid = usePreferencesStore(createPinia())
  expect(invalid.roundWeights).toEqual(appConfig.roundWeights)
  expect(invalid.error).toBe('restoreError')
})

it('fällt bei nicht lesbarer Einstellung auf den Normalmodus zurück', () => {
  vi.stubGlobal('localStorage', {
    getItem: () => {
      throw new Error('blocked')
    },
  })
  const prefs = usePreferencesStore(createPinia())
  expect(prefs.testMode).toBe(false)
  expect(prefs.testModeError).toBe(true)
})
