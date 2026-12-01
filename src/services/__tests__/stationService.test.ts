import { fetchStation, fetchStations } from "@/services/stationService";

const observation = {
  code_station: "02109000",
  libelle_station: "  LA MEUSE A SAINT-MIHIEL  ",
  libelle_entite_hydrographique: "La Meuse",
  libelle_departement: "Meuse",
  latitude: 48.87,
  longitude: 5.54,
  code_alternatif_taxon: "BRO",
};

type Observation = Omit<typeof observation,
  "libelle_entite_hydrographique" | "libelle_departement" | "code_alternatif_taxon"
> & {
  libelle_entite_hydrographique: string | null;
  libelle_departement: string | null;
  code_alternatif_taxon: string | null;
};

function response(data: Observation[], next: string | null = null): Response {
  return {
    ok: true,
    status: next ? 206 : 200,
    json: jest.fn().mockResolvedValue({ data, next }),
  } as unknown as Response;
}

describe("stationService", () => {
  let fetchMock: jest.SpiedFunction<typeof fetch>;

  beforeEach(() => {
    fetchMock = jest.spyOn(globalThis, "fetch")
      .mockRejectedValue(new Error("Appel réseau non prévu dans ce test"));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("fetchStations regroupe les stations, déduplique les espèces et trie les noms", async () => {
    fetchMock.mockResolvedValue(response([
      observation,
      { ...observation, code_station: "04043200", libelle_station: " ALLIER " },
      { ...observation, code_alternatif_taxon: "PER" },
      observation,
      { ...observation, code_station: "ignore", code_alternatif_taxon: "INCONNU" },
    ]));
    const stations = await fetchStations();
    expect(stations.map((station) => station.name)).toEqual(["ALLIER", "LA MEUSE A SAINT-MIHIEL"]);
    expect(stations[1].species).toEqual(["brochet", "perche"]);
    const url = new URL(String(fetchMock.mock.calls[0][0]));
    expect(url.searchParams.has("code_station")).toBe(false);
    expect(url.searchParams.get("code_alternatif_taxon")).toContain("BRO");
  });

  it("fetchStations renvoie une liste vide sans observation", async () => {
    fetchMock.mockResolvedValue(response([]));
    await expect(fetchStations()).resolves.toEqual([]);
  });

  it("fetchStations propage les erreurs HTTP", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 503 } as Response);
    await expect(fetchStations()).rejects.toThrow("503");
  });

  it("nettoie l'identifiant avant la requête et la recherche du détail", async () => {
    fetchMock.mockResolvedValue(response([observation]));
    await expect(fetchStation(" 02109000 ")).resolves.toMatchObject({ id: "02109000" });
    expect(new URL(String(fetchMock.mock.calls[0][0])).searchParams.get("code_station")).toBe("02109000");
  });

  it("recherche l'identifiant exact et convertit les observations en Station", async () => {
    fetchMock.mockResolvedValue(response([
      observation,
      { ...observation, code_alternatif_taxon: "PER" },
      observation,
    ]));

    await expect(fetchStation("02109000")).resolves.toEqual({
      id: "02109000",
      name: "LA MEUSE A SAINT-MIHIEL",
      river: "La Meuse",
      department: "Meuse",
      latitude: 48.87,
      longitude: 5.54,
      species: ["brochet", "perche"],
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const url = new URL(String(fetchMock.mock.calls[0][0]));
    expect(url.searchParams.get("code_station")).toBe("02109000");
    expect(url.searchParams.get("code_alternatif_taxon")?.split(",")).toEqual(
      expect.arrayContaining(["BRO", "TRF", "CCO", "PER", "SAN", "SIL"]),
    );
  });

  it("regroupe toutes les pages et déduplique les espèces entre les pages", async () => {
    fetchMock
      .mockResolvedValueOnce(response([observation], "https://hubeau.eaufrance.fr/?page=2"))
      .mockResolvedValueOnce(response([
        observation,
        { ...observation, code_alternatif_taxon: "TRF" },
      ]));

    const station = await fetchStation("02109000");

    expect(station?.species).toEqual(["brochet", "truite"]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const urls = fetchMock.mock.calls.map(([url]) => new URL(String(url)));
    expect(urls.map((url) => url.searchParams.get("page"))).toEqual(["1", "2"]);
    expect(urls.every((url) => url.searchParams.get("code_station") === "02109000")).toBe(true);
  });

  it("renvoie undefined pour un identifiant inconnu", async () => {
    fetchMock.mockResolvedValue(response([]));

    await expect(fetchStation("station-inconnue")).resolves.toBeUndefined();
  });

  it.each(["", "   "])("ne lance aucun appel pour un identifiant vide (%j)", async (id) => {
    await expect(fetchStation(id)).resolves.toBeUndefined();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([null, "INCONNU"])("exclut les observations hors du catalogue (%j)", async (taxon) => {
    fetchMock.mockResolvedValue(response([{ ...observation, code_alternatif_taxon: taxon }]));

    await expect(fetchStation("02109000")).resolves.toBeUndefined();
  });

  it("ne renvoie pas une autre station si la réponse ne contient pas l'identifiant demandé", async () => {
    fetchMock.mockResolvedValue(response([{ ...observation, code_station: "04043200" }]));

    await expect(fetchStation("02109000")).resolves.toBeUndefined();
  });

  it("convertit les champs facultatifs absents sans planter", async () => {
    fetchMock.mockResolvedValue(response([{
      ...observation,
      libelle_entite_hydrographique: null,
      libelle_departement: null,
    }]));

    await expect(fetchStation("02109000")).resolves.toMatchObject({
      river: undefined,
      department: "Département inconnu",
    });
  });

  it.each([400, 503])("rejette une réponse HTTP %i avant de lire son JSON", async (status) => {
    const json = jest.fn();
    fetchMock.mockResolvedValue({ ok: false, status, json } as unknown as Response);

    await expect(fetchStation("02109000")).rejects.toThrow(String(status));
    expect(json).not.toHaveBeenCalled();
  });

  it("propage une panne réseau au lieu de la traiter comme une station introuvable", async () => {
    const error = new TypeError("Connexion interrompue");
    fetchMock.mockRejectedValue(error);

    await expect(fetchStation("02109000")).rejects.toBe(error);
  });

  it("rejette une réponse JSON illisible", async () => {
    const error = new SyntaxError("JSON invalide");
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockRejectedValue(error),
    } as unknown as Response);

    await expect(fetchStation("02109000")).rejects.toBe(error);
  });

  it("ne renvoie pas un détail incomplet si une page suivante échoue", async () => {
    fetchMock
      .mockResolvedValueOnce(response([observation], "https://hubeau.eaufrance.fr/?page=2"))
      .mockResolvedValueOnce({ ok: false, status: 503 } as Response);

    await expect(fetchStation("02109000")).rejects.toThrow("503");
  });
});
