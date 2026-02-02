/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { rideService } from '@/lib/rideService';
import { api } from '@/lib/api-client';
import { AnimatePresence } from 'framer-motion';
import { Loader2, History } from 'lucide-react';
import Link from 'next/link';

import { RideSearch } from './components/RideSearch';
import { RidePriceSetting } from './components/RidePriceSetting';
import { RideWaiting } from './components/RideWaiting';
import { RideActive } from './components/RideActive';

const MapView = dynamic(() => import('@/components/home/MapView'), { ssr: false });

export default function RidePage() {
  const [step, setStep] = useState<'search'|'price'|'waiting'|'active'|'loading'>('loading');
  const [pickup, setPickup] = useState<any>(null);
  const [dest, setDest] = useState<any>(null);
  const [price, setPrice] = useState(500);
  const [offer, setOffer] = useState<any>(null);
  const [ride, setRide] = useState<any>(null);
  const [tracking, setTracking] = useState<any>(null);

  useEffect(() => {
    const init = async () => {
      const currentRide = await rideService.getCurrentPassengerRide();
      if (currentRide) {
        setRide(currentRide);
        setStep('active');
        return;
      }

      const savedOfferId = localStorage.getItem('activeOfferId');
      if (savedOfferId) {
        try {
          const offerData = await rideService.getOfferBids(savedOfferId);
          if (offerData.state === 'CANCELLED') {
            localStorage.removeItem('activeOfferId');
            setStep('search');
          } else if (offerData.state === 'VALIDATED') {
            const rideData = await rideService.getRideByOffer(offerData.id);
            setRide(rideData);
            setStep('active');
          } else {
            setOffer(offerData);
            setStep('waiting');
          }
        } catch (e) { setStep('search'); }
      } else {
        setStep('search');
      }
    };
    init();
  }, []);

  useEffect(() => {
    let interval: any;
    
    // Polling pendant le Handshake
    if (step === 'waiting' && offer) {
      interval = setInterval(async () => {
        const updated = await rideService.getOfferBids(offer.id);
        setOffer(updated);
        if (updated.state === 'VALIDATED') {
          const rideData = await rideService.getRideByOffer(offer.id);
          setRide(rideData);
          setStep('active');
          localStorage.removeItem('activeOfferId');
        }
      }, 3500);
    }

    // Polling pendant la course (GPS + État Trip)
    if (step === 'active' && ride) {
      interval = setInterval(async () => {
        try {
          const [t, r] = await Promise.all([
            rideService.getTrackingInfo(ride.id),
            api.get(`/api/v1/trips/${ride.id}`) // Surveiller le changement d'état (COMPLETED)
          ]);
          setTracking(t);
          setRide(r.data); // Mise à jour cruciale de l'état
        } catch (e) {}
      }, 4000);
    }
    return () => clearInterval(interval);
  }, [step, offer, ride]);

  const handleEstimate = async () => {
    const res = await rideService.estimateFare(pickup.name, dest.name);
    setPrice(Math.round(res.prix_moyen / 50) * 50);
    setStep('price');
  };

  if (step === 'loading') return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-orange-btn" size={40} /></div>;

  return (
    <div className="h-screen flex flex-col lg:flex-row bg-background overflow-hidden">
      <div className="w-full lg:w-[450px] bg-background shadow-2xl z-20 flex flex-col border-r border-foreground/5 overflow-y-auto no-scrollbar">
        
        {/* BOUTON HISTORIQUE (Visible uniquement au début) */}
        {step === 'search' && (
          <div className="p-6 pb-0 flex justify-end">
            <Link href="/ride/history" className="flex items-center gap-2 px-4 py-2 bg-foreground/5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-orange-btn hover:text-white transition-all">
              <History size={14} /> Historique
            </Link>
          </div>
        )}

        <div className="p-6 lg:p-10 flex-1">
          <AnimatePresence mode="wait">
            {step === 'search' && <RideSearch pickup={pickup} setPickup={setPickup} dest={dest} setDest={setDest} onEstimate={handleEstimate} />}
            {step === 'price' && <RidePriceSetting price={price} setPrice={setPrice} onBack={() => setStep('search')} onPublish={async () => {
                const data = await rideService.createOffer(pickup.name, dest.name, price);
                setOffer(data);
                localStorage.setItem('activeOfferId', data.id);
                setStep('waiting');
            }} />}
            {step === 'waiting' && <RideWaiting offer={offer} onSelectDriver={(id) => rideService.selectDriver(offer.id, id)} />}
            {step === 'active' && <RideActive ride={ride} tracking={tracking} />}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex-1 relative z-0">
        <MapView 
          pickup={pickup || (ride ? { lat: 4.05, lon: 9.70 } : undefined)}
          destination={dest || (ride ? { lat: 4.06, lon: 9.71 } : undefined)}
          partnerPos={tracking ? { lat: tracking.latitude, lon: tracking.longitude } : undefined}
        />
      </div>
    </div>
  );
}