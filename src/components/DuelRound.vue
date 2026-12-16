<template>
  <section
    class="space-y-4 max-sm:flex max-sm:flex-1 max-sm:flex-col"
    :aria-label="t('round.duel')"
  >
    <p class="italic">{{ t('round.duelInstructions') }}</p>
    <div class="space-y-4 max-sm:mt-auto">
      <div class="grid grid-cols-2 gap-2">
        <AppButton
          v-for="{ id, name } in entries"
          @click="emit('confirm', duelVotes(entries, { winner: id }))"
          class="min-h-24 px-2 text-lg wrap-anywhere sm:text-xl"
          :key="id"
          tone="yes"
        >
          {{ name }}
        </AppButton>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <AppButton @click="emit('confirm', duelVotes(entries, { both: 'yes' }))" tone="secondary">
          {{ t('round.bothYes') }}
        </AppButton>
        <AppButton @click="emit('confirm', duelVotes(entries, { both: 'no' }))" tone="no">
          {{ t('round.bothNo') }}
        </AppButton>
      </div>
    </div>
  </section>
</template>

<script lang="ts" setup>
import { useI18n } from 'vue-i18n'
import AppButton from '@/components/ui/AppButton.vue'
import { duelVotes } from '@/round'
import type { NameEntry, RoundVote } from '@/selection'

defineProps<{ entries: NameEntry[] }>()
const emit = defineEmits<{ confirm: [votes: RoundVote[]] }>()
const { t } = useI18n()
</script>
