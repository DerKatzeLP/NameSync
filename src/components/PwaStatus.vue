<template>
  <div v-if="!online || updateAvailable || updateFailed" class="mx-auto max-w-2xl space-y-2 px-5">
    <p v-if="!online" class="rounded-lg bg-sky-50 p-3 text-sm" role="status">
      {{ t(offlineReady ? 'pwa.offline' : 'pwa.offlineNotReady') }}
    </p>
    <div v-if="updateAvailable" class="space-y-2 rounded-lg bg-emerald-50 p-3 text-sm">
      <p role="status">{{ t('pwa.updateAvailable') }}</p>
      <button :disabled="updating" class="action" @click="activateUpdate">
        {{ t(updating ? 'pwa.updating' : 'pwa.update') }}
      </button>
    </div>
    <p v-if="updateFailed" class="rounded-lg bg-amber-50 p-3 text-sm" role="alert">
      {{ t('pwa.updateFailed') }}
    </p>
  </div>
</template>

<script lang="ts" setup>
import { useOnline } from '@vueuse/core'
import { useI18n } from 'vue-i18n'
import { usePwa } from '@/composables/usePwa'

const { t } = useI18n()
const online = useOnline()
const { offlineReady, updateAvailable, updating, updateFailed, activateUpdate } = usePwa()
</script>
