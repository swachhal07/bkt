import { Router } from 'express'
import { destroyImages } from '../lib/cloudinary.js'

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/* Keep only the fields an admin may set — never _id, timestamps or
   anything else a client might slip into the body. */
export const pick = (body, fields) =>
  Object.fromEntries(fields.filter((k) => body && Object.hasOwn(body, k)).map((k) => [k, body[k]]))

const publicIdsOf = (doc, imagePaths) => imagePaths.map((p) => doc?.[p]?.publicId).filter(Boolean)

/* Admin CRUD for one model:
     GET    /            list (?q= search, ?sort=)
     GET    /:id         one
     POST   /            create
     PATCH  /:id         update (only the fields sent)
     DELETE /:id         delete
   Images: when a record's image is replaced or the record is deleted, the
   old Cloudinary file is removed too. */
export function adminCrud({ Model, fields, mapIn = (x) => x, imagePaths = [], sort = { createdAt: -1 }, search = [], filters = [] }) {
  const r = Router()

  r.get('/', async (req, res) => {
    const query = {}
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : ''
    if (q && search.length) {
      const rx = new RegExp(escapeRegex(q.slice(0, 80)), 'i')
      query.$or = search.map((f) => ({ [f]: rx }))
    }
    for (const f of filters) {
      if (typeof req.query[f] === 'string' && req.query[f]) query[f] = req.query[f]
    }
    const items = await Model.find(query).sort(sort)
    res.json(items)
  })

  r.get('/:id', async (req, res) => {
    const item = await Model.findById(req.params.id)
    if (!item) return res.status(404).json({ error: 'Not found.' })
    res.json(item)
  })

  r.post('/', async (req, res) => {
    const item = await Model.create(mapIn(pick(req.body, fields)))
    res.status(201).json(item)
  })

  r.patch('/:id', async (req, res) => {
    const item = await Model.findById(req.params.id)
    if (!item) return res.status(404).json({ error: 'Not found.' })
    const before = publicIdsOf(item.toObject(), imagePaths)
    item.set(mapIn(pick(req.body, fields)))
    await item.save()
    const after = publicIdsOf(item.toObject(), imagePaths)
    await destroyImages(before.filter((id) => !after.includes(id)))
    res.json(item)
  })

  r.delete('/:id', async (req, res) => {
    const item = await Model.findByIdAndDelete(req.params.id)
    if (!item) return res.status(404).json({ error: 'Not found.' })
    await destroyImages(publicIdsOf(item.toObject(), imagePaths))
    res.status(204).end()
  })

  return r
}
