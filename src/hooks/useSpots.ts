import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { getSpotNoteError, parseSpotInput, type Spot, type SpotInput } from "@/models/spot";
import { createSpot, deleteSpot, subscribeToSpots, toSpotMessage, updateSpot } from "@/services/spotService";

export type SpotsState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; spots: Spot[] };

export function useSpots() {
  const { user, initializing } = useAuth();
  const uid = user?.uid;
  const [attempt, setAttempt] = useState(0);
  const [subscription, setSubscription] = useState<{ uid: string; attempt: number; state: SpotsState }>();

  // Vider aussi la dernière lecture à la déconnexion : une reconnexion au même compte
  // doit attendre un nouvel instantané au lieu de réafficher ses anciennes données.
  if (subscription && (initializing || subscription.uid !== uid)) setSubscription(undefined);

  if (subscription && (subscription.uid !== uid || initializing)) setSubscription(undefined);

  useEffect(() => {
    if (initializing || !uid) return;
    let active = true;
    const unsubscribe = subscribeToSpots(
      uid,
      (spots) => {
        if (active) setSubscription({ uid, attempt, state: { status: "success", spots } });
      },
      (message) => {
        if (active) setSubscription({ uid, attempt, state: { status: "error", message } });
      },
    );
    return () => { active = false; unsubscribe(); };
  }, [uid, initializing, attempt]);

  // Ne jamais afficher les données de l'ancien compte, même avant le nouvel abonnement.
  const state: SpotsState = initializing ? { status: "loading" }
    : !uid ? { status: "success", spots: [] }
    : subscription?.uid === uid && subscription.attempt === attempt
      ? subscription.state : { status: "loading" };

  const reload = useCallback(() => setAttempt((value) => value + 1), []);
  const write = useCallback(async (action: (userId: string) => Promise<unknown>) => {
    if (initializing || !uid) return "Vous devez être connecté pour gérer vos coins de pêche.";
    try {
      await action(uid);
      return undefined;
    } catch (error) {
      return toSpotMessage(error);
    }
  }, [uid, initializing]);

  const addSpot = useCallback(async (input: SpotInput) => {
    const result = parseSpotInput(input);
    if (!result.ok) return result.error;
    return write((userId) => createSpot(userId, result.input));
  }, [write]);
  const editSpot = useCallback(async (id: string, note: string) => {
    const error = getSpotNoteError(note);
    if (error) return error;
    return write((userId) => updateSpot(userId, id, note));
  }, [write]);
  const removeSpot = useCallback((id: string) => write((userId) => deleteSpot(userId, id)), [write]);

  return { state, reload, addSpot, editSpot, removeSpot };
}
