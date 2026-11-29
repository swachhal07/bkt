import { v2 as cloudinary } from 'cloudinary'
import { config } from '../config.js'

const { cloudName, apiKey, apiSecret, folder } = config.cloudinary

export const cloudinaryReady = Boolean(cloudName && apiKey && apiSecret)

if (cloudinaryReady) {
  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true })
}

/* Upload an image (a Buffer or a local file path) into `<folder>/<sub>`.
   Returns { url, publicId }. Images are stored as uploaded; resizing and
   format happen at delivery through Cloudinary URLs. */
export async function uploadImage(source, sub = 'misc', options = {}) {
  if (!cloudinaryReady) throw Object.assign(new Error('Cloudinary is not configured on the server.'), { status: 503 })
  const opts = { folder: `${folder}/${sub}`, resource_type: 'image', overwrite: false, ...options }
  const result = Buffer.isBuffer(source)
    ? await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(opts, (err, res) => (err ? reject(err) : resolve(res)))
        stream.end(source)
      })
    : await cloudinary.uploader.upload(source, opts)
  return { url: result.secure_url, publicId: result.public_id }
}

/* Delete images by publicId. Failures are logged, never thrown: a stale
   file on Cloudinary must not block deleting the record that used it. */
export async function destroyImages(publicIds) {
  const ids = [...new Set(publicIds.filter(Boolean))]
  if (!cloudinaryReady || ids.length === 0) return
  await Promise.all(
    ids.map((id) =>
      cloudinary.uploader.destroy(id).catch((err) => console.warn(`[cloudinary] could not delete ${id}:`, err.message)),
    ),
  )
}
