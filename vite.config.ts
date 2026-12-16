import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import { loadEnv, type UserConfigFnObject } from 'vite'

const root = fileURLToPath(new URL('.', import.meta.url))

export default (({ mode }) => {
  const { VITE_DATE, VITE_VERSION } = loadEnv(mode, root, ['VITE_DATE', 'VITE_VERSION'])

  return {
    envPrefix: [],
    define: {
      'import.meta.env.VITE_DATE': JSON.stringify(VITE_DATE ?? ''),
      'import.meta.env.VITE_VERSION': JSON.stringify(VITE_VERSION ?? ''),
    },
    plugins: [vue(), tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  }
}) satisfies UserConfigFnObject
