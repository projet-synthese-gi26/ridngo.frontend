"use client"
import React from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft } from 'lucide-react';

interface Props {
  price: number;
  setPrice: (val: number) => void;
  onPublish: () => void;
  onBack: () => void;
}

export const RideStepPrice = ({ price, setPrice, onPublish, onBack }: Props) => {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }} 
      animate={{ opacity: 1, x: 0 }} 
      exit={{ opacity: 0, x: -20 }} 
      className="flex flex-col h-full justify-center"
    >
      <button onClick={onBack} className="text-xs font-black opacity-40 hover:opacity-100 uppercase mb-6 flex items-center gap-2 w-fit">
        <ChevronLeft size={16} /> Modifier le trajet
      </button>
      
      <div className="text-center mb-8">
        <span className="bg-orange-btn/10 text-orange-btn px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Prix recommandé</span>
        <div className="text-6xl font-black mt-4 italic tracking-tighter text-foreground">550 <span className="text-2xl not-italic opacity-50">FCFA</span></div>
      </div>
      
      <div className="flex items-center justify-between bg-foreground/5 p-2 rounded-[24px] mb-8 border border-foreground/5">
        <button onClick={() => setPrice(Math.max(100, price - 50))} className="w-14 h-14 bg-background rounded-2xl shadow-sm font-black text-2xl hover:bg-orange-btn hover:text-white transition-colors">－</button>
        <div className="flex flex-col items-center">
          <span className="text-xl font-black">{price} F</span>
          <span className="text-[9px] uppercase font-bold opacity-30">Votre Offre</span>
        </div>
        <button onClick={() => setPrice(price + 50)} className="w-14 h-14 bg-orange-btn text-white rounded-2xl shadow-sm font-black text-2xl hover:scale-105 transition-transform">＋</button>
      </div>

      <button onClick={onPublish} className="w-full bg-foreground text-background dark:bg-white dark:text-bleu-nuit py-5 rounded-2xl font-black text-sm shadow-xl hover:bg-orange-btn hover:text-white transition-all uppercase tracking-widest">
        Chercher un chauffeur
      </button>
    </motion.div>
  );
};