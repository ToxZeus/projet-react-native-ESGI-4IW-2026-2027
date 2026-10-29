import { Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import StationList from "@/components/StationList";
import { useStations } from "@/hooks/useStations";

export default function Index() {
  const { stations, filters, setFilters, isLoading, error, reload } = useStations();

  return (
    <SafeAreaView edges={["bottom", "left", "right"]} style={{ flex: 1, backgroundColor: "#f7faf7" }}>
      <Stack.Screen options={{ title: "Ça Mord" }} />
      <StationList
        stations={stations}
        filters={filters}
        onFiltersChange={setFilters}
        isLoading={isLoading}
        error={error}
        onRetry={reload}
      />
    </SafeAreaView>
  );
}
