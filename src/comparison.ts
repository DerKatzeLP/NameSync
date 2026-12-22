import { isGenderEnabled } from '@/app.config'
import {
  type Filters,
  initial,
  matches,
  type NameEntry,
  nameLength,
  type Rating,
  type Selection,
  voteFor,
} from '@/selection'

export type FilterExclusion = 'gender' | 'nameList' | 'letter' | 'length' | 'hyphen'

export function filterExclusions(entry: NameEntry, filters: Filters): FilterExclusion[] {
  const reasons: FilterExclusion[] = []
  if (entry.gender !== filters.gender) reasons.push('gender')
  if (!entry.catalogs.includes(filters.nameList)) reasons.push('nameList')
  if (!filters.letters.includes(initial(entry.name))) reasons.push('letter')
  if (!filters.lengths.includes(nameLength(entry.name))) reasons.push('length')
  const hasHyphen = /[-\u2010\u2011]/u.test(entry.name)
  if (filters.hyphen !== 'any' && hasHyphen !== (filters.hyphen === 'with')) reasons.push('hyphen')
  return reasons
}

export const groups = ['favorite', 'oneSided', 'conflict', 'rejected', 'bothOpen'] as const
export type ComparisonGroup = (typeof groups)[number]

function group(left: Rating, right: Rating): ComparisonGroup {
  if (left === 'yes' && right === 'yes') return 'favorite'
  if ((left === 'yes' && right === 'no') || (left === 'no' && right === 'yes')) return 'conflict'
  if (left === 'no' || right === 'no') return 'rejected'
  if (left === 'yes' || right === 'yes') return 'oneSided'
  return 'bothOpen'
}

export function compareSelections(catalog: NameEntry[], left: Selection, right: Selection) {
  return catalog
    .filter(({ gender }) => isGenderEnabled(gender))
    .map((entry) => {
      const a = voteFor(entry.id, left)
      const b = voteFor(entry.id, right)
      const outsideLeft = !matches(entry, left.filters)
      const outsideRight = !matches(entry, right.filters)
      return {
        entry,
        a,
        b,
        outsideLeft,
        outsideRight,
        group: group(a, b),
        same: a === b && a !== 'open',
      }
    })
    .filter(
      ({ a, b, outsideLeft, outsideRight }) =>
        !outsideLeft || !outsideRight || a !== 'open' || b !== 'open',
    )
    .sort((a, b) => a.entry.name.localeCompare(b.entry.name, 'de'))
}
