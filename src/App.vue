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
        v-if="store.ownSelection && !store.isCopy"
        @click="openSettings"
        :aria-label="t('app.settings')"
        tone="quiet"
      >
        <i class="pi pi-cog text-xl" aria-hidden="true"></i>
      </AppButton>
    </nav>
  </header>

  <PwaStatus />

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

  <footer class="sticky bottom-0 z-10 w-full shrink-0 bg-canvas">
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
    class="m-auto w-[min(90%,30rem)] rounded-panel border border-line bg-paper p-5 text-ink shadow-panel backdrop:bg-ink/50"
    aria-labelledby="settings-title"
    @close="closeSettings"
  >
    <h2 id="settings-title" class="mb-3 text-xl font-semibold">
      {{ t(resetStep ? 'app.reset' : 'app.settings') }}
    </h2>
    <p v-if="resetStep" class="mb-4">{{ t('app.resetDescription') }}</p>
    <p v-else class="mb-4">{{ t('app.description') }}</p>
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
      <AppButton v-if="!resetStep" @click="confirmReset">{{ t('app.reset') }}</AppButton>
      <AppButton v-else @click="removeSelection" :disabled="remaining > 0" tone="danger">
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
