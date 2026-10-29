import { STATIONS } from "@/data/stations";
import type { Station } from "@/models/station";

// Service simulé : l'appel à Hub'Eau remplacera les données locales.
const NETWORK_DELAY_MS = 300;

export async function fetchStations(): Promise<Station[]> {
  await new Promise((resolve) => setTimeout(resolve, NETWORK_DELAY_MS));
  return STATIONS.map((station) => ({ ...station, species: [...station.species] }));
}
