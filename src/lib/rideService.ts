import { RideStatus } from '@/types';

const RIDES_KEY = 'ride_go_rides_v2';

export const rideService = {
  createRide: async (passengerId: string, passengerName: string, from: string, to: string, price: number): Promise<any> => {
    const rides = rideService.getAllRides();
    const newRide = {
      id: Math.random().toString(36).substr(2, 9),
      passengerId,
      passengerName,
      from,
      to,
      price,
      status: 'SEARCHING',
      proposals: [],
      driverId: null,
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem(RIDES_KEY, JSON.stringify([...rides, newRide]));
    return newRide;
  },

  getAllRides: (): any[] => {
    if (typeof window === 'undefined') return [];
    const rides = localStorage.getItem(RIDES_KEY);
    return rides ? JSON.parse(rides) : [];
  },

  getRideById: (id: string): any => {
    const rides = rideService.getAllRides();
    return rides.find(r => r.id === id);
  },

  proposeToRide: async (rideId: string, driver: any) => {
    const rides = rideService.getAllRides();
    const index = rides.findIndex(r => r.id === rideId);
    if (index !== -1) {
      const alreadyProposed = rides[index].proposals.some((p: any) => p.id === driver.id);
      if (!alreadyProposed) {
        rides[index].proposals.push({ ...driver, lat: 3.84, lng: 11.50 });
        localStorage.setItem(RIDES_KEY, JSON.stringify(rides));
      }
    }
  },

  selectDriver: async (rideId: string, driverId: string) => {
    const rides = rideService.getAllRides();
    const index = rides.findIndex(r => r.id === rideId);
    if (index !== -1) {
      rides[index].status = 'WAITING_CONFIRMATION';
      rides[index].driverId = driverId;
      localStorage.setItem(RIDES_KEY, JSON.stringify(rides));
      return rides[index];
    }
    return null;
  },

  driverConfirmRide: async (rideId: string) => {
    const rides = rideService.getAllRides();
    const index = rides.findIndex(r => r.id === rideId);
    if (index !== -1) {
      rides[index].status = 'ACCEPTED';
      localStorage.setItem(RIDES_KEY, JSON.stringify(rides));
      return rides[index];
    }
    return null;
  },

  updateRideStatus: async (rideId: string, status: RideStatus) => {
    const rides = rideService.getAllRides();
    const index = rides.findIndex(r => r.id === rideId);
    if (index !== -1) {
      rides[index].status = status;
      localStorage.setItem(RIDES_KEY, JSON.stringify(rides));
    }
  },

  // Supprimer la course du radar après complétion mutuelle
  clearRide: (rideId: string) => {
    const rides = rideService.getAllRides();
    const filtered = rides.filter(r => r.id !== rideId);
    localStorage.setItem(RIDES_KEY, JSON.stringify(filtered));
  }
};