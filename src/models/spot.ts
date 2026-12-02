import type { Station } from "@/models/station";

export type Spot = {
  id: string;
  stationId: string;
  name: string;
  latitude: number;
  longitude: number;
  note: string;
};

export type SpotInput = Omit<Spot, "id">;

export const SPOT_LIMITS = { name: 200, note: 1000 };

export function toSpotInput(station: Station, note = ""): SpotInput {
  return {
    stationId: station.id,
    name: station.name,
    latitude: station.latitude,
    longitude: station.longitude,
    note,
  };
}

export function getSpotNoteError(note: string): string | undefined {
  return note.trim().length > SPOT_LIMITS.note
    ? `La note ne doit pas dépasser ${SPOT_LIMITS.note} caractères.`
    : undefined;
}

export function parseSpotInput(input: SpotInput):
  | { ok: true; input: SpotInput }
  | { ok: false; error: string } {
  const stationId = input.stationId.trim();
  const name = input.name.trim();
  if (!/^[A-Za-z0-9_-]{1,100}$/.test(stationId)) {
    return { ok: false, error: "L'identifiant de la station est invalide." };
  }
  if (!name || name.length > SPOT_LIMITS.name) {
    return { ok: false, error: `Le nom doit contenir entre 1 et ${SPOT_LIMITS.name} caractères.` };
  }
  if (!Number.isFinite(input.latitude) || input.latitude < -90 || input.latitude > 90 ||
      !Number.isFinite(input.longitude) || input.longitude < -180 || input.longitude > 180) {
    return { ok: false, error: "Les coordonnées de la station sont invalides." };
  }
  const error = getSpotNoteError(input.note);
  if (error) return { ok: false, error };
  return { ok: true, input: { stationId, name, latitude: input.latitude, longitude: input.longitude, note: input.note.trim() } };
}
