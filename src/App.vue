<template>
  <header
    class="mx-auto flex w-full max-w-2xl flex-wrap items-center justify-between gap-2 px-5 py-4"
  >
    <RouterLink
      :to="{ name: 'home' }"
      class="inline-flex min-h-11 items-center gap-2 rounded-xl text-lg font-extrabold text-garden"
    >
      <span
        aria-hidden="true"
        class="grid size-9 shrink-0 place-items-center rounded-full bg-peach"
      >
        <i class="pi pi-heart leading-none"></i>
      </span>
      NameSync
    </RouterLink>
    <nav :aria-label="t('app.navigation')" class="flex items-center gap-2 text-sm sm:gap-4">
      <RouterLink :to="{ name: 'about' }" class="app-link">{{ t('aboutView.title') }}</RouterLink>
      <AppButton
        v-if="store.ownSelection && !store.isCopy"
        :aria-label="t('app.settings')"
        tone="quiet"
        @click="openSettings"
      >
        <i aria-hidden="true" class="pi pi-cog text-xl"></i>
      </AppButton>
    </nav>
  </header>

  <PwaStatus />

  <main class="mx-auto w-full max-w-2xl flex-1 space-y-5 px-5 pb-10 pt-4">
    <template v-if="route.name !== 'about' && !route.meta.legal">
      <AppNotice tone="warning">{{ t('app.demo') }}</AppNotice>
      <AppNotice v-if="store.storageError" role="alert" tone="error">
        {{ t(`app.${store.storageError}`) }}
      </AppNotice>
    </template>
    <RouterView v-slot="{ Component }">
      <component :is="Component" :key="route.path" />
    </RouterView>
  </main>

  <footer
    class="sticky bottom-0 z-10 w-full shrink-0 bg-canvas pb-[max(0.5rem,env(safe-area-inset-bottom))]"
  >
    <nav
      :aria-label="t('legal.navigation')"
      class="mx-auto flex justify-around max-w-2xl flex-wrap gap-x-4 border-t border-line px-5 pt-2 text-sm"
    >
      <RouterLink :to="{ name: 'imprint' }" class="app-link no-underline hover:text-garden-dark">
        {{ t('legal.imprint.title') }}
      </RouterLink>
      <RouterLink :to="{ name: 'privacy' }" class="app-link no-underline hover:text-garden-dark">
        {{ t('legal.privacy.title') }}
      </RouterLink>
    </nav>
  </footer>

  <dialog
    ref="settings"
    aria-labelledby="settings-title"
    class="m-auto w-[min(90%,30rem)] rounded-panel border border-line bg-paper p-5 text-ink shadow-panel backdrop:bg-ink/50"
    @close="closeSettings"
  >
    <h2 id="settings-title" class="mb-3 text-xl font-semibold">
      {{ t(resetStep ? 'app.reset' : 'app.settings') }}
    </h2>
    <p v-if="resetStep" class="mb-4">{{ t('app.resetDescription') }}</p>
    <AppNotice
      v-if="resetStep && store.storageError === 'resetError'"
      class="mb-4"
      role="alert"
      tone="error"
    >
      {{ t('app.resetError') }}
    </AppNotice>
    <div class="flex flex-wrap gap-3">
      <AppButton autofocus @click="settings?.close()">
        {{ t('app.cancel') }}
      </AppButton>
      <AppButton v-if="!resetStep" @click="confirmReset">{{ t('app.reset') }}</AppButton>
      <AppButton v-else :disabled="remaining > 0" tone="danger" @click="removeSelection">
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
import AppButton from '@/components/ui/AppButton.vue'
import AppNotice from '@/components/ui/AppNotice.vue'
import { useSelectionStore } from '@/stores/selection'

const { t } = useI18n()
const store = useSelectionStore()
const route = useRoute()
const router = useRouter()
const settings = useTemplateRef<HTMLDialogElement>('settings')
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
  void router.replace({ name: 'home' })
}
</script>
