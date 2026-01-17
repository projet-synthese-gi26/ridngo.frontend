/* eslint-disable react-hooks/set-state-in-effect */
/* ================================================
FILE: ./src/app/ride/page.tsx
================================================ */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';
import { rideService } from '@/lib/rideService';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar'; 
import { useTheme } from 'next-themes';

// Import des sous-composants
import { RideStepInputs } from '@/components/ride/RideStepInputs';
import { RideStepPrice } from '@/components/ride/RideStepPrice';
import { RideStepDrivers } from '@/components/ride/RideStepDrivers';
import { RideStepTracking } from '@/components/ride/RideStepTracking';
import { RideStepSuccess } from '@/components/ride/RideStepSuccess';

const MapView = dynamic(() => import('@/components/home/MapView'), { 
  ssr: false,
  loading: () => (
    <div className="h-full w-full bg-background animate-pulse flex flex-col items-center justify-center space-y-3">
      <Loader2 className="animate-spin text-orange-btn/20" size={40} />
    </div>
  )
});

export default function RidePage() {
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { theme, setTheme } = useTheme();

  // États du flux
  const [step, setStep] = useState(1);
  const [pickup, setPickup] = useState({ name: '', lat: '', lon: '' });
  const [destination, setDestination] = useState({ name: '', lat: '', lon: '' });
  const [price, setPrice] = useState(500);
  const [currentRide, setCurrentRide] = useState<any>(null);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem('user');
    if (stored) {
      setUser(JSON.parse(stored));
    } else {
      window.location.href = "/login";
    }
  }, []);

  // Polling
  useEffect(() => {
    if ((step === 3 || step === 4) && currentRide) {
      const interval = setInterval(() => {
        const updated = rideService.getRideById(currentRide.id);
        if (updated) {
          setCurrentRide(updated);
          if (step === 3 && updated.status === 'ACCEPTED') setStep(4);
          if (updated.status === 'COMPLETED' && step === 4) setStep(5);
        }
      }, 1500);
      return () => clearInterval(interval);
    }
  }, [step, currentRide]);

  // Handlers Logique
  const handleEstimate = () => {
    if (pickup.name && destination.name) {
      setStep(1.5);
      setTimeout(() => setStep(2), 1500);
    }
  };

  const handlePublish = async () => {
    const ride = await rideService.createRide(user?.id || 'guest', user?.name || 'Client', pickup.name, destination.name, price, pickup);
    setCurrentRide(ride);
    setStep(3);
  };

  const handleSelectDriver = async (driverId: string) => {
    await rideService.selectDriver(currentRide.id, driverId);
  };

  const handleFinishRide = async () => {
    await rideService.updateRideStatus(currentRide.id, 'COMPLETED');
    setStep(5);
  };

  const resetAll = () => {
    setCurrentRide(null);
    setStep(1);
    setPickup({ name: '', lat: '', lon: '' });
    setDestination({ name: '', lat: '', lon: '' });
    setPrice(500);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = "/";
  };

  if (!mounted) return null;

  return (
    <div className="h-screen flex flex-col bg-background text-foreground overflow-hidden">
      
      {/* NAVBAR */}
      <div className="relative z-50">
        <Navbar theme={theme} setTheme={setTheme} user={user} handleLogout={handleLogout} isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />
      </div>

      {/* LAYOUT PRINCIPAL */}
      <main className="flex-1 relative flex flex-col lg:flex-row overflow-hidden">
        
        {/* --- ZONE 1 : FORMULAIRE (Sidebar/Sheet) --- */}
        <div className={`
          order-2 lg:order-1 
          w-full lg:w-[450px] 
          bg-background/95 backdrop-blur-xl border-t border-foreground/10
          z-20 
          lg:h-full lg:border-r lg:border-t-0 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] lg:shadow-xl
          absolute bottom-0 
          h-auto max-h-[85vh] lg:relative lg:max-h-full
          rounded-t-[30px] lg:rounded-none
          flex flex-col
          transition-all duration-500 ease-in-out
        `}>
           <div className="p-6 pb-safe lg:p-8 flex flex-col h-full lg:justify-start">
              
              {/* Poignée Mobile */}
              <div className="w-12 h-1.5 bg-foreground/10 rounded-full mx-auto mb-6 lg:hidden shrink-0" />

              <AnimatePresence mode="wait">
                
                {step === 1 && (
                  <RideStepInputs 
                    key="step1"
                    pickup={pickup} setPickup={setPickup}
                    destination={destination} setDestination={setDestination}
                    onEstimate={handleEstimate}
                  />
                )}

                {step === 1.5 && (
                  <motion.div key="loading" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center py-10">
                    <Loader2 className="animate-spin text-orange-btn mb-4" size={48} />
                    <p className="font-black uppercase tracking-widest text-xs opacity-60">Calcul de l&apos;itinéraire...</p>
                  </motion.div>
                )}

                {step === 2 && (
                  <RideStepPrice 
                    key="price"
                    price={price} setPrice={setPrice}
                    onPublish={handlePublish}
                    onBack={() => setStep(1)}
                  />
                )}

                {step === 3 && (
                  <RideStepDrivers 
                    key="drivers"
                    price={price}
                    currentRide={currentRide}
                    onSelectDriver={handleSelectDriver}
                    onCancel={resetAll}
                  />
                )}

                {step === 4 && (
                  <RideStepTracking 
                    key="tracking"
                    onFinish={handleFinishRide}
                  />
                )}

                {step === 5 && (
                  <RideStepSuccess 
                    key="success"
                    price={price}
                    onReset={resetAll}
                  />
                )}

              </AnimatePresence>
           </div>
        </div>

        {/* --- ZONE 2 : CARTE --- */}
        <div className="order-1 lg:order-2 flex-1 relative h-full z-0">
           {/* La carte prend tout l'écran en background */}
           <div className="absolute inset-0 z-0 pb-[200px] lg:pb-0"> 
             {/* Le padding-bottom sur mobile (pb-[200px]) permet de centrer la route un peu plus haut pour ne pas être cachée par la sheet */}
             <MapView pickup={pickup} destination={destination} drivers={currentRide?.proposals || []} />
           </div>
        </div>

      </main>
    </div>
  );
}