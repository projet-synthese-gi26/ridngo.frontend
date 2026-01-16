/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import Link from 'next/link';
import { Sun, Moon, LogOut, Menu, X, ShieldAlert, Car, Bell } from 'lucide-react';

export const Navbar = ({ theme, setTheme, user, handleLogout, isMenuOpen, setIsMenuOpen }: any) => {
  return (
    <nav className="flex items-center justify-between px-6 md:px-12 py-5 bg-background/80 backdrop-blur-md border-b border-foreground/5 sticky top-0 z-50">
      
      {/* LOGO */}
      <Link href="/" className="flex items-center gap-2 text-2xl font-black tracking-tighter">
        <span className="bg-orange-btn text-white px-2 rounded-lg italic">R</span>
        <span className="text-foreground">Ride&Go</span>
      </Link>
      
      {/* MENU DESKTOP */}
      <div className="hidden lg:flex items-center gap-8 text-[13px] font-black uppercase tracking-widest text-foreground/60">
        <Link href="/" className="hover:text-orange-btn transition-colors">Accueil</Link>
        
        {/* Lien conditionnel vers l'application */}
        {user?.role === 'PASSENGER' && (
           <Link href="/ride" className="hover:text-orange-btn transition-colors flex items-center gap-2">
             <Car size={16} /> Commander
           </Link>
        )}
        
        {user?.role === 'DRIVER' && (
           <Link href="/driver/dashboard" className="hover:text-orange-btn transition-colors">Mon Espace</Link>
        )}

        {user?.role === 'ADMIN' && (
           <Link href="/admin/dashboard" className="text-orange-btn flex items-center gap-1"><ShieldAlert size={14}/> Admin</Link>
        )}
      </div>

      {/* ACTIONS DROITE */}
      <div className="flex items-center gap-3">
        <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="p-2 hover:bg-foreground/5 rounded-full text-foreground/40">
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {!user ? (
          <div className="hidden sm:flex gap-4 ml-4">
            <Link href="/login" className="px-5 py-2.5 rounded-xl font-black uppercase text-[10px] tracking-widest hover:bg-foreground/5 transition text-foreground">
              Connexion
            </Link>
            <Link href="/register?role=driver" className="px-6 py-2.5 bg-orange-btn rounded-xl font-black uppercase text-[10px] tracking-widest text-white shadow-lg shadow-orange-btn/20 hover:scale-105 transition-all">
              Devenir Chauffeur
            </Link>
          </div>
        ) : (
          <div className="flex items-center gap-3 ml-4">
            
            {/* Notification */}
            <Link href="/notifications" className="w-10 h-10 rounded-full bg-foreground/5 flex items-center justify-center text-foreground/60 hover:bg-orange-btn hover:text-white transition-all relative">
              <Bell size={18} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-background"></span>
            </Link>

            {/* Profil */}
            <Link href="/profile" className="flex items-center gap-3 bg-foreground/5 pl-2 pr-4 py-1.5 rounded-full border border-foreground/5 hover:bg-foreground/10 transition-all group">
              <div className="w-8 h-8 rounded-full bg-orange-btn flex items-center justify-center text-white font-black text-xs group-hover:scale-110 transition-transform">{user.name[0]}</div>
              <div className="hidden sm:flex flex-col -space-y-1 text-left">
                 <span className="text-[11px] font-black text-foreground">{user.name}</span>
                 <span className="text-[9px] font-bold text-orange-btn uppercase">{user.role}</span>
              </div>
            </Link>
          </div>
        )}

        <button className="lg:hidden p-2 text-foreground" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <X /> : <Menu />}
        </button>
      </div>
    </nav>
  );
};