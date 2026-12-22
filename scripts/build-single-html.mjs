import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const distDirectory = fileURLToPath(new URL('../dist/', import.meta.url))
const inputPath = path.join(distDirectory, 'index.html')
const outputPath = path.join(distDirectory, 'namesync-single.html')

const mimeTypes = {
  '.eot': 'application/vnd.ms-fontobject',
  '.otf': 'font/otf',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

async function inlineAsset(reference, baseDirectory) {
  const decodedReference = decodeURIComponent(reference)
  const assetPath = path.resolve(
    decodedReference.startsWith('/') ? distDirectory : baseDirectory,
    decodedReference.replace(/^[/\\]+/, ''),
  )
  const relativePath = path.relative(distDirectory, assetPath)

  if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
    throw new Error(`Asset is outside dist: ${reference}`)
  }

  const contents = await readFile(assetPath)
  const mimeType = mimeTypes[path.extname(assetPath).toLowerCase()] ?? 'application/octet-stream'
  return `data:${mimeType};base64,${contents.toString('base64')}`
}

async function inlineCssAssets(css, cssPath) {
  const urlPattern = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*?))\s*\)/gi
  const replacements = []

  for (const match of css.matchAll(urlPattern)) {
    const reference = (match[1] ?? match[2] ?? match[3]).trim()
    if (/^(?:data:|https?:|\/\/|#)/i.test(reference)) continue

    const assetReference = reference.split(/[?#]/, 1)[0]
    const dataUrl = await inlineAsset(assetReference, path.dirname(cssPath))
    replacements.push([match[0], `url("${dataUrl}")`])
  }

  for (const [original, replacement] of replacements) {
    css = css.replace(original, replacement)
  }

  return css
}

async function main() {
  let html = await readFile(inputPath, 'utf8')

  html = await html.replace(/<link\b([^>]*\brel=(["'])manifest\2[^>]*)\/?>/gi, '')

  const scriptPattern = /<script\b([^>]*)\bsrc=(["'])(.*?)\2([^>]*)>\s*<\/script\s*>/gis
  const scriptMatches = [...html.matchAll(scriptPattern)]
  if (scriptMatches.length === 0) {
    throw new Error(`No external scripts found in ${inputPath}`)
  }

  for (const match of scriptMatches) {
    const attributes = `${match[1]}${match[4]}`.replace(
      /\s*\b(?:src|crossorigin|integrity)=(?:"[^"]*"|'[^']*')/gi,
      '',
    )
    const scriptPath = path.resolve(distDirectory, match[3].replace(/^[/\\]+/, ''))
    const script = (await readFile(scriptPath, 'utf8')).replace(/<\/script/gi, '<\\/script')
    html = html.replace(match[0], `<script${attributes}>${script}</script>`)
  }

  const linkPattern = /<link\b([^>]*\bhref=(["'])(.*?)\2[^>]*)\/?>/gi
  const linkMatches = [...html.matchAll(linkPattern)]

  for (const match of linkMatches) {
    const attributes = match[1]
    const reference = match[3]
    const relation = attributes.match(/\brel=(["'])(.*?)\1/i)?.[2]?.toLowerCase()

    if (relation === 'manifest') {
      html = html.replace(match[0], '')
      continue
    }

    if (relation === 'stylesheet') {
      const stylesheetPath = path.resolve(distDirectory, reference.replace(/^[/\\]+/, ''))
      let css = await readFile(stylesheetPath, 'utf8')
      css = await inlineCssAssets(css, stylesheetPath)
      const media = attributes.match(/\bmedia=(["'])(.*?)\1/i)?.[2]
      html = html.replace(match[0], `<style${media ? ` media="${media}"` : ''}>${css}</style>`)
      continue
    }

    if (relation === 'icon') {
      const dataUrl = await inlineAsset(reference, distDirectory)
      html = html.replace(match[0], match[0].replace(reference, dataUrl))
    }
  }

  await writeFile(outputPath, html)
  console.log(`Created ${outputPath}`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
