import { appConfig } from '@/app.config'
import type { RoundWeights } from '@/roundWeights'
import type { NameEntry, RoundVote, Vote } from '@/selection'

const modes = [
  { name: 'arena', min: 6, max: 10 },
  { name: 'duel', min: 2, max: 2 },
  { name: 'swipe', min: 1, max: 1 },
] as const

export function drawRound(
  open: NameEntry[],
  random = Math.random,
  weights: RoundWeights = appConfig.roundWeights,
) {
  const available = modes.filter(({ min }) => open.length >= min)
  let selected = available.at(-1)
  if (!selected) return null

  let ticket = random() * available.reduce((sum, { name }) => sum + weights[name], 0)
  for (const candidate of available) {
    ticket -= weights[candidate.name]
    if (ticket < 0) {
      selected = candidate
      break
    }
  }
  return { mode: selected.name, entries: open.slice(0, selected.max) }
}

export function arenaVotes(entries: NameEntry[], draft: Partial<Record<string, Vote>>) {
  const votes: RoundVote[] = []
  for (const { id } of entries) {
    const value = draft[id]
    if (!value) return null
    votes.push({ id, value })
  }
  return votes
}

export function duelVotes(entries: NameEntry[], choice: { winner: string } | { both: Vote }) {
  return entries.map(({ id }): RoundVote => ({
    id,
    value: 'both' in choice ? choice.both : id === choice.winner ? 'yes' : 'no',
  }))
}
