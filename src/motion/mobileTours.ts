/**
 * Featured tours ("Travel the world…"): mobile-only sequential card animation (phones, below 768px).
 *
 * Separate from the desktop/tablet animation (motion/horizontalTours.ts, 768px and up), which is not
 * touched. Each lives in its own gsap.matchMedia context with mutually exclusive queries, so the two
 * are never active together; crossing 768px reverts one (pin, styles, listeners) and builds the other.
 *
 * On phones the cards are shown as a stack (first card in front, the next two peeking behind it), not
 * as a scrollable row. The section pins with the stack centred below the header and vertical scrolling
 * drives a timeline: the front card holds, moves out to the right, then the card behind it comes
 * forward and holds, then that card moves out, and so on - one card at a time, each step finishing
 * before the next begins (the scroll settles with a card fully in front).  When the last card is in front the pin releases and the page
 * scrolls on. Scrolling up plays the sequence back card by card. Native touch scrolling only drives the
 * page; there is no horizontal swiping or scroll hijacking.
 * Reduced motion: nothing is pinned; the normal swipeable carousel stays.
 */

export type MobileToursHandle = {
  /** Scrolls the page by one card step (arrow buttons). */
  step: (dir: 1 | -1) => void
  stop: () => void
}

type Opts = {
  section: HTMLElement
  shell: HTMLElement
  track: HTMLElement
  controls: HTMLElement | null
  onProgress: (progress: number, visibleShare: number) => void
  signal?: AbortSignal
}

export const MOBILE_TOURS_MQ = '(max-width: 767px) and (prefers-reduced-motion: no-preference)'

/** Scroll distance for one card step (transition + hold), as a share of the viewport height. */
const STEP_VH = 0.8
/** Timeline layout of one step (1 unit): hold, front card leaves, next card comes forward, hold. */
const EXIT_AT = 0.35
const EXIT_LEN = 0.35
const ADVANCE_LEN = 0.25 // ends at 0.95; the card then holds until the next step's EXIT_AT
/** Extra hold on the last card before the pin releases (units). */
const FINAL_HOLD = 0.6
/** How the cards behind the front one sit: depth 1 and 2 peek out below it; deeper ones are hidden. */
const depthState = (d: number) =>
  d <= 0
    ? { scale: 1, y: 0, opacity: 1 }
    : d === 1
      ? { scale: 0.94, y: 18, opacity: 1 }
      : d === 2
        ? { scale: 0.88, y: 34, opacity: 0.85 }
        : { scale: 0.88, y: 34, opacity: 0 }

export async function startMobileTours(o: Opts): Promise<MobileToursHandle | null> {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
  gsap.registerPlugin(ScrollTrigger)
  if (o.signal?.aborted) return null

  const { section, shell, track, controls, onProgress } = o
  let st: ScrollTrigger | undefined
  let steps = 0
  let total = 1
  /** Timeline times at which a card rests fully in front (first card, then each following card). */
  let rests: number[] = [0, 1]
  const nearest = (t: number) => rests.reduce((b, r, k) => (Math.abs(r - t) < Math.abs(rests[b] - t) ? k : b), 0)
  const scrollFor = (t: number) => (st ? st.start + (t / total) * (st.end - st.start) : 0)

  const header = () => document.querySelector('.hdr')?.getBoundingClientRect().bottom ?? 0
  /** Offset inside the section where pinning starts: stack + controls centred below the header. */
  const pinOffset = () => {
    const sTop = section.getBoundingClientRect().top
    const top = shell.getBoundingClientRect().top - sTop
    const bottom = (controls ?? shell).getBoundingClientRect().bottom - sTop
    const free = window.innerHeight - header()
    return Math.max(0, top + (bottom - top) / 2 - (header() + free / 2))
  }

  const mm = gsap.matchMedia()
  mm.add(MOBILE_TOURS_MQ, () => {
    const cards = gsap.utils.toArray<HTMLElement>(track.querySelectorAll('.tc-card'))
    if (cards.length < 2) return
    steps = cards.length - 1
    total = steps + FINAL_HOLD
    // The last rest sits inside the final hold, so a fast movement stops on the last card and only the
    // next movement scrolls on through the rest of the hold and out of the pin.
    rests = [0, ...Array.from({ length: steps }, (_, k) => k + 1 + 0.15)]
    /** Rest the visitor last stopped at; a fast movement may only reach the neighbouring rest. */
    section.classList.add('is-mscroll')
    track.scrollLeft = 0
    track.querySelectorAll('img').forEach((img) => {
      img.loading = 'eager'
    })

    // Stack order: first card in front.
    cards.forEach((card, i) => gsap.set(card, { zIndex: cards.length - i, transformOrigin: '50% 100%', ...depthState(i) }))

    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut', duration: 1 },
      scrollTrigger: {
        trigger: section,
        start: () => `top+=${pinOffset()} top`,
        end: () => `+=${Math.round(total * window.innerHeight * STEP_VH)}`,
        pin: true,
        anticipatePin: 1,
        scrub: 0.4, // light smoothing of touch input, no long inertia
        // Always come to rest with a card fully in front, never half-way through a move.
        snap: { snapTo: (v: number) => rests[nearest(v * total)] / total, duration: { min: 0.25, max: 0.5 }, delay: 0.08, ease: 'power2.out', inertia: false },
        // No invalidateOnRefresh here: every tween below has fixed from/to values, so a refresh (resize,
        // late image/font load) must not re-record them from the cards' current, half-moved state.
        // The start/end functions above are re-evaluated on every refresh anyway.
        refreshPriority: 1, // same slot as the desktop pin, which is inactive on phones
        onUpdate: (self) => onProgress(self.progress, 1 / cards.length),
        onRefresh: (self) => onProgress(self.progress, 1 / cards.length),
      },
    })

    // Step i (one unit of the timeline): card i leaves to the right, then the cards behind it move up
    // one place. Steps follow each other without overlap.
    // Explicit start and end values (fromTo) for every move, so each step always plays between the same
    // two states in both directions, whatever state the cards were in when the page was re-measured.
    for (let i = 0; i < steps; i++) {
      tl.fromTo(
        cards[i],
        { xPercent: 0, rotation: 0, ...depthState(0) },
        { xPercent: 118, rotation: 7, opacity: 0, duration: EXIT_LEN, immediateRender: false },
        i + EXIT_AT,
      )
      for (let j = i + 1; j < Math.min(cards.length, i + 4); j++) {
        tl.fromTo(
          cards[j],
          { ...depthState(j - i) },
          { ...depthState(j - i - 1), duration: ADVANCE_LEN, ease: 'power2.out', immediateRender: false },
          i + EXIT_AT + EXIT_LEN,
        )
      }
    }
    // The last card stays in front for a moment before the pin releases.
    tl.to({}, { duration: FINAL_HOLD }, steps)
    st = tl.scrollTrigger

    // The heading would sit half under the floating header while pinned; fade it out just before.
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
            start: () => `top+=${Math.max(0, pinOffset() - 120)} top`,
            end: () => `top+=${pinOffset()} top`,
            scrub: true,
            invalidateOnRefresh: true,
            refreshPriority: 1,
          },
        },
      )
    }

    return () => {
      // gsap.matchMedia reverts every tween and set made above (positions, z-index, the pin).
      section.style.removeProperty('--tours-head')
      section.classList.remove('is-mscroll')
      st = undefined
      steps = 0
    }
  })

  const refresh = () => ScrollTrigger.refresh()
  if (document.readyState !== 'complete') window.addEventListener('load', refresh, { once: true })
  ScrollTrigger.refresh()

  return {
    step: (dir) => {
      if (!st || !steps) {
        const card = track.querySelector<HTMLElement>('.tc-card')
        track.scrollBy({ left: dir * (card?.offsetWidth ?? track.clientWidth * 0.8), behavior: 'smooth' })
        return
      }
      const i = Math.min(rests.length - 1, Math.max(0, nearest(st.progress * total) + dir))
      window.scrollTo({ top: scrollFor(rests[i]), behavior: 'smooth' })
    },
    stop: () => {
      window.removeEventListener('load', refresh)
      mm.revert()
    },
  }
}
