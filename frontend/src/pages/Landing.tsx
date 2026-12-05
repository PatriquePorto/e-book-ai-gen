import { useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import useDocumentTitle from '../hooks/useDocumentTitle'
import Navbar from '../components/landing/layout/Navbar'
import Footer from '../components/landing/layout/Footer'
import Hero from '../components/landing/sections/Hero'
import SocialProof from '../components/landing/sections/SocialProof'
import EbookShowcase from '../components/landing/sections/EbookShowcase'
import HowItWorks from '../components/landing/sections/HowItWorks'
import ProductDemo from '../components/landing/sections/ProductDemo'
import Features from '../components/landing/sections/Features'
import FeatureSpotlight from '../components/landing/sections/FeatureSpotlight'
import Templates from '../components/landing/sections/Templates'
import Benefits from '../components/landing/sections/Benefits'
import Pricing from '../components/landing/sections/Pricing'
import FAQ from '../components/landing/sections/FAQ'
import FinalCTA from '../components/landing/sections/FinalCTA'

export default function Landing() {
  useDocumentTitle('E-bookFlow — Estúdio editorial com IA')

  useEffect(() => {
    document.body.classList.add('landing-body')
    return () => document.body.classList.remove('landing-body')
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <div className="landing relative min-h-screen">
        <a
          href="#conteudo"
          className="sr-only fixed left-4 top-4 z-[100] rounded-full bg-mist-100 px-4 py-2 text-[13px] font-semibold text-night-950 focus:not-sr-only focus:outline-none focus:ring-2 focus:ring-iris-400 focus:ring-offset-2 focus:ring-offset-night-900"
        >
          Pular para o conteúdo
        </a>

        <Navbar />

        <main id="conteudo">
          <Hero />
          <SocialProof />
          <EbookShowcase />
          <HowItWorks />
          <ProductDemo />
          <Features />
          <FeatureSpotlight />
          <Templates />
          <Benefits />
          <Pricing />
          <FAQ />
          <FinalCTA />
        </main>

        <Footer />
      </div>
    </MotionConfig>
  )
}
