"use client"
import React from 'react';
import { MapPin, ChevronRight, Banknote, User } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export const OfferCard = ({ offer }: { offer: any }) => (
  <motion.div 
    layout 
    initial={{ opacity: 0, scale: 0.9 }} 
    animate={{ opacity: 1, scale: 1 }} 
    whileHover={{ y: -5 }} 
    className="glass p-6 border-none bg-background shadow-xl flex flex-col justify-between rounded-[32px] relative overflow-hidden group"
  >
    <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
       <ChevronRight className="text-orange-btn" />
    </div>
    
    <div>
      {/* INFOS PASSAGER ET PRIX */}
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-orange-btn/10 rounded-2xl flex items-center justify-center text-orange-btn overflow-hidden border border-orange-btn/10">
            {offer.passengerPhoto ? (
              <img src={offer.passengerPhoto} alt="" className="w-full h-full object-cover" />
            ) : (
              <User size={24} />
            )}
          </div>
          <div>
            <p className="text-[10px] font-black uppercase opacity-40 tracking-widest">Client</p>
            <p className="text-xs font-bold truncate max-w-[100px]">{offer.passengerName || "Anonyme"}</p>
          </div>
        </div>
        <div className="text-right">
           <p className="text-[9px] font-black uppercase opacity-30 tracking-widest">Offre</p>
           <span className="text-2xl font-black text-orange-btn italic tracking-tighter">{offer.price} F</span>
        </div>
      </div>

      {/* ITINÉRAIRE */}
      <div className="space-y-4 mb-8">
        <div className="relative pl-5 border-l border-dashed border-orange-btn/30">
          <div className="absolute -left-[4px] top-0 w-2 h-2 rounded-full bg-orange-btn" />
          <p className="text-[8px] font-black uppercase opacity-30 tracking-widest mb-0.5">De</p>
          <p className="text-xs font-bold truncate leading-tight">{offer.startPoint}</p>
        </div>
        <div className="relative pl-5">
          <div className="absolute -left-[4px] top-0 w-2 h-2 rounded-full bg-foreground" />
          <p className="text-[8px] font-black uppercase opacity-30 tracking-widest mb-0.5">À</p>
          <p className="text-xs font-bold truncate leading-tight">{offer.endPoint}</p>
        </div>
      </div>
    </div>

    <Link 
      href={`/driver/offers/${offer.id}`} 
      className="w-full py-4 bg-foreground text-background rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-center hover:bg-orange-btn hover:text-white transition-all shadow-lg"
    >
      Détails
    </Link>
  </motion.div>
);