import { useCallback, useEffect, useState } from "react";
import type { Station } from "@/models/station";
import { fetchStations } from "@/services/stationService";

export type StationsState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; stations: Station[] };

export function useStations() {
  const [state, setState] = useState<StationsState>({ status: "loading" });

  const load = useCallback(async (isActive: () => boolean) => {
    setState({ status: "loading" });
    try {
      const stations = await fetchStations();
      if (isActive()) setState({ status: "success", stations });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Erreur inconnue";
      if (isActive()) setState({ status: "error", message });
    }
  }, []);

  useEffect(() => {
    let active = true;
    void load(() => active);
    return () => {
      active = false;
    };
  }, [load]);

  const reload = useCallback(() => void load(() => true), [load]);

  return { state, reload };
}
