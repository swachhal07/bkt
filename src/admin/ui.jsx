import { useEffect, useId, useRef, useState } from 'react'
import { useAuth } from './auth'

/* Small form kit for the admin panel, in the site's tokens: fog fields
   that turn white with a brand edge on focus, ink buttons, rust errors. */

export const cx = (...c) => c.filter(Boolean).join(' ')

const fieldCls =
  'block w-full rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 font-sans text-[15px] text-ink placeholder:text-ink/35 transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 disabled:bg-fog'

export function Field({ label, hint, error, required, children, className = '' }) {
  return (
    <div className={className}>
      {label && (
        <span className="mb-1.5 block font-sans text-[13px] font-semibold text-ink">
          {label}
          {required && <span className="ml-0.5 text-brand">*</span>}
        </span>
      )}
      {children}
      {hint && !error && <p className="mt-1 font-sans text-xs text-ash">{hint}</p>}
      {error && <p className="mt-1 font-sans text-xs font-medium text-rust">{error}</p>}
    </div>
  )
}

export function Input({ label, hint, error, required, className, ...props }) {
  const id = useId()
  return (
    <Field label={label && <label htmlFor={id}>{label}</label>} hint={hint} error={error} required={required} className={className}>
      <input id={id} aria-invalid={!!error} className={cx(fieldCls, error && 'border-rust')} {...props} />
    </Field>
  )
}

export function TextArea({ label, hint, error, required, className, rows = 4, ...props }) {
  const id = useId()
  return (
    <Field label={label && <label htmlFor={id}>{label}</label>} hint={hint} error={error} required={required} className={className}>
      <textarea id={id} rows={rows} aria-invalid={!!error} className={cx(fieldCls, 'resize-y leading-relaxed', error && 'border-rust')} {...props} />
    </Field>
  )
}

export function Select({ label, hint, error, required, className, options, ...props }) {
  const id = useId()
  return (
    <Field label={label && <label htmlFor={id}>{label}</label>} hint={hint} error={error} required={required} className={className}>
      <select id={id} aria-invalid={!!error} className={cx(fieldCls, 'cursor-pointer', error && 'border-rust')} {...props}>
        {options.map((o) => {
          const [value, text] = typeof o === 'string' ? [o, o] : [o.value, o.label]
          return (
            <option key={value} value={value}>
              {text}
            </option>
          )
        })}
      </select>
    </Field>
  )
}

export function Toggle({ label, checked, onChange, hint }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="h-5 w-9 rounded-full bg-ink/20 transition-colors peer-checked:bg-brand peer-focus-visible:ring-2 peer-focus-visible:ring-brand/40" />
        <span className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-4" />
      </span>
      <span>
        <span className="block font-sans text-sm font-semibold text-ink">{label}</span>
        {hint && <span className="block font-sans text-xs text-ash">{hint}</span>}
      </span>
    </label>
  )
}

export function Button({ variant = 'primary', size = 'md', className = '', children, ...props }) {
  const styles = {
    primary: 'bg-ink text-white hover:bg-brand',
    brand: 'bg-brand text-white hover:bg-brand-dark',
    ghost: 'border border-ink/15 bg-white text-ink hover:border-ink/40',
    danger: 'border border-rust/30 bg-white text-rust hover:bg-rust hover:text-white',
    dangerSolid: 'bg-rust text-white hover:bg-rust/90',
  }
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-4 py-2.5 text-sm' }
  return (
    <button
      type="button"
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-lg font-sans font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50',
        styles[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

/* List of short strings edited as chips: Enter or comma adds, × removes. */
export function TagInput({ label, hint, value = [], onChange, placeholder = 'Type and press Enter', suggestions = [] }) {
  const id = useId()
  const [draft, setDraft] = useState('')
  const add = (raw) => {
    const items = raw.split(',').map((s) => s.trim()).filter(Boolean)
    const next = [...value]
    for (const it of items) if (!next.includes(it)) next.push(it)
    onChange(next)
    setDraft('')
  }
  const unused = suggestions.filter((s) => !value.includes(s))
  return (
    <Field label={label && <label htmlFor={id}>{label}</label>} hint={hint}>
      <div className="rounded-lg border border-ink/12 bg-white p-2 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15">
        <div className="flex flex-wrap gap-1.5">
          {value.map((v) => (
            <span key={v} className="inline-flex items-center gap-1 rounded-md bg-mist px-2 py-1 font-sans text-[13px] text-brand">
              {v}
              <button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(value.filter((x) => x !== v))} className="text-brand/60 hover:text-rust">
                ×
              </button>
            </span>
          ))}
          <input
            id={id}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ',') && draft.trim()) {
                e.preventDefault()
                add(draft)
              } else if (e.key === 'Backspace' && !draft && value.length) {
                onChange(value.slice(0, -1))
              }
            }}
            onBlur={() => draft.trim() && add(draft)}
            placeholder={value.length ? '' : placeholder}
            className="min-w-[10rem] flex-1 border-0 bg-transparent px-1 py-1 font-sans text-[15px] text-ink placeholder:text-ink/35 focus:outline-none"
          />
        </div>
      </div>
      {unused.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {unused.slice(0, 24).map((s) => (
            <button key={s} type="button" onClick={() => onChange([...value, s])} className="rounded-md border border-dashed border-ink/20 px-2 py-0.5 font-sans text-xs text-ash hover:border-brand hover:text-brand">
              + {s}
            </button>
          ))}
        </div>
      )}
    </Field>
  )
}

/* Image picker: upload to Cloudinary through the API, or paste a URL when
   Cloudinary isn't set up yet. `fallback` previews what the site shows
   when the record has no image of its own (the bundled picture). */
let cloudinaryStatus = null
export function ImageField({ label = 'Image', value, onChange, folder, fallback, aspect = 'aspect-[4/3]', fit = 'object-cover' }) {
  const { request } = useAuth()
  const inputRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [ready, setReady] = useState(cloudinaryStatus)

  useEffect(() => {
    if (cloudinaryStatus !== null) return
    request('/api/admin/uploads/status')
      .then((s) => {
        cloudinaryStatus = s.cloudinary
        setReady(s.cloudinary)
      })
      .catch(() => setReady(false))
  }, [request])

  const upload = async (file) => {
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const form = new FormData()
      form.append('file', file)
      const res = await request(`/api/admin/uploads?folder=${folder}`, { method: 'POST', form })
      onChange(res)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const src = value?.url || fallback
  return (
    <Field label={label} error={error}>
      <div className="flex flex-col gap-3">
        <div className={cx('relative w-full max-w-xs shrink-0 overflow-hidden rounded-xl border border-ink/10 bg-fog', aspect)}>
          {src ? (
            <img src={src} alt="" className={cx('absolute inset-0 h-full w-full', fit)} />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center font-sans text-xs text-ash">No image</span>
          )}
          {!value?.url && fallback && (
            <span className="absolute left-2 top-2 rounded bg-white/90 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-ash">Built-in</span>
          )}
          {busy && <span className="absolute inset-0 flex items-center justify-center bg-white/70 font-sans text-xs font-semibold text-ink">Uploading…</span>}
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" size="sm" disabled={busy || ready === false} onClick={() => inputRef.current?.click()}>
              {value?.url ? 'Replace image' : 'Upload image'}
            </Button>
            {value?.url && (
              <Button variant="danger" size="sm" disabled={busy} onClick={() => onChange({ url: '', publicId: '' })}>
                Remove
              </Button>
            )}
          </div>
          <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
          {ready === false && (
            <p className="font-sans text-xs leading-relaxed text-ash">
              Uploads are off until Cloudinary keys are set on the server. You can paste an image URL instead:
            </p>
          )}
          {ready === false && (
            <input
              value={value?.url || ''}
              onChange={(e) => onChange({ url: e.target.value.trim(), publicId: '' })}
              placeholder="https://…"
              className={fieldCls}
            />
          )}
          <p className="font-sans text-xs text-ash">JPG, PNG, WebP or AVIF, up to 8 MB.</p>
        </div>
      </div>
    </Field>
  )
}

/* Confirm step for deletes. */
export function Confirm({ open, title, body, confirmLabel = 'Delete', onConfirm, onCancel, busy }) {
  const btn = useRef(null)
  useEffect(() => {
    if (!open) return
    btn.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onCancel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onCancel])
  if (!open) return null
  return (
    <div role="alertdialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[60] flex items-center justify-center bg-carbon/50 p-4" onClick={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="anim-pop w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl" style={{ transformOrigin: 'center' }}>
        <h2 className="font-wide text-lg font-bold text-ink">{title}</h2>
        {body && <p className="mt-2 font-sans text-sm leading-relaxed text-ash">{body}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
          <Button ref={btn} variant="dangerSolid" onClick={onConfirm} disabled={busy}>
            {busy ? 'Deleting…' : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}

export function Notice({ tone = 'info', children }) {
  const tones = {
    info: 'border-ink/10 bg-fog text-ink',
    success: 'border-brand/25 bg-mist text-brand',
    error: 'border-rust/30 bg-rust/5 text-rust',
  }
  return <div role={tone === 'error' ? 'alert' : 'status'} className={cx('rounded-lg border px-4 py-3 font-sans text-sm', tones[tone])}>{children}</div>
}

export function Badge({ tone = 'neutral', children }) {
  const tones = {
    neutral: 'bg-fog text-ash',
    green: 'bg-mist text-brand',
    amber: 'bg-amber-50 text-amber-700',
    red: 'bg-rust/10 text-rust',
    blue: 'bg-sky-50 text-sky-700',
  }
  return <span className={cx('inline-flex items-center rounded-full px-2 py-0.5 font-sans text-[11px] font-semibold', tones[tone])}>{children}</span>
}
