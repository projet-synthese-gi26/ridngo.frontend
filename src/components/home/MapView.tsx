/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useEffect, useRef } from 'react';
import NavigooMap from 'navigoo';

interface MapProps {
  pickup?: { lat: number | string; lon: number | string; name?: string };
  destination?: { lat: number | string; lon: number | string; name?: string };
  partnerPos?: { lat: number | string; lon: number | string };
  heatmapPoints?: any[]; 
}

export default function MapView({ pickup, destination, partnerPos, heatmapPoints }: MapProps) {
  const mapInstance = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<{ start?: any; end?: any; partner?: any }>({});

  // --- 1. INITIALISATION ---
  useEffect(() => {
    if (!mapInstance.current && containerRef.current) {
      try {
        mapInstance.current = new NavigooMap('navigoo-map-container', {
          center: [4.05, 9.70], 
          zoom: 13, 
          zoomControl: false,
          attributionControl: false
        });
        
        setTimeout(() => {
          if (typeof window !== 'undefined') window.dispatchEvent(new Event('resize'));
        }, 500);
      } catch (e) {
        console.error("Erreur Initialisation Navigoo:", e);
      }
    }
  }, []);

  // --- 2. LOGIQUE HEATMAP (CORRECTION DU BUG INTERNE NAVIGOO) ---
  useEffect(() => {
    const navMap = mapInstance.current;
    if (!navMap) return;

    if (heatmapPoints && heatmapPoints.length > 0) {
      try {
        // Extraction et nettoyage strict au format [lat, lon]
        const cleanPoints: [number, number][] = heatmapPoints
          .map(p => {
            if (Array.isArray(p) && p.length >= 2) {
              const lat = parseFloat(p[0]);
              const lon = parseFloat(p[1]);
              return (!isNaN(lat) && !isNaN(lon)) ? [lat, lon] : null;
            }
            return null;
          })
          .filter((p): p is [number, number] => p !== null);

        if (cleanPoints.length > 0) {
          try {
            // On tente d'afficher la heatmap
            navMap.showHeatmap(cleanPoints);
          } catch (innerError: any) {
            // Si Navigoo crash sur son auto-zoom interne (TypeError getLatLng)
            // On ignore l'erreur car la couche heatmap est souvent quand même ajoutée
            if (!innerError.message.includes('getLatLng')) {
                console.error("Erreur showHeatmap:", innerError);
            }
          }

          // ZOOM MANUEL (On contourne le autoZoomOnContent de Navigoo qui est buggé)
          // navMap.map accède à l'instance réelle de Leaflet.js
          if (navMap.map) {
            navMap.map.fitBounds(cleanPoints, { 
                padding: [50, 50],
                maxZoom: 15 
            });
          }
        }
      } catch (e) {
        console.error("Erreur critique Heatmap:", e);
      }
    } else {
      try {
        navMap.returnToNormalView();
      } catch (e) {}
    }
  }, [heatmapPoints]);

  // --- 3. LOGIQUE ITINÉRAIRE ---
  useEffect(() => {
    const map = mapInstance.current;
    if (!map || (heatmapPoints && heatmapPoints.length > 0)) return;

    const pLat = parseFloat(pickup?.lat as string);
    const pLon = parseFloat(pickup?.lon as string);
    const dLat = parseFloat(destination?.lat as string);
    const dLon = parseFloat(destination?.lon as string);

    if (isNaN(pLat) || isNaN(pLon) || isNaN(dLat) || isNaN(dLon)) return;

    try {
      if (markersRef.current.start) map.removePointOfInterest(markersRef.current.start);
      if (markersRef.current.end) map.removePointOfInterest(markersRef.current.end);

      const startMarker = map.addPointOfInterest({
        id: 'pickup-' + Date.now(),
        coords: [pLat, pLon],
        name: pickup?.name || 'Départ',
        category: 'Pickup'
      });

      const endMarker = map.addPointOfInterest({
        id: 'dest-' + Date.now(),
        coords: [dLat, dLon],
        name: destination?.name || 'Arrivée',
        category: 'Destination'
      });

      markersRef.current.start = startMarker;
      markersRef.current.end = endMarker;

      if (startMarker && endMarker) {
        map.showRoute(startMarker, endMarker);
      }
    } catch (e) {}
  }, [pickup?.lat, pickup?.lon, destination?.lat, destination?.lon, heatmapPoints]);

  // --- 4. LOGIQUE TRACKING ---
  useEffect(() => {
    const map = mapInstance.current;
    if (!map || (heatmapPoints && heatmapPoints.length > 0)) return;

    const lat = parseFloat(partnerPos?.lat as string);
    const lon = parseFloat(partnerPos?.lon as string);

    if (isNaN(lat) || isNaN(lon)) return;

    if (markersRef.current.partner) {
      try { map.removePointOfInterest(markersRef.current.partner); } catch(e){}
    }

    try {
      markersRef.current.partner = map.addPointOfInterest({
        id: 'moving-partner',
        coords: [lat, lon],
        name: 'Position actuelle',
        category: 'Driver'
      });
    } catch (e) {}
  }, [partnerPos?.lat, partnerPos?.lon, heatmapPoints]);

  return (
    <div className="h-full w-full relative">
       <div 
         id="navigoo-map-container" 
         ref={containerRef} 
         className="h-full w-full rounded-3xl"
         style={{ minHeight: '300px', background: '#f8f8f8' }} 
       />
       <style jsx global>{`
         .leaflet-container { 
            width: 100% !important; 
            height: 100% !important; 
            z-index: 1; 
            border-radius: 1.5rem;
         }
         .leaflet-routing-container { display: none !important; }
         .navigoo-heatmap-legend {
            background: white !important;
            padding: 12px !important;
            border-radius: 12px !important;
            box-shadow: 0 10px 25px rgba(0,0,0,0.1) !important;
            font-size: 10px !important;
            font-family: inherit !important;
            border: 1px solid rgba(0,0,0,0.05) !important;
         }
       `}</style>
    </div>
  );
}