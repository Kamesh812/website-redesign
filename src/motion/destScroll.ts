/**
 * Top destinations: pinned horizontal scroll (components/TopDestinations.tsx).
 *
 * Desktop and tablet with motion allowed: the section pins at the top of the viewport and vertical
 * wheel/trackpad scrolling moves the card row from right to left until the last card is fully in
 * view; then the pin releases and the page carries on. Scrolling up reverses it, and the pin releases
 * again at the first card. The travel distance is the row's real horizontal overflow (re-measured on
 * every refresh), and the timeline is tied 1:1 to the scroll position (scrub: true), so the cards are
 * exactly at the first/last position at the moment the pin engages or releases.
 *
 * Same pattern as the Featured tours pin (motion/horizontalTours.ts), including its wheel governor so a
 * hard flick cannot skip the cards. Refresh order: Featured tours pin (1) -> this pin (0.8) ->
 * When & Where pin (0.5) -> reveals (0) -> Popular Articles stack (-1).
 * Phones and reduced motion: nothing is pinned; the row scrolls natively by touch (CSS scroll-snap).
 */
import { startWheelGovernor } from './wheelGovernor'

export type DestScrollHandle = { stop: () => void }

export async function startDestScroll(o: {
  section: HTMLElement
  track: HTMLElement
  bg?: HTMLElement | null
  signal?: AbortSignal
}): Promise<DestScrollHandle | null> {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
  gsap.registerPlugin(ScrollTrigger)
  if (o.signal?.aborted) return null
  const { section, track, bg } = o

  const distance = () => Math.max(0, track.scrollWidth - track.clientWidth)

  const mm = gsap.matchMedia()
  mm.add('(min-width: 768px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)', () => {
    if (distance() < 24) return
    section.classList.add('is-hscroll')
    track.scrollLeft = 0
    // Cards further along are off-screen until the pin brings them in; load them up front.
    track.querySelectorAll('img').forEach((img) => {
      img.loading = 'eager'
    })

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => `+=${distance()}`,
        pin: true,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        refreshPriority: 0.8,
      },
    })
    tl.to(track, { x: () => -distance() }, 0)
    // The mountain drifts a little the other way for depth (the image is wider than the section).
    if (bg) tl.fromTo(bg, { xPercent: 0 }, { xPercent: -4 }, 0)
    const st = tl.scrollTrigger

    const stopGovernor = startWheelGovernor(() => (st ? { start: st.start, end: st.end } : null))

    // Keyboard: tabbing to a card that is off to the side scrolls the page to bring it in.
    const onFocus = (e: FocusEvent) => {
      const card = (e.target as Element).closest<HTMLElement>('.tdx-card')
      if (!card || !st) return
      const d = distance()
      if (!d) return
      const x = Math.min(d, Math.max(0, card.offsetLeft - track.clientWidth / 2 + card.offsetWidth / 2))
      window.scrollTo({ top: st.start + (x / d) * (st.end - st.start), behavior: 'auto' })
    }
    track.addEventListener('focusin', onFocus)

    // Links to #destinations: the pin moves the section inside its spacer, so from further down the
    // page the browser would land at the end of the sequence. Send them to its start instead.
    const onAnchor = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href="#destinations"]')
      if (!a || !st || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      window.scrollTo({ top: st.start, behavior: 'smooth' })
      history.replaceState(null, '', '#destinations')
    }
    document.addEventListener('click', onAnchor)

    return () => {
      stopGovernor()
      document.removeEventListener('click', onAnchor)
      track.removeEventListener('focusin', onFocus)
      section.classList.remove('is-hscroll')
    }
  })

  // Positions shift once fonts and images settle; re-measure everything.
  const refresh = () => ScrollTrigger.refresh()
  if (document.readyState !== 'complete') window.addEventListener('load', refresh, { once: true })
  ScrollTrigger.refresh()

  return {
    stop: () => {
      window.removeEventListener('load', refresh)
      mm.revert()
      ScrollTrigger.refresh()
    },
  }
}
