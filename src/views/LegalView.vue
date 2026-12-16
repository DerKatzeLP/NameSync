<template>
  <article class="space-y-5">
    <h1 class="text-3xl font-bold">{{ t(`legal.${page}.title`) }}</h1>
    <p class="rounded-lg bg-amber-50 p-3 text-sm text-amber-950">{{ t('legal.draft') }}</p>

    <section class="space-y-2">
      <h2 class="text-xl font-semibold">
        {{ t(page === 'imprint' ? 'legal.imprint.provider' : 'legal.privacy.controller') }}
      </h2>
      <p>{{ t('legal.imprint.operator') }}</p>
      <p>{{ t('legal.imprint.contact') }}</p>
    </section>

    <template v-if="page === 'privacy'">
      <section v-for="topic in topics" :key="topic" class="space-y-2">
        <h2 class="text-xl font-semibold">{{ t(`legal.privacy.${topic}`) }}</h2>
        <p>{{ t(`legal.privacy.${topic}Text`) }}</p>
        <p v-if="topic === 'rights'">
          <a class="text-emerald-800 underline" href="https://www.ldi.nrw.de/">
            {{ t('legal.privacy.authority') }}
          </a>
        </p>
      </section>
    </template>
  </article>
</template>

<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

defineProps<{ page: 'imprint' | 'privacy' }>()
const { t } = useI18n()
const topics = ['hosting', 'storage', 'sharing', 'rights'] as const
</script>
