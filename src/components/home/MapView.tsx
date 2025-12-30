/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMap, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { fixLeafletIcon } from '@/lib/leaflet-fix';
import L from 'leaflet';

interface MapProps {
  pickup: { lat: string; lon: string };
  destination: { lat: string; lon: string };
  drivers?: any[];
}

function MapEvents() {
  const map = useMap();
  useEffect(() => {
    setTimeout(() => { map.invalidateSize(); }, 400);
  }, [map]);
  return null;
}

function FitBounds({ pickup, destination, drivers }: MapProps) {
  const map = useMap();
  useEffect(() => {
    const pLat = parseFloat(pickup.lat);
    const pLon = parseFloat(pickup.lon);
    const dLat = parseFloat(destination.lat);
    const dLon = parseFloat(destination.lon);

    if (!isNaN(pLat) && !isNaN(pLon) && !isNaN(dLat) && !isNaN(dLon)) {
      const bounds = L.latLngBounds([pLat, pLon], [dLat, dLon]);
      drivers?.forEach(d => {
        const lat = parseFloat(d.lat);
        const lon = parseFloat(d.lon);
        if (!isNaN(lat) && !isNaN(lon)) bounds.extend([lat, lon]);
      });
      map.fitBounds(bounds, { padding: [50, 50], animate: true });
    }
  }, [pickup, destination, drivers, map]);
  return null;
}

export default function MapView({ pickup, destination, drivers = [] }: MapProps) {
  const [route, setRoute] = useState<[number, number][]>([]);

  useEffect(() => {
    fixLeafletIcon();
    const fetchRoute = async () => {
      const pLat = parseFloat(pickup.lat);
      const pLon = parseFloat(pickup.lon);
      const dLat = parseFloat(destination.lat);
      const dLon = parseFloat(destination.lon);

      if (isNaN(pLat) || isNaN(dLat)) return;

      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${pLon},${pLat};${dLon},${dLat}?overview=full&geometries=geojson`;
        const response = await fetch(url);
        const data = await response.json();
        if (data.routes && data.routes.length > 0) {
          const coords = data.routes[0].geometry.coordinates.map((c: any) => [c[1], c[0]]);
          setRoute(coords);
        }
      } catch (error) { console.error("Routage error:", error); }
    };
    fetchRoute();
  }, [pickup, destination]);

  return (
    <div className="h-full w-full bg-slate-200">
      <MapContainer center={[3.84, 11.50]} zoom={13} scrollWheelZoom={true} className="h-full w-full" zoomControl={false}>
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"
          attribution='&copy; Esri'
        />
        
        <MapEvents />

        {/* MARQUEUR DEPART */}
        {!isNaN(parseFloat(pickup.lat)) && !isNaN(parseFloat(pickup.lon)) && (
          <Marker position={[parseFloat(pickup.lat), parseFloat(pickup.lon)]} icon={L.divIcon({
            className: '',
            html: `<div class="w-4 h-4 bg-orange-btn rounded-full border-2 border-white shadow-lg ring-4 ring-orange-500/20"></div>`,
            iconSize: [16, 16], iconAnchor: [8, 8]
          })} />
        )}
        
        {/* MARQUEUR ARRIVEE */}
        {!isNaN(parseFloat(destination.lat)) && !isNaN(parseFloat(destination.lon)) && (
          <Marker position={[parseFloat(destination.lat), parseFloat(destination.lon)]} icon={L.divIcon({
            className: '',
            html: `<div class="w-6 h-6 bg-bleu-nuit rounded-full border-2 border-white shadow-lg flex items-center justify-center text-[10px] text-white font-black italic">R</div>`,
            iconSize: [24, 24], iconAnchor: [12, 12]
          })} />
        )}

        {/* MARQUEURS CHAUFFEURS (FAKE) SÉCURISÉS */}
        {drivers.filter(d => !isNaN(parseFloat(d.lat)) && !isNaN(parseFloat(d.lon))).map((driver, idx) => (
          <Marker 
            key={driver.id || idx} 
            position={[parseFloat(driver.lat), parseFloat(driver.lon)]}
            icon={L.divIcon({
              className: '',
              html: `<div class="w-10 h-10 bg-white rounded-xl shadow-2xl flex items-center justify-center border-2 border-orange-btn transition-all hover:scale-110">
                       <div class="text-orange-btn">
                         <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9C2 11.3 2 11.7 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>
                       </div>
                     </div>`,
              iconSize: [40, 40], iconAnchor: [20, 20]
            })}
          >
            <Tooltip direction="top" offset={[0, -20]} opacity={1}>
              <span className="font-black text-[10px] uppercase tracking-tight text-bleu-nuit">{driver.name}</span>
            </Tooltip>
          </Marker>
        ))}

        {route.length > 0 && <Polyline positions={route} color="#FF8C00" weight={6} opacity={1} lineCap="round" lineJoin="round" />}

        <FitBounds pickup={pickup} destination={destination} drivers={drivers} />
      </MapContainer>
    </div>
  );
}