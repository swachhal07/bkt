import { Link } from 'react-router-dom'
import bktLogo from '../assets/bkt-logo-elevate-on-dark.png'
import dugarLogo from '../assets/dugar-logo.png'

/* Address, phone and email are from the BKT Tire Nepal Distributor Facebook
   page (facebook.com/bkttirenepal), kept in step with Contact. */

/* ────────────────────────────────────────────────────────────────────
   FOOTER — rebuilt from a centred stack into a masthead.

   What was wrong: seven blocks — logos, statement, nav, contact line,
   rule, legal, copyright — each centred on its own line down the middle
   of a 7xl shell, separated by 2.5–3.5rem of air. Centring everything
   is what a footer does when it has no structure: the column of text
   ran about a third of the width, both margins stayed empty, and
   nothing in it was ranked, so the developer credit sat at the same
   size and weight as the phone number. None of the site's own
   vocabulary appeared in it either — no hairline rules, no mono
   legends, no ruled rows, none of the devices every section above it
   is built from.

   Now four bands on the full measure, divided by rules:

     A  IDENTITY   the two marks, against the contact details as a ruled
                   three-cell strip
     B  INDEX      the five pages as a ruled row of numbered cells, each
                   wiping green from the left on hover
     C  SIGN-OFF   the statement alone, edge to edge, at the largest
                   scale anywhere on the site
     D  COLOPHON   legal, copyright and credit on one line, in mono at
                   footnote scale — ranked below everything else rather
                   than stacked at the same weight as it

   The statement moved to the floor on the second pass. Set beside the
   contact rows at the top it could only have half the measure, so it
   fitted on one line with the rest of its column empty beside it and a
   dead field of black beneath it — the footer was structured by then,
   but a third of it was doing nothing. Run across the full width at the
   bottom it is the mass rather than a heading above one, it signs the
   page off directly over the fine print, and the space it used to waste
   is the thing you now read.

   Copy unchanged, link for link.
   ──────────────────────────────────────────────────────────────────── */

const nav = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Products' },
  { to: '/about', label: 'About' },
  { to: '/leadership', label: 'Leadership' },
  { to: '/blog', label: 'Blog' },
  { to: '/contact', label: 'Contact' },
]

const contact = [
  { label: 'Visit', value: 'Balaju Industrial District, Kathmandu' },
  {
    label: 'Sales',
    links: [
      { value: '9802780690', href: 'tel:+9779802780690' },
      { value: '9802952894', href: 'tel:+9779802952894' },
    ],
  },
  { label: 'Email', value: 'bktservice@mvdugar.com', href: 'mailto:bktservice@mvdugar.com' },
]

/* Social profiles. Facebook is the distributor's own page (the source of the
   contact details above); the TikTok handle was supplied by the client. */
const socials = [
  { label: 'Facebook', href: 'https://www.facebook.com/bkttirenepal', icon: 'facebook' },
  { label: 'TikTok', href: 'https://www.tiktok.com/@bkt_tires_nepal', icon: 'tiktok' },
]

const SocialIcon = {
  facebook: (p) => (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...p}>
      <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3Z" />
    </svg>
  ),
  tiktok: (p) => (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...p}>
      <path d="M16.6 3h-3v12.1a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.5a5.7 5.7 0 1 0 4.8 5.6V9.2a7 7 0 0 0 4.1 1.3V7.5a4.1 4.1 0 0 1-4.1-4.5Z" />
    </svg>
  ),
}

const Arrow = (p) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

/* Mono legend with the site's square marker, as used above every band on
   Contact and About. */
const Legend = ({ children }) => (
  <span className="flex items-center gap-2.5">
    <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 bg-brand-glow" />
    <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-white/45">
      {children}
    </span>
  </span>
)

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="relative overflow-hidden bg-black text-white">
      <div className="relative mx-auto max-w-[100rem] px-4 sm:px-6 lg:px-10">
        {/* ══ A · IDENTITY ═══════════════════════════════════════════ */}
        {/* Marks and contact on one strip. Both are reference material — who
            this is and how to reach them — so they belong on the same line at
            the same rank, not in a tall column each. */}
        <div className="grid items-center gap-y-10 py-12 lg:py-14 xl:grid-cols-6 xl:gap-y-0">
          <div className="xl:col-span-2">
            {/* The two marks, kept as a lockup and divided by the same
                hairline as before — the one part of the old footer that was
                already doing its job. */}
            <div className="flex items-center justify-center gap-4 xl:justify-start">
              <Link to="/" aria-label="BKT Tyres — home" className="inline-flex">
                <img src={bktLogo} alt="BKT Tyres" className="h-12 w-auto sm:h-14" />
              </Link>
              <span className="h-9 w-px bg-white/20" aria-hidden="true" />
              <img src={dugarLogo} alt="MV Dugar Group" className="h-16 w-auto sm:h-20" />
            </div>

            {/* Socials, under the marks: round buttons that fill brand green
                from the left on hover, like the site's other buttons. */}
            <div className="mt-6 flex items-center justify-center gap-4 xl:justify-start">
              <Legend>Follow us</Legend>
              <ul className="flex items-center gap-2.5">
                {socials.map((s) => {
                  const Icon = SocialIcon[s.icon]
                  return (
                    <li key={s.label}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`BKT Tire Nepal on ${s.label} (opens in a new tab)`}
                        className="group relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-white/5 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-glow"
                      >
                        <span aria-hidden="true" className="absolute inset-0 origin-left scale-x-0 bg-brand transition-transform duration-500 ease-out group-hover:scale-x-100 motion-reduce:transition-none" />
                        <Icon className="relative h-[18px] w-[18px]" />
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>

          {/* Contact (xl and up): pushed to the right edge so the email ends
              flush with CONTACT in the page index below. Each cell is sized to
              its content with the same padding either side of every rule, so
              the gaps stay even however long the address is. Below xl the
              three cells sit centred, side by side from sm, stacked on
              phones. */}
          <dl className="grid grid-cols-1 text-center sm:grid-cols-3 xl:col-span-4 xl:flex xl:justify-end xl:text-left">
            {contact.map((c) => (
              <div
                key={c.label}
                className="border-t border-white/10 py-5 first:border-t-0 sm:border-t-0 sm:border-l sm:px-4 sm:py-2 sm:first:border-l-0 xl:whitespace-nowrap xl:px-8 xl:py-4 xl:first:pl-0 xl:last:pr-0 2xl:px-12"
              >
                <dt className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/40">
                  {c.label}
                </dt>
                <dd className="mt-2 font-sans text-base text-white/85 sm:text-[17px] xl:text-base">
                  {c.links ? (
                    c.links.map((l, i) => (
                      <span key={l.href}>
                        {i > 0 && <span className="text-white/35"> / </span>}
                        <a href={l.href} className="transition-colors hover:text-brand-glow">
                          {l.value}
                        </a>
                      </span>
                    ))
                  ) : c.href ? (
                    <a
                      href={c.href}
                      className="transition-colors hover:text-brand-glow"
                    >
                      {c.value}
                    </a>
                  ) : (
                    c.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* ══ B · INDEX ══════════════════════════════════════════════ */}
        {/* The pages as a numbered index across the full measure. Green wipes
            up from the floor of a cell on hover — the same wipe the buttons
            use, turned to run along the rule instead of across a panel. */}
        <nav
          aria-label="Footer"
          className="grid grid-cols-2 gap-px border-t border-white/10 bg-white/10 lg:grid-cols-6 lg:gap-0 lg:bg-transparent"
        >
          {nav.map((item, i) => (
            /* Below lg: a 2×3 grid of centred cells (six pages fill it evenly),
               ruled by the 1px gap over the white/10 backdrop. From lg up: one
               row of six, ruled by left borders. */
            <Link
              key={item.label}
              to={item.to}
              className={`group relative flex items-baseline justify-center gap-2.5 bg-black py-5 transition-colors hover:text-brand-glow sm:py-6 lg:justify-start lg:gap-3 lg:border-l lg:border-white/10 lg:py-7 ${
                i === 0 ? 'lg:border-l-0 lg:pl-0' : 'lg:pl-8'
              }`}
            >
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-brand-glow transition-transform duration-500 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
              />
              <span className="font-mono text-[10px] tabular-nums text-white/30 transition-colors group-hover:text-brand-glow/70">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="font-wide text-base font-bold uppercase tracking-tight sm:text-xl">
                {item.label}
              </span>
              <Arrow className="ml-auto mr-4 hidden h-4 w-4 lg:block shrink-0 self-center opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100 motion-reduce:transition-none lg:mr-6" />
            </Link>
          ))}
        </nav>

        {/* ══ C · SIGN-OFF ═══════════════════════════════════════════ */}
        {/* The statement, edge to edge. Sized off the viewport so it fills the
            measure at any width rather than sitting at a fixed scale with air
            beside it — the whole point of moving it down here. Uppercase to
            match every other heading on the site; the sentence case it used to
            be set in was the only place that broke. */}
        <div className="border-t border-white/10 pb-10 pt-12 sm:pb-12 sm:pt-16">
          {/* 12vw, not more: set in this face at this weight the line measures
              7.6× its own font size, so 12vw is the largest step that still
              clears the shell's padding at every width and keeps it on one
              line. 12.4 wrapped "Road." onto a second line at 1440. The cap
              holds it to the measure once the shell stops growing at 100rem. */}
          <h2 className="font-wide text-center text-[clamp(2.25rem,12vw,12.4rem)] lg:text-left font-extrabold uppercase leading-[0.82] tracking-[-0.02em]">
            Grip the <span className="text-brand-glow">Road.</span>
          </h2>
        </div>

        {/* ══ D · COLOPHON ═══════════════════════════════════════════ */}
        {/* Everything that is small print, set as small print and on one line,
            rather than as three centred paragraphs at reading size. */}
        {/* Phones: centred stack — links, copyright, credit. From sm up: one
            line, spread across the measure. */}
        <div className="flex flex-col items-center gap-4 border-t border-white/10 pb-10 pt-8 text-center font-mono text-[10px] uppercase leading-relaxed tracking-[0.2em] text-white/40 sm:flex-row sm:justify-between sm:gap-8 sm:pb-8 sm:text-left">
          <p className="order-2 sm:order-1">
            © {year} BKT Tyres. All rights reserved.
          </p>

          <div className="order-1 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 sm:order-2">
            <Link to="/privacy-policy" className="transition-colors hover:text-brand-glow">
              Privacy Policy
            </Link>
            <Link to="/terms" className="transition-colors hover:text-brand-glow">
              Terms &amp; Conditions
            </Link>
          </div>

          <p className="order-3">
            Developed by{' '}
            <a
              href="https://swachhalportfolio.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-glow underline decoration-brand-glow/0 underline-offset-4 transition-colors hover:decoration-brand-glow"
            >
              Swachhal Lamsal
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
