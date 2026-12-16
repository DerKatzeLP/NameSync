<template>
  <AppCard class="group wrap-anywhere" as="details">
    <summary
      class="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-panel px-4 py-3 font-semibold"
    >
      {{ title }}
      <i class="pi pi-chevron-down group-open:rotate-180" aria-hidden="true"></i>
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
