import mongoose from 'mongoose'
import { imageSchema, toJSON } from './shared.js'

export const POST_CATEGORIES = ['Guides', 'Agriculture', 'Innovation', 'Maintenance', 'Industry']
export const BLOCK_TYPES = ['p', 'h', 'quote']

/* One block of an article body: a paragraph, a subheading or a pull quote. */
const blockSchema = new mongoose.Schema(
  {
    type: { type: String, enum: BLOCK_TYPES, required: true },
    text: { type: String, trim: true, required: true },
  },
  { _id: false },
)

/* A blog article. `slug` drives /blog/:slug — changing it breaks links that
   have already been shared. Listed newest first by `publishedAt`. */
const postSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, match: /^[a-z0-9-]+$/ },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    category: { type: String, required: true, enum: POST_CATEGORIES },
    publishedAt: { type: Date, default: Date.now },
    read: { type: String, trim: true, default: '' },
    image: { type: imageSchema, default: () => ({}) },
    alt: { type: String, trim: true, default: '' },
    excerpt: { type: String, trim: true, default: '', maxlength: 600 },
    body: { type: [blockSchema], default: [] },
    published: { type: Boolean, default: true },
  },
  { timestamps: true, toJSON },
)

postSchema.index({ publishedAt: -1 })

export default mongoose.model('Post', postSchema)
