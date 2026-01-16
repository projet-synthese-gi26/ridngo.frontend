/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useEffect, useRef } from 'react';
import NavigooMap from 'navigoo';
import type { PointOfInterestData } from 'navigoo';

interface MapProps {
  pickup: { lat: string; lon: string; name?: string };
  destination: { lat: string; lon: string; name?: string };
  drivers?: any[];
}

export default function MapView({ pickup, destination, drivers = [] }: MapProps) {
  const mapInstance = useRef<any>(null);
  // Ref vers l'élément HTML div pour surveiller sa taille
  const containerRef = useRef<HTMLDivElement>(null);
  
  const routeMarkersRef = useRef<{ pickup: any; dest: any }>({ pickup: null, dest: null });
  const driverMarkersRef = useRef<Map<string, any>>(new Map());

  const isValidCoord = (point: { lat: string; lon: string }) => {
    const lat = parseFloat(point.lat);
    const lon = parseFloat(point.lon);
    return !isNaN(lat) && !isNaN(lon);
  };

  // --- EFFET 1 : INITIALISATION & REDIMENSIONNEMENT ---
  useEffect(() => {
    let isMounted = true;
    let resizeObserver: ResizeObserver;

    if (!mapInstance.current && containerRef.current) {
      const defaultCenter: [number, number] = [4.05, 9.70];
      try {
        // Initialisation
        mapInstance.current = new NavigooMap('navigoo-map-container', {
          center: defaultCenter,
          zoom: 13,
          zoomControl: false,
          attributionControl: false
        });

        // --- FIX SOLIDE POUR L'AFFICHAGE ---
        // On surveille les changements de taille du conteneur
        resizeObserver = new ResizeObserver(() => {
          if (mapInstance.current) {
            // On force Leaflet à recalculer sa taille
            if (typeof mapInstance.current.invalidateSize === 'function') {
               mapInstance.current.invalidateSize();
            } else {
               // Fallback si la méthode n'est pas exposée directement par Navigoo
               window.dispatchEvent(new Event('resize'));
            }
          }
        });
        
        resizeObserver.observe(containerRef.current);

      } catch (err) {
        console.error("Erreur init map:", err);
      }
    }

    // Cleanup
    return () => {
      isMounted = false;
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, []); // [] = Ne s'exécute qu'une fois au montage


  // --- EFFET 2 : LOGIQUE MÉTIER (Route & Markers) ---
  // On sépare la logique métier de l'initialisation pour éviter de recréer la carte
  useEffect(() => {
    const map = mapInstance.current;
    if (!map) return;

    // 1. GESTION PICKUP
    if (isValidCoord(pickup)) {
      if (routeMarkersRef.current.pickup) {
         try { routeMarkersRef.current.pickup.remove(); } catch(e){}
      }
      const pickupData: PointOfInterestData = {
        id: 'pickup-point',
        coords: [parseFloat(pickup.lat), parseFloat(pickup.lon)],
        name: pickup.name || 'Départ',
        category: 'Pickup',
        description: 'Point de départ',
      };
      routeMarkersRef.current.pickup = map.addPointOfInterest(pickupData);
    }

    // 2. GESTION DESTINATION
    if (isValidCoord(destination)) {
      if (routeMarkersRef.current.dest) {
         try { routeMarkersRef.current.dest.remove(); } catch(e){}
      }
      const destData: PointOfInterestData = {
        id: 'dest-point',
        coords: [parseFloat(destination.lat), parseFloat(destination.lon)],
        name: destination.name || 'Arrivée',
        category: 'Destination',
        description: 'Destination',
      };
      routeMarkersRef.current.dest = map.addPointOfInterest(destData);
    }

    // 3. TRACÉ ROUTE (Avec Debounce 1.5s pour éviter l'erreur 429)
    if (routeMarkersRef.current.pickup && routeMarkersRef.current.dest) {
      const timer = setTimeout(() => {
        try {
           map.showRoute(routeMarkersRef.current.pickup, routeMarkersRef.current.dest);
        } catch (e) { console.warn("Erreur route", e); }
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [pickup.lat, pickup.lon, destination.lat, destination.lon]);


  // --- EFFET 3 : CHAUFFEURS ---
  useEffect(() => {
    const map = mapInstance.current;
    if (!map) return;

    const currentIds = new Set(drivers.map((d: any) => d.id));

    // Cleanup
    driverMarkersRef.current.forEach((marker, id) => {
      if (!currentIds.has(id)) {
        try { marker.remove(); } catch(e) {}
        driverMarkersRef.current.delete(id);
      }
    });

    // Update
    drivers.forEach((driver: any) => {
      if (isValidCoord(driver)) {
        const coords: [number, number] = [parseFloat(driver.lat), parseFloat(driver.lon)];
        const existingMarker = driverMarkersRef.current.get(driver.id);

        if (existingMarker) {
          existingMarker.setLatLng(coords);
        } else {
          const driverData: PointOfInterestData = {
            id: driver.id,
            coords: coords,
            name: driver.name || 'Chauffeur',
            category: 'Driver',
            description: `Chauffeur ${driver.name}`,
          };
          const newMarker = map.addPointOfInterest(driverData);
          driverMarkersRef.current.set(driver.id, newMarker);
        }
      }
    });
  }, [drivers]);

  return (
    <div className="h-full w-full relative z-0" ref={containerRef}>
       {/* L'ID doit correspondre à celui passé dans new NavigooMap() */}
       <div id="navigoo-map-container" style={{ height: '100%', width: '100%' }} />
    </div>
  );
}