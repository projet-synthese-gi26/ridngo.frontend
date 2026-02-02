/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useState, useEffect, useMemo } from 'react';
import { rideService } from '@/lib/rideService';
import { driverService } from '@/lib/driverService';
import { 
  Radar, Car, Loader2, Power, 
  ArrowUp, ArrowDown, Wallet as WalletIcon, X, MapPin, Filter, ArrowUpDown, Calendar, 
  ChevronRight, History, PlayCircle, Clock, ShieldAlert, CheckCircle2,
  Navigation, Star, ShieldCheck, User
} from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

import { OfferCard } from './components/OfferCard';
import { LocationFilterModal } from './components/LocationFilterModal';
import { Pagination } from './components/Pagination';
import api from '@/lib/api-client';

const ITEMS_PER_PAGE = 15;
type SortMode = 'recent' | 'price_desc' | 'price_asc';

export default function DriverDashboard() {
  const [fullProfile, setFullProfile] = useState<any>(null);
  const [offers, setOffers] = useState<any[]>([]);
  const [currentRide, setCurrentRide] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const [currentPage, setCurrentPage] = useState(0);
  const [sortBy, setSortBy] = useState<SortMode>('recent');
  const [modalType, setModalType] = useState<'departure' | 'arrival' | null>(null);
  const [depFilter, setDepFilter] = useState<string | null>(null);
  const [arrFilter, setArrFilter] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  // --- POLLING DES OFFRES ---
  useEffect(() => {
    let interval: any;
    if (fullProfile?.driver?.isOnline) {
      interval = setInterval(() => {
        fetchOffers();
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [fullProfile?.driver?.isOnline]);

  const loadData = async () => {
    try {
      const [profileRes, activeRide] = await Promise.all([
        api.get('/api/v1/users/me/driver-profile'),
        rideService.getCurrentRide().catch(() => null)
      ]);
      
      setFullProfile(profileRes.data);

      const rideData = Array.isArray(activeRide) ? activeRide[0] : activeRide;
      setCurrentRide(rideData);

      if (profileRes.data.driver?.isOnline) {
        fetchOffers();
      }
    } catch (e) {
      console.error("Erreur chargement profil driver:", e);
    } finally {
      setLoading(false);
    }
  };

  const fetchOffers = async () => {
    try {
      const data = await rideService.getAvailableOffers(0, 100); 
      const unique = Array.from(new Map(data.map(item => [item.id, item])).values());
      setOffers(unique);
    } catch (e) { console.error("Erreur polling offres:", e); }
  };

  const toggleStatus = async () => {
    const isOnline = fullProfile?.driver?.isOnline;
    const newStatus = !isOnline;
    try {
      await driverService.toggleOnlineStatus(newStatus);
      setFullProfile({
        ...fullProfile,
        driver: { ...fullProfile.driver, isOnline: newStatus }
      });
      if (newStatus) fetchOffers(); else setOffers([]);
    } catch (e) { alert("Erreur lors du changement de statut"); }
  };

  const uniqueDeps = useMemo(() => Array.from(new Set(offers.map(o => o.startPoint))), [offers]);
  const uniqueArrs = useMemo(() => Array.from(new Set(offers.map(o => o.endPoint))), [offers]);

  const filteredOffers = useMemo(() => {
    let list = [...offers];
    if (depFilter) list = list.filter(o => o.startPoint === depFilter);
    if (arrFilter) list = list.filter(o => o.endPoint === arrFilter);
    if (sortBy === 'price_desc') list.sort((a, b) => b.price - a.price);
    if (sortBy === 'price_asc') list.sort((a, b) => a.price - b.price);
    return list;
  }, [offers, depFilter, arrFilter, sortBy]);

  const paginatedOffers = useMemo(() => {
    const start = currentPage * ITEMS_PER_PAGE;
    return filteredOffers.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredOffers, currentPage]);

  const totalPages = Math.ceil(filteredOffers.length / ITEMS_PER_PAGE);
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const togglePriceSort = () => {
    if (sortBy === 'price_desc') setSortBy('price_asc');
    else if (sortBy === 'price_asc') setSortBy('recent');
    else setSortBy('price_desc');
    setCurrentPage(0);
  };

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-background gap-4">
      <Loader2 className="animate-spin text-orange-btn" size={40} />
      <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Synchronisation...</p>
    </div>
  );

  const driver = fullProfile?.driver;
  const user = fullProfile?.user;
  const wallet = fullProfile?.wallet;
  const vehicle = fullProfile?.vehicle;

  return (
    <div className="min-h-screen bg-background p-4 md:p-8 space-y-8 pb-24 font-sans text-foreground">
      
      {/* 1. BANDEAU D'ACTIVITÉ */}
      <AnimatePresence>
        {currentRide && (
          <motion.div 
            initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            className="max-w-6xl mx-auto bg-orange-btn p-6 rounded-[32px] text-white shadow-xl flex items-center justify-between group overflow-hidden relative"
          >
            <div className="flex items-center gap-5 relative z-10">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center animate-pulse">
                 <Navigation size={28} />
              </div>
              <div>
                <p className="font-black uppercase text-[10px] tracking-widest opacity-80">Course Active</p>
                <p className="text-sm font-black italic">
                   {currentRide.state === 'CREATED' ? "Client en attente de prise en charge" : "Trajet en cours"}
                </p>
              </div>
            </div>
            <Link 
              href={`/driver/ride/${currentRide.id}`}
              className="bg-white text-orange-btn px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-all relative z-10 shadow-lg"
            >
              Suivre le trajet →
            </Link>
            <div className="absolute right-[-20px] top-[-20px] opacity-10 rotate-12"><Car size={150} /></div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. CARTE D'IDENTITÉ ET STATUT (ENRICHIE) */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass p-6 md:p-8 border-none flex flex-col md:flex-row items-center gap-8 bg-background shadow-2xl rounded-[40px] relative overflow-hidden">
          
          <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
             <Radar size={180} />
          </div>

          {/* Photo & Badge Statut */}
          <div className="relative">
            <div className="w-24 h-24 rounded-[32px] bg-orange-btn flex items-center justify-center text-white text-4xl font-black shadow-2xl overflow-hidden border-4 border-background italic">
              {user?.photoUri ? <img src={user.photoUri} className="w-full h-full object-cover" alt="" /> : user?.name?.[0]}
            </div>
            <div className={`absolute -bottom-2 -right-2 w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg border-4 border-background ${driver?.isOnline ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
               <Power size={18} />
            </div>
          </div>

          {/* Infos Chauffeur */}
          <div className="flex-1 text-center md:text-left space-y-4">
            <div>
              <h1 className="text-2xl font-black tracking-tight flex items-center justify-center md:justify-start gap-2">
                {user?.name}
                {driver?.isSyndicated && <ShieldCheck size={20} className="text-blue-500" />}
              </h1>
              {/* <p className="text-[10px] font-bold uppercase opacity-40 tracking-widest">
                ID Chauffeur: {driver?.licenseNumber || '---'}
              </p> */}
            </div>

            {/* Badges de performance et véhicule */}
            <div className="flex flex-wrap justify-center md:justify-start gap-3">
              <div className="flex items-center gap-2 bg-orange-btn/10 px-3 py-1.5 rounded-xl border border-orange-btn/5">
                <Star size={14} className="fill-orange-btn text-orange-btn" />
                <span className="text-xs font-black text-orange-btn">{driver?.rating?.toFixed(1) || '0.0'}</span>
              </div>
              <div className="flex items-center gap-2 bg-foreground/5 px-3 py-1.5 rounded-xl">
                <CheckCircle2 size={14} className="text-green-500" />
                <span className="text-[10px] font-black uppercase tracking-tighter">{driver?.totalReviewsCount || 0} avis</span>
              </div>
              {vehicle && (
                <div className="flex items-center gap-2 bg-foreground/5 px-3 py-1.5 rounded-xl border border-foreground/5">
                  <Car size={14} className="opacity-40" />
                  <span className="text-[10px] font-black uppercase tracking-tighter">{vehicle.brand} • {vehicle.registrationNumber}</span>
                </div>
              )}
            </div>
          </div>

          {/* Bouton On/Off */}
          <div className="w-full md:w-auto">
             <button 
                onClick={toggleStatus} 
                className={`w-full md:w-auto px-8 py-5 rounded-3xl font-black text-[10px] uppercase tracking-widest transition-all shadow-xl active:scale-95 ${
                  driver?.isOnline 
                  ? 'bg-foreground text-background hover:bg-red-500 hover:text-white' 
                  : 'bg-orange-btn text-white shadow-xl shadow-orange-btn/20 hover:scale-[1.02]'
                }`}
             >
                {driver?.isOnline ? "Quitter le radar" : "Prendre le service"}
             </button>
          </div>
        </div>

        {/* WALLET CARD */}
        <Link href="/driver/wallet" className="glass p-8 border-none bg-orange-btn text-white shadow-2xl shadow-orange-btn/30 rounded-[40px] flex flex-col justify-between group relative overflow-hidden">
           <div className="flex justify-between items-start relative z-10">
              <WalletIcon size={24} />
              <div className="p-2 bg-white/20 rounded-lg group-hover:bg-white/40 transition-colors"><ChevronRight size={16}/></div>
           </div>
           <div className="relative z-10">
              <p className="text-[10px] font-black uppercase opacity-70 mb-1">Solde disponible</p>
              <p className="text-4xl font-black italic tracking-tighter">{wallet?.balance?.toLocaleString() || 0} F</p>
           </div>
           <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/10 rounded-full blur-3xl" />
        </Link>
      </div>

      {/* 3. NAVIGATION SECONDAIRE */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
         <Link href="/driver/vehicle" className="flex items-center gap-5 py-6 px-8 glass border-none bg-background shadow-lg hover:text-orange-btn transition-all group rounded-[32px]">
            <div className="p-4 bg-foreground/5 rounded-2xl group-hover:bg-orange-btn/10 transition-colors">
               <Car size={24} className="group-hover:rotate-12 transition-transform" />
            </div>
            <div className="text-left">
                <span className="text-xs font-black uppercase tracking-widest block">Mon Véhicule</span>
                <p className="text-[10px] opacity-40 font-bold uppercase">{vehicle ? `${vehicle.brand} ${vehicle.registrationNumber}` : "Non configuré"}</p>
            </div>
         </Link>

         <Link href="/driver/history" className="flex items-center gap-5 py-6 px-8 glass border-none bg-background shadow-lg hover:text-orange-btn transition-all group rounded-[32px]">
            <div className="p-4 bg-foreground/5 rounded-2xl group-hover:bg-orange-btn/10 transition-colors">
               <History size={24} className="group-hover:-rotate-12 transition-transform" />
            </div>
            <div className="text-left">
                <span className="text-xs font-black uppercase tracking-widest block">Historique</span>
                <p className="text-[10px] opacity-40 font-bold uppercase tracking-tight">Revenus et trajets passés</p>
            </div>
         </Link>
      </div>

      {/* 4. ZONE RADAR AVEC FILTRES */}
      <div className="max-w-6xl mx-auto space-y-8">
        
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 px-2">
          <div className="flex flex-col gap-1">
             <h2 className="text-sm font-black uppercase flex items-center gap-2 tracking-tighter italic text-orange-btn"> 
               <Radar size={18} className={driver?.isOnline ? 'animate-spin' : ''} style={{ animationDuration: '4s' }} /> 
               Radar opportunités 
             </h2>
             <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest">{filteredOffers.length} demande(s) à proximité</p>
          </div>

          {driver?.isOnline && (
            <div className="flex flex-wrap items-center gap-3">
               <button onClick={togglePriceSort} className={`btn-filter ${sortBy.includes('price') ? 'active' : ''}`}>
                 {sortBy === 'price_asc' ? <ArrowUp size={14}/> : sortBy === 'price_desc' ? <ArrowDown size={14}/> : <Calendar size={14}/>}
                 {sortBy === 'price_asc' ? 'Prix Bas' : sortBy === 'price_desc' ? 'Prix Haut' : 'Récents'}
               </button>
               <button onClick={() => setModalType('departure')} className={`btn-filter ${depFilter ? 'active' : ''}`}>
                 <MapPin size={14}/> {depFilter || 'Départ'}
               </button>
               <button onClick={() => setModalType('arrival')} className={`btn-filter ${arrFilter ? 'active' : ''}`}>
                 <Filter size={14}/> {arrFilter || 'Destination'}
               </button>
               {(depFilter || arrFilter) && (
                 <button onClick={() => {setDepFilter(null); setArrFilter(null); setCurrentPage(0);}} className="p-3 bg-red-500 text-white rounded-2xl shadow-lg hover:scale-105 transition-all"><X size={16}/></button>
               )}
            </div>
          )}
        </div>

        {/* LISTE DES OFFRES (GRID) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {!driver?.isOnline ? (
             <div className="col-span-full py-32 text-center opacity-20 flex flex-col items-center gap-4">
                <Radar size={100} strokeWidth={1} />
                <p className="font-black uppercase tracking-[0.4em] text-xl text-foreground">Radar Désactivé</p>
                <p className="text-[10px] font-bold uppercase max-w-xs text-center">Prenez votre service pour voir les demandes de trajet autour de vous.</p>
             </div>
          ) : paginatedOffers.length === 0 ? (
             <div className="col-span-full py-32 text-center opacity-30 italic">
                <div className="w-16 h-16 bg-foreground/5 rounded-full flex items-center justify-center mx-auto mb-4"><Clock size={32}/></div>
                Aucune demande disponible avec ces critères.
             </div>
          ) : (
            <>
              {paginatedOffers.map(o => <OfferCard key={o.id} offer={o} />)}
              <div className="col-span-full">
                <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
              </div>
            </>
          )}
        </div>
      </div>

      {/* BOUTON FLOTTANT RETOUR HAUT */}
      <button onClick={scrollToTop} className="fixed bottom-8 right-8 w-14 h-14 bg-foreground text-background rounded-2xl shadow-2xl flex items-center justify-center hover:bg-orange-btn hover:text-white transition-all z-50">
         <ArrowUp size={28} />
      </button>

      <LocationFilterModal 
        isOpen={modalType === 'departure'} 
        onClose={() => setModalType(null)} 
        locations={uniqueDeps} 
        onSelect={(loc: string) => { setDepFilter(loc); setCurrentPage(0); }}
        title="Filtrer par départ"
      />
      <LocationFilterModal 
        isOpen={modalType === 'arrival'} 
        onClose={() => setModalType(null)} 
        locations={uniqueArrs} 
        onSelect={(loc: string) => { setArrFilter(loc); setCurrentPage(0); }}
        title="Filtrer par destination"
      />

      <style jsx>{`
        .btn-filter { display: flex; align-items: center; gap: 0.6rem; padding: 0.75rem 1.25rem; border-radius: 1.25rem; font-size: 10px; font-weight: 900; text-transform: uppercase; background: rgba(128, 128, 128, 0.1); opacity: 0.7; transition: all 0.2s; border: 1px solid transparent; color: var(--foreground); }
        .btn-filter.active { background: #FF8C00; color: white; opacity: 1; box-shadow: 0 8px 20px rgba(255,140,0,0.25); }
      `}</style>
    </div>
  );
}