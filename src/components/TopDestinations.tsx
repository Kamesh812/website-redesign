import { useEffect, useRef } from 'react'
import { HERO_SLIDES, TOP_DESTINATIONS as T, site } from '../data/content'
import { dims } from '../data/images'

// Background: the project's own mountain landscape (forested slopes, rocky peaks and a lake; also the
// third hero slide photo). The reference mock-up's exact photo is not part of this project.
const MOUNTAIN = HERO_SLIDES.find((s) => s.image.includes('4-51'))?.image ?? HERO_SLIDES[0].image

/**
 * Top destinations over a mountain backdrop. Desktop/tablet: the section pins and scrolling moves the
 * cards sideways (motion/destScroll.ts). Phones: a stacked-card reveal (motion/destStackMobile.ts).
 * Reduced motion: the row scrolls natively by touch.
 */
export function TopDestinations() {
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const sec = section.current
    const tr = track.current
    if (!sec || !tr) return
    const ac = new AbortController()
    let stop: (() => void) | undefined
    import('../motion/destScroll')
      .then((m) => m.startDestScroll({ section: sec, track: tr, bg: sec.querySelector<HTMLElement>('.tdx-bg img'), signal: ac.signal }))
      .then((h) => {
        if (ac.signal.aborted) h?.stop()
        else stop = h?.stop
      })
    return () => {
      ac.abort()
      stop?.()
    }
  }, [])

  // Phones only: stacked-card reveal (motion/destStackMobile.ts). Its media query excludes the desktop
  // one above, so only one of the two is ever active.
  useEffect(() => {
    const sec = section.current
    const tr = track.current
    if (!sec || !tr) return
    const ac = new AbortController()
    let stop: (() => void) | undefined
    import('../motion/destStackMobile')
      .then((m) => m.startDestStackMobile({ section: sec, track: tr, signal: ac.signal }))
      .then((h) => {
        if (ac.signal.aborted) h?.stop()
        else stop = h?.stop
      })
      .catch(() => undefined) // the normal swipeable row keeps working
    return () => {
      ac.abort()
      stop?.()
    }
  }, [])

  return (
    <section ref={section} className="section dests tdx" id="destinations" aria-labelledby="dest-h">
      <div className="tdx-bg" aria-hidden="true">
        <img src={MOUNTAIN} alt="" loading="lazy" decoding="async" {...dims(MOUNTAIN)} />
      </div>
      <span className="tdx-shade" aria-hidden="true" />

      <div className="tdx-inner">
        <div className="wrap tdx-head" data-reveal>
          <h2 id="dest-h" className="display">
            {T.heading}
          </h2>
        </div>
        <div className="tdx-rail" data-reveal>
          <ul className="tdx-track" ref={track} aria-label="Top destinations">
            {T.items.map((d) => (
              <li key={d.name} className="dest tdx-card">
                <a href={site(d.href)} aria-label={`Explore ${d.name}`}>
                  <span className="tdx-img">
                    <img src={d.image} alt="" loading="lazy" decoding="async" {...dims(d.image)} />
                  </span>
                  <h3>{d.name}</h3>
                  <span className="tdx-go" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M7 17L17 7M8 7h9v9" />
                    </svg>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        {/* Phones only (shown by the stacked mode's CSS): one dot per destination, pill = current card. */}
        <div className="tdx-dots" aria-hidden="true">
          {T.items.map((d) => (
            <i key={d.name} />
          ))}
        </div>
      </div>
    </section>
  )
}
