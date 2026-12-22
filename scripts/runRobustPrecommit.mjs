import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { delimiter, join } from 'node:path'

function findBash() {
  if (process.platform !== 'win32') return 'bash'

  const { GIT_INSTALL_ROOT, ProgramFiles, ProgramW6432, LOCALAPPDATA, PATH } = process.env
  const gitRoots = [
    GIT_INSTALL_ROOT,
    ProgramFiles && join(ProgramFiles, 'Git'),
    ProgramW6432 && join(ProgramW6432, 'Git'),
    LOCALAPPDATA && join(LOCALAPPDATA, 'Programs', 'Git'),
  ]
  const pathDirectories = (PATH ?? '')
    .split(delimiter)
    .map((directory) => directory.replace(/^"(.*)"$/, '$1'))
    // Die Windows-Systempfade enthalten ggf. einen WSL-Starter statt Git Bash.
    .filter(
      (directory) => directory && !/[\\/](System32|SysWOW64|WindowsApps)[\\/]*$/i.test(directory),
    )

  return [
    ...gitRoots.filter(Boolean).map((root) => join(root, 'bin', 'bash.exe')),
    ...pathDirectories.map((directory) => join(directory, 'bash.exe')),
  ].find((candidate) => existsSync(candidate))
}

const bash = findBash()
if (!bash) {
  console.error(
    'Git Bash wurde nicht gefunden. Installiere Git for Windows oder setze GIT_INSTALL_ROOT.',
  )
  process.exit(1)
}

const { error, status } = spawnSync(
  bash,
  ['scripts/robustPrecommit.sh', ...process.argv.slice(2)],
  {
    cwd: join(import.meta.dirname, '..'),
    stdio: 'inherit',
  },
)

if (error) console.error(`Bash konnte nicht gestartet werden: ${error.message}`)
process.exit(status ?? 1)
