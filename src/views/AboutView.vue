<template>
  <AppCard class="space-y-3 p-5 sm:p-8" as="section">
    <p class="inline-grid size-12 place-items-center rounded-full bg-peach text-garden">
      <i class="pi pi-heart text-2xl" aria-hidden="true"></i>
    </p>
    <h2 class="page-title">{{ t('aboutView.title') }}</h2>
    <p class="text-lg text-muted">{{ t('aboutView.description') }}</p>
    <p class="text-muted">{{ t('aboutView.status') }}</p>

    <section class="mt-5 space-y-3" aria-labelledby="faq-title">
      <h3 id="faq-title" class="font-semibold">{{ t('aboutView.faqTitle') }}</h3>
      <AppCollapser
        v-for="topic in faqTopics"
        :key="topic"
        :title="t(`aboutView.faq.${topic}.question`)"
      >
        <I18nT
          v-for="(paragraph, index) in tm(`aboutView.faq.${topic}.paragraphs`)"
          :key="index"
          :keypath="`aboutView.faq.${topic}.paragraphs.${index}.text`"
          tag="p"
          scope="global"
        >
          <template v-if="paragraph.emphasis" #emphasis>
            <strong>{{ t(`aboutView.faq.${topic}.paragraphs.${index}.emphasis`) }}</strong>
          </template>
        </I18nT>
      </AppCollapser>
    </section>

    <AppCollapser class="mt-10" :title="t('aboutView.catalogTitle')">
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
          <a class="app-link" href="https://www.vornamen-weltweit.de/maedchennamen">
            {{ t('aboutView.femaleFullSource') }}
          </a>
        </li>
        <li>
          <a class="app-link" href="https://www.vornamen-weltweit.de/jungennamen">
            {{ t('aboutView.maleFullSource') }}
          </a>
        </li>
        <li>
          <a class="app-link" href="https://creativecommons.org/licenses/by-sa/4.0/deed.de"
            >CC BY-SA 4.0</a
          >
        </li>
      </ul>
      <p>{{ t('aboutView.rostockCredit') }}</p>
      <a
        class="app-link"
        href="https://www.opendata-hro.de/de/dataset/vornamen_von_neugeborenen_2025"
      >
        {{ t('aboutView.rostockSource') }}
      </a>
    </AppCollapser>
    <AppCollapser :title="t('legal.imprint.title')">
      <LegalContent page="imprint" />
    </AppCollapser>
    <AppCollapser :title="t('legal.privacy.title')">
      <LegalContent page="privacy" />
    </AppCollapser>

    <AppCard class="mt-10 p-5" aria-labelledby="build-title" as="section" tone="leaf">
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
  </AppCard>
</template>

<script lang="ts" setup>
import { I18nT, useI18n } from 'vue-i18n'
import LegalContent from '@/components/LegalContent.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppCollapser from '@/components/ui/AppCollapser.vue'
import { getBuildDate } from '@/buildMetadata'

const { t, tm } = useI18n()
const faqTopics = [
  'start',
  'testMode',
  'modes',
  'review',
  'share',
  'compare',
  'storage',
  'offline',
] as const
const version = import.meta.env.VITE_VERSION.trim()
const date = getBuildDate(import.meta.env.VITE_DATE)
</script>
