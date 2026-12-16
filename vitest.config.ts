import {configDefaults, defineConfig} from 'vitest/config'
import {fileURLToPath} from 'node:url'
import {mergeConfig} from 'vite'
import viteConfig from './vite.config'

export default mergeConfig(
    viteConfig,
    defineConfig({
        test: {
            coverage: {
                provider: 'v8',
                reporter: ['text', 'lcov'],
                exclude: [
                    '**/*.config.ts',
                    '**/*.d.ts',
                    '**/*routes.ts',
                    '**/BubbleShooterComp.vue',
                    '**/coverage/**',
                    '**/dist/**',
                    '**/e2e/**',
                    '**/i18n.ts',
                    '**/ideas/**',
                    '**/locales/**',
                    '**/main.ts',
                    '**/router/**',
                    '**/scripts/**',
                    '**/types.ts',
                    '**/*.types.ts',
                ],
                include: ['src/**/*.{js,ts,vue}'],
            },
            environment: 'jsdom',
            exclude: [...configDefaults.exclude, 'e2e/*'],
            reporters: ['default', 'vitest-sonar-reporter'],
            root: fileURLToPath(new URL('./', import.meta.url)),
            setupFiles: ['./src/unit.setup.ts'],
            outputFile: 'coverage/sonar-report.xml',
        },
    }),
)
