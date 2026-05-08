import { useEffect, useRef } from 'react';

export default function IncidentMap({ data = [] }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    if (!window.L || mapInstanceRef.current) return;
    const L = window.L;

    const map = L.map(mapRef.current, {
      center: [17.43, 78.45], // Hyderabad default
      zoom: 12,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current || !window.L || !data.length) return;
    const L = window.L;
    const map = mapInstanceRef.current;

    // Clear existing markers
    map.eachLayer((layer) => {
      if (layer instanceof L.CircleMarker) map.removeLayer(layer);
    });

    const statusColors = { open: '#f59e0b', active: '#ef4444', resolved: '#22c55e' };

    data.forEach((point) => {
      const color = statusColors[point.status] || '#ef4444';
      L.circleMarker([Number(point.lat), Number(point.lng)], {
        radius: point.status === 'active' ? 10 : 7,
        fillColor: color,
        color: color,
        weight: 1,
        opacity: 0.8,
        fillOpacity: point.status === 'active' ? 0.6 : 0.35,
      }).addTo(map).bindPopup(
        `<div style="font-family:Inter,sans-serif;font-size:13px">
          <strong>Incident</strong><br/>
          Status: <span style="color:${color};font-weight:600">${point.status}</span><br/>
          Location: ${Number(point.lat).toFixed(4)}, ${Number(point.lng).toFixed(4)}
        </div>`
      );
    });

    // Fit bounds if data exists
    if (data.length > 1) {
      const bounds = L.latLngBounds(data.map((p) => [Number(p.lat), Number(p.lng)]));
      map.fitBounds(bounds.pad(0.2));
    }
  }, [data]);

  return (
    <div
      ref={mapRef}
      className="w-full h-[400px] rounded-xl overflow-hidden border border-white/[0.06]"
    />
  );
}
