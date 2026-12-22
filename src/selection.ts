export const genders = ['female', 'male', 'unisex'] as const
export const nameLists = ['common', 'all', '2025', 'test'] as const
export const lengths = ['short', 'medium', 'long'] as const
export const hyphenOptions = ['any', 'with', 'without'] as const
export const ratings = ['yes', 'open', 'no'] as const
const germanInitials = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜẞ']

export type Gender = (typeof genders)[number]
export type NameList = (typeof nameLists)[number]
export type NameLength = (typeof lengths)[number]
export type Hyphen = (typeof hyphenOptions)[number]
export type Rating = (typeof ratings)[number]
export type Vote = Exclude<Rating, 'open'>
export type RoundVote = { id: string; value: Vote }

export interface NameEntry {
  id: string
  name: string
  gender: Gender
  catalogs: NameList[]
}

export interface Filters {
  gender: Gender
  nameList: NameList
  letters: string[]
  lengths: NameLength[]
  hyphen: Hyphen
}

export interface Selection {
  filters: Filters
  votes: Partial<Record<string, Vote>>
}

export function initial(name: string) {
  const first = Array.from(name.normalize('NFC'))[0] ?? ''
  return first === 'ß' ? 'ẞ' : first.toLocaleUpperCase('de')
}

export function availableLetters(
  catalog: NameEntry[],
  gender: Gender,
  nameList: NameList = 'common',
) {
  return [
    ...new Set(
      catalog
        .filter((entry) => entry.gender === gender && entry.catalogs.includes(nameList))
        .map(({ name }) => initial(name)),
    ),
  ].sort((a, b) => a.localeCompare(b, 'de'))
}

export function filterLetters(catalog: NameEntry[], gender: Gender, nameList: NameList = 'common') {
  return [
    ...new Set([...germanInitials, ...availableLetters(catalog, gender, nameList)].filter(Boolean)),
  ]
}

export function nameLength(name: string): NameLength {
  const count = name.match(/\p{L}/gu)?.length ?? 0
  return count <= 4 ? 'short' : count <= 7 ? 'medium' : 'long'
}

export function matches(entry: NameEntry, filters: Filters) {
  const hasHyphen = /[-\u2010\u2011]/u.test(entry.name)
  return (
    entry.gender === filters.gender &&
    entry.catalogs.includes(filters.nameList) &&
    filters.letters.includes(initial(entry.name)) &&
    filters.lengths.includes(nameLength(entry.name)) &&
    (filters.hyphen === 'any' || hasHyphen === (filters.hyphen === 'with'))
  )
}

export function makeFilters(
  catalog: NameEntry[],
  gender: Gender,
  nameList: NameList = 'common',
): Filters {
  return {
    gender,
    nameList,
    letters: filterLetters(catalog, gender, nameList),
    lengths: [...lengths],
    hyphen: 'any',
  }
}

export function voteFor(id: string, selection: Selection | null): Rating {
  return selection?.votes[id] ?? 'open'
}

export function shuffled<T>(items: T[], random = Math.random) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
  }
  return copy
}
