/**
 * Featured tours: horizontal scroll driven by vertical scroll (desktop and tablet, 768px and up).
 *
 * When the card track reaches the middle of the screen the section is pinned, and scrolling down
 * moves the cards from the first to the last; scrolling up plays it back. The distance is measured
 * from the real track width on every refresh (resize, fonts, images), never hard-coded.
 *
 * Phones and visitors who prefer reduced motion keep the normal swipeable carousel.
 * The existing progress bar, arrows and keyboard focus stay in step with the scroll position.
 */

import { startWheelGovernor } from './wheelGovernor'

export type HorizontalHandle = {
  /** Scrolls the page so the track moves by one card (arrow buttons). */
  step: (dir: 1 | -1) => void
  stop: () => void
}

type Opts = {
  section: HTMLElement
  shell: HTMLElement
  track: HTMLElement
  controls: HTMLElement | null
  onProgress: (progress: number, visibleShare: number) => void
  /** Aborted when the component unmounts (also React Strict Mode's dev-only double mount). */
  signal?: AbortSignal
}

export async function startHorizontalTours(o: Opts): Promise<HorizontalHandle | null> {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
  gsap.registerPlugin(ScrollTrigger)
  // Unmounted while GSAP was loading: create nothing, so two pins can never exist at once.
  if (o.signal?.aborted) return null

  const { section, shell, track, controls, onProgress } = o
  let st: ScrollTrigger | undefined
  let tween: gsap.core.Tween | undefined
  let startOffset = 0

  const distance = () => Math.max(0, track.scrollWidth - track.clientWidth)
  const header = () => document.querySelector('.hdr')?.getBoundingClientRect().bottom ?? 0
  /** Offset inside the section where pinning starts: cards + controls centred below the header. */
  const pinOffset = () => {
    const sTop = section.getBoundingClientRect().top
    const top = shell.getBoundingClientRect().top - sTop
    const bottom = (controls ?? shell).getBoundingClientRect().bottom - sTop
    const free = window.innerHeight - header()
    return Math.max(0, top + (bottom - top) / 2 - (header() + free / 2))
  }

  const mm = gsap.matchMedia()
  mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
    if (distance() < 40) return
    section.classList.add('is-hscroll')
    track.scrollLeft = 0
    // Cards further along are off-screen until the pin moves them in; load them up front.
    track.querySelectorAll('img').forEach((img) => {
      img.loading = 'eager'
    })

    tween = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: () => {
          startOffset = pinOffset()
          return `top+=${startOffset} top`
        },
        end: () => `+=${distance()}`,
        pin: true,
        // Exactly tied to the scroll position (no smoothing lag): the cards are at the first/last
        // position at the very moment the pin engages or releases, so the section never moves
        // vertically while they are still travelling horizontally. Browsers smooth wheel input natively.
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        refreshPriority: 1, // measure this pin before the scroll reveals further down the page
        onUpdate: (self) => onProgress(self.progress, track.clientWidth / track.scrollWidth),
        onRefresh: (self) => onProgress(self.progress, track.clientWidth / track.scrollWidth),
      },
    })
    st = tween.scrollTrigger

    // Fast wheel/trackpad input may not skip the cards: inside the pinned range the governor caps how
    // fast wheel input moves the page (see wheelGovernor.ts). The timeline above still decides where
    // the cards are, from the scroll position, so there is only one source of truth.
    const stopGovernor = startWheelGovernor(() => (st ? { start: st.start, end: st.end } : null))

    // While pinned, the heading sits half under the floating header; fade it out just before the
    // pin so no cut-off letters stay frozen above the header (it fades back in on the way up).
    // Driven through a CSS variable on the section (see index.css), so it never collides with the
    // heading's own scroll reveal, which animates the heading's opacity directly.
    if (section.querySelector('.tours-h1')) {
      gsap.fromTo(
        section,
        { '--tours-head': 1 },
        {
          '--tours-head': 0,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            trigger: section,
            start: () => `top+=${Math.max(0, pinOffset() - 160)} top`,
            end: () => `top+=${pinOffset()} top`,
            scrub: true,
            invalidateOnRefresh: true,
            refreshPriority: 1,
          },
        },
      )
    }

    // Keyboard: tabbing to a card that is off to the side scrolls the page to bring it in.
    const onFocus = (e: FocusEvent) => {
      const card = (e.target as Element).closest<HTMLElement>('.tc-card')
      if (!card || !st) return
      const d = distance()
      const x = Math.min(d, Math.max(0, card.offsetLeft - track.clientWidth / 2 + card.offsetWidth / 2))
      window.scrollTo({ top: st.start + (x / d) * (st.end - st.start), behavior: 'auto' })
    }
    track.addEventListener('focusin', onFocus)

    // Links to #tours: pinning moves the section inside its spacer, so from further down the page
    // the browser would land at the end of the sequence. Send them to the start of the section.
    const onAnchor = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href="#tours"]')
      if (!a || !st || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
      window.scrollTo({ top: Math.max(0, st.start - startOffset - pad), behavior: 'smooth' })
      history.replaceState(null, '', '#tours')
    }
    document.addEventListener('click', onAnchor)

    return () => {
      stopGovernor()
      section.style.removeProperty('--tours-head')
      document.removeEventListener('click', onAnchor)
      track.removeEventListener('focusin', onFocus)
      section.classList.remove('is-hscroll')
      st = undefined
      tween = undefined
    }
  })

  // Positions shift once fonts and images settle; re-measure everything (this pin first).
  const refresh = () => ScrollTrigger.refresh()
  if (document.readyState !== 'complete') window.addEventListener('load', refresh, { once: true })
  document.fonts?.ready.then(refresh).catch(() => {})
  ScrollTrigger.refresh()

  return {
    step: (dir) => {
      if (!st) {
        track.scrollBy({ left: dir * track.clientWidth * 0.8, behavior: 'smooth' })
        return
      }
      const d = distance()
      const card = track.querySelector<HTMLElement>('.tc-card')
      const gap = parseFloat(getComputedStyle(track).columnGap || '0')
      const unit = card ? card.offsetWidth + gap : track.clientWidth * 0.8
      const now = st.progress * d
      const target = Math.min(d, Math.max(0, (Math.round(now / unit) + dir) * unit))
      window.scrollTo({ top: st.start + (target / d) * (st.end - st.start), behavior: 'smooth' })
    },
    stop: () => {
      window.removeEventListener('load', refresh)
      mm.revert()
    },
  }
}
