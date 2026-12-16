export const roundModes = ['arena', 'duel', 'swipe'] as const
export type RoundMode = (typeof roundModes)[number]
export type RoundWeights = Record<RoundMode, number>

export function validRoundWeights(value: unknown): value is RoundWeights {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  let total = 0
  for (const mode of roundModes) {
    const weight = (value as Record<string, unknown>)[mode]
    if (typeof weight !== 'number' || !Number.isInteger(weight) || weight < 0 || weight > 100)
      return false
    total += weight
  }
  return total === 100
}

export function redistributeWeights(
  weights: RoundWeights,
  mode: RoundMode,
  weight: number,
): RoundWeights {
  const others = roundModes.filter((candidate) => candidate !== mode)
  const first = others[0]!
  const second = others[1]!
  const remaining = 100 - weight
  const previous = weights[first] + weights[second]
  const firstWeight = Math.round(remaining * (previous === 0 ? 0.5 : weights[first] / previous))
  return { ...weights, [mode]: weight, [first]: firstWeight, [second]: remaining - firstWeight }
}
