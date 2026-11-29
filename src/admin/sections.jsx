import { useEffect, useState } from 'react'
import LeafletMap, { NEPAL_CENTER } from '../components/map/LeafletMap'
import Resource from './Resource'
import { Badge, Button, Field, ImageField, Input, Select, TagInput, TextArea, Toggle, cx } from './ui'
import { sectors, rangeGroups, fromApiProduct } from '../data/products'
import { fromApiPost } from '../data/posts'
import { board as bundledBoard, management as bundledManagement } from '../data/team'

/* The four content types: list columns, blank record and editor form. */

const slugify = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)

export const PROVINCES = ['Koshi', 'Madhesh', 'Bagmati', 'Gandaki', 'Lumbini', 'Karnali', 'Sudurpashchim']
const POST_CATEGORIES = ['Guides', 'Agriculture', 'Innovation', 'Maintenance', 'Industry']
const sectorOptions = sectors.map((s) => ({ value: s.id, label: s.name }))

/* Editor card: a titled panel with a ruled header. */
const Section = ({ title, children, hint }) => (
  <section className="overflow-hidden rounded-2xl bg-white ring-1 ring-ink/8">
    <header className="flex items-center gap-3 border-b border-ink/6 px-5 py-4 sm:px-6">
      <span aria-hidden="true" className="h-3.5 w-1.5 shrink-0 -skew-x-[20deg] rounded-[1px] bg-brand" />
      <div>
        <h2 className="font-wide text-sm font-bold uppercase tracking-[0.06em] text-ink">{title}</h2>
        {hint && <p className="mt-0.5 font-sans text-xs text-ash">{hint}</p>}
      </div>
    </header>
    <div className="grid gap-4 p-5 sm:p-6">{children}</div>
  </section>
)

const Thumb = ({ src, round, contain }) =>
  src ? (
    <img src={src} alt="" loading="lazy" className={cx('h-11 w-11 shrink-0 bg-fog', round ? 'rounded-full object-cover' : 'rounded-lg', contain ? 'object-contain p-0.5' : 'object-cover')} />
  ) : (
    <span className={cx('h-11 w-11 shrink-0 bg-fog', round ? 'rounded-full' : 'rounded-lg')} />
  )

const live = (on, yes = 'Live', no = 'Hidden') => (on ? { label: yes, tone: 'green' } : { label: no, tone: 'neutral' })

/* ══ Products ══════════════════════════════════════════════════════════ */

function SizesEditor({ value, onChange }) {
  const cols = [
    { k: 'size', label: 'Size', w: 'min-w-[10rem]' },
    { k: 'version', label: 'Version', w: 'min-w-[8rem]' },
    { k: 'load', label: 'LI / SS', w: 'min-w-[6rem]' },
    { k: 'rim', label: 'Rim', w: 'min-w-[6rem]' },
    { k: 'od', label: 'OD mm', w: 'min-w-[5rem]' },
  ]
  const edit = (i, k, v) => onChange(value.map((row, j) => (j === i ? { ...row, [k]: v } : row)))
  return (
    <div>
      <div className="overflow-x-auto rounded-lg border border-ink/10">
        <table className="w-full text-left">
          <thead className="bg-fog/60">
            <tr>
              {cols.map((c) => (
                <th key={c.k} className="px-2 py-2 font-sans text-[11px] font-semibold uppercase tracking-wider text-ash">
                  {c.label}
                </th>
              ))}
              <th className="w-10" />
            </tr>
          </thead>
          <tbody>
            {value.map((row, i) => (
              <tr key={i} className="border-t border-ink/8">
                {cols.map((c) => (
                  <td key={c.k} className={cx('px-1 py-1', c.w)}>
                    <input
                      aria-label={`${c.label}, row ${i + 1}`}
                      value={row[c.k] || ''}
                      onChange={(e) => edit(i, c.k, e.target.value)}
                      className="w-full rounded-md border border-transparent bg-transparent px-2 py-1.5 font-mono text-[13px] text-ink hover:border-ink/10 focus:border-brand focus:bg-white focus:outline-none"
                    />
                  </td>
                ))}
                <td className="px-1 text-center">
                  <button type="button" aria-label={`Remove row ${i + 1}`} onClick={() => onChange(value.filter((_, j) => j !== i))} className="rounded px-2 py-1 font-sans text-lg leading-none text-ash hover:text-rust">
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Button variant="ghost" size="sm" className="mt-3" onClick={() => onChange([...value, { size: '', version: 'STANDARD', load: '', rim: '', od: '' }])}>
        + Add size
      </Button>
    </div>
  )
}

function ProductEditor({ value: p, set, errors, isNew }) {
  const preview = fromApiProduct({ ...p, slug: p.slug || '' })
  const groupChoices = rangeGroups.filter((g) => (p.sectors?.length ? p.sectors : [p.sector]).includes(g.sector))
  const toggleSector = (id, on) => {
    const next = on ? [...new Set([...(p.sectors || []), id])] : (p.sectors || []).filter((s) => s !== id)
    set({ sectors: next.length ? next : [p.sector] })
  }
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
      <div className="grid gap-6">
        <Section title="Basics">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Name"
              required
              value={p.name}
              error={errors.name}
              onChange={(e) => set(isNew && (!p.slug || p.slug === slugify(p.name)) ? { name: e.target.value, slug: slugify(e.target.value) } : { name: e.target.value })}
            />
            <Input label="URL slug" required value={p.slug} error={errors.slug} hint="Page address: /products/<slug>. Changing it breaks old links." onChange={(e) => set({ slug: slugify(e.target.value) })} />
            <Select label="Main sector" required value={p.sector} options={sectorOptions} error={errors.sector} onChange={(e) => set({ sector: e.target.value, sectors: [...new Set([e.target.value, ...(p.sectors || []).filter((s) => s !== p.sector)])] })} />
            <Field label="Also listed under">
              <div className="flex flex-wrap gap-4 pt-2">
                {sectors.map((s) => (
                  <label key={s.id} className="flex items-center gap-2 font-sans text-sm">
                    <input type="checkbox" className="h-4 w-4 accent-[var(--color-brand)]" disabled={s.id === p.sector} checked={(p.sectors || []).includes(s.id) || s.id === p.sector} onChange={(e) => toggleSector(s.id, e.target.checked)} />
                    {s.name}
                  </label>
                ))}
              </div>
            </Field>
            <Input label="Construction" value={p.construction} placeholder="Radial / Bias" onChange={(e) => set({ construction: e.target.value })} />
            <Input label="Range" value={p.range} placeholder="e.g. Agrimax" onChange={(e) => set({ range: e.target.value })} />
          </div>
          <TextArea label="Description" rows={6} value={p.text} hint="The first sentence is used as the short summary on cards." onChange={(e) => set({ text: e.target.value })} />
        </Section>

        <Section title="Use and features">
          <TagInput label="Machines" value={p.machines} onChange={(v) => set({ machines: v })} />
          <TagInput label="Applications" value={p.applications} onChange={(v) => set({ applications: v })} />
          <TagInput label="Features" value={p.features} onChange={(v) => set({ features: v })} hint="Each feature shows with its icon on the tyre page." />
          <Field label="Machine groups (Products page filter)">
            <div className="flex flex-wrap gap-2">
              {groupChoices.map((g) => {
                const on = (p.groups || []).includes(g.id)
                return (
                  <button
                    key={g.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => set({ groups: on ? p.groups.filter((x) => x !== g.id) : [...(p.groups || []), g.id] })}
                    className={cx('rounded-md border px-2.5 py-1 font-sans text-xs font-semibold transition-colors', on ? 'border-brand bg-brand text-white' : 'border-ink/15 text-ink hover:border-ink/40')}
                  >
                    {g.name}
                  </button>
                )
              })}
            </div>
          </Field>
          <TagInput label="Sizes stocked in Nepal" value={p.stock} onChange={(v) => set({ stock: v })} hint="Shown as “Stocked in Nepal” chips on the tyre page." />
        </Section>

        <Section title="Size table" hint="One row per size / version / load index, as BKT lists it.">
          <SizesEditor value={p.sizes || []} onChange={(v) => set({ sizes: v })} />
        </Section>
      </div>

      <div className="grid content-start gap-6">
        <Section title="Visibility">
          <Toggle label="Show on website" checked={p.published} onChange={(v) => set({ published: v })} />
          <Toggle label="“New” badge" checked={p.isNew} onChange={(v) => set({ isNew: v })} />
          <Input label="Order" type="number" value={p.order} hint="Lower numbers come first." onChange={(e) => set({ order: Number(e.target.value) })} />
        </Section>
        <Section title="Images">
          <ImageField label="Product render" value={p.image} folder="products" fallback={preview.image} aspect="aspect-square" fit="object-contain" onChange={(img) => set({ image: img })} />
          <ImageField label="Card thumbnail (optional)" value={p.thumb} folder="products" fallback={preview.thumb} aspect="aspect-square" fit="object-contain" onChange={(img) => set({ thumb: img })} />
        </Section>
        <Section title="Media">
          <Input label="Sketchfab model ID" value={p.model} hint="For the 3D viewer. Leave empty to hide it." onChange={(e) => set({ model: e.target.value.trim() })} />
          <Input label="YouTube video ID" value={p.video?.id || ''} placeholder="e.g. WvNABm3B5gY" onChange={(e) => set({ video: { ...(p.video || {}), id: e.target.value.trim() } })} />
          <Input label="Video title" value={p.video?.title || ''} onChange={(e) => set({ video: { ...(p.video || {}), title: e.target.value } })} />
        </Section>
      </div>
    </div>
  )
}

export function ProductsSection() {
  return (
    <Resource
      section="products"
      title="Products"
      singular="product"
      icon="tyre"
      path="/api/admin/products"
      contentKey="products"
      intro="Every tyre on the Products page. Hidden tyres stay here but disappear from the site."
      itemLabel={(p) => p.name}
      statusOf={(p) => live(p.published)}
      siteUrl={(p) => `/products/${p.slug}`}
      searchPlaceholder="Search name, slug or range"
      filter={{ key: 'sector', label: 'Sector', options: sectorOptions }}
      defaultView="table"
      blank={{ name: '', slug: '', sector: 'agriculture', sectors: ['agriculture'], construction: 'Radial', range: '', isNew: false, model: '', video: { id: '', title: '' }, text: '', machines: [], applications: [], features: [], sizes: [], groups: [], stock: [], image: { url: '', publicId: '' }, thumb: { url: '', publicId: '' }, published: true, order: 999 }}
      Editor={ProductEditor}
      renderCard={(p) => {
        const v = fromApiProduct(p)
        return (
          <>
            <div className="relative aspect-[4/3] bg-gradient-to-b from-fog to-white">
              {v.thumb && <img src={v.thumb} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-contain p-6 transition-transform duration-500 group-hover:scale-[1.04]" />}
              <span className="absolute left-3 top-3 flex gap-1">
                {!p.published && <Badge>Hidden</Badge>}
                {p.isNew && <Badge tone="blue">New</Badge>}
              </span>
            </div>
            <div className="border-t border-ink/6 px-4 py-3">
              <p className="truncate font-wide text-sm font-bold uppercase tracking-tight text-ink">{p.name}</p>
              <p className="mt-0.5 font-sans text-xs text-ash">
                {p.sectors.map((s) => sectors.find((x) => x.id === s)?.name).join(' · ')} · {new Set(p.sizes.map((z) => z.size)).size} sizes
              </p>
            </div>
          </>
        )
      }}
      columns={[
        {
          label: 'Tyre',
          render: (p) => (
            <span className="flex items-center gap-3">
              <Thumb src={fromApiProduct(p).thumb} contain />
              <span>
                <span className="block">{p.name}</span>
                <span className="block font-mono text-[11px] font-normal text-ash">/{p.slug}</span>
              </span>
            </span>
          ),
        },
        { label: 'Sector', render: (p) => <span className="flex flex-wrap gap-1">{p.sectors.map((s) => <Badge key={s}>{sectors.find((x) => x.id === s)?.name}</Badge>)}</span> },
        { label: 'Range', render: (p) => p.range || <span className="text-ash">—</span> },
        { label: 'Sizes', render: (p) => new Set(p.sizes.map((z) => z.size)).size, className: 'tabular-nums' },
        {
          label: 'Status',
          render: (p) => (
            <span className="flex gap-1">
              <Badge tone={p.published ? 'green' : 'neutral'}>{p.published ? 'Live' : 'Hidden'}</Badge>
              {p.isNew && <Badge tone="blue">New</Badge>}
            </span>
          ),
        },
      ]}
    />
  )
}

/* ══ Leadership ════════════════════════════════════════════════════════ */

const bundledPhoto = (name) => [...bundledBoard, ...bundledManagement].find((m) => m.name === name)?.photo

function TeamEditor({ value: m, set, errors }) {
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
      <Section title="Person">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Full name" required value={m.name} error={errors.name} onChange={(e) => set({ name: e.target.value })} />
          <Input label="Role / title" required value={m.role} error={errors.role} placeholder="e.g. Finance Head" onChange={(e) => set({ role: e.target.value })} />
          <Select
            label="Section"
            required
            value={m.group}
            error={errors.group}
            options={[
              { value: 'board', label: 'Board of Directors' },
              { value: 'management', label: 'Management Team' },
            ]}
            onChange={(e) => set({ group: e.target.value })}
          />
          <Input label="Order" type="number" value={m.order} hint="Lower numbers first. In Management, the first person is shown as the head." onChange={(e) => set({ order: Number(e.target.value) })} />
        </div>
        <TextArea label="Short bio" rows={4} value={m.bio} error={errors.bio} hint="Shown on Board cards. Optional for Management." onChange={(e) => set({ bio: e.target.value })} />
      </Section>
      <div className="grid content-start gap-6">
        <Section title="Photo">
          <ImageField label="Portrait (4:5)" value={m.photo} folder="team" fallback={bundledPhoto(m.name)} aspect="aspect-[4/5]" onChange={(img) => set({ photo: img })} />
        </Section>
        <Section title="Visibility">
          <Toggle label="Show on website" checked={m.published} onChange={(v) => set({ published: v })} />
        </Section>
      </div>
    </div>
  )
}

export function TeamSection() {
  return (
    <Resource
      section="leadership"
      title="Leadership"
      singular="person"
      icon="people"
      path="/api/admin/team"
      contentKey="team"
      intro="The Board of Directors and Management Team on the Leadership page."
      itemLabel={(m) => m.name}
      statusOf={(m) => live(m.published)}
      siteUrl={(m) => `/leadership#${m.group}`}
      searchPlaceholder="Search name or role"
      filter={{ key: 'group', label: 'Section', options: [{ value: 'board', label: 'Board' }, { value: 'management', label: 'Management' }] }}
      defaultView="cards"
      blank={{ name: '', role: '', bio: '', group: 'management', order: 99, photo: { url: '', publicId: '' }, published: true }}
      Editor={TeamEditor}
      renderCard={(m) => {
        const photo = m.photo?.url || bundledPhoto(m.name)
        return (
          <>
            <div className="relative aspect-[4/5] overflow-hidden bg-carbon">
              {photo && <img src={photo} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />}
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-carbon via-carbon/50 to-transparent" />
              <span className="absolute left-3 top-3 flex gap-1">
                <span className="-skew-x-[9deg] rounded-[0.5rem_0.15rem_0.5rem_0.15rem] bg-brand px-2 py-0.5">
                  <span className="block skew-x-[9deg] font-sans text-[10px] font-bold uppercase tracking-[0.14em] text-white">{m.group === 'board' ? 'Board' : 'Management'}</span>
                </span>
                {!m.published && <Badge>Hidden</Badge>}
              </span>
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <p className="font-wide text-base font-bold uppercase leading-tight tracking-tight">{m.name}</p>
                <p className="mt-1 font-sans text-xs text-white/75">{m.role}</p>
              </div>
            </div>
          </>
        )
      }}
      columns={[
        {
          label: 'Name',
          render: (m) => (
            <span className="flex items-center gap-3">
              <Thumb src={m.photo?.url || bundledPhoto(m.name)} round />
              {m.name}
            </span>
          ),
        },
        { label: 'Role', render: (m) => m.role },
        { label: 'Section', render: (m) => <Badge tone={m.group === 'board' ? 'green' : 'neutral'}>{m.group === 'board' ? 'Board' : 'Management'}</Badge> },
        { label: 'Order', render: (m) => m.order, className: 'tabular-nums' },
        { label: 'Status', render: (m) => <Badge tone={m.published ? 'green' : 'neutral'}>{m.published ? 'Live' : 'Hidden'}</Badge> },
      ]}
    />
  )
}

/* ══ Blog ══════════════════════════════════════════════════════════════ */

function BodyEditor({ value, onChange }) {
  const move = (i, d) => {
    const next = [...value]
    const [b] = next.splice(i, 1)
    next.splice(i + d, 0, b)
    onChange(next)
  }
  const labels = { p: 'Paragraph', h: 'Subheading', quote: 'Pull quote' }
  return (
    <div className="grid gap-3">
      {value.map((b, i) => (
        <div key={i} className="rounded-lg border border-ink/10 bg-fog/40 p-3">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <select
              aria-label={`Block ${i + 1} type`}
              value={b.type}
              onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, type: e.target.value } : x)))}
              className="rounded-md border border-ink/12 bg-white px-2 py-1 font-sans text-xs font-semibold"
            >
              {Object.entries(labels).map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </select>
            <span className="flex-1" />
            <Button variant="ghost" size="sm" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move block ${i + 1} up`}>
              ↑
            </Button>
            <Button variant="ghost" size="sm" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label={`Move block ${i + 1} down`}>
              ↓
            </Button>
            <Button variant="danger" size="sm" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label={`Remove block ${i + 1}`}>
              Remove
            </Button>
          </div>
          <textarea
            aria-label={`${labels[b.type]} text`}
            rows={b.type === 'h' ? 1 : 4}
            value={b.text}
            onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))}
            className={cx(
              'block w-full resize-y rounded-md border border-ink/12 bg-white px-3 py-2 text-ink focus:border-brand focus:outline-none',
              b.type === 'h' ? 'font-wide text-lg font-bold' : b.type === 'quote' ? 'font-sans text-base italic' : 'font-sans text-[15px] leading-relaxed',
            )}
          />
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        {Object.entries(labels).map(([k, l]) => (
          <Button key={k} variant="ghost" size="sm" onClick={() => onChange([...value, { type: k, text: '' }])}>
            + {l}
          </Button>
        ))}
      </div>
    </div>
  )
}

const toDateInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '')

function PostEditor({ value: p, set, errors, isNew }) {
  const preview = fromApiPost({ ...p, slug: p.slug || '' })
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
      <div className="grid gap-6">
        <Section title="Article">
          <Input
            label="Title"
            required
            value={p.title}
            error={errors.title}
            onChange={(e) => set(isNew && (!p.slug || p.slug === slugify(p.title)) ? { title: e.target.value, slug: slugify(e.target.value) } : { title: e.target.value })}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <Input label="URL slug" required value={p.slug} error={errors.slug} className="sm:col-span-3" hint="Page address: /blog/<slug>. Changing it breaks shared links." onChange={(e) => set({ slug: slugify(e.target.value) })} />
            <Select label="Category" required value={p.category} options={POST_CATEGORIES} error={errors.category} onChange={(e) => set({ category: e.target.value })} />
            <Input label="Publish date" type="date" value={toDateInput(p.publishedAt)} onChange={(e) => set({ publishedAt: e.target.value })} />
            <Input label="Read time" value={p.read} placeholder="5 min" onChange={(e) => set({ read: e.target.value })} />
          </div>
          <TextArea label="Excerpt" rows={3} value={p.excerpt} error={errors.excerpt} hint="One or two sentences for the blog index." onChange={(e) => set({ excerpt: e.target.value })} />
        </Section>
        <Section title="Body" hint="Paragraphs, subheadings and pull quotes, in order.">
          <BodyEditor value={p.body || []} onChange={(v) => set({ body: v })} />
          {errors.body && <p className="font-sans text-xs font-medium text-rust">Every block needs some text.</p>}
        </Section>
      </div>
      <div className="grid content-start gap-6">
        <Section title="Visibility">
          <Toggle label="Published" hint="Unpublished posts are hidden from the blog." checked={p.published} onChange={(v) => set({ published: v })} />
        </Section>
        <Section title="Cover image">
          <ImageField label="Cover photo" value={p.image} folder="posts" fallback={preview.img} aspect="aspect-[4/3]" onChange={(img) => set({ image: img })} />
          <Input label="Image description (alt text)" value={p.alt} hint="Describe what the photo shows, for screen readers." onChange={(e) => set({ alt: e.target.value })} />
        </Section>
      </div>
    </div>
  )
}

export function PostsSection() {
  return (
    <Resource
      section="blog"
      title="Blog"
      singular="post"
      icon="article"
      path="/api/admin/posts"
      contentKey="posts"
      intro="Articles on the Blog page, newest first by publish date."
      itemLabel={(p) => p.title}
      statusOf={(p) => live(p.published, 'Published', 'Draft')}
      siteUrl={(p) => `/blog/${p.slug}`}
      searchPlaceholder="Search title or slug"
      filter={{ key: 'category', label: 'Category', options: POST_CATEGORIES.map((c) => ({ value: c, label: c })) }}
      defaultView="cards"
      prepare={(p) => ({ ...p, body: (p.body || []).filter((b) => b.text.trim()) })}
      blank={{ title: '', slug: '', category: 'Guides', publishedAt: new Date().toISOString(), read: '', excerpt: '', body: [{ type: 'p', text: '' }], image: { url: '', publicId: '' }, alt: '', published: true }}
      Editor={PostEditor}
      renderCard={(p) => {
        const v = fromApiPost(p)
        return (
          <>
            <div className="relative aspect-[16/10] overflow-hidden bg-fog">
              {v.img && <img src={v.img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />}
              <span className="absolute left-3 top-3 flex gap-1">
                <Badge tone={p.published ? 'green' : 'amber'}>{p.published ? 'Published' : 'Draft'}</Badge>
              </span>
            </div>
            <div className="px-4 py-3.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-brand">
                {p.category} · {v.date}
              </p>
              <p className="mt-1.5 line-clamp-2 font-sans text-[15px] font-semibold leading-snug text-ink">{p.title}</p>
              {p.excerpt && <p className="mt-1.5 line-clamp-2 font-sans text-xs leading-relaxed text-ash">{p.excerpt}</p>}
            </div>
          </>
        )
      }}
      columns={[
        {
          label: 'Title',
          render: (p) => (
            <span className="flex items-center gap-3">
              <Thumb src={fromApiPost(p).img} />
              <span className="line-clamp-2">{p.title}</span>
            </span>
          ),
        },
        { label: 'Category', render: (p) => <Badge>{p.category}</Badge> },
        { label: 'Date', render: (p) => fromApiPost(p).date, className: 'whitespace-nowrap' },
        { label: 'Status', render: (p) => <Badge tone={p.published ? 'green' : 'amber'}>{p.published ? 'Published' : 'Draft'}</Badge> },
      ]}
    />
  )
}

/* ══ Dealers ═══════════════════════════════════════════════════════════ */

/* Starting view for the pin picker: the province's main town. */
export const PROVINCE_CENTERS = {
  Koshi: [26.4525, 87.2718], // Biratnagar
  Madhesh: [26.7288, 85.9263], // Janakpur
  Bagmati: [27.7172, 85.324], // Kathmandu
  Gandaki: [28.2096, 83.9856], // Pokhara
  Lumbini: [27.7006, 83.4484], // Butwal
  Karnali: [28.6017, 81.6339], // Birendranagar
  Sudurpashchim: [28.6833, 80.6], // Dhangadhi
}

function LocationPicker({ value, province, error, onChange }) {
  const [lat, setLat] = useState(value?.lat ?? '')
  const [lng, setLng] = useState(value?.lng ?? '')
  /* keep the typed boxes in step with clicks and drags on the map */
  useEffect(() => {
    setLat(value?.lat ?? '')
    setLng(value?.lng ?? '')
  }, [value?.lat, value?.lng])

  const commit = (a, b) => {
    const nLat = Number(a)
    const nLng = Number(b)
    if (a !== '' && b !== '' && Number.isFinite(nLat) && Number.isFinite(nLng)) onChange({ lat: nLat, lng: nLng })
  }

  return (
    <div className="grid gap-4">
      <LeafletMap
        className="aspect-[16/10] w-full rounded-xl ring-1 ring-ink/10"
        label="Pick the dealer's location"
        wheelZoom
        picker={{ value, onChange, center: PROVINCE_CENTERS[province] || NEPAL_CENTER }}
      />
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Input label="Latitude" inputMode="decimal" value={lat} placeholder="27.7172" onChange={(e) => setLat(e.target.value)} onBlur={() => commit(lat, lng)} />
        <Input label="Longitude" inputMode="decimal" value={lng} placeholder="85.3240" onChange={(e) => setLng(e.target.value)} onBlur={() => commit(lat, lng)} />
        <Button variant="danger" disabled={!value} onClick={() => onChange(null)}>
          Remove pin
        </Button>
      </div>
      {error && <p className="font-sans text-xs font-medium text-rust">{error}</p>}
      <p className="font-sans text-xs leading-relaxed text-ash">
        {value
          ? 'Drag the pin, or click elsewhere on the map, to move it. Scroll or pinch to zoom.'
          : 'Click the map where the shop is to drop a pin. You can also paste coordinates from Google Maps (right-click a place there to copy them). Dealers without a pin are listed on the Contact page but not shown on the map.'}
      </p>
    </div>
  )
}

function DealerEditor({ value: d, set, errors }) {
  const locError = Object.entries(errors).find(([k]) => k.startsWith('location'))?.[1]
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_1.1fr]">
      <Section title="Dealer">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Business name" required value={d.businessName} error={errors.businessName} className="sm:col-span-2" onChange={(e) => set({ businessName: e.target.value })} />
          <Input label="Contact person" value={d.contactName} onChange={(e) => set({ contactName: e.target.value })} />
          <Input label="Phone" type="tel" value={d.phone} error={errors.phone} onChange={(e) => set({ phone: e.target.value })} />
          <Input label="Email" type="email" value={d.email} error={errors.email} onChange={(e) => set({ email: e.target.value })} />
          <Select label="Province" value={d.province} error={errors.province} options={[{ value: '', label: '—' }, ...PROVINCES]} onChange={(e) => set({ province: e.target.value })} />
          <Input label="City / town" value={d.city} onChange={(e) => set({ city: e.target.value })} />
          <Input label="Address" value={d.address} className="sm:col-span-2" onChange={(e) => set({ address: e.target.value })} />
        </div>
        <Toggle label="Active dealer" hint="Inactive dealers stay on file but aren't shown on the website." checked={d.active} onChange={(v) => set({ active: v })} />
      </Section>
      <Section title="Location on map" hint="Shown as a pin on the Contact page map.">
        <LocationPicker value={d.location} province={d.province} error={locError} onChange={(loc) => set({ location: loc })} />
      </Section>
    </div>
  )
}

export function DealersSection() {
  return (
    <Resource
      section="dealers"
      title="Dealers"
      singular="dealer"
      icon="store"
      path="/api/admin/dealers"
      intro="Your authorized dealers. Approving an application adds the dealer here."
      itemLabel={(d) => d.businessName}
      statusOf={(d) => live(d.active, 'Active', 'Inactive')}
      searchPlaceholder="Search name, contact, city or phone"
      filter={{ key: 'province', label: 'Province', options: PROVINCES.map((p) => ({ value: p, label: p })) }}
      blank={{ businessName: '', contactName: '', phone: '', email: '', province: '', city: '', address: '', location: null, active: true }}
      Editor={DealerEditor}
      columns={[
        {
          label: 'Business',
          render: (d) => (
            <span className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-mist font-wide text-sm font-bold text-brand">
                {d.businessName.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}
              </span>
              <span>
                <span className="block">{d.businessName}</span>
                {d.contactName && <span className="block font-sans text-xs font-normal text-ash">{d.contactName}</span>}
              </span>
            </span>
          ),
        },
        {
          label: 'Contact',
          render: (d) => (
            <span className="block font-sans text-sm">
              {d.phone && <span className="block">{d.phone}</span>}
              {d.email && <span className="block text-xs text-ash">{d.email}</span>}
              {!d.phone && !d.email && <span className="text-ash">—</span>}
            </span>
          ),
        },
        { label: 'Location', render: (d) => [d.city, d.province].filter(Boolean).join(', ') || <span className="text-ash">—</span> },
        { label: 'Map', render: (d) => (d.location ? <Badge tone="green">Pinned</Badge> : <Badge tone="amber">No pin</Badge>) },
        { label: 'Status', render: (d) => <Badge tone={d.active ? 'green' : 'neutral'}>{d.active ? 'Active' : 'Inactive'}</Badge> },
      ]}
    />
  )
}
