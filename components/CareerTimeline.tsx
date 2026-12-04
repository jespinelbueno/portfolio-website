'use client'

import { useState } from 'react'
import type { CareerTimelineModel } from '@/lib/career-timeline'

type Entry = CareerTimelineModel['undated'][number]

function CareerEntry({ entry }: { entry: Entry }) {
  return (
    <li className="career-entry py-3">
      <details>
        <summary className="career-summary cursor-pointer py-1">
          <span className="font-semibold text-white">{entry.title}</span>
          <span className="mt-1 block text-sm text-slate-400">{entry.institution}</span>
        </summary>
        <div className="career-entry space-y-2 pb-2 pt-3 text-sm leading-relaxed text-slate-300">
          {entry.date && <p className="tabular-nums text-blue-300">{entry.date}</p>}
          {entry.description && <p>{entry.description}</p>}
          {entry.details && <p>{entry.details}</p>}
        </div>
      </details>
    </li>
  )
}

export function CareerTimeline({ model }: { model: CareerTimelineModel }) {
  const { years, undated } = model
  const latest = years[years.length - 1]
  const [selectedYear, setSelectedYear] = useState(latest?.year)
  const selected = years.find(point => point.year === selectedYear) ?? latest
  const maximum = Math.max(24, Math.ceil(Math.max(...(latest?.groups.map(group => group.total) ?? [0])) / 24) * 24)
  const plotHeight = 176
  const plotWidth = years.length * 100

  return (
    <div className="mt-7 sm:mt-9">
      {selected && (
        <div className="border-y border-slate-800">
          <div className="flex flex-wrap items-baseline justify-between gap-3 pt-5">
            <h3 className="text-lg font-semibold">Cumulative experience and education</h3>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm tabular-nums">
              <span className="text-blue-300">{selected.groups[0].total} months of experience</span>
              <span className="text-slate-300">{selected.groups[1].total} months of education</span>
            </div>
          </div>
          <div className="overflow-x-auto pt-4">
            <div className="flex gap-2" style={{ minWidth: 50 + years.length * 36 }}>
              <div aria-hidden="true" className="flex h-44 flex-col justify-between pr-2 text-right text-xs tabular-nums text-slate-400">
                {[maximum, maximum / 2, 0].map(tick => <span key={tick}>{tick} mo</span>)}
              </div>
              <div className="relative flex flex-1">
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 flex h-44 flex-col justify-between">
                  {[maximum, maximum / 2, 0].map(tick => <div key={tick} className="border-t border-slate-800" />)}
                </div>
                <svg aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-44 w-full overflow-visible"
                  viewBox={`0 0 ${plotWidth} ${plotHeight}`} preserveAspectRatio="none">
                  {latest.groups.map((group, groupIndex) => (
                    <polyline
                      key={group.type}
                      className={`career-growth-line fill-none ${group.type === 'experience' ? 'stroke-blue-400' : 'stroke-slate-300'}`}
                      vectorEffect="non-scaling-stroke"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={years.map((point, index) =>
                        `${index * 100 + 50},${plotHeight * (1 - point.groups[groupIndex].total / maximum)}`,
                      ).join(' ')}
                    />
                  ))}
                </svg>
                {years.map(point => (
                  <button
                    key={point.year}
                    type="button"
                    aria-label={`${point.year}: ${point.groups[0].total} cumulative months of experience, ${point.groups[1].total} cumulative months of education`}
                    aria-pressed={point.year === selected.year}
                    aria-controls="career-year-details"
                    className="relative flex min-w-9 flex-1 flex-col text-slate-400 hover:bg-slate-800/40 hover:text-white aria-pressed:bg-slate-800/50 aria-pressed:text-white"
                    onClick={() => setSelectedYear(point.year)}
                  >
                    <span aria-hidden="true" className="relative block h-44 w-full">
                      {point.groups.map(group => (
                        <span
                          key={group.type}
                          className={`absolute left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full ${group.type === 'experience' ? 'bg-blue-400' : 'bg-slate-300'} ${point.year === selected.year ? 'ring-2 ring-slate-950' : ''}`}
                          style={{ top: `${(1 - group.total / maximum) * 100}%` }}
                        />
                      ))}
                    </span>
                    <span className="block w-full py-3 text-center text-xs font-semibold tabular-nums sm:text-sm">{point.year}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div id="career-year-details" className="border-t border-slate-800 py-5 sm:py-6">
            <h3 className="text-lg font-semibold tabular-nums">{selected.year}</h3>
            <div key={selected.year} className="career-entry mt-3 grid gap-x-10 gap-y-4 sm:grid-cols-2">
              {selected.groups.map(group => (
                <div key={group.type}>
                  <h4 className="flex items-baseline justify-between gap-2 text-base font-semibold text-slate-200">
                    {group.label}
                    <span className="text-sm font-normal tabular-nums text-slate-400">
                      {group.months} {group.months === 1 ? 'month' : 'months'}
                    </span>
                  </h4>
                  {group.entries.length ? (
                    <ul className="divide-y divide-slate-800">
                      {group.entries.map(entry => <CareerEntry key={entry.id} entry={entry} />)}
                    </ul>
                  ) : (
                    <p className="py-4 text-sm text-slate-400">No active entries</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {undated.length > 0 && (
        <div className="mt-5">
          <h3 className="font-semibold text-slate-200">Entries without a date range</h3>
          <ul className="divide-y divide-slate-800">
            {undated.map(entry => <CareerEntry key={entry.id} entry={entry} />)}
          </ul>
        </div>
      )}
    </div>
  )
}
