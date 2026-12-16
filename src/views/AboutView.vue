<template>
  <section class="mx-auto max-w-xl py-12 sm:py-20">
    <p class="mb-3 text-emerald-700">
      <i aria-hidden="true" class="pi pi-heart text-2xl"></i>
    </p>
    <h1 class="text-3xl font-bold text-slate-900">{{ t('aboutView.title') }}</h1>
    <p class="mt-3 text-lg text-slate-700">{{ t('aboutView.description') }}</p>
    <p class="mt-2 text-slate-700">{{ t('aboutView.status') }}</p>

    <section
      aria-labelledby="build-title"
      class="mt-8 rounded-xl border border-emerald-200 bg-emerald-50 p-5"
    >
      <h2 id="build-title" class="text-xl font-semibold text-slate-900">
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
    </section>
  </section>
</template>

<script lang="ts" setup>
import { useI18n } from 'vue-i18n'
import { getBuildDate } from '@/buildMetadata'

const { t } = useI18n()
const version = import.meta.env.VITE_VERSION.trim()
const date = getBuildDate(import.meta.env.VITE_DATE)
</script>
