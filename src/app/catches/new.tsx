import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet } from "react-native";
import CatchForm from "@/components/CatchForm";
import { colors } from "@/components/theme";
import { useCatches } from "@/hooks/useCatches";
import { parseCatchForm, toCatchFormValues, type CatchFormValues } from "@/models/catch";

export default function NewCatch() {
  const { addCatch } = useCatches();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  const submit = async (values: CatchFormValues) => {
    // Une nouvelle prise est datée du moment où on l'enregistre.
    const result = parseCatchForm(values, { caughtAt: new Date().toISOString() });
    if (!result.ok) {
      setError(result.error);
      return;
    }

    setSubmitting(true);
    setError(undefined);
    const message = await addCatch(result.input);
    if (message) {
      setError(message);
      setSubmitting(false);
      return;
    }
    router.back();
  };

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" style={styles.screen}>
      <CatchForm
        initialValues={toCatchFormValues()}
        submitLabel="Enregistrer la prise"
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
