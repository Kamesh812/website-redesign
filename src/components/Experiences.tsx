import { EXPERIENCE_MENU as E, site } from '../data/content'
import { dims } from '../data/images'

export function Experiences() {
  return (
    <section className="section exps" id="experiences" aria-labelledby="exp-h">
      <div className="wrap exps-grid">
        <div className="exps-lead" data-reveal>
          <h2 id="exp-h" className="display">
            Experiences
          </h2>
          <a className="feature-chip" href={site(E.featured.href)}>
            <img src={E.featured.image} alt="" loading="lazy" decoding="async" {...dims(E.featured.image)} />
            <span>
              <small>{E.featured.heading}</small>
              <strong>{E.featured.name}</strong>
              <em>{E.featured.region}</em>
            </span>
          </a>
          <a className="btn btn-line" href={site(E.viewAll.href)}>
            {E.viewAll.label}
          </a>
        </div>
        <ul className="exp-list" data-reveal>
          {E.items.map((i) => (
            <li key={i.href}>
              <a href={site(i.href)}>
                <span>{i.label}</span>
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
