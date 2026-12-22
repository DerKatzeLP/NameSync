<template>
  <AppNotice v-if="store.selection?.filters.nameList === 'test'">{{
    t('settings.testRound')
  }}</AppNotice>
  <AppNotice v-if="copy">{{ t('links.copyNotice') }}</AppNotice>
  <div class="flex flex-wrap gap-3 items-center justify-center mb-4">
    <AppButton size="small" :to="{ name: nextRoute }">
      {{ t(mode === 'play' ? 'app.results' : 'app.resume') }}
    </AppButton>
    <AppButton size="small" :to="{ name: copy ? 'copy-filters' : 'edit-filters' }">{{
      t('app.editFilters')
    }}</AppButton>
    <dl class="flex flex-wrap justify-center gap-x-4 text-sm" aria-live="polite">
      <div class="flex gap-1">
        <dt>{{ t('app.rated') }}:</dt>
        <dd>{{ store.filtered.length - store.openCount }}</dd>
      </div>
      <div class="flex gap-1">
        <dt>{{ t('app.open') }}:</dt>
        <dd>{{ store.openCount }}</dd>
      </div>
    </dl>
  </div>

  <template v-if="mode === 'play'">
    <h2 class="page-title">{{ t('app.playTitle') }}</h2>
    <p v-if="round" class="text-sm font-semibold text-garden mb-4! text-center" aria-live="polite">
      {{ t(`round.${round.mode}`) }}
    </p>
    <ArenaRound
      v-if="round?.mode === 'arena'"
      :key="`arena-${roundId}`"
      :entries="round.entries"
      @confirm="complete"
    />
    <DuelRound
      v-else-if="round?.mode === 'duel'"
      :key="`duel-${roundId}`"
      :entries="round.entries"
      @confirm="complete"
    />
    <div v-else-if="round?.mode === 'swipe'" class="space-y-3 max-sm:mt-auto sm:space-y-5">
      <SwipeCard :entry="swipeEntry" @vote="rateSwipe" />
      <div class="flex justify-center gap-3">
        <AppButton @click="rateCurrent('yes')" tone="yes">
          <i class="pi pi-arrow-left" aria-hidden="true"></i>
          {{ t('app.ratings.yes') }}
        </AppButton>
        <AppButton @click="rateCurrent('no')" tone="no">
          {{ t('app.ratings.no') }}
          <i class="pi pi-arrow-right" aria-hidden="true"></i>
        </AppButton>
      </div>
    </div>
    <p v-else role="status">{{ t('app.noOpen') }}</p>
  </template>

  <template v-else>
    <h2 class="page-title">{{ t('app.results') }}</h2>
    <ShareLink
      v-if="store.selection"
      :label="t('links.selectionUrl')"
      :url="makeSelectionUrl({ kind: 'selection', selection: store.selection })"
    />
    <div class="flex flex-wrap gap-3">
      <label
        >{{ t('app.search') }} <input v-model="search" class="app-field" type="search"
      /></label>
      <label>
        {{ t('app.status') }}
        <select v-model="status" class="app-field">
          <option value="all">{{ t('app.all') }}</option>
          <option v-for="rating in ratings" :key="rating" :value="rating">
            {{ t(`app.ratings.${rating}`) }}
          </option>
        </select>
      </label>
    </div>
    <p v-if="resultRows.length === 0" role="status">{{ t('app.noResults') }}</p>
    <AppCard v-for="entry in resultRows" :key="entry.id" as="details">
      <summary
        class="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-panel p-3"
      >
        <span>{{ entry.name }}</span>
        <span class="text-sm text-muted"
          >{{ t(`app.ratings.${store.rating(entry.id)}`) }}
          <i class="pi pi-chevron-down ml-2" aria-hidden="true"></i>
        </span>
      </summary>
      <div class="flex flex-wrap gap-2 border-t border-line p-3">
        <AppButton
          v-for="rating in ratings"
          @click="store.rate(entry.id, rating)"
          class="flex-1"
          :key="rating"
          :aria-pressed="store.rating(entry.id) === rating"
          :tone="rating"
        >
          {{ t(`app.ratings.${rating}`) }}
        </AppButton>
      </div>
    </AppCard>
  </template>
</template>

<script lang="ts" setup>
import { computed, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import ArenaRound from '@/components/ArenaRound.vue'
import DuelRound from '@/components/DuelRound.vue'
import ShareLink from '@/components/ShareLink.vue'
import SwipeCard from '@/components/SwipeCard.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppNotice from '@/components/ui/AppNotice.vue'
import { drawRound } from '@/round'
import { type Rating, ratings, type RoundVote, type Vote } from '@/selection'
import { makeSelectionUrl } from '@/selectionLink'
import { useSelectionStore } from '@/stores/selection'
import { usePreferencesStore } from '@/stores/preferences'

const props = defineProps<{ mode: 'play' | 'results'; copy?: boolean }>()
const { t } = useI18n()
const store = useSelectionStore()
const preferences = usePreferencesStore()
const round = shallowRef<ReturnType<typeof drawRound>>(null)
const roundId = ref(0)
const swipeEntry = computed(() =>
  round.value?.mode === 'swipe' ? round.value.entries[0] : undefined,
)
watch(() => store.selection, nextRound, { immediate: true })
const nextRoute = computed(() => {
  const target = props.mode === 'play' ? 'results' : 'play'
  return props.copy ? `copy-${target}` : target
})
const search = ref('')
const status = ref<Rating | 'all'>('all')
const normalized = (text: string) => text.normalize('NFC').toLocaleLowerCase('de')
const resultRows = computed(() =>
  store.filtered
    .filter(
      ({ name, id }) =>
        normalized(name).includes(normalized(search.value.trim())) &&
        (status.value === 'all' || status.value === store.rating(id)),
    )
    .sort((a, b) => a.name.localeCompare(b.name, 'de')),
)

function nextRound() {
  if (props.mode !== 'play') return
  round.value = drawRound(store.openEntries, Math.random, preferences.roundWeights)
  roundId.value++
}

function complete(votes: RoundVote[]) {
  if (store.rateRound(votes)) nextRound()
}

function rateSwipe(id: string, value: Vote) {
  if (swipeEntry.value?.id === id) complete([{ id, value }])
}

function rateCurrent(value: Vote) {
  if (swipeEntry.value) rateSwipe(swipeEntry.value.id, value)
}
</script>
