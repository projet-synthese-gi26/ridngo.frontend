/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShieldCheck, Banknote, Clock, Car, ChevronRight, MapPin, Smartphone, Star, Check } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { MobileMenu } from '@/components/home/MobileMenu'; // Gardez votre MobileMenu existant ou adaptez-le
import fr from '@/dictionaries/fr.json'; // On garde juste pour le footer si besoin, ou hardcode

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
    const savedUser = localStorage.getItem('user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  if (!mounted) return null;

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = "/";
  };

  return (
    <div className="min-h-screen font-sans bg-background text-foreground overflow-x-hidden selection:bg-orange-btn selection:text-white">
      
      <Navbar 
        theme={theme} 
        setTheme={setTheme} 
        user={user} 
        handleLogout={handleLogout}
        isMenuOpen={isMenuOpen}
        setIsMenuOpen={setIsMenuOpen}
      />
      
      {/* MOBILE MENU (A adapter si besoin) */}
      {isMenuOpen && <MobileMenu t={fr} user={user} handleLogout={handleLogout} />}

      {/* --- HERO MARKETING --- */}
      <header className="relative py-20 lg:py-32 px-6 overflow-hidden">
         {/* Background Decoration */}
         <div className="absolute top-0 right-0 w-2/3 h-full bg-gradient-to-l from-orange-btn/10 to-transparent -z-10 skew-x-12 translate-x-32" />
         
         <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">
            <div className="flex-1 text-center lg:text-left space-y-8">
               <motion.div 
                 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
                 className="inline-flex items-center gap-2 bg-orange-btn/10 text-orange-btn px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest"
               >
                 <MapPin size={14} /> Disponible à Douala & Yaoundé
               </motion.div>
               
               <motion.h1 
                 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
                 className="text-5xl lg:text-7xl font-black leading-tight tracking-tight"
               >
                 Bougez en toute <span className="text-orange-btn italic">liberté.</span>
               </motion.h1>
               
               <motion.p 
                 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
                 className="text-lg opacity-60 font-medium max-w-xl mx-auto lg:mx-0 leading-relaxed"
               >
                 Le premier service de VTC au Cameroun qui vous laisse négocier votre prix. Pas d'algorithme caché. Juste vous et le chauffeur.
               </motion.p>
               
               <motion.div 
                 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
                 className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
               >
                 <Link href="/ride" className="w-full sm:w-auto px-8 py-5 bg-orange-btn text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-orange-btn/20 hover:scale-105 transition-transform flex items-center justify-center gap-2">
                   Commander une course <ChevronRight size={18} />
                 </Link>
                 <Link href="/register?role=driver" className="w-full sm:w-auto px-8 py-5 bg-foreground/5 text-foreground rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-foreground/10 transition-colors">
                   Devenir Chauffeur
                 </Link>
               </motion.div>
            </div>

            {/* Illustration Droite */}
            <motion.div 
              initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}
              className="flex-1 relative"
            >
               <div className="relative z-10 glass p-4 border-none shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-500">
                  <img src="/background.jpeg" alt="App Preview" className="rounded-2xl w-full object-cover h-[400px]" />
                  
                  {/* Floating Card */}
                  <div className="absolute -bottom-10 -left-10 glass p-6 border-none shadow-xl flex items-center gap-4 animate-bounce">
                     <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white"><Check size={24} /></div>
                     <div>
                        <p className="font-black text-sm">Chauffeur en route</p>
                        <p className="text-xs opacity-50">Arrivée dans 3 min</p>
                     </div>
                  </div>
               </div>
            </motion.div>
         </div>
      </header>

      {/* --- FEATURES --- */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
         <div className="text-center mb-16">
            <h2 className="text-orange-btn font-black tracking-[0.3em] text-xs uppercase mb-4">Pourquoi nous choisir ?</h2>
            <p className="text-4xl font-black">La révolution du transport urbain</p>
         </div>
         
         <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: "Prix Négociable", desc: "Vous proposez un tarif. Le chauffeur accepte ou contre-propose.", icon: <Banknote size={32}/> },
              { title: "Sécurité Totale", desc: "Suivi GPS en temps réel et chauffeurs vérifiés par CNI.", icon: <ShieldCheck size={32}/> },
              { title: "Rapidité", desc: "Un chauffeur devant votre porte en moins de 5 minutes.", icon: <Clock size={32}/> },
            ].map((f, i) => (
               <div key={i} className="glass p-10 border-none shadow-lg hover:bg-orange-btn/5 transition-colors group">
                  <div className="w-16 h-16 bg-foreground/5 rounded-2xl flex items-center justify-center text-orange-btn mb-6 group-hover:scale-110 transition-transform">{f.icon}</div>
                  <h3 className="text-xl font-black mb-3">{f.title}</h3>
                  <p className="opacity-60 text-sm leading-relaxed">{f.desc}</p>
               </div>
            ))}
         </div>
      </section>

      {/* --- CALL TO ACTION APP --- */}
      <section className="py-24 px-6">
         <div className="max-w-6xl mx-auto bg-orange-btn rounded-[40px] p-12 md:p-24 relative overflow-hidden shadow-2xl shadow-orange-btn/30">
            <div className="relative z-10 max-w-2xl text-white">
               <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-8 backdrop-blur-sm">
                  <Smartphone size={32} />
               </div>
               <h2 className="text-4xl md:text-6xl font-black mb-6 leading-tight">Ride&Go dans votre poche.</h2>
               <p className="text-xl opacity-90 mb-10 font-medium">Téléchargez l'application pour une expérience fluide et suivez votre chauffeur en temps réel.</p>
               <div className="flex flex-wrap gap-4">
                  <button className="px-8 py-4 bg-white text-orange-btn rounded-xl font-black uppercase text-xs tracking-widest shadow-xl hover:scale-105 transition-transform">App Store</button>
                  <button className="px-8 py-4 bg-bleu-nuit text-white rounded-xl font-black uppercase text-xs tracking-widest shadow-xl hover:scale-105 transition-transform">Google Play</button>
               </div>
            </div>
            
            {/* Décoration */}
            <Car size={400} className="absolute -right-20 -bottom-20 text-white opacity-10 rotate-12" />
         </div>
      </section>

      {/* --- FOOTER --- */}
      <Footer t={fr} />
    </div>
  );
}