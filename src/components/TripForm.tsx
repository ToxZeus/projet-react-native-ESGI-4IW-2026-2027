import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { colors, radius, shadow } from "@/components/theme";
import type { TripFormValues } from "@/models/trip";

type Props = {
  initialValues: TripFormValues;
  submitLabel: string;
  submitting: boolean;
  error?: string;
  onSubmit: (values: TripFormValues) => void;
};

export default function TripForm({ initialValues, submitLabel, submitting, error, onSubmit }: Props) {
  const [values, setValues] = useState(initialValues);
  const setField = (field: keyof TripFormValues) => (value: string) =>
    setValues({ ...values, [field]: value });

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Nom de la sortie</Text>
      <TextInput
        accessibilityLabel="Nom de la sortie"
        value={values.name}
        onChangeText={setField("name")}
        maxLength={100}
        style={styles.input}
      />

      <Text style={styles.label}>Destination</Text>
      <TextInput
        accessibilityLabel="Destination"
        value={values.destination}
        onChangeText={setField("destination")}
        maxLength={100}
        style={styles.input}
      />

      <Text style={styles.label}>Date de début (AAAA-MM-JJ)</Text>
      <TextInput
        accessibilityLabel="Date de début au format année-mois-jour"
        value={values.startDate}
        onChangeText={setField("startDate")}
        maxLength={10}
        placeholder="2026-06-15"
        keyboardType="numbers-and-punctuation"
        style={styles.input}
      />

      <Text style={styles.label}>Date de fin (AAAA-MM-JJ)</Text>
      <TextInput
        accessibilityLabel="Date de fin au format année-mois-jour"
        value={values.endDate}
        onChangeText={setField("endDate")}
        maxLength={10}
        placeholder="2026-06-15"
        keyboardType="numbers-and-punctuation"
        style={styles.input}
      />

      {error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: submitting }}
        disabled={submitting}
        onPress={() => onSubmit(values)}
        style={({ pressed }) => [styles.button, (pressed || submitting) && styles.pressed]}
      >
        {submitting ? (
          <ActivityIndicator color={colors.surface} />
        ) : (
          <Text style={styles.buttonText}>{submitLabel}</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { ...shadow, padding: 18, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, backgroundColor: colors.surface, gap: 8 },
  label: { marginTop: 8, fontSize: 14, fontWeight: "600", color: colors.secondary },
  input: {
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    fontSize: 16,
    color: colors.text,
  },
  error: { marginTop: 8, fontSize: 14, lineHeight: 20, color: colors.danger },
  button: {
    minHeight: 48,
    marginTop: 16,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: radius.md,
    backgroundColor: colors.accent,
  },
  buttonText: { fontSize: 16, fontWeight: "700", color: colors.surface },
  pressed: { opacity: 0.7 },
});
