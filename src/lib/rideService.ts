import { RideStatus } from '@/types';

const RIDES_KEY = 'ride_go_rides_v2';

export const rideService = {
  createRide: async (passengerId: string, passengerName: string, from: string, to: string, price: number, pickupCoords?: {lat: string, lon: string}): Promise<any> => {
    const rides = rideService.getAllRides();
    const newRide = {
      id: Math.random().toString(36).substr(2, 9),
      passengerId,
      passengerName,
      from,
      to,
      price,
      status: 'SEARCHING' as RideStatus,
      proposals: [],
      driverId: null,
      pickupCoords: {
        lat: pickupCoords?.lat || "3.84",
        lon: pickupCoords?.lon || "11.50"
      },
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
      const ride = rides[index];
      const alreadyProposed = ride.proposals.some((p: any) => p.id === driver.id);
      
      if (!alreadyProposed) {
        const baseLat = parseFloat(ride.pickupCoords?.lat || "3.84");
        const baseLon = parseFloat(ride.pickupCoords?.lon || "11.50");
        
        // Sécurité contre les inputs vides qui génèrent du NaN
        const safeLat = isNaN(baseLat) ? 3.84 : baseLat;
        const safeLon = isNaN(baseLon) ? 11.50 : baseLon;

        const randomLat = safeLat + (Math.random() - 0.5) * 0.02;
        const randomLon = safeLon + (Math.random() - 0.5) * 0.02;

        ride.proposals.push({ 
          ...driver, 
          lat: randomLat.toFixed(6), 
          lon: randomLon.toFixed(6) 
        });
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

  clearRide: (rideId: string) => {
    const rides = rideService.getAllRides();
    const filtered = rides.filter(r => r.id !== rideId);
    localStorage.setItem(RIDES_KEY, JSON.stringify(filtered));
  }
};