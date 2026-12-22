// "When & Where To Travel": server-exact data from the live site (see travel-raw.ts).
import { upload } from './content'
import { M, P } from './travel-raw'

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const

export type TravelTour = { title: string; slug: string; image: string }

// Titles keep the server's wording; only invisible trailing en-space padding is dropped.
const TOURS: TravelTour[] = P.map(([slug, title, thumb]) => ({
  slug,
  title: title.replace(/[\s\u2002]+$/, ''),
  image: upload(thumb),
}))

export type MonthData = {
  /** "N Places" as shown on the month tab = sum of the country counts. */
  places: number
  all: TravelTour[]
  countries: { name: string; count: number; tours: TravelTour[] }[]
}

export const WHEN_WHERE: MonthData[] = M.map((m) => ({
  places: m.s.reduce((n, [, c]) => n + c, 0),
  all: m.a.map((i) => TOURS[i]),
  countries: m.s.map(([name, count, idx]) => ({ name, count, tours: idx.map((i) => TOURS[i]) })),
}))

/** The live site opens on December. */
export const DEFAULT_MONTH = 11
