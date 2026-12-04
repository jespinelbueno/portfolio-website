import Image from 'next/image'

export function About() {
  return (
    <section id="about" aria-labelledby="about-heading">
      <div className="portfolio-container">
        <div className="hero-layout grid border-x border-slate-800 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="section-inset flex flex-col justify-center bg-slate-950 py-12 sm:py-16 lg:py-20">
            <p className="section-label mb-6 sm:mb-7">Juan Espinel</p>
            <h1 id="about-heading" className="hero-title">
              Engineering <br />
              better ways to <br />
              work with data.
            </h1>
            <p className="mt-6 max-w-[34rem] text-base leading-7 text-slate-300 sm:mt-8 sm:text-lg sm:leading-8">
              At R1 RCM, I build tools to analyze healthcare billing, check data quality, and make complex information easier to explore.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 sm:mt-9">
              <a href="#projects" className="button button-primary">Explore my work</a>
              <a href="#contact" className="button button-outline">Get in touch</a>
            </div>
          </div>
          <div className="hero-portrait section-inset flex items-center justify-center border-t border-slate-800 py-10 md:border-l md:border-t-0 lg:py-14">
            <figure className="w-full max-w-[21.25rem] border border-slate-600 bg-slate-950">
              <div className="relative aspect-[1.08] overflow-hidden bg-slate-800">
                <Image
                  src="/images/headshot.jpg"
                  alt="Portrait of Juan Espinel"
                  fill
                  preload
                  sizes="(min-width: 1024px) 340px, (min-width: 768px) 31vw, (min-width: 408px) 340px, calc(100vw - 68px)"
                  className="object-cover object-[center_14%]"
                />
              </div>
              <figcaption className="border-t border-slate-600 p-4 lg:px-5">
                <span className="text-label block text-slate-400">Currently at R1 RCM</span>
                <span className="mt-1.5 block text-sm font-medium leading-5 text-slate-200">Healthcare Data Analytics &amp; Engineering</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  )
}
