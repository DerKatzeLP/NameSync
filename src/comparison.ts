import { isGenderEnabled } from '@/app.config'
import { matches, type NameEntry, type Rating, type Selection, voteFor } from '@/selection'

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
