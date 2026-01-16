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
  
  // Refs pour les marqueurs
  const routeMarkersRef = useRef<{ pickup: any; dest: any }>({ pickup: null, dest: null });
  const driverMarkersRef = useRef<Map<string, any>>(new Map());

  const isValidCoord = (point: { lat: string; lon: string }) => {
    const lat = parseFloat(point.lat);
    const lon = parseFloat(point.lon);
    return !isNaN(lat) && !isNaN(lon);
  };

  // --- EFFET 1 : INITIALISATION & ITINÉRAIRE ---
  useEffect(() => {
    let isMounted = true;
    let routeTimer: NodeJS.Timeout;
    let resizeTimer: NodeJS.Timeout;

    // 1. Initialiser la carte
    if (!mapInstance.current) {
      const container = document.getElementById('navigoo-map-container');
      if (container) {
        const defaultCenter: [number, number] = [4.05, 9.70];
        try {
          mapInstance.current = new NavigooMap('navigoo-map-container', {
            center: defaultCenter,
            zoom: 13,
            zoomControl: false, // On masque les boutons +/- par défaut pour le style
            attributionControl: false
          });

          // FIX: Forcer le redimensionnement de la carte après un court délai
          // Cela corrige le problème de la zone grise
          resizeTimer = setTimeout(() => {
             if (mapInstance.current) {
                // Si Navigoo expose l'instance Leaflet sous-jacente ou la méthode invalidateSize
                if (typeof mapInstance.current.invalidateSize === 'function') {
                   mapInstance.current.invalidateSize();
                } else {
                   // Fallback : on déclenche un event resize fenêtre
                   window.dispatchEvent(new Event('resize'));
                }
             }
          }, 500);

        } catch (err) {
          console.error("Erreur init map:", err);
        }
      }
    }

    const map = mapInstance.current;
    if (!map) return;

    // 2. Ajout Point de Départ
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

    // 3. Ajout Destination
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

    // 4. Tracé Route
    if (routeMarkersRef.current.pickup && routeMarkersRef.current.dest) {
      routeTimer = setTimeout(() => {
        if (isMounted && mapInstance.current) {
          try {
            mapInstance.current.showRoute(
              routeMarkersRef.current.pickup, 
              routeMarkersRef.current.dest
            );
          } catch (e) {
            console.warn("Erreur Navigoo Route ignorée:", e);
          }
        }
      }, 1500);
    }

    return () => {
      isMounted = false;
      if (routeTimer) clearTimeout(routeTimer);
      if (resizeTimer) clearTimeout(resizeTimer);
      routeMarkersRef.current = { pickup: null, dest: null };
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pickup.lat, pickup.lon, destination.lat, destination.lon]);


  // --- EFFET 2 : GESTION DES CHAUFFEURS ---
  useEffect(() => {
    const map = mapInstance.current;
    if (!map) return;

    const currentIds = new Set(drivers.map((d: any) => d.id));

    driverMarkersRef.current.forEach((marker, id) => {
      if (!currentIds.has(id)) {
        try { marker.remove(); } catch(e) {}
        driverMarkersRef.current.delete(id);
      }
    });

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
    <div className="h-full w-full relative z-0">
       <div id="navigoo-map-container" style={{ height: '100%', width: '100%', borderRadius: 'inherit', zIndex: 0 }} />
    </div>
  );
}