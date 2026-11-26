import { router, Stack } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet } from "react-native";
import TripForm from "@/components/TripForm";
import { colors } from "@/components/theme";
import { useTrips } from "@/hooks/useTrips";
import { parseTripForm, toTripFormValues, type TripFormValues } from "@/models/trip";

export default function NewTrip() {
  const { addTrip } = useTrips();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  const submit = async (values: TripFormValues) => {
    const result = parseTripForm(values);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    setSubmitting(true);
    setError(undefined);
    const message = await addTrip(result.input);
    if (message) {
      setError(message);
      setSubmitting(false);
      return;
    }
    router.back();
  };

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" style={styles.screen}>
      <Stack.Screen options={{ title: "Nouvelle sortie" }} />
      <TripForm
        initialValues={toTripFormValues()}
        submitLabel="Enregistrer la sortie"
        submitting={submitting}
        error={error}
        onSubmit={submit}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { width: "100%", maxWidth: 720, alignSelf: "center", padding: 20, paddingBottom: 32 },
});
