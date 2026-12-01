import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { router } from "expo-router";
import { useState } from "react";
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
  const [planError, setPlanError] = useState<string>();
  const { filters, setFilters, resetFilters, filteredStations } = useStationFilters(
    state.status === "success" ? state.stations : NO_STATIONS,
  );

  const planTrip = async (station: Station) => {
    const today = new Date().toISOString();
    const message = await addTrip({
      name: `Sortie à ${station.name}`,
      destination: station.name,
      startDate: today,
      endDate: today,
    });
    setPlanError(message);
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
    <SafeAreaView edges={["left", "right"]} style={styles.screen}>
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
            <Pressable accessibilityRole="button" onPress={() => router.push("/spots")} style={({ pressed }) => [styles.spotsButton, pressed && { opacity: 0.7 }]}>
              <Text style={styles.spotsButtonText}>Mes coins de pêche</Text>
            </Pressable>
            <TripsBadge />
            {planError && <Text accessibilityLiveRegion="polite" style={styles.error}>{planError}</Text>}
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
  spotsButton: { minHeight: 48, justifyContent: "center", alignItems: "center", paddingHorizontal: 16, borderRadius: 8, backgroundColor: colors.accent },
  spotsButtonText: { fontSize: 16, fontWeight: "600", color: colors.surface },
  error: { fontSize: 14, lineHeight: 20, color: "#b3261e" },
  row: { gap: 12, marginBottom: 12 },
  separator: { height: 12 },
});
