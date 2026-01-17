/* ================================================
FILE: ./src/components/ride/RideStepInputs.tsx
================================================ */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Navigation } from 'lucide-react';
import { LocationInput } from '@/components/home/LocationInput';

interface Props {
  pickup: { name: string; lat: string; lon: string };
  setPickup: (val: any) => void;
  destination: { name: string; lat: string; lon: string };
  setDestination: (val: any) => void;
  onEstimate: () => void;
}

export const RideStepInputs = ({ pickup, setPickup, destination, setDestination, onEstimate }: Props) => {
  const [activeResults, setActiveResults] = useState<any[]>([]);
  const [activeField, setActiveField] = useState<'pickup' | 'dest' | null>(null);

  const handleResultSelect = (item: any) => {
    const coords = { name: item.display_name, lat: item.lat, lon: item.lon };
    if (activeField === 'pickup') setPickup(coords);
    else if (activeField === 'dest') setDestination(coords);
    setActiveResults([]);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      exit={{ opacity: 0, y: 20 }} 
      className="flex flex-col h-auto" // CHANGEMENT ICI: h-auto au lieu de h fixed
    >
      {/* 1. HEADER */}
      <div className="flex-none pb-4">
        <h1 className="text-2xl font-black mb-2 text-foreground">Commander</h1>
        <p className="text-sm opacity-50 mb-6 font-medium text-foreground">Entrez votre destination pour commencer.</p>
        
        <div className="space-y-4"> 
          <div className="relative z-30">
            <LocationInput 
              placeholder="Lieu de départ"
              icon={<MapPin size={20} />}
              value={pickup.name}
              onSelect={setPickup}
              disableDropdown={true}
              onFocus={() => setActiveField('pickup')}
              onSuggestionsUpdate={(data) => {
                 if (activeField === 'pickup') setActiveResults(data);
              }}
            />
          </div>
          <div className="relative z-20">
            <LocationInput 
              placeholder="Destination"
              icon={<Navigation size={20} />}
              value={destination.name}
              onSelect={setDestination}
              disableDropdown={true}
              onFocus={() => setActiveField('dest')}
              onSuggestionsUpdate={(data) => {
                 if (activeField === 'dest') setActiveResults(data);
              }}
            />
          </div>
        </div>
      </div>

      {/* 2. ZONE RÉSULTATS : Limite de hauteur ajoutée pour ne pas couvrir toute la map */}
      <div className="flex-1 min-h-0 overflow-hidden">
         <AnimatePresence mode="wait">
            {activeResults.length > 0 && (
               <motion.div 
                  initial={{ opacity: 0, height: 0 }} 
                  animate={{ opacity: 1, height: 'auto' }} 
                  exit={{ opacity: 0, height: 0 }}
                  className="py-2 max-h-[40vh] overflow-y-auto custom-scrollbar" // CHANGEMENT: Max height
               >
                  <p className="text-[10px] font-black uppercase tracking-widest mb-3 px-1 sticky top-0 bg-background z-10 py-1">
                     Résultats pour {activeField === 'pickup' ? 'Départ' : 'Destination'}
                  </p>
                  <div className="bg-background border border-foreground/5 rounded-2xl overflow-hidden shadow-sm">
                     {activeResults.map((item, i) => (
                        <button 
                           key={i}
                           onClick={() => handleResultSelect(item)}
                           className="w-full text-left p-4 hover:bg-orange-btn/10 border-b border-foreground/5 last:border-0 flex items-start gap-3 transition-colors"
                        >
                           <MapPin size={16} className="text-foreground/30 mt-0.5 shrink-0" />
                           <span className="text-xs font-bold text-foreground/80 leading-tight">
                              {item.display_name}
                           </span>
                        </button>
                     ))}
                  </div>
               </motion.div>
            )}
         </AnimatePresence>
      </div>

      {/* 3. FOOTER */}
      <div className="flex-none pt-4 bg-background"> 
        <button 
          onClick={onEstimate} 
          disabled={!pickup.name || !destination.name} 
          className="w-full bg-orange-btn text-white py-4 rounded-2xl font-black text-sm shadow-xl shadow-orange-btn/20 hover:scale-[1.01] active:scale-[0.98] disabled:opacity-30 disabled:grayscale transition-all uppercase tracking-widest"
        >
          Voir les prix
        </button>
      </div>
    </motion.div>
  );
};