import { useEffect, useRef, useState } from 'react'
import bktLogo from '../../assets/logo-consumer-on_light@2x-1.png'

/* Map of Nepal on OpenStreetMap's own tiles (free with credit — no API
   key, no account). Two uses:

     Display (Contact page): `markers` → pins with a popup each; `focusId`
     flies to one and opens it.
     Picker (admin): `picker = { value, onChange, center }` → click the map or
     drag the pin to set a location.

   Popups are built with DOM text nodes, never HTML strings, so whatever is
   typed into a dealer's name in the admin can't inject markup. */

export const NEPAL_CENTER = [28.25, 84.1]
const NEPAL_BOUNDS = [
  [26.3, 80.0],
  [30.5, 88.3],
]

/* Map markers (drawn as HTML so the real BKT logo can sit in one; styles in
   index.css under "Dealer map"):
     head office  white badge carrying the BKT logo, green edge, pointer tail
     dealer       brand-green teardrop with a white disc carrying the site's
                  three tread ticks (the TreadKicker mark), soft ground shadow
     pick         the dealer pin, larger, for the admin picker
   The pin's tip sits exactly on the coordinate. */
const TICKS = [
  ["#8cc63f", 10.6],
  ["#22b14c", 14.6],
  ["#007735", 18.6],
]
const PIN_SVG = (w) =>
  `<svg viewBox="0 0 32 42" width="${w}" height="${(w * 42) / 32}" aria-hidden="true"><path class="bkt-mk__body" d="M16 40.5S3 25.6 3 15.5a13 13 0 0 1 26 0C29 25.6 16 40.5 16 40.5Z" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><circle cx="16" cy="15.5" r="8.6" fill="#fff"/>${TICKS.map(([c, x]) => `<path d="M${x + 1.6} 11.4h2.6l-1.6 8.2h-2.6Z" fill="${c}"/>`).join("")}</svg>`

/* The three tread ticks alone, in the logo greens (white for the dark one,
   so it reads on carbon). */
const TICKS_SVG =
  '<svg viewBox="0 0 22 16" width="20" height="15" aria-hidden="true"><path d="M3.6 0h3.6L4.8 16H1.2Z" fill="#8cc63f"/><path d="M10.6 0h3.6L11.8 16H8.2Z" fill="#22b14c"/><path d="M17.6 0h3.6L18.8 16h-3.6Z" fill="#fff"/></svg>'

const MARKER = {
  hq: { html: `<span class="bkt-mk bkt-mk--hq"><span class="bkt-mk__badge"><img src="${bktLogo}" alt="" /></span><span class="bkt-mk__tail"></span></span>`, size: [78, 46] },
  /* dealer: a small brand-green dot in a white ring, with the beacon
     pulse. Small on purpose: 48 of them share the Terai belt, and nearby
     ones also merge into count circles (clustering) until zoomed in. */
  dealer: { html: `<span class="bkt-dot"><span class="bkt-mk__pulse"></span><span class="bkt-dot__core"></span></span>`, size: [22, 22], center: true },
  /* depot: one of the four supply depots, a carbon pinpoint (the teardrop
     with the white tread-tick disc) whose tip sits on the spot, with its
     town named beside the head. Never clustered, so the hubs stay in view. */
  depot: { html: `<span class="bkt-depot"><span class="bkt-depot__pin">${PIN_SVG(34)}</span><span class="bkt-depot__label">{label}</span><span class="bkt-mk__ground"></span></span>`, size: [34, 48] },
  pick: { html: `<span class="bkt-mk bkt-mk--pick">${PIN_SVG(40)}<span class="bkt-mk__ground"></span></span>`, size: [40, 56] },
}

/* delay: a dealer pin's pulse is started part-way through its cycle, so
   the 48 rings ping out of step instead of flashing together. */
const esc = (t = '') => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const pinIcon = (Leaflet, kind, delay = 0, label = '') => {
  const { size, center } = MARKER[kind]
  const html = MARKER[kind].html
    .replace('class="bkt-mk__pulse"', `class="bkt-mk__pulse" style="animation-delay:-${delay.toFixed(2)}s"`)
    .replace('{label}', esc(label))
  if (center) {
    return Leaflet.divIcon({ html, className: 'bkt-pin', iconSize: size, iconAnchor: [size[0] / 2, size[1] / 2], popupAnchor: [0, -size[1] / 2 - 2] })
  }
  const tip = kind === 'hq' ? size[1] : size[1] - 5
  return Leaflet.divIcon({ html, className: 'bkt-pin', iconSize: size, iconAnchor: [size[0] / 2, tip], popupAnchor: [0, -tip + 2] })
}

/* Count circle for a group of nearby dealers: brand green, sized by count. */
const clusterIcon = (Leaflet) => (cluster) => {
  const n = cluster.getChildCount()
  const s = n < 5 ? 34 : n < 15 ? 42 : 50
  return Leaflet.divIcon({
    html: `<span class="bkt-cluster" style="width:${s}px;height:${s}px"><span>${n}</span></span>`,
    className: 'bkt-pin',
    iconSize: [s, s],
  })
}

/* The same markers, small, for the legend under the map. */
export function MapPin({ kind = 'dealer', size = 20, className = '' }) {
  /* Legend chips for the map's own markers. */
  if (kind === 'depot') {
    return <span aria-hidden="true" className={`bkt-depot__pin bkt-depot__pin--chip ${className}`} dangerouslySetInnerHTML={{ __html: PIN_SVG(size) }} />
  }
  if (kind === 'dot') {
    return (
      <span aria-hidden="true" className={`bkt-dot bkt-dot--chip ${className}`}>
        <span className="bkt-dot__core" />
      </span>
    )
  }
  if (kind === 'cluster') {
    return (
      <span aria-hidden="true" className={`bkt-cluster bkt-cluster--chip ${className}`}>
        <span>5</span>
      </span>
    )
  }
  if (kind === 'hq') {
    return (
      <span aria-hidden="true" className="flex h-6 shrink-0 items-center rounded-md border-[1.5px] border-brand bg-white px-1.5">
        <img src={bktLogo} alt="" className="block h-3.5 w-auto" />
      </span>
    )
  }
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-end justify-center ${className}`} dangerouslySetInnerHTML={{ __html: PIN_SVG(size) }} />
  )
}

function popupNode({ title, lines = [], phone, href, kind }) {
  const box = document.createElement('div')
  box.className = 'bkt-popup'
  const tagText = { hq: 'Head office', depot: 'Depot' }[kind]
  if (tagText) {
    const tag = document.createElement('span')
    tag.className = 'bkt-popup-tag'
    tag.textContent = tagText
    box.appendChild(tag)
  }
  const h = document.createElement('strong')
  h.textContent = title
  box.appendChild(h)
  for (const line of lines.filter(Boolean)) {
    const p = document.createElement('span')
    p.textContent = line
    box.appendChild(p)
  }
  if (phone) {
    const a = document.createElement('a')
    a.href = `tel:${phone.replace(/[^\d+]/g, '')}`
    a.textContent = phone
    box.appendChild(a)
  }
  if (href) {
    const a = document.createElement('a')
    a.href = href
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    a.textContent = 'Get directions →'
    box.appendChild(a)
  }
  return box
}

export default function LeafletMap({ markers = [], focusId, picker, className = '', label = 'Map', wheelZoom = false, fitNepal = false, focusNonce = 0, resetNonce = 0, onReset, onPopupClose }) {
  const el = useRef(null)
  const map = useRef(null)
  const L = useRef(null)
  const layer = useRef(null)
  const byId = useRef({})
  const clusterRef = useRef(null)
  const pickMarker = useRef(null)
  const pickerRef = useRef(picker)
  pickerRef.current = picker
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [hint, setHint] = useState(false)
  /* "Show all dealers": shown once the visitor has zoomed in past the
     overview (by picking a dealer or zooming by hand). */
  const [away, setAway] = useState(false)
  const onResetRef = useRef(onReset)
  onResetRef.current = onReset
  const onCloseRef = useRef(onPopupClose)
  onCloseRef.current = onPopupClose
  const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

  /* Create the map once. */
  useEffect(() => {
    let cancelled = false
    import('./leaflet')
      .then(({ default: Leaflet }) => {
        if (cancelled || !el.current) return
        L.current = Leaflet
        const m = Leaflet.map(el.current, {
          center: NEPAL_CENTER,
          zoom: 7,
          minZoom: 5,
          /* quarter-step snapping so fitBounds can frame all of Nepal on a
             narrow phone instead of rounding down a whole level */
          zoomSnap: 0.25,
          maxBounds: [
            [24.5, 77.5],
            [32, 91],
          ],
          scrollWheelZoom: true,
          wheelPxPerZoomLevel: 90,
          attributionControl: true,
        })
        Leaflet.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(m)
        m.attributionControl.setPrefix(false)
        layer.current = Leaflet.layerGroup().addTo(m)
        map.current = m
        setReady(true)
      })
      .catch(() => !cancelled && setFailed(true))
    return () => {
      cancelled = true
      map.current?.remove()
      map.current = null
    }
  }, [wheelZoom])

  /* Wheel zoom without hijacking the page (when wheelZoom is off):
     Ctrl/⌘ + scroll, and trackpad pinch (which arrives as ctrl + wheel),
     always zoom. A plain scroll passes on to the page and flashes a hint —
     unless the visitor has clicked into the map, which arms plain-scroll zoom
     until the pointer leaves it. Plain-scroll events are stopped in the
     capture phase on the wrapper, before Leaflet's own listener sees them. */
  const wrap = useRef(null)
  useEffect(() => {
    if (!ready || wheelZoom) return
    const box = wrap.current
    const m = map.current
    let armed = false
    let t
    const arm = () => { armed = true; setHint(false) }
    const disarm = () => { armed = false }
    const onWheel = (e) => {
      if (armed || e.ctrlKey || e.metaKey) return setHint(false)
      e.stopPropagation()
      setHint(true)
      clearTimeout(t)
      t = setTimeout(() => setHint(false), 1400)
    }
    m.on("click", arm)
    m.on("popupopen", arm)
    box.addEventListener("wheel", onWheel, { capture: true })
    box.addEventListener("mouseleave", disarm)
    return () => {
      clearTimeout(t)
      m.off("click", arm)
      m.off("popupopen", arm)
      box.removeEventListener("wheel", onWheel, { capture: true })
      box.removeEventListener("mouseleave", disarm)
    }
  }, [ready, wheelZoom])

  /* Display pins. */
  useEffect(() => {
    if (!ready || picker) return
    const Leaflet = L.current
    layer.current.clearLayers()
    byId.current = {}
    const pts = []
    /* Dealers go into a cluster group: nearby ones merge into one count
       circle at country zoom and split apart as you zoom in (all separate
       from zoom 10). Depots and the head office sit outside it, always
       visible. */
    const cluster = Leaflet.markerClusterGroup({
      iconCreateFunction: clusterIcon(Leaflet),
      showCoverageOnHover: false,
      maxClusterRadius: el.current && el.current.offsetWidth < 640 ? 70 : 42, // group harder on phones
      disableClusteringAtZoom: 10,
      spiderfyOnMaxZoom: true,
    })
    clusterRef.current = cluster
    markers.forEach((mk, i) => {
      const kind = MARKER[mk.kind] && mk.kind !== 'pick' ? mk.kind : 'dealer'
      const icon = pinIcon(Leaflet, kind, ((i * 0.618) % 1) * 2.6, mk.label || mk.title)
      const marker = Leaflet.marker([mk.lat, mk.lng], { icon, title: mk.title, keyboard: true, zIndexOffset: { hq: 1000, depot: 600 }[kind] || 0 })
        .bindPopup(popupNode(mk), { closeButton: true })
        .on('popupopen', (e) => e.target.getElement()?.classList.add('is-open'))
        .on('popupclose', (e) => {
          e.target.getElement()?.classList.remove('is-open')
          onCloseRef.current?.(mk.id)
        })
      if (kind === 'dealer') cluster.addLayer(marker)
      else marker.addTo(layer.current)
      byId.current[mk.id] = marker
      pts.push([mk.lat, mk.lng])
    })
    layer.current.addLayer(cluster)
    /* fitNepal: always frame the whole country, however the pins cluster. */
    if (fitNepal) map.current.fitBounds(NEPAL_BOUNDS, { padding: [12, 12] })
    else if (pts.length > 1) map.current.fitBounds(pts, { paddingTopLeft: [56, 70], paddingBottomRight: [56, 36], maxZoom: 11 })
    else map.current.fitBounds(NEPAL_BOUNDS, { padding: [12, 12] })
  }, [ready, markers, picker, fitNepal])

  /* Overview tracking + reset (fitNepal maps only). */
  useEffect(() => {
    if (!ready || !fitNepal) return
    const m = map.current
    /* "Home" is the zoom that frames all of Nepal at the map's current size,
       worked out on the spot: a value stored at first paint goes stale when
       the layout settles or the window is resized. */
    const homeNow = () => m.getBoundsZoom(NEPAL_BOUNDS, false, [24, 24])
    let away = false
    const check = () => {
      away = m.getZoom() > homeNow() + 0.25
      setAway(away)
    }
    /* If the map changes size while the visitor is still on the overview,
       re-frame the country so it never sits cropped or zoomed in. */
    const ro = new ResizeObserver(() => {
      m.invalidateSize()
      if (!away) m.fitBounds(NEPAL_BOUNDS, { padding: [12, 12], animate: false })
      check()
    })
    ro.observe(m.getContainer())
    m.on('zoomend', check)
    check()
    return () => {
      ro.disconnect()
      m.off('zoomend', check)
    }
  }, [ready, fitNepal])
  const goHome = () => {
    const m = map.current
    if (!m) return
    m.closePopup()
    m.flyToBounds(NEPAL_BOUNDS, { padding: [12, 12], duration: 0.8 })
  }
  useEffect(() => {
    if (ready && resetNonce) goHome()
  }, [resetNonce]) // eslint-disable-line react-hooks/exhaustive-deps

  /* Fly to a pin chosen from the list. */
  useEffect(() => {
    if (!ready || !focusId) return
    const marker = byId.current[focusId]
    if (!marker) return
    /* A dealer may still be inside a cluster when the fly ends; if so, let
       the cluster group reveal it before opening its popup. */
    const open = () => {
      if (marker._map) return marker.openPopup()
      clusterRef.current?.zoomToShowLayer(marker, () => marker.openPopup())
    }
    map.current.flyTo(marker.getLatLng(), 12, { duration: 0.8 })
    map.current.once('moveend', open)
    /* fallback for when the fly animation is skipped or throttled */
    const t = setTimeout(open, 1000)
    return () => {
      clearTimeout(t)
      map.current?.off('moveend', open)
    }
  }, [ready, focusId, focusNonce])

  /* Picker: one draggable pin; clicking the map moves it there. */
  useEffect(() => {
    if (!ready || !picker) return
    const m = map.current
    const set = (ll) => pickerRef.current.onChange({ lat: Number(ll.lat.toFixed(6)), lng: Number(ll.lng.toFixed(6)) })
    const onClick = (e) => set(e.latlng)
    m.on('click', onClick)
    return () => m.off('click', onClick)
  }, [ready, picker ? 1 : 0]) // eslint-disable-line react-hooks/exhaustive-deps

  const pickLat = picker?.value?.lat
  const pickLng = picker?.value?.lng
  const centerKey = picker?.center?.join(',')
  useEffect(() => {
    if (!ready || !picker) return
    const Leaflet = L.current
    if (pickLat == null || pickLng == null) {
      pickMarker.current?.remove()
      pickMarker.current = null
      if (picker.center) map.current.setView(picker.center, 9)
      return
    }
    const ll = [pickLat, pickLng]
    if (!pickMarker.current) {
      pickMarker.current = Leaflet.marker(ll, {
        draggable: true,
        icon: pinIcon(Leaflet, 'pick'),
        title: 'Dealer location (drag to move)',
      }).addTo(map.current)
      pickMarker.current.on('dragend', (e) => {
        const p = e.target.getLatLng()
        pickerRef.current.onChange({ lat: Number(p.lat.toFixed(6)), lng: Number(p.lng.toFixed(6)) })
      })
      map.current.setView(ll, Math.max(map.current.getZoom(), 12))
    } else {
      pickMarker.current.setLatLng(ll)
    }
  }, [ready, pickLat, pickLng, centerKey]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={wrap} className={`relative isolate overflow-hidden bg-[#e9ecef] ${className}`}>
      <div ref={el} role="region" aria-label={label} className="absolute inset-0" />
      {fitNepal && ready && (
        <button
          type="button"
          onClick={() => {
            goHome()
            onResetRef.current?.()
          }}
          tabIndex={away ? 0 : -1}
          aria-hidden={!away}
          className={`map-home absolute right-3 top-3 z-[1001] inline-flex items-center gap-2 rounded-full bg-ink py-2.5 pl-3.5 pr-4 font-sans text-[12px] font-bold uppercase tracking-[0.1em] text-white shadow-[0_10px_24px_-10px_rgba(12,13,15,0.6)] hover:bg-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${away ? 'is-shown' : ''}`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
          </svg>
          Show all dealers
        </button>
      )}
      {!wheelZoom && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[1000] flex items-center justify-center bg-ink/45 px-6 text-center font-sans text-base font-semibold text-white transition-opacity duration-300 ${hint ? "opacity-100" : "opacity-0"}`}
        >
          {isMac ? "Use ⌘ + scroll to zoom the map" : "Use Ctrl + scroll to zoom the map"}
        </div>
      )}
      {!ready && !failed && <div className="absolute inset-0 flex items-center justify-center font-sans text-sm text-ash">Loading map…</div>}
      {failed && <div className="absolute inset-0 flex items-center justify-center px-6 text-center font-sans text-sm text-ash">The map couldn&rsquo;t load. Check your connection and refresh.</div>}
    </div>
  )
}
