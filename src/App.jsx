import { Suspense, lazy, useEffect, useRef } from 'react'
import { Routes, Route, useLocation, useNavigationType } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Products from './pages/Products'
import About from './pages/About'
import Blog from './pages/Blog'
import BlogPost from './pages/BlogPost'
import Contact from './pages/Contact'
import Dealer from './pages/Dealer'
import Leadership from './pages/Leadership'
import ProductDetail from './pages/ProductDetail'
import HeroLab from './pages/HeroLab'
import GroupLab from './pages/GroupLab'
import NotFound from './pages/NotFound'
import { PrivacyPolicy, Terms } from './pages/Legal'

const AdminApp = lazy(() => import('./admin/AdminApp'))

/* A route change is a new page, so it starts at the top. React Router keeps
   the window's scroll position by default, which meant following a link from
   halfway down one page dropped you halfway down the next.
   Three cases are deliberately left alone:
     · POP (browser back/forward) — the browser restores that position itself,
       and overriding it would lose the reader's place;
     · a hash in the URL — the target anchor owns the scroll;
     · 'instant' rather than the document's smooth scrolling, since this is an
       arrival, not a movement within a page. */
function ScrollToTop() {
  const { pathname, hash, key } = useLocation() // key: re-run on repeat clicks of the same link
  const navigationType = useNavigationType()
  const prev = useRef({ pathname, hash })

  useEffect(() => {
    const was = prev.current
    prev.current = { pathname, hash }
    /* Back/forward restores its own position; a first load with an anchor
       (key 'default') still needs the jump, since content renders late. */
    if (navigationType === 'POP' && !(hash && key === 'default')) return
    /* Same page and no anchor (e.g. the Products sector filter changing the
       query): leave the reader where they are. */
    if (was.pathname === pathname && !hash) return
    if (hash) {
      /* SPA navigation does not scroll to the anchor by itself. */
      setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' }), 60)
      return
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, hash, key, navigationType])

  return null
}

export default function App() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'

  /* The admin panel is its own app: no site navbar or footer, and loaded
     only when someone opens /admin. */
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-fog" />}>
        <Routes>
          <Route path="/admin/*" element={<AdminApp />} />
        </Routes>
      </Suspense>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-ink">
      <ScrollToTop />
      <Navbar />
      {/* Home hero sits under the transparent nav; other pages clear the fixed bar */}
      <main className={`flex-1 ${isHome ? '' : 'pt-24'}`}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:slug" element={<ProductDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/leadership" element={<Leadership />} />
          <Route path="/about-heroes" element={<HeroLab />} />
          <Route path="/group-lab" element={<GroupLab />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/become-a-dealer" element={<Dealer />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
