export function Footer() {
  return (
    <footer className="section-band bg-slate-950">
      <div className="portfolio-container section-inset flex flex-wrap items-center justify-between gap-x-5 gap-y-1 py-5">
        <p className="text-sm text-slate-400">© {new Date().getFullYear()} Juan Espinel. All rights reserved.</p>
        <a className="text-link text-slate-300" href="#about">Back to top</a>
      </div>
    </footer>
  )
}
