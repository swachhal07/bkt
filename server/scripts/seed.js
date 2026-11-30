/* Load the content the site ships with — every tyre, the leadership team,
   the blog posts and the client-supplied dealer list — into MongoDB.

     npm run seed             add anything not already in the database
     npm run seed -- --reset  replace products, team and posts with the
                              bundled copies (dealers, applications and
                              admin logins are never touched)
   Dealers are only ever added (matched by business name), never replaced,
   so edits made in /admin survive a re-run.
     npm run seed -- --no-images   skip Cloudinary even if it is configured

   The data is read straight from the site's own src/data files through Vite
   (they use Vite-only imports), so the database matches what the site shows.
   With Cloudinary configured, each bundled image is uploaded under a fixed
   public id, so re-running replaces rather than duplicates. Without it,
   records are stored with no image URL and the site keeps showing its own
   bundled pictures for them. */
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { connectDb, disconnectDb } from '../src/db.js'
import Product from '../src/models/Product.js'
import TeamMember from '../src/models/TeamMember.js'
import Post from '../src/models/Post.js'
import Dealer from '../src/models/Dealer.js'
import { slugify } from '../src/models/shared.js'
import { cloudinaryReady, uploadImage } from '../src/lib/cloudinary.js'

const args = new Set(process.argv.slice(2))
const RESET = args.has('--reset')
const IMAGES = cloudinaryReady && !args.has('--no-images')

const siteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

/* ── Read the site's data through Vite ──────────────────────────────── */
const { createServer } = await import('vite')
const vite = await createServer({
  root: siteRoot,
  configFile: false,
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
})
const load = (p) => vite.ssrLoadModule(p)
const [{ products }, { posts }, { board, management }, { DEALERS }] = await Promise.all([
  load('/src/data/products.js'),
  load('/src/data/posts.js'),
  load('/src/data/team.js'),
  load('/src/data/dealers.js'),
])
await vite.close()

/* Vite hands asset imports back as "/src/assets/…" — map to the file. */
const fileFor = (url) => (url && url.startsWith('/src/') ? path.join(siteRoot, url.split('?')[0]) : null)

async function image(url, folder, publicId) {
  const file = fileFor(url)
  if (!IMAGES || !file) return { url: '', publicId: '' }
  return uploadImage(file, folder, { public_id: publicId, overwrite: true })
}

/* Small worker pool so uploads run a few at a time, not all at once. */
async function eachLimited(items, n, fn) {
  let i = 0
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (i < items.length) {
        const item = items[i++]
        await fn(item)
      }
    }),
  )
}

const parseDate = (s) => {
  const d = new Date(s)
  return Number.isNaN(d.getTime()) ? new Date() : d
}

/* ── Seed ───────────────────────────────────────────────────────────── */
await connectDb()
console.log(`Seeding ${RESET ? '(reset) ' : ''}— images ${IMAGES ? 'uploading to Cloudinary' : 'skipped'}`)

if (RESET) {
  await Promise.all([Product.deleteMany({}), TeamMember.deleteMany({}), Post.deleteMany({})])
}

/* Products */
const haveProducts = new Set((await Product.find({}, 'slug')).map((p) => p.slug))
let added = 0
await eachLimited(
  products.map((p, order) => ({ p, order })).filter(({ p }) => !haveProducts.has(p.slug)),
  4,
  async ({ p, order }) => {
    const [img, thumb] = await Promise.all([
      image(p.image, 'products', p.slug),
      p.thumb && p.thumb !== p.image ? image(p.thumb, 'products/thumb', p.slug) : Promise.resolve({ url: '', publicId: '' }),
    ])
    await Product.create({
      slug: p.slug,
      name: p.name,
      sector: p.sector,
      sectors: p.sectors,
      construction: p.construction || '',
      range: p.range || '',
      newBadge: Boolean(p.isNew),
      model: p.model || '',
      video: p.video || { id: '', title: '' },
      text: p.text || '',
      machines: p.machines || [],
      applications: p.applications || [],
      features: p.features || [],
      sizes: p.sizes,
      groups: p.groups || [],
      stock: p.stock || [],
      image: img,
      thumb: thumb.url ? thumb : img,
      order,
    })
    added++
  },
)
console.log(`  products: ${added} added, ${haveProducts.size} already there`)

/* Team */
const people = [
  ...board.map((m, i) => ({ ...m, group: 'board', order: i })),
  ...management.map((m, i) => ({ ...m, group: 'management', order: i })),
]
const haveTeam = new Set((await TeamMember.find({}, 'name group')).map((m) => `${m.group}:${m.name}`))
added = 0
for (const m of people) {
  if (haveTeam.has(`${m.group}:${m.name}`)) continue
  await TeamMember.create({
    name: m.name,
    role: m.role,
    bio: m.bio || '',
    group: m.group,
    order: m.order,
    photo: await image(m.photo, 'team', slugify(m.name)),
  })
  added++
}
console.log(`  team: ${added} added, ${haveTeam.size} already there`)

/* Posts */
const havePosts = new Set((await Post.find({}, 'slug')).map((p) => p.slug))
added = 0
for (const p of posts) {
  if (havePosts.has(p.slug)) continue
  await Post.create({
    slug: p.slug,
    title: p.title,
    category: p.category,
    publishedAt: parseDate(p.date),
    read: p.read || '',
    image: await image(p.img, 'posts', p.slug),
    alt: p.alt || '',
    excerpt: p.excerpt || '',
    body: (p.body || []).filter((b) => ['p', 'h', 'quote'].includes(b.type) && b.text),
  })
  added++
}
console.log(`  posts: ${added} added, ${havePosts.size} already there`)

/* Dealers. The list gives one "place" string ("Link Road, Birgunj, Parsa");
   the last part is the district (stored as address), the rest the town, so
   the Contact page rebuilds the same "place" from city + address. */
const nameKey = (n = '') => n.toLowerCase().replace(/[^a-z0-9]/g, '')
const haveDealers = new Set((await Dealer.find({}, 'businessName')).map((d) => nameKey(d.businessName)))
added = 0
for (const d of DEALERS) {
  if (haveDealers.has(nameKey(d.name))) continue
  const parts = d.place.split(',').map((x) => x.trim()).filter(Boolean)
  await Dealer.create({
    businessName: d.name,
    phone: d.phone || '',
    province: d.province,
    city: parts.length > 1 ? parts.slice(0, -1).join(', ') : parts[0] || '',
    address: parts.length > 1 ? parts[parts.length - 1] : '',
    location: d.lat != null && d.lng != null ? { lat: d.lat, lng: d.lng } : null,
    active: true,
  })
  added++
}
console.log(`  dealers: ${added} added, ${haveDealers.size} already there`)

await disconnectDb()
console.log('Done.')
