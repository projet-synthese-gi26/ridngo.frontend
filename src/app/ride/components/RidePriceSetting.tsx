"use client"
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, Minus } from 'lucide-react';

interface Props {
  price: number;
  setPrice: (val: number) => void;
  onBack: () => void;
  onPublish: () => void;
}

export const RidePriceSetting = ({ price, setPrice, onBack, onPublish }: Props) => {
  const adjustPrice = (amount: number) => {
    setPrice(Math.max(100, price + amount));
  };

  return (
    <motion.div key="price" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8 text-center">
      <button onClick={onBack} className="flex items-center gap-2 text-[10px] font-black uppercase opacity-40 hover:opacity-100 transition-opacity">
        <ArrowLeft size={14}/> Retour
      </button>
      <h2 className="text-2xl font-black italic">Ajustez votre prix</h2>
      
      <div className="flex items-center justify-between bg-foreground/5 p-4 rounded-3xl border border-foreground/5">
        <button 
          onClick={() => adjustPrice(-50)} 
          className="w-14 h-14 bg-background rounded-2xl shadow-sm flex items-center justify-center font-bold text-2xl hover:bg-orange-btn hover:text-white transition-all"
        >
          <Minus/>
        </button>
        
        <input 
          type="number" 
          value={price} 
          onChange={(e) => setPrice(Math.round(parseInt(e.target.value || "0") / 50) * 50)} 
          className="bg-transparent text-4xl font-black text-center w-32 outline-none" 
        />
        
        <button 
          onClick={() => adjustPrice(50)} 
          className="w-14 h-14 bg-orange-btn text-white rounded-2xl shadow-md flex items-center justify-center font-bold text-2xl hover:scale-105 transition-all"
        >
          <Plus/>
        </button>
      </div>

      <button 
        onClick={onPublish} 
        className="w-full py-5 bg-foreground text-background rounded-2xl font-black uppercase tracking-widest hover:bg-orange-btn hover:text-white transition-all shadow-xl"
      >
        Publier l&apos;offre
      </button>
    </motion.div>
  );
};