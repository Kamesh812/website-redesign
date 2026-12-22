import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { SITE } from '../data/content'
import { dims } from '../data/images'

// The reference site's navigation, mapped to this homepage's real section ids:
// About Us → Why Us (#why, where the site's /about-us/ links already point), Destinations → Top
// destinations, Tours → Featured tours, Experiences → Experiences.
const LINKS = [
  { label: 'About Us', id: 'why' },
  { label: 'Destinations', id: 'destinations' },
  { label: 'Tours', id: 'tours' },
  { label: 'Experiences', id: 'experiences' },
] as const

/** A section's outer box: the GSAP pin spacer when the section is pinned, else the section itself. */
const box = (el: HTMLElement) => (el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el)

/**
 * Floating navigation fixed at the bottom centre of the viewport, visible for the whole homepage,
 * pinned sections included. It is rendered outside <main>, so GSAP pins never move it.
 *
 * Links are plain anchors: About Us and Experiences use the page's smooth scrolling, and the two
 * pinned sections (Tours, Destinations) keep their own anchor handling, which scrolls to the start
 * of the pinned sequence so ScrollTrigger is never bypassed. The link for the section in view is
 * marked active.
 */
export function QuickNav() {
  const [active, setActive] = useState<string | null>(null)
  const frame = useRef(0)

  useEffect(() => {
    const update = () => {
      frame.current = 0
      const line = window.innerHeight * 0.45
      let current: string | null = null
      for (const { id } of LINKS) {
        const el = document.getElementById(id)
        if (!el) continue
        const r = box(el).getBoundingClientRect()
        if (r.top <= line && r.bottom > line) current = id
      }
      setActive(current)
    }
    const onScroll = () => {
      if (!frame.current) frame.current = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame.current)
    }
  }, [])

  // The logo returns to the top of the page (#top is the fixed header itself).
  const toTop = (e: MouseEvent) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  return (
    <nav className="qnav" aria-label="Homepage sections">
      <a className="qnav-logo" href="#top" onClick={toTop} aria-label="Praxis Holidays: back to top">
        <img src={SITE.logoMobile} alt="" {...dims(SITE.logoMobile)} />
      </a>
      <ul className="qnav-links">
        {LINKS.map((l) => (
          <li key={l.id}>
            <a href={`#${l.id}`} className={active === l.id ? 'is-on' : ''} aria-current={active === l.id ? 'location' : undefined}>
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
