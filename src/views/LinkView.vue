<template>
  <template v-if="mode === 'import'">
    <h1 class="text-3xl font-bold">{{ t('links.open') }}</h1>
    <form class="space-y-3" @submit.prevent="open">
      <label class="block">
        {{ t('links.input') }}
        <input v-model="input" class="link-input" required type="text" />
      </label>
      <button class="link-action" type="submit">{{ t('links.open') }}</button>
    </form>
    <section
      v-if="payload?.kind === 'selection'"
      class="space-y-3 rounded-xl border border-slate-300 p-4"
    >
      <h2 class="text-xl font-semibold">{{ t('links.imported') }}</h2>
      <p>
        {{
          t('links.importSummary', {
            category: t(`app.genders.${payload.selection.filters.gender}`),
            votes: Object.keys(payload.selection.votes).length,
          })
        }}
      </p>
      <p>{{ t('links.copyNotice') }}</p>
      <button class="link-action" @click="edit(payload.selection)">
        {{ t('links.editCopy') }}
      </button>
      <button
        v-if="own"
        class="link-action ml-2"
        @click="show({ kind: 'comparison', left: own, right: payload.selection })"
      >
        {{ t('links.compareWithOwn') }}
      </button>
    </section>
  </template>

  <template v-else>
    <h1 class="text-3xl font-bold">{{ t('links.compare') }}</h1>
    <form class="space-y-3" @submit.prevent="compare">
      <label class="block">
        {{ t('links.firstLink') }}
        <input v-model="first" class="link-input" required type="text" />
      </label>
      <button
        v-if="own"
        class="link-action"
        type="button"
        @click="first = makeSelectionUrl({ kind: 'selection', selection: own })"
      >
        {{ t('links.useOwn') }}
      </button>
      <label class="block">
        {{ t('links.secondLink') }}
        <input v-model="second" class="link-input" required type="text" />
      </label>
      <button class="link-action" type="submit">{{ t('links.compare') }}</button>
    </form>
    <template v-if="payload?.kind === 'comparison'">
      <ShareLink :label="t('links.comparisonUrl')" :url="makeSelectionUrl(payload)" />
      <label class="block">
        {{ t('links.filter') }}
        <select v-model="filter" class="link-action">
          <option value="all">{{ t('app.all') }}</option>
          <option value="same">{{ t('links.same') }}</option>
          <option value="outside">{{ t('links.outside') }}</option>
          <option v-for="group in groups" :key="group" :value="group">
            {{ t(`links.groups.${group}`) }}
          </option>
        </select>
      </label>
      <p v-if="rows.length === 0" role="status">{{ t('app.noResults') }}</p>
      <ul v-else class="space-y-2">
        <li v-for="row in rows" :key="row.entry.id" class="rounded-lg border border-slate-300 p-3">
          <p class="font-semibold">{{ row.entry.name }}</p>
          <p class="text-sm text-slate-700">{{ t(`links.groups.${row.group}`) }}</p>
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
        </li>
      </ul>
    </template>
  </template>
  <p v-if="error" class="rounded-lg bg-red-50 p-3 text-red-900" role="alert">
    {{ t(`links.${error}`) }}
  </p>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { demoCatalog } from '@/catalog/demo'
import { compareSelections, type ComparisonGroup, groups } from '@/comparison'
import ShareLink from '@/components/ShareLink.vue'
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
  return compareSelections(demoCatalog, payload.value.left, payload.value.right).filter(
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

<style scoped>
.link-input {
  display: block;
  width: 100%;
  margin-top: 0.25rem;
}
.link-action,
.link-input {
  border: 1px solid #94a3b8;
  border-radius: 0.5rem;
  min-height: 44px;
  padding: 0.5rem 0.75rem;
}
</style>
