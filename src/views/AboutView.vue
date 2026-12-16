<template>
  <AppCard as="section" class="space-y-3 p-5 sm:p-8">
    <p class="inline-grid size-12 place-items-center rounded-full bg-peach text-garden">
      <i aria-hidden="true" class="pi pi-heart text-2xl"></i>
    </p>
    <h1 class="page-title">{{ t('aboutView.title') }}</h1>
    <p class="text-lg text-muted">{{ t('aboutView.description') }}</p>
    <p class="text-muted">{{ t('aboutView.status') }}</p>

    <AppCard aria-labelledby="build-title" as="section" class="mt-5 p-5" tone="leaf">
      <h2 id="build-title" class="text-xl font-semibold">
        {{ t('aboutView.buildTitle') }}
      </h2>
      <dl class="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <dt class="font-medium">{{ t('aboutView.version') }}</dt>
          <dd>{{ version || t('aboutView.unavailable') }}</dd>
        </div>
        <div>
          <dt class="font-medium">{{ t('aboutView.date') }}</dt>
          <dd>
            <time v-if="date.status === 'valid'" :datetime="date.iso">{{ date.label }}</time>
            <span v-else-if="date.status === 'invalid'">{{ t('aboutView.invalidDate') }}</span>
            <span v-else>{{ t('aboutView.unavailable') }}</span>
          </dd>
        </div>
      </dl>
    </AppCard>
    <AppCard as="section" class="mt-5 space-y-2 p-5 wrap-anywhere">
      <h2 class="text-xl font-semibold">{{ t('aboutView.catalogTitle') }}</h2>
      <p>{{ t('aboutView.catalogCredit') }}</p>
      <ul>
        <li>
          <a class="app-link" href="https://de.wiktionary.org/wiki/Spezial:Permanentlink/9853581">
            {{ t('aboutView.femaleSource') }}
          </a>
        </li>
        <li>
          <a class="app-link" href="https://de.wiktionary.org/wiki/Spezial:Permanentlink/10775947">
            {{ t('aboutView.maleSource') }}
          </a>
        </li>
        <li>
          <a class="app-link" href="https://creativecommons.org/licenses/by-sa/4.0/deed.de"
            >CC BY-SA 4.0</a
          >
        </li>
      </ul>
    </AppCard>
  </AppCard>
</template>

<script lang="ts" setup>
import { useI18n } from 'vue-i18n'
import AppCard from '@/components/ui/AppCard.vue'
import { getBuildDate } from '@/buildMetadata'

const { t } = useI18n()
const version = import.meta.env.VITE_VERSION.trim()
const date = getBuildDate(import.meta.env.VITE_DATE)
</script>
