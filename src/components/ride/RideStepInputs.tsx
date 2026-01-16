/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React from 'react';
import { motion } from 'framer-motion';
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
  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }} 
      animate={{ opacity: 1, x: 0 }} 
      exit={{ opacity: 0, x: -20 }} 
      className="flex flex-col h-full justify-center"
    >
      <h1 className="text-2xl font-black mb-2 text-foreground">Commander</h1>
      <p className="text-sm opacity-50 mb-8 font-medium text-foreground">Entrez votre destination pour commencer.</p>
      
      <div className="space-y-4 mb-8 relative z-50"> 
        {/* Z-Index géré pour que la liste déroulante passe au dessus */}
        <div className="relative z-30">
          <LocationInput 
            placeholder="Lieu de départ"
            icon={<MapPin size={20} />}
            value={pickup.name}
            onSelect={setPickup}
          />
        </div>
        <div className="relative z-20">
          <LocationInput 
            placeholder="Destination"
            icon={<Navigation size={20} />}
            value={destination.name}
            onSelect={setDestination}
          />
        </div>
      </div>

      <button 
        onClick={onEstimate} 
        disabled={!pickup.name || !destination.name} 
        className="w-full bg-orange-btn text-white py-4 rounded-2xl font-black text-sm shadow-xl shadow-orange-btn/20 hover:scale-[1.02] disabled:opacity-50 transition-all uppercase tracking-widest z-0"
      >
        Voir les prix
      </button>
    </motion.div>
  );
};