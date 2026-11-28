import { timelineItems, type TimelineItem } from '@/data/timeline'
import { TimelineOrbit } from './TimelineOrbit'

export function EducationExperience({ items = timelineItems }: { items?: TimelineItem[] }) {
  return (
    <section
      id="education-experience"
      aria-labelledby="education-experience-heading"
      className="section-grid w-full border-t border-slate-800 bg-gradient-to-r from-black to-slate-900 py-16 text-white sm:py-24"
    >
      <div className="portfolio-container relative">
        <p className="eyebrow mb-5">Background</p>
        <div className="grid gap-5 lg:grid-cols-2 lg:items-start lg:gap-16">
          <h2 id="education-experience-heading" className="section-title max-w-lg">
            Education &amp; Experience
          </h2>
          <p className="max-w-lg text-base leading-7 text-slate-400">
            A foundation in software engineering. A focus on healthcare data.
            The experience that connects the two.
          </p>
        </div>
        <TimelineOrbit items={items} />
      </div>
    </section>
  )
}
