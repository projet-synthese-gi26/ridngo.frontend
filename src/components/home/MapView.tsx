/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useEffect, useRef } from 'react';
import NavigooMap from 'navigoo';

interface MapProps {
  pickup?: { lat: number | string; lon: number | string; name?: string };
  destination?: { lat: number | string; lon: number | string; name?: string };
  partnerPos?: { lat: number | string; lon: number | string };
}

export default function MapView({ pickup, destination, partnerPos }: MapProps) {
  const mapInstance = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Stockage des instances de marqueurs pour éviter de tout recréer
  const markersRef = useRef<{ start?: any; end?: any; partner?: any }>({});
  // Ref pour suivre si la route est déjà tracée pour ces points précis
  const lastRouteRef = useRef<string>("");

  // --- 1. INITIALISATION UNIQUE ---
  useEffect(() => {
    if (!mapInstance.current && containerRef.current) {
      try {
        mapInstance.current = new NavigooMap('navigoo-map-container', {
          center: [4.05, 9.70], 
          zoom: 13, 
          zoomControl: false,
          attributionControl: false
        });
        // Force le rendu correct de la carte au chargement
        setTimeout(() => window.dispatchEvent(new Event('resize')), 500);
      } catch (e) {
        console.error("Erreur Navigoo:", e);
      }
    }
  }, []);

  // --- 2. LOGIQUE DU TRAJET (START & END) ---
  // On ne déclenche cet effet QUE si le départ ou l'arrivée change
  useEffect(() => {
    const map = mapInstance.current;
    if (!map || !pickup?.lat || !destination?.lat) return;

    const routeKey = `${pickup.lat},${pickup.lon}-${destination.lat},${destination.lon}`;
    if (lastRouteRef.current === routeKey) return; // Évite de recalculer la route inutilement

    // Nettoyage des anciens points de trajet uniquement
    if (markersRef.current.start) try { map.removePointOfInterest(markersRef.current.start); } catch(e){}
    if (markersRef.current.end) try { map.removePointOfInterest(markersRef.current.end); } catch(e){}

    // Ajout Départ
    markersRef.current.start = map.addPointOfInterest({
      id: 'pickup',
      coords: [parseFloat(pickup.lat as string), parseFloat(pickup.lon as string)],
      name: pickup.name || 'Départ',
      category: 'Pickup'
    });

    // Ajout Arrivée
    markersRef.current.end = map.addPointOfInterest({
      id: 'dest',
      coords: [parseFloat(destination.lat as string), parseFloat(destination.lon as string)],
      name: destination.name || 'Arrivée',
      category: 'Destination'
    });

    // Tracé de la route (Appelé une seule fois par trajet)
    try {
      map.showRoute(markersRef.current.start, markersRef.current.end);
      lastRouteRef.current = routeKey;
    } catch (e) {
      console.warn("Erreur tracé route");
    }
  }, [pickup?.lat, pickup?.lon, destination?.lat, destination?.lon]); // On ignore partnerPos ici !

  // --- 3. LOGIQUE DU TRACKING (POSITION QUI BOUGE) ---
  // Cet effet ne gère QUE le marqueur du partenaire (chauffeur/client)
  useEffect(() => {
    const map = mapInstance.current;
    if (!map || !partnerPos?.lat || !partnerPos?.lon) return;

    // Supprimer l'ancienne position
    if (markersRef.current.partner) {
      try { map.removePointOfInterest(markersRef.current.partner); } catch(e){}
    }

    // Ajouter la nouvelle position sans toucher à la route
    markersRef.current.partner = map.addPointOfInterest({
      id: 'moving-partner',
      coords: [parseFloat(partnerPos.lat as string), parseFloat(partnerPos.lon as string)],
      name: 'Partenaire',
      category: 'Driver'
    });
  }, [partnerPos?.lat, partnerPos?.lon]); // Ne réagit qu'aux mouvements du partenaire

  return (
    <div className="h-full w-full relative">
       <div 
         id="navigoo-map-container" 
         ref={containerRef} 
         className="h-full w-full rounded-3xl"
         style={{ minHeight: '300px', background: '#f8f8f8' }} 
       />
       <style jsx global>{`
         .leaflet-container { width: 100% !important; height: 100% !important; }
       `}</style>
    </div>
  );
}