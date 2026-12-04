import { ChartNoAxesColumnIncreasing, PanelsTopLeft, ScanLine, Workflow } from 'lucide-react'

const skills = [
  {
    name: 'Data engineering & analytics',
    icon: ChartNoAxesColumnIncreasing,
    description: 'Build quality checks for healthcare billing data and share the results through dashboards and interactive apps.',
    tools: ['Python', 'SQL', 'Apache Spark', 'Databricks', 'Snowflake', 'Power BI'],
  },
  {
    name: 'Software engineering',
    icon: PanelsTopLeft,
    description: 'Build full-stack web apps with sign-in, real-time messaging, and AI-assisted document analysis.',
    tools: ['TypeScript', 'React', 'Next.js', 'Node.js', 'PostgreSQL'],
  },
  {
    name: 'Workflow automation',
    icon: Workflow,
    description: 'Automate recruitment email workflows and build desktop tools that prepare routine messages.',
    tools: ['Power Automate', 'PyAutoGUI'],
  },
  {
    name: 'Cybersecurity & forensics',
    icon: ScanLine,
    description: 'Graduate training in network traffic analysis and digital forensics.',
    tools: ['Linux', 'Wireshark', 'Nmap', 'Forensic Toolkit (FTK)'],
  },
]

export function WhatIDo() {
  return (
    <section id="what-i-do" aria-labelledby="what-i-do-heading" className="section-band">
      <div className="portfolio-container section-inset section-space">
        <h2 id="what-i-do-heading" className="section-title">What I do</h2>
        <ul className="tile-grid mt-7 grid sm:mt-9 sm:grid-cols-2 lg:grid-cols-4">
          {skills.map(({ name, icon: Icon, description, tools }) => (
            <li key={name} className="flex min-w-0 flex-col bg-slate-950 p-5 sm:p-6">
              <div className="mb-6 grid h-10 w-10 place-items-center border border-slate-700 bg-slate-900 text-slate-200">
                <Icon aria-hidden="true" strokeLinecap="square" strokeLinejoin="miter" size={19} />
              </div>
              <h3 className="text-xl font-medium leading-tight tracking-tight">{name}</h3>
              <p className="mt-3 flex-1 text-base leading-relaxed text-slate-300">{description}</p>
              <ul aria-label={`${name} tools`} className="mt-6 flex flex-wrap gap-1.5 border-t border-slate-800 pt-4">
                {tools.map(tool => <li key={tool} className="tech-tag">{tool}</li>)}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
