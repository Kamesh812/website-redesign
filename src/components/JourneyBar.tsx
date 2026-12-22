import { useState, type FormEvent } from 'react'
import { DESTINATION_MENU as D, EXPERIENCE_MENU as X, TOURS, site } from '../data/content'

// Options come from the site's own data: countries from the Destinations menu, styles from the
// Experiences menu, and the trip lengths the site's tours actually have.
const DURATIONS = Array.from(new Set(TOURS.map((t) => t.duration)))
  .filter(Boolean)
  .sort((a, b) => parseInt(a) - parseInt(b))

const Chevron = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 9l6 6 6-6" />
  </svg>
)

/**
 * Journey search bar at the bottom of the first screen (from the praxisholidays.vercel.app reference).
 * Part of the page flow (not fixed), so it scrolls away with the hero.
 * Search Journeys opens the site's matching page: the chosen country's destinations, otherwise the chosen
 * travel style's experience page, otherwise all tours. The site has no trip-length filter, so the chosen
 * length is not sent anywhere.
 */
export function JourneyBar() {
  const [where, setWhere] = useState('')
  const [style, setStyle] = useState('')
  const [length, setLength] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const href = site(where || style || '/tours/')
    if (href) window.location.href = href
  }

  return (
    <div className="jbar-wrap">
      <div className="wrap">
        <form className="jbar" onSubmit={submit} aria-label="Search journeys">
        <label className="jbar-field">
          <span className="jbar-label">Destination</span>
          <span className="jbar-value">
            <select value={where} onChange={(e) => setWhere(e.target.value)}>
              <option value="">Where to?</option>
              {D.continents.map((c) => (
                <optgroup key={c.label} label={c.label}>
                  {c.countries.map((k) => (
                    <option key={k.href} value={k.href}>
                      {k.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <Chevron />
          </span>
        </label>
        <label className="jbar-field">
          <span className="jbar-label">Travel style</span>
          <span className="jbar-value">
            <select value={style} onChange={(e) => setStyle(e.target.value)}>
              <option value="">Any style</option>
              {X.items.map((i) => (
                <option key={i.href} value={i.href}>
                  {i.label}
                </option>
              ))}
            </select>
            <Chevron />
          </span>
        </label>
        <label className="jbar-field">
          <span className="jbar-label">Trip length</span>
          <span className="jbar-value">
            <select value={length} onChange={(e) => setLength(e.target.value)}>
              <option value="">Any duration</option>
              {DURATIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <Chevron />
          </span>
        </label>
        <button type="submit" className="jbar-go">
          Search journeys
        </button>
        </form>
      </div>
    </div>
  )
}
