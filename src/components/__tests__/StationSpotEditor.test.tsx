import { act, fireEvent, render, screen } from "@testing-library/react-native";
import StationSpotEditor from "@/components/StationSpotEditor";
import { useAuth } from "@/hooks/useAuth";
import { useSpots } from "@/hooks/useSpots";
import { toSpotInput, type Spot } from "@/models/spot";
import type { Station } from "@/models/station";

jest.mock("@/hooks/useSpots", () => ({ useSpots: jest.fn() }));
jest.mock("@/hooks/useAuth", () => ({ useAuth: jest.fn() }));

const station: Station = { id: "02109000", name: "La Meuse", latitude: 48.87, longitude: 5.54, department: "Meuse", species: ["brochet"] };
const spot: Spot = { id: station.id, ...toSpotInput(station, "Au pont") };
const addSpot = jest.fn();
const editSpot = jest.fn();
const removeSpot = jest.fn();
const reload = jest.fn();

function state(value: ReturnType<typeof useSpots>["state"]) {
  jest.mocked(useSpots).mockReturnValue({ state: value, addSpot, editSpot, removeSpot, reload });
}

beforeEach(() => {
  jest.mocked(useAuth).mockReturnValue({ user: { uid: "alice", email: "alice@test.fr" }, initializing: false });
  state({ status: "success", spots: [] });
  addSpot.mockResolvedValue(undefined);
  editSpot.mockResolvedValue(undefined);
  removeSpot.mockResolvedValue(undefined);
});

describe("StationSpotEditor", () => {
  it("enregistre une station et la note saisie", async () => {
    await render(<StationSpotEditor station={station} />);
    await fireEvent.changeText(screen.getByLabelText("Note personnelle"), "Accès par le pont");
    await fireEvent.press(screen.getByText("Enregistrer"));
    expect(addSpot).toHaveBeenCalledWith(toSpotInput(station, "Accès par le pont"));
    expect(screen.getByText("Coin enregistré.")).toBeTruthy();
  });

  it("charge la note existante, la modifie puis permet de l'effacer", async () => {
    state({ status: "success", spots: [spot] });
    await render(<StationSpotEditor station={station} />);
    expect(screen.getByLabelText("Note personnelle").props.value).toBe("Au pont");
    await fireEvent.changeText(screen.getByLabelText("Note personnelle"), "Autre accès");
    await fireEvent.press(screen.getByText("Enregistrer la note"));
    expect(editSpot).toHaveBeenLastCalledWith(spot.id, "Autre accès");
    await fireEvent.changeText(screen.getByLabelText("Note personnelle"), "");
    await fireEvent.press(screen.getByText("Enregistrer la note"));
    expect(editSpot).toHaveBeenLastCalledWith(spot.id, "");
  });

  it("retire le coin enregistré", async () => {
    state({ status: "success", spots: [spot] });
    await render(<StationSpotEditor station={station} />);
    await fireEvent.press(screen.getByText("Retirer"));
    expect(removeSpot).toHaveBeenCalledWith(spot.id);
  });

  it("bloque les interactions pendant l'écriture et affiche son échec sans perdre la note", async () => {
    let resolve!: (message: string | undefined) => void;
    addSpot.mockReturnValue(new Promise<string | undefined>((done) => { resolve = done; }));
    await render(<StationSpotEditor station={station} />);
    await fireEvent.changeText(screen.getByLabelText("Note personnelle"), "À conserver");
    await fireEvent.press(screen.getByText("Enregistrer"));
    expect(screen.getByLabelText("Note personnelle").props.editable).toBe(false);
    await fireEvent.press(screen.getByText("Enregistrer"));
    expect(addSpot).toHaveBeenCalledTimes(1);
    await act(async () => resolve("Serveur injoignable"));
    expect(screen.getByText("Serveur injoignable")).toBeTruthy();
    expect(screen.getByLabelText("Note personnelle").props.value).toBe("À conserver");
    expect(screen.getByLabelText("Note personnelle").props.editable).toBe(true);
  });

  it("affiche le chargement et permet de réessayer après une erreur de lecture", async () => {
    state({ status: "loading" });
    const view = await render(<StationSpotEditor station={station} />);
    expect(screen.queryByText("Enregistrer")).toBeNull();
    state({ status: "error", message: "Lecture impossible" });
    await view.rerender(<StationSpotEditor station={station} />);
    await fireEvent.press(screen.getByText("Réessayer"));
    expect(reload).toHaveBeenCalled();
  });

  it("actualise le brouillon après un changement distant et le vide après suppression", async () => {
    state({ status: "success", spots: [spot] });
    const view = await render(<StationSpotEditor station={station} />);
    state({ status: "success", spots: [{ ...spot, note: "Note distante" }] });
    await view.rerender(<StationSpotEditor station={station} />);
    expect(screen.getByLabelText("Note personnelle").props.value).toBe("Note distante");
    state({ status: "success", spots: [] });
    await view.rerender(<StationSpotEditor station={station} />);
    expect(screen.getByLabelText("Note personnelle").props.value).toBe("");
    expect(screen.getByText("Enregistrer")).toBeTruthy();
  });
});
