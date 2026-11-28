'use client'

import { useEffect, useId, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import { ChevronDown, Code2, Database, ShieldCheck, Workflow } from 'lucide-react'
import type { createSkillsMap } from './skills-map-scene'

const skills = [
  {
    name: 'Data engineering & analytics',
    label: 'Data engineering',
    icon: Database,
    description: 'Build quality checks for healthcare billing data and share the results through dashboards and interactive apps.',
    tools: ['Python', 'SQL', 'Apache Spark', 'Databricks', 'Snowflake', 'Power BI'],
  },
  {
    name: 'Software engineering',
    label: 'Software',
    icon: Code2,
    description: 'Build full-stack web apps with sign-in, real-time messaging, and AI-assisted document analysis.',
    tools: ['TypeScript', 'React', 'Next.js', 'Node.js', 'PostgreSQL'],
  },
  {
    name: 'Workflow automation',
    label: 'Automation',
    icon: Workflow,
    description: 'Automate recruitment email workflows and build desktop tools that prepare routine messages.',
    tools: ['Power Automate', 'PyAutoGUI'],
  },
  {
    name: 'Cybersecurity & forensics',
    label: 'Cybersecurity',
    icon: ShieldCheck,
    description: 'Graduate training in network traffic analysis and digital forensics.',
    tools: ['Linux', 'Wireshark', 'Nmap', 'Forensic Toolkit (FTK)'],
  },
]

type Scene = ReturnType<typeof createSkillsMap>

const focusRing = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gray-300'

export function WhatIDo() {
  const id = useId()
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const labelsRef = useRef<(HTMLButtonElement | null)[]>([])
  const rowsRef = useRef<(HTMLLIElement | null)[]>([])
  const sceneRef = useRef<Scene | null>(null)
  const selectedRef = useRef<number | null>(0)
  const [selected, setSelected] = useState<number | null>(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!stage || !canvas) return

    let cancelled = false

    function loseContext() {
      sceneRef.current?.dispose()
      sceneRef.current = null
      setReady(false)
    }

    async function start() {
      try {
        const { createSkillsMap } = await import('./skills-map-scene')
        if (cancelled || !canvas || !stage) return

        sceneRef.current = createSkillsMap(canvas, stage, selectedRef.current, (index, x, y) => {
          labelsRef.current[index]?.style.setProperty('--skill-position', `translate3d(${x}px, ${y}px, 0) translateX(-50%)`)
        })
        setReady(true)
      } catch {
        // The skill controls stay usable when WebGL is unavailable.
        if (!cancelled) setReady(false)
      }
    }

    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      observer.disconnect()
      void start()
    }, { rootMargin: '180px' })
    observer.observe(stage)
    canvas.addEventListener('webglcontextlost', loseContext)

    return () => {
      cancelled = true
      observer.disconnect()
      canvas.removeEventListener('webglcontextlost', loseContext)
      sceneRef.current?.dispose()
      sceneRef.current = null
    }
  }, [])

  function select(index: number | null, reveal = false) {
    selectedRef.current = index
    setSelected(index)
    sceneRef.current?.select(index)

    if (reveal && index !== null) {
      requestAnimationFrame(() => {
        if (selectedRef.current === index) rowsRef.current[index]?.scrollIntoView({ block: 'nearest' })
      })
    }
  }

  function moveOverMap(event: PointerEvent<HTMLDivElement>) {
    const scene = sceneRef.current
    if (!scene || event.pointerType !== 'mouse') return

    const bounds = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - bounds.left
    const y = event.clientY - bounds.top
    const label = event.target instanceof Element ? event.target.closest('[data-skill-label]') : null
    const index = label ? Number(label.getAttribute('data-skill-label')) : scene.pick(x, y)
    event.currentTarget.style.cursor = index === null ? '' : 'pointer'
    scene.highlight(index)
    scene.tilt((x / bounds.width) * 2 - 1, (y / bounds.height) * 2 - 1)
  }

  function selectFromCanvas(event: MouseEvent<HTMLCanvasElement>) {
    const bounds = event.currentTarget.getBoundingClientRect()
    const index = sceneRef.current?.pick(event.clientX - bounds.left, event.clientY - bounds.top)
    if (index !== null && index !== undefined) select(index, true)
  }

  return (
    <section id="what-i-do" aria-labelledby="what-i-do-heading" className="border-t border-slate-700/60 py-16 sm:py-20">
      <h2 id="what-i-do-heading" className="section-title">What I do</h2>

      <div className="mt-7 grid min-w-0 grid-cols-1 rounded-xl border border-slate-700/70 bg-slate-900/40 sm:mt-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.06fr)]">
        <div className="flex min-w-0 flex-col border-b border-slate-700/70 lg:border-b-0 lg:border-r">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-4 pt-4 sm:px-5 sm:pt-5">
            <p className="text-sm font-medium text-gray-200">Skills map</p>
            <p className="text-xs text-slate-400">Select a module to explore.</p>
          </div>
          <div
            ref={stageRef}
            data-skills-map={ready ? 'ready' : 'fallback'}
            onPointerMove={moveOverMap}
            onPointerLeave={event => {
              event.currentTarget.style.cursor = ''
              sceneRef.current?.highlight(null)
              sceneRef.current?.tilt(0, 0)
            }}
            className="relative isolate min-h-[16rem] flex-1 overflow-hidden rounded-bl-xl bg-[radial-gradient(ellipse_at_center,_#1e293b_0%,_transparent_72%)] sm:min-h-[20rem] lg:min-h-[22rem]"
          >
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              hidden={!ready}
              onClick={selectFromCanvas}
              className="absolute inset-0 h-full w-full"
            />
            <div role="group" aria-label="Skills map controls" className={ready ? 'pointer-events-none absolute inset-0' : 'absolute inset-x-4 inset-y-5 grid grid-cols-2 gap-2 sm:inset-x-8 sm:gap-3'}>
              {skills.map(({ name, label, icon: Icon }, index) => (
                <button
                  key={name}
                  ref={button => { labelsRef.current[index] = button }}
                  type="button"
                  data-skill-label={index}
                  aria-label={name}
                  aria-pressed={selected === index}
                  aria-controls={`${id}-tools-${index}`}
                  onClick={() => select(index, true)}
                  className={`border border-slate-700 bg-slate-900/95 font-medium text-slate-300 transition-colors hover:border-slate-400 hover:text-white aria-pressed:border-gray-300 aria-pressed:text-white ${focusRing} ${ready
                    ? 'pointer-events-auto absolute left-0 top-0 min-h-8 whitespace-nowrap rounded px-2 text-[10px] [transform:var(--skill-position)] sm:text-xs'
                    : 'flex min-w-0 flex-col items-center justify-center gap-2 rounded-md px-2 py-3 text-center text-xs sm:text-sm'}`}
                >
                  {!ready && <Icon aria-hidden="true" className="h-5 w-5" />}
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <ul aria-label="Skill descriptions" className="min-w-0 divide-y divide-slate-700/70">
          {skills.map(({ name, icon: Icon, description, tools }, index) => {
            const active = selected === index

            return (
              <li
                key={name}
                ref={row => { rowsRef.current[index] = row }}
                data-active={active}
                onMouseEnter={() => sceneRef.current?.highlight(index)}
                onMouseLeave={() => sceneRef.current?.highlight(null)}
                className="group relative scroll-mb-4 scroll-mt-24 px-4 pb-4 pt-3 first:rounded-tr-xl last:rounded-b-xl sm:px-5 lg:last:rounded-bl-none data-[active=true]:bg-slate-900/60"
              >
                {active && <span aria-hidden="true" className="absolute inset-y-3 left-0 w-0.5 rounded-full bg-slate-300" />}
                <h3>
                  <button
                    type="button"
                    aria-expanded={active}
                    aria-controls={`${id}-tools-${index}`}
                    onClick={() => select(active ? null : index)}
                    className={`flex min-h-11 w-full items-center gap-3 rounded text-left text-sm font-medium text-white sm:text-base ${focusRing}`}
                  >
                    <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400 group-data-[active=true]:text-gray-200" />
                    <span className="min-w-0 grow">{name}</span>
                    <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400 motion-safe:transition-transform group-data-[active=true]:rotate-180" />
                  </button>
                </h3>
                <p className="pl-7 text-sm leading-6 text-slate-300">{description}</p>
                <div id={`${id}-tools-${index}`} hidden={!active} className="pl-7">
                  <ul aria-label={`${name} tools`} className="mt-2 flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-[11px] leading-5 text-slate-400">
                    {tools.map(tool => <li key={tool}>{tool}</li>)}
                  </ul>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
