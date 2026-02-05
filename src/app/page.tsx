/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useState, useEffect } from 'react';
import { Footer } from '@/components/layout/Footer';
import { MobileMenu } from '@/components/home/MobileMenu';
import { MarketingHero } from '@/components/home/MarketingHero';
import { Features } from '@/components/home/Features';
import { AppDownload } from '@/components/home/AppDownload';
import fr from '@/dictionaries/fr.json';
import { LandingOffers } from '@/components/home/LandingOffers';

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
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
    <div className="min-h-screen font-sans text-foreground overflow-x-hidden selection:bg-orange-btn selection:text-white">
      {/* Menu Mobile */}
      {isMenuOpen && <MobileMenu t={fr} user={user} handleLogout={handleLogout} />}

      <MarketingHero />

      <LandingOffers />

      <Features />

      <AppDownload />

      <Footer />
    </div>
  );
}