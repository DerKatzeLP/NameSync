<template>
  <section
    :aria-label="t('round.duel')"
    class="space-y-4 max-sm:flex max-sm:flex-1 max-sm:flex-col"
  >
    <p class="italic">{{ t('round.duelInstructions') }}</p>
    <div class="space-y-4 max-sm:mt-auto">
      <div class="grid grid-cols-2 gap-2">
        <AppButton
          v-for="{ id, name } in entries"
          :key="id"
          class="min-h-24 px-2 text-lg wrap-anywhere sm:text-xl"
          tone="yes"
          @click="emit('confirm', duelVotes(entries, { winner: id }))"
        >
          {{ name }}
        </AppButton>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <AppButton tone="secondary" @click="emit('confirm', duelVotes(entries, { both: 'yes' }))">
          {{ t('round.bothYes') }}
        </AppButton>
        <AppButton tone="no" @click="emit('confirm', duelVotes(entries, { both: 'no' }))">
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
