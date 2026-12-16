<template>
  <div class="space-y-2">
    <label class="block font-medium">
      {{ label }}
      <input
        ref="field"
        :value="url"
        class="mt-1 block w-full rounded-lg border border-slate-400 p-2"
        readonly
        type="text"
      />
    </label>
    <button class="rounded-lg border border-slate-400 px-3 py-2" @click="copy">
      {{ t('links.copy') }}
    </button>
    <p aria-live="polite">{{ feedback ? t(`links.${feedback}`) : '' }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'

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
