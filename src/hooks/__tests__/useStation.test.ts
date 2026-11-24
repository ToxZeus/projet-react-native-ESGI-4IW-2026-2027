import { act, renderHook } from "@testing-library/react-native";
import { useStation } from "@/hooks/useStation";
import type { Station } from "@/models/station";
import { fetchStation } from "@/services/stationService";

jest.mock("@/services/stationService", () => ({ fetchStation: jest.fn() }));

const fetchStationMock = jest.mocked(fetchStation);
const station: Station = {
  id: "02109000",
  name: "LA MEUSE A SAINT-MIHIEL",
  river: "La Meuse",
  department: "Meuse",
  latitude: 48.87,
  longitude: 5.54,
  species: ["brochet"],
};
const otherStation: Station = { ...station, id: "04043200", name: "ALLIER à CHATEL-DE-NEUVRE" };

function deferredStation() {
  let resolve!: (value: Station | undefined) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<Station | undefined>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

describe("useStation", () => {
  beforeEach(() => {
    fetchStationMock.mockReset();
  });

  it("passe du chargement au succès avec la station renvoyée par le service", async () => {
    const request = deferredStation();
    fetchStationMock.mockReturnValue(request.promise);
    const { result } = await renderHook(() => useStation(station.id));

    expect(result.current.state).toEqual({ status: "loading" });
    expect(fetchStationMock).toHaveBeenCalledWith(station.id);

    await act(async () => { request.resolve(station); });

    expect(result.current.state).toEqual({ status: "success", station });
  });

  it("passe à introuvable lorsque le service renvoie undefined", async () => {
    fetchStationMock.mockResolvedValue(undefined);
    const { result } = await renderHook(() => useStation("station-inconnue"));

    expect(result.current.state).toEqual({ status: "not-found" });
  });

  it.each([undefined, ""])("traite un identifiant absent sans appeler le service (%j)", async (id) => {
    const { result } = await renderHook(() => useStation(id));

    expect(result.current.state).toEqual({ status: "not-found" });
    expect(fetchStationMock).not.toHaveBeenCalled();
  });

  it("distingue une erreur technique d'une station introuvable", async () => {
    fetchStationMock.mockRejectedValue(new Error("Hub'Eau indisponible"));
    const { result } = await renderHook(() => useStation(station.id));

    expect(result.current.state).toEqual({
      status: "error",
      message: expect.stringMatching(/réessayez/i),
    });
  });

  it("permet de réessayer après une erreur en repassant par le chargement", async () => {
    const retry = deferredStation();
    fetchStationMock
      .mockRejectedValueOnce(new Error("Connexion interrompue"))
      .mockReturnValueOnce(retry.promise);
    const { result } = await renderHook(() => useStation(station.id));
    expect(result.current.state.status).toBe("error");

    await act(async () => { result.current.reload(); });

    expect(result.current.state).toEqual({ status: "loading" });
    expect(fetchStationMock).toHaveBeenCalledTimes(2);
    expect(fetchStationMock).toHaveBeenLastCalledWith(station.id);

    await act(async () => { retry.resolve(station); });

    expect(result.current.state).toEqual({ status: "success", station });
  });

  it("recharge au changement d'identifiant sans conserver l'ancien détail", async () => {
    const nextRequest = deferredStation();
    fetchStationMock.mockResolvedValueOnce(station).mockReturnValueOnce(nextRequest.promise);
    const { result, rerender } = await renderHook((id: string) => useStation(id), {
      initialProps: station.id,
    });
    expect(result.current.state).toEqual({ status: "success", station });

    await rerender(otherStation.id);

    expect(result.current.state).toEqual({ status: "loading" });
    expect(fetchStationMock).toHaveBeenLastCalledWith(otherStation.id);

    await act(async () => { nextRequest.resolve(otherStation); });

    expect(result.current.state).toEqual({ status: "success", station: otherStation });
  });

  it.each(["succès", "erreur"])("ignore un ancien résultat arrivé en retard (%s)", async (outcome) => {
    const oldRequest = deferredStation();
    fetchStationMock.mockReturnValueOnce(oldRequest.promise).mockResolvedValueOnce(otherStation);
    const { result, rerender } = await renderHook((id: string) => useStation(id), {
      initialProps: station.id,
    });

    await rerender(otherStation.id);
    expect(result.current.state).toEqual({ status: "success", station: otherStation });

    await act(async () => {
      if (outcome === "succès") oldRequest.resolve(station);
      else oldRequest.reject(new Error("Ancienne requête en échec"));
    });

    expect(result.current.state).toEqual({ status: "success", station: otherStation });
  });

  it("passe à introuvable si l'identifiant disparaît pendant le chargement", async () => {
    const request = deferredStation();
    fetchStationMock.mockReturnValue(request.promise);
    const { result, rerender } = await renderHook((id: string | undefined) => useStation(id), {
      initialProps: station.id as string | undefined,
    });

    await rerender(undefined);
    expect(result.current.state).toEqual({ status: "not-found" });

    await act(async () => { request.resolve(station); });

    expect(result.current.state).toEqual({ status: "not-found" });
    expect(fetchStationMock).toHaveBeenCalledTimes(1);
  });
});
