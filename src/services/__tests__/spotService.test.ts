import { FirebaseError } from "firebase/app";
import { collection, deleteDoc, doc, onSnapshot, orderBy, query, runTransaction, updateDoc } from "firebase/firestore";
import type { SpotInput } from "@/models/spot";
import { createSpot, deleteSpot, subscribeToSpots, toSpotMessage, updateSpot } from "@/services/spotService";

jest.mock("@/services/firebase", () => ({ db: { name: "test-db" } }));
jest.mock("firebase/firestore", () => ({
  collection: jest.fn(), doc: jest.fn(), onSnapshot: jest.fn(), orderBy: jest.fn(),
  query: jest.fn(), runTransaction: jest.fn(), updateDoc: jest.fn(), deleteDoc: jest.fn(),
}));

const input: SpotInput = { stationId: "02109000", name: "La Meuse", latitude: 48.87, longitude: 5.54, note: "Au pont" };
const reference = { id: input.stationId };
const get = jest.fn();
const set = jest.fn();

beforeEach(() => {
  jest.mocked(collection).mockReturnValue({ path: "users/alice/spots" } as ReturnType<typeof collection>);
  jest.mocked(doc).mockReturnValue(reference as ReturnType<typeof doc>);
  jest.mocked(runTransaction).mockImplementation(async (_db, action) => action({ get, set } as unknown as Parameters<typeof action>[0]));
  get.mockResolvedValue({ exists: () => false });
  jest.mocked(updateDoc).mockResolvedValue(undefined);
  jest.mocked(deleteDoc).mockResolvedValue(undefined);
});

describe("spotService", () => {
  it("crée un seul document par station dans la collection du propriétaire", async () => {
    await expect(createSpot("alice", { ...input, note: " Au pont " })).resolves.toBe(input.stationId);
    expect(collection).toHaveBeenCalledWith(expect.anything(), "users", "alice", "spots");
    expect(doc).toHaveBeenCalledWith(expect.anything(), input.stationId);
    expect(get).toHaveBeenCalledWith(reference);
    expect(set).toHaveBeenCalledWith(reference, input);
  });

  it("ne remplace pas la note d'un coin déjà enregistré, même si la création est répétée", async () => {
    get.mockResolvedValue({ exists: () => true });
    await createSpot("alice", input);
    expect(set).not.toHaveBeenCalled();
  });

  it("refuse une création invalide avant toute écriture", async () => {
    await expect(createSpot("alice", { ...input, stationId: "a/b" })).rejects.toThrow();
    expect(runTransaction).not.toHaveBeenCalled();
  });

  it("modifie uniquement la note et permet de l'effacer", async () => {
    await updateSpot("alice", input.stationId, " Nouvelle note ");
    expect(updateDoc).toHaveBeenLastCalledWith(reference, { note: "Nouvelle note" });
    await updateSpot("alice", input.stationId, "  ");
    expect(updateDoc).toHaveBeenLastCalledWith(reference, { note: "" });
  });

  it("refuse une note trop longue avant toute écriture", async () => {
    await expect(updateSpot("alice", input.stationId, "a".repeat(1001))).rejects.toThrow(/1000/);
    expect(updateDoc).not.toHaveBeenCalled();
  });

  it("supprime le document du propriétaire", async () => {
    await deleteSpot("alice", input.stationId);
    expect(collection).toHaveBeenCalledWith(expect.anything(), "users", "alice", "spots");
    expect(deleteDoc).toHaveBeenCalledWith(reference);
  });

  it("lit les coins en temps réel, triés par nom, et renvoie le désabonnement", () => {
    const unsubscribe = jest.fn();
    jest.mocked(onSnapshot).mockReturnValue(unsubscribe);
    const onChange = jest.fn();
    const onError = jest.fn();
    expect(subscribeToSpots("alice", onChange, onError)).toBe(unsubscribe);
    expect(orderBy).toHaveBeenCalledWith("name", "asc");
    expect(query).toHaveBeenCalled();
    // Le mock intercepte la surcharge (requête, succès, erreur) utilisée par le service.
    const [, success, failure] = jest.mocked(onSnapshot).mock.calls[0] as unknown as [
      unknown, (snapshot: { docs: { id: string; data: () => SpotInput }[] }) => void, (error: unknown) => void,
    ];
    success({ docs: [{ id: input.stationId, data: () => input }] });
    expect(onChange).toHaveBeenCalledWith([{ id: input.stationId, ...input }]);
    success({ docs: [] });
    expect(onChange).toHaveBeenLastCalledWith([]);
    failure(new FirebaseError("permission-denied", "Denied"));
    expect(onError).toHaveBeenCalledWith(expect.stringMatching(/Accès refusé/));
  });

  it.each(["permission-denied", "unavailable", "not-found"])("propage les erreurs d'écriture (%s)", async (code) => {
    const error = new FirebaseError(code, "Failure");
    jest.mocked(updateDoc).mockRejectedValueOnce(error);
    await expect(updateSpot("alice", input.stationId, "note")).rejects.toBe(error);
    expect(toSpotMessage(error)).not.toMatch(/^Une erreur/);
  });

  it("masque les détails techniques des erreurs inconnues", () => {
    expect(toSpotMessage(new Error("internal details"))).toBe("Une erreur est survenue avec vos coins de pêche. Réessayez.");
  });
});
