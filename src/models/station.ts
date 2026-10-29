import type { Species } from "@/models/catch";

export type Station = {
  id: string;
  name: string;
  department: string;
  latitude: number;
  longitude: number;
  species: Species[];
  river?: string;
};

export type StationFilters = {
  search: string;
  species: Species | "all";
};

export const DEFAULT_STATION_FILTERS: StationFilters = {
  search: "",
  species: "all",
};

function normalize(value: string): string {
  return value.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

export function matchesFilters(station: Station, filters: StationFilters): boolean {
  const query = normalize(filters.search);
  const matchesSearch = [station.name, station.river ?? "", station.department].some(
    (value) => normalize(value).includes(query),
  );
  const matchesSpecies =
    filters.species === "all" || station.species.includes(filters.species);

  return matchesSearch && matchesSpecies;
}
