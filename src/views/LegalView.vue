<template>
  <AppCard as="article" class="space-y-5 p-5 wrap-anywhere sm:p-8">
    <h2 class="page-title">{{ t(`legal.${page}.title`) }}</h2>
    <LegalContent :page="page" />
  </AppCard>
</template>

<script lang="ts" setup>
import { useI18n } from 'vue-i18n'
import LegalContent from '@/components/LegalContent.vue'
import AppCard from '@/components/ui/AppCard.vue'

defineProps<{ page: 'imprint' | 'privacy' }>()
const { t } = useI18n()
</script>
