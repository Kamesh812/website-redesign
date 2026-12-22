// Build-time prerender entry (used by scripts/prerender.mjs). Renders the whole homepage to
// static HTML so crawlers and no-JS visitors get the full content; the client then hydrates it.
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'

export function render(): string {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
