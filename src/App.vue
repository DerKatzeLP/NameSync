<template>
  <header class="mx-auto flex max-w-2xl items-center justify-between gap-3 px-5 py-4">
    <button class="text-lg font-bold text-emerald-800" @click="goHome">
      <i aria-hidden="true" class="pi pi-heart mr-1"></i> NameSync
    </button>
    <nav :aria-label="t('app.navigation')" class="flex items-center gap-4">
      <button class="underline" @click="screen = 'about'">{{ t('aboutView.title') }}</button>
      <button
        v-if="store.ownSelection && !store.isCopy"
        :aria-label="t('app.settings')"
        @click="openSettings"
      >
        <i aria-hidden="true" class="pi pi-cog text-xl"></i>
      </button>
    </nav>
  </header>

  <AboutView v-if="screen === 'about'" />
  <main v-else class="mx-auto max-w-2xl space-y-5 px-5 pb-10 pt-4">
    <p class="rounded-lg bg-amber-50 p-3 text-sm text-amber-950">{{ t('app.demo') }}</p>
    <p v-if="store.storageError" class="rounded-lg bg-red-50 p-3 text-red-900" role="alert">
      {{ t(`app.${store.storageError}`) }}
    </p>

    <template v-if="screen === 'home'">
      <h1>{{ t('app.title') }}</h1>
      <p>{{ t('app.intro') }}</p>
      <div class="flex flex-wrap gap-3">
        <button v-if="store.selection" class="action primary" @click="screen = 'play'">
          {{ t('app.resume') }}
        </button>
        <button class="action" @click="openWizard(false)">{{ t('app.newRound') }}</button>
        <button class="action" @click="screen = 'import'">{{ t('links.open') }}</button>
        <button class="action" @click="screen = 'compare'">{{ t('links.compare') }}</button>
      </div>
    </template>

    <LinkView
      v-else-if="screen === 'import' || screen === 'compare'"
      :mode="screen"
      :payload="linkPayload"
      :initial-error="linkError"
      :own="store.ownSelection"
      @opened="showLink"
      @edit="editCopy"
    />

    <template v-else-if="screen === 'wizard'">
      <h1>{{ t(editing ? 'app.editFilters' : 'app.newRound') }}</h1>
      <p>{{ t('app.step', { step }) }}</p>
      <form class="space-y-5" @submit.prevent="advance">
        <fieldset v-if="step === 1">
          <legend>{{ t('app.gender') }}</legend>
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
          <legend>{{ t('app.letters') }}</legend>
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
            <legend>{{ t('app.length') }}</legend>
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
        <p v-if="step === 3 && !editing && store.selection">{{ t('app.replaceRound') }}</p>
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

    <template v-else>
      <p v-if="store.isCopy" class="rounded-lg bg-sky-50 p-3">{{ t('links.copyNotice') }}</p>
      <div class="flex flex-wrap gap-3">
        <button class="action" @click="screen = screen === 'play' ? 'results' : 'play'">
          {{ t(screen === 'play' ? 'app.results' : 'app.resume') }}
        </button>
        <button class="action" @click="openWizard(true)">{{ t('app.editFilters') }}</button>
      </div>
      <p>
        {{
          t('app.progress', {
            rated: store.filtered.length - store.openCount,
            open: store.openCount,
          })
        }}
      </p>

      <template v-if="screen === 'play'">
        <h1>{{ t('app.playTitle') }}</h1>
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
        <h1>{{ t('app.results') }}</h1>
        <ShareLink
          v-if="store.selection"
          :label="t('links.selectionUrl')"
          :url="makeSelectionUrl({ kind: 'selection', selection: store.selection })"
        />
        <div class="flex flex-wrap gap-3">
          <label>
            {{ t('app.search') }}
            <input v-model="search" class="action" type="search" />
          </label>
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
        <details
          v-for="entry in resultRows"
          :key="entry.id"
          class="rounded-lg border border-slate-300"
        >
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
  </main>

  <dialog
    ref="settings"
    aria-labelledby="settings-title"
    class="m-auto w-[min(90%,30rem)] rounded-xl p-5 backdrop:bg-black/40"
    @close="closeSettings"
  >
    <h2 id="settings-title" class="mb-3 text-xl font-semibold">
      {{ t(resetStep ? 'app.reset' : 'app.settings') }}
    </h2>
    <p v-if="resetStep" class="mb-4">{{ t('app.resetDescription') }}</p>
    <p
      v-if="resetStep && store.storageError === 'resetError'"
      class="mb-4 text-red-900"
      role="alert"
    >
      {{ t('app.resetError') }}
    </p>
    <div class="flex flex-wrap gap-3">
      <button autofocus class="action bg-slate-100" @click="settings?.close()">
        {{ t('app.cancel') }}
      </button>
      <button v-if="!resetStep" class="action" @click="confirmReset">{{ t('app.reset') }}</button>
      <button
        v-else
        :disabled="remaining > 0"
        class="action bg-red-700 text-white"
        @click="removeSelection"
      >
        {{ remaining > 0 ? t('app.deleteWait', { seconds: remaining }) : t('app.delete') }}
      </button>
    </div>
  </dialog>
</template>

<script lang="ts" setup>
import { useEventListener, useIntervalFn } from '@vueuse/core'
import { computed, ref, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { appConfig } from '@/app.config'
import { demoCatalog } from '@/catalog/demo'
import ShareLink from '@/components/ShareLink.vue'
import {
  availableLetters,
  type Filters,
  genders,
  hyphenOptions,
  lengths,
  makeFilters,
  matches,
  type Rating,
  ratings,
  type Selection,
} from '@/selection'
import {
  type LinkPayload,
  makeSelectionUrl,
  readSelectionLink,
  SelectionLinkError,
} from '@/selectionLink'
import { useSelectionStore } from '@/stores/selection'
import AboutView from '@/views/AboutView.vue'
import LinkView from '@/views/LinkView.vue'

const { t } = useI18n()
const store = useSelectionStore()
store.restore()

const screen = ref<'home' | 'wizard' | 'play' | 'results' | 'about' | 'import' | 'compare'>('home')
const linkPayload = ref<LinkPayload>()
const linkError = ref<SelectionLinkError['reason']>()
const step = ref(1)
const editing = ref(false)
const draft = ref<Filters>()
const search = ref('')
const status = ref<Rating | 'all'>('all')
const ratingColors = { yes: 'bg-emerald-100', open: 'bg-amber-100', no: 'bg-red-100' }
const settings = useTemplateRef<HTMLDialogElement>('settings')
const resetStep = ref(false)
const remaining = ref(0)
let deadline = 0
let gesture: { id: number; x: number; y: number; nameId: string } | null = null

const letters = computed(() =>
  draft.value ? availableLetters(demoCatalog, draft.value.gender) : [],
)
const hitCount = computed(() => {
  const filters = draft.value
  return filters ? demoCatalog.filter((entry) => matches(entry, filters)).length : 0
})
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
const timer = useIntervalFn(
  () => {
    remaining.value = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
    if (remaining.value === 0) timer.pause()
  },
  100,
  { immediate: false },
)

function goHome() {
  store.closeCopy()
  linkPayload.value = undefined
  linkError.value = undefined
  if (location.hash.startsWith('#ns=')) {
    history.replaceState(history.state, '', `${location.pathname}${location.search}`)
  }
  screen.value = 'home'
}

function showLink(payload: LinkPayload) {
  store.closeCopy()
  linkError.value = undefined
  linkPayload.value = payload
  screen.value = payload.kind === 'comparison' ? 'compare' : 'import'
}

function openFragment() {
  if (!location.hash.startsWith('#ns=')) return
  try {
    showLink(readSelectionLink(location.hash))
  } catch (cause) {
    if (!(cause instanceof SelectionLinkError)) throw cause
    store.closeCopy()
    linkPayload.value = undefined
    linkError.value = cause.reason
    screen.value = 'import'
  }
}

function editCopy(selection: Selection) {
  store.openCopy(selection)
  search.value = ''
  status.value = 'all'
  screen.value = 'results'
}

openFragment()
useEventListener(window, 'hashchange', () => {
  if (location.hash.startsWith('#ns=')) openFragment()
  else goHome()
})

function openWizard(keepVotes: boolean) {
  const saved = store.selection?.filters
  editing.value = keepVotes
  draft.value =
    keepVotes && saved
      ? { ...saved, letters: [...saved.letters], lengths: [...saved.lengths] }
      : undefined
  step.value = 1
  screen.value = 'wizard'
}

function advance() {
  if (!draft.value) return
  if (step.value < 3) {
    step.value++
  } else if (hitCount.value > 0) {
    store.configure(draft.value, editing.value)
    search.value = ''
    status.value = 'all'
    screen.value = 'play'
  }
}

function back() {
  if (step.value > 1) step.value--
  else screen.value = editing.value ? 'play' : 'home'
}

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

function openSettings() {
  closeSettings()
  settings.value?.showModal()
}

function confirmReset() {
  resetStep.value = true
  remaining.value = appConfig.resetDelaySeconds
  deadline = Date.now() + remaining.value * 1000
  timer.resume()
}

function closeSettings() {
  timer.pause()
  resetStep.value = false
  remaining.value = 0
}

function removeSelection() {
  if (Date.now() < deadline || !store.reset()) return
  settings.value?.close()
  draft.value = undefined
  search.value = ''
  status.value = 'all'
  screen.value = 'home'
}
</script>

<style scoped>
h1 {
  font-size: 1.875rem;
  font-weight: 700;
}
legend {
  margin-bottom: 0.5rem;
  font-weight: 600;
}
.action {
  border: 1px solid #94a3b8;
  border-radius: 0.5rem;
  min-height: 44px;
  padding: 0.5rem 0.75rem;
}
.action.primary {
  color: white;
  background: #065f46;
  border-color: #065f46;
}
.action:disabled {
  opacity: 0.55;
}
.action[aria-pressed='true'] {
  outline: 2px solid #0f172a;
  outline-offset: 1px;
}
</style>
