import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import {fileURLToPath, URL} from 'node:url'
import {defineConfig} from 'vite'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
    plugins: [vue(), vueDevTools(), tailwindcss()],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
        },
    },
    build: {
        rollupOptions: {
            output: {
                entryFileNames: 'assets/[name].[hash:8].js',
                chunkFileNames: 'assets/[name].[hash:8].js',
                assetFileNames: 'assets/[name].[hash:8].[ext]',
                manualChunks: (id) => {
                    // Externe Bibliotheken
                    if (id.includes('node_modules')) return 'vendor'
                    // AlltagsTipps Views
                    if (id.includes('views/alltagsTipps')) return 'alltagsTipps'
                    // Umfrage Views (separat um Zirkularität zu vermeiden)
                    if (
                        id.includes('views/SurveyView') ||
                        id.includes('views/LoginView') ||
                        id.includes('views/SurveyOverviewView') ||
                        id.includes('views/SurveyAdminView')
                    )
                        return 'umfrage'
                    // Immobilien-Komponenten (nur Komponenten, keine Views)
                    if (
                        id.includes('components/Property') ||
                        id.includes('components/MonthlyExpenses') ||
                        id.includes('components/Summary') ||
                        id.includes('components/BuyOrRent')
                    )
                        return 'immobilien'
                },
            },
        },
    },
    server: {
        watch: {
            usePolling: true,
        },
        proxy: {
            // Spiegelt lokal das Produktionsverhalten (nginx leitet /api/ same-origin
            // an df-sync weiter, siehe backend/deploy/nginx-api-location.conf). Der
            // Vite-Dev-Server proxy Requests server-seitig weiter, wodurch der
            // Browser sie weiterhin als same-origin sieht - keine CORS-Header im
            // df-sync-Backend nötig, weder lokal noch produktiv.
            '/api': {
                target: 'http://localhost:8080',
                changeOrigin: true,
            },
        },
    },
})
