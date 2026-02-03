"use client"
import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, ChevronRight, Check } from 'lucide-react';
import Link from 'next/link';

export const MarketingHero = () => (
  <header className="relative py-20 lg:py-32 px-6 overflow-hidden">
    <div className="absolute top-0 right-0 w-2/3 h-full bg-gradient-to-l from-orange-btn/10 to-transparent -z-10 skew-x-12 translate-x-32" />
    
    <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">
      <div className="flex-1 text-center lg:text-left space-y-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 bg-orange-btn/10 text-orange-btn px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest"
        >
          <MapPin size={14} /> Disponible à Douala & Yaoundé
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="text-5xl lg:text-7xl font-black leading-tight tracking-tight text-foreground"
        >
          Bougez en toute <span className="text-orange-btn italic">liberté.</span>
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="text-lg opacity-60 font-medium max-w-xl mx-auto lg:mx-0 leading-relaxed text-foreground"
        >
          Le premier service de VTC au Cameroun qui vous laisse négocier votre prix. Pas d&apos;algorithme caché. Juste vous et le chauffeur.
        </motion.p>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
        >
          <Link href="/ride" className="w-full sm:w-auto px-8 py-5 bg-orange-btn text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-orange-btn/20 hover:scale-105 transition-transform flex items-center justify-center gap-2">
            Commander une course <ChevronRight size={18} />
          </Link>
          <Link href="/register?role=driver" className="w-full sm:w-auto px-8 py-5 bg-foreground/5 text-foreground rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-foreground/10 transition-colors">
            Devenir Chauffeur
          </Link>
        </motion.div>
      </div>

      <motion.div 
        initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}
        className="flex-1 relative"
      >
        <div className="relative z-10 glass p-4 border-none shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-500">
          <img src="hero-bg.jpeg" alt="Preview" className="rounded-2xl w-full object-cover h-[400px]" />
          <div className="absolute -bottom-10 -left-10 glass p-6 border-none shadow-xl flex items-center gap-4 animate-bounce bg-background">
            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white"><Check size={24} /></div>
            <div>
              <p className="font-black text-sm text-foreground">Chauffeur en route</p>
              <p className="text-xs opacity-50 text-foreground">Arrivée dans 3 min</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  </header>
);