/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useState, useEffect } from 'react';
import { Smartphone, Car, Download, Apple, Play, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const AppDownload = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    // 1. Détection Android / Chrome / Edge
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // 2. Détection iOS (Safari ne supporte pas beforeinstallprompt)
    const isApple = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    if (isApple && !isStandalone) {
      setIsIOS(true);
    }

    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstallClick = async () => {
    if (isIOS) {
      alert("Sur iOS, cliquez sur le bouton 'Partager' en bas de Safari, puis sur 'Sur l'écran d'accueil'.");
      return;
    }

    if (!deferredPrompt) return;
    
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setIsInstallable(false);
      setDeferredPrompt(null);
    }
  };

  return (
    <section className="py-24 px-6">
      <div className="max-w-6xl mx-auto bg-orange-btn/80 rounded-[40px] p-10 md:p-24 relative overflow-hidden shadow-2xl shadow-orange-btn/30 text-white">
        
        <div className="relative z-10 max-w-2xl space-y-8">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/10">
            <Smartphone size={32} />
          </div>

          <div className="space-y-4">
            <h2 className="text-4xl md:text-6xl font-black leading-tight tracking-tighter">
              RidnGo dans <br /> votre poche.
            </h2>
            <p className="text-xl opacity-90 font-medium leading-relaxed">
              Téléchargez l&apos;application pour une expérience fluide, des notifications en temps réel et un suivi GPS précis.
            </p>
          </div>

          <div className="flex flex-wrap gap-4">
            {/* Bouton Installation PWA (Dynamique) */}
            <AnimatePresence>
              {(isInstallable || isIOS) ? (
                <motion.button
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  onClick={handleInstallClick}
                  className="px-8 py-4 bg-white text-orange-btn rounded-2xl font-black uppercase text-xs tracking-widest shadow-2xl flex items-center gap-3 hover:scale-105 transition-transform"
                >
                  <Download size={18} />
                  {isIOS ? "Installer sur iPhone" : "Installer l'App Web"}
                </motion.button>
              ) : (
                <p className="px-8 py-4 bg-white/10 text-white rounded-2xl font-extrabold uppercase text-[12px] tracking-widest flex items-center gap-3 border border-white/20">
                  <Info size={18} /> Veuillez installer Chrome ou Edge pour avoir accès à l&apos;application
                </p>
              )}
            </AnimatePresence>

            {/* Liens vers les stores classiques */}
            {/* <button className="px-8 py-4 bg-bleu-nuit text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl flex items-center gap-3 opacity-50 cursor-not-allowed">
              <Apple size={18} /> App Store
            </button>
            <button className="px-8 py-4 bg-bleu-nuit text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl flex items-center gap-3 opacity-50 cursor-not-allowed">
              <Play size={18} /> Google Play
            </button> */}
          </div>

          {isIOS && (
            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest opacity-70">
              <Info size={14} /> Installation manuelle requise via Safari
            </p>
          )}
        </div>

        {/* Décoration Visuelle */}
        <div className="absolute -right-20 -bottom-20 opacity-10 rotate-12 pointer-events-none">
          <Car size={450} />
        </div>
      </div>
    </section>
  );
};