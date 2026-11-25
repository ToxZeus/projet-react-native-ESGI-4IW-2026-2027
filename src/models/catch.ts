export type Species =
  | "brochet"
  | "truite"
  | "carpe"
  | "perche"
  | "sandre"
  | "silure";

export type Catch = {
  id: string;
  species: Species;
  lengthCm: number;
  caughtAt: string;
  spotName: string;
  latitude: number;
  longitude: number;
  weightKg?: number;
  photoUri?: string;
};

// Ce que l'utilisateur saisit : tout sauf l'identifiant, attribué par Firestore.
export type CatchInput = Omit<Catch, "id">;

export type CatchFilters = {
  search: string;
  species: Species | "all";
};

export const DEFAULT_CATCH_FILTERS: CatchFilters = {
  search: "",
  species: "all",
};

export function matchesFilters(item: Catch, filters: CatchFilters): boolean {
  const query = filters.search.trim().toLowerCase();
  const matchesSearch =
    query === "" ||
    item.spotName.toLowerCase().includes(query) ||
    item.species.includes(query);
  const matchesSpecies =
    filters.species === "all" || item.species === filters.species;
  return matchesSearch && matchesSpecies;
}
