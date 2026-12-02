import { getSpotNoteError, parseSpotInput, SPOT_LIMITS, toSpotInput, type SpotInput } from "@/models/spot";

const input: SpotInput = { stationId: "02109000", name: "La Meuse", latitude: 48.87, longitude: 5.54, note: "" };

describe("spots", () => {
  it("crée un coin depuis une station sans recopier les champs du catalogue", () => {
    expect(toSpotInput({ id: input.stationId, name: input.name, latitude: input.latitude, longitude: input.longitude, department: "Meuse", species: ["brochet"] })).toEqual(input);
  });

  it("nettoie le nom et la note, y compris une note vidée", () => {
    expect(parseSpotInput({ ...input, name: " La Meuse ", note: "  Bon accès\nprès du pont  " })).toEqual({ ok: true, input: { ...input, note: "Bon accès\nprès du pont" } });
    expect(parseSpotInput({ ...input, note: "  " })).toEqual({ ok: true, input });
  });

  it.each(["", " ", "a/b", "a".repeat(101)])("refuse un identifiant de station invalide (%j)", (stationId) => {
    expect(parseSpotInput({ ...input, stationId }).ok).toBe(false);
  });

  it.each(["", " ", "a".repeat(SPOT_LIMITS.name + 1)])("refuse un nom vide ou trop long", (name) => {
    expect(parseSpotInput({ ...input, name }).ok).toBe(false);
  });

  it.each([
    { latitude: -91 }, { latitude: 91 }, { latitude: NaN }, { latitude: Infinity },
    { longitude: -181 }, { longitude: 181 }, { longitude: NaN },
  ])("refuse les coordonnées invalides (%j)", (coordinates) => {
    expect(parseSpotInput({ ...input, ...coordinates }).ok).toBe(false);
  });

  it("accepte les limites des coordonnées et de la note", () => {
    expect(parseSpotInput({ ...input, latitude: -90, longitude: 180, note: "a".repeat(SPOT_LIMITS.note) }).ok).toBe(true);
    expect(parseSpotInput({ ...input, latitude: 90, longitude: -180 }).ok).toBe(true);
    expect(getSpotNoteError("a".repeat(SPOT_LIMITS.note + 1))).toMatch(/1000/);
    expect(parseSpotInput({ ...input, note: "a".repeat(SPOT_LIMITS.note + 1) }).ok).toBe(false);
  });
});
