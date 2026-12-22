/**
 * Top destinations: mobile-only card row in the supplied phone mock-up layout (phones, below 768px).
 *
 * Mock-up: a large centre card (about 57% of the screen width, rounded corners, photo edge to edge,
 * title near the bottom), smaller cards peeking in on either side (title centred), and a row of dots
 * below with a pill for the current card. The section pins and vertical scrolling moves the row one
 * card to the left per step: the centre card holds, then the row slides while the next card grows
 * into the centre. After the last card the pin releases; scrolling up plays it back.
 *
 * Smoothness: the timeline follows the scroll position directly (scrub: true, no catch-up lag), all
 * animated properties are transforms/opacity (GPU-friendly, no layout work while scrolling), and the
 * scroll settles on the nearest whole card with a short snap.
 *
 * Separate from the desktop/tablet animation (motion/destScroll.ts, 768px and up, not touched). Each
 * runs in its own gsap.matchMedia context with mutually exclusive queries; crossing the breakpoint
 * reverts one completely and builds the other. Every move has explicit from/to values, so a refresh
 * recomputes them from the layout, never from a half-moved state.
 * Reduced motion: nothing is pinned; the normal swipeable row stays.
 */

export type DestStackHandle = { stop: () => void }

export const DEST_STACK_MQ = '(max-width: 767px) and (prefers-reduced-motion: no-preference)'

/** Scroll distance for one card step (hold + move), as a share of the viewport height. */
const STEP_VH = 0.6
const MOVE_AT = 0.25
const MOVE_LEN = 0.6
/** Extra hold on the last card before the pin releases (timeline units). */
const FINAL_HOLD = 0.4
/** Side cards are this much smaller than the centre card (scaled from their bottom edge). */
const SIDE_SCALE = 0.9

export async function startDestStackMobile(o: { section: HTMLElement; track: HTMLElement; signal?: AbortSignal }): Promise<DestStackHandle | null> {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
  gsap.registerPlugin(ScrollTrigger)
  if (o.signal?.aborted) return null
  const { section, track } = o

  const mm = gsap.matchMedia()
  mm.add(DEST_STACK_MQ, () => {
    const cards = gsap.utils.toArray<HTMLElement>(track.querySelectorAll('.tdx-card'))
    const dots = gsap.utils.toArray<HTMLElement>(section.querySelectorAll('.tdx-dots i'))
    if (cards.length < 2) return
    const steps = cards.length - 1
    const total = steps + FINAL_HOLD
    /** One card plus the gap, in exact (fractional) px from the live layout; offsetLeft is rounded and
     *  would let the row drift off-centre card by card. */
    const unit = () => parseFloat(getComputedStyle(cards[0]).width) + (parseFloat(getComputedStyle(track).columnGap) || 0)
    // Rest points: the first card, then each following card once it has fully arrived in the centre.
    const rests = [0, ...Array.from({ length: steps }, (_, k) => k + MOVE_AT + MOVE_LEN + 0.05)]
    const nearest = (t: number) => rests.reduce((b, r, k) => (Math.abs(r - t) < Math.abs(rests[b] - t) ? k : b), 0)

    section.classList.add('is-mstack')
    track.scrollLeft = 0
    track.querySelectorAll('img').forEach((img) => {
      img.loading = 'eager'
    })
    const title = (c: HTMLElement) => c.querySelector('h3')
    cards.forEach((c, i) => {
      gsap.set(c, { scale: i === 0 ? 1 : SIDE_SCALE, transformOrigin: '50% 100%' })
      gsap.set(title(c), { yPercent: -50, top: i === 0 ? '84%' : '50%' })
    })
    dots.forEach((d, i) => gsap.set(d, { scaleX: i === 0 ? 1 : 0.28, opacity: i === 0 ? 1 : 0.55 }))

    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => `+=${Math.round(total * window.innerHeight * STEP_VH)}`,
        pin: true,
        anticipatePin: 1,
        scrub: true, // follows the finger exactly: no catch-up lag
        snap: { snapTo: (v: number) => rests[nearest(v * total)] / total, duration: { min: 0.15, max: 0.35 }, delay: 0.04, ease: 'power1.out', inertia: false },
        invalidateOnRefresh: true, // safe: every move starts from a computed position, not the current one
        refreshPriority: 0.8, // same slot as the desktop pin, which is inactive on phones
      },
    })

    for (let i = 0; i < steps; i++) {
      const t0 = i + MOVE_AT
      const a = cards[i]
      const b = cards[i + 1]
      tl.fromTo(track, { x: () => -i * unit() }, { x: () => -(i + 1) * unit(), duration: MOVE_LEN, immediateRender: false }, t0)
      tl.fromTo(a, { scale: 1 }, { scale: SIDE_SCALE, duration: MOVE_LEN, immediateRender: false }, t0)
      tl.fromTo(b, { scale: SIDE_SCALE }, { scale: 1, duration: MOVE_LEN, immediateRender: false }, t0)
      // Titles: the centre card's sits near the bottom; side cards' are centred (as in the mock-up).
      tl.fromTo(title(a), { y: 0, autoAlpha: 1 }, { y: -12, autoAlpha: 0, duration: MOVE_LEN * 0.35, immediateRender: false }, t0)
      tl.set(title(a), { top: '50%', y: 0 }, t0 + MOVE_LEN * 0.35)
      tl.fromTo(title(a), { autoAlpha: 0 }, { autoAlpha: 1, duration: MOVE_LEN * 0.3, immediateRender: false }, t0 + MOVE_LEN * 0.4)
      tl.fromTo(title(b), { autoAlpha: 1 }, { autoAlpha: 0, duration: MOVE_LEN * 0.3, immediateRender: false }, t0)
      tl.set(title(b), { top: '84%', y: 12 }, t0 + MOVE_LEN * 0.32)
      tl.fromTo(title(b), { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: MOVE_LEN * 0.45, ease: 'power2.out', immediateRender: false }, t0 + MOVE_LEN * 0.5)
      if (dots[i] && dots[i + 1]) {
        tl.fromTo(dots[i], { scaleX: 1, opacity: 1 }, { scaleX: 0.28, opacity: 0.55, duration: MOVE_LEN, immediateRender: false }, t0)
        tl.fromTo(dots[i + 1], { scaleX: 0.28, opacity: 0.55 }, { scaleX: 1, opacity: 1, duration: MOVE_LEN, immediateRender: false }, t0)
      }
    }
    const lastEnd = steps - 1 + MOVE_AT + MOVE_LEN
    tl.to({}, { duration: total - lastEnd }, lastEnd)

    return () => {
      // gsap.matchMedia reverts every tween and set above (track, cards, titles, dots, the pin).
      section.classList.remove('is-mstack')
    }
  })

  const refresh = () => ScrollTrigger.refresh()
  if (document.readyState !== 'complete') window.addEventListener('load', refresh, { once: true })
  ScrollTrigger.refresh()

  return {
    stop: () => {
      window.removeEventListener('load', refresh)
      mm.revert()
    },
  }
}
