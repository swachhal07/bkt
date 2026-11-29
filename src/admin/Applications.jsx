import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from './auth'
import { Badge, Button, Confirm, Input, Notice, Select, TextArea, cx } from './ui'
import { PageHeader } from './Resource'

/* Become a dealer submissions. Pick one on the left to read it, set its
   status and notes, approve it into the dealer list, or delete it. */

const STATUS = {
  new: { label: 'New', tone: 'blue' },
  contacted: { label: 'Contacted', tone: 'amber' },
  approved: { label: 'Approved', tone: 'green' },
  rejected: { label: 'Rejected', tone: 'red' },
}
const when = (d) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(d))

export default function Applications() {
  const { request } = useAuth()
  const [items, setItems] = useState(null)
  const [status, setStatus] = useState('')
  const [openId, setOpenId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    request(`/api/admin/dealer-applications${status ? `?status=${status}` : ''}`)
      .then((list) => {
        setItems(list)
        setOpenId((id) => (list.some((a) => a.id === id) ? id : list[0]?.id ?? null))
      })
      .catch((err) => setError(err.message))
  }, [request, status])

  const open = items?.find((a) => a.id === openId)
  const replace = (a) => setItems((list) => list.map((x) => (x.id === a.id ? a : x)))
  const drop = (id) => {
    setItems((list) => list.filter((x) => x.id !== id))
    setOpenId(null)
  }

  return (
    <div>
      <PageHeader icon="inbox" title="Applications" count={items?.length} intro="Submissions from the Become a dealer form on the website. Review them, keep notes, and approve good ones into your dealer list." />

      <div className="mt-6 inline-flex flex-wrap gap-1 rounded-2xl bg-white p-1.5 ring-1 ring-ink/8" role="tablist" aria-label="Filter by status">
        {[['', 'All'], ...Object.entries(STATUS).map(([k, v]) => [k, v.label])].map(([k, l]) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={status === k}
            onClick={() => setStatus(k)}
            className={cx('rounded-xl px-3.5 py-2 font-sans text-xs font-semibold transition-colors', status === k ? 'bg-carbon text-white' : 'text-ash hover:bg-fog hover:text-ink')}
          >
            {l}
          </button>
        ))}
      </div>

      {error && <div className="mt-4"><Notice tone="error">{error}</Notice></div>}

      {items === null ? (
        <p className="mt-8 font-sans text-sm text-ash">Loading…</p>
      ) : items.length === 0 ? (
        <div className="mt-6 rounded-2xl bg-white px-5 py-14 text-center ring-1 ring-ink/8 font-sans text-sm text-ash">
          No applications {status ? `marked ${STATUS[status].label.toLowerCase()}` : 'yet'}.
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[22rem_1fr]">
          <ul className="max-h-[72vh] divide-y divide-ink/6 self-start overflow-y-auto rounded-2xl bg-white ring-1 ring-ink/8">
            {items.map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(a.id)}
                  aria-current={a.id === openId}
                  className={cx('block w-full px-4 py-3 text-left transition-colors', a.id === openId ? 'bg-mist' : 'hover:bg-fog/60')}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-sans text-sm font-semibold text-ink">{a.name}</span>
                    <Badge tone={STATUS[a.status].tone}>{STATUS[a.status].label}</Badge>
                  </span>
                  <span className="mt-0.5 block font-sans text-xs text-ash">
                    {a.location} · {when(a.createdAt)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {open && <Detail key={open.id} app={open} onChange={replace} onDeleted={drop} />}
        </div>
      )}
    </div>
  )
}

function Detail({ app, onChange, onDeleted }) {
  const { request } = useAuth()
  const [status, setStatus] = useState(app.status)
  const [notes, setNotes] = useState(app.notes)
  const [businessName, setBusinessName] = useState('')
  const [msg, setMsg] = useState(null)
  const [busy, setBusy] = useState('')
  const [confirm, setConfirm] = useState(false)

  const save = async () => {
    setBusy('save')
    setMsg(null)
    try {
      onChange(await request(`/api/admin/dealer-applications/${app.id}`, { method: 'PATCH', body: { status, notes } }))
      setMsg({ tone: 'success', text: 'Saved.' })
    } catch (err) {
      setMsg({ tone: 'error', text: err.message })
    } finally {
      setBusy('')
    }
  }

  const approve = async () => {
    setBusy('approve')
    setMsg(null)
    try {
      const res = await request(`/api/admin/dealer-applications/${app.id}/approve`, { method: 'POST', body: { businessName: businessName.trim() || undefined } })
      onChange(res.application)
      setStatus('approved')
      setMsg({ tone: 'success', text: <>Approved and added to the dealer list. <Link className="font-semibold underline underline-offset-4" to={`/admin/dealers/${res.dealer.id}`}>Open the dealer</Link> to add their city and address.</> })
    } catch (err) {
      setMsg({ tone: 'error', text: err.message })
    } finally {
      setBusy('')
    }
  }

  const remove = async () => {
    setBusy('delete')
    try {
      await request(`/api/admin/dealer-applications/${app.id}`, { method: 'DELETE' })
      onDeleted(app.id)
    } catch (err) {
      setMsg({ tone: 'error', text: err.message })
      setBusy('')
      setConfirm(false)
    }
  }

  const rows = [
    ['Phone', <a key="p" href={`tel:${app.phone}`} className="text-brand underline underline-offset-4">{app.phone}</a>],
    ['Email', <a key="e" href={`mailto:${app.email}`} className="text-brand underline underline-offset-4">{app.email}</a>],
    ['Dealership location', `${app.location} Province`],
    ['Age', app.age],
    ['Education', app.education],
    ['Current or past business', app.business],
    ['Received', when(app.createdAt)],
  ]

  return (
    <div className="rounded-2xl bg-white p-5 ring-1 ring-ink/8 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className="font-wide text-xl font-bold uppercase tracking-tight text-ink">{app.name}</h2>
        <Badge tone={STATUS[app.status].tone}>{STATUS[app.status].label}</Badge>
      </div>

      <dl className="mt-5 divide-y divide-ink/8 border-y border-ink/8">
        {rows.map(([k, v]) => (
          <div key={k} className="grid gap-1 py-2.5 sm:grid-cols-[12rem_1fr]">
            <dt className="font-sans text-xs font-semibold uppercase tracking-wider text-ash">{k}</dt>
            <dd className="whitespace-pre-wrap font-sans text-sm text-ink">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 grid gap-4 sm:grid-cols-[14rem_1fr]">
        <Select label="Status" value={status} options={Object.entries(STATUS).map(([value, v]) => ({ value, label: v.label }))} onChange={(e) => setStatus(e.target.value)} />
        <TextArea label="Notes (only you see these)" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>

      {msg && <div className="mt-4"><Notice tone={msg.tone}>{msg.text}</Notice></div>}

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Button variant="primary" onClick={save} disabled={!!busy}>
          {busy === 'save' ? 'Saving…' : 'Save status & notes'}
        </Button>
        <Button variant="danger" onClick={() => setConfirm(true)} disabled={!!busy}>
          Delete
        </Button>
      </div>

      {app.status !== 'approved' && (
        <div className="mt-6 rounded-lg border border-brand/20 bg-mist/50 p-4">
          <p className="font-sans text-sm font-semibold text-ink">Approve as a dealer</p>
          <p className="mt-1 font-sans text-xs text-ash">Adds them to the Dealers list with their phone, email and province.</p>
          <div className="mt-3 flex flex-wrap items-end gap-2">
            <Input label="Business name (optional)" value={businessName} placeholder={app.name} className="min-w-[16rem] flex-1" onChange={(e) => setBusinessName(e.target.value)} />
            <Button variant="brand" onClick={approve} disabled={!!busy}>
              {busy === 'approve' ? 'Approving…' : 'Approve & add dealer'}
            </Button>
          </div>
        </div>
      )}

      <Confirm
        open={confirm}
        title={`Delete ${app.name}'s application?`}
        body="This can't be undone. A dealer already created from it stays in the Dealers list."
        onConfirm={remove}
        onCancel={() => setConfirm(false)}
        busy={busy === 'delete'}
      />
    </div>
  )
}
