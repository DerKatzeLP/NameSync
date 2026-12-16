<template>
  <h1 class="text-3xl font-bold">{{ t('app.title') }}</h1>
  <p>{{ t('app.intro') }}</p>
  <div class="flex flex-wrap gap-3">
    <RouterLink v-if="store.ownSelection" :to="{ name: 'play' }" class="action primary">
      {{ t('app.resume') }}
    </RouterLink>
    <RouterLink :to="{ name: 'filters' }" class="action">{{ t('app.newRound') }}</RouterLink>
    <RouterLink :to="{ name: 'import' }" class="action">{{ t('links.open') }}</RouterLink>
    <RouterLink :to="{ name: 'compare' }" class="action">{{ t('links.compare') }}</RouterLink>
  </div>
</template>

<script lang="ts" setup>
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { useSelectionStore } from '@/stores/selection'

const { t } = useI18n()
const store = useSelectionStore()
</script>
