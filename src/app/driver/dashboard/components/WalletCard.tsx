"use client"
import React from 'react';
import Link from 'next/link';
import { Wallet as WalletIcon, ChevronRight, Zap } from 'lucide-react';

export const WalletCard = ({ balance }: { balance: number }) => (
  <Link href="/driver/wallet" className="group block h-full">
    <div className="h-full p-8 border-none bg-[#1B263B] text-white shadow-2xl rounded-[40px] flex flex-col justify-between relative overflow-hidden transition-all hover:scale-[1.02] hover:-rotate-1 duration-500 border border-white/5">
       
       {/* Décoration Icône de fond */}
       <div className="absolute top-0 right-0 p-8 text-orange-btn opacity-10 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-700">
          <Zap size={140} fill="currentColor" />
       </div>
       
       {/* Header de la carte */}
       <div className="flex justify-between items-start relative z-10">
          <div className="w-12 h-9 bg-gradient-to-br from-orange-btn to-yellow-500 rounded-lg flex items-center justify-center overflow-hidden shadow-inner">
             <div className="w-full h-[2px] bg-black/10"></div>
          </div>
          <div className="text-right">
             <p className="text-[9px] font-black uppercase tracking-[0.2em] text-white/50">RidnGo Pay</p>
             <p className="text-[10px] font-bold italic text-orange-btn">Premium Member</p>
          </div>
       </div>

       {/* Solde principal */}
       <div className="relative z-10 mt-10">
          <p className="text-[10px] font-black uppercase tracking-widest text-white/60 mb-2">Solde disponible</p>
          <div className="flex items-baseline gap-2">
            <p className="text-4xl md:text-5xl font-black italic tracking-tighter">
              {balance?.toLocaleString() || 0}
            </p>
            <span className="text-sm font-black text-orange-btn uppercase">FCFA</span>
          </div>
       </div>

       {/* Footer de la carte */}
       <div className="mt-10 flex justify-between items-center relative z-10">
          <div className="space-y-1">
            <p className="text-[10px] font-mono tracking-[0.3em] text-white/40">**** **** **** 2026</p>
            <p className="text-[8px] font-black uppercase text-white/20 tracking-tighter">Yowyob Inc. Digital Wallet</p>
          </div>
          
          <div className="bg-orange-btn hover:bg-white hover:text-orange-btn text-white px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl transition-all active:scale-95 flex items-center gap-2">
            Retirer <ChevronRight size={14} />
          </div>
       </div>

       {/* Effet de brillance/reflet interne */}
       <div className="absolute -top-24 -left-24 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none" />
    </div>
  </Link>
);