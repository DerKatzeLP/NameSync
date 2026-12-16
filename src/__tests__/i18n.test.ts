import { expect, it } from 'vitest'
import { i18n } from '@/i18n'

it('lädt die deutschen Texte aller Bereiche und interpoliert Platzhalter', () => {
  expect(i18n.global.t('aboutView.title')).toBe('Über NameSync')
  expect(i18n.global.t('links.groups.favorite')).toBe('Gemeinsamer Favorit')
  expect(i18n.global.t('app.progress', { rated: 3, open: 2 })).toBe('3 bewertet · 2 offen')
})
