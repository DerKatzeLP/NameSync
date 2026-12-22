<template>
  <template v-if="mode === 'import'">
    <h2 class="page-title">{{ t('links.open') }}</h2>
    <AppCard class="p-4 sm:p-5">
      <form class="space-y-3" @submit.prevent="open">
        <label class="block">
          {{ t('links.input') }}
          <input v-model="input" class="app-field mt-1 block w-full" type="text" required />
        </label>
        <AppButton type="submit" tone="primary">{{ t('links.open') }}</AppButton>
      </form>
    </AppCard>
    <AppCard
      v-if="payload?.kind === 'selection'"
      class="space-y-3 p-4 sm:p-5"
      as="section"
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
        <AppButton @click="edit(payload.selection)" tone="primary">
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
          <input v-model="first" class="app-field mt-1 block w-full" type="text" required />
        </label>
        <AppButton
          v-if="own"
          @click="first = makeSelectionUrl({ kind: 'selection', selection: own })"
        >
          {{ t('links.useOwn') }}
        </AppButton>
        <label class="block">
          {{ t('links.secondLink') }}
          <input v-model="second" class="app-field mt-1 block w-full" type="text" required />
        </label>
        <AppButton type="submit" tone="primary">{{ t('links.compare') }}</AppButton>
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
      <p v-if="rows.length === 0" role="status">{{ t('app.noResults') }}</p>
      <ul v-else class="grid grid-cols-1 gap-2 md:grid-cols-2">
        <AppCard
          v-for="row in rows"
          class="min-w-0 p-4 wrap-anywhere"
          :key="row.entry.id"
          :tone="row.group === 'favorite' ? 'leaf' : 'paper'"
          as="li"
        >
          <p class="font-semibold">{{ row.entry.name }}</p>
          <p class="text-sm text-muted">{{ t(`links.groups.${row.group}`) }}</p>
          <dl class="mt-2 grid grid-cols-2 gap-2">
            <div
              v-for="{ side, rating, outside } in [
                { side: 'first', rating: row.a, outside: row.outsideLeft },
                { side: 'second', rating: row.b, outside: row.outsideRight },
              ]"
              :key="side"
            >
              <dt class="font-medium">{{ t(`links.${side}`) }}</dt>
              <dd v-if="!outside || rating !== 'open'">{{ t(`app.ratings.${rating}`) }}</dd>
              <dd v-if="outside">{{ t('links.outside') }}</dd>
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
import { compareSelections, type ComparisonGroup, groups } from '@/comparison'
import ShareLink from '@/components/ShareLink.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppNotice from '@/components/ui/AppNotice.vue'
import type { Selection } from '@/selection'
import {
  type LinkPayload,
  makeSelectionUrl,
  readSelectionLink,
  selectionFragment,
  SelectionLinkError,
} from '@/selectionLink'
import { useSelectionStore } from '@/stores/selection'

defineProps<{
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
