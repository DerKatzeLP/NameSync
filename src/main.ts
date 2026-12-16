import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createI18n } from 'vue-i18n'
import 'primeicons/primeicons.css'
import './assets/main.css'
import de from './locales/de'
import App from './App.vue'
import { createAppRouter } from './router'
import { useSelectionStore } from './stores/selection'

const i18n = createI18n({
  legacy: false,
  locale: 'de',
  fallbackLocale: 'de',
  messages: { de },
})

const pinia = createPinia()
useSelectionStore(pinia).restore()
const router = createAppRouter(pinia)
const app = createApp(App).use(i18n).use(pinia).use(router)
void router.isReady().then(() => app.mount('#app'))
