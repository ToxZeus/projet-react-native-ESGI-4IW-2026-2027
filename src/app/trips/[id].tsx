import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet } from "react-native";
import TripForm from "@/components/TripForm";
import StatusMessage from "@/components/StatusMessage";
import { colors } from "@/components/theme";
import { useTrips } from "@/hooks/useTrips";
import { parseTripForm, toTripFormValues, type TripFormValues } from "@/models/trip";

export default function EditTrip() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const tripId = typeof id === "string" ? id : undefined;
  const { state, reload, updateTrip } = useTrips();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  const trip = state.status === "success"
    ? state.trips.find((candidate) => candidate.id === tripId)
    : undefined;

  const submit = async (values: TripFormValues) => {
    if (!trip) return;
    const result = parseTripForm(values);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    setSubmitting(true);
    setError(undefined);
    const message = await updateTrip(trip.id, result.input);
    if (message) {
      setError(message);
      setSubmitting(false);
      return;
    }
    router.back();
  };

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" style={styles.screen}>
      <Stack.Screen options={{ title: "Modifier la sortie" }} />
      {state.status === "loading" && <StatusMessage loading message="Chargement de la sortie…" />}
      {state.status === "error" && (
        <StatusMessage message={state.message} actionLabel="Réessayer" onAction={reload} />
      )}
      {state.status === "success" && !trip && (
        <StatusMessage message="Sortie introuvable : elle a peut-être été supprimée." />
      )}
      {trip && (
        <TripForm
          key={trip.id}
          initialValues={toTripFormValues(trip)}
          submitLabel="Enregistrer les modifications"
          submitting={submitting}
          error={error}
          onSubmit={submit}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { width: "100%", maxWidth: 720, alignSelf: "center", padding: 20, paddingBottom: 32 },
});
