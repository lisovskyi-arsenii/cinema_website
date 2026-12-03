import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { CINEMA } from '../../data/cinema'

const icon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
})

function WheelZoomOnClick() {
  const map = useMap()

  useMapEvents({
    click: () => map.scrollWheelZoom.enable(),
    mouseout: () => map.scrollWheelZoom.disable(),
  })
  
  return null
}

export default function CinemaMap() {
  return (
    <MapContainer center={CINEMA.coordinates} zoom={16} scrollWheelZoom={false} className="map" aria-label="Карта: розташування кінотеатру">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <WheelZoomOnClick />
      <Marker position={CINEMA.coordinates} icon={icon}>
        <Popup>{CINEMA.name}<br />{CINEMA.address}</Popup>
      </Marker>
    </MapContainer>
  )
}
