/* leaflet.markercluster (a UMD plugin) patches the global `L`, so Leaflet
   has to be on window before the plugin module runs. Kept in its own module
   because ES imports run in order: this one first, then the plugin. */
import L from 'leaflet'

window.L = L

export default L
