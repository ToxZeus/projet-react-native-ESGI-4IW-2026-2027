import type { Species } from "@/models/catch";

// Hub'Eau identifie les poissons par un code alternatif de taxon :
// on ne garde que les espèces que l'application sait afficher.
export const TAXON_TO_SPECIES: Record<string, Species> = {
  BRO: "brochet",
  TRF: "truite",
  CCO: "carpe",
  PER: "perche",
  SAN: "sandre",
  SIL: "silure",
};
