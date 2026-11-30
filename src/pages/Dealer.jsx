import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import TreadKicker from '../components/TreadKicker'
import { api, apiEnabled } from '../lib/api'
import { mailEnabled, sendMail } from '../lib/web3forms'
import sectorOtr from '../assets/sector-otr.webp'
import sectorAgri from '../assets/sector-agriculture.webp'

/* ────────────────────────────────────────────────────────────────────
   BECOME A DEALER — its own page, separate from the Contact sheet.

     A  MASTHEAD   pitch + two photo slabs (the two ranges a dealer stocks)
     B  HOW IT WORKS   four steps on skewed brand slabs
     C  APPLY      carbon aside + the application form

   Copy sticks to what the distributor already says elsewhere on the site
   (genuine stock, full warranty, technical help, nationwide dispatch).
   Margins, credit and territory terms are the client's to state, so the
   page promises a conversation about them rather than numbers.

   The form saves the application for /admin (when the API is connected) and
   emails it to the team through Web3Forms (when VITE_WEB3FORMS_KEY is set).
   With neither, it falls back to a mailto. Phones and email match Contact
   and the footer.
   ──────────────────────────────────────────────────────────────────── */

const PHONES = [
  { display: '9802780690', href: '+9779802780690' },
  { display: '9802952894', href: '+9779802952894' },
]
const EMAIL = 'bktservice@mvdugar.com'

const steps = [
  { title: 'Apply', desc: 'Tell us about your business with the form below. Five minutes.' },
  { title: 'We call you', desc: 'Our team rings back to talk through your area and your customers.' },
  { title: 'Agree terms', desc: 'Range, pricing and stock levels, set out for your location.' },
  { title: 'Start selling', desc: 'First stock delivered, and our team on the phone from day one.' },
]

/* Nepal's seven provinces, for "where do you want the dealership". */
const provinces = ['Koshi', 'Madhesh', 'Bagmati', 'Gandaki', 'Lumbini', 'Karnali', 'Sudurpashchim']

/* The application fields, exactly the set the client asked for. `msg` is
   the error shown when one is left empty. */
const fields = [
  { k: 'name', label: 'Full name', ac: 'name', msg: 'Please tell us your full name.' },
  { k: 'phone', label: 'Phone number', type: 'tel', ac: 'tel', hint: '98XXXXXXXX', msg: 'A number we can call you back on.' },
  { k: 'email', label: 'Email', type: 'email', ac: 'email', msg: 'We need an email to reply to you.' },
  { k: 'location', label: 'Where is your interested dealership location?', options: provinces, msg: 'Choose the province you want to sell in.' },
  { k: 'age', label: 'Your age', type: 'number', msg: 'Please tell us your age.' },
  { k: 'education', label: 'Education', hint: 'e.g. +2, Bachelor’s', msg: 'Please tell us your education.' },
  { k: 'business', label: 'What is your current or past business?', hint: 'e.g. Tyre shop in Bharatpur since 2015', wide: true, msg: 'Tell us about your current or past business.' },
]

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const REQUIRED = fields.map((f) => f.k)

const blankForm = () => Object.fromEntries(REQUIRED.map((k) => [k, '']))

const Arrow = (p) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

/* Boxed field, as on the Contact sheet: fog tile with the label inside,
   white with a brand edge while focused. */
const Box = ({ id, label, required = false, error, className = '', children }) => (
  <div className={className}>
    <label
      htmlFor={id}
      className={`block cursor-text rounded-xl border px-4 pb-3 pt-3 transition-colors duration-300 focus-within:border-brand focus-within:bg-white ${
        error ? 'border-rust bg-white' : 'border-transparent bg-fog hover:border-ink/15'
      }`}
    >
      <span className="block font-sans text-xs font-semibold text-ash">
        {label}
        {required && <span className="ml-0.5 text-brand">*</span>}
      </span>
      {children}
    </label>
    {error && (
      <p id={`err-${id}`} className="mt-1.5 pl-1 font-sans text-sm text-rust">
        {error}
      </p>
    )}
  </div>
)

const inputCls =
  'mt-1 block w-full appearance-none rounded-none border-0 bg-transparent p-0 font-sans text-base text-ink placeholder:text-ink/30 focus:outline-none'

/* Custom dropdown in the same fog tile as the text fields. A native
   <select> opens the browser's own grey list, which can't be styled; this
   is a button + listbox instead, with the keyboard behaviour of a select:
   ↑/↓ move, Enter/Space pick, Esc closes, a letter jumps to that name.
   Built as a div (not a <label> like Box) so clicks inside the open list
   aren't forwarded back to the button. */
function PickBox({ id, label, placeholder, options, value, error, onChange }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const wrapRef = useRef(null)
  const btnRef = useRef(null)
  const listRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const close = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    listRef.current?.focus()
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  useEffect(() => {
    if (open) listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' })
  }, [active, open])

  const openList = () => {
    setActive(Math.max(0, options.indexOf(value)))
    setOpen(true)
  }
  const pick = (i) => {
    onChange(options[i])
    setOpen(false)
    btnRef.current?.focus()
  }

  const onListKey = (e) => {
    if (e.key === 'ArrowDown') setActive((a) => Math.min(options.length - 1, a + 1))
    else if (e.key === 'ArrowUp') setActive((a) => Math.max(0, a - 1))
    else if (e.key === 'Home') setActive(0)
    else if (e.key === 'End') setActive(options.length - 1)
    else if (e.key === 'Enter' || e.key === ' ') pick(active)
    else if (e.key === 'Escape' || e.key === 'Tab') {
      setOpen(false)
      if (e.key === 'Escape') btnRef.current?.focus()
      return
    } else if (/^[a-z]$/i.test(e.key)) {
      const i = options.findIndex((o) => o.toLowerCase().startsWith(e.key.toLowerCase()))
      if (i >= 0) setActive(i)
    } else return
    e.preventDefault()
  }

  return (
    <div ref={wrapRef} className="relative">
      <div
        className={`rounded-xl border px-4 pb-3 pt-3 transition-colors duration-300 ${
          open ? 'border-brand bg-white' : error ? 'border-rust bg-white' : 'border-transparent bg-fog hover:border-ink/15'
        }`}
      >
        <span id={`${id}-label`} className="block font-sans text-xs font-semibold text-ash">
          {label}
          <span className="ml-0.5 text-brand">*</span>
        </span>
        <button
          ref={btnRef}
          id={id}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby={`${id}-label ${id}`}
          aria-invalid={!!error}
          aria-describedby={error ? `err-${id}` : undefined}
          onClick={() => (open ? setOpen(false) : openList())}
          onKeyDown={(e) => {
            if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
              e.preventDefault()
              openList()
            }
          }}
          className="mt-1 flex w-full items-center justify-between gap-3 text-left font-sans text-base focus:outline-none"
        >
          <span className={value ? 'text-ink' : 'text-ink/30'}>{value || placeholder}</span>
          <svg
            className={`h-4 w-4 shrink-0 text-ash transition-transform duration-300 ${open ? 'rotate-180 text-brand' : ''}`}
            viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>

      {open && (
        <ul
          ref={listRef}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={`${id}-label`}
          aria-activedescendant={`${id}-opt-${active}`}
          onKeyDown={onListKey}
          className="anim-pop absolute inset-x-0 top-full z-30 mt-2 max-h-96 overflow-auto rounded-xl border border-ink/10 bg-white p-1.5 shadow-[0_18px_40px_-14px_rgba(22,24,28,0.35)] focus:outline-none"
          style={{ transformOrigin: 'top center' }}
        >
          {options.map((o, i) => {
            const selected = o === value
            return (
              <li
                key={o}
                id={`${id}-opt-${i}`}
                role="option"
                aria-selected={selected}
                onPointerEnter={() => setActive(i)}
                onClick={() => pick(i)}
                className={`flex cursor-pointer items-center justify-between rounded-lg px-3.5 py-2.5 font-sans text-[15px] transition-colors duration-150 ${
                  i === active ? 'bg-fog' : ''
                } ${selected ? 'font-semibold text-brand' : 'text-ink'}`}
              >
                <span className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 shrink-0 -skew-x-[20deg] transition-colors ${selected ? 'bg-brand' : i === active ? 'bg-ink/25' : 'bg-ink/10'}`}
                  />
                  {o}
                  <span className="font-normal text-ash">Province</span>
                </span>
                {selected && (
                  <svg className="h-4 w-4 text-brand" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12.5 10 17 19 7" />
                  </svg>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {error && (
        <p id={`err-${id}`} className="mt-1.5 pl-1 font-sans text-sm text-rust">
          {error}
        </p>
      )}
    </div>
  )
}

export default function Dealer() {
  const [form, setForm] = useState(blankForm)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const [sentBy, setSentBy] = useState('online')
  /* Hidden field real visitors never see or fill; bots that do are dropped
     by the API. */
  const [honeypot, setHoneypot] = useState('')
  const successRef = useRef(null)

  useEffect(() => {
    const prev = document.title
    document.title = 'Become a dealer — BKT Tyres Nepal'
    return () => {
      document.title = prev
    }
  }, [])

  /* Reveal-on-scroll, with the site's failsafe for webviews that never run
     IntersectionObserver. */
  useEffect(() => {
    const els = Array.from(document.querySelectorAll('.reveal'))
    if (els.length === 0) return
    const revealAll = () => els.forEach((el) => el.classList.add('is-visible'))
    if (!('IntersectionObserver' in window)) {
      revealAll()
      return
    }
    let ioFired = false
    const io = new IntersectionObserver(
      (entries) => {
        ioFired = true
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            io.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    )
    els.forEach((el) => io.observe(el))
    const failsafe = setTimeout(() => {
      if (!ioFired) revealAll()
    }, 1600)
    return () => {
      io.disconnect()
      clearTimeout(failsafe)
    }
  }, [])

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const validate = () => {
    const next = {}
    fields.forEach((f) => {
      if (!form[f.k].trim()) next[f.k] = f.msg
    })
    if (!next.email && !EMAIL_RE.test(form.email.trim())) next.email = 'That email doesn’t look right.'
    return next
  }

  /* The application goes out every way that is set up: saved for review in
     /admin when the API is connected, and emailed to the team through
     Web3Forms when the key is set. It counts as sent if either succeeds.
     With neither set up, the visitor's email app opens with it written out. */
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (sending) return
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) {
      document.getElementById(`field-${Object.keys(next)[0]}`)?.focus()
      return
    }
    setSendError('')
    const subject = `Dealer application — ${form.name.trim()}, ${form.location} Province`
    if (apiEnabled || mailEnabled) {
      setSending(true)
      let saved = false
      let mailed = false
      let lastError = null
      try {
        if (apiEnabled) {
          try {
            await api('/api/dealer-applications', {
              method: 'POST',
              body: { ...Object.fromEntries(REQUIRED.map((k) => [k, form[k].trim()])), website: honeypot },
            })
            saved = true
          } catch (err) {
            /* A field the server rejected is the visitor's to fix — stop
               here rather than email an application that wasn't accepted. */
            if (err.fields && Object.keys(err.fields).length) {
              setErrors(Object.fromEntries(Object.keys(err.fields).map((k) => [k, fields.find((f) => f.k === k)?.msg || err.fields[k]])))
              setSendError(err.message)
              return
            }
            lastError = err
          }
        }
        if (mailEnabled) {
          try {
            await sendMail({
              subject,
              fromName: `BKT website — ${form.name.trim()}`,
              replyTo: form.email.trim(),
              botcheck: honeypot,
              fields: Object.fromEntries(fields.map((f) => [f.label.replace(/\?$/, ''), form[f.k].trim()])),
            })
            mailed = true
          } catch (err) {
            lastError = err
          }
        }
        if (saved || mailed) {
          setSentBy('online')
          setSubmitted(true)
          setTimeout(() => successRef.current?.focus(), 0)
        } else {
          setSendError(lastError?.message || 'Your application could not be sent.')
        }
      } finally {
        setSending(false)
      }
      return
    }
    const body = fields.map((f) => `${f.label.replace(/\?$/, '')}: ${form[f.k].trim()}`).join('\n')
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setSentBy('email')
    setSubmitted(true)
    setTimeout(() => successRef.current?.focus(), 0)
  }

  const filled = REQUIRED.filter((k) => form[k].trim()).length

  return (
    <>
      {/* ══ A · MASTHEAD ═════════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-white">
        <div className="mx-auto grid min-h-[calc(100svh-6rem)] max-w-[100rem] items-center gap-x-12 gap-y-12 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:px-10">
          <div className="text-center lg:col-span-6 lg:text-left">
            <div className="anim-rise">
              <TreadKicker className="lg:justify-start">Become a dealer</TreadKicker>
            </div>
            <h1 className="font-wide anim-lines mt-7 text-[clamp(2.5rem,min(5.4vw,11vh),7rem)] font-extrabold uppercase leading-[0.9] tracking-tight text-ink">
              <span className="line-mask">
                <span>Sell genuine</span>
              </span>
              <span className="line-mask">
                <span>BKT in</span>
              </span>
              <span className="line-mask">
                <span className="text-brand">your district.</span>
              </span>
            </h1>
            <p
              className="anim-rise mx-auto mt-8 max-w-xl font-sans text-base leading-relaxed text-ash sm:text-lg lg:mx-0"
              style={{ animationDelay: '420ms' }}
            >
              Run a tyre shop, a workshop or a machinery outlet? Become an authorized
              BKT dealer and stock the genuine agriculture and OTR range — supplied,
              warrantied and backed by the distributor for Nepal.
            </p>

            <div
              className="anim-rise mt-10 flex flex-col items-center gap-5 sm:flex-row sm:justify-center lg:justify-start"
              style={{ animationDelay: '520ms' }}
            >
              <a
                href="#apply"
                className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-ink px-8 py-4 font-sans text-sm font-bold uppercase tracking-[0.16em] text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <span aria-hidden="true" className="absolute inset-0 origin-left scale-x-0 bg-brand transition-transform duration-500 ease-out group-hover:scale-x-100" />
                <span className="relative">Start your application</span>
                <Arrow className="relative h-4 w-4 transition-transform duration-500 ease-out group-hover:translate-x-1.5" />
              </a>
              <span className="font-sans text-sm text-ash">
                or call{' '}
                <a href={`tel:${PHONES[0].href}`} className="font-semibold text-ink underline decoration-brand/40 underline-offset-4 hover:text-brand">
                  {PHONES[0].display}
                </a>
              </span>
            </div>
          </div>

          {/* Two slabs, one per range a dealer takes on, leaning in the
              site's skew. */}
          <div className="anim-rise grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-6" style={{ animationDelay: '300ms' }}>
            {[
              { img: sectorAgri, label: 'Agriculture', alt: 'A tractor and combine harvester at work in a field' },
              { img: sectorOtr, label: 'OTR', alt: 'A haul truck and loader working in a quarry' },
            ].map((s, i) => (
              <div
                key={s.label}
                className={`relative aspect-[3/4] -skew-x-[6deg] overflow-hidden rounded-[1.6rem_0.4rem_1.6rem_0.4rem] bg-carbon ${i === 1 ? 'mt-10 sm:mt-16' : ''}`}
              >
                <img
                  src={s.img}
                  alt={s.alt}
                  className="absolute inset-0 h-full w-full skew-x-[6deg] scale-[1.15] object-cover"
                  fetchPriority={i === 0 ? 'high' : undefined}
                />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-carbon/85 via-transparent to-transparent" />
                <span className="absolute bottom-5 left-6 skew-x-[6deg] font-wide text-2xl font-extrabold uppercase tracking-tight text-white sm:text-3xl">
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ B · HOW IT WORKS ═════════════════════════════════════════ */}
      {/* The four steps as a route on carbon: a hairline track draws from
          left to right as the band arrives, and each numbered slab turns
          brand green as the line reaches it — the application moving along.
          Stacked phones run the same track downward. Timing is in index.css
          under "Dealer route". */}
      <section className="relative overflow-hidden bg-carbon py-20 text-white sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="reveal mx-auto max-w-3xl text-center">
            <TreadKicker onDark>How it works</TreadKicker>
            <h2 className="font-wide mt-6 text-balance text-[clamp(2.5rem,5vw,4.25rem)] font-bold uppercase leading-[0.95] tracking-tight">
              From form
              <br /> <span className="text-brand">to first stock</span>
            </h2>
          </div>

          <ol className="reveal dealer-route relative mt-14 grid gap-12 sm:mt-20 lg:grid-cols-4 lg:gap-8">
            {steps.map((s, i) => (
              <li key={s.title} className="relative flex gap-7 lg:block">
                {/* Join to the next step only, so the track ends at the last
                    slab: across through the gap from lg, down below it. */}
                {i < steps.length - 1 && (
                  <>
                    <span aria-hidden="true" className="absolute left-[3.25rem] top-[5.5rem] -bottom-12 w-px bg-white/12 lg:left-[calc(50%+3.25rem)] lg:right-[calc(1.25rem-50%)] lg:top-[2.75rem] lg:bottom-auto lg:h-px lg:w-auto" />
                    <span
                      aria-hidden="true"
                      className="route-join absolute left-[3.25rem] top-[5.5rem] -bottom-12 w-px bg-brand lg:left-[calc(50%+3.25rem)] lg:right-[calc(1.25rem-50%)] lg:top-[2.75rem] lg:bottom-auto lg:h-px lg:w-auto"
                      style={{ '--d': `${300 + i * 420}ms` }}
                    />
                  </>
                )}
                <div
                  className="route-slab relative z-10 flex h-[5.5rem] w-[6.5rem] shrink-0 lg:mx-auto -skew-x-[9deg] items-center justify-center rounded-[1.2rem_0.3rem_1.2rem_0.3rem] border border-white/15 bg-carbon"
                  style={{ '--d': `${300 + i * 420}ms` }}
                >
                  <span className="route-num font-display skew-x-[9deg] text-5xl font-black italic leading-none tabular-nums text-white/35">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <div className="pt-2 lg:pt-8 lg:text-center">
                  <h3 className="font-wide text-xl font-bold uppercase tracking-tight sm:text-2xl">{s.title}</h3>
                  <p className="mt-3 max-w-xs font-sans text-[15px] leading-relaxed text-white/60 lg:mx-auto">{s.desc}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="reveal mt-16 flex justify-center sm:mt-20">
            <a
              href="#apply"
              className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full border border-white/15 bg-white/5 px-8 py-4 font-sans text-sm font-bold uppercase tracking-[0.16em] text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-glow"
            >
              <span aria-hidden="true" className="absolute inset-0 origin-left scale-x-0 bg-brand transition-transform duration-500 ease-out group-hover:scale-x-100" />
              <span className="relative">Start with step one</span>
              <Arrow className="relative h-4 w-4 transition-transform duration-500 ease-out group-hover:translate-x-1.5" />
            </a>
          </div>
        </div>
      </section>

      {/* ══ C · APPLY ════════════════════════════════════════════════ */}
      <section id="apply" className="relative scroll-mt-24 border-t border-ink/10 bg-white pb-24 pt-16 sm:pb-32 sm:pt-20">
        <div className="mx-auto max-w-[100rem] px-4 sm:px-6 lg:px-10">
          <div className="reveal mx-auto max-w-3xl">
            <div className="mb-12 text-center sm:mb-14">
              <TreadKicker>Application</TreadKicker>
              <h2 className="font-wide mt-6 text-balance text-[clamp(2.5rem,5vw,4.25rem)] font-bold uppercase leading-[0.95] tracking-tight text-ink">
                Apply to <span className="text-brand">become a dealer</span>
              </h2>
            </div>
            {/* Form */}
            <div>
              {submitted ? (
                <div ref={successRef} tabIndex={-1} className="flex h-full flex-col items-center justify-center text-center outline-none">
                  <div className="anim-stamp w-fit border-[3px] border-brand px-7 py-3.5">
                    <span className="font-wide block text-3xl font-extrabold uppercase leading-none tracking-wide text-brand sm:text-4xl">
                      Received
                    </span>
                    <span className="mt-2 block border-t border-brand/40 pt-2 font-mono text-[10px] uppercase tracking-[0.24em] text-brand">
                      Dealer application
                    </span>
                  </div>
                  {sentBy === 'online' ? (
                    <p className="mt-8 max-w-md font-sans text-base leading-relaxed text-ash">
                      Thank you — your application is with our team. We&rsquo;ll call
                      you on the number you gave us. Anything urgent, call{' '}
                      <a href={`tel:${PHONES[0].href}`} className="font-semibold text-brand underline decoration-brand/30 underline-offset-4 hover:decoration-brand">
                        {PHONES[0].display}
                      </a>
                      .
                    </p>
                  ) : (
                    <p className="mt-8 max-w-md font-sans text-base leading-relaxed text-ash">
                      Your email app should have opened with the application ready to
                      send. If nothing happened, write to{' '}
                      <a href={`mailto:${EMAIL}`} className="font-semibold text-brand underline decoration-brand/30 underline-offset-4 hover:decoration-brand">
                        {EMAIL}
                      </a>{' '}
                      or call {PHONES[0].display}.
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false)
                      setErrors({})
                      setForm(blankForm())
                    }}
                    className="group mt-8 inline-flex w-fit items-center gap-3 border-b-2 border-ink/15 pb-1.5 font-sans text-sm font-bold text-ink transition-colors hover:border-brand hover:text-brand"
                  >
                    Start a new application
                    <Arrow className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  {/* The seven fields the client asked for, all required,
                      in the order of their own application sheet. */}
                  <p className="mb-4 text-right font-sans text-xs text-ash">
                    <span className="text-brand">*</span> all fields required
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {fields.map((f) =>
                      f.options ? (
                        <PickBox
                          key={f.k}
                          id={`field-${f.k}`}
                          label={f.label}
                          placeholder="Choose a province"
                          options={f.options}
                          value={form[f.k]}
                          error={errors[f.k]}
                          onChange={(v) => update(f.k)({ target: { value: v } })}
                        />
                      ) : (
                      <Box
                        key={f.k}
                        id={`field-${f.k}`}
                        label={f.label}
                        required
                        error={errors[f.k]}
                        className={f.wide ? 'sm:col-span-2' : ''}
                      >
                        {(
                          <input
                            id={`field-${f.k}`}
                            type={f.type ?? 'text'}
                            autoComplete={f.ac}
                            {...(f.type === 'number' ? { min: 16, max: 99, inputMode: 'numeric' } : {})}
                            value={form[f.k]}
                            onChange={update(f.k)}
                            placeholder={f.hint}
                            aria-invalid={!!errors[f.k]}
                            aria-describedby={errors[f.k] ? `err-field-${f.k}` : undefined}
                            className={inputCls}
                          />
                        )}
                      </Box>
                    ))}
                  </div>

                  {/* Honeypot — off-screen and skipped by keyboard and screen
                      readers; only bots fill it in. */}
                  <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                    <label>
                      Website
                      <input type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                    </label>
                  </div>

                  {sendError && (
                    <p role="alert" className="mt-6 rounded-xl border border-rust/30 bg-rust/5 px-4 py-3 font-sans text-sm text-rust">
                      {sendError}{' '}
                      You can also call{' '}
                      <a href={`tel:${PHONES[0].href}`} className="font-semibold underline underline-offset-4">
                        {PHONES[0].display}
                      </a>
                      .
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={sending}
                    aria-busy={sending}
                    className="group relative mt-10 flex w-full items-center justify-between overflow-hidden rounded-xl bg-ink px-6 py-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-wait disabled:opacity-80 sm:px-8"
                  >
                    <span aria-hidden="true" className="absolute inset-0 origin-left scale-x-0 bg-brand transition-transform duration-500 ease-out group-hover:scale-x-100" />
                    <span className="font-display relative text-2xl font-bold uppercase tracking-wide text-white sm:text-3xl">
                      {sending ? 'Sending…' : 'Send application'}
                    </span>
                    <span className="relative flex items-center gap-4">
                      <span className="hidden font-sans text-sm text-white/55 sm:block">
                        {filled === REQUIRED.length
                          ? 'Ready to send'
                          : `${REQUIRED.length - filled} required ${REQUIRED.length - filled === 1 ? 'field' : 'fields'} left`}
                      </span>
                      <Arrow className="h-5 w-5 text-white transition-transform duration-300 group-hover:translate-x-1.5" />
                    </span>
                  </button>

                  <p className="mt-4 font-sans text-sm leading-relaxed text-ash">
                    {apiEnabled || mailEnabled
                      ?'Goes straight to our dealer team — your details go nowhere else.'
                      : 'Opens your email app with everything filled in.'}{' '}
                    Looking for tyres
                    for your own machines instead?{' '}
                    <Link to="/contact" className="font-semibold text-brand underline decoration-brand/30 underline-offset-4 hover:decoration-brand">
                      Use the contact form
                    </Link>
                    .
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
