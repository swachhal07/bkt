import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { config } from './config.js'
import { requireAdmin } from './middleware/auth.js'
import { errorHandler, notFound } from './middleware/errors.js'
import { authRouter } from './routes/auth.js'
import { publicRouter, adminRouter } from './routes/content.js'
import { publicApplications, adminApplications } from './routes/applications.js'
import { uploadsRouter } from './routes/uploads.js'

export function createApp() {
  const app = express()

  /* Behind Render/Railway/Vercel-style proxies, so rate limits see the
     visitor's address rather than the proxy's. */
  app.set('trust proxy', 1)
  app.disable('x-powered-by')

  app.use(helmet())
  app.use(
    cors({
      origin: (origin, cb) => cb(null, !origin || config.corsOrigins.includes(origin)),
      methods: ['GET', 'POST', 'PATCH', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      maxAge: 600,
    }),
  )
  app.use(express.json({ limit: '1mb' }))

  app.get('/api/health', (_req, res) => res.json({ ok: true }))

  app.use('/api/auth', authRouter)
  app.use('/api', publicRouter)
  app.use('/api/dealer-applications', publicApplications)

  app.use('/api/admin', requireAdmin)
  app.use('/api/admin/uploads', uploadsRouter)
  app.use('/api/admin/dealer-applications', adminApplications)
  app.use('/api/admin', adminRouter)

  app.use(notFound)
  app.use(errorHandler)
  return app
}
