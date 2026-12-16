<template>
  <h1 class="text-3xl font-bold">{{ t(editing ? 'app.editFilters' : 'app.newRound') }}</h1>
  <p>{{ t('app.step', { step }) }}</p>
  <form class="space-y-5" @submit.prevent="advance">
    <fieldset v-if="step === 1">
      <legend class="mb-2 font-semibold">{{ t('app.gender') }}</legend>
      <div class="flex flex-wrap gap-3">
        <label v-for="gender in genders" :key="gender" class="action">
          <input
            :checked="draft?.gender === gender"
            name="gender"
            type="radio"
            @change="draft = makeFilters(demoCatalog, gender)"
          />
          {{ t(`app.genders.${gender}`) }}
        </label>
      </div>
    </fieldset>
    <fieldset v-else-if="step === 2 && draft">
      <legend class="mb-2 font-semibold">{{ t('app.letters') }}</legend>
      <div class="mb-3 flex gap-3">
        <button class="action" type="button" @click="draft.letters = [...letters]">
          {{ t('app.all') }}
        </button>
        <button class="action" type="button" @click="draft.letters = []">
          {{ t('app.none') }}
        </button>
      </div>
      <div class="flex flex-wrap gap-2">
        <label v-for="letter in letters" :key="letter" class="action">
          <input v-model="draft.letters" :value="letter" type="checkbox" /> {{ letter }}
        </label>
      </div>
    </fieldset>
    <template v-else-if="draft">
      <fieldset>
        <legend class="mb-2 font-semibold">{{ t('app.length') }}</legend>
        <div class="flex flex-wrap gap-3">
          <label v-for="length in lengths" :key="length" class="action">
            <input v-model="draft.lengths" :value="length" type="checkbox" />
            {{ t(`app.lengths.${length}`) }}
          </label>
        </div>
      </fieldset>
      <label class="block">
        {{ t('app.hyphen') }}
        <select v-model="draft.hyphen" class="action ml-2">
          <option v-for="option in hyphenOptions" :key="option" :value="option">
            {{ t(`app.hyphens.${option}`) }}
          </option>
        </select>
      </label>
    </template>
    <p v-if="draft" aria-live="polite">{{ t('app.hits', { count: hitCount }) }}</p>
    <p v-if="step === 3 && hitCount === 0">{{ t('app.noHits') }}</p>
    <p v-if="step === 3 && !editing && store.ownSelection">{{ t('app.replaceRound') }}</p>
    <div class="flex flex-wrap gap-3">
      <button class="action" type="button" @click="back">{{ t('app.back') }}</button>
      <button
        :disabled="!draft || (step === 3 && hitCount === 0)"
        class="action primary"
        type="submit"
      >
        {{ t(step < 3 ? 'app.next' : editing ? 'app.apply' : 'app.startRound') }}
      </button>
    </div>
  </form>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { demoCatalog } from '@/catalog/demo'
import {
  availableLetters,
  type Filters,
  genders,
  hyphenOptions,
  lengths,
  makeFilters,
  matches,
} from '@/selection'
import { useSelectionStore } from '@/stores/selection'

const props = defineProps<{ editing: boolean; copy?: boolean }>()
const { t } = useI18n()
const store = useSelectionStore()
const router = useRouter()
const step = ref(1)
const saved = props.editing ? store.selection?.filters : undefined
const draft = ref<Filters | undefined>(
  saved ? { ...saved, letters: [...saved.letters], lengths: [...saved.lengths] } : undefined,
)
const play = props.copy ? 'copy-play' : 'play'

const letters = computed(() =>
  draft.value ? availableLetters(demoCatalog, draft.value.gender) : [],
)
const hitCount = computed(() => {
  const filters = draft.value
  return filters ? demoCatalog.filter((entry) => matches(entry, filters)).length : 0
})

function advance() {
  if (!draft.value) return
  if (step.value < 3) step.value++
  else if (hitCount.value > 0) {
    store.configure(draft.value, props.editing)
    void router.replace({ name: play })
  }
}

function back() {
  if (step.value > 1) step.value--
  else void router.replace({ name: props.editing ? play : 'home' })
}
</script>
