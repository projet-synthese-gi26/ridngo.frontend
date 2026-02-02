import api from './api-client';
import { 
  OfferResponse, FareResponse, RideResponse, 
  CreateOfferRequest, FareRequest, RideTrackingResponse, Wallet 
} from '@/types/api';

export const rideService = {
  // 1. Estimation
  estimateFare: async (pickup: string, destination: string): Promise<FareResponse> => {
    const body = {
      depart: pickup,
      arrivee: destination,
      heure: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      meteo: 0,
      type_zone: 0,
      congestion_user: 0
    };
    const response = await api.post<FareResponse>('/api/v1/fares/estimate', body);
    return response.data;
  },

  // 2. Publication
  createOffer: async (start: string, end: string, price: number): Promise<OfferResponse> => {
    const response = await api.post<OfferResponse>('/api/v1/offers', {
      startPoint: start,
      endPoint: end,
      price: price
    });
    console.log('Offre créée:', response.data);
    return response.data;
  },

  // 3. Récupérer les offres (Radar)
  getAvailableOffers: async (page = 0, size = 10): Promise<OfferResponse[]> => {
    const response = await api.get<OfferResponse[]>(`/api/v1/offers/available?page=${page}&size=${size}`);
    return response.data;
  },

  // 4. Handshake : Chauffeur postule
  applyToOffer: async (offerId: string): Promise<OfferResponse> => {
    const response = await api.post<OfferResponse>(`/api/v1/offers/${offerId}/apply`);
    return response.data;
  },

  // 3. Polling Bids (Passager)
  getOfferBids: async (offerId: string): Promise<OfferResponse> => {
    console.log('getOfferBids', offerId);
    const response = await api.get<OfferResponse>(`/api/v1/offers/${offerId}/bids`);
    return response.data;
  },

  // 4. Handshake Step 1 : Passager sélectionne un driver
  selectDriver: async (offerId: string, driverId: string): Promise<OfferResponse> => {
    const response = await api.patch<OfferResponse>(`/api/v1/offers/${offerId}/select-driver?driverId=${driverId}`);
    return response.data;
  },

  // 5. Handshake Step 2 : Driver accepte définitivement
  driverAccepts: async (offerId: string, driverId: string): Promise<RideResponse> => {
    const response = await api.post<RideResponse>(`/api/v1/offers/${offerId}/accept?driverId=${driverId}`);
    return response.data;
  },

  // 6. Tracking Position
  getTrackingInfo: async (rideId: string): Promise<RideTrackingResponse> => {
    const response = await api.get<RideTrackingResponse>(`/api/v1/trips/${rideId}/location`);
    return response.data;
  },

  // Terminer la course (Changement d'état Trip)
  updateRideStatus: async (rideId: string, status: 'ONGOING' | 'COMPLETED' | 'CANCELLED'): Promise<RideResponse> => {
    const response = await api.patch<RideResponse>(`/api/v1/trips/${rideId}/status`, { status });
    return response.data;
  },

  // Noter le chauffeur (Après COMPLETED)
  postReview: async (rideId: string, stars: number, comment: string) => {
    const response = await api.post(`/api/v1/reviews/ride/${rideId}`, { stars, comment });
    return response.data;
  },

  getOfferById: async (id: string) => (await api.get<OfferResponse>(`/api/v1/offers/${id}`)).data,
  getMyWallet: async () => (await api.get<Wallet>('/api/v1/wallets/me')).data,
  getRideDetails: async (rideId: string) => (await api.get<RideResponse>(`/api/v1/trips/${rideId}`)).data,

  getRideByOffer: async (offerId: string) => (await api.get<RideResponse>(`/api/v1/offers/${offerId}/ride`)).data,

  // Récupérer l'historique (paginé)
  getMyHistory: async (page = 0, size = 10): Promise<RideResponse[]> => {
    const response = await api.get<RideResponse[]>(`/api/v1/trips/history?page=${page}&size=${size}`);
    return response.data;
  },

  // Récupérer la course active du driver
  getCurrentRide: async (): Promise<RideResponse | null> => {
    const res = await api.get<RideResponse>('/api/v1/trips/driver/current');
    return res.data;
  },

  getCurrentPassengerRide: async (): Promise<RideResponse | null> => {
    try {
      const response = await api.get<RideResponse[]>('/api/v1/trips/history?page=0&size=1');
      const latest = response.data[0];
      if (latest && (latest.state === 'CREATED' || latest.state === 'ONGOING')) {
        return latest;
      }
      return null;
    } catch (e) { return null; }
  },

  // Terminer la course (Uniquement passager)
  completeRide: async (rideId: string) => {
    return (await api.patch(`/api/v1/trips/${rideId}/status`, { status: 'COMPLETED' })).data;
  },
};