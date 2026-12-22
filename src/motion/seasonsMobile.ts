/**
 * When & Where to travel, phones only (components/MobileSeasons.tsx): pinned full-screen month sequence.
 *
 * The section pins for the length of the sequence and vertical scrolling drives one timeline in steps:
 * each month holds, then its photo eases out (slight drift up and scale) while the next month's photo
 * eases in from a slight zoom, and the month name and details move up and fade over to the next month's.
 * January to December, one month at a time, each finishing before the next begins; December holds a
 * moment, then the pin releases. Scrolling up plays it back.
 * - Fixed from/to values on every move (fromTo), so a refresh never re-records a half-finished state.
 * - The scroll always settles with one month fully in view (snap to the rest points).
 * The desktop/tablet When & Where (carousel and motion/whenPin.ts) is a different component and is not
 * touched; this one is only rendered below 768px with motion allowed.
 */

export type SeasonsHandle = { stop: () => void }

const STEP_VH = 0.7
const MOVE_AT = 0.3
const MOVE_LEN = 0.55
const FINAL_HOLD = 0.6

export async function startSeasonsMobile(o: { section: HTMLElement; signal?: AbortSignal }): Promise<SeasonsHandle | null> {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
  gsap.registerPlugin(ScrollTrigger)
  if (o.signal?.aborted) return null
  const { section } = o

  const ctx = gsap.context(() => {
    const slides = gsap.utils.toArray<HTMLElement>(section.querySelectorAll('.wwm-slide'))
    const ticks = gsap.utils.toArray<HTMLElement>(section.querySelectorAll('.wwm-ticks i'))
    if (slides.length < 2) return
    const steps = slides.length - 1
    const total = steps + FINAL_HOLD
    const rests = [0, ...Array.from({ length: steps }, (_, k) => k + MOVE_AT + MOVE_LEN + 0.1)]
    const nearest = (t: number) => rests.reduce((b, r, k) => (Math.abs(r - t) < Math.abs(rests[b] - t) ? k : b), 0)

    const img = (s: HTMLElement) => s.querySelector('.wwm-media img')
    const text = (s: HTMLElement) => s.querySelectorAll('.wwm-text > *')
    slides.forEach((s, i) => {
      gsap.set(s, { autoAlpha: i === 0 ? 1 : 0, zIndex: i === 0 ? 2 : 1 })
      gsap.set(img(s), { scale: i === 0 ? 1 : 1.08, yPercent: 0 })
      gsap.set(text(s), { y: i === 0 ? 0 : 28, autoAlpha: i === 0 ? 1 : 0 })
    })
    ticks.forEach((t, i) => gsap.set(t, { opacity: i === 0 ? 1 : 0.35, scaleX: i === 0 ? 1 : 0.5 }))
    section.querySelectorAll('img').forEach((im) => {
      im.loading = 'eager'
    })

    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => `+=${Math.round(total * window.innerHeight * STEP_VH)}`,
        pin: true,
        anticipatePin: 1,
        scrub: 0.4,
        snap: { snapTo: (v: number) => rests[nearest(v * total)] / total, duration: { min: 0.25, max: 0.5 }, delay: 0.08, ease: 'power2.out', inertia: false },
        refreshPriority: 0.5, // same slot as the desktop When & Where pin, which is not rendered on phones
      },
    })

    for (let i = 0; i < steps; i++) {
      const a = slides[i]
      const b = slides[i + 1]
      const t0 = i + MOVE_AT
      // Outgoing month: photo drifts up a little and eases out; its text moves up and fades.
      tl.fromTo(img(a), { scale: 1, yPercent: 0 }, { scale: 1.04, yPercent: -3, duration: MOVE_LEN, immediateRender: false }, t0)
      tl.fromTo(text(a), { y: 0, autoAlpha: 1 }, { y: -24, autoAlpha: 0, duration: MOVE_LEN * 0.55, stagger: 0.03, immediateRender: false }, t0)
      tl.fromTo(a, { autoAlpha: 1, zIndex: 2 }, { autoAlpha: 0, zIndex: 1, duration: MOVE_LEN, immediateRender: false }, t0)
      // Incoming month: photo settles from a slight zoom; text rises into place after it.
      tl.fromTo(b, { autoAlpha: 0, zIndex: 1 }, { autoAlpha: 1, zIndex: 2, duration: MOVE_LEN, immediateRender: false }, t0)
      tl.fromTo(img(b), { scale: 1.08, yPercent: 0 }, { scale: 1, yPercent: 0, duration: MOVE_LEN, ease: 'power2.out', immediateRender: false }, t0)
      tl.fromTo(text(b), { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: MOVE_LEN * 0.6, stagger: 0.04, ease: 'power2.out', immediateRender: false }, t0 + MOVE_LEN * 0.4)
      if (ticks[i] && ticks[i + 1]) {
        tl.fromTo(ticks[i], { opacity: 1, scaleX: 1 }, { opacity: 0.35, scaleX: 0.5, duration: MOVE_LEN, immediateRender: false }, t0)
        tl.fromTo(ticks[i + 1], { opacity: 0.35, scaleX: 0.5 }, { opacity: 1, scaleX: 1, duration: MOVE_LEN, immediateRender: false }, t0)
      }
    }
    const lastEnd = steps - 1 + MOVE_AT + MOVE_LEN
    tl.to({}, { duration: total - lastEnd }, lastEnd)

  }, section)

  const refresh = () => ScrollTrigger.refresh()
  if (document.readyState !== 'complete') window.addEventListener('load', refresh, { once: true })
  ScrollTrigger.refresh()

  return {
    stop: () => {
      window.removeEventListener('load', refresh)
      ctx.revert()
      ScrollTrigger.refresh()
    },
  }
}
