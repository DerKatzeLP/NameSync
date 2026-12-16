export function getBuildDate(value: string) {
  const input = value.trim()
  if (!input) return { status: 'missing' } as const

  const date = new Date(input)
  if (!Number.isFinite(date.getTime())) return { status: 'invalid' } as const

  const label = new Intl.DateTimeFormat('de-DE', {
    timeZone: 'Europe/Berlin',
    dateStyle: 'medium',
    timeStyle: 'medium',
  }).format(date)

  return { status: 'valid', iso: date.toISOString(), label } as const
}
