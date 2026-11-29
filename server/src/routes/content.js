import { Router } from 'express'
import Product from '../models/Product.js'
import TeamMember from '../models/TeamMember.js'
import Post from '../models/Post.js'
import Dealer from '../models/Dealer.js'
import { adminCrud } from './crud.js'

/* ── Field lists: what the admin panel may set on each model ────────── */

const productFields = [
  'slug', 'name', 'sector', 'sectors', 'construction', 'range', 'isNew', 'model', 'video', 'text',
  'machines', 'applications', 'features', 'sizes', 'groups', 'stock', 'image', 'thumb', 'published', 'order',
]
/* The API speaks `isNew`; the document stores `newBadge` (see Product.js). */
const productIn = ({ isNew, ...rest }) => (isNew === undefined ? rest : { ...rest, newBadge: Boolean(isNew) })

const teamFields = ['name', 'role', 'bio', 'group', 'photo', 'order', 'published']
const postFields = ['slug', 'title', 'category', 'publishedAt', 'read', 'image', 'alt', 'excerpt', 'body', 'published']
const dealerFields = ['businessName', 'contactName', 'phone', 'email', 'province', 'city', 'address', 'location', 'active']

/* ── Public, read-only ──────────────────────────────────────────────── */

export const publicRouter = Router()

publicRouter.get('/products', async (_req, res) => {
  res.json(await Product.find({ published: true }).sort({ order: 1, createdAt: 1 }))
})
publicRouter.get('/products/:slug', async (req, res) => {
  const item = await Product.findOne({ slug: String(req.params.slug), published: true })
  if (!item) return res.status(404).json({ error: 'Not found.' })
  res.json(item)
})

publicRouter.get('/team', async (_req, res) => {
  res.json(await TeamMember.find({ published: true }).sort({ group: 1, order: 1, createdAt: 1 }))
})

publicRouter.get('/posts', async (_req, res) => {
  res.json(await Post.find({ published: true }).sort({ publishedAt: -1 }))
})
publicRouter.get('/posts/:slug', async (req, res) => {
  const item = await Post.findOne({ slug: String(req.params.slug), published: true })
  if (!item) return res.status(404).json({ error: 'Not found.' })
  res.json(item)
})

/* Active dealers only, and only the fields a public dealer list would show. */
publicRouter.get('/dealers', async (_req, res) => {
  res.json(
    await Dealer.find({ active: true })
      .select('businessName phone province city address location')
      .sort({ province: 1, businessName: 1 }),
  )
})

/* ── Admin CRUD (mounted behind requireAdmin) ───────────────────────── */

export const adminRouter = Router()

adminRouter.use(
  '/products',
  adminCrud({
    Model: Product,
    fields: productFields,
    mapIn: productIn,
    imagePaths: ['image', 'thumb'],
    sort: { order: 1, createdAt: 1 },
    search: ['name', 'slug', 'range'],
    filters: ['sector'],
  }),
)
adminRouter.use(
  '/team',
  adminCrud({
    Model: TeamMember,
    fields: teamFields,
    imagePaths: ['photo'],
    sort: { group: 1, order: 1, createdAt: 1 },
    search: ['name', 'role'],
    filters: ['group'],
  }),
)
adminRouter.use(
  '/posts',
  adminCrud({
    Model: Post,
    fields: postFields,
    imagePaths: ['image'],
    sort: { publishedAt: -1 },
    search: ['title', 'slug', 'excerpt'],
    filters: ['category'],
  }),
)
adminRouter.use(
  '/dealers',
  adminCrud({
    Model: Dealer,
    fields: dealerFields,
    sort: { province: 1, businessName: 1 },
    search: ['businessName', 'contactName', 'city', 'phone'],
    filters: ['province'],
  }),
)
