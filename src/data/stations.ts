import type { Station } from "@/models/station";

// Stations et espèces fictives : ces données ne sont pas des relevés Hub'Eau.
export const STATIONS: Station[] = [
  {
    id: "demo-saumur",
    name: "Saumur",
    river: "Loire",
    department: "Maine-et-Loire (49)",
    latitude: 47.26,
    longitude: -0.08,
    species: ["brochet", "perche", "sandre"],
  },
  {
    id: "demo-pau",
    name: "Pau",
    river: "Gave de Pau",
    department: "Pyrénées-Atlantiques (64)",
    latitude: 43.3,
    longitude: -0.37,
    species: ["truite"],
  },
  {
    id: "demo-vernon",
    name: "Vernon",
    river: "Seine",
    department: "Eure (27)",
    latitude: 49.09,
    longitude: 1.48,
    species: ["sandre", "silure", "perche"],
  },
  {
    id: "demo-meaux",
    name: "Meaux",
    river: "Marne",
    department: "Seine-et-Marne (77)",
    latitude: 48.96,
    longitude: 2.88,
    species: ["carpe", "brochet"],
  },
];
