import { createContext, useCallback, useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/hooks/useAuth";
import type { Trip, TripInput } from "@/models/trip";
import {
    createTrip as createTripDocument,
    deleteTrip as deleteTripDocument,
    subscribeToTrips,
    toTripMessage,
    updateTrip as updateTripDocument,
} from "@/services/tripService";

export type TripsState =
    | { status: "loading" }
    | { status: "error"; message: string }
    | { status: "success"; trips: Trip[] };

export interface TripsContextType {
    state: TripsState;
    trips: Trip[];
    reload: () => void;
    addTrip: (trip: TripInput) => Promise<string | undefined>;
    updateTrip: (tripId: string, trip: TripInput) => Promise<string | undefined>;
    removeTrip: (tripId: string) => Promise<string | undefined>;
}

export const TripsContext = createContext<TripsContextType | undefined>(undefined);

export function TripsProvider({ children }: { children: ReactNode }) {
    const { user, initializing } = useAuth();
    const uid = user?.uid;
    const [subscription, setSubscription] = useState<{
        uid: string;
        state: TripsState;
    }>();
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (initializing || !uid) return;
        let active = true;

        const unsubscribe = subscribeToTrips(
            uid,
            (trips) => {
                if (active) setSubscription({ uid, state: { status: "success", trips } });
            },
            (message) => {
                if (active) setSubscription({ uid, state: { status: "error", message } });
            },
        );
        return () => {
            active = false;
            unsubscribe();
        };
    }, [initializing, uid, attempt]);

    const state: TripsState = initializing
        ? { status: "loading" }
        : !uid
          ? { status: "success", trips: [] }
          : subscription?.uid === uid
            ? subscription.state
            : { status: "loading" };

    const reload = useCallback(() => {
        setSubscription(undefined);
        setAttempt((value) => value + 1);
    }, []);

    const write = useCallback(
        async (action: (userId: string) => Promise<unknown>): Promise<string | undefined> => {
            if (!uid) return "Vous devez être connecté pour gérer vos sorties.";
            try {
                await action(uid);
                return undefined;
            } catch (error) {
                return toTripMessage(error);
            }
        },
        [uid],
    );

    const addTrip = useCallback(
        (trip: TripInput) => write((userId) => createTripDocument(userId, trip)),
        [write],
    );
    const updateTrip = useCallback(
        (tripId: string, trip: TripInput) =>
            write((userId) => updateTripDocument(userId, tripId, trip)),
        [write],
    );
    const removeTrip = useCallback(
        (tripId: string) => write((userId) => deleteTripDocument(userId, tripId)),
        [write],
    );
    const trips = state.status === "success" ? state.trips : [];

    return (
        <TripsContext.Provider value={{ state, trips, reload, addTrip, updateTrip, removeTrip }}>
            {children}
        </TripsContext.Provider>
    );
}