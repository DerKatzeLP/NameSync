import { defineConfig, devices } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4175'

export default defineConfig({
  testDir: './E2E',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: {
    baseURL,
    locale: 'de-DE',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    { name: 'mobile-chromium', use: devices['Pixel 5'] },
  ],
  webServer: {
    command: 'npm run build-only && npm run preview -- --host 127.0.0.1 --port 4175 --strictPort',
    url: baseURL,
    env: { VITE_DATE: '2026-01-15T12:30:45Z', VITE_VERSION: '0.0.0-e2e' },
  },
})
