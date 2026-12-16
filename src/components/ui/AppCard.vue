<template>
  <component :is="as" :class="tones[tone]" class="rounded-panel border shadow-panel">
    <slot />
  </component>
</template>

<script lang="ts" setup>
const tones = {
  paper: 'border-line bg-paper',
  leaf: 'border-garden/20 bg-leaf',
  peach: 'border-berry/15 bg-peach',
  petal: 'border-berry/30 bg-petal',
} as const

withDefaults(
  defineProps<{
    as?: 'article' | 'section' | 'div' | 'li' | 'details'
    tone?: keyof typeof tones
  }>(),
  { as: 'div', tone: 'paper' },
)
</script>
