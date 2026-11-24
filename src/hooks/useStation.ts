import { useCallback, useEffect, useState } from "react";
import type { Station } from "@/models/station";
import { fetchStation } from "@/services/stationService";

export type StationState =
  | { status: "loading" }
  | { status: "not-found" }
  | { status: "success"; station: Station }
  | { status: "error"; message: string };

export function useStation(id: string | undefined) {
  const initialState: StationState = id ? { status: "loading" } : { status: "not-found" };
  const [result, setResult] = useState<{ id: string | undefined; state: StationState }>({
    id,
    state: initialState,
  });
  const [attempt, setAttempt] = useState(0);

  // Réinitialiser avant l'affichage évite de montrer le détail de l'ancien identifiant.
  if (result.id !== id) setResult({ id, state: initialState });

  useEffect(() => {
    if (!id) return;
    let active = true;

    fetchStation(id)
      .then((station) => {
        if (!active) return;
        setResult({ id, state: station ? { status: "success", station } : { status: "not-found" } });
      })
      .catch(() => {
        if (active) {
          setResult({
            id,
            state: {
              status: "error",
              message: "Impossible de charger la station pour le moment. Réessayez.",
            },
          });
        }
      });

    return () => {
      active = false;
    };
  }, [id, attempt]);

  const reload = useCallback(() => {
    setResult({ id, state: id ? { status: "loading" } : { status: "not-found" } });
    setAttempt((value) => value + 1);
  }, [id]);

  return { state: result.state, reload };
}
