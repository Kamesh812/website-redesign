// All copy below is taken verbatim from the live https://praxisholidays.com/ homepage
// (captured 19 Dec 2026). Do not reword: the brief requires 100% content parity.

// The `href` paths in this file are the original site's page paths, kept as data. The homepage no longer
// links to the original website: `site()` maps each path to the matching section of this page instead.
// `#enquire` opens the enquiry form (handled in App.tsx). Pages that have no equivalent here
// (FAQ, policies, disclaimer) get no destination, so their text stays but is not a link.
export const ENQUIRE = '#enquire'
export const site = (path: string): string | undefined => {
  if (/^(https?:|mailto:|tel:)/.test(path)) return path
  const p = path.replace(/^https?:\/\/[^/]+/, '')
  if (p === '/' || p === '') return '#top'
  const [, first = '', rest = ''] = p.match(/^\/([^/?#]*)\/?([^?#]*)/) ?? []
  switch (first) {
    case 'destinations':
      return '#destinations'
    case 'tours':
      return rest.trim() ? ENQUIRE : '#tours' // one tour → enquire about it; the listing → the tours section
    case 'experiences':
      return rest.trim() ? ENQUIRE : '#experiences'
    case 'about-us':
      return '#why'
    case 'contact-us':
      return ENQUIRE
    case 'blogs':
      return '#articles'
    case 'faq':
    case 'privacy-policy':
    case 'terms-and-conditions':
    case 'refunds-policy':
    case 'disclaimer':
      return undefined
    default:
      return '#articles' // remaining paths are blog articles
  }
}
import { IMAGES } from './images'

/** Local, optimised copy of a /wp-content/uploads/ file (see src/data/images.ts). */
export const upload = (path: string) => {
  const hit = IMAGES[path]
  if (!hit) throw new Error(`Image not available locally: ${path}`)
  return `/images/${hit[0]}`
}
/** Intrinsic size of the local copy, used for width/height attributes (prevents layout shift). */
export const size = (path: string): { width: number; height: number } => {
  const hit = IMAGES[path]
  return hit ? { width: hit[1], height: hit[2] } : { width: 0, height: 0 }
}

export const SITE = {
  name: 'Praxis Holidays',
  logo: upload('2022/01/Praxis-logo-R-1.png'),
  logoMobile: upload('2022/01/logo-mobile.png'),
  phones: [
    { label: '+91 – 94999 61806', href: 'tel:9499961806' },
    { label: '+9144 – 4351 6600', href: 'tel:444351%206600' },
  ],
  email: 'enquiry@praxisholidays.com',
  whatsapp:
    'https://api.whatsapp.com/send?phone=914443516600&text=I%20would%20like%20to%20enquire%20about%20a%20tour!',
  social: [
    { name: 'Facebook', href: 'https://www.facebook.com/praxisholidays/' },
    { name: 'Twitter', href: 'https://twitter.com/praxisholidays?lang=en' },
    { name: 'LinkedIn', href: 'https://in.linkedin.com/company/praxis-holidays' },
    {
      name: 'Instagram',
      href: 'https://www.instagram.com/praxisholidays?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==',
    },
  ],
  offices: [
    {
      name: 'Praxis Holidays LLP',
      place: 'Chennai Head Office',
      address: '#1839, I Block, 20th Main Road, Anna Nagar, Chennai 600 040.',
      href: 'https://g.page/praxisholidays',
    },
    {
      name: 'Praxis Holidays LLP',
      place: 'Uttarakhand Branch Office',
      address: '#13, Near Narayani Shila Temple, Opposite Fire Brigade, Devpura, Haridwar 249401.',
      href: undefined as string | undefined,
    },
  ],
  llpin: {
    label: 'MCA – LLP Identification Number AAL-8342',
    href: 'https://www.mca.gov.in/mcafoportal/showCheckCompanyName.do',
  },
  copyright: 'Copyrights © 2026 – Praxis Holidays LLP',
  // Trust badges from the live footer.
  badges: [
    {
      label: 'Praxis Holidays on Google Maps',
      href: 'https://www.google.com/maps/place/Praxis+Holidays/@13.0938966,80.2037144,17z/data=!4m7!3m6!1s0x3a5265c6ccb7abc1:0x62573653a8d5fd78!8m2!3d13.0938966!4d80.2037144!9m1!1b1',
      image: upload('2022/01/4.9.png'),
    },
    {
      label: 'IATO member verification',
      href: 'https://iato.in/member-get?id=eyJpdiI6InpWUzdRWWV6c2x0SmJmR2NicnhoMUE9PSIsInZhbHVlIjoicTkwTytadjFQZHRTQTlzd1Z5S1BmQT09IiwibWFjIjoiYjZlOWNlYmNlMTdiNjlmZjExNTdmMGVjYzcxOWViMTI3M2YwODRhNzQ2MDdlZWRkNDM4MGQ2OTllOWRkZmVmMiIsInRhZyI6IiJ9',
      image: upload('2023/01/IATO-logo-jpeg.jpeg'),
    },
  ],
}

/* ------------------------------------------------------------------ navigation */

export type Link = { label: string; href: string }
const country = (label: string, slug: string): Link => ({
  label,
  href: `/destinations/?countries[]=${slug}`,
})

export const DESTINATION_MENU = {
  featured: {
    heading: 'Featured Destinations',
    name: 'Nepal',
    region: 'Asia Pacific',
    href: '/destinations/?countries%5B%5D=nepal',
    image: upload('2022/01/nepal-1.png'),
  },
  continents: [
    {
      label: 'Africa',
      href: '/destinations/?continents[]=africa',
      countries: [
        country('Botswana', 'botswana'),
        country('Egypt', 'egypt'),
        country('Kenya', 'kenya'),
        country('Mauritius', 'mauritius'),
        country('Namibia', 'namibia'),
        country('Rwanda', 'rwanda'),
        country('Seychelles', 'seychelles'),
        country('South Africa', 'south-africa'),
        country('Tanzania', 'tanzania'),
        country('Uganda', 'uganda'),
        country('Zambia', 'zambia'),
        country('Zimbabwe', 'zimbabwe'),
      ],
      all: { label: 'See all countries', href: '/destinations/?continents[]=africa' },
    },
    {
      label: 'Asia Pacific',
      href: '/destinations/?continents[]=asia-pacific',
      countries: [
        country('Australia', 'australia'),
        country('Bhutan', 'bhutan'),
        country('Cambodia', 'cambodia'),
        country('China', 'china'),
        country('French Polynesia', 'french-polynesia'),
        country('Hong Kong', 'hong-kong'),
        country('India', 'india'),
        country('Indonesia', 'indonesia'),
        country('Israel', 'israel'),
        country('Japan', 'japan'),
        country('Jordan', 'jordan'),
        country('Laos', 'laos'),
        country('Malaysia', 'malaysia'),
        country('Maldives', 'maldives'),
        country('Nepal', 'nepal'),
        country('New Zealand', 'new-zealand'),
        country('Singapore', 'singapore'),
        country('Sri Lanka', 'sri-lanka'),
        country('Thailand', 'thailand'),
        country('Turkey', 'turkey'),
        country('United Arab Emirates', 'united-arab-emirates'),
        country('Vietnam', 'vietnam'),
      ],
      all: { label: 'See all countries', href: '/destinations/?continents[]=asia-pacific' },
    },
    { label: 'Europe', href: '/destinations/?continents[]=europe', countries: [], all: undefined },
    {
      label: 'North America',
      href: '/destinations/?continents[]=north-america',
      countries: [
        country('Alaska', 'alaska'),
        country('Canada', 'canada'),
        country('United States of America', 'united-states-of-america'),
      ],
      all: undefined,
    },
    {
      label: 'South America',
      href: '/destinations/?continents[]=south-america',
      countries: [
        country('Argentina', 'argentina'),
        country('Brazil', 'brazil'),
        country('Caribbean Islands', 'caribbean-islands'),
        country('Chile', 'chile'),
        country('Ecuador', 'ecuador'),
        country('Peru', 'peru'),
      ],
      all: { label: 'See all countries', href: '/destinations/?continents[]=south-america' },
    },
  ],
  viewAll: { label: 'View All destinations', href: '/destinations/' },
}

export const TOUR_MENU = {
  featured: {
    heading: 'Featured Tour',
    name: 'Best of Delhi, Agra & Rajasthan',
    region: 'India',
    href: '/tours/best-of-delhi-agra-rajasthan/',
    image: upload('2022/01/Featured-Tour.png'),
  },
  groups: [
    {
      label: 'Adventure',
      href: '/experiences/adventure/',
      tours: [
        { label: 'Best Cambodia & Vietnam Tour Package – Luxury Travel Deals', href: '/tours/the-best-of-cambodia-vietnam/' },
        { label: 'Epic Turkey Grand Tour – Turkey Food & History Adventure', href: '/tours/ultimate-turkey-istanbul-canakkale-izmir-pamukkale-konya-cappadocia/' },
        { label: 'Luxury Turkey Holiday Plan – Flights, Hotels & Guided Tours', href: '/tours/turkey-highlights-istanbul-cappadocia-antalya-pamukkale/' },
      ],
    },
    {
      label: 'Beaches',
      href: '/experiences/beaches/',
      tours: [
        { label: 'Best Dubai & Abu Dhabi Tour Package – Luxury Desert Safari & Burj Khalifa', href: '/tours/ultimate-dubai-abu-dhabi/' },
        { label: 'Luxury Vacation Packages | Bangkok – Phuket – Chiang Mai', href: '/tours/bangkok-phuket-chiang-mai/' },
      ],
    },
    { label: 'Culture', href: '/experiences/culture/', tours: [] as Link[] },
    {
      label: 'Family Holiday',
      href: '/experiences/family-holiday/',
      tours: [
        { label: 'Classic Dubai & Ferrari World tour – Luxury Dubai Holiday Itinerary', href: '/tours/classic-dubai-with-ferrari-world-family-holiday/' },
      ],
    },
  ],
  viewAll: { label: 'View All Tours', href: '/tours/' },
}

export const EXPERIENCE_MENU = {
  featured: {
    heading: 'Featured Experience',
    name: 'Srilanka Ramayana Trails',
    region: 'India',
    href: '/tours/srilanka-ramayana-trails/%20',
    image: upload('2022/01/sri-lanka.png'),
  },
  items: [
    { label: 'Heritage', href: '/experiences/heritage/' },
    { label: 'Honeymoon', href: '/experiences/honeymoon/' },
    { label: 'Luxury Holiday', href: '/experiences/luxury-holiday/' },
    { label: 'Nature', href: '/experiences/nature/' },
    { label: 'Pilgrimage', href: '/experiences/pilgrimage/' },
    { label: 'Romantic Holiday', href: '/experiences/romantic-holiday/' },
    { label: 'Wildlife Safari', href: '/experiences/wildlife-safari/' },
  ],
  viewAll: { label: 'View All Experiences', href: '/experiences/' },
}

export const MAIN_LINKS: Link[] = [
  { label: 'Blogs', href: '/blogs/' },
  { label: 'About Us', href: '/about-us/' },
  { label: 'Contact Us', href: '/contact-us/' },
]

/* ------------------------------------------------------------------------ hero */

export const HERO_SLIDES = [
  {
    title: 'Discover the World with a Touch of Luxury',
    text: 'Explore the finest destinations with Praxis Holidays, a luxury travel and tour operator in India. Curated journeys, unforgettable experiences, and seamless travel await you.',
    image: upload('2022/01/2-5.1-1.webp'),
  },
  {
    title: 'Your Dream Holiday Awaits!',
    text: 'Let Praxis Holidays design your perfect escape. As a distinguished luxury tour operator in India, we bring your travel dreams to life',
    image: upload('2022/01/1-4-1.webp'),
  },
  {
    title: 'Experience Travel Like Never Before',
    text: 'From exotic destinations to personalised itineraries, at Praxis Holidays, we try to ensure an unmatched journey of comfort and class.',
    image: upload('2022/01/4-51.webp'),
  },
  {
    title: 'Embark on Exclusive Journeys with Praxis Holidays',
    text: 'Discover personalised travel experiences with a reputable luxury travel operator in India. Unveil the world’s finest destinations, tailored just for you.',
    image: upload('2022/01/5-3-1.webp'),
  },
]

/* ------------------------------------------------------------------- why us */

export const WHY = {
  heading: 'Why should you Travel with us?',
  // Wording as in the supplied mobile mock-up (22 Dec 2026); the two phrases in INTRO_BOLD are set in bold.
  intro:
    'We are a luxury tour operator in India offering customized vacations to exotic locations that include wildlife, nature, pilgrimage, and heritage. We curate tailormade experiences with our professional travel advice at competitive rates.',
  introBold: ['luxury tour operator', 'tailormade experiences'],
  image: upload('2022/01/Group-796-246x300.png'),
  imageAlt: 'tour operators in India',
  pillars: [
    {
      title: 'Tailor-made experiences',
      text: 'Our entire product range can be customised making your experience a truly tailor-made one.',
    },
    {
      title: 'Competitive Price',
      text: 'Working with reputable operators enables us to provide competitive rates to our clients.',
    },
    {
      title: 'Expert travel advice',
      text: 'Our travel consultants understand each and every destination, giving you the best unbiased travel advice & experience.',
    },
    {
      title: 'Accreditations',
      text: 'We are recognised by the Indian Association of Tour operators (IATO).',
      href: '/about-us/#accreditations',
    },
    {
      title: 'Travel support',
      text: 'Our team and your travel consultant will assist you whenever you need it during your trip, acting as your personal travel concierge - as our tagline suggests, \'Travel Simplified\'.',
    },
  ],
  cta: { label: 'know more', href: '/about-us/' },
}

/* -------------------------------------------------------------------- tours */

export const TOURS_H1 = 'Travel the world with praxis holidays your luxury travel and tour operators in India'

export const TOURS = [
  { title: 'Luxury Sri Lanka Ramayana Trail Tour', covered: 'Kandy, Nuwara Eliya, Kataragama, Bentota & Colombo.', price: 'From 105,000 INR', duration: '7 Days', href: '/tours/srilanka-ramayana-trails/', image: upload('2022/01/featured-48.jpg') },
  { title: 'Exotic Sri Lanka', covered: 'Sigiriya, Kandy, Nuwara Eliya, Yala, Galle, Bentota, Colombo.', price: 'From 125,000 INR', duration: '8 Days', href: '/tours/exotic-sri-lanka/', image: upload('2022/01/featured-1-6.jpg') },
  { title: 'Best of Kandy, Nuwara Eliya, Galle, Bentota', covered: 'Kandy, Nuwara Eliya, Galle, Bentota.', price: 'From 75,000 INR', duration: '7 Days', href: '/tours/best-of-kandy-nuwara-eliya-galle-bentota/', image: upload('2022/01/featured-47.jpg') },
  { title: 'Adventure Sri Lanka', covered: 'Yala, Galle, Bentota, Colombo.', price: 'From 85,000 INR', duration: '5 Days', href: '/tours/adventure-sri-lanka/', image: upload('2022/01/featured-1-3.jpg') },
  { title: 'Best Dubai & Abu Dhabi Tour Package – Luxury Desert Safari & Burj Khalifa', covered: 'Dubai, Abu Dhabi.', price: 'From 145,000 INR', duration: '7 Days', href: '/tours/ultimate-dubai-abu-dhabi/', image: upload('2022/01/featured-1-15.jpg') },
  { title: 'Best of Dubai – Family Adventure', covered: 'Dubai', price: 'From 100,000 INR', duration: '5 Days', href: '/tours/best-of-dubai-family-adventure/', image: upload('2022/01/featured-1-13.jpg') },
  { title: 'Luxury Turkey Holiday Plan – Flights, Hotels & Guided Tours', covered: 'Istanbul, Cappadocia, Antalya, Pamukkale.', price: 'From 149,000 INR', duration: '9 Days', href: '/tours/turkey-highlights-istanbul-cappadocia-antalya-pamukkale/', image: upload('2022/01/featured-1-11.jpg') },
  { title: 'Best of Turkey – Istanbul, Cappadocia, Konva, Pamukkale, Kusadasi', covered: 'Istanbul, Cappadocia, Konva, Pamukkale, Kusadasi .', price: 'From 180,000 INR', duration: '10 Days', href: '/tours/best-of-turkey-istanbul-cappadocia-konva-pamukkale-kusadasi/', image: upload('2022/01/featured-1-10.jpg') },
  { title: 'Luxury Vacation Packages | Bangkok – Phuket – Chiang Mai', covered: 'Bangkok, Chiang Mai & Phuket.', price: 'From 175,000 INR', duration: '10 Days', href: '/tours/bangkok-phuket-chiang-mai/', image: upload('2022/01/featured-1-9.jpg') },
  { title: 'Bangkok Getaway', covered: 'Bangkok.', price: 'From 70,000 INR', duration: '4 Days', href: '/tours/bangkok-getaway/', image: upload('2022/01/featured-1-8.jpg') },
]

export const TOURS_CTA: Link = { label: 'View all Tours', href: '/tours' }

/* ------------------------------------------------------------- destinations */

export const TOP_DESTINATIONS = {
  heading: 'Explore Our Top Destinations',
  items: [
    { name: 'South Africa', href: '/destinations/?dropdown_filter=best-purchase&continents%5B%5D=africa&countries%5B%5D=south-africa&offset=0', image: upload('2022/05/South-Africa-.jpg') },
    { name: 'Bhutan', href: '/destinations/?dropdown_filter=best-purchase&continents%5B%5D=asia-pacific&countries%5B%5D=bhutan&offset=0', image: upload('2022/05/Bhutan.jpg') },
    { name: 'Peru', href: '/destinations/?dropdown_filter=best-purchase&continents%5B%5D=south-america&countries%5B%5D=peru&offset=0', image: upload('2022/05/Peru.jpg') },
    { name: 'India', href: '/destinations/?dropdown_filter=best-purchase&continents%5B%5D=asia-pacific&countries%5B%5D=india', image: upload('2022/05/India.jpg') },
    // Fixed: the live card links Greece to the Sri Lanka filter. It now opens the site's Greece (Europe) destination page.
    { name: 'Greece', href: '/destinations/?dropdown_filter=best-purchase&continents%5B%5D=europe&countries%5B%5D=greece&offset=0', image: upload('2022/05/Greece.jpg') },
    // Added 21 Dec 2026: destinations from the site's own destination menu; photos are stills from the hero reel's licensed clips.
    { name: 'UAE', href: '/destinations/?dropdown_filter=best-purchase&continents%5B%5D=asia-pacific&countries%5B%5D=united-arab-emirates&offset=0', image: upload('destinations/uae') },
    { name: 'Turkey', href: '/destinations/?dropdown_filter=best-purchase&continents%5B%5D=asia-pacific&countries%5B%5D=turkey&offset=0', image: upload('destinations/turkey') },
    { name: 'Sri Lanka', href: '/destinations/?dropdown_filter=best-purchase&continents%5B%5D=asia-pacific&countries%5B%5D=sri-lanka&offset=0', image: upload('destinations/sri-lanka') },
    { name: 'Thailand', href: '/destinations/?dropdown_filter=best-purchase&continents%5B%5D=asia-pacific&countries%5B%5D=thailand&offset=0', image: upload('destinations/thailand') },
    { name: 'Maldives', href: '/destinations/?dropdown_filter=best-purchase&continents%5B%5D=asia-pacific&countries%5B%5D=maldives&offset=0', image: upload('destinations/maldives') },
    { name: 'Kenya', href: '/destinations/?dropdown_filter=best-purchase&continents%5B%5D=africa&countries%5B%5D=kenya&offset=0', image: upload('destinations/kenya') },
  ],
  cta: { label: 'View all destinations', href: '/destinations/' },
}

/* ---------------------------------------------------------------- when/where */

export const WHEN_WHERE_HEADING = 'When & Where To Travel'

/* ----------------------------------------------------------------- articles */

export const ARTICLES = {
  heading: 'Popular Articles',
  cta: { label: 'View all Articles', href: '/blogs/' },
  readMore: 'Read More',
  items: [
    {
      category: 'Luxury Holiday',
      title: 'Best Places to Visit in Dubai (2025): Your complete guide to an unforgettable trip',
      excerpt:
        'Introduction Imagine watching the sunset from the world’s tallest building, riding camels in the golden desert, and dining under the stars. Dubai isn’t just a city. It’s an interface with cultural heritage, providing experiences you will not find anywhere else in the world. It could meet the interests of all types of travellers, whether they […]',
      byline: 'Praxis Holidays - August 23, 2025',
      href: '/best-places-to-visit-in-dubai/',
      image: upload('2025/08/Dubai4-1.jpg'),
    },
    {
      category: 'Pilgrimage',
      title: 'Kailash Mansarovar Yatra',
      excerpt:
        'We a group of friends had been september 2017 to kailash Manasarovar . the trip for our group of 32 pilgrims was meticulously planned and organized by Mr P B Vanchi , promoter of Praxis Holidays. We were very fortune to be at Lake Manasarovar on 3rd September 17…',
      byline: 'Praxis Holidays - January 15, 2022',
      href: '/kailash-mansarovar-yatra/',
      image: upload('2022/01/image-15.png'),
    },
    {
      category: 'Wildlife Safari',
      title: 'Why we should explore africa by walking safari?',
      excerpt:
        'There are five species of rhino that can still be found in the wild, namely the black (5000 animals) and white (19000 animals) rhinos of sub-Saharan Africa, the greater one-horned rhino of India, (3500 animals) the Sumatran rhino (80 animals) found on the Indonesian is…',
      byline: 'Praxis Holidays - January 27, 2022',
      href: '/why-we-should-explore-africa-by-walking-safari/',
      image: upload('2022/01/unsplash_UNOMwllEXfg.png'),
    },
    {
      category: 'Wildlife Safari',
      title: '5 of the Best Luxury Safari Lodges',
      excerpt:
        'Whether it’s the ultimate honeymoon holiday or a once-in-a-lifetime getaway with your family and friends, there are a handful of exquisite luxury safari lodges. Scintillating safaris, spectacular scenery and surreal sophistication, s geared perfectly for honeymoon couples…',
      byline: 'Praxis Holidays - January 27, 2022',
      href: '/5-of-the-best-luxury-safari-lodges/',
      image: upload('2022/01/image-21-1.png'),
    },
    {
      category: 'Pilgrimage',
      title: 'Kailash Mansarovar Yatra 2',
      excerpt:
        'We a group of friends had been september 2017 to kailash Manasarovar . the trip for our group of 32 pilgrims was meticulously planned and organized by Mr P B Vanchi , promoter of Praxis Holidays. We were very fortune to be at Lake Manasarovar on 3rd September 17…',
      byline: 'Praxis Holidays - January 29, 2022',
      href: '/kailash-mansarovar-yatra-2/',
      image: upload('2022/01/image-15.png'),
    },
  ],
}

/* --------------------------------------------------------------------- cta */

export const CTA = {
  heading: 'Explore The World More With Us',
  text: 'Get expert planning advice and new trip ideas from Praxis Holidays',
  button: 'Plan my trip',
}

/* ----------------------------------------------------------------- reviews */

export const REVIEWS = {
  heading: 'See Our Client Reviews',
  verified: 'Verified by Trustindex',
  // Star ratings as shown by the Trustindex widget on the live site (Google reviews).
  items: [
    { name: 'drkrish ganesh', rating: 5, text: 'My wife and myself toured Kashmir for 7 days in June 2024.The whole process of finalising the tour plans and air tickets was done seamlessly by Ms.Gomathi M with good communication with us at each stage.She had sent us the boarding pass also.When we had apprehensions to travel to Kashmir due to the prevailing security concerns,Mr.P.B.Vanchi reached out to allay our concerns and reassured us regarding our safety.The land travel in Kashmir was very comfortable.Our tour guide Mr.Faizal was very informative,kept perfect time and showed great enthusiasm to show us around the various areas during travel.Our driver Mr.Muddasar,very calm and composed made us feel very safe.Hotels at Srinagar.Pahalgham and at Gulmarg were top notch. It was a pleasure to have travelled with Praxis tours.On the whole a luxurious,safe and hazzle free tour of Kashmir.We are looking forward to book our next tour with Praxis. For an efficient,meticulously planned and executed tour with personalised care at all stages Praxis is the tour company to contact.' },
    { name: 'Rajavel Kannaiyan', rating: 5, text: 'They are the best for curated tours We as 3 families of friends who went on 7days trip to Vietnam With 4 kids had the best curated tour with utmost personalised care! Thanks Vanchi and team! We now never look anywhere else for tours other than praxis' },
    { name: 'Krishnamurthi Venkatesh', rating: 5, text: 'We (4 of us) took a 17 day trip across Rajasthan, Ajanta, Ellora, and several temples in, Rajasthan, Maharashtra, and, Tamil Nadu around Kumbakonam + Tirupati and Tiruchanur. Super-First-Rate service. Vanchi Sir himself stays in the hotels to verify their high quality before recommending. There is no other tourist agency in India that comes to quality offered by Praxis. I am glad I availed their services. For each temple he arranged tickets, connection with priests to make it a smooth experience. I could not have done the 12 temples we visited without his help. Great support from Ms Gomathi and Mr Balaji in our travels. We will use them for many trips in the future.' },
    { name: 'MK Sheila Sriram', rating: 5, text: 'We had an unforgettable Rajasthan holiday experience with Praxis taking care of every detail so well. Mr Vanchi and Ms Gomathi coordinated our travel from start to finish. We had an excellent driver Girver Singh who took us everywhere. The guides were very knowledgeable at each location - Kushal at Udaipur, Tribhuvan at Jodhpur and Rajesh at Jaisalmer. All these places are must sees, as there is so much history, architecture, engineering, beauty and intricate art, that castles in Germany or Switzerland don\'t even come close. Overall, we highly recommend the PRAXIS team.' },
    { name: 'Priyamvadha Krishnakumar', rating: 4, text: 'We had a wonderful family vacation organized by Praxis I\'m Jaipur/Udaipur for 5 days. Right from the start, planning the itinerary and sending us the boarding passes, quick and apt service from Ms. Gomathy, thank you for that. The organized vehicle and driver were comfortable and knowledgeable, so were the guides Amit ji. The stay at Marriott in Jaipur was amazing, no complaints and most comfortable. The stay at Aurika was a bit of a let down considering it\'s reputation. Highly recommend Praxis for planning all your future vacations, Thank you.' },
    { name: 'malavika kulkarni', rating: 4, text: 'We had a family vacation planned in December 2023 along with relatives who wanted to visit Delhi Agra and Jaipur. We contacted Praxis holidays, and inspite of the short duration of time, they arranged an excellent tour for our family of 11 members with ages ranging from 9 to 79 years. They had arranged for a guide at all places, with a vehicle for travel and another vehicle for luggage. Our stay at each place was cozy and luxurious. Inspite of it being the peak of the tourist season at each of the places, our tour guides ensured a safe and Hassel free visit to all the heritage sites. It is wonderful to have Praxis as a travel companion and guide. Thankyou Mr Vanchi and miss Gomati for your meticulous tailoring of our itenary. We had a blast.' },
    { name: 'lakshmi narayan', rating: 5, text: 'Best people to take care of your tours... Wonderful experience throughout... Pravin is a great Host.' },
    { name: 'jayanthi rayappa', rating: 5, text: 'I had an exceptional experience with Praxis Travels during my trip to Sri Lanka. The accommodation and transportation services were seamlessly arranged. The guide cum driver was not only punctual but also delightful and informative, adding a personalized touch to the journey. The choice of Hotel Jetwing, offering a picturesque view of the beach, was a highlight. The Yala safari was impeccably organized, ensuring a smooth and enjoyable adventure. I highly recommend Praxis Travels for their professionalism and attention to detail, making my Sri Lankan journey truly memorable.' },
  ],
}

/* ------------------------------------------------------------------- footer */

export const FOOTER = {
  topDestination: {
    heading: 'Top Destination',
    items: [
      { label: 'Singapore', href: '/destinations/?countries%5B%5D=singapore' },
      { label: 'India', href: '/destinations/?countries%5B%5D=india' },
      { label: 'Tanzania', href: '/destinations/?countries%5B%5D=tanzania' },
      { label: 'Sri Lanka', href: '/destinations/?countries%5B%5D=sri-lanka' },
      { label: 'South Africa', href: '/destinations/?countries%5B%5D=south-africa' },
      { label: 'Bhutan', href: '/destinations/?countries%5B%5D=bhutan' },
    ],
    viewAll: { label: 'VIEW ALL', href: '/destinations' },
  },
  useful: {
    heading: 'Useful Links',
    items: [
      { label: 'Destination', href: '/destinations' },
      { label: 'Tours', href: '/tours' },
      { label: 'Experiences', href: '/experiences' },
      { label: 'Blogs', href: '/blogs' },
      { label: 'About Us', href: '/about-us' },
      { label: 'Contact Praxis Holidays – Luxury Travel Planning & Support', href: '/contact-us/' },
      { label: 'FAQ’s', href: '/faq/' },
      { label: 'Privacy Policy', href: '/privacy-policy/' },
      { label: 'Terms & Conditions', href: '/terms-and-conditions/' },
      { label: 'Refunds Policy', href: '/refunds-policy/' },
      { label: 'Disclaimer', href: '/disclaimer/' },
    ],
  },
  reachUs: 'Reach Us',
  getInTouch: 'Get in Touch',
}

/* ------------------------------------------------------------ enquiry form */

export const ENQUIRY = {
  title: 'Get in Touch',
  success: 'Your Enquiry Sent successfully',
  // Labels, field names and validation messages copied from the live Contact Form 7 form (id 842).
  labels: {
    name: 'Given Name',
    surname: 'Surname',
    email: 'Email Address',
    mobile: 'Mobile Number',
    destination: 'Select Destination',
    message: 'Enquiry Message',
    submit: 'Send',
  },
  errors: {
    required: 'The field is required.',
    email: 'The e-mail address entered is invalid.',
    tooLong: 'The field is too long.',
  },
  defaultCode: '+91',
  destinations: [
    'Argentina','Australia','Austria','Belgium','Bhutan','Botswana','Brazil','Cambodia','Canada','Caribbean Islands','Chile','China','Czech','Denmark','Ecuador','Egypt','Finland','France','French Polynesia','Germany','Greece','Hong Kong','Hungary','Iceland','India','Indonesia','Israel','Italy','Japan','Jordan','Kenya','Laos','Malaysia','Maldives','Mauritius','Namibia','Nepal','Netherlands','New Zealand','Norway','Peru','Portugal','Russia','Rwanda','Seychelles','Singapore','Slovakia','South Africa','Spain','Srilanka','Sweden','Switzerland','Tanzania','Thailand','Turkey','Uganda','United Arab Emirates','United Kingdom','United States of America','Vietnam','Zambia','Zimbabwe','Others',
  ],
  countryCodes:
    '+93,+358,+355,+213,+1684,+376,+244,+1264,+672,+1268,+54,+374,+297,+61,+43,+994,+1242,+973,+880,+1246,+375,+32,+501,+229,+1441,+975,+591,+387,+267,+55,+246,+673,+359,+226,+257,+855,+237,+1,+238,+345,+236,+235,+56,+86,+57,+269,+242,+243,+682,+506,+225,+385,+53,+357,+420,+45,+253,+1767,+1849,+593,+20,+503,+240,+291,+372,+251,+500,+298,+679,+33,+594,+689,+241,+220,+995,+49,+233,+350,+30,+299,+1473,+590,+1671,+502,+44,+224,+245,+595,+509,+379,+504,+852,+36,+354,+91,+62,+98,+964,+353,+972,+39,+1876,+81,+962,+77,+254,+686,+850,+82,+965,+996,+856,+371,+961,+266,+231,+218,+423,+370,+352,+853,+389,+261,+265,+60,+960,+223,+356,+692,+596,+222,+230,+262,+52,+691,+373,+377,+976,+382,+1664,+212,+258,+95,+264,+674,+977,+31,+599,+687,+64,+505,+227,+234,+683,+1670,+47,+968,+92,+680,+970,+507,+675,+51,+63,+872,+48,+351,+1939,+974,+40,+7,+250,+290,+1869,+1758,+508,+1784,+685,+378,+239,+966,+221,+381,+248,+232,+65,+421,+386,+677,+252,+27,+211,+34,+94,+249,+597,+268,+46,+41,+963,+886,+992,+255,+66,+670,+228,+690,+676,+1868,+216,+90,+993,+1649,+688,+256,+380,+971,+598,+998,+678,+58,+84,+1284,+1340,+681,+967,+260,+263',
}
