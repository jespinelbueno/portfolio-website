import { CareerTimeline } from '@/components/CareerTimeline'
import { timelineItems, type TimelineItem } from '@/data/timeline'
import { createCareerTimeline } from '@/lib/career-timeline'

export function EducationExperience({ items = timelineItems }: { items?: TimelineItem[] }) {
  const now = new Date()
  const model = createCareerTimeline(items, now.getUTCFullYear() * 12 + now.getUTCMonth())

  return (
    <section id="education-experience" aria-labelledby="education-experience-heading" className="section-band bg-slate-950">
      <div className="portfolio-container section-inset section-space">
        <h2 id="education-experience-heading" className="section-title">Education &amp; experience</h2>
        {items.length ? (
          <CareerTimeline model={model} />
        ) : (
          <p className="mt-7 text-slate-400">No education or experience entries are available.</p>
        )}
      </div>
    </section>
  )
}
