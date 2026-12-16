import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { appConfig } from '@/app.config'
import { catalog } from '@/catalog'
import male from '@/catalog/male.json'
import female from '@/catalog/female.json'
import { availableLetters, makeFilters, matches, nameLength, shuffled } from '@/selection'
import { decodeSavedSelection, useSelectionStore } from '@/stores/selection'

describe('Namensfilter', () => {
  it('unterscheidet E und É und behandelt kanonisch gleiche Schreibweisen gleich', () => {
    const filters = { ...makeFilters(catalog, 'male'), letters: ['É'] }
    expect(availableLetters([{ id: 'x', name: 'Émile', gender: 'male' }], 'male')).toContain('É')
    expect(matches({ id: 'x', name: 'E\u0301mile', gender: 'male' }, filters)).toBe(true)
    expect(matches({ id: 'x', name: 'Emile', gender: 'male' }, filters)).toBe(false)
  })

  it.each([
    ['male', male],
    ['female', female],
  ] as const)('lädt alle Namen aus %s.json', (gender, names) => {
    const filters = makeFilters(catalog, gender)
    expect(catalog.filter((entry) => matches(entry, filters)).map(({ name }) => name)).toEqual(
      names,
    )
    expect(new Set(names.map((name) => name.normalize('NFC'))).size).toBe(names.length)
  })

  it('zählt Buchstaben und kombiniert alle Filter', () => {
    expect([nameLength('Noah'), nameLength('Hannah'), nameLength('Anna-Lena')]).toEqual([
      'short',
      'medium',
      'long',
    ])
    const filters = { ...makeFilters(catalog, 'female'), hyphen: 'with' } as const
    expect(matches({ id: 'x', name: 'Anna-Lena', gender: 'female' }, filters)).toBe(true)
    expect(matches({ id: 'y', name: 'Anna', gender: 'female' }, filters)).toBe(false)
    expect(catalog.some((entry) => matches(entry, { ...filters, letters: [] }))).toBe(false)
  })

  it('mischt ohne Duplikate, ohne die Eingabe zu ändern', () => {
    const input = ['a', 'b', 'c']
    expect(shuffled(input, () => 0)).toEqual(['b', 'c', 'a'])
    expect(input).toEqual(['a', 'b', 'c'])
  })
})

describe('Lokaler Auswahlstand', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    const values = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
    })
  })

  it('startet oder lädt keinen Spielstand mit deaktivierter Namenskategorie', () => {
    const store = useSelectionStore()
    const filters = makeFilters(catalog, 'unisex')
    expect(() => store.configure(filters, false)).toThrow('Disabled gender')
    localStorage.setItem(
      appConfig.storageKey,
      JSON.stringify({
        catalog: appConfig.catalogVersion,
        selection: { filters, votes: {} },
      }),
    )
    store.restore()
    expect(store.selection).toBeNull()
    expect(store.storageError).toBe('restoreError')
  })

  it('setzt einen Namen auf offen zurück, ohne ihn als Nein zu speichern', () => {
    const store = useSelectionStore()
    store.configure({ ...makeFilters(catalog, 'male'), letters: ['Y'] }, false)
    const id = 'male:Yannick'
    expect(store.current?.id).toBe(id)
    store.rate(id, 'yes')
    expect(store.current).toBeUndefined()
    store.rate(id, 'open')
    expect(store.current?.id).toBe(id)
    expect(store.selection?.votes).toEqual({})
  })

  it('behält Bewertungen außerhalb der Filter und stellt sie nach einem Neustart wieder her', () => {
    const store = useSelectionStore()
    const filters = makeFilters(catalog, 'male')
    store.configure(filters, false)
    store.rate('male:Yannick', 'no')
    store.configure({ ...filters, letters: ['Z'] }, true)

    setActivePinia(createPinia())
    const restored = useSelectionStore()
    restored.restore()
    expect(restored.filtered.map(({ name }) => name)).toEqual(['Zacharias'])
    expect(restored.rating('male:Yannick')).toBe('no')
    expect(restored.reset()).toBe(true)
    expect(localStorage.getItem(appConfig.storageKey)).toBeNull()
  })

  it('meldet ungültige oder unbekannte gespeicherte Daten', () => {
    localStorage.setItem(appConfig.storageKey, '{"catalog":"unknown"}')
    const store = useSelectionStore()
    store.restore()
    expect(store.storageError).toBe('restoreError')
    expect(store.selection).toBeNull()
    expect(() =>
      decodeSavedSelection(
        JSON.stringify({
          catalog: appConfig.catalogVersion,
          selection: { filters: makeFilters(catalog, 'male'), votes: { nonexistent: 'yes' } },
        }),
      ),
    ).toThrow()
  })
})
