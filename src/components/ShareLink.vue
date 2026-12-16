<template>
  <AppCard class="space-y-2 p-4">
    <label class="block font-medium">
      {{ label }}
      <input ref="field" :value="url" class="app-field mt-1 block w-full" readonly type="text" />
    </label>
    <AppButton @click="copy">
      <i aria-hidden="true" class="pi pi-copy"></i>
      {{ t('links.copy') }}
    </AppButton>
    <p aria-live="polite" class="text-sm text-muted">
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
