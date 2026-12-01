import { FirebaseError } from "firebase/app";
import {
  collection, deleteDoc, doc, onSnapshot, orderBy, query, runTransaction, updateDoc,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { getSpotNoteError, parseSpotInput, type Spot, type SpotInput } from "@/models/spot";
import { db } from "@/services/firebase";

function spotsCollection(uid: string) {
  return collection(db, "users", uid, "spots");
}

function toSpot(snapshot: QueryDocumentSnapshot): Spot {
  const data = snapshot.data() as SpotInput;
  return {
    id: snapshot.id,
    stationId: data.stationId,
    name: data.name,
    latitude: data.latitude,
    longitude: data.longitude,
    note: data.note,
  };
}

export function subscribeToSpots(
  uid: string,
  onChange: (spots: Spot[]) => void,
  onError: (message: string) => void,
): () => void {
  return onSnapshot(
    query(spotsCollection(uid), orderBy("name", "asc")),
    (snapshot) => onChange(snapshot.docs.map(toSpot)),
    (error) => onError(toSpotMessage(error)),
  );
}

export async function createSpot(uid: string, input: SpotInput): Promise<string> {
  const result = parseSpotInput(input);
  if (!result.ok) throw new Error(result.error);
  const reference = doc(spotsCollection(uid), result.input.stationId);
  // Deux enregistrements simultanés ne créent ni doublon ni écrasement de la note.
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(reference);
    if (!snapshot.exists()) transaction.set(reference, result.input);
  });
  return reference.id;
}

export function updateSpot(uid: string, id: string, note: string): Promise<void> {
  const error = getSpotNoteError(note);
  if (error) return Promise.reject(new Error(error));
  // updateDoc échoue si le coin a été retiré : il ne recrée pas un document partiel.
  return updateDoc(doc(spotsCollection(uid), id), { note: note.trim() });
}

export function deleteSpot(uid: string, id: string): Promise<void> {
  return deleteDoc(doc(spotsCollection(uid), id));
}

export function toSpotMessage(error: unknown): string {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case "permission-denied":
        return "Accès refusé : vérifiez les règles Firestore de vos coins de pêche.";
      case "unavailable":
        return "Serveur injoignable. Vérifiez votre connexion et réessayez.";
      case "not-found":
        return "Ce coin a été retiré. Rechargez vos coins de pêche.";
    }
  }
  return "Une erreur est survenue avec vos coins de pêche. Réessayez.";
}
