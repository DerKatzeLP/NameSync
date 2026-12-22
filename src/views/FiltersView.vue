<template>
  <h2 class="page-title">{{ t(editing ? 'app.editFilters' : 'app.newRound') }}</h2>
  <p v-if="draft?.gender === 'unisex'" class="text-sm text-muted">{{ t('app.unisexDemo') }}</p>
  <div class="space-y-2">
    <p id="filter-step" class="text-sm font-semibold text-garden mb-4! text-center">
      {{ t('app.step', { step }) }}
    </p>
    <progress
      :value="step"
      aria-labelledby="filter-step"
      class="block h-2 w-full accent-garden"
      max="3"
    />
  </div>
  <AppCard>
    <form class="space-y-5 p-4 sm:p-6" @submit.prevent="advance">
      <fieldset v-if="step === 1">
        <legend class="mb-2 font-semibold">{{ t('app.gender') }}</legend>
        <div class="flex flex-wrap gap-3">
          <ChoiceTile v-for="gender in enabledGenders" :key="gender">
            <input
              :checked="draft?.gender === gender"
              name="gender"
              type="radio"
              @change="selectGender(gender)"
            />
            {{ t(`app.genders.${gender}`) }}
          </ChoiceTile>
        </div>
        <p v-if="testRound" class="mt-4 text-sm text-garden">{{ t('settings.testModeActive') }}</p>
        <fieldset v-else class="mt-4">
          <legend class="mb-2 font-semibold">{{ t('app.nameList') }}</legend>
          <div class="flex flex-wrap gap-3">
            <ChoiceTile v-for="nameList in regularLists" :key="nameList">
              <input
                :checked="selectedNameList === nameList"
                name="nameList"
                type="radio"
                @change="selectNameList(nameList)"
              />
              {{ t(`app.nameLists.${nameList}`) }}
            </ChoiceTile>
          </div>
        </fieldset>
      </fieldset>
      <fieldset v-else-if="step === 2 && draft">
        <legend class="mb-2 font-semibold">{{ t('app.letters') }}</legend>
        <div class="mb-3 grid grid-cols-2 gap-2 sm:w-fit">
          <AppButton @click="draft.letters = [...letters]">
            {{ t('app.all') }}
          </AppButton>
          <AppButton @click="draft.letters = []">
            {{ t('app.none') }}
          </AppButton>
        </div>
        <div class="grid grid-cols-[repeat(auto-fill,2.75rem)] gap-2">
          <ChoiceTile v-for="letter in letters" :key="letter" compact>
            <input v-model="draft.letters" :value="letter" type="checkbox" /> {{ letter }}
          </ChoiceTile>
        </div>
      </fieldset>
      <template v-else-if="draft">
        <fieldset>
          <legend class="mb-2 font-semibold">{{ t('app.length') }}</legend>
          <div class="flex flex-wrap gap-3">
            <ChoiceTile v-for="length in lengths" :key="length">
              <input
                v-model="draft.lengths"
                :aria-describedby="`length-hint-${length}`"
                :value="length"
                type="checkbox"
              />
              {{ t(`app.lengths.${length}`) }}
            </ChoiceTile>
          </div>
          <div class="mt-3 space-y-2 text-sm text-muted italic">
            <ul class="space-y-1">
              <li v-for="length in lengths" :id="`length-hint-${length}`" :key="length">
                <strong>{{ t(`app.lengths.${length}`) }}:</strong>
                {{ t(`app.lengthHints.${length}`) }}
              </li>
            </ul>
            <p>{{ t('app.lengthHintNote') }}</p>
          </div>
        </fieldset>
        <label class="block">
          {{ t('app.hyphen') }}
          <select v-model="draft.hyphen" class="app-field ml-2">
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
        <AppButton @click="back">{{ t('app.back') }}</AppButton>
        <AppButton
          :disabled="!draft || (step === 3 && hitCount === 0)"
          tone="primary"
          type="submit"
        >
          {{ t(step < 3 ? 'app.next' : editing ? 'app.apply' : 'app.startRound') }}
        </AppButton>
      </div>
    </form>
  </AppCard>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { isGenderEnabled } from '@/app.config'
import { catalog } from '@/catalog'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import ChoiceTile from '@/components/ui/ChoiceTile.vue'
import {
  filterLetters,
  type Filters,
  type Gender,
  genders,
  hyphenOptions,
  lengths,
  makeFilters,
  matches,
  type NameList,
  nameLists,
} from '@/selection'
import { usePreferencesStore } from '@/stores/preferences'
import { useSelectionStore } from '@/stores/selection'

const props = defineProps<{ editing: boolean; copy?: boolean }>()
const { t } = useI18n()
const store = useSelectionStore()
const router = useRouter()
const step = ref(1)
const saved = props.editing ? store.selection?.filters : undefined
const testRound = saved ? saved.nameList === 'test' : usePreferencesStore().testMode
const regularLists = nameLists.filter((list) => list !== 'test')
const selectedNameList = ref<NameList>(saved?.nameList ?? (testRound ? 'test' : 'common'))
const draft = ref<Filters | undefined>(
  saved ? { ...saved, letters: [...saved.letters], lengths: [...saved.lengths] } : undefined,
)
const play = props.copy ? 'copy-play' : 'play'
const enabledGenders = genders.filter(
  (gender) => isGenderEnabled(gender) && (!testRound || gender !== 'unisex'),
)

const letters = computed(() =>
  draft.value ? filterLetters(catalog, draft.value.gender, draft.value.nameList) : [],
)
const hitCount = computed(() => {
  const filters = draft.value
  return filters ? catalog.filter((entry) => matches(entry, filters)).length : 0
})

function selectGender(gender: Gender) {
  draft.value = makeFilters(catalog, gender, selectedNameList.value)
}

function selectNameList(nameList: NameList) {
  selectedNameList.value = nameList
  if (draft.value) draft.value = makeFilters(catalog, draft.value.gender, nameList)
}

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
