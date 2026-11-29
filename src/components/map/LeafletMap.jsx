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
     dealer       round brand-green marker with a white tyre symbol, tail
     pick         the dealer marker, larger, for the admin picker
   The tail's tip sits exactly on the coordinate. */
const TYRE_SVG =
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3" stroke-linecap="round"/></svg>'

const MARKER = {
  hq: { html: `<span class="bkt-mk bkt-mk--hq"><span class="bkt-mk__badge"><img src="${bktLogo}" alt="" /></span><span class="bkt-mk__tail"></span></span>`, size: [78, 46] },
  dealer: { html: `<span class="bkt-mk bkt-mk--dealer"><span class="bkt-mk__head">${TYRE_SVG}</span><span class="bkt-mk__tail"></span></span>`, size: [34, 44] },
  pick: { html: `<span class="bkt-mk bkt-mk--pick"><span class="bkt-mk__head">${TYRE_SVG}</span><span class="bkt-mk__tail"></span></span>`, size: [40, 50] },
}

const pinIcon = (Leaflet, kind) => {
  const { html, size } = MARKER[kind]
  return Leaflet.divIcon({ html, className: 'bkt-pin', iconSize: size, iconAnchor: [size[0] / 2, size[1]], popupAnchor: [0, -size[1] + 2] })
}

/* The same markers, small, for the legend under the map. */
export function MapPin({ kind = 'dealer' }) {
  if (kind === 'hq') {
    return (
      <span aria-hidden="true" className="flex h-6 shrink-0 items-center rounded-md border-[1.5px] border-brand bg-white px-1.5">
        <img src={bktLogo} alt="" className="block h-3.5 w-auto" />
      </span>
    )
  }
  return (
    <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-white bg-brand text-white" dangerouslySetInnerHTML={{ __html: TYRE_SVG.replace('width="18" height="18"', 'width="13" height="13"') }} />
  )
}

function popupNode({ title, lines = [], phone, href, kind }) {
  const box = document.createElement('div')
  box.className = 'bkt-popup'
  if (kind === 'hq') {
    const tag = document.createElement('span')
    tag.className = 'bkt-popup-tag'
    tag.textContent = 'Head office'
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

export default function LeafletMap({ markers = [], focusId, picker, className = '', label = 'Map', wheelZoom = false }) {
  const el = useRef(null)
  const map = useRef(null)
  const L = useRef(null)
  const layer = useRef(null)
  const byId = useRef({})
  const pickMarker = useRef(null)
  const pickerRef = useRef(picker)
  pickerRef.current = picker
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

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
          minZoom: 6,
          maxBounds: [
            [24.5, 77.5],
            [32, 91],
          ],
          scrollWheelZoom: wheelZoom,
          attributionControl: true,
        })
        Leaflet.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(m)
        m.attributionControl.setPrefix(false)
        /* Scroll-wheel zoom only after the visitor clicks into the map, so
           scrolling the page past it never gets hijacked. */
        if (!wheelZoom) {
          m.on('click', () => m.scrollWheelZoom.enable())
          m.on('mouseout', () => m.scrollWheelZoom.disable())
        }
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

  /* Display pins. */
  useEffect(() => {
    if (!ready || picker) return
    const Leaflet = L.current
    layer.current.clearLayers()
    byId.current = {}
    const pts = []
    for (const mk of markers) {
      const icon = pinIcon(Leaflet, mk.kind === 'hq' ? 'hq' : 'dealer')
      const marker = Leaflet.marker([mk.lat, mk.lng], { icon, title: mk.title, keyboard: true, zIndexOffset: mk.kind === 'hq' ? 1000 : 0 })
        .bindPopup(popupNode(mk), { closeButton: true })
        .addTo(layer.current)
      byId.current[mk.id] = marker
      pts.push([mk.lat, mk.lng])
    }
    if (pts.length > 1) map.current.fitBounds(pts, { paddingTopLeft: [56, 70], paddingBottomRight: [56, 36], maxZoom: 11 })
    else map.current.fitBounds(NEPAL_BOUNDS, { padding: [12, 12] })
  }, [ready, markers, picker])

  /* Fly to a pin chosen from the list. */
  useEffect(() => {
    if (!ready || !focusId) return
    const marker = byId.current[focusId]
    if (!marker) return
    const open = () => marker.openPopup()
    map.current.flyTo(marker.getLatLng(), 12, { duration: 0.8 })
    map.current.once('moveend', open)
    /* fallback for when the fly animation is skipped or throttled */
    const t = setTimeout(open, 1000)
    return () => {
      clearTimeout(t)
      map.current?.off('moveend', open)
    }
  }, [ready, focusId])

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
    <div className={`relative isolate overflow-hidden bg-[#e9ecef] ${className}`}>
      <div ref={el} role="region" aria-label={label} className="absolute inset-0" />
      {!ready && !failed && <div className="absolute inset-0 flex items-center justify-center font-sans text-sm text-ash">Loading map…</div>}
      {failed && <div className="absolute inset-0 flex items-center justify-center px-6 text-center font-sans text-sm text-ash">The map couldn&rsquo;t load. Check your connection and refresh.</div>}
    </div>
  )
}
