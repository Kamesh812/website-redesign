/**
 * Hero motion (Phase 2). Motion only: the hero's markup, text, video and buttons are unchanged.
 *
 * - revealCopy(): the active slide's headline rises in line by line from behind a mask, then the
 *   subtitle and the buttons follow. Used on first load and on every slide change.
 * - startPointerDepth(): on desktop with a mouse, the media and the text drift a few pixels apart
 *   as the pointer moves, for a sense of depth. Clicks and focus are unaffected.
 *
 * Uses the browser's Web Animations API, so no library is added to the first page load.
 * Callers skip all of this when the visitor prefers reduced motion.
 */

const EASE_OUT = 'cubic-bezier(0.16, 1, 0.3, 1)' // expo-like ease out: fast start, long soft landing

type Split = { lines: HTMLElement[]; revert: () => void }

/** Wraps the element's words into masked lines, measured as currently laid out. */
function splitLines(el: HTMLElement): Split | null {
  const original = el.textContent ?? ''
  const words = original.trim().split(/\s+/)
  if (!words.length || !original.trim()) return null

  // 1. Measure: one inline span per word, grouped by the line each one lands on.
  el.textContent = ''
  const spans = words.map((w, n) => {
    const s = document.createElement('span')
    s.textContent = w
    el.append(s)
    if (n < words.length - 1) el.append(' ')
    return s
  })
  const lines: string[][] = []
  let top = Number.NaN
  for (const s of spans) {
    if (s.offsetTop !== top) {
      lines.push([])
      top = s.offsetTop
    }
    lines[lines.length - 1].push(s.textContent ?? '')
  }

  // 2. Rebuild as masked lines (the outer span clips, the inner one moves).
  el.textContent = ''
  const inners = lines.map((ws) => {
    const mask = document.createElement('span')
    mask.className = 'hl-mask'
    const inner = document.createElement('span')
    inner.className = 'hl-line'
    inner.textContent = ws.join(' ')
    mask.append(inner)
    el.append(mask)
    return inner
  })
  return {
    lines: inners,
    revert: () => {
      el.textContent = original
    },
  }
}

let current: { cancel: () => void } | null = null

/** Animates one slide's copy in. `intro` = first page load. */
export async function revealCopy(copy: HTMLElement, intro: boolean) {
  current?.cancel()
  // A page opened in a background tab gets no entrance: browsers pause animations there, and the
  // text should simply be in place when the visitor switches to it.
  if (document.hidden) {
    document.documentElement.classList.remove('hero-intro')
    return
  }
  // Measure lines with the real headline font, or the line breaks would shift once it loads.
  if (intro && document.fonts && document.fonts.status !== 'loaded') {
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 700))])
  }
  const title = copy.querySelector<HTMLElement>('.hero-title')
  const text = copy.querySelector<HTMLElement>('.hero-text')
  const actions = copy.querySelector<HTMLElement>('.hero-actions')
  const anims: Animation[] = []
  const t0 = intro ? 40 : 380 // on a slide change, wait for the outgoing text to clear

  const split = title ? splitLines(title) : null
  split?.lines.forEach((line, n) => {
    anims.push(
      line.animate([{ transform: 'translateY(125%)' }, { transform: 'translateY(0)' }], {
        duration: intro ? 1000 : 1150,
        delay: t0 + n * (intro ? 85 : 110),
        easing: EASE_OUT,
        fill: 'backwards',
      }),
    )
  })
  const lineCount = split?.lines.length ?? 1
  const after = t0 + lineCount * (intro ? 85 : 110)
  const rise = (el: HTMLElement | null, delay: number) => {
    if (!el) return
    anims.push(
      el.animate(
        [
          { opacity: 0, transform: 'translateY(16px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 950, delay, easing: EASE_OUT, fill: 'backwards' },
      ),
    )
  }
  rise(text, after + (intro ? 60 : 120))
  rise(actions, after + (intro ? 200 : 300))

  // The page-load safety class can go now: the animations above hold the start state themselves.
  document.documentElement.classList.remove('hero-intro')

  let done = false
  const finish = () => {
    if (done) return
    done = true
    split?.revert()
  }
  Promise.all(anims.map((a) => a.finished))
    .then(finish)
    .catch(() => undefined)
  // Safety net: if the browser is not drawing frames (window minimised, embedded or throttled),
  // jump to the end instead of leaving the text hidden.
  const end = Math.max(...anims.map((a) => Number(a.effect?.getComputedTiming().endTime ?? 0)), 0)
  const guard = window.setTimeout(() => {
    anims.forEach((a) => {
      if (a.playState !== 'finished') a.finish()
    })
  }, end + 1000)
  current = {
    cancel: () => {
      window.clearTimeout(guard)
      anims.forEach((a) => a.cancel())
      finish()
    },
  }
}

/** Gentle pointer-driven depth on desktop. Returns a cleanup function. */
export function startPointerDepth(section: HTMLElement): () => void {
  const media = section.querySelector<HTMLElement>('.hero-media')
  const copy = section.querySelector<HTMLElement>('.hero-copies')
  if (!media || !copy) return () => {}

  let tx = 0
  let ty = 0
  let x = 0
  let y = 0
  let raf = 0
  const apply = () => {
    x += (tx - x) * 0.06
    y += (ty - y) * 0.06
    media.style.transform = `translate3d(${(-x * 14).toFixed(2)}px, ${(-y * 10).toFixed(2)}px, 0) scale(1.04)`
    copy.style.transform = `translate3d(${(x * 8).toFixed(2)}px, ${(y * 5).toFixed(2)}px, 0)`
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(apply) : 0
  }
  const kick = () => {
    if (!raf) raf = requestAnimationFrame(apply)
  }
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const r = section.getBoundingClientRect()
    tx = (e.clientX - r.left) / r.width - 0.5
    ty = (e.clientY - r.top) / r.height - 0.5
    kick()
  }
  const onLeave = () => {
    tx = 0
    ty = 0
    kick()
  }
  media.style.transform = 'scale(1.04)'
  section.addEventListener('pointermove', onMove)
  section.addEventListener('pointerleave', onLeave)
  return () => {
    cancelAnimationFrame(raf)
    section.removeEventListener('pointermove', onMove)
    section.removeEventListener('pointerleave', onLeave)
    media.style.transform = ''
    copy.style.transform = ''
  }
}
