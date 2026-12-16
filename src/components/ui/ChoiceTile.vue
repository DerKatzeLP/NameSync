<template>
  <label
    :class="compact ? 'h-11 justify-center gap-1' : 'gap-2 px-3 py-2'"
    class="inline-flex min-h-11 min-w-11 cursor-pointer items-center rounded-xl border border-control bg-paper font-medium text-ink has-checked:border-garden has-checked:bg-leaf has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus"
  >
    <slot />
  </label>
</template>

<script lang="ts" setup>
defineProps<{ compact?: boolean }>()
</script>
