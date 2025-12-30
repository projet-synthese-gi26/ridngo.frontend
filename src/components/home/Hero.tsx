/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { 
  MapPin, Navigation, CheckCircle2, Loader2, 
  Minus, Plus, Star, Map as MapIcon, Smartphone
} from 'lucide-react';
import { rideService } from '@/lib/rideService';
import { motion, AnimatePresence } from 'framer-motion';
import { LocationInput } from './LocationInput';

// Importation dynamique de la carte Leaflet (SSR: false obligatoire)
const MapView = dynamic(() => import('./MapView'), { 
  ssr: false,
  loading: () => (
    <div className="h-full w-full bg-foreground/5 animate-pulse flex flex-col items-center justify-center space-y-3 rounded-3xl">
      <Loader2 className="animate-spin text-orange-btn/20" size={40} />
      <p className="text-[10px] font-black uppercase tracking-widest opacity-20 text-foreground">Chargement de la carte...</p>
    </div>
  )
});

export const Hero = ({ t, theme }: { t: any, theme: string | undefined }) => {
  const [step, setStep] = useState(1); // 1: Search, 1.5: Loading, 2: Price, 3: Drivers, 4: Tracking, 5: Success
  const [pickup, setPickup] = useState({ name: '', lat: '', lon: '' });
  const [destination, setDestination] = useState({ name: '', lat: '', lon: '' });
  const [price, setPrice] = useState(500);
  const [currentRide, setCurrentRide] = useState<any>(null);

  // Polling pour suivre l'état de la course (Propositions + Confirmations)
  useEffect(() => {
    if ((step === 3 || step === 4) && currentRide) {
      const interval = setInterval(() => {
        const updated = rideService.getRideById(currentRide.id);
        if (updated) {
          setCurrentRide(updated);
          // Si le chauffeur a confirmé (ACCEPTED), on passe au tracking
          if (step === 3 && updated.status === 'ACCEPTED') setStep(4);
          // Si le chauffeur ou le client termine la course depuis le service
          if (updated.status === 'COMPLETED' && step === 4) setStep(5);
        }
      }, 1500);
      return () => clearInterval(interval);
    }
  }, [step, currentRide]);

  const handleEstimate = () => {
    if (pickup.name && destination.name) {
      setStep(1.5); 
      // Simule le temps de calcul du prix pendant que la carte charge l'itinéraire
      setTimeout(() => setStep(2), 3000);
    }
  };

  const handlePublish = async () => {
    const stored = localStorage.getItem('user');
    const user = stored ? JSON.parse(stored) : { id: "guest", name: "Client" };
    // On passe pickup pour que le service puisse placer les chauffeurs autour du client
    const ride = await rideService.createRide(user.id, user.name, pickup.name, destination.name, price, pickup);
    setCurrentRide(ride);
    setStep(3);
  };

  const handleSelectDriver = async (driverId: string) => {
    await rideService.selectDriver(currentRide.id, driverId);
    // On reste au step 3, l'UI affichera le loader de confirmation grâce au polling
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

  return (
    <main className="relative min-h-[90vh] flex flex-col items-center justify-center px-4 py-10 overflow-hidden text-foreground">
      
      {/* --- BACKGROUND DYNAMIQUE --- */}
      <div className="absolute inset-0 z-0">
        <div className={`absolute inset-0 z-10 bg-gradient-to-b ${theme === 'dark' ? 'from-bleu-nuit/70 to-bleu-nuit' : 'from-blanc-casse/30 to-blanc-casse'}`}></div>
        <img src="/background.jpeg" className="w-full h-full object-cover" alt="City" />
      </div>

      <div className="relative z-20 w-full max-w-6xl mx-auto">
        <AnimatePresence mode="wait">
          
          {/* STEP 1 : FORMULAIRE DE RECHERCHE INITIAL */}
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} className="glass p-8 shadow-2xl max-w-4xl mx-auto border-none">
              <h1 className="text-4xl md:text-5xl font-black mb-10 text-center leading-tight">
                {t.hero.title} <span className="text-orange-btn italic">{t.hero.highlight}</span>
              </h1>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 relative">
                <LocationInput 
                  placeholder={t.hero.placeholderFrom}
                  icon={<MapPin size={22} />}
                  value={pickup.name}
                  onSelect={setPickup}
                />
                <LocationInput 
                  placeholder={t.hero.placeholderTo}
                  icon={<Navigation size={22} />}
                  value={destination.name}
                  onSelect={setDestination}
                />
              </div>

              <button 
                onClick={handleEstimate} 
                disabled={!pickup.name || !destination.name} 
                className="w-full bg-orange-btn text-white py-5 rounded-2xl font-black text-xl shadow-xl shadow-orange-btn/20 hover:brightness-110 disabled:opacity-50 transition-all uppercase tracking-widest active:scale-[0.98]"
              >
                {t.hero.btnSearch}
              </button>
            </motion.div>
          )}

          {/* STEP 1.5, 2 & 3 : VUE SPLIT (CARTE + ACTIONS) */}
          {(step >= 1.5 && step <= 3) && (
            <motion.div key="split-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch h-full w-full">
              
              {/* CÔTÉ GAUCHE : LA CARTE (Tracé + Driver positions) */}
              <div className="glass overflow-hidden h-[350px] lg:h-[550px] border-none shadow-2xl relative order-2 lg:order-1">
                 {/* MapView reçoit maintenant la liste des propositions pour afficher les drivers fakes */}
                 <MapView pickup={pickup} destination={destination} drivers={currentRide?.proposals || []} />
                 
                 <div className="absolute top-4 left-4 z-[400] glass px-4 py-2 border-none shadow-lg text-foreground">
                    <p className="text-[10px] font-black uppercase text-orange-btn tracking-widest leading-none">Itinéraire</p>
                    <p className="text-xs font-bold mt-1 tracking-tight">{pickup.name.split(',')[0]} → {destination.name.split(',')[0]}</p>
                 </div>
              </div>

              {/* CÔTÉ DROIT : LOGIQUE MÉTIER */}
              <div className="flex flex-col justify-center order-1 lg:order-2">
                <AnimatePresence mode="wait">
                  {/* SOUS-ÉTAPE 1.5 : CHARGEMENT PRIX */}
                  {step === 1.5 && (
                    <motion.div key="sub-loading" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="glass p-12 text-center shadow-2xl border-none">
                      <Loader2 className="animate-spin text-orange-btn mx-auto mb-6" size={56} />
                      <p className="text-2xl font-black uppercase tracking-tighter italic">{t.hero.calculating}</p>
                    </motion.div>
                  )}

                  {/* SOUS-ÉTAPE 2 : NÉGOCIATION PRIX */}
                  {step === 2 && (
                    <motion.div key="sub-price" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="glass p-10 shadow-2xl border-none space-y-8 text-foreground">
                      <div className="text-center space-y-2">
                        <h2 className="text-xl font-black uppercase tracking-widest opacity-40">{t.hero.recommendedPrice}</h2>
                        <p className="text-6xl font-black text-orange-btn italic tracking-tighter">550 F</p>
                      </div>
                      
                      <div className="flex items-center justify-between bg-foreground/5 p-4 rounded-[32px] border border-foreground/5 shadow-inner">
                        <button onClick={()=>setPrice(Math.max(100, price - 50))} className="w-14 h-14 bg-orange-btn text-white rounded-2xl shadow-lg flex items-center justify-center hover:scale-110 active:scale-90 transition-all font-black text-xl">－</button>
                        <div className="text-center">
                           <span className="text-3xl font-black tracking-tighter">{price} F</span>
                           <p className="text-[10px] font-bold opacity-30 uppercase tracking-widest">Offre</p>
                        </div>
                        <button onClick={()=>setPrice(price + 50)} className="w-14 h-14 bg-orange-btn text-white rounded-2xl shadow-lg flex items-center justify-center hover:scale-110 active:scale-90 transition-all font-black text-xl">＋</button>
                      </div>

                      <button onClick={handlePublish} className="w-full bg-orange-btn text-white py-6 rounded-[24px] font-black text-xl shadow-xl shadow-orange-btn/20 hover:scale-[1.02] active:scale-95 transition-all uppercase tracking-widest">
                        {t.hero.publishOffer}
                      </button>
                      
                      <button onClick={()=>setStep(1)} className="w-full text-[10px] font-black opacity-20 hover:opacity-100 uppercase tracking-[0.3em] transition-opacity">Annuler</button>
                    </motion.div>
                  )}

                  {/* SOUS-ÉTAPE 3 : LISTE DES CHAUFFEURS PROPOSÉS */}
                  {step === 3 && (
                    <motion.div key="sub-drivers" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4 h-full">
                       <div className="glass p-6 border-none mb-4 flex items-center justify-between shadow-xl text-foreground">
                          <div className="flex items-center gap-4">
                             <div className="w-10 h-10 bg-orange-btn/20 rounded-full flex items-center justify-center"><Loader2 className="animate-spin text-orange-btn" size={20}/></div>
                             <p className="font-black uppercase text-sm tracking-tight">
                               {currentRide?.status === 'WAITING_CONFIRMATION' ? t.hero.waitingDriver : t.hero.findingDrivers}
                             </p>
                          </div>
                          <span className="text-xl font-black text-orange-btn">{price} F</span>
                       </div>

                       <div className="space-y-3 max-h-[400px] overflow-y-auto no-scrollbar pr-1">
                          {currentRide?.proposals?.length === 0 && (
                            <div className="p-12 glass border-none text-center opacity-30 italic font-bold text-foreground">
                              Attente des chauffeurs...
                            </div>
                          )}
                          {currentRide?.proposals?.map((driver:any) => (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key={driver.id} 
                              className={`p-5 glass flex justify-between items-center border-none shadow-xl transition-all ${
                                currentRide.status === 'WAITING_CONFIRMATION' && currentRide.driverId !== driver.id ? 'opacity-30 grayscale pointer-events-none' : 'hover:border-orange-btn/50 border border-transparent'
                              }`}
                            >
                              <div className="flex items-center gap-4 text-foreground">
                                <div className="w-12 h-12 bg-orange-btn text-white rounded-2xl flex items-center justify-center font-black shadow-lg italic text-xl">{driver.name[0]}</div>
                                <div>
                                  <p className="font-black text-lg leading-none">{driver.name}</p>
                                  <p className="text-[10px] opacity-50 italic font-bold mt-1">4.9 <Star size={10} className="inline fill-orange-btn text-orange-btn mb-1" /> • Toyota</p>
                                </div>
                              </div>
                              {currentRide.status === 'SEARCHING' && (
                                <button onClick={()=>handleSelectDriver(driver.id)} className="bg-orange-btn text-white px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:scale-105 active:scale-95 transition-all">
                                  {t.hero.selectDriver}
                                </button>
                              )}
                            </motion.div>
                          ))}
                       </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {/* STEP 4 : TRACKING GPS COURSE ACTIVE */}
          {step === 4 && (
            <motion.div key="step4" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-2xl mx-auto glass p-8 shadow-2xl border-none">
              <div className="flex items-center justify-between mb-8 text-foreground">
                <div className="flex items-center gap-5 text-foreground">
                  <div className="w-16 h-16 bg-orange-btn rounded-3xl flex items-center justify-center text-white font-black text-3xl shadow-xl italic">R</div>
                  <div>
                    <h3 className="text-2xl font-black leading-tight">{t.hero.rideStarted}</h3>
                    <p className="text-orange-btn font-black italic tracking-tighter text-lg">{currentRide.price} F</p>
                  </div>
                </div>
                <div className="bg-green-500/10 text-green-500 px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border border-green-500/20 shadow-sm animate-pulse">LIVE TRACKING</div>
              </div>
              
              <div className="h-72 bg-foreground/5 rounded-[40px] mb-8 flex items-center justify-center relative overflow-hidden shadow-inner border border-foreground/5">
                {/* On n'affiche plus qu'un seul driver sur la carte pendant le trajet : celui sélectionné */}
                <MapView
                  pickup={pickup} 
                  destination={destination} 
                  drivers={currentRide.proposals.filter((p:any) => p.id === currentRide.driverId)} 
                />
                <div className="absolute top-4 right-4 z-[400] glass px-4 py-2 border-none text-foreground">
                   <p className="text-[10px] font-black text-orange-btn uppercase tracking-widest leading-none">Arrivée prévue</p>
                   <p className="font-bold text-xs mt-1">8 min</p>
                </div>
              </div>

              <button onClick={handleFinishRide} className="w-full bg-foreground text-background dark:bg-white dark:text-bleu-nuit py-6 rounded-[24px] font-black text-lg shadow-2xl hover:bg-orange-btn hover:text-white transition-all uppercase tracking-widest active:scale-95">
                {t.hero.finishRide}
              </button>
            </motion.div>
          )}

          {/* STEP 5 : ÉCRAN DE SUCCÈS FINAL */}
          {step === 5 && (
            <motion.div key="step5" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass p-12 text-center max-w-md mx-auto shadow-2xl border-none text-foreground">
              <CheckCircle2 size={100} className="mx-auto text-green-500 mb-8 drop-shadow-2xl" />
              <h2 className="text-3xl font-black mb-4 leading-tight">{t.hero.rideCompleted}</h2>
              <p className="font-bold opacity-50 mb-12 text-sm leading-relaxed max-w-xs mx-auto">Votre trajet est maintenant clos. Merci de nous aider à faire bouger le continent !</p>
              <button onClick={resetAll} className="w-full py-5 bg-orange-btn text-white rounded-[20px] font-black uppercase text-xs tracking-[0.25em] shadow-xl shadow-orange-btn/20 hover:scale-[1.02] active:scale-95 transition-all">
                {t.hero.backHome}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
};