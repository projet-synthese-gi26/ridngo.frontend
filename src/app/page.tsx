/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import { AnimatePresence, motion } from 'framer-motion';
import { ShieldCheck, Banknote, Clock, Car, Smartphone, Star, ArrowUp } from 'lucide-react';

import fr from '@/dictionaries/fr.json';
import en from '@/dictionaries/en.json';

import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Hero } from '@/components/home/Hero';
import { MobileMenu } from '@/components/home/MobileMenu';

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);
  const [lang, setLang] = useState<'fr' | 'en'>('fr');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [user, setUser] = useState<any>(null);
  const { theme, setTheme } = useTheme();

  const t = lang === 'fr' ? fr : en;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    const savedUser = localStorage.getItem('user');
    if (savedUser) setUser(JSON.parse(savedUser));

    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!mounted) return null;

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen font-sans transition-colors duration-300 bg-background text-foreground relative selection:bg-orange-btn selection:text-white">
      
      <Navbar 
        t={t} 
        lang={lang} 
        setLang={setLang} 
        theme={theme} 
        setTheme={setTheme} 
        user={user} 
        handleLogout={handleLogout}
        isMenuOpen={isMenuOpen}
        setIsMenuOpen={setIsMenuOpen}
      />

      <AnimatePresence>
        {isMenuOpen && (
          <MobileMenu t={t} user={user} handleLogout={handleLogout} />
        )}
      </AnimatePresence>

      <Hero t={t} theme={theme} />

      {/* --- SECTION AVANTAGES --- */}
      <section id="features" className="py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-orange-btn font-black tracking-[0.3em] text-sm uppercase">{t.features.tag}</h2>
          <p className="text-4xl md:text-5xl font-black leading-tight">{t.features.title}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { title: t.features.priceTitle, desc: t.features.priceDesc, icon: <Banknote size={32}/> },
            { title: t.features.safetyTitle, desc: t.features.safetyDesc, icon: <ShieldCheck size={32}/> },
            { title: t.features.speedTitle, desc: t.features.speedDesc, icon: <Clock size={32}/> },
          ].map((f, i) => (
            <motion.div 
              whileHover={{ y: -10 }} 
              viewport={{ once: true }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              key={i} 
              className="glass p-10 border-none shadow-xl"
            >
              <div className="w-16 h-16 bg-orange-btn/10 rounded-2xl flex items-center justify-center text-orange-btn mb-6">{f.icon}</div>
              <h3 className="text-2xl font-black mb-4">{f.title}</h3>
              <p className="opacity-60 leading-relaxed font-medium">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* --- SECTION COMMENT ÇA MARCHE --- */}
      <section id="how-it-works" className="py-24 bg-foreground/5 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl font-black mb-16 text-center tracking-tight">{t.howItWorks.title}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            {[
              { step: "01", title: t.howItWorks.step1, desc: t.howItWorks.step1Desc },
              { step: "02", title: t.howItWorks.step2, desc: t.howItWorks.step2Desc },
              { step: "03", title: t.howItWorks.step3, desc: t.howItWorks.step3Desc },
            ].map((s, i) => (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                key={i} 
                className="relative z-10 flex flex-col items-center text-center"
              >
                <div className="text-6xl font-black text-orange-btn/20 mb-4 tracking-tighter">{s.step}</div>
                <h3 className="text-xl font-black mb-3 italic">{s.title}</h3>
                <p className="opacity-50 text-sm max-w-[250px] font-medium leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* --- SECTION PROMO APP --- */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          /* On garde l'orange en fond, mais on retire le "glass" qui peut ajouter un flou/reflet gênant la lecture */
          className="p-10 md:p-20 bg-orange-btn overflow-hidden relative rounded-[40px] shadow-2xl shadow-orange-btn/30 transition-all duration-500"
        >
          
          <div className="relative z-10 max-w-2xl transition-colors duration-300">
            
            {/* Badge Icône : Fond bleu nuit très léger pour le contraste en light mode */}
            <div className="w-16 h-16 bg-bleu-nuit/20 dark:bg-white/20 rounded-2xl flex items-center justify-center mb-8 shadow-sm text-bleu-nuit dark:text-white">
              <Smartphone size={32} />
            </div>

            {/* Titre : Bleu nuit pur en light, Blanc pur en dark */}
            <h2 className="text-4xl md:text-5xl font-black mb-6 leading-tight tracking-tight text-bleu-nuit dark:text-white">
              {t.appPromo.title}
            </h2>

            {/* Sous-titre : Pas d'opacité en mode clair pour une netteté maximale */}
            <p className="text-lg md:text-xl mb-12 font-bold leading-relaxed text-bleu-nuit dark:text-white/90 max-w-lg">
              {t.appPromo.subtitle}
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              {/* Bouton App Store : Bleu Nuit -> Blanc en Dark */}
              <button className="bg-bleu-nuit text-white dark:bg-white dark:text-orange-btn px-8 py-5 rounded-2xl font-black flex items-center justify-center gap-3 shadow-xl hover:scale-105 active:scale-95 transition-all">
                <Smartphone size={20} /> App Store
              </button>

              {/* Bouton Google Play : Blanc Cassé -> Bleu Nuit en Dark */}
              <button className="bg-blanc-casse text-bleu-nuit dark:bg-bleu-nuit dark:text-white px-8 py-5 rounded-2xl font-black flex items-center justify-center gap-3 shadow-xl hover:scale-105 active:scale-95 transition-all">
                <Smartphone size={20} /> Google Play
              </button>
            </div>
          </div>

          {/* Illustration de fond : On utilise le bleu-nuit avec une opacité très faible pour ne pas gêner la lecture au-dessus */}
          <motion.div 
            initial={{ x: 100, opacity: 0 }} 
            whileInView={{ x: 0, opacity: 0.1 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
            className="absolute -right-10 -bottom-10 hidden lg:block pointer-events-none"
          >
            <Car size={500} className="text-bleu-nuit dark:text-white rotate-12 transition-colors duration-300" />
          </motion.div>
        </motion.div>
      </section>

      {/* --- TESTIMONIALS --- */}
      <section className="py-24 px-6 bg-foreground/5">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-black mb-16 text-center tracking-tight">{t.testimonials.title}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              { text: t.testimonials.user1, author: "Moussa T.", role: t.testimonials.client, city: "Yaoundé" },
              { text: t.testimonials.user2, author: "Awa B.", role: t.testimonials.student, city: "Douala" },
            ].map((testi, i) => (
              <motion.div 
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                key={i} 
                className="glass p-10 border-none shadow-lg group hover:bg-orange-btn/5 transition-colors"
              >
                <div className="flex gap-1 mb-6 text-orange-btn">
                  {[1,2,3,4,5].map(star => <Star key={star} size={16} fill="currentColor"/>)}
                </div>
                <p className="text-xl font-medium italic mb-8 opacity-80 leading-relaxed text-foreground">&quot;{testi.text}&quot;</p>
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-orange-btn rounded-full flex items-center justify-center font-black text-white shadow-lg">{testi.author[0]}</div>
                   <div>
                     <p className="font-black text-sm text-foreground">{testi.author}</p>
                     <p className="text-[10px] uppercase font-black opacity-40 tracking-widest">{testi.role} • {testi.city}</p>
                   </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer t={t} />

      {/* --- BOUTON RETOUR EN HAUT --- */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: 20 }}
            onClick={scrollToTop}
            className="fixed bottom-8 right-8 z-[60] w-14 h-14 bg-orange-btn text-white rounded-2xl flex items-center justify-center shadow-2xl hover:scale-110 active:scale-90 transition-all border-4 border-background"
            aria-label="Scroll to top"
          >
            <ArrowUp size={28} strokeWidth={3} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}