<template>
  <component
    v-bind="to ? { to } : { type, disabled }"
    :class="tones[tone]"
    :is="to ? RouterLink : 'button'"
    class="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-center font-semibold motion-safe:transition-colors disabled:cursor-not-allowed disabled:opacity-50 aria-pressed:ring-2 aria-pressed:ring-garden aria-pressed:ring-offset-2"
  >
    <slot />
  </component>
</template>

<script lang="ts" setup>
import { type RouteLocationRaw, RouterLink } from 'vue-router'

const tones = {
  primary: 'border-garden bg-garden text-white hover:border-garden-dark hover:bg-garden-dark',
  secondary: 'border-control bg-paper text-ink hover:bg-leaf',
  yes: 'border-control bg-leaf text-garden-dark hover:border-garden',
  open: 'border-control bg-honey text-honey-ink hover:border-honey-ink',
  no: 'border-control bg-petal text-berry-dark hover:border-berry',
  danger: 'border-berry bg-berry text-white hover:border-berry-dark hover:bg-berry-dark',
  quiet: 'border-transparent bg-transparent text-garden hover:bg-leaf',
} as const

withDefaults(
  defineProps<{
    tone?: keyof typeof tones
    type?: 'button' | 'submit'
    disabled?: boolean
    to?: RouteLocationRaw
  }>(),
  { tone: 'secondary', type: 'button' },
)
</script>
