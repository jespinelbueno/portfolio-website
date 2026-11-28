'use client'

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { ArrowLeft, ArrowRight, Briefcase, ChevronDown, GraduationCap, RotateCcw } from 'lucide-react'
import type { TimelineItem } from '@/data/timeline'
import type { createTimelineOrbit } from './timeline-orbit-scene'
import { leaderLine, orbitLabelLayout } from './timeline-orbit-labels'

type Orbit = ReturnType<typeof createTimelineOrbit>

type Drag = {
  id: number
  x: number
  y: number
  moved: boolean
}

const focusRing = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-300'
const control = `grid h-10 w-10 shrink-0 place-items-center rounded-md border border-slate-700 bg-slate-900/90 text-slate-300 transition-colors hover:border-slate-500 hover:text-white aria-disabled:cursor-default aria-disabled:text-slate-500 ${focusRing}`

function getDate(item: TimelineItem) {
  return item.dateLabel ?? [item.startYear, item.endYear].filter(year => year !== undefined).join(' – ')
}

function getKey(item: TimelineItem) {
  return `${item.type}-${item.title}-${item.institution}-${getDate(item)}`
}

function formatDuration(months: number | null) {
  if (months === null) return ''
  const years = Math.floor(months / 12)
  const remainder = months % 12
  return [years ? `${years} yr` : '', remainder ? `${remainder} mo` : ''].filter(Boolean).join(' ')
}

export function TimelineOrbit({ items }: { items: TimelineItem[] }) {
  const idPrefix = useId()
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const markersRef = useRef<(HTMLButtonElement | null)[]>([])
  const annotationRef = useRef<HTMLDivElement>(null)
  const leaderRef = useRef<HTMLSpanElement>(null)
  const orbitRef = useRef<Orbit | null>(null)
  const dragRef = useRef<Drag | null>(null)
  const [key, setKey] = useState<string | null>(null)
  const [renderedScene, setRenderedScene] = useState<{ items: TimelineItem[]; durations: Orbit['durations'] } | null>(null)
  const selectedIndex = Math.max(0, items.findIndex(item => getKey(item) === key))
  const selectionRef = useRef(selectedIndex)
  const ready = renderedScene?.items === items
  const first = selectedIndex === 0
  const last = selectedIndex === items.length - 1

  useEffect(() => {
    selectionRef.current = selectedIndex
    orbitRef.current?.select(selectedIndex)
  }, [selectedIndex])

  useEffect(() => {
    const annotation = annotationRef.current
    if (!ready || !annotation) return

    const observer = new ResizeObserver(() => orbitRef.current?.redraw())
    observer.observe(annotation)
    return () => observer.disconnect()
  }, [ready, selectedIndex])

  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!stage || !canvas || items.length === 0) return

    let cancelled = false
    let orbit: Orbit | undefined

    function loseContext() {
      orbit?.dispose()
      orbit = undefined
      orbitRef.current = null
      setRenderedScene(null)
    }

    async function start() {
      try {
        const { createTimelineOrbit } = await import('./timeline-orbit-scene')
        if (cancelled || !stage || !canvas) return

        orbit = createTimelineOrbit(canvas, stage, items, selectionRef.current, (columns, width, height) => {
          const annotation = annotationRef.current
          const leader = leaderRef.current
          if (!annotation || !leader) return

          const selection = selectionRef.current
          const layout = orbitLabelLayout(columns, selection, width, height, annotation.offsetHeight)
          const box = layout.annotation
          annotation.style.setProperty('--orbit-annotation-inset', layout.compact ? 'auto 12px 12px' : `${box.y}px auto auto ${box.x}px`)
          annotation.style.setProperty('--orbit-annotation-width', layout.compact ? 'auto' : `${box.width}px`)

          const active = columns[selection]
          const anchorY = layout.compact ? active.baseY : active.y
          const tether = leaderLine(active.x, anchorY, box)
          leader.style.width = `${tether.length}px`
          leader.style.transform = `translate(${active.x}px, ${anchorY}px) rotate(${tether.angle}rad)`

          columns.forEach(({ x, y, baseY, depth }, index) => {
            const marker = markersRef.current[index]
            if (!marker) return

            const style = marker.style
            style.setProperty('--orbit-position', `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`)
            style.setProperty('--orbit-depth', String(Math.round(100 - depth * 40)))
            style.setProperty('--orbit-column-height', `${Math.max(0, baseY - y)}px`)

            const label = layout.labels[index]
            if (!label) return
            const line = leaderLine(x, y, label)
            style.setProperty('--orbit-label-position', `translate(${label.x - x}px, ${label.y - y}px)`)
            style.setProperty('--orbit-label-width', `${label.width}px`)
            style.setProperty('--orbit-label-height', `${label.height}px`)
            style.setProperty('--orbit-leader-length', `${line.length}px`)
            style.setProperty('--orbit-leader-angle', `${line.angle}rad`)
          })
        })
        orbitRef.current = orbit
        setRenderedScene({ items, durations: orbit.durations })
      } catch {
        // The timeline stays interactive when the renderer cannot start.
        if (!cancelled) setRenderedScene(null)
      }
    }

    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      observer.disconnect()
      void start()
    }, { rootMargin: '240px' })
    observer.observe(stage)
    canvas.addEventListener('webglcontextlost', loseContext)

    return () => {
      cancelled = true
      observer.disconnect()
      canvas.removeEventListener('webglcontextlost', loseContext)
      orbit?.dispose()
      orbitRef.current = null
    }
  }, [items])

  function select(index: number) {
    const item = items[index]
    if (!item) return

    if (index === selectedIndex) orbitRef.current?.select(index)
    setKey(getKey(item))
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!ready || !event.isPrimary || event.button !== 0) return
    if (event.target instanceof Element && event.target.closest('[data-orbit-ui]')) return
    dragRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false }
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    if (!drag || drag.id !== event.pointerId) return

    const x = event.clientX - drag.x
    const y = event.clientY - drag.y
    const touch = event.pointerType === 'touch'
    const distance = touch && Math.abs(x) <= Math.abs(y) ? 0 : Math.hypot(x, touch ? 0 : y)
    if (!drag.moved && distance <= 5) return
    if (!drag.moved) {
      drag.moved = true
      event.currentTarget.setPointerCapture(event.pointerId)
      orbitRef.current?.highlight(null)
    }
    drag.x = event.clientX
    drag.y = event.clientY
    orbitRef.current?.rotate(x * 0.011, touch ? 0 : y * 0.005)
  }

  function stopDrag(event: PointerEvent<HTMLDivElement>) {
    if (dragRef.current?.id === event.pointerId) dragRef.current = null
  }

  function moveBetweenMarkers(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return

    let next: number
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowUp':
        next = first ? items.length - 1 : selectedIndex - 1
        break
      case 'ArrowRight':
      case 'ArrowDown':
        next = last ? 0 : selectedIndex + 1
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = items.length - 1
        break
      default:
        return
    }

    event.preventDefault()
    select(next)
    markersRef.current[next]?.focus({ preventScroll: ready })
  }

  if (!items.length) return <p className="py-10 text-sm text-slate-400">No entries to show yet.</p>

  return (
    <div
      ref={stageRef}
      data-orbit={ready ? 'ready' : 'fallback'}
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onPointerUp={stopDrag}
      onPointerCancel={stopDrag}
      onLostPointerCapture={stopDrag}
      className={`career-orbit relative isolate mt-8 min-w-0 overflow-hidden rounded-xl border border-slate-700/70 bg-slate-900/40 sm:mt-10 ${ready ? 'h-[38rem] touch-pan-y cursor-grab bg-[radial-gradient(ellipse_at_center,_#1e293b_0%,_transparent_73%)] active:cursor-grabbing md:h-[36rem]' : 'p-4 sm:p-6 md:min-h-[36rem]'}`}
    >
      <canvas ref={canvasRef} aria-hidden="true" hidden={!ready} className="pointer-events-none absolute inset-0 h-full w-full" />

      <div data-orbit-ui className={`z-[160] flex items-start justify-between gap-2 ${ready ? 'absolute inset-x-0 top-0 p-3 sm:p-6' : 'mb-4'}`}>
        <div className="min-w-0">
          <h3 className="text-sm font-medium text-white">Career data</h3>
          <p className="mt-1 max-w-[13rem] text-xs leading-5 text-slate-400 sm:max-w-none">
            {ready ? 'Drag to orbit. Height shows duration.' : 'Select a milestone.'}
          </p>
          {ready && (
            <p className="mt-1 hidden flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-400 sm:flex">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rotate-45 border border-slate-400" />Education</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 border border-slate-400" />Experience</span>
            </p>
          )}
        </div>
        <div className="flex shrink-0 gap-1 sm:gap-2">
          <button type="button" aria-label="Previous milestone" aria-disabled={first} onClick={() => select(selectedIndex - 1)} className={control}>
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          </button>
          <button type="button" aria-label="Next milestone" aria-disabled={last} onClick={() => select(selectedIndex + 1)} className={control}>
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </button>
          {ready && (
            <button type="button" aria-label="Reset orbit view" title="Reset orbit view" onClick={() => orbitRef.current?.reset(selectedIndex)} className={control}>
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Career milestones"
        className={ready ? 'pointer-events-none absolute inset-0 select-none' : 'grid gap-2 sm:grid-cols-2 lg:grid-cols-3'}
      >
        {items.map((item, index) => {
          const active = index === selectedIndex
          const date = getDate(item)
          const start = item.dateLabel?.split(' – ')[0] ?? item.startYear ?? index + 1
          const Icon = item.type === 'education' ? GraduationCap : Briefcase

          return (
            <button
              key={`${getKey(item)}-${index}`}
              ref={element => { markersRef.current[index] = element }}
              id={`${idPrefix}-entry-${index}`}
              type="button"
              role="tab"
              aria-label={[item.title, date].filter(Boolean).join(', ')}
              aria-selected={active}
              aria-controls={`${idPrefix}-annotation-${index}`}
              tabIndex={active ? 0 : -1}
              title={item.title}
              onClick={() => select(index)}
              onKeyDown={moveBetweenMarkers}
              onPointerEnter={event => {
                if (event.pointerType === 'mouse' && !dragRef.current?.moved) orbitRef.current?.highlight(index)
              }}
              onPointerLeave={() => orbitRef.current?.highlight(null)}
              className={`group text-slate-300 transition-colors hover:text-white aria-selected:text-white ${focusRing} ${ready ? 'orbit-marker pointer-events-auto absolute left-0 top-0 h-10 w-10 rounded-md focus-visible:z-[150] aria-selected:z-[145]' : 'flex min-h-12 items-center gap-3 rounded-md border border-slate-700/70 bg-slate-900/40 px-3 py-2 text-left hover:border-slate-500 aria-selected:border-slate-500'}`}
            >
              {ready ? (
                <>
                  <span aria-hidden="true" className="absolute left-1/2 top-1/2 w-7 -translate-x-1/2 [height:var(--orbit-column-height,0px)]" />
                  {!active && (
                    <>
                      <span aria-hidden="true" className="orbit-marker-leader pointer-events-none absolute left-1/2 top-1/2 h-px origin-left bg-slate-600 group-hover:bg-slate-400" />
                      <span aria-hidden="true" className="orbit-label absolute left-1/2 top-1/2 flex flex-col justify-center gap-0.5 rounded-md border border-slate-700/70 bg-slate-900/90 px-1 text-center group-hover:border-slate-400">
                        <span className="line-clamp-2 text-[10px] font-medium leading-3 sm:text-[11px]">{item.shortTitle ?? item.title}</span>
                        <span className="whitespace-nowrap font-mono text-[9px] leading-none text-slate-400 sm:text-[10px]">{start}</span>
                      </span>
                    </>
                  )}
                </>
              ) : (
                <>
                  <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="min-w-0">
                    <span className="block text-xs leading-4 text-slate-400">{date}</span>
                    <span className="mt-0.5 block text-sm leading-snug">{item.title}</span>
                  </span>
                </>
              )}
            </button>
          )
        })}
      </div>

      {ready && <span ref={leaderRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-[138] h-px origin-left bg-slate-400" />}

      {items.map((item, index) => {
        const active = index === selectedIndex
        const type = item.type === 'education' ? 'Education' : 'Experience'
        const duration = ready ? formatDuration(renderedScene.durations[index]) : ''

        return (
          <div
            key={`${getKey(item)}-${index}`}
            ref={active ? annotationRef : undefined}
            id={`${idPrefix}-annotation-${index}`}
            role="tabpanel"
            aria-labelledby={`${idPrefix}-entry-${index}`}
            data-orbit-ui
            tabIndex={active ? 0 : undefined}
            hidden={!active}
            className={`rounded-lg border border-slate-700 bg-slate-900/95 p-3.5 sm:p-4 ${focusRing} ${ready ? 'orbit-annotation absolute z-[155] max-h-[15rem] cursor-auto overflow-y-auto overscroll-contain shadow-xl' : 'mt-4 max-w-2xl'}`}
          >
            {active && (
              <article>
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] leading-4 text-slate-400">
                  <span>{item.endYear === 'Present' ? 'Current role' : type}</span>
                  <span>{duration || `${index + 1} / ${items.length}`}</span>
                </div>
                <h4 className="mt-2 text-base font-medium leading-tight text-white sm:text-lg">{item.title}</h4>
                <p className="mt-1 text-xs leading-5 text-slate-400">{item.institution}</p>
                <p className="text-xs leading-5 text-slate-400">{getDate(item)}</p>
                {item.description && <p className="mt-2 text-xs leading-5 text-slate-300">{item.description}</p>}
                {item.details && (
                  <details className="group mt-2 border-t border-slate-700/70 pt-1">
                    <summary className={`flex min-h-9 cursor-pointer list-none items-center gap-1.5 rounded text-xs font-medium text-gray-200 marker:content-none [&::-webkit-details-marker]:hidden ${focusRing}`}>
                      <ChevronDown aria-hidden="true" className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
                      More details
                    </summary>
                    <p className="pb-1 text-xs leading-5 text-slate-300">{item.details}</p>
                  </details>
                )}
              </article>
            )}
          </div>
        )
      })}
    </div>
  )
}
