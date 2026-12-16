import { appConfig, isGenderEnabled } from '@/app.config'
import { catalog, catalogFor } from '@/catalog'
import {
  filterLetters,
  genders,
  hyphenOptions,
  lengths,
  matches,
  nameLists,
  type Selection,
} from '@/selection'

export type LinkPayload =
  | { kind: 'selection'; selection: Selection }
  | { kind: 'comparison'; left: Selection; right: Selection }

export const linkPaths = { selection: '/link', comparison: '/vergleich' } as const

export class SelectionLinkError extends Error {
  constructor(readonly reason: 'invalidLink' | 'unsupportedLink' | 'disabledGenderLink') {
    super(reason)
  }
}

const prefix = '#ns='
const formatVersion = '3'
// The roster and its order are part of the catalog version, not the UI sort order.
const ids = catalog.map(({ id }) => id).sort()

function makeLayout(roster: string[], display: string[][]) {
  const wire = display.map((letters) => [...letters].sort())
  const byteLength =
    1 + Math.ceil((Math.max(...wire.map((letters) => letters.length)) + 2 * roster.length) / 8)
  return { wire, roster, byteLength }
}
const currentDisplay = genders.map((gender) => [
  ...new Set([
    ...filterLetters(catalog, gender, 'common'),
    ...filterLetters(catalog, gender, 'all'),
  ]),
])
const currentLayout = makeLayout(ids, currentDisplay)

function invalid(): never {
  throw new SelectionLinkError('invalidLink')
}

function encode(selection: Selection, layout = currentLayout, includeNameList = true) {
  const { filters, votes } = selection
  const gender = genders.indexOf(filters.gender)
  const letters = layout.wire[gender]!
  const bytes = new Uint8Array(layout.byteLength)
  bytes[0] =
    gender |
    (hyphenOptions.indexOf(filters.hyphen) << 2) |
    (includeNameList && filters.nameList === 'all' ? 1 << 7 : 0) |
    lengths.reduce(
      (bits, length, index) => bits | (Number(filters.lengths.includes(length)) << (index + 4)),
      0,
    )

  function setBit(offset: number) {
    const index = 1 + (offset >> 3)
    bytes[index] = bytes[index]! | (1 << (offset % 8))
  }

  letters.forEach((letter, index) => {
    if (filters.letters.includes(letter)) setBit(index)
  })
  layout.roster.forEach((id, index) => {
    if (votes[id]) setBit(letters.length + index * 2 + Number(votes[id] === 'no'))
  })

  return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '')
}

function decode(encoded: string, layout: typeof currentLayout, includeNameList = true): Selection {
  const encodedLength = Math.ceil((layout.byteLength * 8) / 6)
  if (encoded.length !== encodedLength || !/^[A-Za-z0-9_-]+$/.test(encoded)) invalid()
  const bytes = atob(encoded.replaceAll('-', '+').replaceAll('_', '/'))
  const header = bytes.charCodeAt(0)
  const genderIndex = header & 3
  const gender = genders[genderIndex]
  const nameList = includeNameList && header & (1 << 7) ? nameLists[1] : nameLists[0]
  const hyphen = hyphenOptions[(header >> 2) & 3]
  if (!gender || !hyphen) invalid()

  const getBit = (offset: number) => (bytes.charCodeAt(1 + (offset >> 3)) >> (offset % 8)) & 1
  const letters = layout.wire[genderIndex]!
  const filters: Selection['filters'] = {
    gender,
    nameList,
    hyphen,
    letters: filterLetters(catalogFor(nameList), gender, nameList).filter((letter) =>
      getBit(letters.indexOf(letter)),
    ),
    lengths: lengths.filter((_, index) => header & (1 << (index + 4))),
  }
  // A selection can only be created from a nonempty filtered pool.
  if (!catalogFor(nameList).some((entry) => matches(entry, filters))) invalid()
  const votes: Selection['votes'] = {}
  layout.roster.forEach((id, index) => {
    const bit = letters.length + index * 2
    const yes = getBit(bit)
    const no = getBit(bit + 1)
    if (yes && no) invalid()
    if (yes || no) votes[id] = yes ? 'yes' : 'no'
  })
  const result = { filters, votes }
  // Reject reserved bits and noncanonical Base64 padding bits.
  if (encode(result, layout, includeNameList) !== encoded) invalid()
  if (!isGenderEnabled(gender)) throw new SelectionLinkError('disabledGenderLink')
  return result
}

export function selectionFragment(payload: LinkPayload) {
  const data =
    payload.kind === 'selection'
      ? encode(payload.selection)
      : `${encode(payload.left)}.${encode(payload.right)}`
  return `${prefix}${formatVersion}.${appConfig.catalogVersion}.${data}`
}

export function readSelectionLink(input: string): LinkPayload {
  const text = input.trim()
  let fragment = text
  if (!text.startsWith('#')) {
    try {
      const url = new URL(text)
      if (url.protocol !== 'https:' && url.protocol !== 'http:') invalid()
      fragment = url.hash
    } catch {
      invalid()
    }
  }
  if (!fragment.startsWith(prefix)) invalid()
  const [version, catalogVersion, left, right, ...rest] = fragment.slice(prefix.length).split('.')
  if (!version || !catalogVersion || !left || rest.length) invalid()
  if (version !== formatVersion || catalogVersion !== appConfig.catalogVersion) {
    throw new SelectionLinkError('unsupportedLink')
  }
  const selection = decode(left, currentLayout)
  return right === undefined
    ? { kind: 'selection', selection }
    : { kind: 'comparison', left: selection, right: decode(right, currentLayout) }
}

export function makeSelectionUrl(payload: LinkPayload) {
  const base = new URL(import.meta.env.BASE_URL, window.location.origin)
  const url = new URL(linkPaths[payload.kind].slice(1), base)
  url.hash = selectionFragment(payload)
  return url.href
}
