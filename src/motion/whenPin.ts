/**
 * When & Where: pinned, scroll-driven card carousel (components/WhenWhere.tsx).
 *
 * The section pins at the top of the viewport and the next `steps` cards turn past as the visitor
 * scrolls; the pin then releases and the page carries on. Scrolling back turns them the other way.
 * The pin length is fixed (`steps` x a step height), so changing month or country while pinned
 * never changes the page height or makes it jump. Scrubbed and snapped to whole cards.
 *
 * Only started where the whole section fits on screen and motion is allowed (see PIN_MQ).
 * Refreshes after the Featured tours pin above (refreshPriority 1) and before the reveals and the
 * Popular Articles stack below it (0 and -1), so every trigger further down accounts for this pin.
 */
export type WhenPinHandle = { stop: () => void }

export async function startWhenPin(opts: {
  section: HTMLElement
  steps: number
  onProgress: (p: number) => void
}): Promise<WhenPinHandle> {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
  gsap.registerPlugin(ScrollTrigger)
  const { section, steps, onProgress } = opts
  const stepPx = () => Math.round(Math.max(200, window.innerHeight * 0.3))
  const proxy = { p: 0 }

  const tween = gsap.to(proxy, {
    p: 1,
    ease: 'none',
    onUpdate: () => onProgress(proxy.p),
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: () => `+=${steps * stepPx()}`,
      pin: true,
      pinSpacing: true,
      anticipatePin: 1,
      scrub: 0.5,
      snap: { snapTo: 1 / steps, inertia: false, duration: { min: 0.2, max: 0.5 }, delay: 0.08, ease: 'power2.inOut' },
      invalidateOnRefresh: true,
      refreshPriority: 0.5,
    },
  })
  ScrollTrigger.refresh()

  return {
    stop: () => {
      tween.scrollTrigger?.kill(true)
      tween.kill()
      onProgress(0)
      ScrollTrigger.refresh()
    },
  }
}
