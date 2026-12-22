import { describe, expect, it } from 'vitest'
import { catalog, catalogFor } from '@/catalog'
import femaleModern from '@/catalog/female_modern.json'
import maleModern from '@/catalog/male_modern.json'
import { compareSelections, filterExclusions } from '@/comparison'
import {
  filterLetters,
  type Filters,
  makeFilters,
  type NameEntry,
  type Selection,
} from '@/selection'
import { readSelectionLink, selectionFragment } from '@/selectionLink'

const left: Selection = {
  filters: { ...makeFilters(catalog, 'male'), letters: ['A', 'Y'] },
  votes: { 'male:Yannick': 'yes', 'male:Alexander': 'no', 'female:Mia': 'yes' },
}
const right: Selection = {
  filters: makeFilters(catalog, 'male'),
  votes: { 'male:Yannick': 'yes', 'male:Alexander': 'yes' },
}

describe('Auswahllinks', () => {
  it('teilt beide Testlisten und vergleicht sie mit regulären Spielständen', () => {
    const entries = catalogFor('test')
    const fullIds = new Set(catalogFor('all').map(({ id }) => id))
    expect(new Set(entries.map(({ id }) => id)).size).toBe(30)
    expect(entries.every(({ id }) => fullIds.has(id))).toBe(true)
    for (const gender of ['male', 'female'] as const) {
      const names = entries.filter((entry) => entry.gender === gender)
      expect(names).toHaveLength(15)
      const selection: Selection = {
        filters: makeFilters(catalog, gender, 'test'),
        votes: { [names[0]!.id]: 'yes' },
      }
      const payload = { kind: 'comparison', left: selection, right } as const
      expect(readSelectionLink(selectionFragment(payload))).toEqual(payload)
    }
  })

  it('verwendet für 2025 genau die beiden regionalen Listen, ohne neue Katalogpositionen einzuführen', () => {
    const regional = catalogFor('2025')
    const allIds = new Set(catalogFor('all').map(({ id }) => id))
    expect(regional.filter(({ gender }) => gender === 'female').map(({ name }) => name)).toEqual(
      femaleModern,
    )
    expect(regional.filter(({ gender }) => gender === 'male').map(({ name }) => name)).toEqual(
      maleModern,
    )
    expect(regional.every(({ id }) => allIds.has(id))).toBe(true)
  })

  it('lehnt eine Auswahl mit deaktivierter Namenskategorie ab', () => {
    const selection: Selection = { filters: makeFilters(catalog, 'unisex'), votes: {} }
    expect(() => readSelectionLink(selectionFragment({ kind: 'selection', selection }))).toThrow(
      'disabledGenderLink',
    )
    expect(
      compareSelections(catalog, { ...left, votes: { 'unisex:Alex': 'yes' } }, right).some(
        ({ entry }) => entry.gender === 'unisex',
      ),
    ).toBe(false)
  })

  it('stellt Filter und frühere Bewertungen außerhalb der Filter wieder her', () => {
    const fragment = selectionFragment({ kind: 'selection', selection: left })
    expect(fragment).toMatch(/^#ns=3\.names-2\.[A-Za-z0-9_-]+$/)
    expect(readSelectionLink(`https://example.org/namesync/${fragment}`)).toEqual({
      kind: 'selection',
      selection: left,
    })
  })

  it('erhält Buchstaben ohne Treffer und lehnt Links zum alten Demo-Katalog ab', () => {
    expect(() => readSelectionLink('#ns=2.demo-1.cUEAIAQACAAA')).toThrow('unsupportedLink')
    const selection = { ...left, filters: { ...left.filters, letters: ['A', 'X', 'Ö', 'ẞ'] } }
    expect(readSelectionLink(selectionFragment({ kind: 'selection', selection }))).toEqual({
      kind: 'selection',
      selection,
    })
  })

  it('stellt beide Stände eines Vergleichs wieder her', () => {
    const payload = { kind: 'comparison', left, right } as const
    expect(readSelectionLink(selectionFragment(payload))).toEqual(payload)
  })

  it('teilt und lädt die Auswahl des vollständigen Katalogs', () => {
    const selection: Selection = {
      filters: makeFilters(catalog, 'male', 'all'),
      votes: { 'male:Zeno': 'yes' },
    }
    expect(readSelectionLink(selectionFragment({ kind: 'selection', selection }))).toEqual({
      kind: 'selection',
      selection,
    })
  })

  it('teilt den Namensumfang 2025 auch zusammen mit einem anderen Namensumfang', () => {
    const selection: Selection = {
      filters: makeFilters(catalog, 'male', '2025'),
      votes: { 'male:Emil': 'yes', 'male:Yannick': 'no' },
    }
    for (const payload of [
      { kind: 'selection', selection },
      { kind: 'comparison', left: selection, right },
      { kind: 'comparison', left: right, right: selection },
    ] as const) {
      const fragment = selectionFragment(payload)
      expect(fragment).toMatch(/^#ns=4\.names-2\./)
      expect(readSelectionLink(fragment)).toEqual(payload)
    }
  })

  it.each([
    'kein Link',
    'https://example.org/#andere-anwendung',
    'ftp://example.org/#ns=2.names-1.a',
  ])('weist fremde oder ungültige Eingaben ab: %s', (input) => {
    expect(() => readSelectionLink(input)).toThrow('invalidLink')
  })

  it.each([
    ['unbekannte Namenskategorie', 0b00000011],
    ['unbekannter Bindestrichfilter', 0b00001100],
  ])('weist beschädigte Link-Header ab: %s', (_label, mask) => {
    const fragment = selectionFragment({ kind: 'selection', selection: left })
    const encoded = fragment.split('.').at(-1)!
    const decoded = atob(encoded.replaceAll('-', '+').replaceAll('_', '/'))
    const corrupted = btoa(String.fromCharCode(decoded.charCodeAt(0) | mask) + decoded.slice(1))
      .replaceAll('+', '-')
      .replaceAll('/', '_')
      .replace(/=+$/, '')
    expect(() => readSelectionLink(fragment.replace(encoded, corrupted))).toThrow('invalidLink')
  })

  it('weist Auswahlen ohne Treffer selbst bei korrekt kodiertem Link ab', () => {
    const selection = { ...left, filters: { ...left.filters, letters: [] } }
    expect(() => readSelectionLink(selectionFragment({ kind: 'selection', selection }))).toThrow(
      'invalidLink',
    )
  })

  it('weist falsche Versionen, ungültige Daten und widersprüchliche Bewertungen ab', () => {
    const fragment = selectionFragment({ kind: 'selection', selection: left })
    expect(() => readSelectionLink(fragment.replace('names-2', 'names-9'))).toThrow(
      'unsupportedLink',
    )
    expect(() => readSelectionLink(`${fragment}.`)).toThrow('invalidLink')
    expect(() => readSelectionLink(fragment.replace(/\.[^.]+$/, '.broken'))).toThrow('invalidLink')

    const hyphenated = { ...left, votes: {} }
    const empty = selectionFragment({ kind: 'selection', selection: hyphenated })
    const encoded = empty.split('.').at(-1)!
    const bytes = [...atob(encoded.replaceAll('-', '+').replaceAll('_', '/'))]
    const offset = filterLetters(catalog, 'male').length
    for (const bit of [offset, offset + 1]) {
      const index = 1 + (bit >> 3)
      bytes[index] = String.fromCharCode(bytes[index]!.charCodeAt(0) | (1 << (bit % 8)))
    }
    const conflicting = btoa(bytes.join(''))
      .replaceAll('+', '-')
      .replaceAll('/', '_')
      .replace(/=+$/, '')
    expect(() => readSelectionLink(empty.replace(encoded, conflicting))).toThrow('invalidLink')
  })

  it('unterscheidet gemeinsame Ablehnung von Ablehnung ohne Gegenstimme', () => {
    const neither = { ...left, votes: { 'male:Yannick': 'no' } } satisfies Selection
    const abstained = { ...right, votes: {} }
    const row = (other: Selection) =>
      compareSelections(catalog, neither, other).find(({ entry }) => entry.id === 'male:Yannick')
    expect(row(neither)).toMatchObject({ group: 'rejected', same: true })
    expect(row(abstained)).toMatchObject({ group: 'rejected', same: false, b: 'open' })
  })
})

it('nennt jeden aktiven Ausschlussfilter getrennt und lässt passende Namen ohne Grund', () => {
  const entry: NameEntry = {
    id: 'male:Jan-Lukas',
    name: 'Jan-Lukas',
    gender: 'male' as const,
    catalogs: ['all'],
  }
  const full: Filters = {
    ...makeFilters(catalog, 'male', 'all'),
    letters: ['J'],
    lengths: ['long'],
  }
  expect(filterExclusions(entry, full)).toEqual([])
  expect(filterExclusions(entry, { ...full, gender: 'female' })).toContain('gender')
  expect(filterExclusions(entry, { ...full, nameList: 'common' })).toContain('nameList')
  expect(filterExclusions(entry, { ...full, letters: ['A'] })).toContain('letter')
  expect(filterExclusions(entry, { ...full, lengths: ['short'] })).toContain('length')
  expect(filterExclusions(entry, { ...full, hyphen: 'without' })).toContain('hyphen')
  expect(
    filterExclusions(entry, { ...full, gender: 'female', nameList: 'common', letters: ['A'] }),
  ).toEqual(['gender', 'nameList', 'letter'])
})

it('unterscheidet gemeinsame Favoriten, Konflikte und Bewertungen außerhalb der Filter', () => {
  const rows = compareSelections(catalog, left, right)
  expect(rows.find(({ entry }) => entry.name === 'Yannick')).toMatchObject({
    group: 'favorite',
    same: true,
  })
  expect(rows.find(({ entry }) => entry.name === 'Alexander')).toMatchObject({
    group: 'conflict',
    same: false,
  })
  expect(rows.find(({ entry }) => entry.name === 'Mia')).toMatchObject({
    group: 'oneSided',
    a: 'yes',
    outsideLeft: true,
    outsideRight: true,
  })
  expect(rows.find(({ entry }) => entry.name === 'Zacharias')).toMatchObject({
    group: 'bothOpen',
    outsideLeft: true,
    outsideRight: false,
  })
})
