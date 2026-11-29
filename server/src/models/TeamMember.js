import mongoose from 'mongoose'
import { imageSchema, toJSON } from './shared.js'

export const TEAM_GROUPS = ['board', 'management']

/* A person on the Leadership page — either the board of directors or the
   BKT management team. `order` sets their position within the group
   (lowest first; the first management member is shown as the head). */
const teamMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    role: { type: String, required: true, trim: true, maxlength: 120 },
    bio: { type: String, trim: true, default: '', maxlength: 1000 },
    group: { type: String, required: true, enum: TEAM_GROUPS },
    photo: { type: imageSchema, default: () => ({}) },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true, toJSON },
)

teamMemberSchema.index({ group: 1, order: 1 })

export default mongoose.model('TeamMember', teamMemberSchema)
