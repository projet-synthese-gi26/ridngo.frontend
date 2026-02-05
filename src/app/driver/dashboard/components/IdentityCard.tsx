/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React from 'react';
import { Radar, Power, ShieldCheck, Star, CheckCircle2, Zap, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const IdentityCard = ({ user, driver, vehicle, toggleStatus }: any) => {
  const isOnline = driver?.isOnline;

  return (
    <div className="lg:col-span-2 relative group h-full">
      {/* Aura lumineuse dynamique en arrière-plan */}
      <div className={`absolute -inset-1 rounded-[42px] blur-2xl opacity-20 transition-all duration-1000 ${
        isOnline ? 'bg-orange-btn scale-110' : 'bg-red-500 scale-100'
      }`} />

      <div className="relative glass h-full p-6 md:p-10 border-none flex flex-col md:flex-row items-center gap-10 bg-background/60 shadow-2xl rounded-[40px] overflow-hidden">
        
        {/* Décoration Radar en filigrane */}
        <div className="absolute -right-10 -top-10 p-8 opacity-[0.05] pointer-events-none rotate-12">
           <Radar size={250} className={isOnline ? 'animate-spin' : ''} style={{ animationDuration: '10s' }} />
        </div>

        {/* SECTION GAUCHE : AVATAR & STATUS SWITCH */}
        <div className="relative z-10">
          <div className="relative group/avatar">
            {/* Anneau de statut pulsant */}
            <AnimatePresence>
              {isOnline && (
                <motion.div 
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1.2, opacity: 1 }}
                  exit={{ scale: 1.5, opacity: 0 }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="absolute inset-0 rounded-[40px] border-2 border-orange-btn"
                />
              )}
            </AnimatePresence>

            <div className="w-32 h-32 rounded-[38px] bg-foreground/5 p-1 relative z-10 transition-transform duration-500 group-hover/avatar:scale-105">
              <div className="w-full h-full rounded-[35px] overflow-hidden bg-orange-btn flex items-center justify-center border-4 border-background italic shadow-inner">
                {user?.photoUri ? (
                  <img src={user.photoUri} className="w-full h-full object-cover" alt="Profile" />
                ) : (
                  <span className="text-5xl font-black text-white">{user?.name?.[0]}</span>
                )}
              </div>
            </div>

            {/* Badge de statut flottant */}
            <motion.div 
              initial={false}
              animate={{ backgroundColor: isOnline ? '#22c55e' : '#ef4444' }}
              className="absolute -bottom-2 -right-2 w-12 h-12 rounded-2xl flex items-center justify-center shadow-2xl border-4 border-background z-20 text-white"
            >
               <Power size={20} className={isOnline ? 'animate-pulse' : ''} />
            </motion.div>
          </div>
        </div>

        {/* SECTION CENTRALE : INFOS & BADGES */}
        <div className="flex-1 text-center md:text-left space-y-6 relative z-10">
          <div>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-2">
              <h1 className="text-3xl md:text-4xl font-black tracking-tighter text-foreground italic">
                {user?.name?.split(' ')[0]} <span className="text-orange-btn">{user?.name?.split(' ')[1]}</span>
              </h1>
              {driver?.isSyndicated && (
                <div className="flex items-center gap-1.5 bg-blue-500/10 text-blue-500 px-3 py-1 rounded-full border border-blue-500/20">
                  <ShieldCheck size={14} className="fill-blue-500/20" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Syndiqué</span>
                </div>
              )}
            </div>
            <p className="text-[11px] font-black uppercase tracking-[0.3em] opacity-40">
               Membre Gold • {driver?.licenseNumber || 'ID-VÉRIFIÉ'}
            </p>
          </div>

          {/* GRILLE DE MINI-STATS FOURNIE */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-foreground/5 p-3 rounded-2xl border border-foreground/5 flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-orange-btn/10 flex items-center justify-center text-orange-btn">
                <Star size={16} className="fill-orange-btn" />
              </div>
              <div>
                <p className="text-[9px] font-black uppercase opacity-40">Note</p>
                <p className="text-sm font-black">{driver?.rating?.toFixed(1) || '5.0'}</p>
              </div>
            </div>

            <div className="bg-foreground/5 p-3 rounded-2xl border border-foreground/5 flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-green-500/10 flex items-center justify-center text-green-500">
                <CheckCircle2 size={16} />
              </div>
              <div>
                <p className="text-[9px] font-black uppercase opacity-40">Avis</p>
                <p className="text-sm font-black">{driver?.totalReviewsCount || 0}</p>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION DROITE : ACTION PRINCIPALE */}
        <div className="w-full md:w-auto relative z-10">
           <button 
              onClick={toggleStatus} 
              className={`w-full md:w-auto group relative px-10 py-6 rounded-[28px] font-black text-xs uppercase tracking-[0.2em] transition-all shadow-2xl active:scale-95 overflow-hidden ${
                isOnline 
                ? 'bg-foreground text-background hover:bg-red-500 hover:text-white' 
                : 'bg-orange-btn text-white shadow-orange-btn/30 hover:shadow-orange-btn/50 hover:-translate-y-1'
              }`}
           >
              <span className="relative z-10 flex items-center justify-center gap-3">
                {isOnline ? (
                  <>DÉCONNEXION <ShieldAlert size={18}/> </>
                ) : (
                  <>PRENDRE SERVICE <Zap size={18} className="fill-white" /> </>
                )}
              </span>
              
              {/* Effet de brillance au hover */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
           </button>
        </div>

      </div>
    </div>
  );
};