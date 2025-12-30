/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { User, Mail, Lock, ArrowLeft, ShieldCheck } from 'lucide-react';
import { handleAuthSubmit } from '@/lib/auth';
import fr from '@/dictionaries/fr.json';
import en from '@/dictionaries/en.json';
import { motion } from 'framer-motion';

function RegisterForm() {
  const searchParams = useSearchParams();
  const [lang] = useState<'fr' | 'en'>('fr');
  const t = lang === 'fr' ? fr : en;
  const [role, setRole] = useState<'PASSENGER' | 'DRIVER'>('PASSENGER');
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ fullName: '', email: '', password: '' });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (searchParams.get('role') === 'driver') setRole('DRIVER');
  }, [searchParams]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const res: any = await handleAuthSubmit('register', formData, role);
    window.location.href = res.redirectUrl;
  };

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row-reverse overflow-hidden font-sans">
      
      {/* IMAGE À DROITE */}
      <div className="hidden md:block md:w-1/2 relative">
        <div className="absolute inset-0 bg-bleu-nuit/30 z-10" />
        <div className="absolute bottom-12 right-12 z-20 text-white max-w-md text-right">
          <h2 className="text-5xl font-black mb-4">Fixez votre prix.</h2>
          <p className="text-lg opacity-90">{t.hero.subtitle}</p>
        </div>
        <img src="/auth.png" alt="RideGo" className="w-full h-full object-cover" />
      </div>

      {/* FORMULAIRE À GAUCHE */}
      <div className="w-full md:w-1/2 flex flex-col p-8 md:p-16 lg:p-24 justify-center relative bg-background">
        <Link href="/" className="absolute top-8 left-8 flex items-center gap-2 text-foreground/60 hover:text-orange-btn font-bold uppercase text-[10px] tracking-widest transition-all">
          <ArrowLeft size={16} /> {t.auth.backHome}
        </Link>

        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="max-w-md w-full mx-auto">
          <div className="flex gap-4 mb-8">
            <button onClick={() => setRole('PASSENGER')} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${role === 'PASSENGER' ? 'bg-orange-btn text-white' : 'bg-foreground/5 text-foreground/40'}`}>{t.auth.asClient}</button>
            <button onClick={() => setRole('DRIVER')} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${role === 'DRIVER' ? 'bg-orange-btn text-white' : 'bg-foreground/5 text-foreground/40'}`}>{t.auth.asDriver}</button>
          </div>

          <h1 className="text-4xl font-black mb-2">{role === 'DRIVER' ? t.auth.registerDriverTitle : t.auth.registerTitle}</h1>
          <p className="text-foreground/50 mb-10 font-medium">{t.auth.registerSubtitle}</p>

          <form onSubmit={onSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-foreground/40 ml-1">{t.auth.fullName}</label>
              <input required type="text" placeholder="John Doe" className="w-full bg-foreground/5 border border-foreground/10 rounded-2xl py-4 px-6 outline-none focus:ring-2 focus:ring-orange-btn text-foreground" onChange={(e) => setFormData({...formData, fullName: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-foreground/40 ml-1">{t.auth.email}</label>
              <input required type="email" placeholder="john@ridego.com" className="w-full bg-foreground/5 border border-foreground/10 rounded-2xl py-4 px-6 outline-none focus:ring-2 focus:ring-orange-btn text-foreground" onChange={(e) => setFormData({...formData, email: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-foreground/40 ml-1">{t.auth.password}</label>
              <input required type="password" placeholder="••••••••" className="w-full bg-foreground/5 border border-foreground/10 rounded-2xl py-4 px-6 outline-none focus:ring-2 focus:ring-orange-btn text-foreground" onChange={(e) => setFormData({...formData, password: e.target.value})} />
            </div>

            <button disabled={isLoading} type="submit" className="w-full bg-orange-btn text-white py-5 rounded-2xl font-black text-xl shadow-xl shadow-orange-btn/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
              {isLoading ? "..." : t.auth.btnRegister}
            </button>
          </form>

          <p className="mt-10 text-center text-sm font-medium text-foreground/50">
            {t.auth.alreadyAccount} <Link href="/login" className="text-orange-btn font-black hover:underline">{t.auth.btnLogin}</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>}>
      <RegisterForm />
    </Suspense>
  );
}