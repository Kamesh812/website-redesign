// Starts the Vite dev server (same as running `vite`) and, if startup fails, also writes the
// full error to _downloads/dev-error.log so it can be read even after the terminal is cleared.
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const logFile = resolve(root, '_downloads/dev-error.log')

function causes(err) {
  // Native-binding loaders nest one error per attempt; print every level.
  const out = []
  const seen = new Set()
  const walk = (e, depth) => {
    if (!e || seen.has(e) || depth > 12) return
    seen.add(e)
    const list = Array.isArray(e.errors) ? e.errors : []
    if (depth > 0) out.push(`\n--- cause level ${depth}${e.code ? ` (${e.code})` : ''} ---\n${e.stack || e}`)
    for (const x of list) walk(x, depth + 1)
    walk(e.cause, depth + 1)
  }
  walk(err, 0)
  return out.join('\n')
}

function report(stage, err) {
  const text = [
    `stage: ${stage}`,
    `time: ${new Date().toISOString()}`,
    `node: ${process.version} ${process.platform} ${process.arch}`,
    `cwd: ${process.cwd()}`,
    '',
    String(err && err.stack ? err.stack : err),
    causes(err),
  ].join('\n')
  try {
    mkdirSync(resolve(root, '_downloads'), { recursive: true })
    writeFileSync(logFile, text)
  } catch {
    /* ignore */
  }
  console.error(`\n[dev] Vite failed to start (${stage}). Full error saved to _downloads/dev-error.log\n`)
  console.error(text)
  process.exitCode = 1
}

process.on('uncaughtException', (e) => report('uncaughtException', e))
process.on('unhandledRejection', (e) => report('unhandledRejection', e))

const args = process.argv.slice(2)
const hostIdx = args.indexOf('--host')
const host = hostIdx >= 0 ? args[hostIdx + 1] || true : undefined

let vite
try {
  vite = await import('vite')
} catch (e) {
  report('loading vite', e)
}
if (vite) {
  try {
    const server = await vite.createServer({ root, server: host ? { host } : {} })
    await server.listen()
    server.printUrls()
    server.bindCLIShortcuts({ print: true })
  } catch (e) {
    report('starting dev server', e)
  }
}
