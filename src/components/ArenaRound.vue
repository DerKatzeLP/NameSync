<template>
  <section class="space-y-4" :aria-label="t('round.arena')">
    <p class="italic">{{ t('round.arenaInstructions') }}</p>
    <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
      <AppCard
        v-for="{ id, name } in entries"
        class="flex flex-col gap-2 p-2 sm:p-3"
        :key="id"
        :aria-label="name"
        :tone="draft[id] === 'yes' ? 'leaf' : draft[id] === 'no' ? 'petal' : 'paper'"
        as="section"
      >
        <h2 class="text-center text-base font-semibold wrap-anywhere">{{ name }}</h2>
        <div v-if="!draft[id]" class="grid grid-cols-2 gap-1">
          <AppButton @click="draft[id] = 'yes'" tone="yes">{{ t('round.yes') }}</AppButton>
          <AppButton @click="draft[id] = 'no'" tone="no">{{ t('round.no') }}</AppButton>
        </div>
        <AppButton
          v-else
          @click="draft[id] = draft[id] === 'yes' ? 'no' : 'yes'"
          :aria-label="t('round.switchVote', { name, vote: t(`round.${draft[id]}`) })"
          :tone="draft[id]"
        >
          {{ t(`round.${draft[id]}`) }}
          <i class="pi pi-sync" aria-hidden="true"></i>
        </AppButton>
      </AppCard>
    </div>
    <AppButton @click="confirm" class="w-full sm:w-auto" :disabled="!votes" tone="primary">
      {{ t('app.next') }}
    </AppButton>
  </section>
</template>

<script lang="ts" setup>
import { computed, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import { arenaVotes } from '@/round'
import type { NameEntry, RoundVote, Vote } from '@/selection'

const props = defineProps<{ entries: NameEntry[] }>()
const emit = defineEmits<{ confirm: [votes: RoundVote[]] }>()
const { t } = useI18n()
const draft = reactive<Partial<Record<string, Vote>>>({})
const votes = computed(() => arenaVotes(props.entries, draft))

function confirm() {
  if (votes.value) emit('confirm', votes.value)
}
</script>
