import React from 'react';
import { MapPin, Navigation, Search, HelpCircle, Globe, ChevronDown, Car, Bus, Key, ShieldCheck, Clock, Banknote } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bleu-nuit text-blanc-casse font-sans selection:bg-orange-btn/30">
      
      {/* --- HEADER / NAVBAR --- */}
      <nav className="flex items-center justify-between px-6 md:px-12 py-5 bg-bleu-nuit/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-50">
        <div className="flex items-center gap-2 text-2xl font-black tracking-tighter">
          <span className="bg-orange-btn text-bleu-nuit px-2 rounded-lg">R</span>
          <span className="text-white">Ride&Go</span>
        </div>
        
        <div className="hidden lg:flex items-center gap-10 text-[15px] font-medium text-gray-300">
          <a href="#" className="hover:text-orange-btn transition-colors">Accueil</a>
          <a href="#" className="hover:text-orange-btn transition-colors">Calculateur de tarif</a>
          <div className="group relative flex items-center gap-1 cursor-pointer hover:text-orange-btn transition-colors">
            <HelpCircle size={18} /> Aide <ChevronDown size={14} className="group-hover:rotate-180 transition-transform" />
          </div>
          <div className="flex items-center gap-1 cursor-pointer">
            <Globe size={18} /> FR <ChevronDown size={14} />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="hidden sm:block px-5 py-2.5 rounded-xl font-semibold hover:bg-white/5 transition">Connexion</button>
          <button className="px-6 py-2.5 bg-orange-btn rounded-xl font-bold text-bleu-nuit shadow-[0_0_20px_rgba(255,140,0,0.3)] hover:scale-105 active:scale-95 transition-all">
            Devenir Chauffeur
          </button>
        </div>
      </nav>

      {/* --- HERO SECTION (SEARCH-FIRST) --- */}
      <main className="relative min-h-[90vh] flex flex-col items-center justify-center px-4 overflow-hidden">
        
        {/* Banner Image Contextuelle (Afrique Moderne) */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-bleu-nuit/40 via-bleu-nuit/80 to-bleu-nuit z-10"></div>
          <img 
            src="/background.jpeg"
            alt="Modern African City" 
            className="w-full h-full object-cover scale-105"
          />
        </div>

        <div className="relative z-20 w-full max-w-5xl mx-auto">
          {/* Slogan */}
          <div className="text-center mb-10 space-y-4">
            <h1 className="text-4xl md:text-6xl font-black text-white leading-tight">
              Bougez en toute <span className="text-orange-btn underline decoration-white/20 underline-offset-8">liberté</span>
            </h1>
            <p className="text-gray-300 text-lg md:text-xl max-w-2xl mx-auto font-light">
              Le premier service de transport qui vous laisse fixer votre propre prix. Sûr, local et fiable.
            </p>
          </div>

          {/* Search-First Box (Glassmorphism) */}
          <div className="glass shadow-[0_32px_64px_-15px_rgba(0,0,0,0.5)] overflow-hidden">
            {/* Service Tabs */}
            <div className="flex border-b border-white/10">
              <button className="flex-1 py-4 flex items-center justify-center gap-2 bg-white/5 border-b-2 border-orange-btn text-orange-btn font-bold">
                <Car size={20} /> Course
              </button>
              <button className="flex-1 py-4 flex items-center justify-center gap-2 hover:bg-white/5 transition text-gray-400 font-medium">
                <Bus size={20} /> Agence
              </button>
              <button className="flex-1 py-4 flex items-center justify-center gap-2 hover:bg-white/5 transition text-gray-400 font-medium">
                <Key size={20} /> Location
              </button>
            </div>

            {/* Main Inputs */}
            <div className="p-6 md:p-10 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400 ml-1">Point de départ</label>
                  <div className="relative group">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-btn group-focus-within:scale-110 transition-transform" size={22} />
                    <input 
                      type="text" 
                      placeholder="Ex: Akwa, Douala" 
                      className="w-full bg-bleu-nuit/50 border border-white/10 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-2 focus:ring-orange-btn focus:bg-bleu-nuit transition-all text-lg"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400 ml-1">Destination</label>
                  <div className="relative group">
                    <Navigation className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-btn group-focus-within:scale-110 transition-transform" size={22} />
                    <input 
                      type="text" 
                      placeholder="Où allez-vous ?" 
                      className="w-full bg-bleu-nuit/50 border border-white/10 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-2 focus:ring-orange-btn focus:bg-bleu-nuit transition-all text-lg"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-4 pt-4">
                 <button className="flex-[2] bg-orange-btn text-bleu-nuit py-5 rounded-2xl font-black text-xl shadow-lg hover:shadow-orange-btn/20 hover:-translate-y-1 transition-all flex items-center justify-center gap-3">
                    <Search size={24} />
                    VOIR LES PRIX
                 </button>
                 <button className="flex-1 bg-white/10 backdrop-blur-sm border border-white/10 py-5 rounded-2xl font-bold hover:bg-white/20 transition text-lg">
                    Planifier
                 </button>
              </div>
            </div>
          </div>

          {/* Confiance locale (Values) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 px-4">
            {[
              { icon: <ShieldCheck className="text-orange-btn" />, label: "Sûreté Garantie" },
              { icon: <Banknote className="text-orange-btn" />, label: "Prix Négociables" },
              { icon: <Clock className="text-orange-btn" />, label: "Support 24/7" },
              { icon: <Car className="text-orange-btn" />, label: "Véhicules Vérifiés" },
            ].map((v, i) => (
              <div key={i} className="flex flex-col items-center gap-2 bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/5 text-center">
                {v.icon}
                <span className="text-xs font-bold uppercase tracking-tighter">{v.label}</span>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* --- SECTION NOS SERVICES (Grille moderne) --- */}
      <section className="py-24 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
          <div className="space-y-4">
            <h2 className="text-orange-btn font-bold tracking-[0.2em] text-sm uppercase">Nos Solutions</h2>
            <p className="text-4xl md:text-5xl font-black text-white">Conçu pour votre <br/> quotidien en Afrique</p>
          </div>
          <p className="text-gray-400 max-w-sm">Qu&apos;il s&apos;agisse d&apos;une course rapide en ville ou d&apos;un voyage interurbain, nous avons le véhicule qu&apos;il vous faut.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { title: "Course Urbaine", desc: "La solution la plus rapide pour vos déplacements quotidiens en ville.", icon: <Car size={40}/> },
            { title: "Agence de Voyage", desc: "Réservez vos places dans les meilleures agences partenaires.", icon: <Bus size={40}/> },
            { title: "Location Privée", desc: "Voitures de luxe ou utilitaires pour vos événements et besoins pros.", icon: <Key size={40}/> }
          ].map((service, i) => (
            <div key={i} className="glass p-10 group hover:bg-white/10 transition-all border-b-4 border-b-transparent hover:border-b-orange-btn">
              <div className="mb-8 p-4 bg-orange-btn/10 rounded-2xl w-fit group-hover:scale-110 transition-transform">
                <div className="text-orange-btn">{service.icon}</div>
              </div>
              <h3 className="text-2xl font-bold mb-4 text-white">{service.title}</h3>
              <p className="text-gray-400 leading-relaxed">{service.desc}</p>
              <button className="mt-8 text-orange-btn font-bold flex items-center gap-2 group-hover:gap-4 transition-all">
                En savoir plus <span className="text-xl">→</span>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Footer minimaliste */}
      <footer className="py-12 border-t border-white/5 text-center text-gray-500 text-sm">
        <p>&copy; 2024 Ride&Go Africa. Tous droits réservés.</p>
      </footer>
    </div>
  );
}