<template>
  <p v-if="copy" class="rounded-lg bg-sky-50 p-3">{{ t('links.copyNotice') }}</p>
  <div class="flex flex-wrap gap-3">
    <RouterLink :to="{ name: nextRoute }" class="action">
      {{ t(mode === 'play' ? 'app.results' : 'app.resume') }}
    </RouterLink>
    <RouterLink :to="{ name: copy ? 'copy-filters' : 'edit-filters' }" class="action">{{
      t('app.editFilters')
    }}</RouterLink>
  </div>
  <p>
    {{
      t('app.progress', { rated: store.filtered.length - store.openCount, open: store.openCount })
    }}
  </p>

  <template v-if="mode === 'play'">
    <h1 class="text-3xl font-bold">{{ t('app.playTitle') }}</h1>
    <div
      v-if="store.current"
      class="touch-pan-y select-none rounded-2xl bg-emerald-50 p-10 text-center"
      @pointercancel="gesture = null"
      @pointerdown="startSwipe"
      @pointerup="endSwipe"
    >
      <p aria-live="polite" class="text-4xl font-semibold text-emerald-950">
        {{ store.current.name }}
      </p>
    </div>
    <p v-else role="status">{{ t('app.noOpen') }}</p>
    <div v-if="store.current" class="flex justify-center gap-3">
      <button class="action bg-red-100" @click="rateCurrent('no')">
        {{ t('app.ratings.no') }}
      </button>
      <button class="action bg-emerald-100" @click="rateCurrent('yes')">
        {{ t('app.ratings.yes') }}
      </button>
    </div>
  </template>

  <template v-else>
    <h1 class="text-3xl font-bold">{{ t('app.results') }}</h1>
    <ShareLink
      v-if="store.selection"
      :label="t('links.selectionUrl')"
      :url="makeSelectionUrl({ kind: 'selection', selection: store.selection })"
    />
    <div class="flex flex-wrap gap-3">
      <label>{{ t('app.search') }} <input v-model="search" class="action" type="search" /></label>
      <label>
        {{ t('app.status') }}
        <select v-model="status" class="action">
          <option value="all">{{ t('app.all') }}</option>
          <option v-for="rating in ratings" :key="rating" :value="rating">
            {{ t(`app.ratings.${rating}`) }}
          </option>
        </select>
      </label>
    </div>
    <p v-if="resultRows.length === 0" role="status">{{ t('app.noResults') }}</p>
    <details v-for="entry in resultRows" :key="entry.id" class="rounded-lg border border-slate-300">
      <summary class="flex cursor-pointer list-none items-center justify-between gap-3 p-3">
        <span>{{ entry.name }}</span>
        <span class="text-sm text-slate-700"
          >{{ t(`app.ratings.${store.rating(entry.id)}`) }}
          <i aria-hidden="true" class="pi pi-chevron-down ml-2"></i>
        </span>
      </summary>
      <div class="flex flex-wrap gap-2 border-t border-slate-200 p-3">
        <button
          v-for="rating in ratings"
          :key="rating"
          :aria-pressed="store.rating(entry.id) === rating"
          :class="ratingColors[rating]"
          class="action flex-1"
          @click="store.rate(entry.id, rating)"
        >
          {{ t(`app.ratings.${rating}`) }}
        </button>
      </div>
    </details>
  </template>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { appConfig } from '@/app.config'
import ShareLink from '@/components/ShareLink.vue'
import { type Rating, ratings } from '@/selection'
import { makeSelectionUrl } from '@/selectionLink'
import { useSelectionStore } from '@/stores/selection'

const props = defineProps<{ mode: 'play' | 'results'; copy?: boolean }>()
const { t } = useI18n()
const store = useSelectionStore()
const nextRoute = computed(() => {
  const target = props.mode === 'play' ? 'results' : 'play'
  return props.copy ? `copy-${target}` : target
})
const search = ref('')
const status = ref<Rating | 'all'>('all')
const ratingColors = { yes: 'bg-emerald-100', open: 'bg-amber-100', no: 'bg-red-100' }
let gesture: { id: number; x: number; y: number; nameId: string } | null = null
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

function rateCurrent(rating: Rating) {
  if (store.current) store.rate(store.current.id, rating)
}

function startSwipe(event: PointerEvent) {
  if (event.pointerType === 'mouse' || !event.isPrimary || !store.current) return
  gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, nameId: store.current.id }
  if (event.currentTarget instanceof HTMLElement)
    event.currentTarget.setPointerCapture(event.pointerId)
}

function endSwipe(event: PointerEvent) {
  if (!gesture || event.pointerId !== gesture.id) return
  const { x, y, nameId } = gesture
  gesture = null
  const dx = event.clientX - x
  const dy = event.clientY - y
  if (
    store.current?.id === nameId &&
    Math.abs(dx) >= appConfig.swipeDistance &&
    Math.abs(dx) > Math.abs(dy)
  ) {
    rateCurrent(dx > 0 ? 'yes' : 'no')
  }
}
</script>
