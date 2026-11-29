/* Create the admin login, or reset its password if it already exists.

     ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a long password' npm run create-admin

   (or set both in server/.env). */
import { connectDb, disconnectDb } from '../src/db.js'
import Admin from '../src/models/Admin.js'

const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase()
const password = process.env.ADMIN_PASSWORD || ''

if (!email || password.length < 10) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 10 characters).')
  process.exit(1)
}

await connectDb()
const passwordHash = await Admin.hashPassword(password)
const existing = await Admin.findOne({ email })
if (existing) {
  existing.passwordHash = passwordHash
  await existing.save()
  console.log(`Password reset for ${email}.`)
} else {
  await Admin.create({ email, passwordHash })
  console.log(`Admin ${email} created.`)
}
await disconnectDb()
