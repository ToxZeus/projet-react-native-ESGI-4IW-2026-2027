import { FirebaseError } from "firebase/app";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import type { Trip, TripInput } from "@/models/trip";
import { db } from "@/services/firebase";

type TripDocument = Omit<Trip, "id">;

function tripsCollection(uid: string) {
  return collection(db, "users", uid, "trips");
}

function toTrip(snapshot: QueryDocumentSnapshot): Trip {
  const data = snapshot.data() as TripDocument;
  return {
    id: snapshot.id,
    name: data.name,
    destination: data.destination,
    startDate: data.startDate,
    endDate: data.endDate,
  };
}

export function subscribeToTrips(
  uid: string,
  onChange: (trips: Trip[]) => void,
  onError: (message: string) => void,
): () => void {
  return onSnapshot(
    query(tripsCollection(uid), orderBy("startDate", "asc")),
    (snapshot) => onChange(snapshot.docs.map(toTrip)),
    (error) => onError(toTripMessage(error)),
  );
}

export async function createTrip(uid: string, input: TripInput): Promise<string> {
  const reference = await addDoc(tripsCollection(uid), input);
  return reference.id;
}

export function updateTrip(uid: string, id: string, input: TripInput): Promise<void> {
  return setDoc(doc(tripsCollection(uid), id), input);
}

export function deleteTrip(uid: string, id: string): Promise<void> {
  return deleteDoc(doc(tripsCollection(uid), id));
}

export function toTripMessage(error: unknown): string {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case "permission-denied":
        return "Accès refusé : vérifiez les règles Firestore de vos sorties.";
      case "unavailable":
        return "Serveur injoignable. Vérifiez votre connexion et réessayez.";
    }
  }
  return "Une erreur est survenue avec vos sorties. Réessayez.";
}
