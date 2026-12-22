import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { WHEN_WHERE_HEADING, site } from '../data/content'
import { dims } from '../data/images'
import { DEFAULT_MONTH, MONTHS, WHEN_WHERE, type TravelTour } from '../data/travel'
import { useMedia } from '../hooks/useMedia'
import type { WhenPinHandle } from '../motion/whenPin'
import { MobileSeasons } from './MobileSeasons'

/** Cards rendered on each side of the front card (the third one sits fully faded at the edge). */
const SIDE = 3
/** How many cards one pass of the pinned scroll turns through (fixed pin length, see motion/whenPin). */
export const PIN_STEPS = 7
/** Pinned scroll only where the whole section fits under the header and motion is welcome. */
const PIN_MQ =
  '(min-width: 960px) and (min-height: 640px) and (prefers-reduced-motion: no-preference), ' +
  '(min-width: 768px) and (max-width: 959px) and (min-height: 900px) and (prefers-reduced-motion: no-preference)'

// Card pose by distance from the front card (0 = front), measured from the reference carousel.
// x: % of the card's width from centre; y: px down; z: px depth; ry: degrees turned; s: scale; o: opacity.
const POSE = [
  { x: 0, y: 0, z: 60, ry: 0, s: 1.06, o: 1 },
  { x: 46, y: 10, z: -75, ry: 22, s: 0.84, o: 0.72 },
  { x: 72, y: 20, z: -165, ry: 34, s: 0.68, o: 0.34 },
  { x: 108, y: 30, z: -260, ry: 51, s: 0.54, o: 0 },
]
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Transform for a card `d` places from the front (fractional while the carousel turns). */
function pose(d: number) {
  const a = Math.min(Math.abs(d), SIDE)
  const i = Math.min(Math.floor(a), SIDE - 1)
  const t = a - i
  const p = POSE[i]
  const q = POSE[i + 1]
  const sign = d < 0 ? -1 : 1
  const x = lerp(p.x, q.x, t) * sign
  return {
    transform: `translate3d(calc(-50% + ${x.toFixed(2)}%), calc(-50% + ${lerp(p.y, q.y, t).toFixed(1)}px), ${lerp(p.z, q.z, t).toFixed(1)}px) rotateY(${(-sign * lerp(p.ry, q.ry, t)).toFixed(2)}deg) scale(${lerp(p.s, q.s, t).toFixed(3)})`,
    opacity: lerp(p.o, q.o, t),
    zIndex: 30 - Math.round(a * 8),
  }
}

/** Shortest signed distance from `pos` to card `i` on a loop of `n` cards. */
function dist(i: number, pos: number, n: number) {
  let d = (((i - pos) % n) + n) % n
  if (d > n / 2) d -= n
  return d
}

// Country of each tour, for the card tag (a tour belongs to the same country in every month).
const COUNTRY = new Map<string, string>()
for (const m of WHEN_WHERE) for (const c of m.countries) for (const t of c.tours) COUNTRY.set(t.slug, c.name)

/** Phones with motion allowed get the full-screen month sequence; everything else the carousel below. */
const MOBILE_MQ = '(max-width: 767px) and (prefers-reduced-motion: no-preference)'

export function WhenWhere() {
  const mobile = useMedia(MOBILE_MQ)
  // Each version sits in its own host element, keyed by mode: when the viewport crosses the breakpoint,
  // React removes the whole host (with any GSAP pin wrapper inside it) instead of a pinned section whose
  // parent GSAP has changed. display: contents keeps the layout identical.
  return (
    <div key={mobile ? 'mobile' : 'desktop'} style={{ display: 'contents' }}>
      {mobile ? <MobileSeasons /> : <WhenWhereDesktop />}
    </div>
  )
}

function WhenWhereDesktop() {
  const [month, setMonth] = useState(DEFAULT_MONTH)
  const [country, setCountry] = useState<string | null>(null)
  const data = WHEN_WHERE[month]
  const tours: TravelTour[] = useMemo(
    () => (country === null ? data.all : (data.countries.find((c) => c.name === country)?.tours ?? [])),
    [data, country],
  )
  const n = tours.length

  const pinnable = useMedia(PIN_MQ)
  const reduce = useMedia('(prefers-reduced-motion: reduce)')

  // Carousel position = cards turned by the visitor (arrows, clicks, swipe) + cards turned by the
  // pinned scroll. Kept in refs and applied straight to the DOM, so scrolling never re-renders.
  const manual = useRef(0)
  const scroll = useRef(0) // 0..1 progress of the pinned scroll
  const [front, setFront] = useState(0) // integer front card, for captions, counter and the card window
  const stage = useRef<HTMLDivElement>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const pin = useRef<WhenPinHandle | null>(null)

  const steps = Math.min(PIN_STEPS, Math.max(n - 1, 0))
  // The pin always lasts PIN_STEPS cards; with fewer tours it turns through them, then holds.
  const scrolled = useCallback(() => Math.min(steps, scroll.current * PIN_STEPS), [steps])
  const position = useCallback(() => manual.current + scrolled(), [scrolled])

  const apply = useCallback(() => {
    const el = stage.current
    if (!el || n === 0) return
    const pos = position()
    for (const card of el.querySelectorAll<HTMLElement>('[data-i]')) {
      const d = dist(Number(card.dataset.i), pos, n)
      const p = pose(d)
      card.style.transform = p.transform
      card.style.opacity = String(p.opacity)
      card.style.zIndex = String(p.zIndex)
      card.style.pointerEvents = Math.abs(d) < 2.5 ? 'auto' : 'none'
    }
    const f = (((Math.round(pos) % n) + n) % n) | 0
    setFront((cur) => (cur === f ? cur : f))
    const bar = sectionRef.current?.querySelector<HTMLElement>('.ww-progress > i')
    if (bar) bar.style.transform = `scaleX(${n > 1 ? ((((pos % n) + n) % n) / (n - 1)).toFixed(4) : 1})`
  }, [n, position])

  // New month or country: start again from the first tour.
  useLayoutEffect(() => {
    manual.current = -Math.round(scrolled())
    apply()
  }, [tours, scrolled, apply])

  // Re-apply poses after every render (the window of rendered cards follows the front card).
  useLayoutEffect(() => apply())

  // Pinned, scroll-driven turning (desktop and tablet). The handle reads the latest callback.
  const onProgress = useRef<(p: number) => void>(() => {})
  useLayoutEffect(() => {
    onProgress.current = (p) => {
      scroll.current = p
      apply()
    }
  })
  useEffect(() => {
    const sec = sectionRef.current
    if (!sec || !pinnable) return
    let cancelled = false
    import('../motion/whenPin')
      .then((m) => m.startWhenPin({ section: sec, steps: PIN_STEPS, onProgress: (p) => onProgress.current(p) }))
      .then((h) => {
        if (cancelled) h.stop()
        else pin.current = h
      })
    return () => {
      cancelled = true
      pin.current?.stop()
      pin.current = null
      scroll.current = 0
    }
  }, [pinnable])

  // Arrow, click and swipe turns glide to the next card; reduced motion jumps straight there.
  const anim = useRef(0)
  const turn = (by: number) => {
    if (n < 2) return
    cancelAnimationFrame(anim.current)
    const from = manual.current
    const to = Math.round(from) + by
    if (reduce) {
      manual.current = to
      return apply()
    }
    const t0 = performance.now()
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / 650)
      manual.current = from + (to - from) * (1 - Math.pow(1 - k, 3))
      apply()
      if (k < 1) anim.current = requestAnimationFrame(tick)
    }
    anim.current = requestAnimationFrame(tick)
  }
  useEffect(() => () => cancelAnimationFrame(anim.current), [])
  const goTo = (i: number) => turn(dist(i, position(), n))

  // Swipe on touch screens (no pinned scroll there).
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const onDown = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') swipe.current = { x: e.clientX, y: e.clientY }
  }
  const onUp = (e: PointerEvent) => {
    const s = swipe.current
    swipe.current = null
    if (!s) return
    const dx = e.clientX - s.x
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y)) turn(dx < 0 ? 1 : -1)
  }

  // Only the cards near the front are rendered (a month can list well over 100 tours).
  const visible: number[] = []
  if (n <= 2 * SIDE + 3) for (let i = 0; i < n; i++) visible.push(i)
  else for (let k = -(SIDE + 1); k <= SIDE + 1; k++) visible.push((((front + k) % n) + n) % n)
  const cur = tours[front]

  return (
    <section
      ref={sectionRef}
      className={['section when ww', pinnable && 'ww-pinned', reduce && 'ww-still'].filter(Boolean).join(' ')}
      id="when-where"
      aria-labelledby="when-h"
    >
      <div className="wrap ww-grid">
        <div className="ww-copy">
          <h2 id="when-h" className="display" data-reveal>
            {WHEN_WHERE_HEADING}
          </h2>

          <div className="months ww-months" role="tablist" aria-label="Month of travel" data-reveal>
            {MONTHS.map((m, i) => (
              <button
                key={m}
                type="button"
                role="tab"
                id={`tab-${m}`}
                aria-selected={month === i}
                aria-controls="when-panel"
                className={month === i ? 'is-on' : ''}
                onClick={() => {
                  setMonth(i)
                  setCountry(null)
                }}
              >
                <span className="m-name">{m}</span>
                <span className="m-count">{WHEN_WHERE[i].places} Places</span>
              </button>
            ))}
          </div>

          {data.countries.length > 0 && (
            <div className="chips ww-chips" role="group" aria-label="Filter by country" data-reveal>
              <button type="button" aria-pressed={country === null} className={country === null ? 'is-on' : ''} onClick={() => setCountry(null)}>
                All - {data.places}
              </button>
              {data.countries.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  aria-pressed={country === c.name}
                  className={country === c.name ? 'is-on' : ''}
                  onClick={() => setCountry(c.name)}
                >
                  {c.name} - {c.count}
                </button>
              ))}
            </div>
          )}

          {n > 0 && (
            <div className="ww-ctl" data-reveal>
              <p className="ww-count" aria-live="polite">
                <span className="ww-num">
                  {String(front + 1).padStart(2, '0')} <i>/ {String(n).padStart(2, '0')}</i>
                </span>
                <span className="ww-now">{cur?.title}</span>
              </p>
              <div className="ww-progress" aria-hidden="true">
                <i />
              </div>
              <div className="ww-btns">
                <button type="button" onClick={() => turn(-1)} disabled={n < 2} aria-label="Previous tour">
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                </button>
                <button type="button" onClick={() => turn(1)} disabled={n < 2} aria-label="Next tour">
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </button>
              </div>
            </div>
          )}
        </div>

        <div
          id="when-panel"
          className="ww-stage-wrap"
          role="tabpanel"
          aria-labelledby={`tab-${MONTHS[month]}`}
          data-reveal
        >
          {n === 0 ? (
            <p className="empty">No Tour Found!</p>
          ) : (
            <div
              className="ww-stage"
              ref={stage}
              role="region"
              aria-roledescription="carousel"
              aria-label={`Tours for ${MONTHS[month]}${country ? `, ${country}` : ''}`}
              onPointerDown={onDown}
              onPointerUp={onUp}
              onPointerCancel={() => (swipe.current = null)}
            >
              {visible.map((i) => {
                const t = tours[i]
                const isFront = i === front
                const tag = COUNTRY.get(t.slug)
                const body = (
                  <>
                    <img src={t.image} alt="" loading={Math.abs(dist(i, front, n)) <= 1 ? 'eager' : 'lazy'} decoding="async" draggable={false} {...dims(t.image)} />
                    <span className="ww-scrim" aria-hidden="true" />
                    <span className="ww-cap">
                      {tag && <span className="ww-tag">{tag}</span>}
                      <span className="ww-title">{t.title}</span>
                    </span>
                  </>
                )
                return isFront ? (
                  <a key={t.slug} data-i={i} className="ww-card is-front" href={site(`/tours/${t.slug}`)} aria-label={`${t.title}${tag ? `, ${tag}` : ''}`}>
                    {body}
                  </a>
                ) : (
                  <button key={t.slug} data-i={i} type="button" className="ww-card" tabIndex={-1} aria-label={`Show ${t.title}`} onClick={() => goTo(i)}>
                    {body}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
