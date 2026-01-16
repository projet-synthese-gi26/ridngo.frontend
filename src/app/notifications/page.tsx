/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useState, useEffect } from 'react';
import { ArrowLeft, Check, Trash2, ChevronDown, ChevronUp, Mail } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { userService, Notification } from '@/lib/userService';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'UNREAD'>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const data = await userService.getNotifications();
    setNotifications(data);
    setLoading(false);
  };

  const handleMarkRead = async (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    await userService.markAsRead(id);
  };

  const handleDelete = async (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setNotifications(prev => prev.filter(n => n.id !== id));
    if (expandedId === id) setExpandedId(null);
    await userService.deleteNotification(id);
  };

  const toggleExpand = (id: string, isRead: boolean) => {
    if (expandedId === id) {
      setExpandedId(null);
    } else {
      setExpandedId(id);
      if (!isRead) handleMarkRead(id);
    }
  };

  // Compteurs
  const totalCount = notifications.length;
  const unreadCount = notifications.filter(n => !n.read).length;
  const filteredNotifs = filter === 'ALL' ? notifications : notifications.filter(n => !n.read);

  return (
    <div className="h-screen bg-background flex flex-col font-sans text-foreground overflow-hidden">
      
      {/* --- HEADER (Style Identique à Landing Page Navbar) --- */}
      <nav className="flex-none flex items-center justify-between px-6 md:px-12 py-5 bg-background/80 backdrop-blur-md border-b border-foreground/5 z-50">
        
        {/* Gauche : Retour + Titre */}
        <div className="flex items-center gap-4">
          <Link href="/" className="hover:text-orange-btn transition-colors">
            <ArrowLeft size={24} />
          </Link>
          <h1 className="text-2xl font-black tracking-tighter flex items-center gap-2">
            Messagerie
          </h1>
        </div>

        {/* Droite : Filtres avec Stats intégrées */}
        <div className="flex bg-foreground/5 p-1 rounded-xl">
           <button 
             onClick={() => setFilter('ALL')} 
             className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${filter === 'ALL' ? 'bg-white shadow-sm text-orange-btn' : 'opacity-40 hover:opacity-100'}`}
           >
             Tous <span className="opacity-50">({totalCount})</span>
           </button>
           
           <button 
             onClick={() => setFilter('UNREAD')} 
             className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${filter === 'UNREAD' ? 'bg-white shadow-sm text-orange-btn' : 'opacity-40 hover:opacity-100'}`}
           >
             Non lus <span className={`${unreadCount > 0 ? 'text-orange-btn' : ''}`}>({unreadCount})</span>
           </button>
        </div>
      </nav>

      {/* --- LISTE SCROLLABLE --- */}
      <div className="flex-1 overflow-y-auto no-scrollbar bg-foreground/5 p-4 md:p-6">
        <div className="max-w-3xl mx-auto space-y-3">
          {loading ? (
             <div className="text-center py-20 opacity-40 text-xs font-bold uppercase tracking-widest animate-pulse">Chargement...</div>
          ) : filteredNotifs.length === 0 ? (
             <div className="text-center py-20 opacity-30 flex flex-col items-center">
                <Mail size={40} className="mb-2 opacity-50" />
                <span className="text-sm font-medium">Aucun message.</span>
             </div>
          ) : (
             filteredNotifs.map((notif) => {
               const isExpanded = expandedId === notif.id;
               
               return (
                 <div 
                   key={notif.id}
                   onClick={() => toggleExpand(notif.id, notif.read)}
                   className={`
                     group relative bg-background rounded-2xl border transition-all cursor-pointer overflow-hidden
                     ${!notif.read ? 'border-orange-btn/30 shadow-[0_4px_20px_-10px_rgba(255,140,0,0.2)]' : 'border-transparent shadow-sm hover:shadow-md opacity-90'}
                   `}
                 >
                   {/* Barre latérale Non-Lu */}
                   {!notif.read && <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-orange-btn" />}

                   <div className="p-4 pl-5">
                      {/* Entête Message */}
                      <div className="flex items-start justify-between gap-4">
                         <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 mb-1">
                               {!notif.read && <div className="w-2 h-2 rounded-full bg-orange-btn animate-pulse shrink-0" />}
                               <h3 className={`text-sm truncate ${!notif.read ? 'font-black' : 'font-bold opacity-70'}`}>{notif.title}</h3>
                            </div>
                         </div>
                         <div className="flex items-center gap-3 shrink-0">
                            <span className="text-[10px] font-bold opacity-30 uppercase tracking-widest">{notif.date}</span>
                            {isExpanded ? <ChevronUp size={16} className="opacity-30"/> : <ChevronDown size={16} className="opacity-30"/>}
                         </div>
                      </div>

                      {/* Contenu Accordéon */}
                      <AnimatePresence initial={false}>
                        {isExpanded ? (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="pt-3 pb-2 text-sm opacity-80 leading-relaxed whitespace-pre-wrap break-words border-t border-foreground/5 mt-3">
                              {notif.message}
                            </div>
                            
                            <div className="flex justify-end gap-3 pt-2">
                               {!notif.read && (
                                 <button onClick={(e) => handleMarkRead(notif.id, e)} className="px-3 py-1.5 bg-green-500/10 text-green-600 rounded-lg text-xs font-black uppercase flex items-center gap-2 hover:bg-green-500 hover:text-white transition-colors">
                                   <Check size={14} /> Marquer lu
                                 </button>
                               )}
                               <button onClick={(e) => handleDelete(notif.id, e)} className="px-3 py-1.5 bg-red-500/10 text-red-600 rounded-lg text-xs font-black uppercase flex items-center gap-2 hover:bg-red-500 hover:text-white transition-colors">
                                 <Trash2 size={14} /> Supprimer
                               </button>
                            </div>
                          </motion.div>
                        ) : (
                          <p className={`text-xs mt-1 truncate ${!notif.read ? 'opacity-80' : 'opacity-50'}`}>
                             {notif.message}
                          </p>
                        )}
                      </AnimatePresence>
                   </div>
                 </div>
               );
             })
          )}
        </div>
      </div>
    </div>
  );
}