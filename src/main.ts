import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createI18n } from 'vue-i18n'
import 'primeicons/primeicons.css'
import './assets/main.css'
import de from './locales/de'
import App from './App.vue'

const i18n = createI18n({
  legacy: false,
  locale: 'de',
  fallbackLocale: 'de',
  messages: { de },
})

createApp(App).use(i18n).use(createPinia()).mount('#app')
