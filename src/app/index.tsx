import { Stack } from "expo-router";
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import StationCard from "@/components/StationCard";
import StationFilterBar from "@/components/StationFilterBar";
import StatusMessage from "@/components/StatusMessage";
import { colors } from "@/components/theme";
import TripsBadge from "@/components/TripsBadge";
import { useStationFilters } from "@/hooks/useStationFilters";
import { useStations } from "@/hooks/useStations";
import { useTrips } from "@/hooks/useTrips";
import type { Station } from "@/models/station";

const NO_STATIONS: Station[] = [];
const DESKTOP_BREAKPOINT = 768;
const WIDE_BREAKPOINT = 1100;

export default function Index() {
  const { width } = useWindowDimensions();
  const columns = width >= WIDE_BREAKPOINT ? 3 : width >= DESKTOP_BREAKPOINT ? 2 : 1;

  const { state, reload } = useStations();
  const { addTrip } = useTrips();
  const { filters, setFilters, resetFilters, filteredStations } = useStationFilters(
    state.status === "success" ? state.stations : NO_STATIONS,
  );

  const planTrip = (station: Station) => {
    const today = new Date().toISOString();
    addTrip({
      id: `${station.id}-${Date.now()}`,
      name: `Sortie à ${station.name}`,
      destination: station.name,
      startDate: today,
      endDate: today,
    });
  };

  const empty =
    state.status === "loading" ? (
      <StatusMessage loading message="Chargement des stations…" />
    ) : state.status === "error" ? (
      <StatusMessage message={state.message} actionLabel="Réessayer" onAction={reload} />
    ) : (
      <StatusMessage
        message="Aucune station ne correspond à votre recherche."
        actionLabel="Réinitialiser les filtres"
        onAction={resetFilters}
      />
    );

  return (
    <SafeAreaView edges={["bottom", "left", "right"]} style={styles.screen}>
      <Stack.Screen options={{ title: "Ça Mord" }} />
      <FlatList
        key={columns}
        numColumns={columns}
        data={state.status === "success" ? filteredStations : NO_STATIONS}
        keyExtractor={(station) => station.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        columnWrapperStyle={columns > 1 ? styles.row : undefined}
        ItemSeparatorComponent={columns === 1 ? Separator : undefined}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text accessibilityRole="header" style={styles.title}>Catalogue des stations</Text>
            <TripsBadge />
            <StationFilterBar filters={filters} onFiltersChange={setFilters} />
          </View>
        }
        ListEmptyComponent={empty}
        renderItem={({ item }) => <StationCard station={item} onPlanTrip={planTrip} />}
      />
    </SafeAreaView>
  );
}

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { width: "100%", maxWidth: 1200, alignSelf: "center", padding: 20, paddingBottom: 32 },
  header: { gap: 12, paddingBottom: 16 },
  title: { fontSize: 28, fontWeight: "700", color: colors.text },
  row: { gap: 12, marginBottom: 12 },
  separator: { height: 12 },
});
