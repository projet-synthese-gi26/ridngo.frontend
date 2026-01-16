/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  placeholder: string;
  icon: React.ReactNode;
  onSelect: (location: { name: string; lat: string; lon: string }) => void;
  value: string;
  onSuggestionsUpdate?: (suggestions: any[]) => void;
  onFocus?: () => void;
  disableDropdown?: boolean;
}

export const LocationInput = ({ placeholder, icon, onSelect, value, onSuggestionsUpdate, onFocus, disableDropdown = false }: Props) => {
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Synchronisation si la valeur change depuis l'extérieur (ex: setPickup depuis la map)
  useEffect(() => {
    setQuery(value);
  }, [value]);

  // Logique de recherche (Correction boucle infinie)
  useEffect(() => {
    // Si la requête est vide ou trop courte
    if (!query || query.length < 3) {
      setSuggestions([]);
      if (onSuggestionsUpdate) onSuggestionsUpdate([]);
      return;
    }
    
    // Si la requête correspond déjà à la valeur sélectionnée (évite de re-chercher ce qu'on vient de cliquer)
    if (query === value) return;

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=cm&limit=5`
        );
        const data = await response.json();
        setSuggestions(data);
        
        // Envoi des résultats au parent
        if (onSuggestionsUpdate) onSuggestionsUpdate(data);
        
        setIsOpen(true);
      } catch (error) {
        console.error("Erreur Geocoding:", error);
      } finally {
        setIsLoading(false);
      }
    }, 500); // Délai augmenté à 500ms pour éviter de spammer l'API

    return () => clearTimeout(timer);
    
    // IMPORTANT : On retire 'onSuggestionsUpdate' et 'value' des dépendances pour casser la boucle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]); 

  const handleSelect = (item: any) => {
    setQuery(item.display_name);
    onSelect({ name: item.display_name, lat: item.lat, lon: item.lon });
    setSuggestions([]);
    if (onSuggestionsUpdate) onSuggestionsUpdate([]);
    setIsOpen(false);
  };

  return (
    <div className="relative w-full group" ref={wrapperRef}>
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-btn z-10">
        {isLoading ? <Loader2 className="animate-spin" size={20} /> : icon}
      </div>
      <input
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => {
           if (onFocus) onFocus();
           // On ne relance pas de recherche ici, on réaffiche juste si on a déjà des résultats
           if(suggestions.length > 0 && onSuggestionsUpdate) {
             onSuggestionsUpdate(suggestions);
           }
        }}
        placeholder={placeholder}
        className="w-full bg-background border border-foreground/10 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-2 focus:ring-orange-btn text-foreground font-medium transition-all shadow-sm"
      />

      {/* Dropdown Interne (Optionnel) */}
      {!disableDropdown && (
        <AnimatePresence>
          {isOpen && suggestions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-full left-0 right-0 mt-2 bg-background border border-foreground/10 shadow-2xl rounded-2xl z-[100] max-h-60 overflow-y-auto no-scrollbar"
            >
              {suggestions.map((item, index) => (
                <button
                  key={index}
                  onMouseDown={() => handleSelect(item)}
                  className="w-full text-left p-4 hover:bg-orange-btn/10 border-b border-foreground/5 last:border-0 flex items-start gap-3 transition-colors group"
                >
                  <MapPin size={16} className="text-foreground/30 mt-0.5 group-hover:text-orange-btn shrink-0" />
                  <span className="text-xs font-bold text-foreground/80 leading-tight">
                    {item.display_name}
                  </span>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
};