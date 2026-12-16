import { defineStore } from 'pinia'
import { ref } from 'vue'
import { appConfig } from '@/app.config'
import { type RoundWeights, validRoundWeights } from '@/roundWeights'

export const usePreferencesStore = defineStore('preferences', () => {
  const roundWeights = ref<RoundWeights>({ ...appConfig.roundWeights })
  const error = ref<'restoreError' | 'saveError' | 'invalidWeights' | null>(null)

  try {
    const raw = localStorage.getItem(appConfig.preferencesStorageKey)
    if (raw !== null) {
      const stored: unknown = JSON.parse(raw)
      if (!validRoundWeights(stored)) throw new Error('Invalid stored weights')
      roundWeights.value = stored
    }
  } catch {
    error.value = 'restoreError'
  }

  function saveRoundWeights(weights: RoundWeights) {
    if (!validRoundWeights(weights)) {
      error.value = 'invalidWeights'
      return false
    }
    try {
      localStorage.setItem(appConfig.preferencesStorageKey, JSON.stringify(weights))
    } catch {
      error.value = 'saveError'
      return false
    }
    roundWeights.value = { ...weights }
    error.value = null
    return true
  }

  return { roundWeights, error, saveRoundWeights }
})
