"use client"
import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Search, CheckCircle2, Loader2, Minus, Plus, Star, Map as MapIcon } from 'lucide-react';
import { rideService } from '@/lib/rideService';
import { motion, AnimatePresence } from 'framer-motion';

export const Hero = ({ t, theme }: { t: any, theme: string | undefined }) => {
  const [step, setStep] = useState(1); // 1:Search, 1.5:Loading, 2:Price, 3:Drivers, 4:Tracking, 5:Completed
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [price, setPrice] = useState(500);
  const [currentRide, setCurrentRide] = useState<any>(null);

  useEffect(() => {
    if ((step === 3 || step === 4) && currentRide) {
      const interval = setInterval(() => {
        const updated = rideService.getRideById(currentRide.id);
        if (updated) {
          setCurrentRide(updated);
          if (step === 3 && updated.status === 'ACCEPTED') setStep(4);
        }
      }, 1500);
      return () => clearInterval(interval);
    }
  }, [step, currentRide]);

  const handleEstimate = () => {
    if (from && to) {
      setStep(1.5);
      setTimeout(() => setStep(2), 2000);
    }
  };

  const handlePublish = async () => {
    const stored = localStorage.getItem('user');
    const user = stored ? JSON.parse(stored) : { id: "guest", name: "Client" };
    const ride = await rideService.createRide(user.id, user.name, from, to, price);
    setCurrentRide(ride);
    setStep(3);
  };

  const handleSelectDriver = async (driverId: string) => {
    await rideService.selectDriver(currentRide.id, driverId);
  };

  const handleFinishRide = async () => {
    await rideService.updateRideStatus(currentRide.id, 'COMPLETED');
    setStep(5); // Écran de succès final
  };

  const resetAll = () => {
    setCurrentRide(null);
    setStep(1);
    setFrom(''); setTo('');
  };

  return (
    <main className="relative min-h-[85vh] flex flex-col items-center justify-center px-4 pt-10 overflow-hidden">
      <div className="absolute inset-0 z-0">
        <div className={`absolute inset-0 z-10 bg-gradient-to-b ${theme === 'dark' ? 'from-bleu-nuit/70 to-bleu-nuit' : 'from-blanc-casse/30 to-blanc-casse'}`}></div>
        <img src="/background.jpeg" className="w-full h-full object-cover" alt="City" />
      </div>

      <div className="relative z-20 w-full max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="glass p-8 shadow-2xl">
              <h1 className="text-4xl md:text-5xl font-black mb-8 text-center text-foreground">{t.hero.title} <span className="text-orange-btn italic">{t.hero.highlight}</span></h1>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="relative"><MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-btn" /><input value={from} onChange={(e)=>setFrom(e.target.value)} placeholder={t.hero.placeholderFrom} className="w-full bg-foreground/5 border border-foreground/10 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-2 focus:ring-orange-btn text-foreground font-medium" /></div>
                <div className="relative"><Navigation className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-btn" /><input value={to} onChange={(e)=>setTo(e.target.value)} placeholder={t.hero.placeholderTo} className="w-full bg-foreground/5 border border-foreground/10 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-2 focus:ring-orange-btn text-foreground font-medium" /></div>
              </div>
              <button onClick={handleEstimate} disabled={!from || !to} className="w-full bg-orange-btn text-white py-5 rounded-2xl font-black text-xl shadow-xl hover:brightness-110 disabled:opacity-50 transition-all uppercase tracking-tighter">{t.hero.btnSearch}</button>
            </motion.div>
          )}

          {step === 1.5 && (
             <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="glass p-12 text-center shadow-2xl">
                <Loader2 className="animate-spin text-orange-btn mx-auto mb-4" size={48} />
                <p className="text-xl font-black text-foreground uppercase tracking-widest italic">{t.hero.calculating}</p>
             </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass p-8 text-center max-w-md mx-auto shadow-2xl">
              <h2 className="text-2xl font-black mb-2 text-foreground">{t.hero.recommendedPrice}</h2>
              <p className="text-5xl font-black text-orange-btn mb-8 italic">550 FCFA</p>
              <div className="flex items-center justify-between bg-foreground/5 p-4 rounded-3xl mb-8 border border-foreground/5 shadow-inner">
                <button onClick={()=>setPrice(Math.max(100, price - 50))} className="p-4 bg-orange-btn text-white rounded-2xl shadow-lg active:scale-90 transition-transform"><Minus /></button>
                <span className="text-2xl font-black text-foreground tracking-tighter">{price} FCFA</span>
                <button onClick={()=>setPrice(price + 50)} className="p-4 bg-orange-btn text-white rounded-2xl shadow-lg active:scale-90 transition-transform"><Plus /></button>
              </div>
              <button onClick={handlePublish} className="w-full bg-orange-btn text-white py-5 rounded-2xl font-black text-xl shadow-xl hover:scale-[1.02] transition-all uppercase tracking-tighter">{t.hero.publishOffer}</button>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="glass h-[400px] bg-foreground/5 flex flex-col items-center justify-center p-8 text-center border-none shadow-2xl">
                 {currentRide?.status === 'WAITING_CONFIRMATION' ? (
                   <div className="space-y-4">
                      <div className="w-20 h-20 bg-orange-btn/20 rounded-full flex items-center justify-center mx-auto shadow-inner"><Loader2 className="animate-spin text-orange-btn" size={32}/></div>
                      <p className="font-black text-orange-btn uppercase tracking-widest animate-pulse">{t.hero.waitingDriver}</p>
                   </div>
                 ) : (
                   <>
                    <Loader2 className="animate-spin text-orange-btn mb-4" size={40} />
                    <p className="font-black text-foreground uppercase tracking-widest">{t.hero.findingDrivers}</p>
                    <p className="text-xs opacity-50 mt-2 font-bold uppercase tracking-tighter">{from.split(',')[0]} → {to.split(',')[0]}</p>
                   </>
                 )}
              </div>
              <div className="space-y-4 max-h-[400px] overflow-y-auto no-scrollbar pb-4 px-1">
                {currentRide?.proposals?.length === 0 && <div className="p-10 text-center opacity-40 font-bold italic">En attente des chauffeurs...</div>}
                {currentRide?.proposals?.map((driver:any) => (
                  <div key={driver.id} className={`p-5 glass flex justify-between items-center border-none shadow-lg transition-all ${currentRide.status === 'WAITING_CONFIRMATION' && currentRide.driverId !== driver.id ? 'opacity-30 grayscale pointer-events-none' : 'hover:border-orange-btn/50 border border-transparent'}`}>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-orange-btn text-white rounded-full flex items-center justify-center font-black shadow-lg">{driver.name[0]}</div>
                      <div><p className="font-black text-foreground">{driver.name}</p><p className="text-xs opacity-50 italic font-bold">4.9 <Star size={10} className="inline fill-orange-btn text-orange-btn" /> • Toyota</p></div>
                    </div>
                    {currentRide.status === 'SEARCHING' && (
                      <button onClick={()=>handleSelectDriver(driver.id)} className="bg-orange-btn text-white px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-tighter shadow-lg hover:scale-105 active:scale-95 transition-all">{t.hero.selectDriver}</button>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div key="step4" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-2xl mx-auto glass p-8 shadow-2xl border-none">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-orange-btn rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg italic">R</div>
                  <div><h3 className="text-2xl font-black text-foreground">{t.hero.rideStarted}</h3><p className="text-orange-btn font-black italic tracking-tighter">{currentRide.price} FCFA</p></div>
                </div>
                <div className="bg-green-500/10 text-green-500 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border border-green-500/20 shadow-sm animate-pulse">LIVE TRACKING</div>
              </div>
              <div className="h-64 bg-foreground/5 rounded-3xl mb-8 flex items-center justify-center relative overflow-hidden shadow-inner border border-foreground/5">
                <div className="absolute inset-0 flex items-center justify-center italic opacity-20 text-[10px] text-foreground uppercase tracking-[0.3em] font-black">[ SIMULATION CARTE GPS ]</div>
                <motion.div animate={{ x: [0, 80, -80, 0], y: [0, -30, 30, 0] }} transition={{ duration: 15, repeat: Infinity }} className="absolute w-8 h-8 bg-orange-btn rounded-full border-4 border-white shadow-2xl z-10" />
              </div>
              <button onClick={handleFinishRide} className="w-full bg-foreground text-background dark:bg-white dark:text-bleu-nuit py-5 rounded-2xl font-black text-lg shadow-xl hover:bg-orange-btn hover:text-white transition-all uppercase tracking-tight">
                {t.hero.finishRide}
              </button>
            </motion.div>
          )}

          {/* STEP 5 : SUCCESS SCREEN CLIENT */}
          {step === 5 && (
            <motion.div key="step5" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass p-12 text-center max-w-md mx-auto shadow-2xl border-none">
              <CheckCircle2 size={100} className="mx-auto text-green-500 mb-8 drop-shadow-xl" />
              <h2 className="text-3xl font-black mb-4 text-foreground leading-tight">{t.hero.rideCompleted}</h2>
              <p className="font-bold opacity-50 mb-10 text-sm leading-relaxed">Votre trajet est maintenant clos. Merci de nous aider à faire bouger l'Afrique !</p>
              <button onClick={resetAll} className="w-full py-5 bg-orange-btn text-white rounded-2xl font-black uppercase text-xs tracking-[0.2em] shadow-xl hover:scale-[1.02] transition-all">
                {t.hero.backHome}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
};