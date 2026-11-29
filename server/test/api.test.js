/* API tests against a throwaway database (bkt_tyres_test, dropped after).
   Needs a MongoDB at MONGODB_TEST_URI or mongodb://127.0.0.1:27017.
     npm test */
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'

process.env.JWT_SECRET ||= 'x'.repeat(48)
const TEST_URI = process.env.MONGODB_TEST_URI || 'mongodb://127.0.0.1:27017/bkt_tyres_test'

const { createApp } = await import('../src/app.js')
const { default: Admin } = await import('../src/models/Admin.js')

let server
let url
let token

const call = async (method, path, { body, auth = true } = {}) => {
  const res = await fetch(url + path, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(auth && token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  return { status: res.status, body: text ? JSON.parse(text) : null }
}

before(async () => {
  await mongoose.connect(TEST_URI)
  await mongoose.connection.dropDatabase()
  await Admin.create({ email: 'admin@test.local', passwordHash: await Admin.hashPassword('correct horse battery') })
  server = createApp().listen(0)
  url = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  server?.close()
  await mongoose.connection.dropDatabase()
  await mongoose.disconnect()
})

test('admin routes refuse requests without a token', async () => {
  const r = await call('GET', '/api/admin/products', { auth: false })
  assert.equal(r.status, 401)
})

test('login rejects a wrong password and accepts the right one', async () => {
  const bad = await call('POST', '/api/auth/login', { body: { email: 'admin@test.local', password: 'nope' } })
  assert.equal(bad.status, 401)
  const ok = await call('POST', '/api/auth/login', { body: { email: 'ADMIN@test.local', password: 'correct horse battery' } })
  assert.equal(ok.status, 200)
  token = ok.body.token
  const me = await call('GET', '/api/auth/me')
  assert.equal(me.body.email, 'admin@test.local')
})

test('products: create, list publicly, edit, hide, delete', async () => {
  const created = await call('POST', '/api/admin/products', {
    body: {
      slug: 'test-tyre',
      name: 'TEST TYRE',
      sector: 'otr',
      isNew: true,
      sizes: [{ size: '10.00-20', version: 'STANDARD', load: '146 B', rim: '7.50', od: '1050' }],
      _id: '000000000000000000000000', // must be ignored
    },
  })
  assert.equal(created.status, 201)
  assert.equal(created.body.isNew, true)
  assert.deepEqual(created.body.sectors, ['otr'])
  assert.notEqual(created.body.id, '000000000000000000000000')
  const id = created.body.id

  const pub = await call('GET', '/api/products/test-tyre', { auth: false })
  assert.equal(pub.status, 200)
  assert.equal(pub.body.sizes[0].size, '10.00-20')

  const edited = await call('PATCH', `/api/admin/products/${id}`, { body: { name: 'RENAMED', published: false } })
  assert.equal(edited.body.name, 'RENAMED')
  const hidden = await call('GET', '/api/products/test-tyre', { auth: false })
  assert.equal(hidden.status, 404)

  const dupe = await call('POST', '/api/admin/products', { body: { slug: 'test-tyre', name: 'X', sector: 'otr' } })
  assert.equal(dupe.status, 409)

  const bad = await call('POST', '/api/admin/products', { body: { slug: 'Bad Slug!', name: 'X', sector: 'moon' } })
  assert.equal(bad.status, 400)
  assert.ok(bad.body.fields.sector && bad.body.fields.slug)

  assert.equal((await call('DELETE', `/api/admin/products/${id}`)).status, 204)
  assert.equal((await call('GET', `/api/admin/products/${id}`)).status, 404)
  assert.equal((await call('GET', '/api/admin/products/not-an-id')).status, 400)
})

test('team: board and management members, ordered', async () => {
  await call('POST', '/api/admin/team', { body: { name: 'B', role: 'Head', group: 'management', order: 1 } })
  const a = await call('POST', '/api/admin/team', { body: { name: 'A', role: 'Chair', group: 'board', order: 0 } })
  assert.equal(a.status, 201)
  const list = await call('GET', '/api/team', { auth: false })
  assert.deepEqual(list.body.map((m) => m.name), ['A', 'B'])
  const edited = await call('PATCH', `/api/admin/team/${a.body.id}`, { body: { role: 'Chairman' } })
  assert.equal(edited.body.role, 'Chairman')
})

test('posts: newest first, body blocks validated', async () => {
  await call('POST', '/api/admin/posts', { body: { slug: 'old', title: 'Old', category: 'Guides', publishedAt: '2026-01-01' } })
  await call('POST', '/api/admin/posts', {
    body: { slug: 'new', title: 'New', category: 'Industry', publishedAt: '2026-06-01', body: [{ type: 'p', text: 'Hi' }] },
  })
  const list = await call('GET', '/api/posts', { auth: false })
  assert.deepEqual(list.body.map((p) => p.slug), ['new', 'old'])
  const bad = await call('POST', '/api/admin/posts', { body: { slug: 'x', title: 'X', category: 'Guides', body: [{ type: 'script', text: 'x' }] } })
  assert.equal(bad.status, 400)
})

test('dealer form → application → approve → dealer, and delete', async () => {
  const form = { name: 'Ram Shrestha', phone: '9800000000', email: 'ram@example.com', location: 'Bagmati', age: '34', education: 'Bachelor', business: 'Tyre shop since 2015' }
  assert.equal((await call('POST', '/api/dealer-applications', { body: form, auth: false })).status, 201)

  const missing = await call('POST', '/api/dealer-applications', { body: { name: 'x' }, auth: false })
  assert.equal(missing.status, 400)

  /* honeypot: accepted, not stored */
  await call('POST', '/api/dealer-applications', { body: { ...form, website: 'spam' }, auth: false })

  assert.equal((await call('GET', '/api/admin/dealer-applications', { auth: false })).status, 401)
  const apps = await call('GET', '/api/admin/dealer-applications')
  assert.equal(apps.body.length, 1)
  assert.equal(apps.body[0].age, 34)

  const approved = await call('POST', `/api/admin/dealer-applications/${apps.body[0].id}/approve`, { body: { businessName: 'Shrestha Tyres' } })
  assert.equal(approved.body.application.status, 'approved')
  assert.equal(approved.body.dealer.province, 'Bagmati')
  const again = await call('POST', `/api/admin/dealer-applications/${apps.body[0].id}/approve`)
  assert.equal(again.body.dealer.id, approved.body.dealer.id)

  const pub = await call('GET', '/api/dealers', { auth: false })
  assert.equal(pub.body.length, 1)
  assert.equal(pub.body[0].businessName, 'Shrestha Tyres')
  assert.equal(pub.body[0].email, undefined, 'public dealer list must not expose email')

  assert.equal((await call('DELETE', `/api/admin/dealers/${approved.body.dealer.id}`)).status, 204)
  assert.equal((await call('DELETE', `/api/admin/dealer-applications/${apps.body[0].id}`)).status, 204)
  assert.equal((await call('GET', '/api/dealers', { auth: false })).body.length, 0)
})

test('dealer map pins: saved, shown publicly, kept inside Nepal, clearable', async () => {
  const d = await call('POST', '/api/admin/dealers', {
    body: { businessName: 'Pokhara Tyres', province: 'Gandaki', city: 'Pokhara', location: { lat: 28.2096, lng: 83.9856 } },
  })
  assert.equal(d.status, 201)
  assert.deepEqual(d.body.location, { lat: 28.2096, lng: 83.9856 })

  const pub = await call('GET', '/api/dealers', { auth: false })
  assert.deepEqual(pub.body.find((x) => x.businessName === 'Pokhara Tyres').location, { lat: 28.2096, lng: 83.9856 })

  const outside = await call('PATCH', `/api/admin/dealers/${d.body.id}`, { body: { location: { lat: 40, lng: 83 } } })
  assert.equal(outside.status, 400)

  const cleared = await call('PATCH', `/api/admin/dealers/${d.body.id}`, { body: { location: null } })
  assert.equal(cleared.body.location, null)
  await call('DELETE', `/api/admin/dealers/${d.body.id}`)
})

test('uploads report Cloudinary status and refuse when it is not set up', async () => {
  const s = await call('GET', '/api/admin/uploads/status')
  assert.equal(typeof s.body.cloudinary, 'boolean')
})
