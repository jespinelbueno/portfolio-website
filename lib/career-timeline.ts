import type { TimelineItem } from '@/data/timeline'

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const careerLanes = [
  { type: 'experience', label: 'Experience' },
  { type: 'education', label: 'Education' },
] as const

function getCareerDate(item: TimelineItem) {
  return item.dateLabel ?? [item.startYear, item.endYear].filter(year => year !== undefined).join(' – ')
}

function parseMonth(label: string, currentMonth: number) {
  if (label === 'Present') return currentMonth

  const match = /^([A-Za-z]{3}) (\d{4})$/.exec(label)
  if (!match) return undefined

  const month = monthNames.indexOf(match[1])
  return month === -1 ? undefined : Number(match[2]) * 12 + month
}

export function createCareerTimeline(items: TimelineItem[], currentMonth: number) {
  const entries = items.map((item, index) => {
    const date = getCareerDate(item)
    const [first = '', last = ''] = date.split(/\s+[–—-]\s+/)
    // Year-only histories use the first and last months of the known years.
    const start = parseMonth(first, currentMonth) ?? (item.startYear === undefined ? undefined : item.startYear * 12)
    const end = parseMonth(last, currentMonth) ?? (item.endYear === 'Present'
      ? currentMonth
      : item.endYear === undefined ? undefined : item.endYear * 12 + 11)

    return { ...item, id: index, date, start, end }
  })
  const dated = entries.flatMap(entry => {
    const { start, end } = entry
    return start !== undefined && end !== undefined && end >= start ? [{ ...entry, start, end }] : []
  }).sort((a, b) => a.start - b.start || b.end - a.end)
  const totals = { experience: 0, education: 0 }
  const years = dated.length ? Array.from({
    length: Math.floor(Math.max(...dated.map(entry => entry.end)) / 12) - Math.floor(dated[0].start / 12) + 1,
  }, (_, index) => {
    const year = Math.floor(dated[0].start / 12) + index
    const firstMonth = year * 12
    const lastMonth = firstMonth + 11

    return {
      year,
      groups: careerLanes.map(lane => {
        const entries = dated.filter(entry => entry.type === lane.type && entry.start <= lastMonth && entry.end >= firstMonth).reverse()
        const coveredMonths = new Set<number>()
        for (const entry of entries) {
          for (let month = Math.max(firstMonth, entry.start); month <= Math.min(lastMonth, entry.end); month++) {
            coveredMonths.add(month)
          }
        }
        totals[lane.type] += coveredMonths.size
        return { ...lane, entries, months: coveredMonths.size, total: totals[lane.type] }
      }),
    }
  }) : []

  return {
    years,
    undated: entries.filter(entry => !dated.some(datedEntry => datedEntry.id === entry.id)),
  }
}

export type CareerTimelineModel = ReturnType<typeof createCareerTimeline>
