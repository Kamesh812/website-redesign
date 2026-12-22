import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/fraunces/opsz.css'
import '@fontsource-variable/manrope'
import './index.css'
import App from './App.tsx'

document.documentElement.classList.add('js')

const root = document.getElementById('root')
if (!root) throw new Error('Praxis: #root element missing from index.html')

const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// Production HTML is prerendered by scripts/prerender.mjs, which marks #root with data-prerendered.
// Only then hydrate; otherwise (dev server) replace the static "how to run" fallback with a fresh render.
if (root.hasAttribute('data-prerendered')) {
  hydrateRoot(root, app, {
    onRecoverableError: (err) => console.warn('Praxis: hydration mismatch recovered by client render', err),
  })
} else {
  root.replaceChildren()
  createRoot(root).render(app)
}
