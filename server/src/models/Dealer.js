import mongoose from 'mongoose'
import { toJSON } from './shared.js'

export const PROVINCES = ['Koshi', 'Madhesh', 'Bagmati', 'Gandaki', 'Lumbini', 'Karnali', 'Sudurpashchim']

/* An authorized dealer. Added by hand in admin, or created from an approved
   application (`application` links back to it). */
const dealerSchema = new mongoose.Schema(
  {
    businessName: { type: String, required: true, trim: true, maxlength: 160 },
    contactName: { type: String, trim: true, default: '', maxlength: 120 },
    phone: { type: String, trim: true, default: '', maxlength: 40 },
    email: { type: String, trim: true, lowercase: true, default: '', maxlength: 160 },
    province: { type: String, enum: [...PROVINCES, ''], default: '' },
    city: { type: String, trim: true, default: '', maxlength: 120 },
    address: { type: String, trim: true, default: '', maxlength: 300 },
    active: { type: Boolean, default: true },
    application: { type: mongoose.Schema.Types.ObjectId, ref: 'DealerApplication', default: null },
  },
  { timestamps: true, toJSON },
)

dealerSchema.index({ province: 1, businessName: 1 })

export default mongoose.model('Dealer', dealerSchema)
