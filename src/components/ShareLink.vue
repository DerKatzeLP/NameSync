<template>
  <AppCard class="space-y-2 p-4">
    <label class="block font-medium">
      {{ label }}
      <input ref="field" class="app-field mt-1 block w-full" type="text" readonly :value="url" />
    </label>
    <AppButton @click="copy">
      <i class="pi pi-copy" aria-hidden="true"></i>
      {{ t('links.copy') }}
    </AppButton>
    <p class="text-sm text-muted" aria-live="polite">
      {{ feedback ? t(`links.${feedback}`) : '' }}
    </p>
  </AppCard>
</template>

<script lang="ts" setup>
import { ref, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'

const props = defineProps<{ label: string; url: string }>()
const { t } = useI18n()
const field = useTemplateRef<HTMLInputElement>('field')
const feedback = ref<'copied' | 'copyManually'>()
watch(
  () => props.url,
  () => {
    feedback.value = undefined
  },
)

async function copy() {
  try {
    await navigator.clipboard.writeText(props.url)
    feedback.value = 'copied'
  } catch {
    field.value?.focus()
    field.value?.select()
    feedback.value = 'copyManually'
  }
}
</script>
