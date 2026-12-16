// updates .env and .env.production with the current date and version
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.join(__dirname, '..')
const date = new Date()
const envFiles = [path.join(projectRoot, '.env')]
const newDate = date.toISOString()
const packageJsonPath = path.join(projectRoot, 'package.json')
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'))
const newVersion = packageJson.version

function updateEnvFile(envPath) {
  let content = fs.readFileSync(envPath, 'utf8')
  // Verwendung von OS-spezifischen Zeilenumbrüchen
  const EOL = process.platform === 'win32' ? '\r\n' : '\n'

  // Aufteilen in Zeilen and Verarbeiten
  const lines = content.split(/\r?\n/)
  const updatedLines = lines.map((line) => {
    if (line.startsWith('VITE_DATE=')) {
      return `VITE_DATE="${newDate}"`
    }
    if (line.startsWith('VITE_VERSION=')) {
      return `VITE_VERSION="${newVersion}"`
    }
    return line
  })

  // Zusammenfügen mit korrekten Zeilenumbrüchen
  fs.writeFileSync(envPath, updatedLines.join(EOL), 'utf8')
  console.log(`${path.basename(envPath)} updated successfully`)
}

date.setHours(date.getHours())
envFiles.forEach(updateEnvFile)
