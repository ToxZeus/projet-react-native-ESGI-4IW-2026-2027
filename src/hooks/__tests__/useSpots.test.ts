import { act, renderHook } from "@testing-library/react-native";
import { useAuth } from "@/hooks/useAuth";
import { useSpots } from "@/hooks/useSpots";
import type { Spot } from "@/models/spot";
import { createSpot, deleteSpot, subscribeToSpots, toSpotMessage, updateSpot } from "@/services/spotService";

jest.mock("@/hooks/useAuth", () => ({ useAuth: jest.fn() }));
jest.mock("@/services/spotService", () => ({
  createSpot: jest.fn(), deleteSpot: jest.fn(), subscribeToSpots: jest.fn(), toSpotMessage: jest.fn(), updateSpot: jest.fn(),
}));

const spot: Spot = { id: "02109000", stationId: "02109000", name: "La Meuse", latitude: 48.87, longitude: 5.54, note: "" };
const { id, ...input } = spot;
const subscriptions: { uid: string; success: (spots: Spot[]) => void; failure: (message: string) => void; unsubscribe: jest.Mock }[] = [];

function session(uid: string | null, initializing = false) {
  jest.mocked(useAuth).mockReturnValue({ user: uid ? { uid, email: `${uid}@test.fr` } : null, initializing });
}

beforeEach(() => {
  subscriptions.length = 0;
  session("alice");
  jest.mocked(subscribeToSpots).mockImplementation((uid, success, failure) => {
    const unsubscribe = jest.fn();
    subscriptions.push({ uid, success, failure, unsubscribe });
    return unsubscribe;
  });
  jest.mocked(createSpot).mockResolvedValue(spot.id);
  jest.mocked(updateSpot).mockResolvedValue(undefined);
  jest.mocked(deleteSpot).mockResolvedValue(undefined);
  jest.mocked(toSpotMessage).mockReturnValue("Écriture impossible");
});

describe("useSpots", () => {
  it("passe du chargement à la liste et suit les modifications", async () => {
    const { result } = await renderHook(useSpots);
    expect(result.current.state).toEqual({ status: "loading" });
    await act(async () => subscriptions[0].success([spot]));
    expect(result.current.state).toEqual({ status: "success", spots: [spot] });
    await act(async () => subscriptions[0].success([]));
    expect(result.current.state).toEqual({ status: "success", spots: [] });
  });

  it("gère les erreurs de lecture, réessaie et ignore les anciens événements", async () => {
    const { result, unmount } = await renderHook(useSpots);
    await act(async () => subscriptions[0].failure("Lecture impossible"));
    expect(result.current.state).toEqual({ status: "error", message: "Lecture impossible" });
    await act(async () => result.current.reload());
    expect(result.current.state).toEqual({ status: "loading" });
    expect(subscriptions[0].unsubscribe).toHaveBeenCalledTimes(1);
    await act(async () => { subscriptions[1].success([spot]); subscriptions[0].failure("Ancienne erreur"); });
    expect(result.current.state).toEqual({ status: "success", spots: [spot] });
    await unmount();
    expect(subscriptions[1].unsubscribe).toHaveBeenCalledTimes(1);
  });

  it("retire immédiatement les coins de l'ancien compte et ignore ses callbacks", async () => {
    const { result, rerender } = await renderHook(useSpots);
    await act(async () => subscriptions[0].success([spot]));
    session("bob");
    await rerender({});
    expect(result.current.state).toEqual({ status: "loading" });
    expect(subscriptions[0].unsubscribe).toHaveBeenCalled();
    expect(subscriptions[1].uid).toBe("bob");
    await act(async () => { subscriptions[1].success([]); subscriptions[0].success([spot]); });
    expect(result.current.state).toEqual({ status: "success", spots: [] });
    session(null);
    await rerender({});
    expect(result.current.state).toEqual({ status: "success", spots: [] });
    expect(subscriptions[1].unsubscribe).toHaveBeenCalled();
  });

  it("attend l'initialisation de la session avant de s'abonner", async () => {
    session("alice", true);
    const { result, rerender } = await renderHook(useSpots);
    expect(result.current.state).toEqual({ status: "loading" });
    expect(subscribeToSpots).not.toHaveBeenCalled();
    session("alice");
    await rerender({});
    expect(subscribeToSpots).toHaveBeenCalledTimes(1);
  });

  it("ne réutilise pas la liste après déconnexion puis reconnexion au même compte", async () => {
    const { result, rerender } = await renderHook(useSpots);
    await act(async () => subscriptions[0].success([spot]));
    session(null);
    await rerender({});
    session("alice");
    await rerender({});
    expect(result.current.state).toEqual({ status: "loading" });
    await act(async () => subscriptions[0].success([spot]));
    expect(result.current.state).toEqual({ status: "loading" });
    await act(async () => subscriptions[1].success([]));
    expect(result.current.state).toEqual({ status: "success", spots: [] });
  });

  it("exécute les trois écritures avec l'utilisateur connecté", async () => {
    const { result } = await renderHook(useSpots);
    await expect(result.current.addSpot(input)).resolves.toBeUndefined();
    await expect(result.current.editSpot(id, "Nouvelle note")).resolves.toBeUndefined();
    await expect(result.current.removeSpot(id)).resolves.toBeUndefined();
    expect(createSpot).toHaveBeenCalledWith("alice", input);
    expect(updateSpot).toHaveBeenCalledWith("alice", id, "Nouvelle note");
    expect(deleteSpot).toHaveBeenCalledWith("alice", id);
  });

  it("refuse les écritures sans session", async () => {
    session(null);
    const { result } = await renderHook(useSpots);
    await expect(result.current.addSpot(input)).resolves.toMatch(/connecté/);
    await expect(result.current.editSpot(id, "note")).resolves.toMatch(/connecté/);
    await expect(result.current.removeSpot(id)).resolves.toMatch(/connecté/);
    expect(createSpot).not.toHaveBeenCalled();
    expect(updateSpot).not.toHaveBeenCalled();
    expect(deleteSpot).not.toHaveBeenCalled();
  });

  it("valide les données avant d'appeler le service", async () => {
    const { result } = await renderHook(useSpots);
    await expect(result.current.addSpot({ ...input, name: " " })).resolves.toMatch(/nom/);
    await expect(result.current.editSpot(id, "a".repeat(1001))).resolves.toMatch(/1000/);
    expect(createSpot).not.toHaveBeenCalled();
    expect(updateSpot).not.toHaveBeenCalled();
  });

  it.each(["création", "modification", "suppression"])("renvoie une erreur lisible en cas d'échec de %s", async (operation) => {
    const error = new Error("Échec réseau");
    const { result } = await renderHook(useSpots);
    const action = operation === "création" ? () => result.current.addSpot(input)
      : operation === "modification" ? () => result.current.editSpot(id, "note")
      : () => result.current.removeSpot(id);
    const service = operation === "création" ? createSpot : operation === "modification" ? updateSpot : deleteSpot;
    jest.mocked(service).mockRejectedValueOnce(error);
    await expect(action()).resolves.toBe("Écriture impossible");
    expect(toSpotMessage).toHaveBeenCalledWith(error);
  });
});
