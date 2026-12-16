import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { appConfig, isGenderEnabled } from '@/app.config'
import { catalog } from '@/catalog'
import {
  filterLetters,
  type Filters,
  genders,
  hyphenOptions,
  lengths,
  matches,
  type Rating,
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
  const hyphen = findChoice(hyphenOptions, filters.hyphen)
  if (!gender || !hyphen || !Array.isArray(filters.letters) || !Array.isArray(filters.lengths)) {
    throw new Error('Invalid filters')
  }
  if (!isGenderEnabled(gender)) throw new Error('Disabled gender')
  const validLetters = filterLetters(catalog, gender)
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
    filters: { gender, hyphen, letters: acceptedLetters, lengths: acceptedLengths },
    votes: validatedVotes,
  }
}

export const useSelectionStore = defineStore('selection', () => {
  const selection = ref<Selection | null>(null)
  const ownSelection = ref<Selection | null>(null)
  const isCopy = ref(false)
  const storageError = ref<'restoreError' | 'saveError' | 'resetError' | null>(null)
  const queue = ref<string[]>([])
  const filtered = computed(() =>
    selection.value ? catalog.filter((entry) => matches(entry, selection.value!.filters)) : [],
  )
  const openCount = computed(() => filtered.value.filter(({ id }) => rating(id) === 'open').length)
  const current = computed(() => {
    const id = queue.value.find((id) => rating(id) === 'open')
    return id ? filtered.value.find((entry) => entry.id === id) : undefined
  })

  function rating(id: string) {
    return voteFor(id, selection.value)
  }

  function prepareQueue() {
    queue.value = shuffled(filtered.value.map(({ id }) => id))
  }

  function restore() {
    try {
      const raw = localStorage.getItem(appConfig.storageKey)
      if (raw !== null) {
        ownSelection.value = decodeSavedSelection(raw)
        selection.value = ownSelection.value
        prepareQueue()
      }
    } catch {
      storageError.value = 'restoreError'
    }
  }

  function save() {
    if (isCopy.value) return
    ownSelection.value = selection.value
    try {
      localStorage.setItem(
        appConfig.storageKey,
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

  function reset() {
    if (isCopy.value) return false
    try {
      localStorage.removeItem(appConfig.storageKey)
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
    openCount,
    current,
    rating,
    restore,
    configure,
    openCopy,
    closeCopy,
    rate,
    reset,
  }
})
