import mongoose from 'mongoose'
import { toJSON } from './shared.js'
import { PROVINCES } from './Dealer.js'

export const APPLICATION_STATUSES = ['new', 'contacted', 'approved', 'rejected']

/* A submission from the site's Become a dealer form — the client's seven
   fields — plus the review state the admin sets. */
const dealerApplicationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, required: true, trim: true, maxlength: 40 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
    location: { type: String, required: true, enum: PROVINCES },
    age: { type: Number, required: true, min: 16, max: 99 },
    education: { type: String, required: true, trim: true, maxlength: 160 },
    business: { type: String, required: true, trim: true, maxlength: 1000 },
    status: { type: String, enum: APPLICATION_STATUSES, default: 'new' },
    notes: { type: String, trim: true, default: '', maxlength: 2000 },
  },
  { timestamps: true, toJSON },
)

dealerApplicationSchema.index({ status: 1, createdAt: -1 })

export default mongoose.model('DealerApplication', dealerApplicationSchema)
