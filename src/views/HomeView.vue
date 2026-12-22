<template>
  <AppCard as="section" class="space-y-4 p-5 sm:p-8" tone="peach">
    <span class="inline-grid size-12 place-items-center rounded-full bg-paper text-garden">
      <i aria-hidden="true" class="pi pi-heart text-xl"></i>
    </span>
    <h2 class="page-title">{{ t('app.title') }}</h2>
    <p class="max-w-prose text-lg">{{ t('app.intro') }}</p>
    <AppNotice v-if="preferences.testMode">{{ t('settings.testModeActive') }}</AppNotice>
    <div class="flex flex-wrap gap-3">
      <AppButton v-if="store.ownSelection" :to="{ name: 'play' }" tone="primary">{{
        t('app.resume')
      }}</AppButton>
      <AppButton :to="{ name: 'filters' }" :tone="store.ownSelection ? 'secondary' : 'primary'">{{
        t('app.newRound')
      }}</AppButton>
    </div>
  </AppCard>
  <AppCard class="flex flex-wrap gap-3 p-4 sm:p-5">
    <AppButton :to="{ name: 'import' }">{{ t('links.open') }}</AppButton>
    <AppButton :to="{ name: 'compare' }">{{ t('links.compare') }}</AppButton>
  </AppCard>
</template>

<script lang="ts" setup>
import { useI18n } from 'vue-i18n'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppNotice from '@/components/ui/AppNotice.vue'
import { usePreferencesStore } from '@/stores/preferences'
import { useSelectionStore } from '@/stores/selection'

const { t } = useI18n()
const store = useSelectionStore()
const preferences = usePreferencesStore()
</script>
