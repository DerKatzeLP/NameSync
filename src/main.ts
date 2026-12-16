import { createApp } from 'vue'
import { createPinia } from 'pinia'
import 'primeicons/primeicons.css'
import './assets/main.css'
import App from './App.vue'
import { i18n } from './i18n'
import { createAppRouter } from './router'
import { useSelectionStore } from './stores/selection'

const pinia = createPinia()
useSelectionStore(pinia).restore()
const router = createAppRouter(pinia)
const app = createApp(App).use(i18n).use(pinia).use(router)
void router.isReady().then(() => app.mount('#app'))
