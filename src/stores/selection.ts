import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { usePreferencesStore } from '@/stores/preferences'
import { appConfig, isGenderEnabled } from '@/app.config'
import { catalog } from '@/catalog'
import {
  filterLetters,
  type Filters,
  genders,
  hyphenOptions,
  lengths,
  matches,
  nameLists,
  type Rating,
  type RoundVote,
  type Selection,
  shuffled,
  voteFor,
} from '@/selection'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function findChoice<T>(choices: readonly T[], value: unknown) {
  return choices.find((choice) => choice === value)
}

export function decodeSavedSelection(raw: string): Selection {
  const data: unknown = JSON.parse(raw)
  if (!isRecord(data) || data.catalog !== appConfig.catalogVersion || !isRecord(data.selection)) {
    throw new Error('Unsupported selection')
  }
  const { filters, votes } = data.selection
  if (!isRecord(filters) || !isRecord(votes)) throw new Error('Invalid selection')
  const gender = findChoice(genders, filters.gender)
  const nameList = findChoice(nameLists, filters.nameList)
  const hyphen = findChoice(hyphenOptions, filters.hyphen)
  if (
    !gender ||
    !nameList ||
    !hyphen ||
    !Array.isArray(filters.letters) ||
    !Array.isArray(filters.lengths)
  ) {
    throw new Error('Invalid filters')
  }
  if (!isGenderEnabled(gender)) throw new Error('Disabled gender')
  const validLetters = filterLetters(catalog, gender, nameList)
  const letters = filters.letters.map((letter: unknown) => findChoice(validLetters, letter))
  const selectedLengths = filters.lengths.map((length: unknown) => findChoice(lengths, length))
  const hasValue = <T>(value: T | undefined): value is T => value !== undefined
  const acceptedLetters = letters.filter(hasValue)
  const acceptedLengths = selectedLengths.filter(hasValue)
  if (
    acceptedLetters.length !== letters.length ||
    acceptedLengths.length !== selectedLengths.length
  ) {
    throw new Error('Invalid filter values')
  }
  const validatedVotes: Selection['votes'] = {}
  const ids = new Set(catalog.map(({ id }) => id))
  for (const [id, vote] of Object.entries(votes)) {
    if (!ids.has(id) || (vote !== 'yes' && vote !== 'no')) throw new Error('Invalid vote')
    validatedVotes[id] = vote
  }
  return {
    filters: { gender, nameList, hyphen, letters: acceptedLetters, lengths: acceptedLengths },
    votes: validatedVotes,
  }
}

export const useSelectionStore = defineStore('selection', () => {
  const preferences = usePreferencesStore()
  const storageKey = computed(() =>
    preferences.testMode ? appConfig.testStorageKey : appConfig.storageKey,
  )
  const selection = ref<Selection | null>(null)
  const ownSelection = ref<Selection | null>(null)
  const isCopy = ref(false)
  const storageError = ref<'restoreError' | 'saveError' | 'resetError' | null>(null)
  const queue = ref<string[]>([])
  const filtered = computed(() =>
    selection.value ? catalog.filter((entry) => matches(entry, selection.value!.filters)) : [],
  )
  const openEntries = computed(() => {
    const byId = new Map(filtered.value.map((entry) => [entry.id, entry]))
    return queue.value.flatMap((id) => {
      const entry = byId.get(id)
      return entry && rating(id) === 'open' ? [entry] : []
    })
  })
  const openCount = computed(() => openEntries.value.length)
  const current = computed(() => openEntries.value[0])

  function rating(id: string) {
    return voteFor(id, selection.value)
  }

  function prepareQueue() {
    queue.value = shuffled(filtered.value.map(({ id }) => id))
  }

  function restore() {
    try {
      const raw = localStorage.getItem(storageKey.value)
      const saved = raw === null ? null : decodeSavedSelection(raw)
      if (saved && (saved.filters.nameList === 'test') !== preferences.testMode) {
        throw new Error('Wrong selection slot')
      }
      ownSelection.value = saved
      selection.value = saved
      storageError.value = null
      prepareQueue()
    } catch {
      storageError.value = 'restoreError'
    }
  }

  watch(
    () => preferences.testMode,
    () => {
      isCopy.value = false
      ownSelection.value = null
      selection.value = null
      queue.value = []
      restore()
    },
    { flush: 'sync' },
  )

  function save() {
    if (isCopy.value) return
    ownSelection.value = selection.value
    try {
      localStorage.setItem(
        storageKey.value,
        JSON.stringify({
          catalog: appConfig.catalogVersion,
          selection: selection.value,
        }),
      )
      storageError.value = null
    } catch {
      storageError.value = 'saveError'
    }
  }

  function openCopy(source: Selection) {
    if (!isGenderEnabled(source.filters.gender)) throw new Error('Disabled gender')
    selection.value = {
      filters: {
        ...source.filters,
        letters: [...source.filters.letters],
        lengths: [...source.filters.lengths],
      },
      votes: { ...source.votes },
    }
    isCopy.value = true
    prepareQueue()
  }

  function closeCopy() {
    if (!isCopy.value) return
    isCopy.value = false
    selection.value = ownSelection.value
    prepareQueue()
  }

  function configure(filters: Filters, keepVotes: boolean) {
    if (!isGenderEnabled(filters.gender)) throw new Error('Disabled gender')
    if (!isCopy.value && (filters.nameList === 'test') !== preferences.testMode) {
      throw new Error('Wrong selection slot')
    }
    selection.value = {
      filters: { ...filters, letters: [...filters.letters], lengths: [...filters.lengths] },
      votes: keepVotes ? (selection.value?.votes ?? {}) : {},
    }
    prepareQueue()
    save()
  }

  function rate(id: string, value: Rating) {
    if (!selection.value || !filtered.value.some((entry) => entry.id === id)) return
    if (value === 'open') delete selection.value.votes[id]
    else selection.value.votes[id] = value
    save()
  }

  function rateRound(votes: RoundVote[]) {
    const active = selection.value
    if (!active || votes.length === 0) return false
    const openIds = new Set(openEntries.value.map(({ id }) => id))
    if (!votes.every(({ id }) => openIds.delete(id))) return false
    for (const { id, value } of votes) active.votes[id] = value
    save()
    return true
  }

  function reset() {
    if (isCopy.value) return false
    try {
      localStorage.removeItem(storageKey.value)
    } catch {
      storageError.value = 'resetError'
      return false
    }
    selection.value = null
    ownSelection.value = null
    queue.value = []
    storageError.value = null
    return true
  }

  return {
    selection,
    ownSelection,
    isCopy,
    storageError,
    filtered,
    openEntries,
    openCount,
    current,
    rating,
    restore,
    configure,
    openCopy,
    closeCopy,
    rate,
    rateRound,
    reset,
  }
})
