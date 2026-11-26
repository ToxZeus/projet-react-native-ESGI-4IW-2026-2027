import { router } from "expo-router";
import { useState } from "react";
import { Pressable, SectionList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import StatusMessage from "@/components/StatusMessage";
import { colors } from "@/components/theme";
import { useTrips } from "@/hooks/useTrips";
import { groupTripsByDate } from "@/models/trip";

const EMPTY_TRIPS: ReturnType<typeof groupTripsByDate> = [];

export default function Trips() {
  const { state, reload, removeTrip } = useTrips();
  const [writeError, setWriteError] = useState<string>();
  const sections = state.status === "success" ? groupTripsByDate(state.trips) : EMPTY_TRIPS;
  const empty = state.status === "loading"
    ? <StatusMessage loading message="Chargement de vos sorties…" />
    : state.status === "error"
      ? <StatusMessage message={state.message} actionLabel="Réessayer" onAction={reload} />
      : <StatusMessage message="Aucune sortie planifiée pour le moment." />;

  const deleteTrip = async (id: string) => {
    const message = await removeTrip(id);
    setWriteError(message);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <SectionList
        sections={sections}
        keyExtractor={(trip) => trip.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Sorties planifiées</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/trips/new")}
              style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
            >
              <Text style={styles.buttonText}>Ajouter une sortie</Text>
            </Pressable>
            {writeError && (
              <Text accessibilityLiveRegion="polite" style={styles.error}>{writeError}</Text>
            )}
          </View>
        }
        ListEmptyComponent={empty}
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionTitle}>{section.title}</Text>
        )}
        renderItem={({ item }) => (
          <View style={styles.trip}>
            <View style={styles.tripInfo}>
              <Text style={styles.tripName}>{item.name}</Text>
              <Text style={styles.destination}>{item.destination}</Text>
            </View>
            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push({ pathname: "/trips/[id]", params: { id: item.id } })}
                style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
              >
                <Text style={styles.actionText}>Modifier</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => void deleteTrip(item.id)}
                style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
              >
                <Text style={styles.deleteText}>Supprimer</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, padding: 20 },
  header: { gap: 12, paddingBottom: 12 },
  title: { fontSize: 28, fontWeight: "700", color: colors.text },
  addButton: {
    minHeight: 48,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    backgroundColor: colors.accent,
  },
  buttonText: { fontSize: 16, fontWeight: "600", color: colors.surface },
  error: { fontSize: 14, lineHeight: 20, color: "#b3261e" },
  sectionTitle: {
    paddingVertical: 8,
    fontSize: 18,
    fontWeight: "600",
    color: colors.accent,
  },
  trip: {
    gap: 8,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tripInfo: { gap: 4 },
  tripName: { fontSize: 16, fontWeight: "600", color: colors.text },
  destination: { marginTop: 4, fontSize: 14, color: colors.secondary },
  actions: { flexDirection: "row", gap: 8 },
  actionButton: {
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: colors.selection,
  },
  actionText: { fontSize: 14, fontWeight: "600", color: colors.accent },
  deleteText: { fontSize: 14, fontWeight: "600", color: "#b3261e" },
  pressed: { opacity: 0.7 },
});
