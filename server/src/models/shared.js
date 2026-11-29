import mongoose from 'mongoose'

/* An image held on Cloudinary. `publicId` lets the API delete the old file
   when an image is replaced or its record removed. Seeded images that were
   never uploaded keep a site-relative `url` and no publicId. */
export const imageSchema = new mongoose.Schema(
  {
    url: { type: String, trim: true, default: '' },
    publicId: { type: String, trim: true, default: '' },
  },
  { _id: false },
)

/* Common JSON shape for every model: `id` instead of `_id`, no `__v`. */
export const toJSON = {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = String(ret._id)
    delete ret._id
    return ret
  },
}

export const slugify = (s) =>
  String(s)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
