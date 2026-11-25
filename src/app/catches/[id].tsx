import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet } from "react-native";
import CatchForm from "@/components/CatchForm";
import StatusMessage from "@/components/StatusMessage";
import { colors } from "@/components/theme";
import { useCatches } from "@/hooks/useCatches";
import { parseCatchForm, toCatchFormValues, type CatchFormValues } from "@/models/catch";

export default function EditCatch() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const catchId = typeof id === "string" ? id : undefined;
  const { state, reload, editCatch } = useCatches();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  const item = state.status === "success"
    ? state.catches.find((candidate) => candidate.id === catchId)
    : undefined;

  const submit = async (values: CatchFormValues) => {
    if (!item) return;
    // La date et la photo de la prise ne changent pas lors d'une modification.
    const result = parseCatchForm(values, { caughtAt: item.caughtAt, photoUri: item.photoUri });
    if (!result.ok) {
      setError(result.error);
      return;
    }

    setSubmitting(true);
    setError(undefined);
    const message = await editCatch(item.id, result.input);
    if (message) {
      setError(message);
      setSubmitting(false);
      return;
    }
    router.back();
  };

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" style={styles.screen}>
      {state.status === "loading" && <StatusMessage loading message="Chargement de la prise…" />}
      {state.status === "error" && (
        <StatusMessage message={state.message} actionLabel="Réessayer" onAction={reload} />
      )}
      {state.status === "success" && !item && (
        <StatusMessage message="Prise introuvable : elle a peut-être été supprimée." />
      )}
      {item && (
        <CatchForm
          key={item.id}
          initialValues={toCatchFormValues(item)}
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
