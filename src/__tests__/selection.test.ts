import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { appConfig } from '@/app.config'
import { catalog, catalogFor } from '@/catalog'
import male from '@/catalog/male.json'
import female from '@/catalog/female.json'
import maleFull from '@/catalog/male_full.json'
import femaleFull from '@/catalog/female_full.json'
import {
  availableLetters,
  filterLetters,
  initial,
  makeFilters,
  matches,
  nameLength,
  shuffled,
} from '@/selection'
import { decodeSavedSelection, useSelectionStore } from '@/stores/selection'

describe('Namensfilter', () => {
  it('unterscheidet ẞ von S und lässt leere Initialen nicht in die Auswahl', () => {
    expect(initial('ß')).toBe('ẞ')
    expect(initial('')).toBe('')
    expect(
      filterLetters([{ id: 'empty', name: '', gender: 'male', catalogs: ['common'] }], 'male'),
    ).not.toContain('')
    expect(nameLength('123')).toBe('short')
  })
  it('unterscheidet E und É und behandelt kanonisch gleiche Schreibweisen gleich', () => {
    const filters = { ...makeFilters(catalog, 'male'), letters: ['É'] }
    expect(
      availableLetters([{ id: 'x', name: 'Émile', gender: 'male', catalogs: ['common'] }], 'male'),
    ).toContain('É')
    expect(
      matches({ id: 'x', name: 'E\u0301mile', gender: 'male', catalogs: ['common'] }, filters),
    ).toBe(true)
    expect(matches({ id: 'x', name: 'Emile', gender: 'male', catalogs: ['common'] }, filters)).toBe(
      false,
    )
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

  it.each([
    ['male', maleFull],
    ['female', femaleFull],
  ] as const)('lädt alle Einträge aus %s_full.json', (gender, names) => {
    const filters = makeFilters(catalog, gender, 'all')
    expect(
      catalogFor('all')
        .filter((entry) => matches(entry, filters))
        .map(({ name }) => name),
    ).toEqual(names)
    expect(new Set(names.map((name) => name.normalize('NFC'))).size).toBe(names.length)
  })

  it('unterscheidet die gängige und die vollständige Liste', () => {
    const zeno = catalogFor('all').find((entry) => entry.id === 'male:Zeno')!
    expect(matches(zeno, makeFilters(catalog, 'male'))).toBe(false)
    expect(matches(zeno, makeFilters(catalog, 'male', 'all'))).toBe(true)
  })

  it('zählt Buchstaben und kombiniert alle Filter', () => {
    expect([nameLength('Noah'), nameLength('Hannah'), nameLength('Anna-Lena')]).toEqual([
      'short',
      'medium',
      'long',
    ])
    const filters = { ...makeFilters(catalog, 'female'), hyphen: 'with' } as const
    expect(
      matches({ id: 'x', name: 'Anna-Lena', gender: 'female', catalogs: ['common'] }, filters),
    ).toBe(true)
    expect(
      matches({ id: 'y', name: 'Anna', gender: 'female', catalogs: ['common'] }, filters),
    ).toBe(false)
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

  it('nimmt einen falsch einsortierten Teststand weder beim Laden noch beim Starten an', () => {
    const store = useSelectionStore()
    const filters = makeFilters(catalog, 'male', 'test')
    expect(() => store.configure(filters, false)).toThrow('Wrong selection slot')
    localStorage.setItem(
      appConfig.storageKey,
      JSON.stringify({
        catalog: appConfig.catalogVersion,
        selection: { filters, votes: {} },
      }),
    )
    store.restore()
    expect(store.ownSelection).toBeNull()
    expect(store.storageError).toBe('restoreError')
  })

  it('speichert einen Durchgang einmal und lehnt unbekannte, doppelte oder erledigte Namen ohne Teilwertung ab', () => {
    const store = useSelectionStore()
    const yes = { id: 'male:Yannick', value: 'yes' } as const
    const no = { id: 'male:Zacharias', value: 'no' } as const
    expect(store.rateRound([yes])).toBe(false)
    store.configure({ ...makeFilters(catalog, 'male'), letters: ['Y', 'Z'] }, false)
    const save = vi.spyOn(localStorage, 'setItem')
    try {
      expect(store.rateRound([])).toBe(false)
      expect(store.rateRound([yes, yes])).toBe(false)
      expect(store.rateRound([yes, { ...no, id: 'excluded' }])).toBe(false)
      expect(store.selection?.votes).toEqual({})
      expect(store.rateRound([yes, no])).toBe(true)
      expect(store.rateRound([yes, no])).toBe(false)
      expect(save).toHaveBeenCalledOnce()
      expect(store.selection?.votes).toEqual({ 'male:Yannick': 'yes', 'male:Zacharias': 'no' })
    } finally {
      save.mockRestore()
    }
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

  it('speichert und lädt den Namensumfang für die vollständige Liste', () => {
    const store = useSelectionStore()
    store.configure(
      { ...makeFilters(catalog, 'male', 'all'), letters: ['Z'], lengths: ['short'] },
      false,
    )
    expect(store.current?.id).toBe('male:Zeno')
    store.rate('male:Zeno', 'yes')

    setActivePinia(createPinia())
    const restored = useSelectionStore()
    restored.restore()
    expect(restored.selection?.filters.nameList).toBe('all')
    expect(restored.filtered.map(({ name }) => name)).toEqual(['Zeno'])
    expect(restored.rating('male:Zeno')).toBe('yes')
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

  it.each([
    [{ filters: null, votes: {} }, 'Invalid selection'],
    [
      { filters: { ...makeFilters(catalog, 'male'), gender: 'unknown' }, votes: {} },
      'Invalid filters',
    ],
    [
      { filters: { ...makeFilters(catalog, 'male'), letters: ['?'] }, votes: {} },
      'Invalid filter values',
    ],
    [
      { filters: { ...makeFilters(catalog, 'male'), lengths: ['unknown'] }, votes: {} },
      'Invalid filter values',
    ],
    [{ filters: makeFilters(catalog, 'male'), votes: { 'male:Yannick': 'open' } }, 'Invalid vote'],
  ])('weist einen ungültigen lokalen Datensatz ab (%s)', (selection, error) => {
    expect(() =>
      decodeSavedSelection(JSON.stringify({ catalog: appConfig.catalogVersion, selection })),
    ).toThrow(error)
  })

  it('hält bei einem Speicherfehler den Stand im Arbeitsspeicher und speichert beim nächsten Erfolg', () => {
    const store = useSelectionStore()
    const save = vi.spyOn(localStorage, 'setItem')
    try {
      expect(store.filtered).toEqual([])
      store.rate('male:Yannick', 'yes')
      expect(store.selection).toBeNull()
      save.mockImplementationOnce(() => {
        throw new Error('Storage full')
      })
      store.configure({ ...makeFilters(catalog, 'male'), letters: ['Y'] }, false)
      expect(store.storageError).toBe('saveError')
      expect(store.current?.id).toBe('male:Yannick')
      store.rate('male:Zacharias', 'no')
      expect(store.rating('male:Zacharias')).toBe('open')
      store.rate('male:Yannick', 'yes')
      expect(store.storageError).toBeNull()
      expect(decodeSavedSelection(localStorage.getItem(appConfig.storageKey)!).votes).toEqual({
        'male:Yannick': 'yes',
      })
    } finally {
      save.mockRestore()
    }
  })

  it('verhindert das Löschen des eigenen Stands aus einer getrennten Kopie', () => {
    const store = useSelectionStore()
    const filters = makeFilters(catalog, 'male')
    store.configure(filters, false)
    expect(() => store.openCopy({ filters: makeFilters(catalog, 'unisex'), votes: {} })).toThrow(
      'Disabled gender',
    )
    store.openCopy({ filters, votes: { 'male:Yannick': 'no' } })
    expect(store.reset()).toBe(false)
    store.closeCopy()
    expect(store.rating('male:Yannick')).toBe('open')
    expect(localStorage.getItem(appConfig.storageKey)).not.toBeNull()
  })
})
