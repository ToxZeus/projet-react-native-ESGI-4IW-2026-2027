import { createContext, useState, ReactNode } from 'react';
import type { Trip } from '../models/trip';

export interface TripsContextType {
    trips: Trip[];
    addTrip: (trip: Trip) => void;
    removeTrip: (tripId: string) => void;
}

export const TripsContext = createContext<TripsContextType | undefined>(undefined);

export const TripsProvider = ({ children }: { children: ReactNode }) => {
    const [trips, setTrips] = useState<Trip[]>([]);

    const addTrip = (trip: Trip) => {
        setTrips((prevTrips) => [...prevTrips, trip]);
    }

    const removeTrip = (tripId: string) => {
        setTrips((prevTrips) => prevTrips.filter((trip) => trip.id !== tripId));
    }

    return (
        <TripsContext.Provider value={{ trips, addTrip, removeTrip }}>
            {children}
        </TripsContext.Provider>
    );
}