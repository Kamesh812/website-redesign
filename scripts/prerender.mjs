// Injects the server-rendered homepage into dist/index.html (run after both vite builds).
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const { render } = await import(pathToFileURL(resolve(root, 'node_modules/.prerender/entry-server.js')).href)
const file = resolve(root, 'dist/index.html')
const html = readFileSync(file, 'utf8')

// index.html ships a static "how to run" fallback inside #root; replace the whole element.
const rootRe = /<div id="root">[\s\S]*?<!--\/app-fallback--><\/div>/
if (!rootRe.test(html)) throw new Error('prerender: #root fallback block not found in dist/index.html')

const app = render()
if (!app.includes('<h1')) throw new Error('prerender: rendered HTML has no <h1>, refusing to write an empty page')
writeFileSync(file, html.replace(rootRe, () => `<div id="root" data-prerendered="">${app}</div>`))
const words = app.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').split(' ').length
console.log(`prerender: injected ${(app.length / 1024).toFixed(1)} kB of HTML (${words} words) into dist/index.html`)
