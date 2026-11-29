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
    /* Pin on the Contact page map. Optional — dealers without one are
       listed but not pinned. Bounds keep a slip of the mouse inside Nepal. */
    location: {
      type: new mongoose.Schema(
        {
          lat: { type: Number, required: true, min: [26.3, 'That point is outside Nepal.'], max: [30.5, 'That point is outside Nepal.'] },
          lng: { type: Number, required: true, min: [80, 'That point is outside Nepal.'], max: [88.3, 'That point is outside Nepal.'] },
        },
        { _id: false },
      ),
      default: null,
    },
    active: { type: Boolean, default: true },
    application: { type: mongoose.Schema.Types.ObjectId, ref: 'DealerApplication', default: null },
  },
  { timestamps: true, toJSON },
)

dealerSchema.index({ province: 1, businessName: 1 })

export default mongoose.model('Dealer', dealerSchema)
