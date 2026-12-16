<template>
  <AppNotice v-if="copy">{{ t('links.copyNotice') }}</AppNotice>
  <div class="flex flex-wrap gap-3">
    <AppButton :to="{ name: nextRoute }">
      {{ t(mode === 'play' ? 'app.results' : 'app.resume') }}
    </AppButton>
    <AppButton :to="{ name: copy ? 'copy-filters' : 'edit-filters' }">{{
      t('app.editFilters')
    }}</AppButton>
  </div>
  <p>
    {{
      t('app.progress', { rated: store.filtered.length - store.openCount, open: store.openCount })
    }}
  </p>

  <template v-if="mode === 'play'">
    <h1 class="page-title">{{ t('app.playTitle') }}</h1>
    <AppCard
      v-if="store.current"
      class="grid min-h-48 touch-pan-y place-items-center p-6 text-center select-none sm:min-h-60"
      tone="leaf"
      @pointercancel="gesture = null"
      @pointerdown="startSwipe"
      @pointerup="endSwipe"
    >
      <p
        aria-live="polite"
        class="text-4xl font-extrabold break-words text-garden-dark sm:text-5xl"
      >
        {{ store.current.name }}
      </p>
    </AppCard>
    <p v-else role="status">{{ t('app.noOpen') }}</p>
    <div v-if="store.current" class="flex justify-center gap-3">
      <AppButton tone="no" @click="rateCurrent('no')">
        <i aria-hidden="true" class="pi pi-arrow-left"></i>
        {{ t('app.ratings.no') }}
      </AppButton>
      <AppButton tone="yes" @click="rateCurrent('yes')">
        {{ t('app.ratings.yes') }}
        <i aria-hidden="true" class="pi pi-arrow-right"></i>
      </AppButton>
    </div>
  </template>

  <template v-else>
    <h1 class="page-title">{{ t('app.results') }}</h1>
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
          <i aria-hidden="true" class="pi pi-chevron-down ml-2"></i>
        </span>
      </summary>
      <div class="flex flex-wrap gap-2 border-t border-line p-3">
        <AppButton
          v-for="rating in ratings"
          :key="rating"
          :aria-pressed="store.rating(entry.id) === rating"
          :tone="rating"
          class="flex-1"
          @click="store.rate(entry.id, rating)"
        >
          {{ t(`app.ratings.${rating}`) }}
        </AppButton>
      </div>
    </AppCard>
  </template>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { appConfig } from '@/app.config'
import ShareLink from '@/components/ShareLink.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppNotice from '@/components/ui/AppNotice.vue'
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
