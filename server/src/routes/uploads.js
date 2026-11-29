import { Router } from 'express'
import multer from 'multer'
import { uploadImage, cloudinaryReady } from '../lib/cloudinary.js'

/* Admin image upload → Cloudinary. The file is held in memory only long
   enough to stream it on; nothing is written to the server's disk. */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ok = /^image\/(jpeg|png|webp|avif|gif)$/.test(file.mimetype)
    cb(ok ? null : Object.assign(new Error('Only JPG, PNG, WebP, AVIF or GIF images.'), { status: 400 }), ok)
  },
})

const FOLDERS = new Set(['products', 'team', 'posts', 'misc'])

export const uploadsRouter = Router()

uploadsRouter.get('/status', (_req, res) => res.json({ cloudinary: cloudinaryReady }))

uploadsRouter.post('/', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Choose an image to upload.' })
  const folder = FOLDERS.has(req.query.folder) ? req.query.folder : 'misc'
  res.status(201).json(await uploadImage(req.file.buffer, folder))
})
