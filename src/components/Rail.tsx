import { useRef } from 'react'
import type { ReactNode } from 'react'

const Arrow = ({ dir }: { dir: 1 | -1 }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    {dir === 1 ? <path d="M5 12h14M13 6l6 6-6 6" /> : <path d="M19 12H5M11 6l-6 6 6 6" />}
  </svg>
)

/** Scroll-snap rail with previous / next buttons. Keyboard-scrollable. */
export function Rail({
  label,
  children,
  className = '',
  extra,
}: {
  label: string
  children: ReactNode
  className?: string
  /** Optional extra control shown before the arrows (e.g. a pause button). */
  extra?: ReactNode
}) {
  const ref = useRef<HTMLUListElement>(null)
  const go = (dir: 1 | -1) => {
    const el = ref.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' })
  }
  return (
    <div className={`rail-wrap ${className}`}>
      <ul className="rail" ref={ref} tabIndex={0} aria-label={label}>
        {children}
      </ul>
      <div className="rail-ctl">
        {extra}
        <button type="button" onClick={() => go(-1)} aria-label={`${label}: previous`}>
          <Arrow dir={-1} />
        </button>
        <button type="button" onClick={() => go(1)} aria-label={`${label}: next`}>
          <Arrow dir={1} />
        </button>
      </div>
    </div>
  )
}
