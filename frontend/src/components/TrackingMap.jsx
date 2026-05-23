import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export default function TrackingMap({ vehicles = [] }) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markersRef = useRef([]);

  useEffect(() => {
    if (!mapRef.current) return;

    if (!mapInstance.current) {
      mapInstance.current = L.map(mapRef.current).setView([28.6139, 77.209], 5);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap',
      }).addTo(mapInstance.current);
    }

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    vehicles.forEach((v) => {
      const coords = v.currentLocation?.coordinates;
      if (!coords || coords.length < 2) return;
      const [lng, lat] = coords;
      const marker = L.marker([lat, lng])
        .addTo(mapInstance.current)
        .bindPopup(`<b>${v.vehicleNumber}</b><br/>${v.status}<br/>${v.currentLocation?.address || ''}`);
      markersRef.current.push(marker);
    });

    if (markersRef.current.length) {
      const group = L.featureGroup(markersRef.current);
      mapInstance.current.fitBounds(group.getBounds().pad(0.2));
    }
  }, [vehicles]);

  return <div ref={mapRef} className="h-[500px] w-full rounded-xl" />;
}
