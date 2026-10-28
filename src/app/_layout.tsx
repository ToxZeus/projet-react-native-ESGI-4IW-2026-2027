import { Stack } from "expo-router";
import { TripsProvider } from "../context/TripsContext";

export default function RootLayout() {
  return (
    <TripsProvider>
      <Stack />
    </TripsProvider>
  );
}