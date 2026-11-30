import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth'
import { Notice, cx } from './ui'
import { ProductsSection, TeamSection, PostsSection, DealersSection } from './sections'
import Applications from './Applications'
import Dashboard from './Dashboard'
import Icon from './icons'
import { apiEnabled } from '../lib/api'
import logo from '../assets/bkt-logo-elevate-on-dark.png'
import dugarLogo from '../assets/dugar-logo.png'
import loginPhoto from '../assets/sector-otr.webp'
import TreadKicker from '../components/TreadKicker'

/* /admin — content management for the BKT site. Loaded on its own (lazy
   import in App.jsx), so public visitors never download any of it. */
export default function AdminApp() {
  useEffect(() => {
    const prev = document.title
    document.title = 'Admin — BKT Tyres Nepal'
    /* keep the admin out of search engines */
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    return () => {
      document.title = prev
      meta.remove()
    }
  }, [])

  if (!apiEnabled) {
    return (
      <Shell>
        <div className="mx-auto max-w-lg py-24">
          <Notice tone="error">
            The admin panel needs the content API. Set <code className="font-mono">VITE_API_URL</code> to the server&rsquo;s address (for local
            development, <code className="font-mono">http://localhost:4000</code> in <code className="font-mono">.env.local</code>) and restart the site.
          </Notice>
        </div>
      </Shell>
    )
  }

  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  )
}

const Shell = ({ children }) => <div className="min-h-screen bg-fog text-ink">{children}</div>

function Gate() {
  const { session } = useAuth()
  return session ? <Layout /> : <Login />
}

/* Sign-in: a carbon photo panel in the site's own grammar (logo lockup,
   tread kicker, big display heading, skewed slabs naming what the admin
   runs) beside a white form panel. Stacks to a short photo band over the
   form on phones.

   Values are read from the form itself on submit rather than from state:
   browser autofill often fills fields without firing React's onChange, which
   left the old button disabled with both fields visibly filled. */
const loginAreas = ['Products', 'Leadership', 'Blog', 'Dealers', 'Applications']

const loginTile =
  'block cursor-text rounded-xl border px-4 pb-3 pt-3 transition-colors duration-300 focus-within:border-brand focus-within:bg-white'
const loginInput =
  'mt-1 block w-full appearance-none border-0 bg-transparent p-0 font-sans text-base text-ink placeholder:text-ink/30 focus:outline-none'

function Login() {
  const { signIn, expired } = useAuth()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [show, setShow] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    const data = new FormData(e.currentTarget)
    const email = String(data.get('email') || '').trim()
    const password = String(data.get('password') || '')
    if (!email || !password) {
      setError('Enter your email and password.')
      e.currentTarget.querySelector(email ? '[name=password]' : '[name=email]')?.focus()
      return
    }
    setBusy(true)
    setError('')
    try {
      await signIn(email, password)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-[1.15fr_1fr]">
      {/* ── Photo panel ── */}
      <aside className="relative flex min-h-[15rem] flex-col justify-between overflow-hidden bg-carbon px-6 py-6 text-white sm:px-10 sm:py-8 lg:min-h-screen lg:px-14 lg:py-12">
        <img src={loginPhoto} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover object-[60%_center]" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-carbon via-carbon/70 to-carbon/40" />

        <div className="relative flex items-center gap-4">
          <img src={dugarLogo} alt="MV Dugar Group" className="h-14 w-auto sm:h-16" />
          <span aria-hidden="true" className="h-8 w-px bg-white/30" />
          <img src={logo} alt="BKT Tyres" className="h-10 w-auto sm:h-12" />
        </div>

        <div className="relative mt-10 lg:mt-0">
          <TreadKicker onDark align="left">Admin</TreadKicker>
          <p className="font-wide mt-5 text-[clamp(2rem,4.2vw,4.25rem)] font-extrabold uppercase leading-[0.92] tracking-tight">
            Run the site
            <br />
            <span className="text-brand">from one place.</span>
          </p>
          <ul className="mt-8 hidden flex-wrap gap-2.5 lg:flex" aria-label="What you can manage">
            {loginAreas.map((a, i) => (
              <li
                key={a}
                className={cx(
                  '-skew-x-[9deg] rounded-[0.7rem_0.2rem_0.7rem_0.2rem] px-4 py-2',
                  i === 0 ? 'bg-brand' : 'border border-white/20 bg-white/5 backdrop-blur-sm',
                )}
              >
                <span className="block skew-x-[9deg] font-sans text-sm font-semibold">{a}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* ── Form panel ── */}
      <main className="flex items-center justify-center px-5 py-12 sm:px-10 lg:py-16">
        <form onSubmit={submit} noValidate className="w-full max-w-md">
          <TreadKicker align="left">Sign in</TreadKicker>
          <h1 className="font-wide mt-5 text-[clamp(2.25rem,4vw,3.25rem)] font-extrabold uppercase leading-[0.92] tracking-tight text-ink">
            Welcome <span className="text-brand">back.</span>
          </h1>
          <p className="mt-4 font-sans text-base leading-relaxed text-ash">
            Sign in to update products, the leadership team, blog posts and dealers.
          </p>

          <div className="mt-8 grid gap-3">
            {expired && <Notice>Your session ended. Sign in again to carry on.</Notice>}
            {error && <Notice tone="error">{error}</Notice>}

            <label htmlFor="login-email" className={cx(loginTile, 'border-transparent bg-fog hover:border-ink/15')}>
              <span className="block font-sans text-xs font-semibold text-ash">Email</span>
              <input id="login-email" name="email" type="email" autoComplete="username" required placeholder="you@mvdugar.com" className={loginInput} />
            </label>

            <label htmlFor="login-password" className={cx(loginTile, 'border-transparent bg-fog hover:border-ink/15')}>
              <span className="block font-sans text-xs font-semibold text-ash">Password</span>
              <span className="flex items-center gap-3">
                <input id="login-password" name="password" type={show ? 'text' : 'password'} autoComplete="current-password" required className={loginInput} />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-pressed={show}
                  aria-label={show ? 'Hide password' : 'Show password'}
                  className="mt-1 shrink-0 font-sans text-xs font-semibold text-ash hover:text-brand"
                >
                  {show ? 'Hide' : 'Show'}
                </button>
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={busy}
            aria-busy={busy}
            className="group relative mt-6 flex w-full items-center justify-between overflow-hidden rounded-xl bg-ink px-6 py-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-wait"
          >
            <span aria-hidden="true" className="absolute inset-0 origin-left scale-x-0 bg-brand transition-transform duration-500 ease-out group-hover:scale-x-100 motion-reduce:transition-none" />
            <span className="font-display relative text-xl font-bold uppercase tracking-wide text-white sm:text-2xl">
              {busy ? 'Signing in…' : 'Sign in'}
            </span>
            <svg className="relative h-5 w-5 text-white transition-transform duration-300 group-hover:translate-x-1.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-5">
            <Link to="/" className="font-sans text-sm font-semibold text-ash hover:text-brand">
              ← Back to the website
            </Link>
            <span className="font-sans text-xs text-ash">Forgot your password? Ask your developer to reset it.</span>
          </div>
        </form>
      </main>
    </div>
  )
}

/* Sidebar sections, grouped. `badge` shows a count from the shared stats. */
const navGroups = [
  { label: 'Overview', items: [{ to: '/admin', label: 'Dashboard', icon: 'dashboard', end: true }] },
  {
    label: 'Website content',
    items: [
      { to: '/admin/products', label: 'Products', icon: 'tyre' },
      { to: '/admin/leadership', label: 'Leadership', icon: 'people' },
      { to: '/admin/blog', label: 'Blog', icon: 'article' },
    ],
  },
  {
    label: 'Dealer network',
    items: [
      { to: '/admin/dealers', label: 'Dealers', icon: 'store' },
      { to: '/admin/applications', label: 'Applications', icon: 'inbox', badge: 'newApps' },
    ],
  },
]
const allNav = navGroups.flatMap((g) => g.items)

const initials = (email = '') =>
  email
    .split('@')[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || 'A'

function Sidebar({ newApps, onNavigate }) {
  return (
    <div className="flex h-full flex-col">
      <Link to="/admin" onClick={onNavigate} className="flex items-center gap-3 px-6 pb-6 pt-7">
        <img src={dugarLogo} alt="MV Dugar Group" className="h-12 w-auto" />
        <span aria-hidden="true" className="h-7 w-px bg-white/20" />
        <img src={logo} alt="BKT Tyres" className="h-9 w-auto" />
      </Link>

      <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3">
        {navGroups.map((g) => (
          <div key={g.label} className="mb-6">
            <p className="mb-2 px-3 font-mono text-[10px] uppercase tracking-[0.24em] text-white/35">{g.label}</p>
            {g.items.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cx(
                    'group relative mb-0.5 flex items-center gap-3 rounded-xl px-3 py-2.5 font-sans text-sm font-semibold transition-colors',
                    isActive ? 'bg-white/[0.07] text-white' : 'text-white/60 hover:bg-white/[0.04] hover:text-white',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span aria-hidden="true" className={cx('absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 -skew-x-[12deg] rounded-[1px] bg-brand-glow transition-opacity', isActive ? 'opacity-100' : 'opacity-0')} />
                    <Icon name={n.icon} className={cx('h-[18px] w-[18px] shrink-0', isActive ? 'text-brand-glow' : 'text-white/45 group-hover:text-white/80')} />
                    <span className="flex-1">{n.label}</span>
                    {n.badge === 'newApps' && newApps > 0 && (
                      <span className="rounded-full bg-brand px-2 py-0.5 font-sans text-[11px] font-bold tabular-nums text-white" aria-label={`${newApps} new`}>
                        {newApps}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="m-3 rounded-2xl bg-white/[0.05] p-4 ring-1 ring-white/10">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">Live website</p>
        <a href="/" target="_blank" rel="noreferrer" className="mt-1.5 inline-flex items-center gap-1.5 font-sans text-sm font-semibold text-white hover:text-brand-glow">
          Open the site <Icon name="external" className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  )
}

function Layout() {
  const { session, signOut, request } = useAuth()
  const [menu, setMenu] = useState(false)
  const [newApps, setNewApps] = useState(0)
  const { pathname } = useLocation()

  useEffect(() => setMenu(false), [pathname])

  /* New-application count for the sidebar badge, refreshed on every page
     change so approving or deleting one updates it. */
  useEffect(() => {
    request('/api/admin/dealer-applications?status=new')
      .then((list) => setNewApps(list.length))
      .catch(() => {})
  }, [request, pathname])

  useEffect(() => {
    if (!menu) return
    const onKey = (e) => e.key === 'Escape' && setMenu(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menu])

  const current = [...allNav].reverse().find((n) => (n.end ? pathname === n.to : pathname.startsWith(n.to)))
  const sub = current && !current.end && pathname !== current.to ? (pathname.endsWith('/new') ? 'New' : 'Edit') : null

  return (
    <Shell>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-carbon text-white lg:block">
        <Sidebar newApps={newApps} />
      </aside>

      {/* Mobile drawer */}
      {menu && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <button type="button" aria-label="Close menu" className="anim-fade absolute inset-0 bg-carbon/60" onClick={() => setMenu(false)} />
          <aside className="anim-rise absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-carbon text-white shadow-2xl">
            <button type="button" aria-label="Close menu" onClick={() => setMenu(false)} className="absolute right-3 top-3 rounded-lg p-2 text-white/70 hover:bg-white/10">
              <Icon name="close" className="h-5 w-5" />
            </button>
            <Sidebar newApps={newApps} onNavigate={() => setMenu(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 border-b border-ink/8 bg-fog/85 backdrop-blur">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-8">
            <button type="button" aria-label="Open menu" onClick={() => setMenu(true)} className="-ml-1 rounded-lg p-2 text-ink hover:bg-white lg:hidden">
              <Icon name="menu" className="h-5 w-5" />
            </button>
            <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
              <ol className="flex items-center gap-2 truncate font-sans text-sm">
                <li className="text-ash">Admin</li>
                {current && (
                  <>
                    <li aria-hidden="true" className="text-ink/25">/</li>
                    <li className={cx('font-semibold', sub ? 'text-ash' : 'text-ink')}>
                      {sub ? <Link to={current.to} className="hover:text-brand">{current.label}</Link> : current.label}
                    </li>
                  </>
                )}
                {sub && (
                  <>
                    <li aria-hidden="true" className="text-ink/25">/</li>
                    <li className="font-semibold text-ink">{sub}</li>
                  </>
                )}
              </ol>
            </nav>
            <a href="/" target="_blank" rel="noreferrer" className="hidden items-center gap-1.5 rounded-xl px-3 py-2 font-sans text-sm font-semibold text-ink ring-1 ring-ink/10 transition-colors hover:bg-white sm:inline-flex">
              <Icon name="external" className="h-4 w-4" /> View site
            </a>
            <div className="flex items-center gap-2 rounded-xl py-1 pl-1 pr-1 ring-1 ring-ink/10 sm:pr-2">
              <span className="flex h-8 w-8 -skew-x-[9deg] items-center justify-center rounded-[0.6rem_0.2rem_0.6rem_0.2rem] bg-brand font-sans text-xs font-bold text-white">
                <span className="skew-x-[9deg]">{initials(session.email)}</span>
              </span>
              <span className="hidden max-w-[12rem] truncate font-sans text-xs font-semibold text-ink md:block">{session.email}</span>
              <button type="button" onClick={() => signOut()} aria-label="Sign out" title="Sign out" className="rounded-lg p-1.5 text-ash transition-colors hover:bg-rust/10 hover:text-rust">
                <Icon name="logout" className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[90rem] px-4 py-8 sm:px-8 lg:py-10">
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="products/:id?" element={<ProductsSection />} />
            <Route path="leadership/:id?" element={<TeamSection />} />
            <Route path="blog/:id?" element={<PostsSection />} />
            <Route path="dealers/:id?" element={<DealersSection />} />
            <Route path="applications" element={<Applications />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>
      </div>
    </Shell>
  )
}
