import { Catch } from "@/models/catch";

export const CATCHES: Catch[] = [
  {
    id: "c1",
    species: "brochet",
    lengthCm: 78,
    weightKg: 3.4,
    caughtAt: "2026-09-14T07:45:00.000Z",
    spotName: "La Loire à Saumur",
    latitude: 47.26,
    longitude: -0.08,
  },
  {
    id: "c2",
    species: "truite",
    lengthCm: 32,
    caughtAt: "2026-09-20T16:10:00.000Z",
    spotName: "Le Gave de Pau",
    latitude: 43.3,
    longitude: -0.37,
  },
  {
    id: "c3",
    species: "sandre",
    lengthCm: 61,
    weightKg: 2.1,
    caughtAt: "2026-10-02T18:30:00.000Z",
    spotName: "La Seine à Vernon",
    latitude: 49.09,
    longitude: 1.48,
  },
  {
    id: "c4",
    species: "carpe",
    lengthCm: 54,
    weightKg: 4.8,
    caughtAt: "2026-10-11T06:20:00.000Z",
    spotName: "La Marne à Meaux",
    latitude: 48.96,
    longitude: 2.88,
  },
];
