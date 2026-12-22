import { useEffect, useRef, type CSSProperties } from 'react'
import { ARTICLES as A, site } from '../data/content'
import { dims } from '../data/images'

/** "Praxis Holidays - August 23, 2025" → author and date, shown in separate places on the card. */
const splitByline = (byline: string) => {
  const [author, ...rest] = byline.split(' - ')
  return { author: author.trim(), date: rest.join(' - ').trim() }
}

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Popular Articles: a stack of article cards. On larger screens with motion allowed, each card sticks
 * near the top of the viewport while the next one slides up over it, and the covered cards sink back
 * (see motion/articleStack.ts). Without JavaScript, or with reduced motion, it is a plain list.
 */
export function Articles() {
  const stack = useRef<HTMLDivElement>(null)
  const total = pad(A.items.length)

  useEffect(() => {
    const el = stack.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let stop: (() => void) | undefined
    let cancelled = false
    import('../motion/articleStack')
      .then((m) => m.startArticleStack(el))
      .then((s) => {
        if (cancelled) s()
        else stop = s
      })
      .catch(() => {}) // the stack still works as plain sticky cards without the depth effect
    return () => {
      cancelled = true
      stop?.()
    }
  }, [])

  return (
    <section className="section arts" id="articles" aria-labelledby="art-h">
      <div className="wrap">
        <div className="sec-head" data-reveal>
          <h2 id="art-h" className="display">
            {A.heading}
          </h2>
          <a className="btn btn-line" href={site(A.cta.href)}>
            {A.cta.label}
          </a>
        </div>
        <div data-reveal>
          <div className="astack" ref={stack}>
            {A.items.map((a, i) => {
              const { author, date } = splitByline(a.byline)
              const href = site(a.href)
              return (
                <div className="astack-slot" key={a.href} style={{ '--i': i } as CSSProperties}>
                  <article className="acard art" aria-labelledby={`art-${i}`}>
                    <a className="acard-media" href={href} tabIndex={-1} aria-hidden="true">
                      <img src={a.image} alt="" loading="lazy" decoding="async" {...dims(a.image)} />
                    </a>
                    <div className="acard-body">
                      <div>
                        <p className="acard-meta">
                          <span className="acard-cat">{a.category}</span>
                          {date && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{date}</span>
                            </>
                          )}
                          <span className="acard-count" aria-label={`Article ${i + 1} of ${A.items.length}`}>
                            {pad(i + 1)} / {total}
                          </span>
                        </p>
                        <h3 id={`art-${i}`} className="acard-title">
                          <a href={href}>{a.title}</a>
                        </h3>
                        <p className="acard-ex">{a.excerpt}</p>
                      </div>
                      <div className="acard-foot">
                        <span className="acard-by">By {author}</span>
                        <a className="acard-btn" href={href} aria-label={`${A.readMore}: ${a.title}`}>
                          {A.readMore}
                          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                            <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </a>
                      </div>
                    </div>
                    <span className="acard-dim" aria-hidden="true" />
                  </article>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
