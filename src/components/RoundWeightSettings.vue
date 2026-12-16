<template>
  <form class="mb-4 space-y-3" @submit.prevent="save">
    <fieldset class="space-y-3">
      <legend class="mb-1 font-semibold">{{ t('settings.weightsTitle') }}</legend>
      <p class="text-sm text-muted">{{ t('settings.weightsHelp') }}</p>
      <div v-for="mode in roundModes" :key="mode">
        <div class="flex items-center justify-between text-sm">
          <label :for="`weight-${mode}`">{{ t(`round.${mode}`) }}</label>
          <span>{{ draft[mode] }} %</span>
        </div>
        <input
          :id="`weight-${mode}`"
          @input="adjust(mode, $event)"
          class="min-h-11 w-full accent-garden"
          type="range"
          step="1"
          min="0"
          max="100"
          :value="draft[mode]"
          :aria-valuetext="`${draft[mode]} %`"
        />
      </div>
      <p class="text-sm font-medium" aria-live="polite">{{ t('settings.total') }}</p>
    </fieldset>
    <AppNotice v-if="store.error" role="alert" tone="error">
      {{ t(`settings.${store.error}`) }}
    </AppNotice>
    <div class="flex flex-wrap gap-2">
      <AppButton @click="draft = { ...appConfig.roundWeights }">{{
        t('settings.defaults')
      }}</AppButton>
      <AppButton type="submit" tone="primary">{{ t('settings.save') }}</AppButton>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { appConfig } from '@/app.config'
import AppButton from '@/components/ui/AppButton.vue'
import AppNotice from '@/components/ui/AppNotice.vue'
import { redistributeWeights, type RoundMode, roundModes } from '@/roundWeights'
import { usePreferencesStore } from '@/stores/preferences'

const emit = defineEmits<{ saved: [] }>()
const { t } = useI18n()
const store = usePreferencesStore()
const draft = ref({ ...store.roundWeights })

function adjust(mode: RoundMode, event: Event) {
  if (event.currentTarget instanceof HTMLInputElement) {
    draft.value = redistributeWeights(draft.value, mode, event.currentTarget.valueAsNumber)
  }
}

function save() {
  if (store.saveRoundWeights(draft.value)) emit('saved')
}
</script>
