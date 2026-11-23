import { useCallback, useEffect, useState } from "react";
import type { Station } from "@/models/station";
import { fetchStations } from "@/services/stationService";

export type StationsState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; stations: Station[] };

export function useStations() {
  const [state, setState] = useState<StationsState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    fetchStations()
      .then((stations) => {
        if (active) setState({ status: "success", stations });
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : "Erreur inconnue";
        if (active) setState({ status: "error", message });
      });

    return () => {
      active = false;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((value) => value + 1);
  }, []);

  return { state, reload };
}
