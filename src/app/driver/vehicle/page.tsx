/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api-client';
import { 
  Car, Loader2, ClipboardList, Cog, Gauge, 
  ShieldCheck, AlertCircle, Fuel, Settings2, Users, 
  Camera, Edit3, Save, X, Plus, Trash2, Image as ImageIcon,
  CheckCircle2,
  Calendar
} from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

export default function MyVehiclePage() {
  const [vehicle, setVehicle] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);

  // État pour le formulaire de modification (PATCH)
  const [editForm, setEditForm] = useState<any>({});

  useEffect(() => {
    fetchVehicle();
  }, []);

  const fetchVehicle = async () => {
    try {
      const res = await api.get('/api/v1/vehicles/me');
      setVehicle(res.data);
      setEditForm(res.data);
    } catch (e) {
      setVehicle(null);
    } finally {
      setLoading(false);
    }
  };

  const handlePatchVehicle = async () => {
    setUpdateLoading(true);
    try {
      // On n'envoie que les champs autorisés dans UpdateVehicleDto
      const payload = {
        registrationNumber: editForm.registrationNumber,
        tankCapacity: Number(editForm.tankCapacity),
        totalSeatNumber: Number(editForm.totalSeatNumber),
        luggageMaxCapacity: Number(editForm.luggageMaxCapacity),
        averageFuelConsumptionPerKm: Number(editForm.averageFuelConsumptionPerKm),
        mileageSinceCommissioning: Number(editForm.mileageSinceCommissioning),
        vehicleAgeAtStart: Number(editForm.vehicleAgeAtStart),
        brand: editForm.brand
      };

      await api.patch(`/api/v1/vehicles/${vehicle.id}`, payload);
      await fetchVehicle();
      setIsEditing(false);
      alert("Informations mises à jour !");
    } catch (e) {
      alert("Erreur lors de la mise à jour");
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleUploadGallery = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    setUpdateLoading(true);
    try {
      const fd = new FormData();
      fd.append('file', e.target.files[0]);
      await api.post(`/api/v1/vehicles/${vehicle.id}/images`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      fetchVehicle();
    } catch (e) {
      alert("Erreur lors de l'upload de l'image");
    } finally {
      setUpdateLoading(false);
    }
  };

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-background gap-4">
      <Loader2 className="animate-spin text-orange-btn" size={40} />
      <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Accès au garage...</p>
    </div>
  );

  return (
    <main className="max-w-6xl mx-auto p-4 md:p-12 space-y-10">
      
      {/* HEADER DYNAMIQUE */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
           <h1 className="text-5xl font-black tracking-tighter italic">Mon Véhicule</h1>
           <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-30 mt-2">Détails techniques & illustrations</p>
        </div>
        <div className="flex gap-3">
          {vehicle && (
            <button 
              onClick={() => isEditing ? handlePatchVehicle() : setIsEditing(true)}
              disabled={updateLoading}
              className={`flex items-center gap-3 px-8 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all shadow-xl ${isEditing ? 'bg-green-500 text-white shadow-green-500/20' : 'bg-orange-btn text-white shadow-orange-btn/20'}`}
            >
              {updateLoading ? <Loader2 className="animate-spin" size={16}/> : isEditing ? <><Save size={16}/> Enregistrer</> : <><Edit3 size={16}/> Modifier</>}
            </button>
          )}
          {isEditing && (
            <button onClick={() => setIsEditing(false)} className="p-4 bg-foreground/5 rounded-2xl hover:bg-red-500/10 hover:text-red-500 transition-colors">
              <X size={20} />
            </button>
          )}
        </div>
      </div>

      {!vehicle ? (
        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass p-20 text-center bg-background border-none shadow-2xl rounded-[48px] flex flex-col items-center">
          <div className="w-24 h-24 bg-orange-btn/10 text-orange-btn rounded-[40px] flex items-center justify-center mb-8"><Car size={48} /></div>
          <h2 className="text-3xl font-black mb-4">Garage vide</h2>
          <p className="opacity-50 mb-10 max-w-sm font-medium leading-relaxed">Aucun véhicule n&apos;est associé à votre compte. Enregistrez-en un pour commencer à rouler.</p>
          <Link href="/driver/onboarding" className="bg-orange-btn text-white px-12 py-5 rounded-[24px] font-black uppercase text-xs tracking-widest shadow-xl">Enregistrer mon véhicule</Link>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* COLONNE GAUCHE : IDENTITÉ & DOCUMENTS (4/12) */}
          <div className="lg:col-span-4 space-y-8">
            <div className="glass p-8 border-none bg-background shadow-xl rounded-[40px] text-center relative overflow-hidden">
               <div className="absolute top-4 right-4 text-green-500"><ShieldCheck size={24} /></div>
               <div className="w-24 h-24 bg-foreground/5 rounded-[32px] flex items-center justify-center text-orange-btn mx-auto mb-6 shadow-inner"><Car size={48} /></div>
               {isEditing ? (
                 <input className="input-edit text-center" value={editForm.brand} onChange={e => setEditForm({...editForm, brand: e.target.value})} />
               ) : (
                 <h2 className="text-3xl font-black tracking-tight">{vehicle.brand}</h2>
               )}
               <p className="text-sm font-bold opacity-40 uppercase tracking-widest mt-1">Immatriculé : {vehicle.registrationNumber}</p>
            </div>

            {/* DOCUMENTS OFFICIELS */}
            <div className="space-y-4">
               <h3 className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-2">Documents certifiés</h3>
               <div className="grid grid-cols-2 gap-4">
                  <div className="group relative aspect-video rounded-3xl overflow-hidden bg-foreground/5 border border-foreground/5">
                     <img src={vehicle.registrationPhoto} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" alt="Carte Grise" />
                     <div className="absolute inset-x-0 bottom-0 p-3 bg-black/60 backdrop-blur-md text-[8px] text-white font-black uppercase text-center">Carte Grise</div>
                  </div>
                  <div className="group relative aspect-video rounded-3xl overflow-hidden bg-foreground/5 border border-foreground/5">
                     <img src={vehicle.vehicleSerialPhoto} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" alt="VIN" />
                     <div className="absolute inset-x-0 bottom-0 p-3 bg-black/60 backdrop-blur-md text-[8px] text-white font-black uppercase text-center">N° de Série</div>
                  </div>
               </div>
            </div>
          </div>

          {/* COLONNE DROITE : SPECS & GALLERY (8/12) */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* GRILLE TECHNIQUE */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
               {[
                 { label: "N° Châssis (VIN)", value: vehicle.vehicleSerialNumber, icon: <ClipboardList size={18}/>, key: 'vehicleSerialNumber', editable: false },
                 { label: "Capacité Réservoir", value: `${vehicle.tankCapacity} L`, icon: <Fuel size={18}/>, key: 'tankCapacity', editable: true },
                 { label: "Places assises", value: `${vehicle.totalSeatNumber}`, icon: <Users size={18}/>, key: 'totalSeatNumber', editable: true },
                 { label: "Coffre / Bagages", value: `${vehicle.luggageMaxCapacity} L`, icon: <ImageIcon size={18}/>, key: 'luggageMaxCapacity', editable: true },
                 { label: "Consommation Moy.", value: `${vehicle.averageFuelConsumptionPerKm} L/km`, icon: <Gauge size={18}/>, key: 'averageFuelConsumptionPerKm', editable: true },
                 { label: "Âge Véhicule", value: `${vehicle.vehicleAgeAtStart} ans`, icon: <Calendar size={18}/>, key: 'vehicleAgeAtStart', editable: true },
               ].map((item, i) => (
                 <div key={i} className="glass p-6 border-none bg-background shadow-lg rounded-3xl flex items-center gap-4">
                    <div className="p-3 bg-foreground/5 rounded-2xl text-orange-btn">{item.icon}</div>
                    <div className="flex-1 min-w-0">
                       <p className="text-[9px] font-black uppercase tracking-widest opacity-30 truncate">{item.label}</p>
                       {isEditing && item.editable ? (
                         <input 
                           type="text" 
                           className="bg-transparent font-black text-sm w-full outline-none text-orange-btn border-b border-orange-btn/20" 
                           value={editForm[item.key]} 
                           onChange={e => setEditForm({...editForm, [item.key]: e.target.value})} 
                         />
                       ) : (
                         <p className="text-sm font-black truncate">{item.value}</p>
                       )}
                    </div>
                 </div>
               ))}
            </div>

            {/* GALERIE D'ILLUSTRATIONS */}
            <div className="space-y-6">
               <div className="flex items-center justify-between px-2">
                  <h3 className="text-[10px] font-black uppercase tracking-widest opacity-40">Galerie de photos ({vehicle.illustrationImages?.length || 0})</h3>
                  <label className="flex items-center gap-2 cursor-pointer bg-foreground text-background px-4 py-2 rounded-xl font-black text-[10px] uppercase hover:bg-orange-btn hover:text-white transition-all">
                     <Plus size={14}/> Ajouter
                     <input type="file" hidden accept="image/*" onChange={handleUploadGallery} />
                  </label>
               </div>

               <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {vehicle.illustrationImages?.map((url: string, i: number) => (
                    <motion.div key={i} whileHover={{ scale: 1.02 }} className="group relative aspect-square rounded-[32px] overflow-hidden bg-foreground/5 shadow-md">
                       <img src={url} className="w-full h-full object-cover" alt={`Illustration ${i}`} />
                       <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <button className="p-3 bg-red-500 text-white rounded-2xl shadow-xl hover:scale-110 transition-transform">
                            <Trash2 size={20} />
                          </button>
                       </div>
                    </motion.div>
                  ))}
                  {(!vehicle.illustrationImages || vehicle.illustrationImages.length === 0) && (
                    <div className="col-span-full py-10 border-2 border-dashed border-foreground/5 rounded-[32px] flex flex-col items-center justify-center opacity-20">
                       <ImageIcon size={32} />
                       <p className="text-[10px] font-black uppercase mt-2">Aucune illustration</p>
                    </div>
                  )}
               </div>
            </div>

          </div>
        </div>
      )}

      <style jsx>{`
        .input-edit {
          background: rgba(255, 140, 0, 0.1);
          border: 1px solid #FF8C00;
          border-radius: 0.75rem;
          padding: 0.5rem;
          font-weight: 900;
          font-size: 1.5rem;
          width: 100%;
          outline: none;
          color: var(--foreground);
        }
      `}</style>
    </main>
  );
}