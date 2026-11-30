import { useState, useEffect, useRef } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import logo from '../assets/bkt-logo-elevate-on-dark.png' // tagline whitened for the transparent bar
import logoSolid from '../assets/logo-consumer-on_light@2x-1.png'
import dugarLogo from '../assets/dugar-logo.png'

const pages = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Products' },
  { to: '/about', label: 'About' },
  { to: '/leadership', label: 'Leadership' },
  { to: '/blog', label: 'Blog' },
  { to: '/contact', label: 'Contact Us' },
]

const DEALER_HREF = '/become-a-dealer'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [tucked, setTucked] = useState(false)
  const lastY = useRef(0)
  const { pathname } = useLocation()

  const isHome = pathname === '/'

  /* Scroll direction: the bar tucks away going down and returns coming up.
     DELTA gives the gesture slack so trackpad jitter — or the browser's own
     scroll-anchoring nudge when an image finishes loading — can't flicker it. */
  useEffect(() => {
    const HIDE_BELOW = 140 // never tuck over the top of the page
    const DELTA = 8 // ignore movement smaller than this

    const evaluate = () => {
      const y = Math.max(0, window.scrollY)
      setScrolled(y > 16)

      const moved = y - lastY.current
      if (Math.abs(moved) > DELTA) {
        setTucked(y > HIDE_BELOW && moved > 0)
        lastY.current = y
      } else if (y <= HIDE_BELOW) {
        setTucked(false)
        lastY.current = y
      }
    }

    /* Reads two numbers and sets two booleans — cheap enough to run on the
       event itself. No rAF throttle: it would only defer the work by a frame
       and stalls outright in webviews that throttle animation callbacks. */
    lastY.current = Math.max(0, window.scrollY)
    evaluate()
    window.addEventListener('scroll', evaluate, { passive: true })
    return () => window.removeEventListener('scroll', evaluate)
  }, [])

  /* Route change lands at the top of a new page — never behind a hidden bar. */
  useEffect(() => {
    setTucked(false)
    lastY.current = 0
  }, [pathname])

  /* Hold the bar in place whenever it's being used: pointer over it, mobile
     menu open, or keyboard focus somewhere inside it. */
  const hidden = tucked && !hovered && !open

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
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      /* React's onFocus bubbles, so tabbing into any link brings the bar back. */
      onFocus={() => setTucked(false)}
      /* Slide/fade timing lives in `.nav-bar` in index.css — tune it with
         --nav-tuck-duration there, not with utilities here. */
      className={`nav-bar fixed inset-x-0 top-0 z-40 ${hidden ? 'nav-bar--hidden' : ''} ${
        transparent
          ? 'border-b border-transparent bg-transparent'
          : 'border-b border-gray-200 bg-white/90 backdrop-blur'
      } ${
        /* Shadow whenever the bar is solid, so it always sits above the page
           rather than butting flat against it — deeper once scrolled, since the
           bar is then genuinely floating over content. Fades in `.nav-bar`. */
        transparent || hidden
          ? 'shadow-none'
          : scrolled
            ? 'shadow-[0_14px_34px_-16px_rgba(22,24,28,0.4)]'
            : 'shadow-[0_8px_24px_-18px_rgba(22,24,28,0.32)]'
      }`}
    >
      {/* Brand-green hairline wipes across the foot of the bar as it docks back
          in — the same left-origin wipe the buttons use. */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-brand transition-transform duration-700 ease-out motion-reduce:hidden ${
          scrolled && !hidden ? 'scale-x-100 delay-100' : 'scale-x-0'
        }`}
      />
      {/* Three columns from xl: logo left, page links centred, the dealer
          button right. The two outer columns are flex-1 so they
          always match in width, which keeps the middle truly centred. */}
      <nav className="relative flex items-center px-4 py-5 sm:px-6 xl:px-10">
        {/* Logo (left) */}
        <div className="flex items-center gap-3 sm:gap-4 xl:flex-1">
          <img
            src={dugarLogo}
            alt="MV Dugar Group"
            className={`h-14 w-auto transition-[filter] duration-300 sm:h-16 ${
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
          <button
            type="button"
            className={`xl:hidden ${transparent ? 'text-white' : 'text-ink'}`}
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              {open ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-gray-200 bg-white xl:hidden">
          <div className="flex flex-col px-4 py-2">
            {pages.map((p) => (
              <NavLink
                key={p.to}
                to={p.to}
                end={p.to === '/'}
                onClick={() => setOpen(false)}
                className="text-base font-medium text-ink hover:text-brand"
              >
                <span className="block py-3">{p.label}</span>
              </NavLink>
            ))}

            <Link
              to={DEALER_HREF}
              onClick={() => setOpen(false)}
              className="mt-3 mb-2 rounded-full border border-brand px-6 py-3 text-center text-sm font-semibold text-brand hover:bg-brand hover:text-white"
            >
              Become a dealer
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
