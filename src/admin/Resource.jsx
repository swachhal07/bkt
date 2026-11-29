import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from './auth'
import { Badge, Button, Confirm, Notice, cx } from './ui'
import Icon from './icons'
import { invalidateContent } from '../lib/content'

/* One content type in the admin: a list at /admin/<section> (table and,
   where a section supplies renderCard, a card grid), and an editor at
   /admin/<section>/<id> or /new. Each section supplies:
     path        admin API path, e.g. /api/admin/products
     icon        icon name for the header
     columns     [{ label, render(item), className }] for the table
     renderCard  optional item => card body for the grid view
     defaultView 'table' | 'cards'
     blank       a new record's starting values
     Editor      form component: ({ value, set, errors, isNew }) => …
     filter      optional { key, label, options } shown as tabs
     contentKey  which public list to refresh after a change
     itemLabel   item => short name for headings and the delete prompt
     statusOf    item => { label, tone } for the editor header
     siteUrl     item => public page for "View on site" */
export default function Resource(props) {
  const { id } = useParams()
  return id ? <EditView key={id} id={id} {...props} /> : <ListView {...props} />
}

/* ── Shared header ─────────────────────────────────────────────────── */

export function PageHeader({ icon, title, count, intro, actions }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex items-start gap-4">
        {icon && (
          <span className="mt-1 hidden h-11 w-11 shrink-0 -skew-x-[9deg] items-center justify-center rounded-[0.8rem_0.25rem_0.8rem_0.25rem] bg-carbon text-brand-glow sm:flex">
            <Icon name={icon} className="h-5 w-5 skew-x-[9deg]" />
          </span>
        )}
        <div>
          <h1 className="flex items-center gap-3 font-wide text-2xl font-extrabold uppercase tracking-tight text-ink sm:text-[1.75rem]">
            {title}
            {count !== undefined && count !== null && (
              <span className="rounded-full bg-white px-2.5 py-0.5 font-sans text-sm font-semibold normal-case tracking-normal text-ash ring-1 ring-ink/10">{count}</span>
            )}
          </h1>
          {intro && <p className="mt-1 max-w-2xl font-sans text-sm leading-relaxed text-ash">{intro}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export const AddLink = ({ to, children }) => (
  <Link
    to={to}
    className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-ink px-4 py-2.5 font-sans text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
  >
    <span aria-hidden="true" className="absolute inset-0 origin-left scale-x-0 bg-brand transition-transform duration-500 ease-out group-hover:scale-x-100" />
    <Icon name="plus" className="relative h-4 w-4" strokeWidth={2.25} />
    <span className="relative">{children}</span>
  </Link>
)

const readView = (section, fallback) => {
  try {
    return localStorage.getItem(`bkt-admin-view:${section}`) || fallback
  } catch {
    return fallback
  }
}

/* ── List ──────────────────────────────────────────────────────────── */

function ListView({ section, title, singular, path, icon, columns, renderCard, defaultView = 'table', filter, contentKey, itemLabel, searchPlaceholder, intro }) {
  const { request } = useAuth()
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [filterVal, setFilterVal] = useState('')
  const [view, setView] = useState(() => (renderCard ? readView(section, defaultView) : 'table'))
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const chooseView = (v) => {
    setView(v)
    try {
      localStorage.setItem(`bkt-admin-view:${section}`, v)
    } catch {
      /* ignore */
    }
  }

  const query = useMemo(() => {
    const p = new URLSearchParams()
    if (q.trim()) p.set('q', q.trim())
    if (filter && filterVal) p.set(filter.key, filterVal)
    const s = p.toString()
    return s ? `?${s}` : ''
  }, [q, filter, filterVal])

  useEffect(() => {
    const ctrl = new AbortController()
    const t = setTimeout(() => {
      request(path + query, { signal: ctrl.signal })
        .then((data) => {
          setItems(data)
          setError('')
        })
        .catch((err) => err.name !== 'AbortError' && setError(err.message))
    }, 180)
    return () => {
      clearTimeout(t)
      ctrl.abort()
    }
  }, [request, path, query])

  const remove = async () => {
    setDeleting(true)
    try {
      await request(`${path}/${toDelete.id}`, { method: 'DELETE' })
      setItems((list) => list.filter((x) => x.id !== toDelete.id))
      if (contentKey) invalidateContent(contentKey)
      setToDelete(null)
    } catch (err) {
      setError(err.message)
      setToDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  const editHref = (item) => `/admin/${section}/${item.id}`
  const filtering = Boolean(q.trim() || filterVal)

  return (
    <div>
      <PageHeader
        icon={icon}
        title={title}
        count={items?.length}
        intro={intro}
        actions={<AddLink to={`/admin/${section}/new`}>Add {singular}</AddLink>}
      />

      {/* Toolbar */}
      <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-white p-2 ring-1 ring-ink/8 md:flex-row md:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search {title.toLowerCase()}</span>
          <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ash" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={searchPlaceholder || `Search ${title.toLowerCase()}`}
            className="w-full rounded-xl border-0 bg-fog py-2.5 pl-9 pr-3 font-sans text-sm text-ink placeholder:text-ink/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/25"
          />
        </label>
        {filter && (
          <div role="tablist" aria-label={filter.label} className="flex flex-wrap gap-1 rounded-xl bg-fog p-1">
            {[{ value: '', label: 'All' }, ...filter.options].map((o) => (
              <button
                key={o.value}
                type="button"
                role="tab"
                aria-selected={filterVal === o.value}
                onClick={() => setFilterVal(o.value)}
                className={cx(
                  'rounded-lg px-3 py-1.5 font-sans text-xs font-semibold transition-colors',
                  filterVal === o.value ? 'bg-white text-ink shadow-sm ring-1 ring-ink/8' : 'text-ash hover:text-ink',
                )}
              >
                {o.label}
              </button>
            ))}
          </div>
        )}
        {renderCard && (
          <div className="flex gap-1 rounded-xl bg-fog p-1" role="group" aria-label="Layout">
            {[
              ['cards', 'grid', 'Card view'],
              ['table', 'list', 'Table view'],
            ].map(([v, ic, label]) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                aria-label={label}
                title={label}
                onClick={() => chooseView(v)}
                className={cx('rounded-lg p-1.5 transition-colors', view === v ? 'bg-white text-ink shadow-sm ring-1 ring-ink/8' : 'text-ash hover:text-ink')}
              >
                <Icon name={ic} className="h-4 w-4" />
              </button>
            ))}
          </div>
        )}
      </div>

      {error && <div className="mt-4"><Notice tone="error">{error}</Notice></div>}

      <div className="mt-4">
        {items === null ? (
          <Skeleton cards={view === 'cards'} />
        ) : items.length === 0 ? (
          <Empty icon={icon} filtering={filtering} section={section} singular={singular} onClear={() => {
            setQ('')
            setFilterVal('')
          }} />
        ) : view === 'cards' ? (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {items.map((item) => (
              <li key={item.id} className="group relative overflow-hidden rounded-2xl bg-white ring-1 ring-ink/8 transition-shadow hover:shadow-[0_18px_40px_-22px_rgba(22,24,28,0.45)]">
                <Link to={editHref(item)} className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
                  {renderCard(item)}
                </Link>
                <RowActions item={item} editHref={editHref(item)} onDelete={() => setToDelete(item)} floating />
              </li>
            ))}
          </ul>
        ) : (
          <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-ink/8">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[44rem] text-left">
                <thead>
                  <tr className="border-b border-ink/8">
                    {columns.map((c) => (
                      <th key={c.label} scope="col" className={cx('px-5 py-3 font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-ash', c.className)}>
                        {c.label}
                      </th>
                    ))}
                    <th scope="col" className="w-28 px-5 py-3">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/6">
                  {items.map((item) => (
                    <tr key={item.id} className="group transition-colors hover:bg-fog/60">
                      {columns.map((c, i) => (
                        <td key={c.label} className={cx('px-5 py-3 align-middle font-sans text-sm text-ink', c.className)}>
                          {i === 0 ? (
                            <Link to={editHref(item)} className="font-semibold text-ink hover:text-brand">
                              {c.render(item)}
                            </Link>
                          ) : (
                            c.render(item)
                          )}
                        </td>
                      ))}
                      <td className="px-5 py-3 text-right">
                        <RowActions item={item} editHref={editHref(item)} onDelete={() => setToDelete(item)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <Confirm
        open={!!toDelete}
        title={`Delete ${toDelete ? itemLabel(toDelete) : ''}?`}
        body="This removes it from the website straight away and can't be undone."
        onConfirm={remove}
        onCancel={() => setToDelete(null)}
        busy={deleting}
      />
    </div>
  )
}

function RowActions({ item, editHref, onDelete, floating }) {
  const btn = 'inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand'
  return (
    <div
      className={cx(
        'flex justify-end gap-1',
        floating && 'absolute right-3 top-3 rounded-xl bg-white/95 p-1 shadow-sm ring-1 ring-ink/8 backdrop-blur transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100',
      )}
    >
      <Link to={editHref} aria-label={`Edit ${item.name || item.title || item.businessName || ''}`} title="Edit" className={cx(btn, 'text-ash hover:bg-fog hover:text-ink')}>
        <Icon name="edit" className="h-4 w-4" />
      </Link>
      <button type="button" onClick={onDelete} aria-label={`Delete ${item.name || item.title || item.businessName || ''}`} title="Delete" className={cx(btn, 'text-ash hover:bg-rust/10 hover:text-rust')}>
        <Icon name="trash" className="h-4 w-4" />
      </button>
    </div>
  )
}

function Skeleton({ cards }) {
  return cards ? (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4" aria-busy="true" aria-label="Loading">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl bg-white ring-1 ring-ink/8">
          <div className="aspect-[4/3] animate-pulse bg-fog" />
          <div className="space-y-2 p-4">
            <div className="h-3 w-2/3 animate-pulse rounded bg-fog" />
            <div className="h-3 w-1/3 animate-pulse rounded bg-fog" />
          </div>
        </div>
      ))}
    </div>
  ) : (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-ink/8" aria-busy="true" aria-label="Loading">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="flex items-center gap-4 border-b border-ink/6 px-5 py-4 last:border-0">
          <div className="h-11 w-11 animate-pulse rounded-lg bg-fog" />
          <div className="h-3 w-1/3 animate-pulse rounded bg-fog" />
          <div className="ml-auto h-3 w-16 animate-pulse rounded bg-fog" />
        </div>
      ))}
    </div>
  )
}

function Empty({ icon, filtering, section, singular, onClear }) {
  return (
    <div className="flex flex-col items-center rounded-2xl bg-white px-6 py-16 text-center ring-1 ring-ink/8">
      <span className="flex h-14 w-14 -skew-x-[9deg] items-center justify-center rounded-[1rem_0.3rem_1rem_0.3rem] bg-fog text-ash">
        <Icon name={filtering ? 'search' : icon} className="h-6 w-6 skew-x-[9deg]" />
      </span>
      <p className="mt-4 font-wide text-lg font-bold uppercase tracking-tight text-ink">{filtering ? 'No matches' : `No ${section} yet`}</p>
      <p className="mt-1 max-w-sm font-sans text-sm text-ash">
        {filtering ? 'Nothing matches that search or filter.' : `Add the first ${singular} and it appears on the website straight away.`}
      </p>
      <div className="mt-5">
        {filtering ? (
          <Button variant="ghost" onClick={onClear}>
            Clear search
          </Button>
        ) : (
          <AddLink to={`/admin/${section}/new`}>Add {singular}</AddLink>
        )}
      </div>
    </div>
  )
}

/* ── Editor ────────────────────────────────────────────────────────── */

function EditView({ section, title, singular, path, blank, Editor, contentKey, itemLabel, prepare = (x) => x, id, statusOf, siteUrl }) {
  const { request } = useAuth()
  const navigate = useNavigate()
  const isNew = id === 'new'
  const [value, setValue] = useState(isNew ? blank : null)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (isNew) return
    request(`${path}/${id}`)
      .then(setValue)
      .catch((err) => setError(err.status === 404 ? `This ${singular} no longer exists.` : err.message))
  }, [request, path, id, isNew, singular])

  /* Warn before leaving with unsaved changes (tab close / reload). */
  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e) => e.preventDefault()
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])

  const set = useCallback((patch) => {
    setValue((v) => ({ ...v, ...(typeof patch === 'function' ? patch(v) : patch) }))
    setDirty(true)
    setSaved(false)
    if (typeof patch !== 'function') {
      setErrors((e) => {
        const keys = Object.keys(patch)
        if (!keys.some((k) => e[k])) return e
        const next = { ...e }
        keys.forEach((k) => delete next[k])
        return next
      })
    }
  }, [])

  const save = async (e) => {
    e?.preventDefault()
    setSaving(true)
    setError('')
    try {
      const body = prepare(value)
      const res = isNew ? await request(path, { method: 'POST', body }) : await request(`${path}/${id}`, { method: 'PATCH', body })
      if (contentKey) invalidateContent(contentKey)
      setDirty(false)
      setErrors({})
      if (isNew) {
        navigate(`/admin/${section}/${res.id}`, { replace: true })
      } else {
        setValue(res)
        setSaved(true)
      }
    } catch (err) {
      setErrors(err.fields || {})
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    setDeleting(true)
    try {
      await request(`${path}/${id}`, { method: 'DELETE' })
      if (contentKey) invalidateContent(contentKey)
      navigate(`/admin/${section}`, { replace: true })
    } catch (err) {
      setError(err.message)
      setConfirmDelete(false)
      setDeleting(false)
    }
  }

  const back = (
    <Link to={`/admin/${section}`} className="inline-flex items-center gap-1.5 font-sans text-sm font-semibold text-ash hover:text-brand">
      <Icon name="back" className="h-4 w-4" /> {title}
    </Link>
  )

  if (!value) {
    return (
      <div>
        {back}
        <div className="mt-6">{error ? <Notice tone="error">{error}</Notice> : <Skeleton />}</div>
      </div>
    )
  }

  const status = !isNew && statusOf?.(value)
  const live = !isNew && siteUrl?.(value)

  return (
    <form onSubmit={save} noValidate className="pb-4">
      {back}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-wide text-2xl font-extrabold uppercase tracking-tight text-ink sm:text-[1.75rem]">
            {isNew ? `New ${singular}` : itemLabel(value) || `Edit ${singular}`}
          </h1>
          {status && <Badge tone={status.tone}>{status.label}</Badge>}
        </div>
        {!isNew && (
          <div className="flex flex-wrap gap-2">
            {live && (
              <a href={live} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 font-sans text-sm font-semibold text-ink ring-1 ring-ink/12 transition-colors hover:bg-white">
                <Icon name="external" className="h-4 w-4" /> View on site
              </a>
            )}
            <button type="button" onClick={() => setConfirmDelete(true)} className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 font-sans text-sm font-semibold text-rust ring-1 ring-rust/25 transition-colors hover:bg-rust hover:text-white">
              <Icon name="trash" className="h-4 w-4" /> Delete
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 space-y-3">{error && <Notice tone="error">{error}</Notice>}</div>

      <div className="mt-6">
        <Editor value={value} set={set} errors={errors} isNew={isNew} />
      </div>

      {/* Floating save bar, always within reach on long forms. */}
      <div className="sticky bottom-4 z-20 mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-carbon px-4 py-3 text-white shadow-[0_18px_40px_-16px_rgba(12,13,15,0.55)] sm:px-5">
          <span className="flex items-center gap-2 font-sans text-sm" role="status">
            {saved ? (
              <>
                <Icon name="check" className="h-4 w-4 text-brand-glow" strokeWidth={2.5} /> Saved — live on the website
              </>
            ) : dirty ? (
              <>
                <span className="h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" /> Unsaved changes
              </>
            ) : isNew ? (
              <span className="text-white/60">Fill in the details, then create</span>
            ) : (
              <span className="text-white/60">No changes</span>
            )}
          </span>
          <div className="flex gap-2">
            <Link to={`/admin/${section}`} className="inline-flex items-center rounded-xl px-4 py-2.5 font-sans text-sm font-semibold text-white/80 ring-1 ring-white/15 transition-colors hover:bg-white/5 hover:text-white">
              {dirty ? 'Discard' : 'Back'}
            </Link>
            <button
              type="submit"
              disabled={saving || (!dirty && !isNew)}
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-brand px-5 py-2.5 font-sans text-sm font-semibold text-white transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-glow disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Icon name="check" className="h-4 w-4" strokeWidth={2.5} />
              {saving ? 'Saving…' : isNew ? `Create ${singular}` : 'Save changes'}
            </button>
          </div>
        </div>
      </div>

      <Confirm
        open={confirmDelete}
        title={`Delete ${itemLabel(value)}?`}
        body="This removes it from the website straight away and can't be undone."
        onConfirm={remove}
        onCancel={() => setConfirmDelete(false)}
        busy={deleting}
      />
    </form>
  )
}
