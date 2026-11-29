import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import Admin from '../models/Admin.js'
import { requireAdmin, signToken } from '../middleware/auth.js'

export const authRouter = Router()

/* Slows password guessing: 10 failed tries per 15 minutes per address. */
const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many sign-in attempts. Try again in 15 minutes.' },
})

authRouter.post('/login', loginLimit, async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  if (!email || !password) return res.status(400).json({ error: 'Enter your email and password.' })
  const admin = await Admin.findOne({ email })
  /* Same message for unknown email and wrong password. */
  if (!admin || !(await admin.checkPassword(password))) {
    return res.status(401).json({ error: 'Email or password is incorrect.' })
  }
  res.json({ token: signToken(admin), admin: { email: admin.email, name: admin.name } })
})

authRouter.get('/me', requireAdmin, async (req, res) => {
  const admin = await Admin.findById(req.admin.id).select('email name')
  if (!admin) return res.status(401).json({ error: 'Sign in required.' })
  res.json({ email: admin.email, name: admin.name })
})
