import { FOOTER as F, SITE, site } from '../data/content'
import { dims } from '../data/images'
import { SocialIcon } from './SocialIcon'

export function Footer({ onEnquire }: { onEnquire: () => void }) {
  return (
    <footer className="ftr">
      <div className="wrap ftr-grid">
        <div className="ftr-brand">
          <a className="ftr-logo" href={site('/')}>
            <img src={SITE.logo} alt="Praxis Holidays" loading="lazy" decoding="async" {...dims(SITE.logo)} />
          </a>
          {SITE.offices.map((o) => (
            <address key={o.place}>
              <strong>{o.name}</strong>
              <span>{o.place}</span>
              {o.href ? (
                <a href={o.href} target="_blank" rel="noopener noreferrer">
                  {o.address}
                </a>
              ) : (
                <span>{o.address}</span>
              )}
            </address>
          ))}
        </div>

        <nav aria-label={F.topDestination.heading}>
          <h2>{F.topDestination.heading}</h2>
          <ul>
            {F.topDestination.items.map((i) => (
              <li key={i.href}>
                <a href={site(i.href)}>{i.label}</a>
              </li>
            ))}
            <li>
              <a href={site(F.topDestination.viewAll.href)}>{F.topDestination.viewAll.label}</a>
            </li>
          </ul>
        </nav>

        <nav aria-label={F.useful.heading}>
          <h2>{F.useful.heading}</h2>
          <ul>
            {F.useful.items.map((i) => (
              <li key={i.href}>
                <a href={site(i.href)}>{i.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2>{F.reachUs}</h2>
          <ul>
            {SITE.phones.map((p) => (
              <li key={p.href}>
                <a href={p.href}>{p.label}</a>
              </li>
            ))}
            <li>
              <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            </li>
          </ul>
          <button type="button" className="btn btn-light" onClick={onEnquire}>
            {F.getInTouch}
          </button>
          <ul className="badges">
            {SITE.badges.map((b) => (
              <li key={b.href}>
                <a href={b.href} target="_blank" rel="noopener noreferrer" aria-label={b.label}>
                  <img src={b.image} alt="" loading="lazy" decoding="async" {...dims(b.image)} />
                </a>
              </li>
            ))}
          </ul>
          <ul className="social">
            {SITE.social.map((s) => (
              <li key={s.name}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`Praxis Holidays on ${s.name}`}>
                  <SocialIcon name={s.name} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="wrap ftr-base">
        <a href={SITE.llpin.href} target="_blank" rel="noopener noreferrer">
          {SITE.llpin.label}
        </a>
        <p>{SITE.copyright}</p>
      </div>
    </footer>
  )
}
