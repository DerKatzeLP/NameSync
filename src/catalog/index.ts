import { type Gender, genders, type NameEntry, nameLists } from '@/selection'
import female from './female.json'
import femaleFull from './female_full.json'
import femaleModern from './female_modern.json'
import male from './male.json'
import maleFull from './male_full.json'
import maleModern from './male_modern.json'

const unisex = ['Alex', 'Charlie', 'Jamie', 'Kim', 'Luca', 'Luka', 'Robin', 'Sascha']
const names: Record<Gender, Record<(typeof nameLists)[number], string[]>> = {
  female: { common: female, all: femaleFull, '2025': femaleModern },
  male: { common: male, all: maleFull, '2025': maleModern },
  unisex: { common: unisex, all: unisex, '2025': [] },
}

const entries = new Map<string, NameEntry>()

for (const nameList of nameLists) {
  for (const gender of genders) {
    for (const name of names[gender][nameList]) {
      const id = `${gender}:${name.normalize('NFC')}`
      const existing = entries.get(id)
      entries.set(
        id,
        existing
          ? { ...existing, catalogs: [...existing.catalogs, nameList] }
          : { id, name, gender, catalogs: [nameList] },
      )
    }
  }
}

export const catalog = [...entries.values()]
const entriesById = new Map(catalog.map((entry) => [entry.id, entry]))

export function catalogFor(nameList: (typeof nameLists)[number]) {
  return genders.flatMap((gender) =>
    names[gender][nameList].map((name) => {
      const id = `${gender}:${name.normalize('NFC')}`
      const entry = entriesById.get(id)
      if (!entry) throw new Error(`Missing catalog entry: ${id}`)
      return entry
    }),
  )
}
