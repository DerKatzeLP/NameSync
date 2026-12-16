import { createApp } from 'vue'
import { createI18n } from 'vue-i18n'
import 'primeicons/primeicons.css'
import './assets/main.css'
import de from './locales/de'
import AboutView from './views/AboutView.vue'

const i18n = createI18n({
  legacy: false,
  locale: 'de',
  fallbackLocale: 'de',
  messages: { de },
})

createApp(AboutView).use(i18n).mount('#app')
