import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

/* An admin login. Created with `npm run create-admin`; there is no public
   sign-up route. */
const adminSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true },
    name: { type: String, trim: true, default: '' },
  },
  { timestamps: true },
)

adminSchema.methods.checkPassword = function checkPassword(password) {
  return bcrypt.compare(password, this.passwordHash)
}

adminSchema.statics.hashPassword = (password) => bcrypt.hash(password, 12)

export default mongoose.model('Admin', adminSchema)
