import { describe, expect, it } from 'vitest'
import { catalog } from '@/catalog'
import { compareSelections } from '@/comparison'
import { filterLetters, makeFilters, type Selection } from '@/selection'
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
    expect(fragment).toMatch(/^#ns=2\.names-1\.[A-Za-z0-9_-]+$/)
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

  it('weist falsche Versionen, ungültige Daten und widersprüchliche Bewertungen ab', () => {
    const fragment = selectionFragment({ kind: 'selection', selection: left })
    expect(() => readSelectionLink(fragment.replace('names-1', 'names-9'))).toThrow(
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
