import { useMemo, useState } from "react";
import {
  DEFAULT_STATION_FILTERS,
  matchesFilters,
  type Station,
  type StationFilters,
} from "@/models/station";

export function useStationFilters(stations: Station[]) {
  const [filters, setFilters] = useState<StationFilters>(DEFAULT_STATION_FILTERS);

  // La liste filtrée est calculée, pas stockée : elle découle des stations et des filtres.
  const filteredStations = useMemo(
    () => stations.filter((station) => matchesFilters(station, filters)),
    [stations, filters],
  );

  const resetFilters = () => setFilters(DEFAULT_STATION_FILTERS);

  return { filters, setFilters, resetFilters, filteredStations };
}
