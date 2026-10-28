import { CATCHES } from "@/data/catches";
import { Catch } from "@/models/catch";

// Données factices : Firebase remplacera ce service au TP4.
const NETWORK_DELAY_MS = 300;

export async function fetchCatches(): Promise<Catch[]> {
  await new Promise((resolve) => setTimeout(resolve, NETWORK_DELAY_MS));
  return [...CATCHES];
}
