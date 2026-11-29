import { assertConfig, config } from './config.js'
import { connectDb } from './db.js'
import { createApp } from './app.js'
import { cloudinaryReady } from './lib/cloudinary.js'

assertConfig()
await connectDb()

const app = createApp()
app.listen(config.port, () => {
  console.log(`BKT API listening on http://localhost:${config.port}`)
  console.log(`  CORS origins: ${config.corsOrigins.join(', ')}`)
  if (!cloudinaryReady) console.warn('  Cloudinary is not configured — image uploads are disabled.')
})
