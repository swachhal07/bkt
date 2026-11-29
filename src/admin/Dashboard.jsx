import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from './auth'
import { Badge, Notice, cx } from './ui'
import Icon from './icons'
import { PROVINCES } from './sections'
import { sectors } from '../data/products'

/* Admin home: what's on the site, what's waiting, and what changed. Built
   entirely from the same admin lists the sections use. */

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
export function timeAgo(date) {
  const s = (new Date(date).getTime() - Date.now()) / 1000
  const steps = [
    [60, 'second'],
    [60, 'minute'],
    [24, 'hour'],
    [7, 'day'],
    [4.35, 'week'],
    [12, 'month'],
    [Infinity, 'year'],
  ]
  let v = s
  for (const [n, unit] of steps) {
    if (Math.abs(v) < n) return rtf.format(Math.round(v), unit)
    v /= n
  }
  return ''
}

const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}


const APP_STATUS = { new: ['New', 'blue'], contacted: ['Contacted', 'amber'], approved: ['Approved', 'green'], rejected: ['Rejected', 'red'] }

const Card = ({ title, action, children, className = '' }) => (
  <section className={cx('flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-ink/8', className)}>
    <header className="flex items-center justify-between gap-3 border-b border-ink/6 px-5 py-4">
      <h2 className="flex items-center gap-2.5 font-wide text-sm font-bold uppercase tracking-[0.06em] text-ink">
        <span aria-hidden="true" className="h-3.5 w-1.5 -skew-x-[20deg] rounded-[1px] bg-brand" />
        {title}
      </h2>
      {action}
    </header>
    <div className="flex-1">{children}</div>
  </section>
)

const CardLink = ({ to, children }) => (
  <Link to={to} className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-ash hover:text-brand">
    {children} <Icon name="arrow" className="h-3.5 w-3.5" />
  </Link>
)

export default function Dashboard() {
  const { request, session } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      request('/api/admin/products'),
      request('/api/admin/team'),
      request('/api/admin/posts'),
      request('/api/admin/dealers'),
      request('/api/admin/dealer-applications'),
    ])
      .then(([products, team, posts, dealers, apps]) => setData({ products, team, posts, dealers, apps }))
      .catch((err) => setError(err.message))
  }, [request])

  const s = useMemo(() => {
    if (!data) return null
    const { products, team, posts, dealers, apps } = data
    const bySector = Object.fromEntries(sectors.map((x) => [x.id, products.filter((p) => p.sector === x.id).length]))
    const activeDealers = dealers.filter((d) => d.active)
    const byProvince = PROVINCES.map((p) => ({ p, n: activeDealers.filter((d) => d.province === p).length }))
    const publishedPosts = posts.filter((p) => p.published)
    const recent = [
      ...products.map((x) => ({ type: 'Product', icon: 'tyre', name: x.name, at: x.updatedAt, to: `/admin/products/${x.id}` })),
      ...posts.map((x) => ({ type: 'Blog', icon: 'article', name: x.title, at: x.updatedAt, to: `/admin/blog/${x.id}` })),
      ...team.map((x) => ({ type: 'Leadership', icon: 'people', name: x.name, at: x.updatedAt, to: `/admin/leadership/${x.id}` })),
      ...dealers.map((x) => ({ type: 'Dealer', icon: 'store', name: x.businessName, at: x.updatedAt, to: `/admin/dealers/${x.id}` })),
    ]
      .sort((a, b) => new Date(b.at) - new Date(a.at))
      .slice(0, 7)

    return {
      bySector,
      activeDealers,
      byProvince,
      maxProvince: Math.max(1, ...byProvince.map((x) => x.n)),
      provincesCovered: byProvince.filter((x) => x.n > 0).length,
      publishedPosts,
      latestPost: publishedPosts[0],
      board: team.filter((m) => m.group === 'board').length,
      management: team.filter((m) => m.group === 'management').length,
      newApps: apps.filter((a) => a.status === 'new').length,
      latestApps: apps.slice(0, 5),
      recent,
    }
  }, [data])

  const today = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())
  const name = session.email.split('@')[0].split(/[._-]/)[0]

  return (
    <div className="grid gap-6">
      {/* ── Welcome banner ──
          No decoration: greeting and status on the left, the four things you
          most often do as plain tiles on the right. */}
      <section className="grid gap-8 rounded-3xl bg-carbon px-6 py-8 text-white sm:px-10 sm:py-10 lg:grid-cols-[1fr_minmax(0,32rem)] lg:items-center lg:gap-12">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-white/50">{today}</p>
          <h1 className="mt-4 font-wide text-[clamp(2rem,3.6vw,3rem)] font-extrabold uppercase leading-[0.92] tracking-tight">
            {greeting()},
            <br />
            <span className="capitalize text-brand-glow">{name}.</span>
          </h1>
          <div className="mt-5">
            {!s ? (
              <p className="font-sans text-sm text-white/55">Loading…</p>
            ) : s.newApps > 0 ? (
              <Link to="/admin/applications" className="group inline-flex items-center gap-2 font-sans text-base font-semibold text-white underline decoration-brand-glow decoration-2 underline-offset-[6px] hover:text-brand-glow">
                {s.newApps} new dealer {s.newApps === 1 ? 'application' : 'applications'} to review
                <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            ) : (
              <p className="max-w-sm font-sans text-sm leading-relaxed text-white/60 sm:text-base">
                No new dealer applications. Anything you save here goes live on the website straight away.
              </p>
            )}
          </div>
        </div>

        <ul className="grid gap-px overflow-hidden rounded-2xl bg-white/10 ring-1 ring-white/10 sm:grid-cols-2">
          {[
            ['/admin/products/new', 'New product', 'Add a tyre to the range', 'tyre'],
            ['/admin/blog/new', 'New blog post', 'Write an article', 'article'],
            ['/admin/leadership/new', 'Add a person', 'Board or management', 'people'],
            ['/admin/dealers/new', 'Add a dealer', 'To the dealer network', 'store'],
          ].map(([to, label, hint, ic]) => (
            <li key={to}>
              <Link to={to} className="group flex h-full items-start gap-3 bg-carbon p-4 transition-colors hover:bg-[#14161a] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-glow sm:p-5">
                <Icon name={ic} className="mt-0.5 h-5 w-5 shrink-0 text-brand-glow" />
                <span className="min-w-0 flex-1">
                  <span className="block font-sans text-sm font-semibold text-white">{label}</span>
                  <span className="mt-0.5 block font-sans text-xs text-white/50">{hint}</span>
                </span>
                <Icon name="plus" strokeWidth={2} className="mt-0.5 h-4 w-4 shrink-0 text-white/30 transition-colors group-hover:text-brand-glow" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {error && <Notice tone="error">{error}</Notice>}

      {/* ── Stat cards ── */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Stat
          to="/admin/applications"
          icon="inbox"
          label="New applications"
          value={s?.newApps}
          sub={data ? `${data.apps.length} received in total` : ''}
          highlight={s?.newApps > 0}
        />
        <Stat
          to="/admin/products"
          icon="tyre"
          label="Products"
          value={data?.products.length}
          sub={s ? sectors.map((x) => `${s.bySector[x.id]} ${x.name === 'Agriculture' ? 'Agri' : x.name}`).join(' · ') : ''}
        >
          {s && data.products.length > 0 && (
            <div className="mt-3 flex h-1.5 overflow-hidden rounded-full bg-fog" aria-hidden="true">
              <span className="bg-brand" style={{ width: `${(s.bySector.agriculture / data.products.length) * 100}%` }} />
              <span className="bg-brand-glow" style={{ width: `${(s.bySector.otr / data.products.length) * 100}%` }} />
            </div>
          )}
        </Stat>
        <Stat to="/admin/leadership" icon="people" label="Leadership" value={data?.team.length} sub={s ? `${s.board} board · ${s.management} management` : ''} />
        <Stat
          to="/admin/blog"
          icon="article"
          label="Blog posts"
          value={s?.publishedPosts.length}
          sub={s ? (s.latestPost ? `Latest ${timeAgo(s.latestPost.publishedAt)}` : 'Nothing published yet') + (data.posts.length > s.publishedPosts.length ? ` · ${data.posts.length - s.publishedPosts.length} draft` : '') : ''}
        />
        <Stat to="/admin/dealers" icon="store" label="Active dealers" value={s?.activeDealers.length} sub={s ? `${s.provincesCovered} of 7 provinces covered` : ''} />
      </div>

      {/* ── Applications + network ── */}
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card title="Latest applications" action={<CardLink to="/admin/applications">All applications</CardLink>}>
          {!s ? (
            <Rows />
          ) : s.latestApps.length === 0 ? (
            <EmptyLine icon="inbox" text="No applications yet. They arrive here from the Become a dealer form." />
          ) : (
            <ul className="divide-y divide-ink/6">
              {s.latestApps.map((a) => (
                <li key={a.id}>
                  <Link to="/admin/applications" className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-fog/60">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-mist font-sans text-sm font-bold text-brand">
                      {a.name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-sans text-sm font-semibold text-ink">{a.name}</span>
                      <span className="block truncate font-sans text-xs text-ash">
                        {a.location} Province · {a.phone}
                      </span>
                    </span>
                    <span className="hidden font-sans text-xs text-ash sm:block">{timeAgo(a.createdAt)}</span>
                    <Badge tone={APP_STATUS[a.status][1]}>{APP_STATUS[a.status][0]}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Dealers by province" action={<CardLink to="/admin/dealers">Dealers</CardLink>}>
          <ul className="grid gap-3 px-5 py-5">
            {(s?.byProvince || PROVINCES.map((p) => ({ p, n: 0 }))).map(({ p, n }) => (
              <li key={p} className="grid grid-cols-[7.5rem_1fr_2rem] items-center gap-3">
                <span className="truncate font-sans text-sm text-ink">{p}</span>
                <span className="h-2.5 overflow-hidden rounded-full bg-fog">
                  <span className="block h-full -skew-x-[20deg] rounded-full bg-brand transition-[width] duration-700" style={{ width: s ? `${(n / s.maxProvince) * 100}%` : 0 }} />
                </span>
                <span className="text-right font-sans text-sm font-semibold tabular-nums text-ink">{s ? n : '–'}</span>
              </li>
            ))}
          </ul>
          {s && s.activeDealers.length === 0 && <p className="px-5 pb-5 font-sans text-xs text-ash">No active dealers yet — approve an application or add one.</p>}
        </Card>
      </div>

      {/* ── Activity ── */}
      <div className="grid gap-6">
        <Card title="Recent changes">
          {!s ? (
            <Rows />
          ) : (
            <ul className="divide-y divide-ink/6">
              {s.recent.map((r) => (
                <li key={r.to}>
                  <Link to={r.to} className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-fog/60">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-fog text-ash">
                      <Icon name={r.icon} className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-sans text-sm font-semibold text-ink">{r.name}</span>
                      <span className="block font-sans text-xs text-ash">{r.type}</span>
                    </span>
                    <span className="flex items-center gap-1.5 whitespace-nowrap font-sans text-xs text-ash">
                      <Icon name="clock" className="h-3.5 w-3.5" /> {timeAgo(r.at)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}

function Stat({ to, icon, label, value, sub, highlight, children }) {
  return (
    <Link
      to={to}
      className={cx(
        'group relative flex flex-col overflow-hidden rounded-2xl p-5 ring-1 transition-shadow hover:shadow-[0_18px_40px_-22px_rgba(22,24,28,0.45)]',
        highlight ? 'bg-brand text-white ring-brand' : 'bg-white text-ink ring-ink/8',
      )}
    >
      <span className="flex items-center justify-between">
        <span className={cx('font-sans text-xs font-bold uppercase tracking-[0.14em]', highlight ? 'text-white/85' : 'text-ash')}>{label}</span>
        <Icon name={icon} className={cx('h-[18px] w-[18px]', highlight ? 'text-white' : 'text-brand')} />
      </span>
      <span className="mt-3 font-display text-5xl font-black italic leading-none tabular-nums">{value ?? <span className="opacity-30">–</span>}</span>
      <span className={cx('mt-2 min-h-[1rem] font-sans text-xs', highlight ? 'text-white/80' : 'text-ash')}>{sub}</span>
      {children}
      <Icon name="arrow" className={cx('absolute bottom-5 right-5 h-4 w-4 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100', highlight ? 'text-white' : 'text-brand')} />
    </Link>
  )
}

const Rows = ({ n = 5 }) => (
  <div aria-busy="true" aria-label="Loading">
    {Array.from({ length: n }, (_, i) => (
      <div key={i} className="flex items-center gap-4 border-b border-ink/6 px-5 py-4 last:border-0">
        <div className="h-9 w-9 animate-pulse rounded-full bg-fog" />
        <div className="h-3 w-1/3 animate-pulse rounded bg-fog" />
      </div>
    ))}
  </div>
)

const EmptyLine = ({ icon, text }) => (
  <div className="flex items-center gap-3 px-5 py-8">
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-fog text-ash">
      <Icon name={icon} className="h-5 w-5" />
    </span>
    <p className="font-sans text-sm text-ash">{text}</p>
  </div>
)
