/**
 * Popular Articles card stack (components/Articles.tsx).
 *
 * The cards are `position: sticky` in CSS, so each one stops a little below the previous one while
 * the next slides up over it. This module adds the depth: as later cards arrive, every covered card
 * sinks back (scales down, tilts away slightly, turns a few tenths of a degree and darkens), the
 * deeper the more. Each image also settles from a light zoom as its card rises into place.
 *
 * Everything is scrubbed to the scroll position, so it never runs on its own or out of sync.
 * Runs only when the stack is sticky (same media query as the CSS); reduced motion never loads it.
 * Triggers refresh after the Featured tours pin (refreshPriority) so its spacer is measured first.
 */

/** Must match the media query that makes `.astack-slot` sticky in index.css. */
const STICKY_MQ = '(min-height: 620px) and (prefers-reduced-motion: no-preference)'

export async function startArticleStack(stack: HTMLElement): Promise<() => void> {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
  gsap.registerPlugin(ScrollTrigger)

  const slots = gsap.utils.toArray<HTMLElement>(stack.querySelectorAll('.astack-slot'))
  const cards = slots.map((s) => s.querySelector<HTMLElement>('.acard'))
  const images = slots.map((s) => s.querySelector<HTMLElement>('.acard-media img'))
  const last = slots[slots.length - 1]
  if (!last) return () => {}

  const mm = gsap.matchMedia()
  mm.add(STICKY_MQ, () => {
    // Where the last card stops: by then the whole stack has settled.
    const lastStuck = () => `top ${parseFloat(getComputedStyle(last).top) || 0}px`

    cards.forEach((card, i) => {
      if (!card || i === slots.length - 1) return
      const depth = slots.length - 1 - i // how many cards will end up in front of this one
      gsap.fromTo(
        card,
        { scale: 1, rotationX: 0, rotation: 0, '--dim': 0 },
        {
          scale: 1 - 0.034 * depth,
          rotationX: -1.6,
          rotation: i % 2 ? -0.35 : 0.35,
          '--dim': Math.min(0.1 + 0.07 * depth, 0.3),
          transformPerspective: 1200,
          transformOrigin: '50% 0%',
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            trigger: slots[i + 1],
            start: 'top bottom',
            endTrigger: last,
            end: lastStuck,
            scrub: 0.5,
            invalidateOnRefresh: true,
            refreshPriority: -1,
          },
        },
      )
    })

    images.forEach((img, i) => {
      if (!img) return
      gsap.fromTo(
        img,
        { scale: 1.14, yPercent: -3 },
        {
          scale: 1,
          yPercent: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: slots[i],
            start: 'top bottom',
            end: () => `top ${parseFloat(getComputedStyle(slots[i]).top) || 0}px`,
            scrub: 0.6,
            invalidateOnRefresh: true,
            refreshPriority: -1,
          },
        },
      )
    })
  })

  // Images and fonts change the page height after load; keep the stack in step.
  ScrollTrigger.refresh()
  return () => mm.revert()
}
