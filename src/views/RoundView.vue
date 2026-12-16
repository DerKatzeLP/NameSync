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
    <SwipeCard :entry="store.current" @vote="store.rate" />
    <p v-if="!store.current" role="status">{{ t('app.noOpen') }}</p>
    <div v-if="store.current" class="flex justify-center gap-3">
      <AppButton @click="rateCurrent('no')" tone="no">
        <i class="pi pi-arrow-left" aria-hidden="true"></i>
        {{ t('app.ratings.no') }}
      </AppButton>
      <AppButton @click="rateCurrent('yes')" tone="yes">
        {{ t('app.ratings.yes') }}
        <i class="pi pi-arrow-right" aria-hidden="true"></i>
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
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import ShareLink from '@/components/ShareLink.vue'
import SwipeCard from '@/components/SwipeCard.vue'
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
</script>
