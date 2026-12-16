import { describe, expect, it } from 'vitest'
import { demoCatalog } from '@/catalog/demo'
import { compareSelections } from '@/comparison'
import { filterLetters, makeFilters, type Selection } from '@/selection'
import { readSelectionLink, selectionFragment } from '@/selectionLink'

const left: Selection = {
  filters: { ...makeFilters(demoCatalog, 'male'), letters: ['A', 'É'] },
  votes: { 'male:Émile': 'yes', 'male:Alexander': 'no', 'female:Mia': 'yes' },
}
const right: Selection = {
  filters: makeFilters(demoCatalog, 'male'),
  votes: { 'male:Émile': 'yes', 'male:Alexander': 'yes' },
}

describe('Auswahllinks', () => {
  it('stellt Filter und frühere Bewertungen außerhalb der Filter wieder her', () => {
    const fragment = selectionFragment({ kind: 'selection', selection: left })
    expect(fragment).toMatch(/^#ns=2\.demo-1\.[A-Za-z0-9_-]+$/)
    expect(readSelectionLink(`https://example.org/namesync/${fragment}`)).toEqual({
      kind: 'selection',
      selection: left,
    })
  })

  it('erhält Buchstaben ohne Treffer und liest bestehende Links aus Version 1', () => {
    expect(readSelectionLink('#ns=1.demo-1.cUEAIAQACAAA')).toEqual({
      kind: 'selection',
      selection: left,
    })
    const selection = { ...left, filters: { ...left.filters, letters: ['A', 'X', 'Ö', 'ẞ', 'É'] } }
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
    expect(() => readSelectionLink(fragment.replace('demo-1', 'demo-9'))).toThrow('unsupportedLink')
    expect(() => readSelectionLink(`${fragment}.`)).toThrow('invalidLink')
    expect(() => readSelectionLink(fragment.replace(/\.[^.]+$/, '.broken'))).toThrow('invalidLink')

    const hyphenated = { ...left, votes: {} }
    const empty = selectionFragment({ kind: 'selection', selection: hyphenated })
    const encoded = empty.split('.').at(-1)!
    const bytes = [...atob(encoded.replaceAll('-', '+').replaceAll('_', '/'))]
    const offset = filterLetters(demoCatalog, 'male').length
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
  const rows = compareSelections(demoCatalog, left, right)
  expect(rows.find(({ entry }) => entry.name === 'Émile')).toMatchObject({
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
  expect(rows.find(({ entry }) => entry.name === 'Tom')).toMatchObject({
    group: 'bothOpen',
    outsideLeft: true,
    outsideRight: false,
  })
})
