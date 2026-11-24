import { TAXON_TO_SPECIES } from "@/data/taxons";
import type { Species } from "@/models/catch";
import type { Station } from "@/models/station";

const OBSERVATIONS_URL = "https://hubeau.eaufrance.fr/api/v1/etat_piscicole/observations";
const MAX_ROWS = 2000;

const FIELDS = [
  "code_station",
  "libelle_station",
  "libelle_entite_hydrographique",
  "libelle_departement",
  "latitude",
  "longitude",
  "code_alternatif_taxon",
];

// Seuls les champs utilisés sont typés : l'API en renvoie beaucoup d'autres.
type ObservationRow = {
  code_station: string;
  libelle_station: string;
  libelle_entite_hydrographique: string | null;
  libelle_departement: string | null;
  latitude: number;
  longitude: number;
  code_alternatif_taxon: string | null;
};

type ObservationsResponse = {
  data: ObservationRow[];
  next: string | null;
};

// L'API renvoie une ligne par poisson observé : on regroupe par station.
function toStations(rows: ObservationRow[]): Station[] {
  const stations = new Map<string, Station>();

  for (const row of rows) {
    const species: Species | undefined = row.code_alternatif_taxon
      ? TAXON_TO_SPECIES[row.code_alternatif_taxon]
      : undefined;
    if (!species) continue;

    const existing = stations.get(row.code_station);
    if (existing) {
      if (!existing.species.includes(species)) existing.species.push(species);
      continue;
    }

    stations.set(row.code_station, {
      id: row.code_station,
      name: row.libelle_station.trim(),
      river: row.libelle_entite_hydrographique ?? undefined,
      department: row.libelle_departement ?? "Département inconnu",
      latitude: row.latitude,
      longitude: row.longitude,
      species: [species],
    });
  }

  return [...stations.values()].sort((a, b) => a.name.localeCompare(b.name, "fr"));
}

async function fetchObservations(stationId?: string, page = 1): Promise<ObservationsResponse> {
  const params = new URLSearchParams({
    code_alternatif_taxon: Object.keys(TAXON_TO_SPECIES).join(","),
    fields: FIELDS.join(","),
    size: String(MAX_ROWS),
    page: String(page),
  });
  if (stationId !== undefined) params.set("code_station", stationId);

  const response = await fetch(`${OBSERVATIONS_URL}?${params}`);
  if (!response.ok) {
    throw new Error(`Hub'Eau a répondu avec le statut ${response.status}`);
  }

  const body: ObservationsResponse = await response.json();
  return body;
}

export async function fetchStations(): Promise<Station[]> {
  const body = await fetchObservations();
  return toStations(body.data);
}

export async function fetchStation(id: string): Promise<Station | undefined> {
  const stationId = id.trim();
  if (!stationId) return undefined;

  const rows: ObservationRow[] = [];
  let page = 1;
  let body: ObservationsResponse;

  // Une station peut avoir plusieurs pages d'observations et plusieurs espèces.
  do {
    body = await fetchObservations(stationId, page);
    rows.push(...body.data);
    page += 1;
  } while (body.next);

  return toStations(rows).find((station) => station.id === stationId);
}
