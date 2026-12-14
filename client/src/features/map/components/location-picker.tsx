import "leaflet/dist/leaflet.css";
import { useEffect, useMemo } from "react";
import { CircleMarker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { SafeMapContainer } from "./map-container";
import { areaFor, PROVINCE_BOUNDS } from "./province";
import { ProvinceLayer } from "./province-layer";

type Point = { lat: number; lng: number } | null;
type Focus = { id?: string; lat: number; lng: number; zoom?: number };

function ClickHandler({ onChange }: { onChange: (p: { lat: number; lng: number }) => void }) {
  useMapEvents({ click: (e) => onChange({ lat: +e.latlng.lat.toFixed(5), lng: +e.latlng.lng.toFixed(5) }) });
  return null;
}

// Recentre la carte sur le district / la commune choisis dans le formulaire
function FocusOn({ focus }: { focus?: Focus | null }) {
  const map = useMap();
  const id = focus?.id;
  const lat = focus?.lat;
  const lng = focus?.lng;
  const zoom = focus?.zoom;
  useEffect(() => {
    if (lat != null && lng != null) map.setView([lat, lng], zoom ?? 10);
  }, [map, id, lat, lng, zoom]);
  return null;
}

function FollowPoint({ value }: { value: Point }) {
  const map = useMap();
  const lat = value?.lat;
  const lng = value?.lng;
  useEffect(() => {
    if (lat != null && lng != null) map.setView([lat, lng], Math.max(map.getZoom(), 8));
  }, [map, lat, lng]);
  return null;
}

// Choix des coordonnées d'une opportunité par clic sur la carte (étape 2 du formulaire)
export default function LocationPicker({
  value, onChange, focus = null, className = "h-72",
}: {
  value: Point;
  onChange: (p: { lat: number; lng: number }) => void;
  focus?: Focus | null;
  className?: string;
}) {
  const lat = value?.lat;
  const lng = value?.lng;
  // Même emprise que la carte publique : on ne peut pas placer le projet hors d'Atsimo-Andrefana
  const area = useMemo(() => areaFor(lat != null && lng != null ? [[lat, lng]] : []), [lat, lng]);
  return (
    <SafeMapContainer center={PROVINCE_BOUNDS.getCenter()} zoom={6} area={area} className={`z-0 w-full cursor-crosshair rounded-lg ${className}`}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ProvinceLayer />
      <ClickHandler onChange={onChange} />
      <FocusOn focus={focus} />
      <FollowPoint value={value} />
      {value && (
        <CircleMarker center={[value.lat, value.lng]} radius={10} pathOptions={{ color: "#fff", weight: 3, fillColor: "#7a3f7a", fillOpacity: 1 }} />
      )}
    </SafeMapContainer>
  );
}
