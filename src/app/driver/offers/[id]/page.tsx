/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useState, useEffect, use } from 'react';
import { rideService } from '@/lib/rideService';
import { api } from '@/lib/api-client';
import { 
  ArrowLeft, MapPin, Navigation, User, Star, 
  Loader2, CheckCircle, Phone, AlertCircle, 
  ChevronRight, Clock, Check
} from 'lucide-react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';

const MapView = dynamic(() => import('@/components/home/MapView'), { 
  ssr: false,
  loading: () => <div className="h-full w-full bg-foreground/5 animate-pulse flex items-center justify-center font-black uppercase text-[10px] opacity-20">Initialisation Navigoo...</div>
});

export default function OfferDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params); // 'id' ici est l'ID de l'OFFRE
  const router = useRouter();
  
  const [offer, setOffer] = useState<any>(null);
  const [me, setMe] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const stored = localStorage.getItem('user');
        if (stored) setMe(JSON.parse(stored));

        const data = await rideService.getOfferById(id);
        setOffer(data);

        // Si la course existe déjà pour cette offre, on récupère l'ID de la course pour rediriger
        if (data.state === 'VALIDATED') {
          const ride = await rideService.getRideByOffer(id);
          router.push(`/driver/ride/${ride.id}`);
        }
      } catch (e) {
        console.error("Erreur chargement offre", e);
      } finally {
        setLoading(false);
      }
    };
    init();

    const interval = setInterval(async () => {
      try {
        const updated = await rideService.getOfferById(id);
        setOffer(updated);
        if (updated.state === 'VALIDATED') {
          const ride = await rideService.getRideByOffer(id);
          router.push(`/driver/ride/${ride.id}`);
        }
      } catch (e) {}
    }, 4000);

    return () => clearInterval(interval);
  }, [id, router]);

  const handleApply = async () => {
    setActionLoading(true);
    try {
      await rideService.applyToOffer(id);
      const updated = await rideService.getOfferById(id);
      setOffer(updated);
    } catch (e: any) {
      alert(e.response?.data?.message || "Erreur lors de la postulation.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleFinalAccept = async () => {
    setActionLoading(true);
    try {
      const profile = await api.get('/api/v1/users/me');
      // driverAccepts renvoie un objet RideResponse
      const rideRes = await rideService.driverAccepts(id, profile.data.id);
      
      // CRUCIAL : On redirige vers l'ID de la COURSE (rideRes.id), pas l'offre !
      router.push(`/driver/ride/${rideRes.id}`);
    } catch (e: any) {
      alert("Erreur lors de la validation finale.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCopyPhone = () => {
    if (offer?.passengerPhone) {
      navigator.clipboard.writeText(offer.passengerPhone);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center gap-4">
      <Loader2 className="animate-spin text-orange-btn" size={40} />
      <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Analyse du trajet...</p>
    </div>
  );

  if (!offer) return (
    <div className="h-screen flex flex-col items-center justify-center p-10 text-center">
       <AlertCircle size={48} className="text-red-500 mb-4" />
       <h1 className="text-2xl font-black">Offre introuvable</h1>
       <p className="opacity-50 mb-8">Cette offre n&apos;existe plus ou a été annulée.</p>
       <Link href="/driver/dashboard" className="bg-foreground text-background px-8 py-4 rounded-2xl font-black uppercase text-xs">Retour au radar</Link>
    </div>
  );

  const hasApplied = offer.bids?.some((bid: any) => bid.driverId === me?.id) || false;
  const isSelected = offer.state === 'DRIVER_SELECTED' && offer.selectedDriverId === me?.id;

  return (
    <div className="h-screen flex flex-col lg:flex-row text-foreground overflow-hidden">
      
      <div className="w-full lg:w-[450px] bg-background z-20 flex flex-col shadow-2xl border-r border-foreground/5">
        <div className="p-6 lg:p-10 overflow-y-auto no-scrollbar flex-1 space-y-10">
          
          <Link href="/driver/dashboard" className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest opacity-40 hover:opacity-100 transition-opacity">
            <ArrowLeft size={16} /> Retour au radar
          </Link>

          <header>
             <div className="flex justify-between items-start">
                <span className="bg-orange-btn/10 text-orange-btn px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">Opportunité</span>
                <div className="flex items-center gap-2 bg-foreground/5 px-3 py-1 rounded-xl">
                  <Clock size={14} className="text-orange-btn" />
                  <span className="text-[10px] font-black">{offer.departureTime}</span>
                </div>
             </div>
             <h1 className="text-6xl font-black italic tracking-tighter mt-6">{offer.price} <span className="text-xl not-italic opacity-30 font-bold ml-1">F</span></h1>
          </header>

          <div className="space-y-8">
             <div className="flex gap-5">
                <div className="flex flex-col items-center py-1">
                   <div className="w-3 h-3 rounded-full border-2 border-orange-btn bg-background" />
                   <div className="w-[2px] flex-1 bg-gradient-to-b from-orange-btn to-foreground/20 my-1 border-dashed" />
                   <div className="w-3 h-3 rounded-full bg-foreground" />
                </div>
                <div className="space-y-8 flex-1">
                   <div>
                      <p className="text-[9px] font-black uppercase opacity-30 tracking-[0.2em] mb-1">Point de départ</p>
                      <p className="font-bold text-sm leading-tight">{offer.startPoint}</p>
                   </div>
                   <div>
                      <p className="text-[9px] font-black uppercase opacity-30 tracking-[0.2em] mb-1">Arrivée prévue</p>
                      <p className="font-bold text-sm leading-tight">{offer.endPoint}</p>
                   </div>
                </div>
             </div>
          </div>

          <div className="pt-4">
            <AnimatePresence mode="wait">
              {isSelected ? (
                <motion.div key="selected" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="space-y-4">
                  <div className="bg-orange-btn p-6 rounded-[32px] text-white shadow-xl shadow-orange-btn/30 text-center animate-pulse">
                     <CheckCircle size={32} className="mx-auto mb-3" />
                     <p className="font-black uppercase text-xs tracking-widest">Le client vous a choisi !</p>
                  </div>
                  <button 
                    onClick={handleFinalAccept}
                    disabled={actionLoading}
                    className="w-full py-6 bg-foreground text-background rounded-[24px] font-black uppercase tracking-[0.2em] shadow-2xl hover:bg-orange-btn hover:text-white transition-all flex items-center justify-center gap-3"
                  >
                    {actionLoading ? <Loader2 className="animate-spin" /> : "Confirmer la course"}
                  </button>
                </motion.div>
              ) : hasApplied ? (
                <motion.div key="waiting" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-8 border-2 border-dashed border-foreground/10 rounded-[32px] text-center">
                   <Loader2 className="animate-spin mx-auto text-orange-btn mb-4" />
                   <p className="font-black uppercase text-[10px] tracking-widest opacity-40">En attente de sélection...</p>
                </motion.div>
              ) : (
                <motion.button 
                  key="apply"
                  whileHover={{ scale: 1.02 }}
                  onClick={handleApply}
                  disabled={actionLoading}
                  className="w-full py-6 bg-orange-btn text-white rounded-[24px] font-black uppercase tracking-[0.2em] shadow-xl shadow-orange-btn/20 flex items-center justify-center gap-3"
                >
                  {actionLoading ? <Loader2 className="animate-spin" /> : <>Je suis intéressé <ChevronRight size={20} /></>}
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>

        {isSelected && (
           <div className="p-6 border-t border-foreground/5 bg-foreground/5">
              <div className="flex items-center justify-between">
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-btn text-white rounded-full flex items-center justify-center font-black italic">
                      {offer.passengerName?.[0] || 'P'}
                    </div>
                    <div>
                       <p className="text-[10px] font-black uppercase opacity-40">Contact Passager</p>
                       <p className="text-sm font-bold">{offer.passengerPhone}</p>
                    </div>
                 </div>
                 <button 
                    onClick={handleCopyPhone}
                    className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all ${copied ? 'bg-green-500 scale-110' : 'bg-green-600 hover:rotate-12'} text-white`}
                 >
                    {copied ? <Check size={20} /> : <Phone size={20} />}
                 </button>
              </div>
           </div>
        )}
      </div>

      <div className="flex-1 relative h-[300px] lg:h-full z-0">
        <MapView 
          pickup={{ 
            lat: offer.startLat || 4.0508, 
            lon: offer.startLon || 9.7085, 
            name: offer.startPoint 
          }} 
          destination={{ 
            lat: offer.endLat || 4.0612, 
            lon: offer.endLon || 9.7150, 
            name: offer.endPoint 
          }} 
        />
      </div>
    </div>
  );
}