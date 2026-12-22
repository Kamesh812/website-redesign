import { useEffect, useRef } from 'react'
import { WHEN_WHERE_HEADING, upload } from '../data/content'
import { dims } from '../data/images'
import { WHEN_WHERE } from '../data/travel'

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

// One photo per month, each of a destination that is in that month's own list in the When & Where data.
// The photos are full-HD stills from the licensed Pexels clips of the hero reel
// (public/video/LICENCE-hero-montage.txt); the tour thumbnails (720x360) are too small for a full screen.
const PHOTO: { img: string; country: string; caption: string }[] = [
  { img: 'seasons/uae', country: 'United Arab Emirates', caption: 'Dubai, United Arab Emirates' },
  { img: 'seasons/thailand', country: 'Thailand', caption: 'Phi Phi Islands, Thailand' },
  { img: 'seasons/srilanka', country: 'Sri Lanka', caption: 'Nine Arches Bridge, Ella, Sri Lanka' },
  { img: 'seasons/maldives', country: 'Maldives', caption: 'Maldives' },
  { img: 'seasons/india', country: 'India', caption: 'Taj Mahal, Agra, India' },
  { img: 'seasons/kenya', country: 'Kenya', caption: 'Masai Mara, Kenya' },
  { img: 'seasons/india-b', country: 'India', caption: 'Taj Mahal, Agra, India' },
  { img: 'seasons/kenya-b', country: 'Kenya', caption: 'Masai Mara, Kenya' },
  { img: 'seasons/peru', country: 'Peru', caption: 'Machu Picchu, Peru' },
  { img: 'seasons/turkey', country: 'Turkey', caption: 'Cappadocia, Turkey' },
  { img: 'seasons/uae-b', country: 'United Arab Emirates', caption: 'Dubai, United Arab Emirates' },
  { img: 'seasons/maldives-b', country: 'Maldives', caption: 'Maldives' },
]

/**
 * When & Where to travel, phones only (motion/seasonsMobile.ts): a pinned, full-screen sequence of the
 * twelve months, January to December, driven by vertical scrolling. Each screen shows the month, its
 * number of places and destinations from the existing data, over a large destination photo.
 */
export function MobileSeasons() {
  const section = useRef<HTMLElement>(null)

  useEffect(() => {
    const sec = section.current
    if (!sec) return
    const ac = new AbortController()
    let stop: (() => void) | undefined
    import('../motion/seasonsMobile')
      .then((m) => m.startSeasonsMobile({ section: sec, signal: ac.signal }))
      .then((h) => {
        if (ac.signal.aborted) h?.stop()
        else stop = h?.stop
      })
      .catch(() => undefined)
    return () => {
      ac.abort()
      stop?.()
    }
  }, [])

  return (
    <section ref={section} className="section when wwm" id="when-where" aria-labelledby="when-h">
      <div className="wwm-stage">
        {WHEN_WHERE.map((m, i) => {
          const p = PHOTO[i]
          const src = upload(p.img)
          const others = m.countries.filter((c) => c.name !== p.country).slice(0, 5)
          const pictured = m.countries.find((c) => c.name === p.country)
          return (
            <article key={i} className="wwm-slide" data-month={i} aria-label={MONTH_NAMES[i]}>
              <div className="wwm-media">
                <img src={src} alt={p.caption} loading={i < 2 ? 'eager' : 'lazy'} decoding="async" {...dims(src)} />
              </div>
              <span className="wwm-shade" aria-hidden="true" />
              <div className="wwm-text">
                <p className="wwm-month">{MONTH_NAMES[i]}</p>
                <p className="wwm-places">
                  {m.places} places to travel{pictured ? ` · ${p.country} ${pictured.count}` : ''}
                </p>
                {others.length > 0 && (
                  <ul className="wwm-list">
                    {others.map((c) => (
                      <li key={c.name}>
                        {c.name} <span>{c.count}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="wwm-caption">{p.caption}</p>
              </div>
            </article>
          )
        })}
        <h2 id="when-h" className="display wwm-head">
          {WHEN_WHERE_HEADING}
        </h2>
        <div className="wwm-ticks" aria-hidden="true">
          {MONTH_NAMES.map((n) => (
            <i key={n} />
          ))}
        </div>
      </div>
    </section>
  )
}
