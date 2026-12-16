import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import type { Plugin } from 'vite'

const publicAssets = ['manifest.webmanifest', 'namesync-icon.svg']

export function namesyncPwa(): Plugin {
  return {
    name: 'namesync-pwa',
    apply: 'build',
    generateBundle: {
      order: 'post',
      async handler(_options, bundle) {
        if (!bundle['index.html']) this.error('The PWA build requires index.html')

        const worker = await readFile(new URL('./service-worker.js', import.meta.url), 'utf8')
        const hash = createHash('sha256').update(worker)
        const files = Object.keys(bundle)
          .filter((file) => !file.endsWith('.map'))
          .sort()
        for (const file of files) {
          const output = bundle[file]!
          hash.update(file).update(output.type === 'asset' ? output.source : output.code)
        }
        for (const file of publicAssets) {
          hash.update(file).update(await readFile(new URL(`../public/${file}`, import.meta.url)))
        }
        this.emitFile({
          type: 'asset',
          fileName: 'sw.js',
          source:
            `const revision = ${JSON.stringify(hash.digest('hex'))};\n` +
            `const precache = ${JSON.stringify([...files, ...publicAssets])};\n${worker}`,
        })
      },
    },
  }
}
