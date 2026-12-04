import { Header } from '@/components/Header'
import { About } from '@/components/About'
import { WhatIDo } from '@/components/WhatIDo'
import { EducationExperience } from '@/components/Education&Experience'
import { Projects } from '@/components/Projects'
import { Contact } from '@/components/Contact'
import { Footer } from '@/components/Footer'

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header />
      <main id="main-content" className="min-w-0 flex-1" tabIndex={-1}>
        <About />
        <WhatIDo />
        <EducationExperience />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
