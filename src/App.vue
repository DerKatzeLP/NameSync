<template>
  <header
    class="mx-auto flex w-full max-w-2xl flex-wrap items-center justify-between gap-2 px-5 py-4"
  >
    <RouterLink
      class="inline-flex min-h-11 items-center gap-2 rounded-xl text-lg font-extrabold text-garden"
      :to="{ name: 'home' }"
    >
      <span
        class="grid size-9 shrink-0 place-items-center rounded-full bg-peach"
        aria-hidden="true"
      >
        <i class="pi pi-heart leading-none"></i>
      </span>
      NameSync
    </RouterLink>
    <nav class="flex items-center gap-2 text-sm sm:gap-4" :aria-label="t('app.navigation')">
      <AppButton :aria-label="t('aboutView.title')" :to="{ name: 'about' }" tone="quiet">
        <i class="pi pi-info-circle text-xl" aria-hidden="true"></i>
      </AppButton>
      <AppButton
        target="_blank"
        rel="noopener noreferrer"
        :aria-label="t('settings.issues')"
        :href="appConfig.issueUrl"
        tone="quiet"
      >
        <svg
          class="size-5"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-width="1.75"
          viewBox="0 0 24 24"
        >
          <rect width="10" height="12" rx="5" x="7" y="8" />
          <path
            d="M9 8V7a3 3 0 0 1 6 0v1M9 5 7 3m8 2 2-2M12 9v11M4 8l3 3m10 0 3-3M3 14h4m10 0h4M4 20l3-3m10 0 3 3"
          />
        </svg>
      </AppButton>
      <AppButton @click="openSettings" :aria-label="t('app.settings')" tone="quiet">
        <i class="pi pi-cog text-xl" aria-hidden="true"></i>
      </AppButton>
    </nav>
  </header>

  <PwaStatus v-if="pwaEnabled" />

  <main class="mx-auto w-full max-w-2xl flex-1 space-y-5 px-5 pb-5 flex flex-col">
    <template v-if="route.name !== 'about' && !route.meta.legal">
      <AppNotice v-if="store.storageError" role="alert" tone="error">
        {{ t(`app.${store.storageError}`) }}
      </AppNotice>
    </template>
    <RouterView v-slot="{ Component }">
      <component :is="Component" :key="route.path" />
    </RouterView>
  </main>

  <footer v-if="!route.meta.hideFooter" class="sticky bottom-0 z-10 w-full shrink-0 bg-canvas">
    <nav
      class="mx-auto flex justify-around max-w-2xl flex-wrap gap-x-4 border-t border-line px-5 text-sm"
      :aria-label="t('legal.navigation')"
    >
      <RouterLink class="app-link" :to="{ name: 'imprint' }">
        {{ t('legal.imprint.title') }}
      </RouterLink>
      <RouterLink class="app-link" :to="{ name: 'privacy' }">
        {{ t('legal.privacy.title') }}
      </RouterLink>
    </nav>
  </footer>

  <dialog
    ref="settings"
    class="m-auto max-h-[90dvh] w-[min(90%,30rem)] overflow-y-auto rounded-panel border border-line bg-paper p-5 text-ink shadow-panel backdrop:bg-ink/50"
    aria-labelledby="settings-title"
    @close="closeSettings"
  >
    <h2 id="settings-title" class="mb-3 text-xl font-semibold">
      {{ t(resetStep ? 'app.reset' : 'app.settings') }}
    </h2>
    <p v-if="resetStep" class="mb-4">{{ t('app.resetDescription') }}</p>
    <template v-if="settingsOpen && !resetStep">
      <div class="mb-4 space-y-2 border-b border-line pb-4">
        <label class="inline-flex min-h-11 items-center gap-2 font-semibold">
          <input
            @change="switchTestMode"
            type="checkbox"
            :checked="preferences.testMode"
            aria-describedby="test-mode-help"
          />
          {{ t('settings.testMode') }}
        </label>
        <p id="test-mode-help" class="text-sm text-muted">{{ t('settings.testModeHelp') }}</p>
        <AppNotice v-if="preferences.testModeError" role="alert" tone="error">
          {{ t('settings.testModeError') }}
        </AppNotice>
      </div>
      <RoundWeightSettings @saved="settings?.close()" />
    </template>
    <AppNotice
      v-if="resetStep && store.storageError === 'resetError'"
      class="mb-4"
      role="alert"
      tone="error"
    >
      {{ t('app.resetError') }}
    </AppNotice>
    <div class="flex flex-wrap gap-3">
      <AppButton @click="settings?.close()" autofocus>
        {{ t('app.cancel') }}
      </AppButton>
      <AppButton v-if="!resetStep && store.ownSelection && !store.isCopy" @click="confirmReset">
        {{ t('app.reset') }}
      </AppButton>
      <AppButton
        v-else-if="resetStep"
        @click="removeSelection"
        :disabled="remaining > 0"
        tone="danger"
      >
        {{ remaining > 0 ? t('app.deleteWait', { seconds: remaining }) : t('app.delete') }}
      </AppButton>
    </div>
  </dialog>
</template>

<script lang="ts" setup>
import { useIntervalFn } from '@vueuse/core'
import { ref, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { appConfig } from '@/app.config'
import PwaStatus from '@/components/PwaStatus.vue'
import RoundWeightSettings from '@/components/RoundWeightSettings.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppNotice from '@/components/ui/AppNotice.vue'
import { usePreferencesStore } from '@/stores/preferences'
import { useSelectionStore } from '@/stores/selection'

const { t } = useI18n()
const pwaEnabled = import.meta.env.MODE !== 'single'
const store = useSelectionStore()
const preferences = usePreferencesStore()
const route = useRoute()
const router = useRouter()
const settings = useTemplateRef<HTMLDialogElement>('settings')
const settingsOpen = ref(false)
const resetStep = ref(false)
const remaining = ref(0)
let deadline = 0

const timer = useIntervalFn(
  () => {
    remaining.value = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
    if (remaining.value === 0) timer.pause()
  },
  100,
  { immediate: false },
)

watch(
  () => route.fullPath,
  () => {
    if (settings.value?.open) settings.value.close()
  },
)

function openSettings() {
  closeSettings()
  settingsOpen.value = true
  settings.value?.showModal()
}

function switchTestMode(event: Event) {
  const checkbox = event.target as HTMLInputElement
  if (!preferences.setTestMode(checkbox.checked)) {
    checkbox.checked = preferences.testMode
    return
  }
  settings.value?.close()
  void router.replace({ name: 'home' })
}

function confirmReset() {
  resetStep.value = true
  remaining.value = appConfig.resetDelaySeconds
  deadline = Date.now() + remaining.value * 1000
  timer.resume()
}

function closeSettings() {
  timer.pause()
  settingsOpen.value = false
  resetStep.value = false
  remaining.value = 0
}

function removeSelection() {
  if (Date.now() < deadline || !store.reset()) return
  settings.value?.close()
  void router.replace({ name: 'home' })
}
</script>
