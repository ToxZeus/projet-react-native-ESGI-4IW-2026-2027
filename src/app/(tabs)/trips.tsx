import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, SectionList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import StatusMessage, { ConfirmDialog } from "@/components/StatusMessage";
import { colors, radius, shadow } from "@/components/theme";
import { useTrips } from "@/hooks/useTrips";
import { groupTripsByDate, type Trip } from "@/models/trip";

const EMPTY_TRIPS: ReturnType<typeof groupTripsByDate> = [];

export default function Trips() {
  const { state, reload, removeTrip } = useTrips();
  const [writeError, setWriteError] = useState<string>();

  // Les onglets restent montés quand on les quitte : useEffect ne se relance donc pas
  // au retour sur l'écran. useFocusEffect, lui, s'exécute à chaque affichage.
  // On garde le statut courant dans une ref pour ne lire sa valeur qu'à l'affichage :
  // sans cela, une erreur persistante relancerait la lecture en boucle.
  const statusRef = useRef(state.status);
  useEffect(() => {
    statusRef.current = state.status;
  }, [state.status]);

  useFocusEffect(
    useCallback(() => {
      // Une écoute Firestore qui a échoué est terminée et ne repart pas seule :
      // on la relance au retour sur l'onglet, sans attendre « Réessayer ».
      if (statusRef.current === "error") reload();
      // Au départ de l'écran, on efface le message d'une suppression ratée.
      return () => setWriteError(undefined);
    }, [reload]),
  );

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

  // La suppression n'a lieu qu'après confirmation.
  const [tripToDelete, setTripToDelete] = useState<Trip>();
  const confirmDelete = () => {
    if (tripToDelete) void deleteTrip(tripToDelete.id);
    setTripToDelete(undefined);
  };

  return (
    <SafeAreaView edges={["left", "right"]} style={styles.screen}>
      <SectionList
        sections={sections}
        keyExtractor={(trip) => trip.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/trips/new")}
              style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
            >
              <Ionicons name="add-circle" size={20} color={colors.onLure} />
              <Text style={styles.buttonText}>Ajouter une sortie</Text>
            </Pressable>
            {writeError && (
              <Text accessibilityLiveRegion="polite" style={styles.error}>{writeError}</Text>
            )}
          </View>
        }
        ListEmptyComponent={empty}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Ionicons name="calendar" size={16} color={colors.accent} />
            <Text style={styles.sectionTitle}>{section.title}</Text>
          </View>
        )}
        renderItem={({ item }) => (
          <View style={styles.trip}>
            <View style={styles.tripInfo}>
              <Text style={styles.tripName}>{item.name}</Text>
              <View style={styles.meta}>
                <Ionicons name="navigate-outline" size={15} color={colors.secondary} />
                <Text style={styles.destination}>{item.destination}</Text>
              </View>
            </View>
            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push({ pathname: "/trips/[id]", params: { id: item.id } })}
                style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
              >
                <Ionicons name="create-outline" size={16} color={colors.accent} />
                <Text style={styles.actionText}>Modifier</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => setTripToDelete(item)}
                style={({ pressed }) => [styles.actionButton, styles.deleteButton, pressed && styles.pressed]}
              >
                <Ionicons name="trash-outline" size={16} color={colors.danger} />
                <Text style={styles.deleteText}>Supprimer</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
      <ConfirmDialog
        visible={tripToDelete !== undefined}
        message={`Supprimer la sortie « ${tripToDelete?.name ?? ""} » ?`}
        onConfirm={confirmDelete}
        onCancel={() => setTripToDelete(undefined)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, width: "100%", maxWidth: 720, alignSelf: "center", padding: 20, paddingTop: 4, paddingBottom: 32 },
  header: { gap: 12, paddingBottom: 12 },
  addButton: {
    ...shadow,
    minHeight: 52,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: radius.md,
    backgroundColor: colors.lure,
  },
  buttonText: { fontSize: 16, fontWeight: "700", color: colors.onLure },
  error: { fontSize: 14, lineHeight: 20, color: colors.danger },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingTop: 14,
    paddingBottom: 8,
    backgroundColor: colors.background,
  },
  sectionTitle: { fontSize: 17, fontWeight: "700", color: colors.accent },
  trip: {
    ...shadow,
    gap: 12,
    marginBottom: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderLeftWidth: 4,
    borderLeftColor: colors.lure,
    backgroundColor: colors.surface,
  },
  tripInfo: { gap: 4 },
  tripName: { fontSize: 17, fontWeight: "700", color: colors.text },
  meta: { flexDirection: "row", alignItems: "center", gap: 6 },
  destination: { flexShrink: 1, fontSize: 14, color: colors.secondary },
  actions: { flexDirection: "row", gap: 8 },
  actionButton: {
    minHeight: 44,
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: radius.sm,
    backgroundColor: colors.selection,
  },
  deleteButton: { backgroundColor: colors.dangerSoft },
  actionText: { fontSize: 14, fontWeight: "600", color: colors.accent },
  deleteText: { fontSize: 14, fontWeight: "600", color: colors.danger },
  pressed: { opacity: 0.7 },
});
