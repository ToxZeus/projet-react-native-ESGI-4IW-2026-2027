import { useEffect, useMemo, useState } from "react";
import {
  DEFAULT_STATION_FILTERS,
  matchesFilters,
  type Station,
  type StationFilters,
} from "@/models/station";
import { fetchStations } from "@/services/stationService";

export function useStations() {
  const [stations, setStations] = useState<Station[]>([]);
  const [filters, setFilters] = useState<StationFilters>(DEFAULT_STATION_FILTERS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadVersion, setLoadVersion] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadStations() {
      setIsLoading(true);
      setError(null);

      try {
        const result = await fetchStations();
        if (active) setStations(result);
      } catch {
        if (active) setError("Impossible de charger les stations. Réessaie dans un instant.");
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadStations();
    return () => {
      active = false;
    };
  }, [loadVersion]);

  const filteredStations = useMemo(
    () => stations.filter((station) => matchesFilters(station, filters)),
    [stations, filters],
  );

  return {
    stations: filteredStations,
    filters,
    setFilters,
    isLoading,
    error,
    reload: () => setLoadVersion((version) => version + 1),
  };
}
