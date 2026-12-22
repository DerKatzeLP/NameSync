<template>
  <template v-if="mode === 'import'">
    <h2 class="page-title">{{ t('links.open') }}</h2>
    <AppCard class="p-4 sm:p-5">
      <form class="space-y-3" @submit.prevent="open">
        <label class="block">
          {{ t('links.input') }}
          <input v-model="input" class="app-field mt-1 block w-full" required type="text" />
        </label>
        <AppButton tone="primary" type="submit">{{ t('links.open') }}</AppButton>
      </form>
    </AppCard>
    <AppCard
      v-if="payload?.kind === 'selection'"
      as="section"
      class="space-y-3 p-4 sm:p-5"
      tone="leaf"
    >
      <h2 class="text-xl font-semibold">{{ t('links.imported') }}</h2>
      <p>
        {{
          t('links.importSummary', {
            category: t(`app.genders.${payload.selection.filters.gender}`),
            nameList: t(`app.nameLists.${payload.selection.filters.nameList}`),
            votes: Object.keys(payload.selection.votes).length,
          })
        }}
      </p>
      <p>{{ t('links.copyNotice') }}</p>
      <div class="flex flex-wrap gap-3">
        <AppButton tone="primary" @click="edit(payload.selection)">
          {{ t('links.editCopy') }}
        </AppButton>
        <AppButton
          v-if="own"
          @click="show({ kind: 'comparison', left: own, right: payload.selection })"
        >
          {{ t('links.compareWithOwn') }}
        </AppButton>
      </div>
    </AppCard>
  </template>

  <template v-else>
    <h2 class="page-title">{{ t('links.compare') }}</h2>
    <AppCard class="p-4 sm:p-5">
      <form class="space-y-3" @submit.prevent="compare">
        <label class="block">
          {{ t('links.firstLink') }}
          <input v-model="first" class="app-field mt-1 block w-full" required type="text" />
        </label>
        <AppButton
          v-if="own"
          @click="first = makeSelectionUrl({ kind: 'selection', selection: own })"
        >
          {{ t('links.useOwn') }}
        </AppButton>
        <label class="block">
          {{ t('links.secondLink') }}
          <input v-model="second" class="app-field mt-1 block w-full" required type="text" />
        </label>
        <AppButton tone="primary" type="submit">{{ t('links.compare') }}</AppButton>
      </form>
    </AppCard>
    <template v-if="payload?.kind === 'comparison'">
      <ShareLink :label="t('links.comparisonUrl')" :url="makeSelectionUrl(payload)" />
      <label class="block">
        {{ t('links.filter') }}
        <select v-model="filter" class="app-field">
          <option value="all">{{ t('app.all') }}</option>
          <option value="same">{{ t('links.same') }}</option>
          <option value="outside">{{ t('links.outside') }}</option>
          <option v-for="group in groups" :key="group" :value="group">
            {{ t(`links.groups.${group}`) }}
          </option>
        </select>
      </label>
      <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <AppCard
          v-for="side in comparisonSides"
          :key="side.key"
          :aria-label="t('links.filterSummaryPerson', { person: t(`links.${side.key}`) })"
          class="min-w-0 p-3"
          role="group"
        >
          <h3 class="font-semibold">{{ t(`links.${side.key}`) }}</h3>
          <dl class="mt-2 grid gap-1 text-sm">
            <div class="grid grid-cols-[max-content_minmax(0,1fr)] gap-x-1">
              <dt class="font-medium">{{ t('links.filters.gender') }}:</dt>
              <dd class="inline">{{ t(`app.genders.${side.selection.filters.gender}`) }}</dd>
            </div>
            <div class="grid grid-cols-[max-content_minmax(0,1fr)] gap-x-1">
              <dt class="font-medium">{{ t('links.filters.nameList') }}:</dt>
              <dd>{{ t(`app.nameLists.${side.selection.filters.nameList}`) }}</dd>
            </div>
            <div class="grid grid-cols-[max-content_minmax(0,1fr)] gap-x-1">
              <dt class="font-medium">{{ t('links.filters.letters') }}:</dt>
              <dd>{{ summarizeLetters(side.selection) }}</dd>
            </div>
            <div class="grid grid-cols-[max-content_minmax(0,1fr)] gap-x-1">
              <dt class="font-medium">{{ t('links.filters.lengths') }}:</dt>
              <dd>
                {{
                  summarize(
                    side.selection.filters.lengths.map((length: string) =>
                      t(`app.lengths.${length}`),
                    ),
                  )
                }}
              </dd>
            </div>
            <div class="grid grid-cols-[max-content_minmax(0,1fr)] gap-x-1">
              <dt class="font-medium">{{ t('links.filters.hyphen') }}:</dt>
              <dd>{{ t(`app.hyphens.${side.selection.filters.hyphen}`) }}</dd>
            </div>
          </dl>
        </AppCard>
      </div>
      <p v-if="rows.length === 0" role="status">{{ t('app.noResults') }}</p>
      <ul v-else class="grid grid-cols-1 gap-2 md:grid-cols-2">
        <AppCard
          v-for="row in rows"
          :key="row.entry.id"
          :tone="
            row.group === 'favorite' ? 'leaf' : row.a === 'no' && row.b === 'no' ? 'petal' : 'paper'
          "
          as="li"
          class="min-w-0 p-4 wrap-anywhere"
        >
          <p class="font-semibold">{{ row.entry.name }}</p>
          <p class="text-sm text-muted">{{ t(`links.groups.${row.group}`) }}</p>
          <dl class="mt-2 grid grid-cols-2 gap-2">
            <div v-for="side in comparisonSides" :key="side.key">
              <dt class="font-medium">{{ t(`links.${side.key}`) }}</dt>
              <dd>{{ t(`app.ratings.${row[side.rating]}`) }}</dd>
              <dd v-if="row[side.outside]" class="text-sm text-muted">
                {{ t('links.outside') }}: {{ filterReason(row.entry, side.selection.filters) }}
              </dd>
            </div>
          </dl>
        </AppCard>
      </ul>
    </template>
  </template>
  <AppNotice v-if="error" role="alert" tone="error">
    {{ t(`links.${error}`) }}
  </AppNotice>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { catalog } from '@/catalog'
import { compareSelections, type ComparisonGroup, filterExclusions, groups } from '@/comparison'
import ShareLink from '@/components/ShareLink.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppNotice from '@/components/ui/AppNotice.vue'
import { filterLetters, type Filters, type Selection } from '@/selection'
import {
  type LinkPayload,
  makeSelectionUrl,
  readSelectionLink,
  selectionFragment,
  SelectionLinkError,
} from '@/selectionLink'
import { useSelectionStore } from '@/stores/selection'

const props = defineProps<{
  mode: 'import' | 'compare'
}>()
const { t } = useI18n()
const router = useRouter()
const route = useRoute()
const store = useSelectionStore()
const own = computed(() => store.ownSelection)
const input = ref('')
const first = ref('')
const second = ref('')
const payload = ref<LinkPayload>()
const error = ref<SelectionLinkError['reason']>()
const filter = ref<ComparisonGroup | 'all' | 'same' | 'outside'>('all')
const comparisonSides = computed(() =>
  payload.value?.kind === 'comparison'
    ? ([
        { key: 'first', selection: payload.value.left, rating: 'a', outside: 'outsideLeft' },
        { key: 'second', selection: payload.value.right, rating: 'b', outside: 'outsideRight' },
      ] as const)
    : [],
)

function summarize(values: string[]) {
  return values.length > 0 ? values.join(', ') : t('app.none')
}

function summarizeLetters(selection: Selection) {
  const letters = selection.filters.letters
  const available = filterLetters(catalog, selection.filters.gender, selection.filters.nameList)
  return letters.length === available.length
    ? t('app.all')
    : `${letters.length} ${t('links.selectedLetters')}: ${summarize(letters)}`
}

function filterReason(entry: (typeof catalog)[number], filters: Filters) {
  return filterExclusions(entry, filters)
    .map((reason) => t(`links.filters.excluded.${reason}`))
    .join(', ')
}

watch(
  () => route.hash,
  (hash) => {
    error.value = undefined
    payload.value = undefined
    filter.value = 'all'
    if (!hash.startsWith('#ns=')) {
      input.value = ''
      first.value = ''
      second.value = ''
      return
    }
    try {
      const data = readSelectionLink(hash)
      payload.value = data
      if (data.kind === 'comparison') {
        first.value = makeSelectionUrl({ kind: 'selection', selection: data.left })
        second.value = makeSelectionUrl({ kind: 'selection', selection: data.right })
      } else {
        input.value = makeSelectionUrl(data)
      }
    } catch (cause) {
      if (!(cause instanceof SelectionLinkError)) throw cause
      error.value = cause.reason
    }
  },
  { immediate: true },
)

const rows = computed(() => {
  if (payload.value?.kind !== 'comparison') return []
  return compareSelections(catalog, payload.value.left, payload.value.right).filter(
    (row) =>
      filter.value === 'all' ||
      filter.value === row.group ||
      (filter.value === 'same' && row.same) ||
      (filter.value === 'outside' && (row.outsideLeft || row.outsideRight)),
  )
})

function parse(action: () => LinkPayload) {
  try {
    show(action())
  } catch (cause) {
    if (!(cause instanceof SelectionLinkError)) throw cause
    error.value = cause.reason
  }
}

function show(data: LinkPayload) {
  error.value = undefined
  void router.push({
    name: data.kind === 'comparison' ? 'compare' : 'import',
    hash: selectionFragment(data),
  })
}

function edit(selection: Selection) {
  store.openCopy(selection)
  void router.push({ name: 'copy-results' })
}

function open() {
  parse(() => readSelectionLink(input.value))
}

function compare() {
  parse(() => {
    const left = readSelectionLink(first.value)
    const right = readSelectionLink(second.value)
    if (left.kind !== 'selection' || right.kind !== 'selection')
      throw new SelectionLinkError('invalidLink')
    return { kind: 'comparison', left: left.selection, right: right.selection }
  })
}
</script>
