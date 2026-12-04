const profiles = [
  { label: 'GitHub', username: 'jespinelbueno', href: 'https://github.com/jespinelbueno' },
  { label: 'LinkedIn', username: 'juan-espinel-bueno', href: 'https://www.linkedin.com/in/juan-espinel-bueno/' },
]

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="section-band">
      <div className="portfolio-container section-inset section-space">
        <div className="grid border border-slate-700 bg-slate-900 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <div className="p-6 sm:p-10 lg:p-12">
            <h2 id="contact-heading" className="section-title">Let’s get in touch.</h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-slate-300">
              Have a question about my work or an idea to share? I’d love to hear from you.
            </p>
            <a className="button button-primary mt-7" href="mailto:juandiegoespinelbueno@gmail.com">Email me</a>
          </div>
          <div className="flex flex-col justify-center border-t border-slate-700 bg-slate-950 p-6 sm:p-10 md:border-l md:border-t-0 lg:p-12">
            <ul className="divide-y divide-slate-700 border-y border-slate-700">
              {profiles.map(profile => (
                <li key={profile.label}>
                  <a
                    className="group flex min-h-14 flex-wrap items-center justify-between gap-x-3 gap-y-1 px-2 py-3 hover:bg-slate-900"
                    href={profile.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="font-medium underline decoration-slate-500 underline-offset-[0.3em] group-hover:decoration-current">{profile.label}</span>
                    <span className="text-sm text-slate-400">{profile.username}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
