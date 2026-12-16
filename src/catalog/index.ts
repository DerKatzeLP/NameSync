import type { Gender, NameEntry } from '@/selection'
import female from './female.json'
import male from './male.json'

const names: Record<Gender, string[]> = {
  female,
  male,
  unisex: ['Alex', 'Charlie', 'Jamie', 'Kim', 'Luca', 'Luka', 'Robin', 'Sascha'],
}

export const catalog: NameEntry[] = (['female', 'male', 'unisex'] as const).flatMap((gender) =>
  names[gender].map((name) => ({ id: `${gender}:${name.normalize('NFC')}`, name, gender })),
)
