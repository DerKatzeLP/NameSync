import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import { loadEnv, type UserConfigFnObject } from 'vite'
import { namesyncPwa } from './scripts/pwa-build.ts'

const root = fileURLToPath(new URL('.', import.meta.url))

export default (({ mode }) => {
  const { VITE_DATE, VITE_VERSION } = loadEnv(mode, root, ['VITE_DATE', 'VITE_VERSION'])

  return {
    envPrefix: [],
    define: {
      'import.meta.env.VITE_DATE': JSON.stringify(VITE_DATE ?? ''),
      'import.meta.env.VITE_VERSION': JSON.stringify(VITE_VERSION ?? ''),
    },
    plugins: [vue(), tailwindcss(), namesyncPwa()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  }
}) satisfies UserConfigFnObject
