import { useEffect } from 'react'
import { fallbackReveal } from '../motion/fallbackReveal'

/**
 * Reveals `[data-reveal]` blocks as they scroll into view.
 * Uses GSAP ScrollTrigger (loaded as a separate chunk); falls back to a plain IntersectionObserver
 * reveal if GSAP cannot load. Visitors who prefer reduced motion see everything immediately.
 */
export function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>('[data-reveal]')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach((el) => el.classList.add('is-in'))
      return
    }
    let cleanup: (() => void) | undefined
    let cancelled = false
    const ac = new AbortController()
    import('../motion/scrollMotion')
      .then((m) => m.startScrollMotion(ac.signal))
      .then((stop) => {
        if (cancelled) stop()
        else cleanup = stop
      })
      .catch(() => {
        if (!cancelled) cleanup = fallbackReveal()
      })
    return () => {
      cancelled = true
      ac.abort()
      cleanup?.()
    }
  }, [])
}
