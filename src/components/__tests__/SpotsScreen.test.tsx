import { fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import SpotsScreen from "@/app/spots";
import { useSpots } from "@/hooks/useSpots";
import type { Spot } from "@/models/spot";

jest.mock("expo-router", () => ({ router: { push: jest.fn(), navigate: jest.fn() } }));
jest.mock("@/hooks/useSpots", () => ({ useSpots: jest.fn() }));

const spot: Spot = { id: "02109000", stationId: "02109000", name: "La Meuse", latitude: 48.87, longitude: 5.54, note: "Au pont" };
const removeSpot = jest.fn();
const reload = jest.fn();

function state(value: ReturnType<typeof useSpots>["state"]) {
  jest.mocked(useSpots).mockReturnValue({ state: value, removeSpot, reload, addSpot: jest.fn(), editSpot: jest.fn() });
}

beforeEach(() => {
  state({ status: "success", spots: [spot] });
  removeSpot.mockResolvedValue(undefined);
});

describe("Mes coins de pêche", () => {
  it("affiche les coins avec leur note et ouvre le détail de la station", async () => {
    await render(<SpotsScreen />);
    expect(screen.getByText("La Meuse")).toBeTruthy();
    expect(screen.getByText("Au pont")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Voir la station La Meuse"));
    expect(router.push).toHaveBeenCalledWith({ pathname: "/stations/[id]", params: { id: spot.stationId } });
  });

  it("permet de retirer un coin sans appeler Hub'Eau et affiche un éventuel échec", async () => {
    removeSpot.mockResolvedValue("Suppression impossible");
    await render(<SpotsScreen />);
    await fireEvent.press(screen.getByLabelText("Retirer La Meuse de mes coins"));
    expect(removeSpot).toHaveBeenCalledWith(spot.id);
    expect(screen.getByText("Suppression impossible")).toBeTruthy();
  });

  it("guide vers le Catalogue lorsque la liste est vide", async () => {
    state({ status: "success", spots: [] });
    await render(<SpotsScreen />);
    await fireEvent.press(screen.getByText("Voir le Catalogue"));
    expect(router.navigate).toHaveBeenCalledWith("/");
  });

  it("propose de réessayer après une erreur de lecture", async () => {
    state({ status: "error", message: "Lecture impossible" });
    await render(<SpotsScreen />);
    await fireEvent.press(screen.getByText("Réessayer"));
    expect(reload).toHaveBeenCalled();
  });
});
