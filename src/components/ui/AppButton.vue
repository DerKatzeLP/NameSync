<template>
  <component
    v-bind="to ? { to } : href ? { href } : { type, disabled }"
    :class="[tones[tone], sizes[size]]"
    :is="to ? RouterLink : href ? 'a' : 'button'"
    class="inline-flex min-h-11 items-center justify-center gap-2 border text-center font-semibold motion-safe:transition-colors disabled:cursor-not-allowed disabled:opacity-50 aria-pressed:ring-2 aria-pressed:ring-garden aria-pressed:ring-offset-2"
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

const sizes = {
  default: 'rounded-xl px-3 py-2',
  small: 'rounded-lg px-2 py-1 text-sm pointer-fine:min-h-8',
} as const

withDefaults(
  defineProps<{
    tone?: keyof typeof tones
    size?: keyof typeof sizes
    type?: 'button' | 'submit'
    disabled?: boolean
    to?: RouteLocationRaw
    href?: string
  }>(),
  { size: 'default', tone: 'secondary', type: 'button' },
)
</script>
