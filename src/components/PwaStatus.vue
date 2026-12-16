<template>
  <div v-if="!online || updateAvailable || updateFailed" class="mx-auto max-w-2xl space-y-2 px-5">
    <AppNotice v-if="!online" role="status">
      {{ t(offlineReady ? 'pwa.offline' : 'pwa.offlineNotReady') }}
    </AppNotice>
    <AppNotice v-if="updateAvailable" class="space-y-2">
      <p role="status">{{ t('pwa.updateAvailable') }}</p>
      <AppButton :disabled="updating" tone="primary" @click="activateUpdate">
        {{ t(updating ? 'pwa.updating' : 'pwa.update') }}
      </AppButton>
    </AppNotice>
    <AppNotice v-if="updateFailed" role="alert" tone="warning">
      {{ t('pwa.updateFailed') }}
    </AppNotice>
  </div>
</template>

<script lang="ts" setup>
import { useOnline } from '@vueuse/core'
import { useI18n } from 'vue-i18n'
import AppButton from '@/components/ui/AppButton.vue'
import AppNotice from '@/components/ui/AppNotice.vue'
import { usePwa } from '@/composables/usePwa'

const { t } = useI18n()
const online = useOnline()
const { offlineReady, updateAvailable, updating, updateFailed, activateUpdate } = usePwa()
</script>
