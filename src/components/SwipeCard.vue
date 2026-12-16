<template>
  <div
    :style="{ '--swipe-exit': offset < 0 ? '-105%' : '105%' }"
    class="overflow-x-clip"
    @lostpointercapture="cancel"
    @pointercancel="cancel"
    @pointermove="move"
    @pointerup="finish"
  >
    <Transition :name="leaving ? 'swipe' : undefined" mode="out-in" @after-leave="reset">
      <AppCard
        v-if="entry"
        :key="entry.id"
        :data-dragging="dragging"
        :style="{
          '--swipe-x': `${offset}px`,
          '--swipe-angle': `${Math.max(-12, Math.min(12, offset / 12))}deg`,
        }"
        class="swipe-card relative grid min-h-48 touch-pan-y place-items-center p-6 text-center select-none sm:min-h-60"
        tone="leaf"
        @pointerdown="start"
      >
        <p
          aria-live="polite"
          class="text-4xl font-extrabold wrap-break-word text-garden-dark sm:text-5xl"
        >
          {{ entry.name }}
        </p>
        <span
          v-if="direction"
          :class="direction === 'yes' ? 'bg-garden text-white' : 'bg-berry text-white'"
          aria-hidden="true"
          class="pointer-events-none absolute top-3 rounded-lg px-2 py-1 text-sm font-semibold"
        >
          {{ t(`app.ratings.${direction}`) }}
        </span>
      </AppCard>
    </Transition>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { appConfig } from '@/app.config'
import AppCard from '@/components/ui/AppCard.vue'
import type { NameEntry } from '@/selection'

const props = defineProps<{ entry?: NameEntry }>()
const emit = defineEmits<{ vote: [id: string, rating: 'yes' | 'no'] }>()
const { t } = useI18n()
const offset = ref(0)
const dragging = ref(false)
const leaving = ref(false)
let gesture: { id: number; x: number; y: number; entry: string } | undefined
const direction = computed(() =>
  Math.abs(offset.value) < 12 ? undefined : voteForOffset(offset.value),
)

function voteForOffset(x: number) {
  return x < 0 ? 'yes' : 'no'
}

function start(event: PointerEvent) {
  if (!props.entry || leaving.value || !event.isPrimary || event.button !== 0) return
  if (!(event.currentTarget instanceof HTMLElement)) return
  gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, entry: props.entry.id }
  dragging.value = true
  event.currentTarget.setPointerCapture(event.pointerId)
}

function distance(event: PointerEvent, start: { x: number; y: number }) {
  const x = event.clientX - start.x
  return Math.abs(x) > Math.abs(event.clientY - start.y) ? x : 0
}

function move(event: PointerEvent) {
  if (gesture?.id === event.pointerId) offset.value = distance(event, gesture)
}

function reset() {
  gesture = undefined
  dragging.value = false
  leaving.value = false
  offset.value = 0
}

function cancel(event: PointerEvent) {
  if (gesture?.id === event.pointerId) reset()
}

function finish(event: PointerEvent) {
  if (gesture?.id !== event.pointerId) return
  const { entry } = gesture
  offset.value = distance(event, gesture)
  gesture = undefined
  dragging.value = false
  if (props.entry?.id === entry && Math.abs(offset.value) >= appConfig.swipeDistance) {
    leaving.value = true
    emit('vote', entry, voteForOffset(offset.value))
  } else {
    reset()
  }
}
</script>

<style scoped>
.swipe-card {
  transform: translateX(var(--swipe-x)) rotate(var(--swipe-angle));
  transition: transform 160ms ease-out;
}

.swipe-card[data-dragging='true'] {
  transition: none;
}

.swipe-leave-active {
  transition:
    transform 200ms ease-out,
    opacity 200ms ease-out;
}

.swipe-leave-to {
  opacity: 0;
  transform: translateX(var(--swipe-exit)) rotate(var(--swipe-angle));
}

@media (prefers-reduced-motion: reduce) {
  .swipe-card,
  .swipe-leave-to {
    transform: none;
    transition: none;
  }
}
</style>
