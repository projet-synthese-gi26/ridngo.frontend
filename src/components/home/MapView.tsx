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
    let isMounted = true; // Drapeau pour savoir si le composant est vivant
    let routeTimer: NodeJS.Timeout;

    // 1. Initialiser la carte UNIQUEMENT si l'instance est vide
    if (!mapInstance.current) {
      // On vérifie que l'élément DOM existe bien avant
      const container = document.getElementById('navigoo-map-container');
      if (container) {
        const defaultCenter: [number, number] = [4.05, 9.70];
        try {
          mapInstance.current = new NavigooMap('navigoo-map-container', {
            center: defaultCenter,
            zoom: 13,
          });
        } catch (err) {
          console.error("Erreur init map:", err);
        }
      }
    }

    const map = mapInstance.current;
    if (!map) return; // Sécurité si l'init a échoué

    // 2. Ajout Point de Départ
    if (isValidCoord(pickup)) {
      // Si un marker existait déjà (cas rare de re-render rapide), on le supprime proprement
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

    // 4. Tracé de la route avec DÉLAI DE SÉCURITÉ
    // Le setTimeout permet au moteur Leaflet de finir son rendu interne avant de tracer
    if (routeMarkersRef.current.pickup && routeMarkersRef.current.dest) {
      routeTimer = setTimeout(() => {
        // On vérifie que le composant est toujours monté et que la map existe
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
      }, 200); // 200ms de délai suffisent pour stabiliser le DOM
    }

    // CLEANUP : Quand le composant est détruit
    return () => {
      isMounted = false;
      if (routeTimer) clearTimeout(routeTimer);
      
      // On ne détruit pas forcément mapInstance.current ici car Navigoo n'a pas de méthode destroy() documentée,
      // mais on nettoie les marqueurs pour éviter les fuites de mémoire.
      routeMarkersRef.current = { pickup: null, dest: null };
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pickup.lat, pickup.lon, destination.lat, destination.lon]);


  // --- EFFET 2 : GESTION DES CHAUFFEURS ---
  useEffect(() => {
    const map = mapInstance.current;
    if (!map) return;

    const currentIds = new Set(drivers.map((d: any) => d.id));

    // Cleanup anciens chauffeurs
    driverMarkersRef.current.forEach((marker, id) => {
      if (!currentIds.has(id)) {
        try { marker.remove(); } catch(e) {}
        driverMarkersRef.current.delete(id);
      }
    });

    // Ajout/Update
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
    <div className="h-full w-full relative">
       <div id="navigoo-map-container" style={{ height: '100%', width: '100%', borderRadius: 'inherit' }} />
    </div>
  );
}