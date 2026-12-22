/**
 * Automatic, continuous right-to-left movement for a native horizontal rail ("When & Where").
 *
 * The rail stays a normal scroll container, so touch swiping, the arrow buttons and keyboard
 * scrolling keep working; this only advances its scroll position slowly. The rail holds a second,
 * hidden copy of the cards (rendered by the component), so when the position passes one full set it
 * steps back by exactly that width: the view is identical, there is no visible reset.
 *
 * Motion eases to a stop and back while the mouse is over the rail, a card has keyboard focus, after
 * any touch, swipe or arrow use (a short rest), when the section is off screen and when the browser
 * tab is hidden. The component skips this entirely for visitors who prefer reduced motion.
 */

const SPEED_DESKTOP = 38 // px/s
const SPEED_TABLET = 30
const SPEED_PHONE = 22
const EASE_MS = 320 // how quickly speed eases to its new value
const REST_AFTER_MANUAL_MS = 2500

export function startAutoMarquee(wrap: HTMLElement, rail: HTMLElement, firstClone: HTMLElement): () => void {
  let period = 0 // width of one full set of cards including the gap = where the copy starts
  const measure = () => {
    // Sub-pixel exact (card widths use vw), so the step back lands on the identical picture.
    const first = rail.firstElementChild as HTMLElement | null
    period = first ? firstClone.getBoundingClientRect().left - first.getBoundingClientRect().left : 0
  }
  measure()

  const speedFor = () =>
    window.matchMedia('(max-width: 767px)').matches
      ? SPEED_PHONE
      : window.matchMedia('(max-width: 1023px)').matches
        ? SPEED_TABLET
        : SPEED_DESKTOP

  let pos = rail.scrollLeft
  let lastSet = rail.scrollLeft
  let v = 0
  let raf = 0
  let prev = 0
  const canHover = window.matchMedia('(hover: hover)')
  let focus = false
  let visible = false
  let restUntil = 0
  let speed = speedFor()

  wrap.classList.add('is-auto') // native snap would fight the slow continuous movement

  // :hover is read live, so it stays right however the page scrolled under a still pointer.
  const hovered = () => canHover.matches && wrap.matches(':hover')
  const wants = (now: number) => visible && !document.hidden && !focus && now >= restUntil && !hovered()

  const frame = (now: number) => {
    raf = 0
    const dt = prev ? Math.min(64, now - prev) : 16.7
    prev = now
    const target = wants(now) ? speed : 0
    v += (target - v) * (1 - Math.exp(-dt / EASE_MS))
    if (period > 0 && Math.abs(v) > 0.01) {
      pos += (v * dt) / 1000
      if (pos >= period) pos -= period // the copy looks the same: invisible step back
      rail.scrollLeft = pos
      lastSet = rail.scrollLeft
    }
    // Keep checking while the section is on screen; nothing is written while paused.
    raf = requestAnimationFrame(frame)
  }
  const wake = () => {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame)
  }

  // Someone else moved the rail (swipe, arrow button, keyboard): follow them and rest briefly.
  const onScroll = () => {
    if (Math.abs(rail.scrollLeft - lastSet) > 1.5) {
      pos = rail.scrollLeft
      lastSet = rail.scrollLeft
      if (period > 0 && pos >= period) pos -= period
      restUntil = performance.now() + REST_AFTER_MANUAL_MS
      setTimeout(wake, REST_AFTER_MANUAL_MS + 20)
    }
  }
  const onDown = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') {
      restUntil = performance.now() + REST_AFTER_MANUAL_MS
      setTimeout(wake, REST_AFTER_MANUAL_MS + 20)
    }
  }
  const onFocusIn = () => {
    focus = true
  }
  const onFocusOut = (e: FocusEvent) => {
    if (!wrap.contains(e.relatedTarget as Node | null)) focus = false
  }
  const onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(raf)
      raf = 0
      prev = 0
      v = 0
    } else wake()
  }
  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting
      if (visible) wake()
      else {
        cancelAnimationFrame(raf)
        raf = 0
        prev = 0
        v = 0
      }
    },
    { threshold: 0.05 },
  )
  const ro = new ResizeObserver(() => {
    measure()
    speed = speedFor()
  })

  rail.addEventListener('scroll', onScroll, { passive: true })
  wrap.addEventListener('pointerdown', onDown, { passive: true })
  wrap.addEventListener('focusin', onFocusIn)
  wrap.addEventListener('focusout', onFocusOut)
  document.addEventListener('visibilitychange', onVisibility)
  io.observe(wrap)
  ro.observe(rail)

  return () => {
    cancelAnimationFrame(raf)
    io.disconnect()
    ro.disconnect()
    rail.removeEventListener('scroll', onScroll)
    wrap.removeEventListener('pointerdown', onDown)
    wrap.removeEventListener('focusin', onFocusIn)
    wrap.removeEventListener('focusout', onFocusOut)
    document.removeEventListener('visibilitychange', onVisibility)
    wrap.classList.remove('is-auto')
  }
}
