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
  Timestamp,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import type { Catch, CatchInput, Species } from "@/models/catch";
import { db } from "@/services/firebase";

// Le document tel qu'il est stocké dans Firestore : la date est un Timestamp.
type CatchDocument = {
  species: Species;
  lengthCm: number;
  caughtAt: Timestamp;
  spotName: string;
  latitude: number;
  longitude: number;
  weightKg?: number;
  photoUri?: string;
};

// Chaque utilisateur range ses prises sous son identifiant : users/{uid}/catches.
function catchesCollection(uid: string) {
  return collection(db, "users", uid, "catches");
}

function toCatch(snapshot: QueryDocumentSnapshot): Catch {
  const data = snapshot.data() as CatchDocument;
  return {
    id: snapshot.id,
    species: data.species,
    lengthCm: data.lengthCm,
    caughtAt: data.caughtAt.toDate().toISOString(),
    spotName: data.spotName,
    latitude: data.latitude,
    longitude: data.longitude,
    weightKg: data.weightKg,
    photoUri: data.photoUri,
  };
}

// Firestore refuse les valeurs undefined : les champs facultatifs ne sont écrits que s'ils existent.
function toDocument(input: CatchInput): CatchDocument {
  const document: CatchDocument = {
    species: input.species,
    lengthCm: input.lengthCm,
    caughtAt: Timestamp.fromDate(new Date(input.caughtAt)),
    spotName: input.spotName.trim(),
    latitude: input.latitude,
    longitude: input.longitude,
  };
  if (input.weightKg !== undefined) document.weightKg = input.weightKg;
  if (input.photoUri !== undefined) document.photoUri = input.photoUri;
  return document;
}

// Lecture en temps réel : onChange est rappelé à chaque modification de la collection.
// Renvoie la fonction qui arrête l'écoute.
export function subscribeToCatches(
  uid: string,
  onChange: (catches: Catch[]) => void,
  onError: (message: string) => void,
): () => void {
  return onSnapshot(
    query(catchesCollection(uid), orderBy("caughtAt", "desc")),
    (snapshot) => onChange(snapshot.docs.map(toCatch)),
    (error) => onError(toCatchMessage(error)),
  );
}

export async function createCatch(uid: string, input: CatchInput): Promise<string> {
  const reference = await addDoc(catchesCollection(uid), toDocument(input));
  return reference.id;
}

// Le document est remplacé en entier : un champ facultatif vidé disparaît bien.
export function updateCatch(uid: string, id: string, input: CatchInput): Promise<void> {
  return setDoc(doc(catchesCollection(uid), id), toDocument(input));
}

export function deleteCatch(uid: string, id: string): Promise<void> {
  return deleteDoc(doc(catchesCollection(uid), id));
}

export function toCatchMessage(error: unknown): string {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case "permission-denied":
        return "Accès refusé : vous ne pouvez lire et modifier que vos propres prises.";
      case "unavailable":
        return "Serveur injoignable. Vérifiez votre connexion et réessayez.";
    }
  }
  return "Une erreur est survenue. Réessayez.";
}
