import { groupTripsByDate, parseTripForm, type Trip, type TripFormValues } from "@/models/trip";

const trips: Trip[] = [
  {
    id: "trip-2",
    name: "Sortie au lac",
    destination: "Lac",
    startDate: "2026-03-12T10:00:00.000Z",
    endDate: "2026-03-12T12:00:00.000Z",
  },
  {
    id: "trip-1",
    name: "Sortie à la rivière",
    destination: "Rivière",
    startDate: "2026-03-10T10:00:00.000Z",
    endDate: "2026-03-10T12:00:00.000Z",
  },
  {
    id: "trip-3",
    name: "Autre sortie au lac",
    destination: "Lac",
    startDate: "2026-03-12T14:00:00.000Z",
    endDate: "2026-03-12T16:00:00.000Z",
  },
];

describe("groupTripsByDate", () => {
  it("regroupe les sorties par date et ordonne les groupes", () => {
    expect(groupTripsByDate(trips)).toEqual([
      { title: "10/03/2026", data: [trips[1]] },
      { title: "12/03/2026", data: [trips[0], trips[2]] },
    ]);
  });

  it("renvoie une liste vide sans sortie", () => {
    expect(groupTripsByDate([])).toEqual([]);
  });
});

describe("parseTripForm", () => {
  const values: TripFormValues = {
    name: "  Sortie au lac ",
    destination: "  Lac ",
    startDate: "2026-03-10",
    endDate: "2026-03-12",
  };

  it("nettoie les textes et convertit les dates en ISO", () => {
    expect(parseTripForm(values)).toEqual({
      ok: true,
      input: {
        name: "Sortie au lac",
        destination: "Lac",
        startDate: "2026-03-10T00:00:00.000Z",
        endDate: "2026-03-12T00:00:00.000Z",
      },
    });
  });

  it("refuse des dates invalides ou inversées", () => {
    expect(parseTripForm({ ...values, startDate: "2026-02-30" }).ok).toBe(false);
    expect(parseTripForm({ ...values, startDate: "2026-03-13" }).ok).toBe(false);
  });

  it("refuse un nom vide", () => {
    expect(parseTripForm({ ...values, name: " " })).toEqual({
      ok: false,
      error: "Le nom doit contenir entre 1 et 100 caractères.",
    });
  });
});
