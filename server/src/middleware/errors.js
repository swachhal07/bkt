import mongoose from 'mongoose'
import multer from 'multer'

export function notFound(_req, res) {
  res.status(404).json({ error: 'Not found.' })
}

/* Turns database and upload errors into plain JSON messages the admin panel
   can show next to the right field. */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err instanceof mongoose.Error.ValidationError) {
    const fields = Object.fromEntries(Object.entries(err.errors).map(([k, e]) => [k, e.message]))
    return res.status(400).json({ error: 'Some fields need fixing.', fields })
  }
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: `Invalid value for ${err.path}.` })
  }
  if (err?.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field'
    return res.status(409).json({ error: `That ${field} is already in use.`, fields: { [field]: 'Already in use.' } })
  }
  if (err instanceof multer.MulterError) {
    const msg = err.code === 'LIMIT_FILE_SIZE' ? 'Image is too large (max 8 MB).' : err.message
    return res.status(400).json({ error: msg })
  }
  if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' })
  if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'Request is too large.' })

  const status = err.status || err.statusCode || 500
  if (status >= 500) console.error(err)
  res.status(status).json({ error: status >= 500 ? 'Something went wrong on the server.' : err.message })
}
