import { useEffect } from 'react'
import { useReveal } from './hooks/useReveal'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { TourShowcase } from './components/TourShowcase'
import { WhyUs } from './components/WhyUs'
import { TopDestinations } from './components/TopDestinations'
import { WhenWhere } from './components/WhenWhere'
import { Experiences } from './components/Experiences'
import { Articles } from './components/Articles'
import { CtaBand } from './components/CtaBand'
import { Reviews } from './components/Reviews'
import { Footer } from './components/Footer'
import { JourneyBar } from './components/JourneyBar'
import { ENQUIRE } from './data/content'

export default function App() {
  // The enquiry form was removed on request (21 Dec 2026): the "Get in touch" / "Plan my trip" buttons
  // and the #enquire links stay visible but do nothing.
  const openEnquiry = () => {}
  useReveal()

  // Links that used to open the original website's contact or tour pages point to #enquire: with the
  // form removed they do nothing (no navigation, no hash change).
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      if ((e.target as Element | null)?.closest?.(`a[href="${ENQUIRE}"]`)) {
        e.preventDefault()
      }
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header onEnquire={openEnquiry} />
      <main id="main">
        <Hero onEnquire={openEnquiry} />
        <JourneyBar />
        <TourShowcase />
        <WhyUs />
        <TopDestinations />
        <WhenWhere />
        <Experiences />
        <Articles />
        <CtaBand onEnquire={openEnquiry} />
        <Reviews />
      </main>
      <Footer onEnquire={openEnquiry} />
    </>
  )
}
