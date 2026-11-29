import { useEffect, useSyncExternalStore } from 'react'
import { api, apiEnabled } from './api'
import { products as bundledProducts, fromApiProduct } from '../data/products'
import { posts as bundledPosts, fromApiPost } from '../data/posts'
import { board as bundledBoard, management as bundledManagement } from '../data/team'

/* Site content: products, blog posts and the leadership team.

   Pages render straight away from the data bundled with the site, then
   switch to the live copy from the API (managed in /admin) once it arrives —
   so the site never waits on a blank screen and keeps working if the API is
   down. `ready` turns true once the live copy has loaded (or failed), which
   is when a page can trust that a missing slug really is missing.

   Each list is fetched once per visit and shared by every page. */

const bundledPhotoFor = (name) => [...bundledBoard, ...bundledManagement].find((m) => m.name === name)?.photo || ''

const sources = {
  products: {
    initial: bundledProducts,
    path: '/api/products',
    map: (list) => list.map(fromApiProduct),
  },
  posts: {
    initial: bundledPosts,
    path: '/api/posts',
    map: (list) => list.map(fromApiPost),
  },
  team: {
    initial: { board: bundledBoard, management: bundledManagement },
    path: '/api/team',
    map: (list) => {
      const person = (m) => ({ ...m, photo: m.photo?.url || bundledPhotoFor(m.name) })
      return {
        board: list.filter((m) => m.group === 'board').map(person),
        management: list.filter((m) => m.group === 'management').map(person),
      }
    },
  },
}

const state = Object.fromEntries(
  Object.entries(sources).map(([k, s]) => [k, { data: s.initial, ready: !apiEnabled, error: null }]),
)
const listeners = new Set()
const emit = () => listeners.forEach((l) => l())
const subscribe = (l) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

const started = new Set()
function load(key) {
  if (!apiEnabled || started.has(key)) return
  started.add(key)
  const src = sources[key]
  api(src.path)
    .then((list) => {
      state[key] = { data: src.map(list), ready: true, error: null }
    })
    .catch((error) => {
      /* keep showing the bundled copy */
      state[key] = { ...state[key], ready: true, error }
    })
    .finally(emit)
}

/* Let the admin panel tell open pages that content changed. */
export function invalidateContent(key) {
  started.delete(key)
  load(key)
}

function useContent(key) {
  useEffect(() => load(key), [key])
  return useSyncExternalStore(subscribe, () => state[key])
}

export const useProducts = () => {
  const { data, ready } = useContent('products')
  return { products: data, ready }
}
export const usePosts = () => {
  const { data, ready } = useContent('posts')
  return { posts: data, ready }
}
export const useTeam = () => {
  const { data, ready } = useContent('team')
  return { ...data, ready }
}
