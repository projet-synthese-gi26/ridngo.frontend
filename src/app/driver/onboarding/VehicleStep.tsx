/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useState, useEffect } from 'react';
import { api, vehicleApi } from '@/lib/api-client';
import { 
  Camera, ShieldCheck, FileText, ClipboardList, 
  Gauge, Cog, ChevronRight, Loader2, AlertTriangle, 
  Plus, Trash2, Image as ImageIcon 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const FALLBACK_OPTIONS = {
  makes: [{ vehicleMakeId: '1', makeName: 'Toyota' }, { vehicleMakeId: '2', makeName: 'Mercedes' }],
  models: [{ vehicleModelId: '1', modelName: 'Corolla' }, { vehicleModelId: '2', modelName: 'Yaris' }],
  transmissions: [{ transmissionTypeId: '1', typeName: 'Manual' }, { transmissionTypeId: '2', typeName: 'Automatic' }],
  fuels: [{ fuelTypeId: '1', fuelTypeName: 'Petrol' }, { fuelTypeId: '2', fuelTypeName: 'Diesel' }],
  types: [{ vehicleTypeId: '1', typeName: 'Sedan' }, { vehicleTypeId: '2', typeName: 'SUV' }],
  sizes: [{ vehicleSizeId: '1', sizeName: 'Medium' }, { vehicleSizeId: '2', sizeName: 'Large' }],
  manufacturers: [{ manufacturerId: '1', manufacturerName: 'Toyota Plant' }]
};

export default function VehicleStep({ onComplete }: { onComplete: () => void }) {
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  
  const [registrationFile, setRegistrationFile] = useState<File | null>(null);
  const [serialFile, setSerialFile] = useState<File | null>(null);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);

  const [options, setOptions] = useState<any>({ 
    makes: [], models: [], transmissions: [], manufacturers: [], sizes: [], types: [], fuels: [] 
  });

  const [form, setForm] = useState({
    licenseNumber: '',
    vehicle: {
      registrationNumber: '',
      tankCapacity: 50,
      typeName: '',
      mileageAtStart: 0,
      mileageSinceCommissioning: 0,
      luggageMaxCapacity: 400,
      vehicleSerialNumber: '',
      sizeName: '',
      totalSeatNumber: 4,
      modelName: '',
      averageFuelConsumptionPerKm: 0.08,
      makeName: '',
      fuelTypeName: '',
      manufacturerName: '',
      vehicleAgeAtStart: 0,
      transmissionType: ''
    }
  });

  useEffect(() => {
    const load = async () => {
      try {
        const [mks, mds, trans, man, siz, typ, fls] = await Promise.all([
          vehicleApi.get('/vehicles/lookup/vehicle-makes'),
          vehicleApi.get('/vehicles/lookup/vehicle-models'),
          vehicleApi.get('/vehicles/lookup/transmission-types'),
          vehicleApi.get('/vehicles/lookup/manufacturers'),
          vehicleApi.get('/vehicles/lookup/vehicle-sizes'),
          vehicleApi.get('/vehicles/lookup/vehicle-types'),
          vehicleApi.get('/vehicles/lookup/fuel-types'),
        ]);
        setOptions({
          makes: mks.data, models: mds.data, transmissions: trans.data,
          manufacturers: man.data, sizes: siz.data, types: typ.data, fuels: fls.data
        });
      } catch { 
        setOptions(FALLBACK_OPTIONS);
      } finally { setFetching(false); }
    };
    load();
  }, []);

  const handleInputChange = (e: any) => {
    const { name, value, type } = e.target;
    const val = type === 'number' ? (value === "" ? 0 : parseFloat(value)) : value;
    if (name === 'licenseNumber') {
      setForm(prev => ({ ...prev, licenseNumber: value }));
    } else {
      setForm(prev => ({ ...prev, vehicle: { ...prev.vehicle, [name]: val } }));
    }
  };

  const handleGalleryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setGalleryFiles(prev => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const removeGalleryFile = (index: number) => {
    setGalleryFiles(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registrationFile || !serialFile) return alert("Photos justificatives manquantes.");
    
    setLoading(true);
    try {
      const fd = new FormData();
      const payload = {
        licenseNumber: form.licenseNumber,
        vehicle: {
          ...form.vehicle,
          tankCapacity: Number(form.vehicle.tankCapacity),
          totalSeatNumber: Number(form.vehicle.totalSeatNumber),
          luggageMaxCapacity: Number(form.vehicle.luggageMaxCapacity),
          averageFuelConsumptionPerKm: Number(form.vehicle.averageFuelConsumptionPerKm),
          vehicleAgeAtStart: Number(form.vehicle.vehicleAgeAtStart),
          mileageAtStart: Number(form.vehicle.mileageAtStart),
          mileageSinceCommissioning: Number(form.vehicle.mileageSinceCommissioning),
        }
      };

      fd.append('data', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
      fd.append('registrationPhoto', registrationFile);
      fd.append('serialPhoto', serialFile);
      
      // 1. Appel principal
      const res = await api.post('/api/v1/users/driver', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const vehicleId = res.data.vehicle?.id;

      // 2. Upload de la galerie (Correction du header Content-Type)
      if (galleryFiles.length > 0 && vehicleId) {
        for (const file of galleryFiles) {
          const imgFd = new FormData();
          imgFd.append('file', file);
          
          await api.post(`/api/v1/vehicles/${vehicleId}/images`, imgFd, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
        }
      }

      onComplete();
    } catch (err: any) {
        console.error("Erreur détaillée:", err.response?.data);
        alert("Erreur: " + (err.response?.data?.message || "Vérifiez les données du véhicule"));
        setErrorStatus(err.response?.status || 500);
    } finally {
        setLoading(false);
    }
  };

  if (fetching) return <div className="p-20 text-center"><Loader2 className="animate-spin mx-auto text-orange-btn" size={40} /></div>;

  return (
     <div className="space-y-6">
      {/* {errorStatus && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-red-500/10 border border-red-500/20 p-6 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-red-500" />
            <div>
               <p className="text-xs font-black uppercase text-red-500">Erreur ({errorStatus})</p>
               <p className="text-[11px] opacity-70 font-medium">Une erreur est survenue lors de l&apos;envoi. Tester la suite ?</p>
            </div>
          </div>
          <button type="button" onClick={onComplete} className="bg-foreground text-background px-6 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg hover:bg-orange-btn hover:text-white transition-all">
            Bypasser pour Test →
          </button>
        </motion.div>
      )} */}

      <form onSubmit={onSubmit} className="glass p-8 md:p-12 border-none shadow-2xl bg-background space-y-12">
        <div>
            <h1 className="text-4xl font-black italic tracking-tighter">Étape 1 : Le Véhicule</h1>
            <p className="opacity-50 font-medium italic">Enregistrez vos documents et photos de véhicule.</p>
        </div>

        {/* SECTION 1: IDENTITÉ */}
        <section className="space-y-6">
            <div className="flex items-center gap-2 text-orange-btn border-b border-orange-btn/10 pb-2">
              <ClipboardList size={18}/><h2 className="font-black uppercase text-xs tracking-widest">Identité</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-1">
                <label className="label-v">Numéro de Permis</label>
                <input required name="licenseNumber" className="input-v" placeholder="N° Permis" onChange={handleInputChange} />
              </div>
              <div className="space-y-1">
                <label className="label-v">Immatriculation</label>
                <input required name="registrationNumber" className="input-v" placeholder="Ex: LT-000-AA" onChange={handleInputChange} />
              </div>
              <div className="space-y-1">
                <label className="label-v">Numéro de Série (VIN)</label>
                <input required name="vehicleSerialNumber" className="input-v" placeholder="N° Série (VIN)" onChange={handleInputChange} />
              </div>
            </div>
        </section>

        {/* SECTION 2: RÉFÉRENTIEL */}
        <section className="space-y-6">
            <div className="flex items-center gap-2 text-orange-btn border-b border-orange-btn/10 pb-2">
              <Cog size={18}/><h2 className="font-black uppercase text-xs tracking-widest">Spécifications</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="label-v">Marque</label>
                <select required name="makeName" className="input-v" onChange={handleInputChange}>
                    <option value="">Sélectionner</option>
                    {options.makes.map((o: any) => <option key={o.vehicleMakeId || o.id} value={o.makeName}>{o.makeName}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="label-v">Modèle</label>
                <select required name="modelName" className="input-v" onChange={handleInputChange}>
                    <option value="">Sélectionner</option>
                    {options.models.map((o: any) => <option key={o.vehicleModelId || o.id} value={o.modelName}>{o.modelName}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="label-v">Constructeur</label>
                <select required name="manufacturerName" className="input-v" onChange={handleInputChange}>
                    <option value="">Sélectionner</option>
                    {options.manufacturers.map((o: any) => <option key={o.manufacturerId || o.id} value={o.manufacturerName}>{o.manufacturerName}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="label-v">Transmission</label>
                <select required name="transmissionType" className="input-v" onChange={handleInputChange}>
                    <option value="">Sélectionner</option>
                    {options.transmissions.map((o: any) => <option key={o.transmissionTypeId || o.id} value={o.typeName}>{o.typeName}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="label-v">Carburant</label>
                <select required name="fuelTypeName" className="input-v" onChange={handleInputChange}>
                    <option value="">Sélectionner</option>
                    {options.fuels.map((o: any) => <option key={o.fuelTypeId || o.id} value={o.fuelTypeName}>{o.fuelTypeName}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="label-v">Usage véhicule</label>
                <select required name="typeName" className="input-v" onChange={handleInputChange}>
                    <option value="">Sélectionner</option>
                    {options.types.map((o: any) => <option key={o.vehicleTypeId || o.id} value={o.typeName}>{o.typeName}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="label-v">Gabarit</label>
                <select required name="sizeName" className="input-v" onChange={handleInputChange}>
                    <option value="">Sélectionner</option>
                    {options.sizes.map((o: any) => <option key={o.vehicleSizeId || o.id} value={o.sizeName}>{o.sizeName}</option>)}
                </select>
              </div>
            </div>
        </section>

        {/* SECTION 3: TECH */}
        <section className="space-y-6">
            <div className="flex items-center gap-2 text-orange-btn border-b border-orange-btn/10 pb-2">
              <Gauge size={18}/><h2 className="font-black uppercase text-xs tracking-widest">Données Techniques</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="label-v">Capacité Réservoir (L)</label>
                <input type="number" name="tankCapacity" placeholder="Ex: 50" className="input-v" onChange={handleInputChange} />
              </div>
              <div className="space-y-1">
                <label className="label-v">Kilométrage Actuel</label>
                <input type="number" name="mileageSinceCommissioning" placeholder="Ex: 12000" className="input-v" onChange={handleInputChange} />
              </div>
              <div className="space-y-1">
                <label className="label-v">Nombre de Places</label>
                <input type="number" name="totalSeatNumber" placeholder="Ex: 4" className="input-v" onChange={handleInputChange} />
              </div>
              <div className="space-y-1">
                <label className="label-v">Consommation (L/km)</label>
                <input type="number" step="0.01" name="averageFuelConsumptionPerKm" placeholder="Ex: 0.08" className="input-v" onChange={handleInputChange} />
              </div>
            </div>
        </section>

        {/* SECTION 4: MÉDIAS OBLIGATOIRES */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <label className={`flex flex-col items-center justify-center border-2 border-dashed rounded-[32px] p-8 cursor-pointer transition-all ${registrationFile ? 'border-green-500 bg-green-500/5' : 'border-foreground/10 hover:border-orange-btn'}`}>
              <FileText className={registrationFile ? 'text-green-500' : 'opacity-20'} />
              <span className="text-[10px] font-black mt-2 uppercase text-center">{registrationFile ? registrationFile.name : "Scanner Carte Grise"}</span>
              <input type="file" hidden accept="image/*" onChange={e => setRegistrationFile(e.target.files?.[0] || null)} />
            </label>
            <label className={`flex flex-col items-center justify-center border-2 border-dashed rounded-[32px] p-8 cursor-pointer transition-all ${serialFile ? 'border-green-500 bg-green-500/5' : 'border-foreground/10 hover:border-orange-btn'}`}>
              <ShieldCheck className={serialFile ? 'text-green-500' : 'opacity-20'} />
              <span className="text-[10px] font-black mt-2 uppercase text-center">{serialFile ? serialFile.name : "Photo N° Série (VIN)"}</span>
              <input type="file" hidden accept="image/*" onChange={e => setSerialFile(e.target.files?.[0] || null)} />
            </label>
        </section>

        {/* SECTION 5: GALERIE PHOTOS */}
        <section className="space-y-6">
            <div className="flex items-center gap-2 text-orange-btn border-b border-orange-btn/10 pb-2">
              <ImageIcon size={18}/><h2 className="font-black uppercase text-xs tracking-widest">Galerie d&apos;illustrations (Optionnel)</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {galleryFiles.map((file, index) => (
                <div key={index} className="relative aspect-square rounded-2xl overflow-hidden group shadow-md border border-foreground/5">
                  <img src={URL.createObjectURL(file)} className="w-full h-full object-cover" alt="" />
                  <button type="button" onClick={() => removeGalleryFile(index)} className="absolute inset-0 bg-red-500/80 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Trash2 size={24}/>
                  </button>
                </div>
              ))}
              <label className="aspect-square border-2 border-dashed border-foreground/10 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-orange-btn/5 transition-colors group">
                <Plus className="text-foreground/20 group-hover:text-orange-btn transition-colors" />
                <span className="text-[8px] font-black uppercase mt-1 opacity-20 group-hover:opacity-100">Ajouter</span>
                <input type="file" hidden multiple accept="image/*" onChange={handleGalleryChange} />
              </label>
            </div>
        </section>

        <button disabled={loading} type="submit" className="w-full bg-orange-btn text-white py-6 rounded-3xl font-black uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl hover:scale-[1.01] active:scale-95 transition-all">
            {loading ? <Loader2 className="animate-spin" /> : <>Confirmer l&apos;inscription véhicule <ChevronRight /></>}
        </button>

        <style jsx>{`
            .input-v { width: 100%; background: rgba(128, 128, 128, 0.1); color: var(--foreground); border: 1px solid var(--glass-border); padding: 1rem; border-radius: 1rem; outline: none; font-weight: 700; appearance: auto; transition: all 0.2s; }
            .input-v:focus { border-color: #FF8C00; background: transparent; }
            .label-v { font-size: 10px; font-weight: 900; text-transform: uppercase; opacity: 0.4; margin-left: 0.5rem; display: block; margin-bottom: 0.25rem; }
        `}</style>
      </form>
    </div>
  );
}