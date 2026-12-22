import { useEffect, useRef, useState, type FormEvent } from 'react'
import { DESTINATION_MENU, EXPERIENCE_MENU, MAIN_LINKS, SITE, TOUR_MENU, FOOTER, site } from '../data/content'
import { dims } from '../data/images'

type MenuId = 'destinations' | 'tours' | 'experiences'
const MENUS: { id: MenuId; label: string }[] = [
  { id: 'destinations', label: 'Destinations' },
  { id: 'tours', label: 'Tours' },
  { id: 'experiences', label: 'Experiences' },
]

type Feature = { heading: string; name: string; region: string; href: string; image: string }
function FeatureCard({ f }: { f: Feature }) {
  return (
    <a className="mega-feature feature-chip" href={site(f.href)}>
      <img src={f.image} alt="" loading="lazy" decoding="async" {...dims(f.image)} />
      <span>
        <small>{f.heading}</small>
        <strong>{f.name}</strong>
        <em>{f.region}</em>
      </span>
    </a>
  )
}

function Panel({ id }: { id: MenuId }) {
  const [cont, setCont] = useState(0)
  if (id === 'destinations') {
    const m = DESTINATION_MENU
    const active = m.continents[cont]
    return (
      <div className="mega-grid mega-dest">
        <ul className="mega-continents" role="tablist" aria-label="Continents">
          {m.continents.map((c, i) => (
            <li key={c.label}>
              <a
                href={site(c.href)}
                className={i === cont ? 'is-active' : ''}
                onMouseEnter={() => setCont(i)}
                onFocus={() => setCont(i)}
              >
                {c.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="mega-countries">
          <ul>
            {active.countries.map((c) => (
              <li key={c.href}>
                <a href={site(c.href)}>{c.label}</a>
              </li>
            ))}
          </ul>
          {active.all && (
            <a className="mega-all" href={site(active.all.href)}>
              {active.all.label} →
            </a>
          )}
        </div>
        <FeatureCard f={m.featured} />
        <a className="mega-viewall" href={site(m.viewAll.href)}>
          {m.viewAll.label} →
        </a>
      </div>
    )
  }
  if (id === 'tours') {
    const m = TOUR_MENU
    return (
      <div className="mega-grid mega-tours">
        <div className="mega-groups">
          {m.groups.map((g) => (
            <div key={g.label}>
              <a className="mega-group-title" href={site(g.href)}>
                {g.label}
              </a>
              <ul>
                {g.tours.map((t) => (
                  <li key={t.href}>
                    <a href={site(t.href)}>{t.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <FeatureCard f={m.featured} />
        <a className="mega-viewall" href={site(m.viewAll.href)}>
          {m.viewAll.label} →
        </a>
      </div>
    )
  }
  const m = EXPERIENCE_MENU
  return (
    <div className="mega-grid mega-exp">
      <ul className="mega-exp-list">
        {m.items.map((i) => (
          <li key={i.href}>
            <a href={site(i.href)}>{i.label}</a>
          </li>
        ))}
      </ul>
      <FeatureCard f={m.featured} />
      <a className="mega-viewall" href={site(m.viewAll.href)}>
        {m.viewAll.label} →
      </a>
    </div>
  )
}

export function Header({ onEnquire }: { onEnquire: () => void }) {
  const [open, setOpen] = useState<MenuId | null>(null)
  const [mobile, setMobile] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const ref = useRef<HTMLElement>(null)
  // When hover has just opened a menu, the click that follows must not toggle it shut again.
  const hoverOpenedAt = useRef(0)
  const hoverOpen = (id: MenuId) => {
    if (open !== id) hoverOpenedAt.current = Date.now()
    setOpen(id)
  }
  const toggle = (id: MenuId) => {
    if (open === id && Date.now() - hoverOpenedAt.current < 600) return
    setOpen(open === id ? null : id)
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(null)
        setMobile(false)
      }
    }
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
    }
  }, [])

  useEffect(() => {
    document.body.style.overflow = mobile ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobile])

  // Search used to go to the original website. It now searches this page: the first tour, destination,
  // experience or article whose name matches is scrolled into view (else the tours section).
  const onSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const q = String(new FormData(e.currentTarget).get('s') ?? '').trim().toLowerCase()
    const names = document.querySelectorAll<HTMLElement>('main :is(.tc-title, .dest h3, .wcard span, .exp-list span, .art h3)')
    const hit = q ? [...names].find((n) => n.textContent?.toLowerCase().includes(q)) : undefined
    setOpen(null)
    setMobile(false)
    ;(hit ?? document.getElementById('tours'))?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const search = (
    <form className="hsearch" role="search" onSubmit={onSearch}>
      <label className="sr" htmlFor="hs-q">
        Search
      </label>
      <input id="hs-q" type="search" name="s" placeholder="Search" autoComplete="off" />
      <button type="submit" aria-label="Search">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4.5 4.5" />
        </svg>
      </button>
    </form>
  )

  return (
    <header
      id="top"
      className={`hdr ${scrolled ? 'is-scrolled' : ''}`}
      ref={ref}
      onMouseLeave={() => setOpen(null)}
      onClick={(e) => {
        // In-page links: close the menus so the section they point to is visible.
        if ((e.target as Element).closest('a[href^="#"]')) {
          setOpen(null)
          setMobile(false)
        }
      }}
    >
      <div className="hdr-bar">
        <a className="hdr-logo" href={site('/')} aria-label="Praxis Holidays home">
          {/* Dark-text logo (the white version sits on the dark footer). */}
          <img src={SITE.logoMobile} alt="Praxis Holidays" {...dims(SITE.logoMobile)} />
        </a>

        <nav className="hdr-nav" aria-label="Primary">
          <ul>
            {MENUS.map((m) => (
              <li key={m.id} onMouseEnter={() => hoverOpen(m.id)}>
                <button
                  type="button"
                  aria-expanded={open === m.id}
                  aria-controls={`mega-${m.id}`}
                  onClick={() => toggle(m.id)}
                >
                  {m.label}
                  <svg viewBox="0 0 10 6" width="9" height="6" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <path d="m1 1 4 4 4-4" />
                  </svg>
                </button>
              </li>
            ))}
            {MAIN_LINKS.map((l) => (
              <li key={l.href} onMouseEnter={() => setOpen(null)}>
                <a href={site(l.href)}>{l.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hdr-tools">
          {search}
          <button type="button" className="btn btn-dark hdr-cta" onClick={onEnquire}>
            {FOOTER.getInTouch}
          </button>
          <button
            type="button"
            className="burger"
            aria-label={mobile ? 'Close menu' : 'Open menu'}
            aria-expanded={mobile}
            aria-controls="mobile-menu"
            onClick={() => setMobile((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      {MENUS.map((m) => (
        <div key={m.id} id={`mega-${m.id}`} className={`mega ${open === m.id ? 'is-open' : ''}`} hidden={open !== m.id}>
          <Panel id={m.id} />
        </div>
      ))}

      <div id="mobile-menu" className={`mobile ${mobile ? 'is-open' : ''}`} hidden={!mobile}>
        {search}
        <details>
          <summary>Destinations</summary>
          {DESTINATION_MENU.continents.map((c) => (
            <details key={c.label} className="sub">
              <summary>{c.label}</summary>
              <ul>
                {c.countries.map((x) => (
                  <li key={x.href}>
                    <a href={site(x.href)}>{x.label}</a>
                  </li>
                ))}
                <li>
                  <a href={site(c.all?.href ?? c.href)}>{c.all?.label ?? `All ${c.label}`}</a>
                </li>
              </ul>
            </details>
          ))}
          <a className="m-all" href={site(DESTINATION_MENU.viewAll.href)}>
            {DESTINATION_MENU.viewAll.label}
          </a>
        </details>
        <details>
          <summary>Tours</summary>
          {TOUR_MENU.groups.map((g) => (
            <details key={g.label} className="sub">
              <summary>{g.label}</summary>
              <ul>
                {g.tours.map((t) => (
                  <li key={t.href}>
                    <a href={site(t.href)}>{t.label}</a>
                  </li>
                ))}
                <li>
                  <a href={site(g.href)}>{g.label}</a>
                </li>
              </ul>
            </details>
          ))}
          <a className="m-all" href={site(TOUR_MENU.viewAll.href)}>
            {TOUR_MENU.viewAll.label}
          </a>
        </details>
        <details>
          <summary>Experiences</summary>
          <ul>
            {EXPERIENCE_MENU.items.map((i) => (
              <li key={i.href}>
                <a href={site(i.href)}>{i.label}</a>
              </li>
            ))}
          </ul>
          <a className="m-all" href={site(EXPERIENCE_MENU.viewAll.href)}>
            {EXPERIENCE_MENU.viewAll.label}
          </a>
        </details>
        {MAIN_LINKS.map((l) => (
          <a key={l.href} className="m-link" href={site(l.href)}>
            {l.label}
          </a>
        ))}
        <button
          type="button"
          className="btn btn-dark"
          onClick={() => {
            setMobile(false)
            onEnquire()
          }}
        >
          {FOOTER.getInTouch}
        </button>
      </div>
    </header>
  )
}
