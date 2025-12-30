"use client"
import React from 'react';
import Link from 'next/link';
import { HelpCircle, ChevronDown, Sun, Moon, User, LogOut, Menu, X, ShieldAlert } from 'lucide-react';

export const Navbar = ({ t, lang, setLang, theme, setTheme, user, handleLogout, isMenuOpen, setIsMenuOpen }: any) => {
  return (
    <nav className="flex items-center justify-between px-6 md:px-12 py-5 bg-background/80 backdrop-blur-md border-b border-foreground/5 sticky top-0 z-50">
      <Link href="/" className="flex items-center gap-2 text-2xl font-black tracking-tighter">
        <span className="bg-orange-btn text-white px-2 rounded-lg italic">R</span>
        <span className="text-foreground">Ride&Go</span>
      </Link>
      
      <div className="hidden lg:flex items-center gap-8 text-[14px] font-black uppercase tracking-widest text-foreground/60">
        <Link href="/" className="hover:text-orange-btn transition-colors">{t.nav.home}</Link>
        <a href="#" className="hover:text-orange-btn transition-colors">{t.nav.calculator}</a>
        {user?.role === 'ADMIN' && (
           <Link href="/admin/dashboard" className="text-orange-btn flex items-center gap-1"><ShieldAlert size={14}/> {t.nav.admin}</Link>
        )}
      </div>

      <div className="flex items-center gap-3">
        <button onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')} className="p-2 hover:bg-foreground/5 rounded-full font-black text-[10px] tracking-widest text-orange-btn">
          {lang.toUpperCase()}
        </button>
        <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="p-2 hover:bg-foreground/5 rounded-full text-foreground/40">
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {!user ? (
          <div className="hidden sm:flex gap-4 ml-4">
            <Link href="/login" className="px-5 py-2.5 rounded-xl font-black uppercase text-[10px] tracking-widest hover:bg-foreground/5 transition text-foreground">
              {t.nav.login}
            </Link>
            <Link href="/register?role=driver" className="px-6 py-2.5 bg-orange-btn rounded-xl font-black uppercase text-[10px] tracking-widest text-white shadow-lg shadow-orange-btn/20 hover:scale-105 transition-all">
              {t.nav.driver}
            </Link>
          </div>
        ) : (
          <div className="flex items-center gap-3 bg-foreground/5 px-4 py-2 rounded-full border border-foreground/5 ml-4">
            <div className="w-8 h-8 rounded-full bg-orange-btn flex items-center justify-center text-white font-black text-xs">{user.name[0]}</div>
            <div className="flex flex-col -space-y-1">
               <span className="text-[11px] font-black text-foreground">{user.name}</span>
               <span className="text-[9px] font-bold text-orange-btn uppercase">{user.role}</span>
            </div>
            <button onClick={handleLogout} className="text-foreground/20 hover:text-orange-btn ml-2 transition-colors"><LogOut size={16}/></button>
          </div>
        )}

        <button className="lg:hidden p-2 text-foreground" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <X /> : <Menu />}
        </button>
      </div>
    </nav>
  );
};