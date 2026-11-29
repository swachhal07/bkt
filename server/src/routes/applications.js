import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import DealerApplication from '../models/DealerApplication.js'
import Dealer from '../models/Dealer.js'
import { pick } from './crud.js'

const formFields = ['name', 'phone', 'email', 'location', 'age', 'education', 'business']

/* ── Public: the Become a dealer form posts here ────────────────────── */

export const publicApplications = Router()

/* Ten submissions per hour per address is plenty for a real applicant and
   blunts form spam. */
const submitLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many applications from this connection. Please try again later or call us.' },
})

publicApplications.post('/', submitLimit, async (req, res) => {
  /* Honeypot: the form has a hidden "website" field people never fill.
     Bots that do get a normal-looking reply and nothing is stored. */
  if (req.body?.website) return res.status(201).json({ ok: true })
  const data = pick(req.body, formFields)
  if (data.age !== undefined) data.age = Number(data.age)
  await DealerApplication.create(data)
  res.status(201).json({ ok: true })
})

/* ── Admin: review applications ─────────────────────────────────────── */

export const adminApplications = Router()

adminApplications.get('/', async (req, res) => {
  const query = {}
  if (typeof req.query.status === 'string' && req.query.status) query.status = req.query.status
  res.json(await DealerApplication.find(query).sort({ createdAt: -1 }))
})

adminApplications.patch('/:id', async (req, res) => {
  const item = await DealerApplication.findById(req.params.id)
  if (!item) return res.status(404).json({ error: 'Not found.' })
  item.set(pick(req.body, ['status', 'notes']))
  await item.save()
  res.json(item)
})

adminApplications.delete('/:id', async (req, res) => {
  const item = await DealerApplication.findByIdAndDelete(req.params.id)
  if (!item) return res.status(404).json({ error: 'Not found.' })
  res.status(204).end()
})

/* Approve: marks the application approved and adds the applicant to the
   dealer list (once — a second approve returns the same dealer). The admin
   fills in the business name and city on the dealer afterwards if needed. */
adminApplications.post('/:id/approve', async (req, res) => {
  const app = await DealerApplication.findById(req.params.id)
  if (!app) return res.status(404).json({ error: 'Not found.' })
  let dealer = await Dealer.findOne({ application: app._id })
  if (!dealer) {
    dealer = await Dealer.create({
      businessName: String(req.body?.businessName || app.name).slice(0, 160),
      contactName: app.name,
      phone: app.phone,
      email: app.email,
      province: app.location,
      application: app._id,
    })
  }
  app.status = 'approved'
  await app.save()
  res.json({ application: app, dealer })
})
