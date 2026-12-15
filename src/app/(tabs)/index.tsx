import { Ionicons } from "@expo/vector-icons";
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import TripsBadge, { StatTile } from "@/components/TripsBadge";
import StationCard from "@/components/StationCard";
import StationFilterBar from "@/components/StationFilterBar";
import StatusMessage, { ConfirmDialog } from "@/components/StatusMessage";
import { colors, radius, shadow } from "@/components/theme";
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

  // La sortie n'est créée qu'après confirmation.
  const [stationToPlan, setStationToPlan] = useState<Station>();
  const confirmPlanTrip = () => {
    if (stationToPlan) void planTrip(stationToPlan);
    setStationToPlan(undefined);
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
            <View style={styles.tiles}>
              <StatTile
                icon="water-outline"
                value={state.status === "success" ? filteredStations.length : "–"}
                label="Stations"
              />
              <TripsBadge />
            </View>
            <Pressable accessibilityRole="button" onPress={() => router.push("/spots")} style={({ pressed }) => [styles.spotsButton, pressed && { opacity: 0.7 }]}>
              <Ionicons name="location" size={18} color={colors.onLure} />
              <Text style={styles.spotsButtonText}>Mes coins de pêche</Text>
            </Pressable>
            {planError && <Text accessibilityLiveRegion="polite" style={styles.error}>{planError}</Text>}
            <StationFilterBar filters={filters} onFiltersChange={setFilters} />
          </View>
        }
        ListEmptyComponent={empty}
        renderItem={({ item }) => <StationCard station={item} onPlanTrip={setStationToPlan} />}
      />
      <ConfirmDialog
        visible={stationToPlan !== undefined}
        message={`Planifier une sortie à ${stationToPlan?.name ?? ""} pour aujourd'hui ?`}
        onConfirm={confirmPlanTrip}
        onCancel={() => setStationToPlan(undefined)}
      />
    </SafeAreaView>
  );
}

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { width: "100%", maxWidth: 1200, alignSelf: "center", padding: 20, paddingTop: 4, paddingBottom: 32 },
  header: { gap: 14, paddingBottom: 18 },
  tiles: { flexDirection: "row", gap: 12 },
  spotsButton: {
    ...shadow,
    minHeight: 52,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
    borderRadius: radius.md,
    backgroundColor: colors.lure,
  },
  spotsButtonText: { fontSize: 16, fontWeight: "700", color: colors.onLure },
  error: { fontSize: 14, lineHeight: 20, color: colors.danger },
  row: { gap: 14, marginBottom: 14 },
  separator: { height: 14 },
});
