/**
 * Scroll-driven reveals with GSAP ScrollTrigger.
 *
 * Every block marked `data-reveal` in the components is revealed as it scrolls into view:
 * - blocks that enter together come in one after another (cards, list items);
 * - large headings rise in line by line from behind a mask (SplitText; the original markup is
 *   restored as soon as the animation ends, so text, links and screen readers are unaffected);
 * - small repeated items inside a block (month tabs, country chips, experience rows) follow in a
 *   short stagger.
 *
 * GSAP is loaded as a separate chunk after the page has rendered. If it cannot load, the original
 * IntersectionObserver reveal is used, and visitors who prefer reduced motion get no animation.
 */

const EASE = 'power3.out'

/** Children inside a revealed block that get their own short stagger. */
const STAGGER_CHILDREN = [
  '.months > *',
  '.chips > *',
  '.exp-list > li',
  '.tc-controls > *',
  '.sec-head > :not(h2):not(h1)',
  '.why-lead > :not(h2)',
  '.exps-lead > :not(h2)',
  '.cta-inner > :not(h2)',
].join(', ')

/** Headings that get the line-by-line mask reveal. */
const LINE_HEADINGS = 'h1.display, h2.display, .display'

export async function startScrollMotion(signal?: AbortSignal): Promise<() => void> {
  const [{ gsap }, { ScrollTrigger }, { SplitText }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
    import('gsap/SplitText'),
  ])
  gsap.registerPlugin(ScrollTrigger, SplitText)
  // Unmounted while GSAP was loading (e.g. React Strict Mode's dev-only double mount): do nothing.
  if (signal?.aborted) return () => {}

  const root = document.documentElement
  const blocks = gsap.utils.toArray<HTMLElement>('[data-reveal]')
  // From here on GSAP owns the reveal: the CSS transition would fight the tweens.
  root.classList.add('gsap-motion')

  const pinnedTours = window.matchMedia('(min-width: 768px)').matches // see motion/horizontalTours
  const parts = new WeakMap<Element, { headings: HTMLElement[]; children: HTMLElement[] }>()

  const ctx = gsap.context(() => {
    for (const block of blocks) {
      // Inside the pinned Featured tours section (desktop/tablet), fade only: a vertical slide or a
      // line split (which briefly changes the heading's height) could still be running when the pin
      // engages and move the cards vertically while they travel sideways.
      const fadeOnly = !!block.closest('.tours') && pinnedTours
      const headings = fadeOnly
        ? []
        : block.matches(LINE_HEADINGS)
          ? [block]
          : gsap.utils.toArray<HTMLElement>(block.querySelectorAll(LINE_HEADINGS))
      const children = gsap.utils.toArray<HTMLElement>(block.querySelectorAll(STAGGER_CHILDREN))
      gsap.set(block, { autoAlpha: 0, y: fadeOnly ? 0 : 34 })
      if (children.length) gsap.set(children, { autoAlpha: 0, y: fadeOnly ? 0 : 16 })
      parts.set(block, { headings, children })
    }

    ScrollTrigger.batch(blocks, {
      start: 'top 95%',
      once: true,
      onEnter: (batch) => {
        // Blocks the visitor jumped past (long scroll, menu or anchor link) appear at once, so the
        // section they land on is not kept waiting behind a long stagger.
        const all = batch as HTMLElement[]
        const passed = all.filter((el) => el.getBoundingClientRect().bottom <= 0)
        for (const el of passed) {
          const m = parts.get(el)
          gsap.set([el, ...(m?.children ?? [])], { clearProps: 'all' })
        }
        const els = all.filter((el) => !passed.includes(el))
        if (!els.length) return
        gsap.to(els, { autoAlpha: 1, y: 0, duration: 1.1, ease: EASE, stagger: { each: 0.12, amount: 0.5 }, overwrite: true, clearProps: 'all' })
        els.forEach((el, i) => {
          const m = parts.get(el)
          if (!m) return
          const delay = Math.min(i, 4) * 0.12
          for (const h of m.headings) {
            const split = SplitText.create(h, { type: 'lines', mask: 'lines', linesClass: 'mline' })
            gsap.from(split.lines, {
              yPercent: 108,
              duration: 1.15,
              ease: 'expo.out',
              stagger: 0.09,
              delay: delay + 0.05,
              onComplete: () => split.revert(),
            })
          }
          if (m.children.length) {
            gsap.to(m.children, {
              autoAlpha: 1,
              y: 0,
              duration: 0.8,
              ease: EASE,
              stagger: 0.05,
              delay: delay + 0.25,
              clearProps: 'all',
            })
          }
        })
      },
    })
  })

  // Images and fonts change the page height after load; keep trigger positions accurate.
  const refresh = () => ScrollTrigger.refresh()
  window.addEventListener('load', refresh, { once: true })
  document.fonts?.ready.then(refresh).catch(() => {})

  return () => {
    window.removeEventListener('load', refresh)
    ctx.revert()
    root.classList.remove('gsap-motion')
  }
}
