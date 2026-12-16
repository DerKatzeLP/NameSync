<template>
  <AppCard as="details" class="group wrap-anywhere">
    <summary
      class="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-panel px-4 py-3 font-semibold"
    >
      {{ title }}
      <i aria-hidden="true" class="pi pi-chevron-down group-open:rotate-180"></i>
    </summary>
    <div class="space-y-4 border-t border-line p-4">
      <slot />
    </div>
  </AppCard>
</template>

<script lang="ts" setup>
import AppCard from '@/components/ui/AppCard.vue'

defineProps<{ title: string }>()
</script>
