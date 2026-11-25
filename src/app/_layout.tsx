import { Stack } from "expo-router";
import { TripsProvider } from "../context/TripsContext";

// Un détail ouvert directement par son URL garde une flèche de retour vers les onglets.
export const unstable_settings = { anchor: "(tabs)" };

export default function RootLayout() {
  return (
    <TripsProvider>
      <Stack screenOptions={{ headerTransparent: false }}>
        <Stack.Screen
          name="(tabs)"
          options={{ headerShown: false, title: "" }}
        />
        <Stack.Screen name="stations/[id]" options={{ title: "Station" }} />
      </Stack>
    </TripsProvider>
  );
}
