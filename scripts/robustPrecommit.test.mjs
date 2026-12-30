import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'

const fixtures = []
const runner = fileURLToPath(new URL('./robustPrecommit.mjs', import.meta.url))

afterEach(() => {
  for (const fixture of fixtures.splice(0)) rmSync(fixture, { recursive: true, force: true })
})

function fixture(lockfile, beforeLock, afterLock) {
  const root = mkdtempSync(join(tmpdir(), 'precommit-test-'))
  fixtures.push(root)
  mkdirSync(join(root, 'scripts'))
  mkdirSync(join(root, 'node_modules', 'prettier'), { recursive: true })
  copyFileSync(runner, join(root, 'scripts', 'robustPrecommit.mjs'))
  const write = (path, data) => writeFileSync(join(root, path), JSON.stringify(data, null, 2))
  const manifest = {
    devDependencies: { prettier: '^3.0.0', direct: '^1.0.0', existing: '^1.0.0' },
  }
  write('package.json', manifest)
  write(lockfile, beforeLock)
  write('robust-precommit.config.json', {
    version: 1,
    prettier: { targets: ['sample.txt'], samples: ['sample.txt'] },
  })
  writeFileSync(join(root, 'sample.txt'), 'sample')
  write('node_modules/prettier/package.json', { bin: 'cli.cjs' })
  writeFileSync(join(root, 'node_modules', 'prettier', 'cli.cjs'), '')
  writeFileSync(
    join(root, 'npm-cli.js'),
    `const fs = require('node:fs')
const args = process.argv.slice(2)
if (args[0] === '--version') console.log('1.0.0')
else if (args[0] === 'update') {
  for (const flag of ['--prefer-online', '--no-save', '--package-lock', '--include=dev', '--no-audit']) {
    if (!args.includes(flag)) throw new Error('Fehlendes Update-Argument: ' + flag)
  }
  fs.copyFileSync('after-manifest.json', 'package.json')
  fs.copyFileSync('after-lock.json', ${JSON.stringify(lockfile)})
} else if (args[0] === 'outdated') {
  const data = fs.readFileSync('outdated.json', 'utf8')
  console.log(data)
  process.exitCode = Object.keys(JSON.parse(data)).length ? 1 : 0
} else process.exitCode = 2
`,
  )
  const git = (...args) => {
    const result = spawnSync('git', args, { cwd: root, encoding: 'utf8' })
    assert.equal(result.status, 0, result.stderr)
  }
  git('init', '-q')
  git('add', 'package.json', lockfile)
  write('package.json', {
    devDependencies: { prettier: '^3.0.0', direct: '^1.0.0', existing: '^2.0.0' },
  })
  write('after-manifest.json', {
    devDependencies: { prettier: '^3.0.0', direct: '^2.0.0', existing: '^2.0.0' },
  })
  write('after-lock.json', afterLock)
  write('outdated.json', {
    latestOnly: { current: '1.0.0', wanted: '1.0.0', latest: '2.0.0' },
    both: { current: '1.0.0', wanted: '1.1.0', latest: '2.0.0' },
    duplicate: { current: '1.0.0', wanted: '1.0.1', latest: '1.0.1' },
    unchanged: { current: '1.0.0', wanted: '1.0.0', latest: '1.0.0' },
    absent: { wanted: '1.0.0-beta.1', latest: '1.0.0-beta.1' },
  })
  return root
}

function run(root) {
  const result = spawnSync(process.execPath, ['scripts/robustPrecommit.mjs', '--update'], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, npm_execpath: join(root, 'npm-cli.js'), NO_COLOR: '1' },
  })
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`)
  return result.stdout
}

describe('Precommit-Update-Ausgabe', () => {
  it('meldet nur Änderungen dieses Laufs und separate, eindeutige verfügbare Ziele', () => {
    const root = fixture(
      'package-lock.json',
      {
        lockfileVersion: 3,
        packages: {
          '': { version: '1.0.0' },
          'node_modules/direct': { version: '1.0.0' },
          'node_modules/existing': { version: '1.0.0' },
          'node_modules/parent/node_modules/nested': { version: '1.0.0' },
          'node_modules/pre': { version: '1.0.0-beta.1' },
          'node_modules/removed': { version: '1.0.0' },
        },
      },
      {
        lockfileVersion: 3,
        packages: {
          '': { version: '1.0.0' },
          'node_modules/direct': { version: '2.0.0' },
          'node_modules/existing': { version: '1.1.0' },
          'node_modules/parent/node_modules/nested': { version: '1.1.0-beta.1' },
          'node_modules/pre': { version: '1.0.0-beta.2' },
          'node_modules/added': { version: '1.0.0' },
        },
      },
    )
    // This lockfile change predates the update and must not be reported.
    const lock = {
      lockfileVersion: 3,
      packages: {
        '': { version: '1.0.0' },
        'node_modules/direct': { version: '1.0.0' },
        'node_modules/existing': { version: '1.1.0' },
        'node_modules/parent/node_modules/nested': { version: '1.0.0' },
        'node_modules/pre': { version: '1.0.0-beta.1' },
        'node_modules/removed': { version: '1.0.0' },
      },
    }
    writeFileSync(join(root, 'package-lock.json'), JSON.stringify(lock))
    const output = run(root)
    assert.ok(output.includes('Update-Dateien (in diesem Lauf): package.json, package-lock.json'))
    assert.ok(output.includes('direct (devDependencies): ^1.0.0 → ^2.0.0'))
    assert.ok(!output.includes('existing (devDependencies)'))
    assert.ok(!output.includes('existing: 1.0.0 → 1.1.0'))
    assert.ok(output.includes('[Manifest + Lockfile · Major] direct: 1.0.0 → 2.0.0'))
    assert.ok(
      output.includes(
        '[Nur Lockfile · Minor · Prerelease] parent/node_modules/nested: 1.0.0 → 1.1.0-beta.1',
      ),
    )
    assert.ok(output.includes('[Nur Lockfile · Neu] added: nicht vorhanden → 1.0.0'))
    assert.ok(output.includes('[Nur Lockfile · Entfernt] removed: 1.0.0 → nicht vorhanden'))
    assert.ok(output.includes('[Nur Lockfile · Prerelease] pre: 1.0.0-beta.1 → 1.0.0-beta.2'))
    assert.ok(output.includes('Verfügbare Updates (nicht angewendet):'))
    assert.ok(output.includes('[Major] latestOnly: 1.0.0 → 2.0.0 (Registry-Tag latest)'))
    assert.ok(output.includes('[Minor] both: 1.0.0 → 1.1.0 (innerhalb des deklarierten Bereichs)'))
    assert.ok(output.includes('[Major] both: 1.0.0 → 2.0.0 (Registry-Tag latest)'))
    assert.ok(output.includes('[Neu] absent: nicht installiert → 1.0.0-beta.1'))
    assert.equal(output.match(/duplicate: 1\.0\.0 → 1\.0\.1/gu)?.length, 1)
    assert.ok(!output.includes('unchanged:'))
    assert.ok(
      output.indexOf('Update-Dateien (in diesem Lauf)') < output.indexOf('▶ [03] npm-outdated'),
    )
  })

  it('wertet auch verschachtelte Versionen im alten Shrinkwrap-Format aus', () => {
    const root = fixture(
      'npm-shrinkwrap.json',
      {
        lockfileVersion: 1,
        dependencies: {
          parent: { version: '1.0.0', dependencies: { nested: { version: '1.0.0' } } },
        },
      },
      {
        lockfileVersion: 1,
        dependencies: {
          parent: { version: '1.0.0', dependencies: { nested: { version: '1.0.1' } } },
        },
      },
    )
    const output = run(root)
    assert.ok(output.includes('Aufgelöste Versionen in npm-shrinkwrap.json:'))
    assert.ok(output.includes('[Nur Lockfile · Patch] parent/node_modules/nested: 1.0.0 → 1.0.1'))
  })

  it('meldet einen unveränderten Lauf und keine verfügbaren Updates', () => {
    const lock = { lockfileVersion: 3, packages: {} }
    const root = fixture('package-lock.json', lock, lock)
    copyFileSync(join(root, 'package.json'), join(root, 'after-manifest.json'))
    writeFileSync(join(root, 'outdated.json'), '{}')
    const output = run(root)
    assert.ok(output.includes('Update-Dateien (in diesem Lauf): unverändert'))
    assert.ok(!output.includes('Geänderte Versionsbereiche'))
    assert.ok(!output.includes('Aufgelöste Versionen'))
    assert.ok(output.includes('Verfügbare Updates (nicht angewendet):\n  Keine'))
  })
})
