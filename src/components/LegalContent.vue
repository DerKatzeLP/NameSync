<template>
  <AppNotice tone="warning">{{ t('legal.draft') }}</AppNotice>

  <section class="space-y-2">
    <h3 class="font-semibold">
      {{ t(page === 'imprint' ? 'legal.imprint.provider' : 'legal.privacy.controller') }}
    </h3>
    <p>{{ t('legal.imprint.operator') }}</p>
    <p>{{ t('legal.imprint.contact') }}</p>
  </section>

  <template v-if="page === 'privacy'">
    <section v-for="topic in topics" class="space-y-2" :key="topic">
      <h3 class="font-semibold">{{ t(`legal.privacy.${topic}`) }}</h3>
      <p>{{ t(`legal.privacy.${topic}Text`) }}</p>
      <p v-if="topic === 'rights'">
        <a class="app-link" href="https://www.ldi.nrw.de/">
          {{ t('legal.privacy.authority') }}
        </a>
      </p>
    </section>
  </template>
</template>

<script lang="ts" setup>
import { useI18n } from 'vue-i18n'
import AppNotice from '@/components/ui/AppNotice.vue'

defineProps<{ page: 'imprint' | 'privacy' }>()
const { t } = useI18n()
const topics = ['hosting', 'storage', 'sharing', 'issues', 'rights'] as const
</script>
