import { describe, expect, it } from 'vitest'
import { getBuildDate } from '@/buildMetadata'

describe('Build-Datum', () => {
  it.each([
    ['2026-01-15T12:30:45Z', '13:30:45'],
    ['2026-07-15T12:30:45Z', '14:30:45'],
  ])('formatiert %s in Berliner Ortszeit', (input, time) => {
    expect(getBuildDate(input)).toEqual({
      status: 'valid',
      iso: input.replace('Z', '.000Z'),
      label: expect.stringContaining(time),
    })
  })

  it('unterscheidet fehlende und ungültige Werte', () => {
    expect(getBuildDate(' ')).toEqual({ status: 'missing' })
    expect(getBuildDate('kein Datum')).toEqual({ status: 'invalid' })
  })
})
