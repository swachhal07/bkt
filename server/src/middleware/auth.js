import jwt from 'jsonwebtoken'
import { config } from '../config.js'

/* Admin routes: expects `Authorization: Bearer <token>` from /api/auth/login. */
export function requireAdmin(req, res, next) {
  const header = req.get('authorization') || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!token) return res.status(401).json({ error: 'Sign in required.' })
  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] })
    req.admin = { id: payload.sub, email: payload.email }
    return next()
  } catch {
    return res.status(401).json({ error: 'Your session has expired. Sign in again.' })
  }
}

export const signToken = (admin) =>
  jwt.sign({ sub: String(admin._id), email: admin.email }, config.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: config.jwtExpiresIn,
  })
