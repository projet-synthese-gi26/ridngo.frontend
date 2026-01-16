/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useState, useEffect } from 'react';
import { ArrowLeft, User, Mail, Phone, Car, Shield, Camera, Save, Loader2, Key, LogOut } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { userService } from '@/lib/userService';

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general'); // general, security, vehicle

  // Form States
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    vehicleModel: '',
    plateNumber: '',
  });

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      const u = JSON.parse(stored);
      setUser(u);
      setFormData({
        name: u.name || '',
        email: u.email || '',
        phone: u.phone || '+237 600 000 000',
        vehicleModel: u.vehicleModel || 'Toyota Yaris',
        plateNumber: u.plateNumber || 'LT-000-XX',
      });
    }
    setIsLoading(false);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const updatedUser: any = await userService.updateProfile(user?.id, formData);
    setUser(updatedUser);
    setIsSaving(false);
    alert("Profil mis à jour avec succès !");
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  if (isLoading) return <div className="h-screen flex items-center justify-center bg-background"><Loader2 className="animate-spin text-orange-btn" /></div>;
  if (!user) return <div className="h-screen flex items-center justify-center">Accès refusé.</div>;

  return (
    <div className="h-screen bg-background flex flex-col font-sans text-foreground overflow-hidden">
      
      {/* --- HEADER FIXE (IDENTIQUE MESSAGERIE / LANDING) --- */}
      <nav className="flex-none flex items-center justify-between px-6 md:px-12 py-5 bg-background/80 backdrop-blur-md border-b border-foreground/5 z-50">
        
        {/* Gauche : Retour + Titre */}
        <div className="flex items-center gap-4">
          <Link href={user.role === 'DRIVER' ? '/driver/dashboard' : user.role === 'ADMIN' ? '/admin/dashboard' : '/'} className="hover:text-orange-btn transition-colors">
            <ArrowLeft size={24} />
          </Link>
          <h1 className="text-2xl font-black tracking-tighter flex items-center gap-2">
            Mon Profil
          </h1>
        </div>

        {/* Droite : Déconnexion rapide */}
        <button onClick={handleLogout} className="text-foreground/40 hover:text-red-500 transition-colors">
           <LogOut size={20} />
        </button>
      </nav>

      {/* --- CONTENU SCROLLABLE --- */}
      <div className="flex-1 overflow-y-auto no-scrollbar bg-foreground/5 p-4 md:p-8">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 pb-20">
          
          {/* --- COLONNE GAUCHE (CARTE + MENU) --- */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Carte Identité */}
            <div className="glass p-8 border-none text-center flex flex-col items-center shadow-xl relative overflow-hidden bg-background">
               <div className="w-28 h-28 bg-orange-btn rounded-[32px] flex items-center justify-center text-white font-black text-4xl mb-6 shadow-2xl shadow-orange-btn/30 relative group cursor-pointer transition-transform hover:scale-105">
                  {user.name[0]}
                  <div className="absolute inset-0 bg-black/30 rounded-[32px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera size={24} />
                  </div>
               </div>
               
               <h2 className="text-xl font-black mb-1">{user.name}</h2>
               <div className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-6 ${
                 user.role === 'ADMIN' ? 'bg-red-500/10 text-red-500' : 
                 user.role === 'DRIVER' ? 'bg-green-500/10 text-green-500' : 'bg-blue-500/10 text-blue-500'
               }`}>
                 {user.role}
               </div>

               <div className="w-full space-y-3 pt-6 border-t border-foreground/5">
                  <div className="flex justify-between text-sm">
                    <span className="opacity-50 font-medium">ID Membre</span>
                    <span className="font-mono font-bold text-xs bg-foreground/5 px-2 py-1 rounded">#{user.id.substring(0,6).toUpperCase()}</span>
                  </div>
               </div>
            </div>

            {/* Menu Navigation (Vertical sur Desktop, Horizontal Scroll sur Mobile ?) 
                Pour l'instant Vertical car plus propre. */}
            <div className="glass p-3 border-none flex flex-col gap-2 bg-background">
              <button onClick={()=>setActiveTab('general')} className={`p-4 rounded-xl text-left font-bold text-sm flex items-center gap-3 transition-all ${activeTab === 'general' ? 'bg-orange-btn text-white shadow-lg shadow-orange-btn/20' : 'hover:bg-foreground/5'}`}>
                <User size={18} /> Général
              </button>
              {user.role === 'DRIVER' && (
                <button onClick={()=>setActiveTab('vehicle')} className={`p-4 rounded-xl text-left font-bold text-sm flex items-center gap-3 transition-all ${activeTab === 'vehicle' ? 'bg-orange-btn text-white shadow-lg shadow-orange-btn/20' : 'hover:bg-foreground/5'}`}>
                  <Car size={18} /> Véhicule
                </button>
              )}
              <button onClick={()=>setActiveTab('security')} className={`p-4 rounded-xl text-left font-bold text-sm flex items-center gap-3 transition-all ${activeTab === 'security' ? 'bg-orange-btn text-white shadow-lg shadow-orange-btn/20' : 'hover:bg-foreground/5'}`}>
                <Shield size={18} /> Sécurité
              </button>
            </div>
          </div>

          {/* --- COLONNE DROITE (FORMULAIRES) --- */}
          <div className="lg:col-span-2">
            <motion.div 
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass p-8 md:p-10 border-none shadow-xl h-full bg-background relative"
            >
              <form onSubmit={handleSave} className="space-y-8">
                
                {/* --- TAB: GENERAL --- */}
                {activeTab === 'general' && (
                  <>
                    <div className="flex items-center gap-3 mb-6 border-b border-foreground/5 pb-4">
                      <div className="p-2 bg-orange-btn/10 rounded-lg text-orange-btn"><User size={20} /></div>
                      <h3 className="text-lg font-black uppercase tracking-widest">Infos Personnelles</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1">Nom Complet</label>
                        <input type="text" value={formData.name} onChange={(e)=>setFormData({...formData, name: e.target.value})} className="w-full bg-foreground/5 border-none rounded-2xl py-4 px-5 outline-none focus:ring-2 focus:ring-orange-btn font-bold text-sm" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1">Téléphone</label>
                        <input type="tel" value={formData.phone} onChange={(e)=>setFormData({...formData, phone: e.target.value})} className="w-full bg-foreground/5 border-none rounded-2xl py-4 px-5 outline-none focus:ring-2 focus:ring-orange-btn font-bold text-sm" />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1">Email</label>
                        <input type="email" value={formData.email} onChange={(e)=>setFormData({...formData, email: e.target.value})} className="w-full bg-foreground/5 border-none rounded-2xl py-4 px-5 outline-none focus:ring-2 focus:ring-orange-btn font-bold text-sm" />
                      </div>
                    </div>
                  </>
                )}

                {/* --- TAB: VEHICLE (Driver only) --- */}
                {activeTab === 'vehicle' && user.role === 'DRIVER' && (
                  <>
                    <div className="flex items-center gap-3 mb-6 border-b border-foreground/5 pb-4">
                      <div className="p-2 bg-orange-btn/10 rounded-lg text-orange-btn"><Car size={20} /></div>
                      <h3 className="text-lg font-black uppercase tracking-widest">Véhicule</h3>
                    </div>

                    <div className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-2xl mb-8 text-xs font-medium text-blue-600 leading-relaxed flex gap-3">
                      <Shield size={16} className="shrink-0 mt-0.5" />
                      Ces informations sont certifiées. Toute modification nécessitera une nouvelle validation par nos équipes sous 24h.
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1">Modèle du véhicule</label>
                        <input type="text" value={formData.vehicleModel} onChange={(e)=>setFormData({...formData, vehicleModel: e.target.value})} className="w-full bg-foreground/5 border-none rounded-2xl py-4 px-5 outline-none focus:ring-2 focus:ring-orange-btn font-bold text-sm" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1">Plaque d'immatriculation</label>
                        <input type="text" value={formData.plateNumber} onChange={(e)=>setFormData({...formData, plateNumber: e.target.value})} className="w-full bg-foreground/5 border-none rounded-2xl py-4 px-5 outline-none focus:ring-2 focus:ring-orange-btn font-black text-sm uppercase tracking-widest" />
                      </div>
                    </div>
                  </>
                )}

                {/* --- TAB: SECURITY --- */}
                {activeTab === 'security' && (
                  <>
                     <div className="flex items-center gap-3 mb-6 border-b border-foreground/5 pb-4">
                      <div className="p-2 bg-orange-btn/10 rounded-lg text-orange-btn"><Shield size={20} /></div>
                      <h3 className="text-lg font-black uppercase tracking-widest">Sécurité</h3>
                    </div>

                    <div className="space-y-4">
                       <button type="button" className="w-full py-4 bg-foreground/5 rounded-2xl flex items-center justify-between px-6 hover:bg-foreground/10 transition-colors group">
                          <div className="flex items-center gap-4">
                             <div className="p-2 bg-background rounded-lg"><Key size={18} className="text-foreground/60" /></div>
                             <div className="text-left">
                                <p className="font-bold text-sm">Mot de passe</p>
                                <p className="text-[10px] opacity-50">Dernière modification : 12 Oct 2024</p>
                             </div>
                          </div>
                          <span className="text-[10px] font-black uppercase text-orange-btn opacity-0 group-hover:opacity-100 transition-opacity">Modifier</span>
                       </button>

                       <div className="pt-8 mt-8 border-t border-foreground/5">
                          <h4 className="font-black text-red-500 text-xs uppercase tracking-widest mb-4">Zone de Danger</h4>
                          <button type="button" className="w-full py-4 border border-red-500/20 text-red-500 rounded-2xl text-xs font-black uppercase hover:bg-red-500 hover:text-white transition-all">
                            Supprimer mon compte
                          </button>
                       </div>
                    </div>
                  </>
                )}

                {/* SAVE BUTTON (Sticky Mobile ?) */}
                {(activeTab === 'general' || activeTab === 'vehicle') && (
                  <div className="pt-6 flex justify-end">
                    <button disabled={isSaving} type="submit" className="w-full md:w-auto bg-orange-btn text-white px-8 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-orange-btn/20 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                      {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                      Enregistrer les modifications
                    </button>
                  </div>
                )}
              </form>
            </motion.div>
          </div>

        </div>
      </div>
    </div>
  );
}