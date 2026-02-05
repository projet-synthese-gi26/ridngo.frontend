/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useState, useEffect, useMemo } from 'react';
import { rideService } from '@/lib/rideService';
import { driverService } from '@/lib/driverService';
import { Loader2, ArrowUp, Clock, Radar } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import api from '@/lib/api-client';

import { OfferCard } from './components/OfferCard';
import { LocationFilterModal } from './components/LocationFilterModal';
import { Pagination } from './components/Pagination';
import { ActivityBanner } from './components/ActivityBanner';
import { IdentityCard } from './components/IdentityCard';
import { WalletCard } from './components/WalletCard';
import { SecondaryNav } from './components/SecondaryNav';
import { RadarControls } from './components/RadarControls';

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

  useEffect(() => { loadData(); }, []);

  useEffect(() => {
    let interval: any;
    if (fullProfile?.driver?.isOnline) {
      interval = setInterval(() => { fetchOffers(); }, 5000);
    }
    return () => clearInterval(interval);
  }, [fullProfile?.driver?.isOnline]);

  useEffect(() => {
    let geoInterval: any;
    if (fullProfile?.driver?.isOnline) {
      geoInterval = setInterval(() => {
        if ("geolocation" in navigator) {
          navigator.geolocation.getCurrentPosition(
            (pos) => { rideService.updateLocation(pos.coords.latitude, pos.coords.longitude); },
            (err) => console.warn("Erreur GPS:", err),
            { enableHighAccuracy: true }
          );
        }
      }, 1900);
    }
    return () => { if (geoInterval) clearInterval(geoInterval); };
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
      if (profileRes.data.driver?.isOnline) fetchOffers();
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const fetchOffers = async () => {
    try {
      const data = await rideService.getAvailableOffers(0, 100); 
      const unique = Array.from(new Map(data.map(item => [item.id, item])).values());
      setOffers(unique);
    } catch (e) { console.error(e); }
  };

  const toggleStatus = async () => {
    const isOnline = fullProfile?.driver?.isOnline;
    const newStatus = !isOnline;
    try {
      await driverService.toggleOnlineStatus(newStatus);
      setFullProfile({ ...fullProfile, driver: { ...fullProfile.driver, isOnline: newStatus } });
      if (newStatus) fetchOffers(); else setOffers([]);
    } catch (e) { alert("Erreur de statut"); }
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
    <div className="h-screen flex flex-col items-center justify-center gap-4">
      <Loader2 className="animate-spin text-orange-btn" size={40} />
      <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Synchronisation...</p>
    </div>
  );

  return (
    <div className="min-h-screen p-4 md:p-8 space-y-8 pb-24 font-sans text-foreground">
      
      <AnimatePresence>
        {currentRide && <ActivityBanner currentRide={currentRide} />}
      </AnimatePresence>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        <IdentityCard 
          user={fullProfile?.user} 
          driver={fullProfile?.driver} 
          vehicle={fullProfile?.vehicle} 
          toggleStatus={toggleStatus} 
        />
        <WalletCard balance={fullProfile?.wallet?.balance} />
      </div>

      <SecondaryNav vehicle={fullProfile?.vehicle} driver={fullProfile?.driver} />

      <div className="max-w-6xl mx-auto space-y-8">
        <RadarControls 
          isOnline={fullProfile?.driver?.isOnline}
          filteredCount={filteredOffers.length}
          sortBy={sortBy}
          togglePriceSort={togglePriceSort}
          setModalType={setModalType}
          depFilter={depFilter}
          arrFilter={arrFilter}
          resetFilters={() => {setDepFilter(null); setArrFilter(null); setCurrentPage(0);}}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {!fullProfile?.driver?.isOnline ? (
             <div className="col-span-full py-32 text-center opacity-20 flex flex-col items-center gap-4">
                <Radar size={100} strokeWidth={1} />
                <p className="font-black uppercase tracking-[0.4em] text-xl">Radar Désactivé</p>
             </div>
          ) : paginatedOffers.length === 0 ? (
             <div className="col-span-full py-32 text-center opacity-30 italic">
                <Clock size={32} className="mx-auto mb-4"/> Aucune demande disponible.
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

      <button onClick={scrollToTop} className="fixed bottom-8 right-8 w-14 h-14 bg-foreground text-background rounded-2xl shadow-2xl flex items-center justify-center hover:bg-orange-btn hover:text-white transition-all z-50">
         <ArrowUp size={28} />
      </button>

      <LocationFilterModal isOpen={modalType === 'departure'} onClose={() => setModalType(null)} locations={uniqueDeps} onSelect={(loc: string) => { setDepFilter(loc); setCurrentPage(0); }} title="Filtrer par départ" />
      <LocationFilterModal isOpen={modalType === 'arrival'} onClose={() => setModalType(null)} locations={uniqueArrs} onSelect={(loc: string) => { setArrFilter(loc); setCurrentPage(0); }} title="Filtrer par destination" />

      <style jsx>{`
        .btn-filter { display: flex; align-items: center; gap: 0.6rem; padding: 0.75rem 1.25rem; border-radius: 1.25rem; font-size: 10px; font-weight: 900; text-transform: uppercase; background: rgba(128, 128, 128, 0.1); opacity: 0.7; transition: all 0.2s; border: 1px solid transparent; color: var(--foreground); }
        .btn-filter.active { background: #FF8C00; color: white; opacity: 1; box-shadow: 0 8px 20px rgba(255,140,0,0.25); }
      `}</style>
    </div>
  );
}