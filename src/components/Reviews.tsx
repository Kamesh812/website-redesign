import { useState } from 'react'
import { REVIEWS as R } from '../data/content'

// Where each reviewer travelled, in their own words from the review text (no destination is shown
// when the review does not name one).
const TRIP: Record<string, string> = {
  'drkrish ganesh': 'Kashmir',
  'Rajavel Kannaiyan': 'Vietnam',
  'Krishnamurthi Venkatesh': 'Rajasthan, Maharashtra & Tamil Nadu',
  'MK Sheila Sriram': 'Rajasthan',
  'Priyamvadha Krishnakumar': 'Jaipur & Udaipur',
  'malavika kulkarni': 'Delhi, Agra & Jaipur',
  'jayanthi rayappa': 'Sri Lanka',
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')

function Review({ name, text, rating, copy = false }: { name: string; text: string; rating: number; copy?: boolean }) {
  const [open, setOpen] = useState(false)
  const long = text.length > 230
  const trip = TRIP[name]
  return (
    <li className={`rv-card${open ? ' is-open' : ''}`}>
      <span className="rv-mark" aria-hidden="true">
        “
      </span>
      <span className="stars" role="img" aria-label={`${rating} out of 5 stars`}>
        {'★'.repeat(rating)}
        <span className="stars-off">{'★'.repeat(5 - rating)}</span>
      </span>
      {/* Long reviews open inside the card (it scrolls), so the card never changes size. */}
      <blockquote className={long && !open ? 'is-clamped' : ''} tabIndex={open ? 0 : undefined}>
        {text}
      </blockquote>
      {long && (
        <button type="button" className="more rv-more" aria-expanded={open} tabIndex={copy ? -1 : undefined} onClick={() => setOpen((v) => !v)}>
          {open ? 'Show less' : 'Read more'}
        </button>
      )}
      <footer className="rv-by">
        <span className="rv-avatar" aria-hidden="true">
          {initials(name)}
        </span>
        <span className="rv-who">
          <span className="rname">{name}</span>
          {trip && <span className="rv-trip">{trip}</span>}
        </span>
      </footer>
    </li>
  )
}

/**
 * Client reviews in one continuous row that drifts from right to left on its own (a CSS loop over two
 * identical copies of the list, so it wraps with no jump or gap). No ScrollTrigger and no pinning: the
 * page always scrolls normally. The row pauses while hovered, while a card has keyboard focus and while
 * a review is open ("Read more"). Reduced motion: no movement, the row scrolls sideways by hand.
 * The second copy is hidden from screen readers and keyboard (it only completes the loop visually).
 */
export function Reviews() {
  return (
    <section className="section revs rv" aria-labelledby="rev-h">
      <div className="wrap rv-head" data-reveal>
        <p className="verified">{R.verified}</p>
        <h2 id="rev-h" className="display">
          {/* Phones show the mock-up's heading; desktop keeps the original (CSS picks one). */}
          <span className="rv-h-desk">{R.heading}</span>
          <span className="rv-h-mob">
            Our Happy Travelers
            <br />
            What Our Clients Say
          </span>
        </h2>
      </div>
      <div className="rv-rail rv-marquee" data-reveal>
        <div className="rv-loop">
          <ul className="rv-track" aria-label="Client reviews">
            {R.items.map((r) => (
              <Review key={r.name} {...r} />
            ))}
          </ul>
          <ul className="rv-track rv-copy" aria-hidden="true">
            {R.items.map((r) => (
              <Review key={r.name} {...r} copy />
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
