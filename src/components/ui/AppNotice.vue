<template>
  <div :class="tones[tone]" class="rounded-xl border p-3 text-sm">
    <slot />
  </div>
</template>

<script lang="ts" setup>
const tones = {
  info: 'border-garden/20 bg-leaf text-garden-dark',
  warning: 'border-honey-ink/20 bg-honey text-honey-ink',
  error: 'border-berry/20 bg-petal text-berry-dark',
} as const

withDefaults(defineProps<{ tone?: keyof typeof tones }>(), { tone: 'info' })
</script>
