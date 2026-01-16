import { UserRole } from "@/types";

// Types pour les notifications
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  read: boolean;
  date: string;
}

// Données Mockées
const MOCK_NOTIFICATIONS: Notification[] = [
  { id: '1', title: 'Bienvenue !', message: 'Ravi de vous compter parmi nous.', type: 'SUCCESS', read: false, date: 'Il y a 2 min' },
  { id: '2', title: 'Mise à jour système', message: 'Maintenance prévue ce soir à 23h.', type: 'INFO', read: true, date: 'Hier' },
  { id: '3', title: 'Paiement reçu', message: 'Votre course a été réglée avec succès.', type: 'SUCCESS', read: true, date: '12 Oct' },
  { id: '4', title: 'Alerte Trafic', message: 'Bouchons signalés vers Akwa.', type: 'WARNING', read: false, date: '10 Oct' },
];

export const userService = {
  // Récupérer les notifs
  getNotifications: async (): Promise<Notification[]> => {
    return new Promise((resolve) => setTimeout(() => resolve([...MOCK_NOTIFICATIONS]), 500));
  },

  // Marquer comme lu
  markAsRead: async (id: string) => {
    // Dans une vraie app, appel API ici
    const index = MOCK_NOTIFICATIONS.findIndex(n => n.id === id);
    if (index > -1) MOCK_NOTIFICATIONS[index].read = true;
  },

  // Supprimer une notif
  deleteNotification: async (id: string) => {
    const index = MOCK_NOTIFICATIONS.findIndex(n => n.id === id);
    if (index > -1) MOCK_NOTIFICATIONS.splice(index, 1);
  },

  // Mettre à jour le profil
  updateProfile: async (userId: string, data: any) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // On met à jour le localStorage pour simuler la persistance
        const stored = localStorage.getItem('user');
        if (stored) {
          const user = JSON.parse(stored);
          const updated = { ...user, ...data };
          localStorage.setItem('user', JSON.stringify(updated));
          resolve(updated);
        } else {
          resolve(data);
        }
      }, 1000);
    });
  }
};