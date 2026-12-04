'use client'

import { useEffect, useRef, useState } from 'react'
import { Menu } from 'lucide-react'
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

const links = [
  { href: '#about', label: 'About' },
  { href: '#what-i-do', label: 'Skills' },
  { href: '#education-experience', label: 'Experience' },
  { href: '#projects', label: 'Projects' },
  { href: '#contact', label: 'Contact' },
]

export function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const pendingSection = useRef<string | null>(null)

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 768px)')
    const closeOnDesktop = () => { if (desktop.matches) setIsOpen(false) }
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [])

  function focusSelectedSection(event: Event) {
    if (!pendingSection.current) return

    const section = document.querySelector<HTMLElement>(pendingSection.current)
    pendingSection.current = null
    if (!section) return

    event.preventDefault()
    section.tabIndex = -1
    section.focus({ preventScroll: true })
    section.scrollIntoView({ block: 'start' })
  }

  return (
    <header className="site-header sticky top-0 z-40 border-b border-slate-800 bg-black">
      <div className="portfolio-container section-inset flex items-center justify-between gap-5">
        <a href="#about" aria-label="Juan Espinel home" className="inline-flex min-h-11 min-w-11 items-center text-3xl font-bold leading-none tracking-[-0.08em] text-white hover:text-slate-300">
          JE
        </a>
        <nav aria-label="Main navigation" className="hidden items-center gap-5 md:flex lg:gap-7">
          {links.map(link => (
            <a
              key={link.href}
              href={link.href}
              className={link.href === '#contact' ? 'button button-outline' : 'inline-flex min-h-11 items-center text-sm font-medium text-slate-300 hover:text-white'}
            >
              {link.label}
            </a>
          ))}
        </nav>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <button type="button" aria-label="Open navigation" className="button button-outline w-11 px-0 md:hidden">
              <Menu aria-hidden="true" size={20} strokeLinecap="square" />
            </button>
          </DialogTrigger>
          <DialogContent
            onCloseAutoFocus={focusSelectedSection}
            aria-describedby={undefined}
            className="nav-dialog left-auto right-0 top-0 max-h-dvh w-full max-w-md translate-x-0 translate-y-0 gap-0 rounded-none border-slate-700 bg-slate-950 p-5 pt-6 text-white sm:rounded-none"
          >
            <DialogTitle className="mb-5 pr-12 text-xl tracking-tight">Navigation</DialogTitle>
            <nav aria-label="Mobile navigation" className="grid divide-y divide-slate-800 border border-slate-800">
              {links.map(link => (
                <DialogClose key={link.href} asChild>
                  <a
                    href={link.href}
                    onClick={() => { pendingSection.current = link.href }}
                    className="flex min-h-12 items-center px-4 py-2 text-base font-medium hover:bg-slate-900"
                  >
                    {link.label}
                  </a>
                </DialogClose>
              ))}
            </nav>
          </DialogContent>
        </Dialog>
      </div>
    </header>
  )
}
