/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Power, MapPin, Navigation, CheckCircle2, Loader2, LogOut, 
  Banknote, Star, Car, Bell, ShieldCheck, History, User, CreditCard,
  X, ChevronRight, Settings, Info
} from 'lucide-react';
import { rideService } from '@/lib/rideService';
import { motion, AnimatePresence } from 'framer-motion';

import fr from '@/dictionaries/fr.json';
import en from '@/dictionaries/en.json';

export default function DriverDashboard() {
  const [mounted, setMounted] = useState(false);
  const [lang, setLang] = useState<'fr' | 'en'>('fr');
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isOnline, setIsOnline] = useState(true);
  const [rides, setRides] = useState<any[]>([]);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [stats] = useState({ earnings: "24,500", trips: 14, rating: 4.9 });

  const t = lang === 'fr' ? fr : en;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    const stored = localStorage.getItem('user');
    if (!stored || JSON.parse(stored).role !== 'DRIVER') {
      window.location.href = "/login";
      return;
    }
    const currentUser = JSON.parse(stored);
    setUser(currentUser);

    // POLLING SYNC : Récupère les offres SEARCHING et celles assignées à CE chauffeur
    const poll = setInterval(() => {
      const all = rideService.getAllRides();
      const visibleRides = all.filter(r => 
        r.status === 'SEARCHING' || 
        (r.driverId === currentUser.id)
      );
      setRides(visibleRides);
    }, 1500);

    return () => clearInterval(poll);
  }, []);

  if (!mounted || !user) return null;

  const handlePropose = async (rideId: string) => {
    await rideService.proposeToRide(rideId, { id: user.id, name: user.name });
  };

  const handleConfirmSelection = async (rideId: string) => {
    await rideService.driverConfirmRide(rideId);
  };

  // NOUVEAU : Nettoyer la course terminée du radar
  const handleClearCompleted = (rideId: string) => {
    rideService.clearRide(rideId);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen bg-background font-sans transition-colors duration-300">
      
      {/* --- NAVBAR --- */}
      <nav className="glass mx-4 mt-4 px-6 py-4 flex items-center justify-between border-none sticky top-4 z-50">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-orange-btn rounded-2xl flex items-center justify-center text-white font-black shadow-lg shadow-orange-btn/20 italic text-xl">R</div>
          <div className="hidden md:block">
            <h1 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">{t.driver.welcome}</h1>
            <p className="font-bold text-foreground">{user.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')} className="p-2 hover:bg-foreground/5 rounded-full text-[10px] font-black text-orange-btn uppercase">
            {lang}
          </button>
          
          <button onClick={() => setIsNotifOpen(!isNotifOpen)} className="relative p-2 hover:bg-foreground/5 rounded-full transition-colors">
            <Bell size={20} className="text-foreground/60" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-orange-btn rounded-full border-2 border-background" />
          </button>

          <div className="h-8 w-[1px] bg-foreground/10 mx-2 hidden sm:block" />

          <button 
            onClick={() => setIsOnline(!isOnline)}
            className={`flex items-center gap-2 px-5 py-2 rounded-full font-black text-[10px] uppercase tracking-widest transition-all ${
              isOnline ? 'bg-green-500 text-white shadow-lg shadow-green-500/20' : 'bg-red-500 text-white shadow-lg shadow-red-500/20'
            }`}
          >
            <Power size={14} />
            <span className="hidden sm:inline">{isOnline ? t.driver.statusOnline : t.driver.statusOffline}</span>
          </button>

          <button onClick={handleLogout} className="p-2 hover:bg-red-500/10 rounded-xl text-orange-btn transition-colors ml-2">
            <LogOut size={20} />
          </button>
        </div>
      </nav>

      {/* --- NOTIFICATIONS SIDEBAR --- */}
      <AnimatePresence>
        {isNotifOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={()=>setIsNotifOpen(false)} className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]" />
            <motion.div initial={{ x: 300 }} animate={{ x: 0 }} exit={{ x: 300 }} className="fixed right-0 top-0 bottom-0 w-80 bg-background z-[70] p-8 shadow-2xl overflow-y-auto">
              <div className="flex justify-between items-center mb-8 text-foreground">
                <h3 className="font-black uppercase tracking-widest text-sm">Notifications</h3>
                <button onClick={()=>setIsNotifOpen(false)}><X size={20}/></button>
              </div>
              <div className="space-y-4">
                {[1,2].map(i => (
                  <div key={i} className="p-4 glass border-none text-xs leading-relaxed text-foreground">
                    <p className="font-bold text-orange-btn mb-1">Système Ride&Go</p>
                    <p className="opacity-60 font-medium">De nouvelles offres sont disponibles dans votre zone actuelle.</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <main className="max-w-5xl mx-auto p-6 space-y-8 pb-32">
        
        {/* --- STATS GRID --- */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: "Earnings", val: stats.earnings + " F", icon: <Banknote className="text-green-500" /> },
            { label: "Trips", val: stats.trips, icon: <Car className="text-blue-500" /> },
            { label: "Rating", val: stats.rating, icon: <Star className="text-orange-btn fill-orange-btn" /> },
          ].map((s, i) => (
            <motion.div key={i} whileHover={{ y: -5 }} className="glass p-6 border-none flex items-center justify-between shadow-xl">
              <div className="text-foreground">
                <p className="text-[10px] font-black uppercase opacity-40 tracking-widest mb-1">{s.label}</p>
                <p className="text-2xl font-black italic">{s.val}</p>
              </div>
              <div className="p-3 bg-foreground/5 rounded-2xl">{s.icon}</div>
            </motion.div>
          ))}
        </div>

        {/* --- TABS NAVIGATION --- */}
        <div className="flex border-b border-foreground/5 overflow-x-auto no-scrollbar gap-8 px-2">
          {Object.entries(t.driver.tabs).map(([key, label]: any) => (
            <button 
              key={key} 
              onClick={() => setActiveTab(key)}
              className={`pb-4 text-xs font-black uppercase tracking-widest transition-all relative ${
                activeTab === key ? 'text-orange-btn' : 'opacity-30 hover:opacity-100 text-foreground'
              }`}
            >
              {label}
              {activeTab === key && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-1 bg-orange-btn rounded-full" />}
            </button>
          ))}
        </div>

        {/* --- TAB CONTENT --- */}
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div key="dash" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
              <div className="flex items-center justify-between px-2 text-foreground">
                <h2 className="text-2xl font-black">{t.driver.availableRides}</h2>
                {isOnline && (
                   <div className="flex items-center gap-2 bg-green-500/10 px-3 py-1 rounded-full">
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-ping" />
                      <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">Radar Live</span>
                   </div>
                )}
              </div>

              {!isOnline ? (
                <div className="glass p-16 text-center border-dashed border-foreground/10 text-foreground">
                  <Power size={48} className="mx-auto mb-4 text-foreground/10" />
                  <p className="text-foreground/40 font-black uppercase tracking-[0.2em] text-sm">{t.driver.statusOffline}</p>
                </div>
              ) : rides.length === 0 ? (
                <div className="glass p-16 text-center border-none text-foreground">
                  <Loader2 size={40} className="animate-spin mx-auto mb-4 text-orange-btn/20" />
                  <p className="text-foreground/30 font-medium italic text-center">Scanning for passenger offers in your area...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {rides.map(ride => {
                    const isWaiting = ride.status === 'WAITING_CONFIRMATION' && ride.driverId === user.id;
                    const isAccepted = ride.status === 'ACCEPTED' && ride.driverId === user.id;
                    const isCompleted = ride.status === 'COMPLETED' && ride.driverId === user.id;
                    const isProposed = ride.proposals?.some((p:any) => p.id === user.id);

                    return (
                      <motion.div layout key={ride.id}
                        className={`glass p-8 border-none relative overflow-hidden transition-all shadow-2xl ${
                          isWaiting ? 'ring-4 ring-orange-btn animate-pulse scale-[1.02]' : 
                          isAccepted ? 'ring-4 ring-green-500 shadow-green-500/10' : 
                          isCompleted ? 'ring-4 ring-blue-500 grayscale-[40%]' : ''
                        }`}
                      >
                        <div className="flex justify-between items-start mb-6 text-foreground">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-orange-btn/10 rounded-2xl flex items-center justify-center font-black text-orange-btn text-lg">{ride.passengerName[0]}</div>
                            <div>
                              <p className="font-black text-lg">{ride.passengerName}</p>
                              <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest">{ride.from.split(',')[0]} → {ride.to.split(',')[0]}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] font-black opacity-30 uppercase tracking-widest">{t.driver.price}</p>
                            <p className="text-3xl font-black text-orange-btn italic tracking-tighter">{ride.price} F</p>
                          </div>
                        </div>

                        <div className="h-40 bg-foreground/5 rounded-[30px] mb-8 flex flex-col items-center justify-center italic opacity-30 text-[10px] uppercase tracking-[0.3em] font-black text-foreground">
                           <MapPin size={24} className="mb-2 text-orange-btn" />
                           {t.driver.viewClientMap}
                        </div>

                        <AnimatePresence mode="wait">
                          {isWaiting ? (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                              <p className="text-center font-black text-orange-btn uppercase tracking-widest text-[10px]">{t.driver.selectedTitle}</p>
                              <button onClick={() => handleConfirmSelection(ride.id)} className="w-full bg-orange-btn text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-orange-btn/30 hover:brightness-110 active:scale-95 transition-all">
                                {t.driver.confirmClient}
                              </button>
                            </motion.div>
                          ) : isAccepted ? (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-green-500 text-white p-5 rounded-2xl flex items-center justify-center gap-3 font-black text-lg shadow-lg shadow-green-500/20">
                              <CheckCircle2 /> {t.hero.rideStarted}
                            </motion.div>
                          ) : isCompleted ? (
                            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="space-y-4">
                               <div className="bg-blue-600 text-white p-5 rounded-2xl flex items-center justify-center gap-3 font-black text-lg shadow-xl">
                                 <CheckCircle2 /> {t.driver.rideFinished}
                               </div>
                               <button onClick={() => handleClearCompleted(ride.id)} className="w-full py-4 bg-foreground/5 text-foreground rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-orange-btn hover:text-white transition-all">
                                 {t.driver.backToRadar}
                               </button>
                            </motion.div>
                          ) : isProposed ? (
                            <div className="w-full bg-foreground/5 py-5 rounded-2xl font-black flex items-center justify-center gap-3 text-foreground/30 italic uppercase text-[10px] tracking-widest">
                              <Loader2 className="animate-spin" size={16} /> {t.driver.waitingSelection}
                            </div>
                          ) : (
                            <button onClick={() => handlePropose(ride.id)} className="w-full bg-foreground text-background dark:bg-white dark:text-bleu-nuit py-5 rounded-2xl font-black shadow-xl hover:bg-orange-btn hover:text-white transition-all uppercase tracking-tighter">
                              {t.driver.iAmInterested}
                            </button>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* TAB: HISTORY */}
          {activeTab === 'history' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 text-foreground">
              <h2 className="text-2xl font-black">{t.driver.historyTitle}</h2>
              <div className="glass overflow-hidden border-none shadow-xl">
                 <div className="overflow-x-auto">
                    <table className="w-full text-left">
                       <thead>
                          <tr className="text-[10px] font-black uppercase opacity-40 border-b border-foreground/5">
                             <th className="p-6">Date</th>
                             <th className="p-6">Client</th>
                             <th className="p-6">Trajet</th>
                             <th className="p-6">Gain</th>
                             <th className="p-6"></th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-foreground/5">
                          {[1,2,3].map(i => (
                             <tr key={i} className="text-sm font-bold opacity-80 hover:opacity-100 transition-opacity">
                                <td className="p-6 text-xs font-medium">12 Oct 2025</td>
                                <td className="p-6 flex items-center gap-3">
                                   <div className="w-8 h-8 rounded-full bg-foreground/5 flex items-center justify-center text-[10px]">C</div>
                                   Client #{i}
                                </td>
                                <td className="p-6 text-xs">Akwa → Bonanjo</td>
                                <td className="p-6 text-orange-btn font-black">1,500 F</td>
                                <td className="p-6 text-right"><ChevronRight size={16} className="opacity-20 inline" /></td>
                             </tr>
                          ))}
                       </tbody>
                    </table>
                 </div>
              </div>
            </motion.div>
          )}

          {/* TAB: SUBSCRIPTION */}
          {activeTab === 'subscription' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto text-foreground">
               <div className="glass p-10 border-none bg-gradient-to-br from-orange-btn to-orange-600 text-white shadow-2xl relative overflow-hidden">
                  <div className="relative z-10">
                    <h2 className="text-3xl font-black mb-2 italic drop-shadow-lg">{t.driver.sub.plan}</h2>
                    <p className="opacity-80 font-bold mb-10 italic uppercase tracking-widest text-[10px] bg-white/20 w-fit px-3 py-1 rounded-full">{t.driver.sub.active}</p>
                    
                    <div className="flex items-center gap-4 mb-10">
                       <ShieldCheck size={48} className="text-white/40" />
                       <p className="text-sm leading-relaxed font-bold italic">Votre accès prioritaire au réseau Ride&Go est garanti jusqu&apos;au 15/11/2025.</p>
                    </div>

                    <button className="w-full bg-white text-orange-btn py-5 rounded-2xl font-black shadow-2xl hover:scale-105 transition-all uppercase text-xs tracking-[0.3em]">
                       {t.driver.sub.renew}
                    </button>
                  </div>
                  <Car size={350} className="absolute -right-24 -bottom-24 opacity-10 rotate-12" />
               </div>
            </motion.div>
          )}

          {/* TAB: PROFILE */}
          {activeTab === 'profile' && (
             <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-foreground">
                <div className="glass p-8 border-none text-center flex flex-col items-center shadow-xl">
                   <div className="w-24 h-24 bg-orange-btn rounded-[32px] flex items-center justify-center text-white font-black text-3xl mb-4 shadow-xl shadow-orange-btn/30 italic">R</div>
                   <h3 className="text-xl font-black mb-1">{user.name}</h3>
                   <p className="text-[10px] font-black text-orange-btn uppercase tracking-[0.2em] mb-6">Master Driver</p>
                   <button className="w-full py-3 bg-foreground/5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-orange-btn hover:text-white transition-all">Upload Photo</button>
                </div>
                <div className="md:col-span-2 glass p-10 border-none space-y-8 shadow-xl">
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-30 mb-2">Email</p>
                        <p className="font-bold text-sm tracking-tight">{user.email}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-30 mb-2">Vehicle</p>
                        <p className="font-bold text-sm">Toyota Corolla (2020)</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-30 mb-2">Phone</p>
                        <p className="font-bold text-sm">+237 6XX XXX XXX</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-30 mb-2">License</p>
                        <p className="font-bold text-sm uppercase">LT-XXXX-XX</p>
                      </div>
                   </div>
                   <hr className="border-foreground/5" />
                   <div className="flex flex-col sm:flex-row gap-4">
                      <button className="flex-1 py-4 bg-foreground text-background dark:bg-white dark:text-bleu-nuit rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl">Update Profile</button>
                      <button className="p-4 bg-foreground/5 rounded-2xl text-foreground opacity-30 hover:opacity-100 transition-opacity"><Settings size={22}/></button>
                   </div>
                </div>
             </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* --- FLOATING HELP BUTTON --- */}
      <button className="fixed bottom-8 right-8 w-16 h-16 bg-bleu-nuit text-white rounded-2xl flex items-center justify-center shadow-2xl hover:scale-110 active:scale-90 transition-all z-40 border border-white/10">
        <Info size={28} />
      </button>

      <footer className="text-center opacity-10 text-[10px] font-black uppercase tracking-[0.6em] py-16">
        Ride&Go Terminal Protocol • v2.0.4
      </footer>
    </div>
  );
}