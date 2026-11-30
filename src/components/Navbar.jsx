import { useState, useEffect, useRef } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import logo from '../assets/bkt-logo-elevate-on-dark.png' // tagline whitened for the transparent bar
import logoSolid from '../assets/logo-consumer-on_light@2x-1.png'
import MvLogo from './MvLogo'

const pages = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Products' },
  { to: '/about', label: 'About' },
  { to: '/leadership', label: 'Leadership' },
  { to: '/blog', label: 'Blog' },
  { to: '/contact', label: 'Contact Us' },
]

const DEALER_HREF = '/become-a-dealer'
/* Contact lines at the foot of the mobile menu (same as the footer). */
const MENU_PHONES = ['9802780690', '9802952894']
const MENU_EMAIL = 'bktservice@mvdugar.com'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hovered, setHovered] = useState(false)
  const { pathname } = useLocation()

  const isHome = pathname === '/'

  /* The bar stays docked at the top on every page (client request: it used
     to tuck away on scroll-down). Scrolling only switches it from
     see-through to solid on the home hero. No rAF throttle: one comparison
     per event is cheap, and rAF stalls in webviews that throttle it. */
  useEffect(() => {
    const evaluate = () => setScrolled(window.scrollY > 16)
    evaluate()
    window.addEventListener('scroll', evaluate, { passive: true })
    return () => window.removeEventListener('scroll', evaluate)
  }, [])

  /* Mobile menu: lock the page behind it, close on Escape, close when the
     route changes, and close if the window grows to the desktop bar. */
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    const mq = window.matchMedia('(min-width: 1280px)')
    const onWide = () => mq.matches && setOpen(false)
    window.addEventListener('keydown', onKey)
    mq.addEventListener('change', onWide)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
      mq.removeEventListener('change', onWide)
    }
  }, [open])
  useEffect(() => setOpen(false), [pathname])

  /* The sheet opens right under the bar, whatever height the bar is. */
  const headerRef = useRef(null)
  useEffect(() => {
    const el = headerRef.current
    if (!el) return
    const set = () => document.documentElement.style.setProperty('--nav-h', `${el.offsetHeight}px`)
    set()
    const ro = new ResizeObserver(set)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Transparent only at the top of the dark home hero — becomes solid
  // on scroll, when the mobile menu is open, or on hover.
  const transparent = isHome && !scrolled && !open && !hovered

  const linkBase = 'text-lg font-medium transition-colors'
  const linkClass = ({ isActive }) =>
    `${linkBase} ${
      transparent
        ? 'text-white hover:text-white/80 [text-shadow:0_1px_10px_rgba(0,0,0,0.7)]'
        : isActive
          ? 'text-brand'
          : 'text-ink hover:text-brand'
    }`

  return (
    <header
      ref={headerRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      /* Colour/shadow fade timing lives in `.nav-bar` in index.css. */
      className={`nav-bar fixed inset-x-0 top-0 z-40 ${
        transparent
          ? 'border-b border-transparent bg-transparent'
          : 'border-b border-gray-200 bg-white/90 backdrop-blur'
      } ${
        /* Shadow whenever the bar is solid, so it always sits above the page
           rather than butting flat against it — deeper once scrolled, since the
           bar is then genuinely floating over content. Fades in `.nav-bar`. */
        transparent
          ? 'shadow-none'
          : scrolled
            ? 'shadow-[0_14px_34px_-16px_rgba(22,24,28,0.4)]'
            : 'shadow-[0_8px_24px_-18px_rgba(22,24,28,0.32)]'
      }`}
    >
      {/* Brand-green hairline wipes across the foot of the bar once the page
          scrolls, the same left-origin wipe the buttons use. */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-brand transition-transform duration-700 ease-out motion-reduce:hidden ${
          scrolled ? 'scale-x-100 delay-100' : 'scale-x-0'
        }`}
      />
      {/* Three columns from xl: logo left, page links centred, the dealer
          button right. The two outer columns are flex-1 so they
          always match in width, which keeps the middle truly centred. */}
      <nav className="relative flex items-center px-4 py-5 sm:px-6 xl:px-10">
        {/* Logo (left) */}
        <div className="flex items-center gap-3 sm:gap-4 xl:flex-1">
          {/* Over the hero (see-through bar) the "MV Dugar Group" line is
              white; on the solid bar (scrolled, or the bar hovered) it fades
              to the logo's red. */}
          <MvLogo
            white={transparent}
            className={`h-14 shrink-0 transition-[filter] duration-300 sm:h-16 ${
              transparent ? '[filter:drop-shadow(0_1px_3px_rgba(0,0,0,0.55))]' : ''
            }`}
          />
          <span
            className={`h-8 w-px transition-colors duration-300 ${
              transparent ? 'bg-white/40' : 'bg-gray-300'
            }`}
            aria-hidden="true"
          />
          <Link to="/" className="flex items-center" aria-label="BKT Tyres — home">
            <img
              src={transparent ? logo : logoSolid}
              alt="BKT Tyres"
              className={`h-12 w-auto transition-[filter] duration-300 sm:h-14 ${
                transparent ? '[filter:drop-shadow(0_1px_3px_rgba(0,0,0,0.55))]' : ''
              }`}
            />
          </Link>
        </div>

        {/* Page links (centre) */}
        <div className="hidden items-center gap-8 xl:flex 2xl:gap-10">
          {pages.map((p) => (
            <NavLink key={p.to} to={p.to} end={p.to === '/'} className={linkClass}>
              {p.label}
            </NavLink>
          ))}
        </div>

        {/* Dealer button (right) */}
        <div className="hidden flex-1 items-center justify-end gap-6 xl:flex 2xl:gap-7">
          <Link
            to={DEALER_HREF}
            className={`group relative inline-flex items-center gap-2.5 overflow-hidden whitespace-nowrap rounded-full border px-7 py-3.5 text-base font-semibold transition-colors duration-300 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
              transparent
                ? 'border-white/40 bg-transparent text-white'
                : 'border-brand text-brand'
            }`}
          >
            <span aria-hidden="true" className="absolute inset-0 origin-left scale-x-0 bg-brand transition-transform duration-500 ease-out group-hover:scale-x-100 motion-reduce:transition-none" />
            <span className="relative">Become a dealer</span>
            <svg className="relative h-4 w-4 transition-transform duration-500 ease-out group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </div>

        {/* Mobile toggle */}
        <div className="ml-auto flex items-center xl:hidden">
          {/* Three bars that fold into an ×. */}
          <button
            type="button"
            className={`relative -mr-2 flex h-11 w-11 items-center justify-center rounded-full xl:hidden ${
              transparent ? 'text-white' : 'text-ink'
            }`}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden="true" className="relative block h-4 w-6">
              <span className={`menu-bar top-0 ${open ? 'translate-y-[7px] rotate-45' : ''}`} />
              <span className={`menu-bar top-[7px] ${open ? 'scale-x-0 opacity-0' : ''}`} />
              <span className={`menu-bar top-[14px] ${open ? '-translate-y-[7px] -rotate-45' : ''}`} />
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile menu: a full-height carbon sheet under the bar, in the
          footer's language: numbered rows, wide uppercase type, the current
          page in logo green behind the tread ticks, and the site's green
          wipe on tap. Rows rise in one after another as it opens. */}
      {open && (
        <div
          id="mobile-menu"
          /* absolute + explicit height, not `fixed inset-0`: the bar's
             backdrop blur makes it the containing block for fixed children. */
          className="mobile-menu absolute inset-x-0 top-full h-[calc(100dvh-var(--nav-h,97px))] overflow-y-auto overscroll-contain bg-carbon text-white xl:hidden"
        >
          <div className="flex min-h-full flex-col px-5 pb-8 pt-4 sm:px-8">
            <ul className="list-none p-0">
              {pages.map((p, i) => (
                <li key={p.to} className="mobile-menu-row border-b border-white/10" style={{ '--i': i }}>
                  <NavLink
                    to={p.to}
                    end={p.to === '/'}
                    onClick={() => setOpen(false)}
                    className="group relative flex items-center gap-4 overflow-hidden py-4"
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          aria-hidden="true"
                          className="absolute inset-y-0 -left-5 -right-5 origin-left scale-x-0 bg-brand transition-transform duration-500 ease-out group-hover:scale-x-100 group-active:scale-x-100 sm:-left-8 sm:-right-8"
                        />
                        <span className={`relative w-7 font-mono text-xs ${isActive ? 'text-brand-glow' : 'text-white/40'} group-hover:text-white`}>
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span
                          className={`relative flex-1 font-wide text-[clamp(1.6rem,7vw,2.25rem)] font-extrabold uppercase leading-none tracking-tight ${
                            isActive ? 'text-brand-glow' : 'text-white'
                          } group-hover:text-white`}
                        >
                          {p.label}
                        </span>
                        {isActive ? (
                          <span aria-hidden="true" className="relative flex gap-1">
                            <span className="h-4 w-1.5 -skew-x-[20deg] rounded-[1px] bg-brand-glow" />
                            <span className="h-4 w-1.5 -skew-x-[20deg] rounded-[1px] bg-[#22b14c]" />
                            <span className="h-4 w-1.5 -skew-x-[20deg] rounded-[1px] bg-white group-hover:bg-white" />
                          </span>
                        ) : (
                          <svg aria-hidden="true" className="relative h-5 w-5 text-white/40 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M5 12h14M13 6l6 6-6 6" />
                          </svg>
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className="mobile-menu-row mt-auto pt-10" style={{ '--i': pages.length }}>
              {/* The site's dark-surface button: translucent fill, hairline,
                  brand green wiping in from the left. */}
              <Link
                to={DEALER_HREF}
                onClick={() => setOpen(false)}
                className="group relative flex items-center justify-between overflow-hidden rounded-xl border border-white/15 bg-white/5 px-6 py-5"
              >
                <span aria-hidden="true" className="absolute inset-0 origin-left scale-x-0 bg-brand transition-transform duration-500 ease-out group-hover:scale-x-100 group-active:scale-x-100" />
                <span className="relative font-wide text-lg font-extrabold uppercase tracking-tight">Become a dealer</span>
                <svg aria-hidden="true" className="relative h-5 w-5 transition-transform duration-300 group-hover:translate-x-1.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>

              {/* Contact: two full-width rows ruled like the links above —
                  round icon, small label, then the numbers / address. */}
              <ul className="mt-6 list-none border-t border-white/10 p-0 font-sans">
                <li className="flex items-center gap-4 border-b border-white/10 py-4">
                  <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/[0.07] text-brand-glow">
                    <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">Call sales</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-base font-semibold tabular-nums">
                      {MENU_PHONES.map((ph, i) => (
                        <span key={ph} className="flex items-center gap-2">
                          {i > 0 && <span aria-hidden="true" className="text-white/25">/</span>}
                          <a href={`tel:+977${ph}`} className="text-white hover:text-brand-glow">
                            {ph}
                          </a>
                        </span>
                      ))}
                    </p>
                  </div>
                </li>
                <li className="border-b border-white/10">
                  <a href={`mailto:${MENU_EMAIL}`} className="group flex items-center gap-4 py-4">
                    <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/[0.07] text-brand-glow">
                      <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2.5" y="4.5" width="19" height="15" rx="2" />
                        <path d="m3 6 9 7 9-7" />
                      </svg>
                    </span>
                    <span className="min-w-0">
                      <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">Email us</span>
                      <span className="mt-0.5 block truncate text-base font-semibold text-white group-hover:text-brand-glow">{MENU_EMAIL}</span>
                    </span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
