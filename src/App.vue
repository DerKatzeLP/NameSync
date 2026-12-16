<template>
  <header class="mx-auto flex max-w-2xl items-center justify-between gap-3 px-5 py-4">
    <RouterLink :to="{ name: 'home' }" class="text-lg font-bold text-emerald-800">
      <i aria-hidden="true" class="pi pi-heart mr-1"></i> NameSync
    </RouterLink>
    <nav :aria-label="t('app.navigation')" class="flex items-center gap-4">
      <RouterLink :to="{ name: 'about' }" class="underline">{{ t('aboutView.title') }}</RouterLink>
      <button
        v-if="store.ownSelection && !store.isCopy"
        :aria-label="t('app.settings')"
        @click="openSettings"
      >
        <i aria-hidden="true" class="pi pi-cog text-xl"></i>
      </button>
    </nav>
  </header>

  <PwaStatus />

  <main class="mx-auto max-w-2xl space-y-5 px-5 pb-10 pt-4">
    <template v-if="route.name !== 'about' && !route.meta.legal">
      <p class="rounded-lg bg-amber-50 p-3 text-sm text-amber-950">{{ t('app.demo') }}</p>
      <p v-if="store.storageError" class="rounded-lg bg-red-50 p-3 text-red-900" role="alert">
        {{ t(`app.${store.storageError}`) }}
      </p>
    </template>
    <RouterView v-slot="{ Component }">
      <component :is="Component" :key="route.path" />
    </RouterView>
  </main>

  <footer class="mx-auto max-w-2xl px-5 pb-6">
    <nav
      :aria-label="t('legal.navigation')"
      class="flex flex-wrap gap-4 border-t border-slate-200 pt-4 text-sm"
    >
      <RouterLink :to="{ name: 'imprint' }" class="underline">{{
        t('legal.imprint.title')
      }}</RouterLink>
      <RouterLink :to="{ name: 'privacy' }" class="underline">{{
        t('legal.privacy.title')
      }}</RouterLink>
    </nav>
  </footer>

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
import { useIntervalFn } from '@vueuse/core'
import { ref, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { appConfig } from '@/app.config'
import PwaStatus from '@/components/PwaStatus.vue'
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
