import mongoose from 'mongoose'
import { imageSchema, toJSON } from './shared.js'

export const SECTORS = ['agriculture', 'otr']

/* One row of a tyre's size table, as BKT lists it. */
const sizeSchema = new mongoose.Schema(
  {
    size: { type: String, trim: true, required: true },
    version: { type: String, trim: true, default: '' },
    load: { type: String, trim: true, default: '' },
    rim: { type: String, trim: true, default: '' },
    od: { type: String, trim: true, default: '' },
  },
  { _id: false },
)

/* A tyre pattern. Mirrors the fields the Products and tyre pages read;
   derived values (summary, size count, sector name) are worked out on the
   site, not stored. */
const productSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, match: /^[a-z0-9-]+$/ },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    sector: { type: String, required: true, enum: SECTORS },
    /* every sector the tyre is listed under (home sector first) */
    sectors: { type: [{ type: String, enum: SECTORS }], default: undefined },
    construction: { type: String, trim: true, default: '' },
    range: { type: String, trim: true, default: '' },
    /* the "New" badge. Stored as newBadge because Mongoose reserves `isNew`
       on documents; the API reads and writes it as `isNew`. */
    newBadge: { type: Boolean, default: false },
    /* Sketchfab model id for the 3D viewer (optional) */
    model: { type: String, trim: true, default: '' },
    /* YouTube film for the FILM section (optional) */
    video: {
      id: { type: String, trim: true, default: '' },
      title: { type: String, trim: true, default: '' },
    },
    text: { type: String, trim: true, default: '' },
    machines: { type: [String], default: [] },
    applications: { type: [String], default: [] },
    features: { type: [String], default: [] },
    sizes: { type: [sizeSchema], default: [] },
    /* machine groups and stocked sizes from the client's range PDFs */
    groups: { type: [String], default: [] },
    stock: { type: [String], default: [] },
    image: { type: imageSchema, default: () => ({}) },
    thumb: { type: imageSchema, default: () => ({}) },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON: {
      ...toJSON,
      transform: (doc, ret) => {
        toJSON.transform(doc, ret)
        ret.isNew = ret.newBadge
        delete ret.newBadge
        return ret
      },
    },
  },
)

productSchema.pre('validate', function setSectors() {
  if (!this.sectors || this.sectors.length === 0) this.sectors = [this.sector]
  if (!this.sectors.includes(this.sector)) this.sectors.unshift(this.sector)
})

productSchema.index({ order: 1, createdAt: 1 })

export default mongoose.model('Product', productSchema)
