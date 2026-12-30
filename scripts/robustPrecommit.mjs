import { spawn, spawnSync } from 'node:child_process'
import {
  appendFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { createInterface } from 'node:readline/promises'
import { basename, dirname, isAbsolute, join } from 'node:path'
import { performance } from 'node:perf_hooks'
import { fileURLToPath } from 'node:url'
import { stripVTControlCharacters } from 'node:util'

const root = fileURLToPath(new URL('../', import.meta.url))
const windows = process.platform === 'win32'
const flags = new Set(process.argv.slice(2))
const has = (flag) => flags.has(`--${flag}`)
const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
const at = (...parts) => join(root, ...parts)
const npmCli = [
  process.env.npm_execpath,
  join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js'),
].find((path) => path && /npm-cli\.js$/u.test(path) && existsSync(path))
const npm = (...args) => (npmCli ? [process.execPath, npmCli, ...args] : ['npm', ...args])
const git = (...args) => spawnSync('git', args, { cwd: root, encoding: 'utf8', windowsHide: true })
const namePattern = /^[a-z\d][a-z\d._:-]*$/iu
const packagePattern = /^(?:@[a-z\d][a-z\d._-]*\/)?[a-z\d][a-z\d._-]*$/iu
const object = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
let active
let interrupted = 0
let logDir
let failed = false
const report = []
const logGroups = new Map([
  ['prettier-config', 'prettier'],
  ['prettier-probe', 'prettier'],
  ['prettier', 'prettier'],
  ['eslint-config', 'eslint'],
  ['lint-fix', 'eslint'],
  ['lint', 'eslint'],
])
const colors = { OK: 32, FEHLER: 31, ÜBERSPRUNGEN: 33, info: 36 }
const useColor =
  process.env.NO_COLOR === undefined &&
  (process.env.FORCE_COLOR === undefined
    ? process.stdout.isTTY && process.env.TERM !== 'dumb'
    : process.env.FORCE_COLOR !== '0')
const paint = (text, color) => (useColor ? `\x1b[${color}m${text}\x1b[0m` : text)
const elapsed = (start) => `${((performance.now() - start) / 1000).toFixed(2)}s`
const stepNumber = (number) => String(number).padStart(2, '0')
const runStarted = performance.now()

function beginStep(id) {
  console.log(paint(`▶ [${stepNumber(report.length + 1)}] ${id}`, colors.info))
  return performance.now()
}

function recordStep(status, id, { duration = '—', log = '—', reason = '' } = {}) {
  const output = status === 'FEHLER' && log === '—' ? console.error : console.log
  if (status === 'FEHLER') failed = true
  report.push({ status, id, duration, log })
  output(
    `${paint(status, colors[status])} ${id}${reason ? `: ${reason}` : ''}${duration === '—' ? '' : ` (${duration})`}${log === '—' ? '' : ` – ${log}`}`,
  )
}

function printReport() {
  const headings = ['Nr.', 'Schritt', 'Status', 'Dauer', 'Logdatei']
  const rows = report.map(({ id, status, duration, log }, index) => [
    stepNumber(index + 1),
    id,
    status,
    duration,
    log,
  ])
  const widths = headings.map((heading, column) =>
    Math.max(heading.length, ...rows.map((row) => row[column].length)),
  )
  const line = (row, colorStatus = false) =>
    row
      .map((cell, column) => {
        const padded = column === row.length - 1 ? cell : cell.padEnd(widths[column])
        return colorStatus && column === 2 ? paint(padded, colors[cell]) : padded
      })
      .join('  ')
  const count = (status) => report.filter((step) => step.status === status).length
  console.log(`\n${paint('=== FINALER BERICHT ===', colors.info)}`)
  console.log(line(headings))
  for (const row of rows) console.log(line(row, true))
  const totalMs = Math.round((performance.now() - runStarted) / 10) * 10
  const totalSeconds = (totalMs / 1000).toFixed(2)
  const minutes = Math.floor(totalMs / 60_000)
  const seconds = Math.floor(totalMs / 1000) % 60
  console.log(
    `\n${paint(`${count('OK')} OK`, colors.OK)} · ${paint(`${count('FEHLER')} Fehler`, colors.FEHLER)} · ${paint(`${count('ÜBERSPRUNGEN')} übersprungen`, colors.ÜBERSPRUNGEN)} · Gesamt: ${totalSeconds}s  · ${minutes}m ${seconds}sek ${totalMs % 1000}ms`,
  )
  const unsuccessful = failed || interrupted
  const status = interrupted ? 'Abgebrochen' : failed ? 'Nicht erfolgreich' : 'Erfolgreich'
  console.log(`${paint(status, unsuccessful ? colors.FEHLER : colors.OK)} – Logs: ${logDir}`)
}

function requireThat(condition, message) {
  if (!condition) throw new Error(message)
}

function fields(value, allowed, label) {
  requireThat(object(value), `${label}: Objekt erwartet`)
  for (const key of Object.keys(value))
    requireThat(allowed.includes(key), `${label}: Unbekanntes Feld ${key}`)
}

function strings(value, label, nonempty = false) {
  requireThat(
    Array.isArray(value) &&
      (!nonempty || value.length > 0) &&
      value.every((item) => typeof item === 'string' && !item.includes('\0')),
    `${label}: Zeichenkettenliste erwartet`,
  )
}

function repoPath(value) {
  requireThat(
    typeof value === 'string' &&
      value &&
      !isAbsolute(value) &&
      !value.includes(':') &&
      !Array.from(value).some((char) => char.charCodeAt(0) < 32) &&
      value
        .split(/[\\/]/u)
        .every((part) => part && !/[. ]$/u.test(part) && part.toLowerCase() !== '.git'),
    `Ungültiger Repo-Pfad: ${value}`,
  )
  return value.replaceAll('\\', '/')
}

function validate(config) {
  fields(
    config,
    [
      'version',
      'cleanup',
      'tools',
      'prettier',
      'eslint',
      'prepare',
      'verify',
      'update',
      'updateFiles',
    ],
    'Config',
  )
  requireThat(config.version === 1, 'Nur Config-Version 1 wird unterstützt')
  for (const [key, list] of Object.entries({
    cleanup: config.cleanup ?? [],
    updateFiles: config.updateFiles ?? [],
    tools: config.tools ?? [],
  }))
    strings(list, key)
  for (const path of [...(config.cleanup ?? []), ...(config.updateFiles ?? [])]) repoPath(path)
  for (const tool of config.tools ?? [])
    requireThat(packagePattern.test(tool), `Ungültiges Paket: ${tool}`)
  fields(config.prettier, ['targets', 'samples', 'ignorePaths'], 'prettier')
  if (config.eslint !== undefined) fields(config.eslint, ['samples'], 'eslint')
  for (const [label, list] of Object.entries({
    targets: config.prettier.targets,
    prettierSamples: config.prettier.samples,
    ...(config.eslint ? { eslintSamples: config.eslint.samples } : {}),
    ignorePaths: config.prettier.ignorePaths ?? [],
  })) {
    strings(list, label, label !== 'ignorePaths')
    for (const value of list) repoPath(value)
  }
  const ids = new Set()
  for (const phase of ['prepare', 'verify', 'update']) {
    const steps = config[phase] ?? []
    requireThat(Array.isArray(steps), `${phase}: Liste erwartet`)
    for (const step of steps) {
      fields(
        step,
        [
          'id',
          'script',
          'command',
          'args',
          'timeout',
          'optional',
          'needs',
          'env',
          'finally',
          'after',
          'e2e',
        ],
        phase,
      )
      requireThat(
        typeof step.id === 'string' && namePattern.test(step.id) && !ids.has(step.id),
        `Ungültige oder doppelte Schritt-ID: ${step.id}`,
      )
      strings(step.after ?? [], step.id)
      requireThat(
        (step.after ?? []).every((id) => ids.has(id)),
        `${step.id}: after muss vorherige Schritte referenzieren`,
      )
      ids.add(step.id)
      requireThat(
        step.e2e === undefined || (phase !== 'update' && typeof step.e2e === 'boolean'),
        `${step.id}: e2e ist nur in prepare oder verify zulässig`,
      )
      requireThat(
        (typeof step.script === 'string') !== Array.isArray(step.command),
        `${step.id}: Genau script oder command angeben`,
      )
      if (step.script !== undefined)
        requireThat(
          typeof step.script === 'string' && namePattern.test(step.script),
          `${step.id}: Ungültiges npm-Skript`,
        )
      if (step.command !== undefined) strings(step.command, step.id, true)
      strings(step.args ?? [], step.id)
      strings(step.needs ?? [], step.id)
      requireThat(
        (step.needs ?? []).every((tool) => packagePattern.test(tool)),
        `${step.id}: Ungültige Paketnamen`,
      )
      requireThat(
        step.timeout === undefined ||
          (Number.isSafeInteger(step.timeout) && step.timeout > 0 && step.timeout <= 86400),
        `${step.id}: Ungültiger Timeout (Sekunden)`,
      )
      requireThat(
        step.optional === undefined || typeof step.optional === 'boolean',
        `${step.id}: optional muss boolesch sein`,
      )
      requireThat(
        step.finally === undefined || (phase === 'update' && typeof step.finally === 'boolean'),
        `${step.id}: finally ist nur in update zulässig`,
      )
      requireThat(
        step.env === undefined ||
          (object(step.env) && Object.values(step.env).every((value) => typeof value === 'string')),
        `${step.id}: Ungültige Umgebungsvariablen`,
      )
    }
  }
}

function killTree(child, force = false) {
  if (!child?.pid) return
  try {
    if (!windows) process.kill(-child.pid, force ? 'SIGKILL' : 'SIGTERM')
    else {
      const terminate = `function Stop-Tree($n) { Get-CimInstance Win32_Process -Filter "ParentProcessId=$n" | ForEach-Object { Stop-Tree $_.ProcessId }; Stop-Process -Id $n -Force -ErrorAction SilentlyContinue }; Stop-Tree ${child.pid}`
      spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', terminate], {
        windowsHide: true,
        timeout: 10000,
      })
    }
  } catch (error) {
    if (error.code !== 'ESRCH') throw error
  }
}

for (const [signal, code] of [
  ['SIGINT', 130],
  ['SIGTERM', 143],
]) {
  process.on(signal, () => {
    interrupted = code
    killTree(active)
    const child = active
    setTimeout(() => {
      if (child !== undefined && active === child) killTree(child, true)
    }, 3000).unref()
  })
}

function execute(command, { timeout = 300, input, env } = {}) {
  return new Promise((done) => {
    let stdout = ''
    let stderr = ''
    let timedOut = false
    let escalation
    const child = spawn(command[0], command.slice(1), {
      cwd: root,
      env: { ...process.env, ...env },
      detached: !windows,
      windowsHide: true,
      stdio: [input === undefined ? 'ignore' : 'pipe', 'pipe', 'pipe'],
    })
    active = child
    child.stdout.setEncoding('utf8').on('data', (chunk) => {
      stdout += chunk
    })
    child.stderr.setEncoding('utf8').on('data', (chunk) => {
      stderr += chunk
    })
    child.on('error', (error) => {
      stderr += error.message
    })
    if (input !== undefined) {
      child.stdin.on('error', () => {})
      child.stdin.end(input)
    }
    const timer = setTimeout(() => {
      timedOut = true
      killTree(child)
      escalation = setTimeout(() => killTree(child, true), 3000)
    }, timeout * 1000)
    child.on('close', (code) => {
      clearTimeout(timer)
      clearTimeout(escalation)
      active = undefined
      done({ code: timedOut ? 124 : (code ?? 1), stdout, stderr, timedOut })
    })
  })
}

async function run(id, command, options = {}) {
  const started = beginStep(id)
  const result = await execute(command, options)
  const duration = elapsed(started)
  const output = stripVTControlCharacters(
    `${options.omitStdout ? '' : result.stdout}${result.stderr}`,
  )
  const ok = options.accept ? options.accept(result) : result.code === 0
  const number = stepNumber(report.length + 1)
  const group = logGroups.get(id)
  const log = join(logDir, group ? `${group}.log` : `${number}_${id}.log`)
  const status = ok ? 'OK' : 'FEHLER'
  mkdirSync(logDir, { recursive: true })
  if (group) {
    const sample = options.sample ? `: ${options.sample}` : ''
    const header = `[${number}] ${id}${sample} (${status}, exit ${result.code}, ${duration})`
    appendFileSync(log, `${header}\n${output.trimEnd()}\n\n`)
  } else {
    writeFileSync(log, `${id} (exit ${result.code})\n${output}`)
  }
  recordStep(status, id, { duration, log: basename(log) })
  if (!ok) {
    if (result.timedOut) console.error('  Zeitlimit überschritten')
    if (options.failure) console.error(`  ${options.failure}`)
    if (output.trim()) console.error(output.trimEnd().split(/\r?\n/u).slice(-5).join('\n'))
  }
  return { ...result, ok }
}

function bin(tool) {
  const dir = at('node_modules', tool)
  const installed = join(dir, 'package.json')
  if (!existsSync(installed)) return null
  const entry = read(installed).bin
  const path = typeof entry === 'string' ? entry : entry?.[tool]
  return path && existsSync(join(dir, path)) ? [process.execPath, join(dir, path)] : null
}

function safeCleanup(path) {
  const rel = repoPath(path)
  const parts = rel.split('/')
  for (let index = 1; index <= parts.length; index++) {
    const stat = lstatSync(at(...parts.slice(0, index)), { throwIfNoEntry: false })
    if (!stat) return
    requireThat(!stat.isSymbolicLink(), `Cleanup verweigert (Link): ${rel}`)
  }
  const tracked = git('ls-files', '-z', '--', `:(literal)${rel}`)
  requireThat(
    tracked.status === 0 && !tracked.stdout,
    `Cleanup verweigert (versioniert oder Git-Fehler): ${rel}`,
  )
  requireThat(
    git('check-ignore', '-q', '--', rel).status === 0,
    `Cleanup verweigert (nicht ignoriert): ${rel}`,
  )
  function inspect(target) {
    const stat = lstatSync(target)
    requireThat(!stat.isSymbolicLink(), `Cleanup verweigert (Link): ${target}`)
    if (stat.isDirectory())
      for (const child of readdirSync(target)) {
        requireThat(child.toLowerCase() !== '.git', `Cleanup verweigert (Git-Metadaten): ${target}`)
        inspect(join(target, child))
      }
  }
  inspect(at(rel))
  rmSync(at(rel), { recursive: true })
  return true
}

const updateCommand = () =>
  npm('update', '--prefer-online', '--no-save', '--package-lock', '--include=dev', '--no-audit')
const stepCommand = (step) =>
  step.script
    ? npm('run', step.script, ...(step.args?.length ? ['--', ...step.args] : []))
    : step.command[0] === 'npm'
      ? npm(...step.command.slice(1))
      : step.command.map((arg, index) => (index === 0 && arg === 'node' ? process.execPath : arg))
const skip = (id, reason) => recordStep('ÜBERSPRUNGEN', id, { reason })
const failStep = (id, reason) => recordStep('FEHLER', id, { reason })

function changeType(before, after) {
  if (before == null) return 'Neu'
  if (after == null) return 'Entfernt'
  const version = /^v?(\d+)\.(\d+)\.(\d+)(?:-([^+]+))?(?:\+.+)?$/u
  const oldVersion = version.exec(before)
  const newVersion = version.exec(after)
  if (!oldVersion || !newVersion) return 'Änderung'
  const index = [1, 2, 3].find((part) => oldVersion[part] !== newVersion[part])
  const type = index ? ['Major', 'Minor', 'Patch'][index - 1] : ''
  const prerelease = oldVersion[4] || newVersion[4]
  return [type, prerelease ? 'Prerelease' : ''].filter(Boolean).join(' · ') || 'Änderung'
}

function manifestRanges(content) {
  const manifest = content === null ? {} : JSON.parse(content)
  const ranges = new Map()
  for (const section of [
    'dependencies',
    'devDependencies',
    'optionalDependencies',
    'peerDependencies',
  ])
    for (const [name, range] of Object.entries(manifest[section] ?? {}))
      ranges.set(`${section}\0${name}`, range)
  return ranges
}

function lockVersions(content) {
  const lock = content === null ? {} : JSON.parse(content)
  const versions = new Map()
  if (object(lock.packages)) {
    for (const [path, entry] of Object.entries(lock.packages))
      if (path && typeof entry?.version === 'string')
        versions.set(path.replace(/^node_modules\//u, ''), entry.version)
  } else {
    function collect(dependencies, prefix = '') {
      for (const [name, entry] of Object.entries(dependencies ?? {})) {
        const path = `${prefix}${name}`
        if (typeof entry?.version === 'string') versions.set(path, entry.version)
        collect(entry?.dependencies, `${path}/node_modules/`)
      }
    }
    collect(lock.dependencies)
  }
  return versions
}

function differences(before, after) {
  return [...new Set([...before.keys(), ...after.keys()])]
    .sort()
    .filter((key) => before.get(key) !== after.get(key))
}

function printUpdateChanges(initial, current, files) {
  const changed = files.filter((file) => initial.get(file) !== current.get(file))
  console.log(`Update-Dateien (in diesem Lauf): ${changed.join(', ') || 'unverändert'}`)
  const beforeRanges = manifestRanges(initial.get('package.json'))
  const afterRanges = manifestRanges(current.get('package.json'))
  const rangeChanges = differences(beforeRanges, afterRanges)
  const changedNames = new Set(rangeChanges.map((key) => key.split('\0')[1]))
  if (rangeChanges.length) {
    console.log('  Geänderte Versionsbereiche in package.json:')
    for (const key of rangeChanges) {
      const [section, name] = key.split('\0')
      console.log(
        `    ${name} (${section}): ${beforeRanges.get(key) ?? 'nicht vorhanden'} → ${afterRanges.get(key) ?? 'nicht vorhanden'}`,
      )
    }
  }
  for (const file of ['package-lock.json', 'npm-shrinkwrap.json']) {
    if (!changed.includes(file)) continue
    const before = lockVersions(initial.get(file))
    const after = lockVersions(current.get(file))
    const changes = differences(before, after)
    if (!changes.length) continue
    console.log(`  Aufgelöste Versionen in ${file}:`)
    for (const name of changes) {
      const oldVersion = before.get(name)
      const newVersion = after.get(name)
      const scope = changedNames.has(name) ? 'Manifest + Lockfile' : 'Nur Lockfile'
      console.log(
        `    [${scope} · ${changeType(oldVersion, newVersion)}] ${name}: ${oldVersion ?? 'nicht vorhanden'} → ${newVersion ?? 'nicht vorhanden'}`,
      )
    }
  }
}

function printOutdated(data) {
  const lines = []
  for (const [name, item] of Object.entries(data)) {
    const current = item.current
    const seen = new Set([current])
    for (const [target, label] of [
      [item.wanted, 'innerhalb des deklarierten Bereichs'],
      [item.latest, 'Registry-Tag latest'],
    ]) {
      if (seen.has(target)) continue
      seen.add(target)
      lines.push(
        `  [${changeType(current, target)}] ${name}: ${current ?? 'nicht installiert'} → ${target} (${label})`,
      )
    }
  }
  console.log('Verfügbare Updates (nicht angewendet):')
  if (lines.length) console.log(lines.join('\n'))
  else console.log('  Keine')
}

async function main() {
  if (has('help') || flags.has('-h')) {
    console.log(
      'robustPrecommit [--doctor | --check | --update] [--install-missing] [--dry-run] [--e2e (falls konfiguriert)]',
    )
    return
  }
  requireThat(
    [...flags].every((flag) =>
      ['--doctor', '--check', '--update', '--install-missing', '--dry-run', '--e2e'].includes(flag),
    ),
    'Unbekannte Option; siehe --help',
  )
  requireThat(
    ['doctor', 'check', 'update'].filter(has).length <= 1 &&
      !(has('install-missing') && (has('check') || has('doctor'))),
    'Unvereinbare Optionen',
  )
  const config = read(at('robust-precommit.config.json'))
  validate(config)
  let manifest = read(at('package.json'))
  requireThat(
    !manifest.packageManager || manifest.packageManager.startsWith('npm@'),
    'Nur npm wird unterstützt',
  )
  requireThat(
    existsSync(at('package-lock.json')) || existsSync(at('npm-shrinkwrap.json')),
    'npm-Lockfile fehlt; zuerst den normalen Repo-Setup ausführen',
  )
  const tools = new Set(['prettier', ...(config.eslint ? ['eslint'] : []), ...(config.tools ?? [])])
  const usesE2e = [...(config.prepare ?? []), ...(config.verify ?? [])].some((step) => step.e2e)
  requireThat(!has('e2e') || usesE2e, 'Keine E2E-Schritte konfiguriert')
  const selected = (step) => !step.e2e || has('e2e')
  const prepare = has('check') || has('doctor') ? [] : (config.prepare ?? []).filter(selected)
  const verify = has('doctor') ? [] : (config.verify ?? []).filter(selected)
  const update = has('update') ? (config.update ?? []) : []
  const steps = has('doctor')
    ? [...(config.prepare ?? []), ...(config.verify ?? []), ...(config.update ?? [])]
    : [...prepare, ...verify, ...update]
  for (const step of steps) if (!step.optional) for (const tool of step.needs ?? []) tools.add(tool)
  const ignores = (config.prettier.ignorePaths ?? []).flatMap((path) => [
    '--ignore-path',
    repoPath(path),
  ])
  const formatArgs = [
    ...ignores,
    has('check') ? '--check' : '--write',
    '--',
    ...config.prettier.targets.map(repoPath),
  ]
  if (has('dry-run')) {
    console.log(
      JSON.stringify(
        {
          mode: [...flags],
          tools: [...tools],
          registry: has('update') ? '--prefer-online' : undefined,
          update: has('update')
            ? update.length
              ? update.map(stepCommand)
              : [updateCommand()]
            : [],
          cleanup: has('check') || has('doctor') ? [] : (config.cleanup ?? []),
          prepare: prepare.map(stepCommand),
          prettier: has('doctor') ? null : formatArgs,
          verify: verify.map(stepCommand),
        },
        null,
        2,
      ),
    )
    return
  }
  requireThat(!windows || npmCli, 'npm-cli.js nicht gefunden; unter Windows über npm run starten')
  mkdirSync(at('logs'), { recursive: true })
  const timestamp = new Date().toISOString().replaceAll(':', '-')
  logDir = mkdtempSync(at('logs', `robust-precommit-${timestamp}-`))
  const mode = has('update')
    ? 'Update'
    : has('doctor')
      ? 'Diagnose'
      : has('check')
        ? 'Prüfung'
        : 'Standard'
  console.log(paint(`=== Robust PreCommit · ${mode} ===`, colors.info))
  console.log(`Logs: ${logDir}\n`)
  if (!(await run('npm-version', npm('--version'))).ok) return
  const declared = (tool) =>
    ['dependencies', 'devDependencies', 'optionalDependencies'].some((key) =>
      Object.hasOwn(manifest[key] ?? {}, tool),
    )
  const installed = (tool) => existsSync(at('node_modules', tool, 'package.json'))
  const absent = [...tools].filter((tool) => !declared(tool))
  if (absent.length) {
    const suggestion = `npm install --save-dev ${absent.join(' ')}`
    console.error(
      `Nicht deklarierte Tools: ${absent.join(', ')}. Installationsvorschlag: ${suggestion}`,
    )
    if (has('install-missing') && process.stdin.isTTY && process.stdout.isTTY) {
      const prompt = createInterface({ input: process.stdin, output: process.stdout })
      const answer = await prompt
        .question('Diese Tools als Dev-Abhängigkeiten hinzufügen? [j/N] ')
        .finally(() => prompt.close())
      if (!interrupted && /^j(?:a)?$/iu.test(answer.trim())) {
        if (
          !(
            await run(
              'npm-add-tools',
              npm('install', '--save-dev', '--include=dev', '--no-audit', ...absent),
            )
          ).ok
        )
          return
        manifest = read(at('package.json'))
      }
    }
  }
  const missing = [...tools].filter((tool) => declared(tool) && !installed(tool))
  if (missing.length) {
    console.error(`Deklariert, aber lokal nicht installiert: ${missing.join(', ')}`)
    if (!has('install-missing') && !has('update'))
      console.error('Mit --install-missing aus dem Lockfile wiederherstellen.')
  }
  if (missing.length && has('install-missing') && !interrupted) {
    console.log('npm ci baut node_modules anhand des Lockfiles neu auf.')
    if (!(await run('npm-ci', npm('ci', '--include=dev', '--no-audit'), { timeout: 600 })).ok)
      return
  }
  const completed = new Set()
  async function stepRun(step) {
    const prerequisite = (step.after ?? []).find((id) => !completed.has(id))
    if (prerequisite) {
      skip(step.id, `${prerequisite} war nicht erfolgreich`)
      return false
    }
    const missingTool = (step.needs ?? []).find((tool) => !declared(tool) || !installed(tool))
    if ((step.script && !Object.hasOwn(manifest.scripts ?? {}, step.script)) || missingTool) {
      const reason = missingTool ? `Paket ${missingTool} fehlt` : `npm-Skript ${step.script} fehlt`
      if (step.optional) skip(step.id, reason)
      else failStep(step.id, reason)
      return Boolean(step.optional)
    }
    const result = await run(step.id.replaceAll(':', '-'), stepCommand(step), step)
    if (result.ok) completed.add(step.id)
    return result.ok
  }
  if (has('update') && !interrupted) {
    const lockfiles = [
      ...new Set([
        'package.json',
        'package-lock.json',
        'npm-shrinkwrap.json',
        ...(config.updateFiles ?? []).map(repoPath),
      ]),
    ]
    const dirty = git('status', '--short', '--', ...lockfiles)
    if (dirty.stdout?.trim())
      console.warn(`Manifest/Lockfiles enthalten bereits Änderungen:\n${dirty.stdout}`)
    const initial = new Map(
      lockfiles.map((file) => [file, existsSync(at(file)) ? readFileSync(at(file), 'utf8') : null]),
    )
    let updateOk = true
    if (update.length) {
      try {
        for (const step of update.filter((item) => !item.finally)) {
          if (interrupted || !updateOk) {
            skip(step.id, 'Update fehlgeschlagen oder abgebrochen')
            continue
          }
          updateOk = await stepRun(step)
        }
      } finally {
        for (const step of update.filter((item) => item.finally))
          updateOk = (await stepRun(step)) && updateOk
      }
    } else {
      updateOk = (await run('npm-update', updateCommand(), { timeout: 900 })).ok
    }
    const current = new Map(
      lockfiles.map((file) => [file, existsSync(at(file)) ? readFileSync(at(file), 'utf8') : null]),
    )
    printUpdateChanges(initial, current, lockfiles)
    manifest = read(at('package.json'))
    if (!interrupted) {
      const outdated = await run(
        'npm-outdated',
        npm('outdated', '--json', '--include=dev', '--prefer-online'),
        {
          accept: ({ code, stdout }) => {
            if (code === 0 && !stdout.trim()) return true
            try {
              const data = JSON.parse(stdout)
              return (
                (code === 0 || code === 1) &&
                object(data) &&
                (code === 0 || Object.keys(data).length > 0) &&
                Object.values(data).every(
                  (item) => typeof item?.wanted === 'string' && typeof item.latest === 'string',
                )
              )
            } catch {
              return false
            }
          },
        },
      )
      if (outdated.ok && outdated.stdout.trim()) {
        printOutdated(JSON.parse(outdated.stdout))
      } else if (outdated.ok) printOutdated({})
    }
    if (!updateOk || interrupted) return
  }
  for (const tool of tools)
    if (!declared(tool) || !installed(tool))
      failStep(`Paket ${tool}`, declared(tool) ? 'lokal nicht installiert' : 'nicht deklariert')
  const prettier = bin('prettier')
  const eslint = config.eslint ? bin('eslint') : null
  let formatReady = Boolean(prettier && declared('prettier'))
  let lintReady = !config.eslint || Boolean(eslint && declared('eslint'))
  if (!formatReady && declared('prettier') && installed('prettier'))
    failStep('prettier', 'CLI fehlt')
  if (config.eslint && !lintReady && declared('eslint') && installed('eslint'))
    failStep('eslint', 'CLI fehlt')
  if (formatReady)
    for (const sample of config.prettier.samples) {
      if (interrupted) return
      const found = await run(
        'prettier-config',
        [...prettier, '--find-config-path', repoPath(sample)],
        { sample, failure: `Prettier-Konfiguration fehlt oder ist ungültig: ${sample}` },
      )
      if (!found.ok) {
        formatReady = false
        continue
      }
      const probe = await run(
        'prettier-probe',
        [...prettier, ...ignores, '--stdin-filepath', repoPath(sample)],
        {
          sample,
          input: readFileSync(at(repoPath(sample)), 'utf8'),
          omitStdout: true,
          failure: `Prettier konnte ${sample} nicht formatieren`,
        },
      )
      formatReady &&= probe.ok
    }
  if (eslint && lintReady)
    for (const sample of config.eslint.samples) {
      if (interrupted) return
      const result = await run('eslint-config', [...eslint, '--print-config', repoPath(sample)], {
        sample,
        accept: ({ code, stdout }) => {
          try {
            return code === 0 && object(JSON.parse(stdout))
          } catch {
            return false
          }
        },
        failure: `ESLint-Konfiguration fehlt, ignoriert die Datei oder ist ungültig: ${sample}`,
      })
      lintReady &&= result.ok
    }
  if (has('doctor')) {
    for (const step of steps) {
      const scriptMissing = step.script && !Object.hasOwn(manifest.scripts ?? {}, step.script)
      const optionalTool =
        step.optional && (step.needs ?? []).find((tool) => !declared(tool) || !installed(tool))
      if (optionalTool) skip(step.id, `Paket ${optionalTool} fehlt`)
      else if (scriptMissing) {
        const reason = `npm-Skript ${step.script} fehlt`
        if (step.optional) skip(step.id, reason)
        else failStep(step.id, reason)
      }
    }
    return
  }
  if (interrupted) return
  if (!has('check'))
    for (const path of config.cleanup ?? []) {
      const id = `cleanup: ${path}`
      const started = beginStep(id)
      try {
        if (safeCleanup(path)) recordStep('OK', id, { duration: elapsed(started) })
        else skip(id, 'nicht vorhanden')
      } catch (error) {
        recordStep('FEHLER', id, { duration: elapsed(started), reason: error.message })
      }
    }
  for (const step of prepare) {
    if (interrupted) return
    if (!lintReady && (step.needs ?? []).includes('eslint'))
      skip(step.id, 'ESLint-Konfiguration nicht nutzbar')
    else await stepRun(step)
  }
  if (interrupted) return
  if (formatReady) await run('prettier', [...prettier, ...formatArgs], { timeout: 1200 })
  else skip('prettier', 'Prettier-Installation oder Konfiguration nicht nutzbar')
  for (const step of verify) {
    if (interrupted) return
    if (!lintReady && (step.needs ?? []).includes('eslint'))
      skip(step.id, 'ESLint-Konfiguration nicht nutzbar')
    else await stepRun(step)
  }
}

try {
  await main()
} catch (error) {
  failStep('Runner', error.message)
}
if (logDir) printReport()
process.exitCode = interrupted || Number(failed)
