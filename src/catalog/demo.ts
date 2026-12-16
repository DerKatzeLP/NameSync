import type { Gender, NameEntry } from '@/selection'

const names: Record<Gender, string[]> = {
  female: ['Amelia', 'Anna-Lena', 'Ella', 'Emma', 'Hannah', 'Lia', 'Magdalena', 'Mia', 'Özlem'],
  male: ['Alexander', 'David', 'Émile', 'Jan', 'Jan-Lukas', 'Jonas', 'Leo', 'Lukas', 'Noah', 'Tom'],
  unisex: ['Alex', 'Charlie', 'Jamie', 'Kim', 'Luca', 'Luka', 'Robin', 'Sascha'],
}

export const demoCatalog: NameEntry[] = Object.entries(names).flatMap(([gender, entries]) =>
  entries.map((name) => ({
    id: `${gender}:${name.normalize('NFC')}`,
    name,
    gender: gender as Gender,
  })),
)
