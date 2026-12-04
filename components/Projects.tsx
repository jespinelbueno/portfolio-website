const featuredProject = {
  title: 'FutureScholarsAI',
  category: 'Education technology',
  description: 'An AI-powered student management platform that uses document analysis, natural language processing, and predictive analytics to organize educational records and assess student potential.',
  technologies: ['Next.js 14', 'TypeScript', 'PostgreSQL', 'Prisma', 'TensorFlow.js', 'Natural.js', 'Tesseract.js', 'PDF.js', 'Tailwind CSS', 'shadcn/ui'],
  url: 'https://student-database-app-eta.vercel.app/',
  action: 'View project',
}

const otherProjects = [
  {
    title: 'Chat Application',
    category: 'Real-time messaging',
    description: 'A web chat app with user authentication, password protection, and real-time message delivery.',
    technologies: ['React', 'JavaScript', 'Node.js', 'Express', 'PostgreSQL', 'JWT'],
    url: 'https://juandi-chat-app.vercel.app/',
    action: 'View project',
  },
  {
    title: 'Automatic Email Prep',
    category: 'Desktop automation',
    description: 'A desktop tool that automates composing messages in Outlook without requiring SMTP setup.',
    technologies: ['Python', 'PyAutoGUI', 'Outlook'],
    url: 'https://github.com/jespinelbueno/email-prep',
    action: 'View on GitHub',
  },
]

function ProjectCard({ project, featured = false }: { project: typeof featuredProject; featured?: boolean }) {
  return (
    <article className="flex min-w-0 flex-col border border-slate-800 bg-slate-950">
      {featured && (
        <div className="project-preview grid min-h-40 place-items-center border-b border-slate-700 p-6 sm:min-h-52" aria-hidden="true">
          <div className="grid w-full max-w-[19rem] grid-cols-[1fr_2.5fr] border border-slate-500 bg-slate-950">
            <div className="flex flex-col gap-2.5 border-r border-slate-600 p-3.5">
              <div className="h-2 w-3/4 bg-slate-400" />
              <div className="h-1.5 w-full bg-slate-700" />
              <div className="h-1.5 w-2/3 bg-slate-700" />
            </div>
            <div className="p-3.5">
              <div className="h-2 w-2/5 bg-slate-400" />
              <div className="mt-4 grid h-14 grid-cols-4 items-end gap-2 border-b border-slate-500">
                <div className="h-1/3 bg-slate-600" />
                <div className="h-2/3 bg-slate-500" />
                <div className="h-1/2 bg-slate-600" />
                <div className="h-full bg-slate-300" />
              </div>
              <div className="mt-3 h-1.5 w-3/5 bg-slate-700" />
            </div>
          </div>
        </div>
      )}
      <div className="flex flex-1 flex-col p-5 sm:p-7">
        <p className="text-label text-slate-400">{project.category}</p>
        <h3 className="mt-2 text-2xl font-medium tracking-[-0.035em] sm:text-3xl">{project.title}</h3>
        <p className="mt-3 max-w-lg text-base leading-relaxed text-slate-300">{project.description}</p>
        <ul aria-label="Technologies" className="mb-4 mt-5 flex flex-wrap gap-1.5">
          {project.technologies.map(technology => <li key={technology} className="tech-tag">{technology}</li>)}
        </ul>
        <a
          className="text-link mt-auto self-start"
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${project.action}: ${project.title}`}
        >
          {project.action}
        </a>
      </div>
    </article>
  )
}

export function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-heading" className="section-band">
      <div className="portfolio-container section-inset section-space">
        <h2 id="projects-heading" className="section-title">Selected projects</h2>
        <div className="mt-7 grid gap-4 sm:mt-9 lg:grid-cols-2">
          <ProjectCard project={featuredProject} featured />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {otherProjects.map(project => <ProjectCard key={project.title} project={project} />)}
          </div>
        </div>
      </div>
    </section>
  )
}
