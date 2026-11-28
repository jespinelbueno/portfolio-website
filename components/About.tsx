import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import { WhatIDo } from './WhatIDo'

export function About() {
  return (
    <section className="section-grid bg-gradient-to-r from-slate-900 to-gray-800 text-white" id="about">
      <div className="portfolio-container relative">
        <div className="grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.55fr_1fr] lg:gap-20 lg:py-24">
          <div className="min-w-0">
            <p className="eyebrow mb-6">Juan Espinel · Analytics & Engineering</p>
            <h1 className="max-w-3xl text-[2.65rem] font-medium leading-[1.08] tracking-[-0.045em] sm:text-6xl lg:text-[4.25rem]">
              Engineering better ways to work with data.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
              I bring a software engineering foundation to healthcare data at R1 RCM. Building tools to analyze billing, check data quality, and make complex information easier to explore.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              <a href="#projects" className="action-link action-primary">Explore my work <ArrowRight aria-hidden="true" /></a>
              <a href="#contact" className="action-link">Get in touch <ArrowRight aria-hidden="true" /></a>
            </div>
          </div>
          <div className="surface-card overflow-hidden lg:ml-auto lg:w-full lg:max-w-sm">
            <div className="flex items-center gap-5 p-6 sm:p-8 lg:flex-col lg:items-start">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg sm:h-32 sm:w-32 lg:h-44 lg:w-44">
                <Image src="/images/headshotsq.jpg" alt="Juan Espinel" fill priority sizes="(min-width: 1024px) 176px, (min-width: 640px) 128px, 96px" className="object-cover" />
              </div>
              <div className="min-w-0">
                <p className="text-xl font-medium tracking-tight sm:text-2xl">Juan Espinel</p>
                <p className="mt-2 text-sm leading-6 text-slate-300">Healthcare Data Analytics<br />& Engineering</p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-slate-700/70 px-6 py-5 sm:px-8">
              <span className="inline-flex items-center gap-2 text-xs text-slate-400"><span className="h-1.5 w-1.5 rounded-full bg-gray-200" />Currently at</span>
              <span className="text-sm font-semibold tracking-tight">R1 RCM</span>
            </div>
          </div>
        </div>

        <WhatIDo />
      </div>
    </section>
  )
}
