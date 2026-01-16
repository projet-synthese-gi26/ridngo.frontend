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
}

export const LocationInput = ({ placeholder, icon, onSelect, value }: Props) => {
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (query.length < 3) {
      setSuggestions([]);
      return;
    }
    if (query === value) return;

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=cm&limit=5`
        );
        const data = await response.json();
        setSuggestions(data);
        setIsOpen(true);
      } catch (error) {
        console.error("Erreur Geocoding:", error);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, value]);

  const handleSelect = (item: any) => {
    setQuery(item.display_name);
    onSelect({ name: item.display_name, lat: item.lat, lon: item.lon });
    setSuggestions([]);
    setIsOpen(false);
  };

  return (
    <div className="relative w-full" ref={wrapperRef}>
      <div className="relative group">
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
             if(suggestions.length > 0) setIsOpen(true);
          }}
          placeholder={placeholder}
          // ICI : bg-background avec une bordure pour le contraste
          className="w-full bg-background border border-foreground/10 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-2 focus:ring-orange-btn text-foreground font-medium transition-all shadow-sm"
        />
      </div>

      <AnimatePresence>
        {isOpen && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            // ICI : Dropdown opaque avec z-index élevé géré par le parent
            className="absolute top-[calc(100%+8px)] left-0 right-0 bg-background border border-foreground/10 shadow-2xl rounded-2xl max-h-60 overflow-y-auto no-scrollbar"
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
    </div>
  );
};